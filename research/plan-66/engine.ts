// Plan-66 — CISD (Smart Risk method) 15m, BTC market-bias filter, FIXED 1:3. Offline study, signal report only.
// The owner's fixed definitions are in P; zone, tap, FVG, entry-price and BTC-bias code is shared with plan-65 (same definitions).
import { atr14, pivots, htfZones, htfTap, fvg, entryPrice, btcBias, M15, H4, type C, type Dir, type Bias, type Shift } from "../plan-65/engine";
export { atr14, pivots, M15, H4, type C, type Dir, type Bias, type Shift };
export const P = {
  eqTol: 0.25, eqLookback: 96, // strict sweep: equal levels within 0.25 x ATR, 24 hours before the leg
  relTol: 0.5, relLookback: 192, // relaxed sweep (comparison C): 0.5 x ATR, 48 hours
  minLeg: 2, sweepMax: 4, // leg >= 2 same-colour candles; shift candle at most 4 candles after the sweep candle
  bodyMult: 1.2, bodyLen: 20, volMult: 1.3, volLen: 20,
  orderLife: 12, slAtr: 0.1, rr: 3, minStopPct: 0.004, maxHold: 288,
  chopLen: 50, chopMult: 0.7, maker: 0.0002, taker: 0.0005, slip: 0.0003,
  spikeMult: 2.5, spikeCandles: 4, corrCandles: 30 * 96, corrMin: 0.6,
} as const;
const body = (x: C) => Math.abs(x.c - x.o);

/** London / New York overlap in UTC, Dec 2025 – Dec 2026: starts 12:00 while New York is on summer time (8 Mar – 1 Nov 2026) else 13:00; ends 16:00 while London is on summer time (29 Mar – 25 Oct 2026) else 17:00. */
export function inOverlap(t: number): boolean {
  const h = new Date(t).getUTCHours(), ny = t >= Date.UTC(2026, 2, 8, 7) && t < Date.UTC(2026, 10, 1, 6), ldn = t >= Date.UTC(2026, 2, 29, 1) && t < Date.UTC(2026, 9, 25, 1);
  return h >= (ny ? 12 : 13) && h < (ldn ? 16 : 17);
}
export const inAsia = (t: number) => new Date(t).getUTCHours() < 8; // (assumption) Asia session = 00:00–08:00 UTC

/** Close-based CISD: strong candle i is the first close beyond the body of the origin candle (last opposite-colour candle before the leg). */
export function shift(c: C[], i: number, dir: Dir): Shift | null {
  const short = dir === "SHORT", x = c[i];
  if (i < P.bodyLen + 1 || !(short ? x.c < x.o : x.c > x.o)) return null;
  let avg = 0; for (let k = i - P.bodyLen; k < i; k++) avg += body(c[k]) / P.bodyLen;
  if (body(x) < P.bodyMult * avg) return null;
  const leg = (y: C) => (short ? y.c > y.o : y.c < y.o);
  let d = i; while (d - 1 >= 0 && !leg(c[d - 1])) d--;
  const e = d - 1; let s = e; while (s - 1 >= 0 && leg(c[s - 1])) s--;
  if (s < 1 || e - s + 1 < P.minLeg) return null;
  const og = c[s - 1], level = short ? Math.min(og.o, og.c) : Math.max(og.o, og.c), beyond = (y: C) => (short ? y.c < level : y.c > level);
  if (!beyond(x)) return null;
  for (let k = d; k < i; k++) if (beyond(c[k])) return null;
  let extreme = short ? -Infinity : Infinity;
  for (let k = s; k <= i; k++) extreme = short ? Math.max(extreme, c[k].h) : Math.min(extreme, c[k].l);
  return { dir, s, d, origin: s - 1, level, extreme };
}
/** Two swing points within tol x ATR in the lookback before the leg, untouched until the leg; a candle of the leg / move, 1 to 4 candles before the shift candle,
 *  wicks beyond the level and closes back inside; the shift candle closes inside too. Returns the level or null. */
