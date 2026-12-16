// Plan-49 — OFFLINE RESEARCH ONLY. Line-by-line port of research/plan-49/Strict_EMA_Volume_Buy_Filter_v6.pine
// (SHA-256 c3a9aa1c…68b4b4) with its DEFAULT inputs: LinReg 11 / SMA 7, Kalman 10 / 25 (R 0.01, Q 0.1), EMA filter 200 "Touch or Above",
// strict EMA 9 > 21 > 200 and close > EMA 200, volume > SMA(volume, 20) x 1.0, touch tolerance 0, no Kalman sell in the last 5 candles,
// bullish chart candle whose body overlaps the LinReg body, ENTRY = chart candle close, SL = LinReg close (buffer 0), TP = 1:3,
// exits checked on the real chart candle from the candle after entry, SL before TP on the same candle, one trade at a time, BUY only.
// Never imported by the live bot.
export interface Bar { t: number; o: number; h: number; l: number; c: number; v: number }
export const P = { linLen: 11, sigSmooth: 7, shortLen: 10, longLen: 25, R: 0.01, Q: 0.1, emaFast: 9, emaMid: 21, emaTrend: 200, volLen: 20, volMult: 1.0, sellLookback: 5, rr: 3, barMs: 300_000 } as const;
export interface Trade { symbol: string; bar: number; at: number; entry: number; stop: number; target: number; exitBar: number | null; exitAt: number | null; result: "TP" | "SL" | "OPEN" }
type Row = { lrO: number; lrH: number; lrL: number; lrC: number; sig: number; kS: number; eS: number; kL: number; eL: number; up: boolean; flipUp: boolean; flipDn: boolean; e9: number; e21: number; e200: number; vSma: number };
export interface Check { orig: boolean; emaOnly: boolean; final: boolean; entry: number; stop: number; target: number }

