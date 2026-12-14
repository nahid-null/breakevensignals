// Plan-37 offline port of "LinReg Candles + Kalman Buy (Instant Entry, SL/TP + Stats)" (research/plan-37/linreg_kalman_buy_instant.pine,
// SHA-256 7872cb26…) with its DEFAULT inputs: LinReg 11, signal SMA 7, Kalman 10/25 (R 0.01, Q 0.1), candle source "LinReg candle",
// touch tolerance 0, reject if Kalman sell in last 5 candles, SL buffer 0, RR 1:3, one trade at a time, SL before TP on the same candle.
// Two ways to run the SAME script:
//   HISTORY  = what TradingView computes on a (re)loaded chart: one execution per closed 5m candle (varip behaves like var).
//   REALTIME = what happens while the chart is live: the script re-runs on every price update of the forming candle; `var`
//              state rolls back before each update, `varip` (the new lock) does not. Updates are replayed from 1-minute candles.
// Research only — never imported by the live bot.
export interface Bar { openTime: number; open: number; high: number; low: number; close: number }
export const LK = { linLen: 11, sigSmooth: 7, shortLen: 10, longLen: 25, R: 0.01, Q: 0.1, sellLookback: 5, rr: 3, barMs: 300_000 } as const;

interface Vals { lrO: number; lrH: number; lrL: number; lrC: number; sig: number; kS: number; eS: number; kL: number; eL: number; up: boolean }
function linreg(prev: number[], i: number, cur: number, n: number): number {
  if (i < n - 1) return NaN;
  let sx = 0, sy = 0, sxy = 0, sxx = 0;
  for (let k = 0; k < n; k++) { const y = k === n - 1 ? cur : prev[i - n + 1 + k]!; sx += k; sy += y; sxy += k * y; sxx += k * k; }
  const slope = (n * sxy - sx * sy) / (n * sxx - sx * sx), intercept = (sy - slope * sx) / n;
  return intercept + slope * (n - 1);
}
function kstep(est: number, err: number, prevSrc: number, src: number, length: number): [number, number] {
  if (Number.isNaN(est)) est = prevSrc; // `if na(estimate) estimate := src[1]`
  const gain = err / (err + LK.R * length);
  return [est + gain * (src - est), (1 - gain) * err + LK.Q / length];
}

export interface Signal {
  symbol: string; bar: number; barOpen: number; tick: number; // tick = minute of the 5m candle (1..5) when the signal first appeared
  triggerAt: number; entry: number; stop: number; target: number; stillTrueAtClose: boolean;
  exitBar: number | null; exitAt: number | null; result: "TP" | "SL" | "OPEN"; exitPrice: number | null;
}
interface Committed { inTrade: boolean; tEntry: number; tSL: number; tTP: number; tBar: number; cur: Signal | null }

/** bars = 5m candles; minutes = for each 5m candle, the forming-candle snapshots (cumulative OHLC after each 1m candle). */
export function run(symbol: string, bars: Bar[], minutes: Bar[][] | null): Signal[] {
  const o: number[] = [], h: number[] = [], l: number[] = [], c: number[] = [], V: Vals[] = [];
  let lastDn = -1; const out: Signal[] = [];
  let st: Committed = { inTrade: false, tEntry: NaN, tSL: NaN, tTP: NaN, tBar: -1, cur: null };
  let lockOn = false, lockBar = -1, lockE = NaN, lockS = NaN, lockT = NaN, lockTick = 0, lockAt = 0; // varip
  const evalBar = (i: number, b: Bar): Vals => {
    const lrO = linreg(o, i, b.open, LK.linLen), lrH = linreg(h, i, b.high, LK.linLen), lrL = linreg(l, i, b.low, LK.linLen), lrC = linreg(c, i, b.close, LK.linLen);
    let sig = NaN;
    if (i >= LK.sigSmooth - 1) { let s = lrC; for (let k = i - LK.sigSmooth + 1; k < i; k++) s += V[k]!.lrC; sig = s / LK.sigSmooth; }
    const p = V[i - 1], prevC = i > 0 ? c[i - 1]! : NaN;
    const [kS, eS] = kstep(p ? p.kS : NaN, p ? p.eS : 1.0, prevC, b.close, LK.shortLen);
    const [kL, eL] = kstep(p ? p.kL : NaN, p ? p.eL : 1.0, prevC, b.close, LK.longLen);
    return { lrO, lrH, lrL, lrC, sig, kS, eS, kL, eL, up: kS > kL };
  };
  for (let i = 0; i < bars.length; i++) {
    const ticks = minutes ? minutes[i]! : [bars[i]!];
    let next: Committed = st, vFinal: Vals | null = null;
    for (let k = 0; k < ticks.length; k++) {
      const v = evalBar(i, ticks[k]!), last = k === ticks.length - 1; vFinal = v;
      const s: Committed = { ...st }; // `var` state rolls back before every update
      let exited: Signal | null = null;
      if (s.inTrade && i > s.tBar) {
        if (v.lrL <= s.tSL) { s.inTrade = false; exited = s.cur; if (last && exited) { exited.result = "SL"; exited.exitPrice = s.tSL; } }
        else if (v.lrH >= s.tTP) { s.inTrade = false; exited = s.cur; if (last && exited) { exited.result = "TP"; exited.exitPrice = s.tTP; } }
        if (last && exited) { exited.exitBar = i; exited.exitAt = bars[i]!.openTime + LK.barMs; }
      }
      const upPrev = i > 0 ? V[i - 1]!.up : false;
      const flipUp = i > LK.longLen && v.up && !upPrev, flipDn = i > LK.longLen && !v.up && upPrev;
      const since = flipDn ? 0 : lastDn >= 0 ? i - lastDn : Infinity;
      const sellRecent = LK.sellLookback > 0 && since <= LK.sellLookback;
      const touch = !Number.isNaN(v.sig) && v.lrL <= v.sig && v.lrH >= v.sig;
      const base = flipUp && touch && !sellRecent && !Number.isNaN(v.lrC) && v.lrC > v.lrL;
      const lockedNow = lockOn && lockBar === i;
      const fresh = base && !s.inTrade && !lockedNow;
      if (fresh) { lockOn = true; lockBar = i; lockE = v.lrC; lockS = v.lrL; lockT = v.lrC + LK.rr * (v.lrC - v.lrL); lockTick = k + 1; lockAt = ticks[k]!.openTime + 60_000; }
      if ((fresh || lockedNow) && !s.inTrade) {
        s.inTrade = true; s.tEntry = lockE; s.tSL = lockS; s.tTP = lockT; s.tBar = i;
        if (last) {
          s.cur = { symbol, bar: i, barOpen: bars[i]!.openTime, tick: minutes ? lockTick : 5, triggerAt: minutes ? lockAt : bars[i]!.openTime + LK.barMs,
            entry: lockE, stop: lockS, target: lockT, stillTrueAtClose: base || (lockedNow && base), exitBar: null, exitAt: null, result: "OPEN", exitPrice: null };
          s.cur.stillTrueAtClose = base; out.push(s.cur);
        }
      }
      if (last) { next = s; if (flipDn) lastDn = i; }
    }
    st = next; const b = bars[i]!; o.push(b.open); h.push(b.high); l.push(b.low); c.push(b.close); V.push(vFinal!);
  }
  return out;
}