export function sweep(c: C[], piv: boolean[], atr: number[], sh: Shift, i: number, tol: number, lookback: number): number | null {
  const short = sh.dir === "SHORT", val = (k: number) => (short ? c[k].h : c[k].l), ps: number[] = [], k0 = Math.max(sh.s, i - P.sweepMax);
  for (let j = Math.max(1, sh.s - lookback); j <= sh.s - 2; j++) if (piv[j]) ps.push(j);
  // running extreme between each pivot and the leg start, so "untouched" is a single comparison
  const ext: number[] = new Array(ps.length); let run = short ? -Infinity : Infinity, at = sh.s - 1;
  for (let a = ps.length - 1; a >= 0; a--) { for (; at > ps[a]; at--) run = short ? Math.max(run, c[at].h) : Math.min(run, c[at].l); ext[a] = run; }
  for (let b = ps.length - 1; b >= 1; b--) for (let a = b - 1; a >= 0; a--) {
    if (!(Math.abs(val(ps[a]) - val(ps[b])) <= tol * atr[ps[b]])) continue;
    const L = short ? Math.max(val(ps[a]), val(ps[b])) : Math.min(val(ps[a]), val(ps[b]));
    if (short ? ext[a] > L : ext[a] < L) continue;
    if (!(short ? c[i].c < L : c[i].c > L)) continue;
    for (let k = k0; k < i; k++) if (short ? c[k].h > L && c[k].c < L : c[k].l < L && c[k].c > L) return L;
  }
  return null;
}
/** 30-day rolling Pearson correlation of 15m log returns, pair vs BTC, by pair candle index (NaN until 30 full days of both exist). */
export function rollingCorr(m15: C[], btc: C[], n: number = P.corrCandles): Float64Array {
  const N = m15.length, out = new Float64Array(N).fill(NaN), sx = new Float64Array(N + 1), sy = new Float64Array(N + 1), sxx = new Float64Array(N + 1), syy = new Float64Array(N + 1), sxy = new Float64Array(N + 1), bad = new Int32Array(N + 1);
  for (let i = 0; i < N; i++) {
    const q = Math.round((m15[i].t - btc[0].t) / M15), ok = i >= 1 && q >= 1 && q < btc.length && btc[q].t === m15[i].t;
    const x = ok ? Math.log(m15[i].c / m15[i - 1].c) * 100 : 0, y = ok ? Math.log(btc[q].c / btc[q - 1].c) * 100 : 0;
    sx[i + 1] = sx[i] + x; sy[i + 1] = sy[i] + y; sxx[i + 1] = sxx[i] + x * x; syy[i + 1] = syy[i] + y * y; sxy[i + 1] = sxy[i] + x * y; bad[i + 1] = bad[i] + (ok ? 0 : 1);
  }
  for (let i = n; i < N; i++) {
    const a = i + 1 - n, b = i + 1; if (bad[b] - bad[a]) continue;
    const X = sx[b] - sx[a], Y = sy[b] - sy[a], vx = sxx[b] - sxx[a] - (X * X) / n, vy = syy[b] - syy[a] - (Y * Y) / n;
    out[i] = (sxy[b] - sxy[a] - (X * Y) / n) / Math.sqrt(vx * vy);
  }
  return out;
}
export type Btc = { m15: C[]; atr: number[]; h4: C[]; bias: Bias[] };
export const makeBtc = (m15: C[], h4: C[]): Btc => ({ m15, atr: atr14(m15), h4, bias: btcBias(h4) });
export function btcAt(b: Btc, t: number): { bias: Bias; spike: boolean } {
  const T = t + M15, j = Math.floor((T - b.h4[0].t) / H4) - 1, q = Math.round((t - b.m15[0].t) / M15); let spike = false;
  for (let k = q - P.spikeCandles + 1; k <= q; k++) if (k >= 1 && k < b.m15.length && b.m15[k].h - b.m15[k].l > P.spikeMult * b.atr[k - 1]) spike = true;
  return { bias: j >= 0 && j < b.bias.length ? b.bias[j] : "NEUTRAL", spike };
}