function linEnd(prev: number[], i: number, last: number): number { // ta.linreg(src, n, 0) at bar i, the newest value given separately
  const n = P.linLen; if (i < n - 1) return NaN;
  let sx = 0, sy = 0, sxy = 0, sxx = 0;
  for (let k = 0; k < n; k++) { const y = k === n - 1 ? last : prev[i - n + 1 + k]!; sx += k; sy += y; sxy += k * y; sxx += k * k; }
  const slope = (n * sxy - sx * sy) / (n * sxx - sx * sx);
  return (sy - slope * sx) / n + slope * (n - 1);
}
const ema = (prev: Row | undefined, key: "e9" | "e21" | "e200", len: number, closes: number[], i: number, c: number) => {
  if (i < len - 1) return NaN;
  if (i === len - 1 || prev === undefined || Number.isNaN(prev[key])) { let s = c; for (let k = i - len + 1; k < i; k++) s += closes[k]!; return s / len; } // Pine seeds ta.ema with the SMA
  const a = 2 / (len + 1); return a * c + (1 - a) * prev[key];
};
export class Indicator {
  readonly rows: Row[] = []; private o: number[] = []; private h: number[] = []; private l: number[] = []; private c: number[] = []; private v: number[] = [];
  private lastDn: number[] = [];
  constructor(readonly bars: Bar[]) { for (let i = 0; i < bars.length; i++) { const b = bars[i]!, r = this.step(i, b); this.rows.push(r); this.o.push(b.o); this.h.push(b.h); this.l.push(b.l); this.c.push(b.c); this.v.push(b.v); this.lastDn.push(r.flipDn ? i : i > 0 ? this.lastDn[i - 1]! : -1); } }
  /** Values of bar i if its candle were `b` (the closed candle, or a still-forming one), from the closed candles before it. */
  step(i: number, b: Bar): Row {
    const p = this.rows[i - 1];
    const lrO = linEnd(this.o, i, b.o), lrH = linEnd(this.h, i, b.h), lrL = linEnd(this.l, i, b.l), lrC = linEnd(this.c, i, b.c);
    let sig = NaN; if (i >= P.sigSmooth - 1) { let s = lrC; for (let k = i - P.sigSmooth + 1; k < i; k++) s += this.rows[k]!.lrC; sig = s / P.sigSmooth; }
    const kal = (len: number, estPrev: number | undefined, errPrev: number | undefined): [number, number] => { // Pine kalman_filter: starts from src[1], error_est updates on every bar
      let est = estPrev ?? NaN; const err = errPrev ?? 1.0; if (Number.isNaN(est)) est = i >= 1 ? this.c[i - 1]! : NaN;
      const gain = err / (err + P.R * len); return [est + gain * (b.c - est), (1 - gain) * err + P.Q / len];
    };
    const [kS, eS] = kal(P.shortLen, p?.kS, p?.eS), [kL, eL] = kal(P.longLen, p?.kL, p?.eL);
    const up = kS > kL, upPrev = p?.up ?? false;
    let vSma = NaN; if (i >= P.volLen - 1) { let s = b.v; for (let k = i - P.volLen + 1; k < i; k++) s += this.v[k]!; vSma = s / P.volLen; }
    return { lrO, lrH, lrL, lrC, sig, kS, eS, kL, eL, up, flipUp: i > P.longLen && up && !upPrev, flipDn: i > P.longLen && !up && upPrev,
      e9: ema(p, "e9", P.emaFast, this.c, i, b.c), e21: ema(p, "e21", P.emaMid, this.c, i, b.c), e200: ema(p, "e200", P.emaTrend, this.c, i, b.c), vSma };
  }
  /** The script's three signal expressions for bar i (barstate.isconfirmed is the caller's business: pass the closed candle). */
  check(i: number, b: Bar = this.bars[i]!, r: Row = this.rows[i]!): Check {
    const dn = r.flipDn ? i : i > 0 ? this.lastDn[i - 1]! : -1;
    const touch = !Number.isNaN(r.sig) && r.lrL <= r.sig && r.lrH >= r.sig;
    const sellRecent = P.sellLookback > 0 && dn >= 0 && i - dn <= P.sellLookback;
    const chartOk = b.c > b.o && b.c >= Math.min(r.lrO, r.lrC) && b.o <= Math.max(r.lrO, r.lrC);
    const emaOk = !Number.isNaN(r.e200) && b.h >= r.e200;
    const stop = r.lrC, entry = b.c;
    const orig = r.flipUp && touch && !sellRecent && chartOk && emaOk && !Number.isNaN(stop) && entry > stop;
    const emaBuyOk = r.e9 > r.e21 && r.e21 > r.e200 && b.c > r.e200; // NaN comparisons are false, like na in Pine
    const volOk = !Number.isNaN(r.vSma) && r.vSma > 0 && b.v > r.vSma * P.volMult;
    return { orig, emaOnly: orig && emaBuyOk, final: orig && emaBuyOk && volOk, entry, stop, target: entry + P.rr * (entry - stop) };
  }
  /** Section 4 of the script: one trade at a time, exit check before a new signal on every closed candle. */
  trades(symbol: string, pick: (c: Check) => boolean = (c) => c.final): Trade[] {
    const out: Trade[] = []; let open: Trade | null = null;
    for (let i = 0; i < this.bars.length; i++) {
      const b = this.bars[i]!;
      if (open && i > open.bar) {
        if (b.l <= open.stop) open.result = "SL"; else if (b.h >= open.target) open.result = "TP";
        if (open.result !== "OPEN") { open.exitBar = i; open.exitAt = b.t + P.barMs; open = null; }
      }
      const c = this.check(i);
      if (pick(c) && !open) { open = { symbol, bar: i, at: b.t + P.barMs, entry: c.entry, stop: c.stop, target: c.target, exitBar: null, exitAt: null, result: "OPEN" }; out.push(open); }
    }
    return out;
  }
}