export type Cand = { pair: string; i: number; time: number; dir: Dir; level: number; tap: string; sweep: boolean; fvg: boolean; volExp: boolean; chop: boolean; bias: Bias; spike: boolean; corr: number; entry: number | null; sl: number; tp: number; start: number };
/** Every CISD shift candle that passes `session`, with each rule recorded. Independent of the BTC filter. */
export function detect(pair: string, m15: C[], h4: C[], d1: C[], evalStart: number, btc: Btc | null, relaxed: boolean, session: (t: number) => boolean): Cand[] {
  const atr = atr14(m15), pH = pivots(m15, true), pL = pivots(m15, false), zones = htfZones(h4), corr = btc ? rollingCorr(m15, btc.m15) : null, out: Cand[] = [];
  const tol = relaxed ? P.relTol : P.eqTol, look = relaxed ? P.relLookback : P.eqLookback;
  for (let i = look; i < m15.length; i++) {
    const x = m15[i]; if (x.t < evalStart || !session(x.t)) continue;
    for (const dir of ["LONG", "SHORT"] as const) {
      const sh = shift(m15, i, dir); if (!sh) continue;
      const short = dir === "SHORT", tap = htfTap(m15, i, dir, zones, d1), sw = sweep(m15, short ? pH : pL, atr, sh, i, tol, look) !== null, g = fvg(m15, sh, i);
      let vs = 0, as = 0; for (let k = i - P.volLen; k < i; k++) vs += m15[k].v / P.volLen;
      for (let k = i - P.chopLen + 1; k <= i; k++) as += atr[k] / P.chopLen;
      const b = btc ? btcAt(btc, x.t) : { bias: "NEUTRAL" as Bias, spike: false };
      const start = g ? Math.max(i, g.m + 1) + 1 : i + 1, entry = g && start <= m15.length ? entryPrice(m15, sh, g, m15[start - 1].c) : null;
      const sl = short ? sh.extreme + P.slAtr * atr[i] : sh.extreme - P.slAtr * atr[i], tp = entry === null ? NaN : entry + P.rr * (entry - sl);
      out.push({ pair, i, time: x.t, dir, level: sh.level, tap, sweep: sw, fvg: !!g, volExp: x.v >= P.volMult * vs, chop: atr[i] < P.chopMult * as, bias: b.bias, spike: b.spike, corr: corr ? corr[i] : NaN, entry, sl, tp, start });
    }
  }
  return out;
}
export type Status = "TP" | "SL" | "TIME" | "OPEN";
export type Outcome = { status: Status | "NO_FILL" | "PENDING"; fill: number; exit: number; exitPrice: number; reason: string; mae: number; mfe: number };
/** Touch fills. SL in the fill candle or SL and TP in one candle = loss; TP is not counted in the fill candle. After 288 candles the trade closes at that candle's close. MAE / MFE in R, capped at 1R / 3R. */
export function resolve(c: C[], start: number, dir: Dir, entry: number, sl: number, tp: number): Outcome {
  const short = dir === "SHORT", risk = Math.abs(sl - entry), hitS = (x: C) => (short ? x.h >= sl : x.l <= sl), hitT = (x: C) => (short ? x.l <= tp : x.h >= tp);
  let f = -1, mae = 0, mfe = 0;
  const done = (status: Outcome["status"], exit: number, exitPrice: number, reason: string): Outcome => ({ status, fill: f, exit, exitPrice, reason, mae: Math.min(mae, 1), mfe: Math.min(mfe, P.rr) });
  for (let k = start; k < start + P.orderLife; k++) {
    if (k >= c.length) return done("PENDING", c.length - 1, NaN, "order still waiting at data end");
    if (short ? c[k].h >= entry : c[k].l <= entry) { f = k; break; }
  }
  if (f < 0) return done("NO_FILL", start + P.orderLife - 1, NaN, "no pullback within 12 candles");
  const adv = (x: C) => (short ? x.h - entry : entry - x.l) / risk, fav = (x: C) => (short ? entry - x.l : x.h - entry) / risk;
  mae = Math.max(0, adv(c[f]));
  if (hitS(c[f])) return done("SL", f, sl, "Stop Loss hit in the entry candle");
  for (let k = f + 1; k < c.length; k++) {
    const x = c[k]; mae = Math.max(mae, adv(x)); mfe = Math.max(mfe, fav(x));
    if (hitS(x)) return done("SL", k, sl, hitT(x) ? "Stop Loss and Take Profit in the same candle (counted as loss)" : "Stop Loss hit before Take Profit");
    if (hitT(x)) return done("TP", k, tp, "Take Profit 1:3 hit");
    if (k - f >= P.maxHold) return done("TIME", k, x.c, "max hold 288 candles: closed at the candle close");
  }
  return done("OPEN", c.length - 1, c[c.length - 1].c, "still open at data end");
}
/** R after costs: maker on entry and Take Profit; taker + slippage on Stop Loss; taker on a time exit. */
export function netR(status: Status, dir: Dir, entry: number, sl: number, exitPrice: number): number {
  const risk = Math.abs(sl - entry), gross = (dir === "SHORT" ? entry - exitPrice : exitPrice - entry) / risk;
  const fee = status === "TP" ? P.maker : status === "SL" ? P.taker + P.slip : P.taker;
  return status === "OPEN" ? 0 : gross - (P.maker * entry + fee * exitPrice) / risk;
}
export type Filter = { bias: boolean; spike: boolean; corr: boolean };
export type Trade = { pair: string; dir: Dir; shiftTime: number; orderTime: number; tap: string; bias: Bias; corr: number; entry: number; sl: number; tp: number; riskPct: number; fillTime: number; exitTime: number; hold: number; status: Status; exitPrice: number; reason: string; grossR: number; netR: number; mae: number; mfe: number };
export const blocks = (x: Cand, f: Filter) => ({ bias: f.bias && (x.dir === "LONG" ? x.bias === "BEARISH" : x.bias === "BULLISH"), spike: f.spike && x.spike, corr: f.corr && x.corr < P.corrMin });
/** One pair's candidates in time order → trades and one outcome label per candidate. */
export function simulate(cands: Cand[], m15: C[], f: Filter): { trades: Trade[]; outcomes: string[] } {
  const trades: Trade[] = [], outcomes: string[] = []; let busy = -1;
  for (const x of cands) {
    const b = blocks(x, f), short = x.dir === "SHORT";
    const label = (() => {
      if (!x.tap || !x.sweep || !x.fvg) return "FALSE CISD";
      if (!x.volExp) return "SKIPPED no volume expansion";
      if (x.chop) return "SKIPPED choppy range";
      if (b.bias || b.spike || b.corr) return "BLOCKED " + [b.bias && "bias", b.spike && "spike", b.corr && "correlation"].filter(Boolean).join("+");
      if (x.i <= busy) return "SKIPPED pair already has a trade or order";
      if (x.entry === null || !(short ? x.sl > x.entry : x.sl < x.entry) || !(x.tp > 0)) return "SKIPPED price already back through the entry zone";
      const risk = Math.abs(x.sl - x.entry);
      if (risk / x.entry < P.minStopPct) return "SKIPPED stop distance under 0.4%";
      const o = resolve(m15, x.start, x.dir, x.entry, x.sl, x.tp);
      busy = o.status === "OPEN" || o.status === "PENDING" ? Infinity : o.exit;
      if (o.status === "NO_FILL" || o.status === "PENDING") return `SKIPPED ${o.reason}`;
      const st = o.status as Status;
      trades.push({ pair: x.pair, dir: x.dir, shiftTime: x.time, orderTime: m15[x.start].t, tap: x.tap, bias: x.bias, corr: x.corr, entry: x.entry, sl: x.sl, tp: x.tp, riskPct: (risk / x.entry) * 100, fillTime: m15[o.fill].t, exitTime: m15[o.exit].t + (st === "TIME" || st === "OPEN" ? M15 : 0), hold: o.exit - o.fill,
        status: st, exitPrice: o.exitPrice, reason: o.reason, grossR: st === "OPEN" ? 0 : (short ? x.entry - o.exitPrice : o.exitPrice - x.entry) / risk, netR: netR(st, x.dir, x.entry, x.sl, o.exitPrice), mae: o.mae, mfe: o.mfe });
      return st;
    })();
    outcomes.push(label);
  }
  return { trades, outcomes };
}
