// Plan-50 — OFFLINE RESEARCH ONLY. Line-by-line port of research/plan-50/Final_Optimized_BUY_Indicator_v6.pine
// (SHA-256 88fb6d93…7ab2b53) with its DEFAULT inputs: LinReg 11 / SMA 7, Kalman 10 / 25 (R 0.01, Q 0.1), EMA filter 200 "Touch or Above",
// strict EMA 9 > 21 > 200 and close > EMA 200, touch tolerance 0, no Kalman sell in the last 5 candles, bullish chart candle whose body
// overlaps the LinReg body, ENTRY = chart candle close, SL = LinReg close (buffer 0), TP = 1:3, exits checked on the real chart candle from
// the candle after entry, SL before TP on the same candle, one trade at a time, BUY only.
// The three "Extra BUY Filters" of this version — A) ADX + DI (14 / 14 / 20), B) 15m trend (EMA 9 > EMA 21 on the last CONFIRMED 15m candle),
// C) Volume (> SMA 20 x 1.0) — are ALL OFF by default in the uploaded script, so the FINAL BUY signal = original setup AND strict EMA filter.
// They are ported too (closed candles only) and reported separately as "what if switched on"; they never change the main result.
// Never imported by the live bot.
export interface Bar { t: number; o: number; h: number; l: number; c: number; v: number }
export const P = { linLen: 11, sigSmooth: 7, shortLen: 10, longLen: 25, R: 0.01, Q: 0.1, emaFast: 9, emaMid: 21, emaTrend: 200, volLen: 20, volMult: 1.0, adxDiLen: 14, adxSmooth: 14, adxThreshold: 20, mtfMs: 900_000, mtfFast: 9, mtfSlow: 21, sellLookback: 5, rr: 3, barMs: 300_000 } as const;
export interface Trade { symbol: string; bar: number; at: number; entry: number; stop: number; target: number; exitBar: number | null; exitAt: number | null; result: "TP" | "SL" | "OPEN" }
type Row = { lrO: number; lrH: number; lrL: number; lrC: number; sig: number; kS: number; eS: number; kL: number; eL: number; up: boolean; flipUp: boolean; flipDn: boolean; e9: number; e21: number; e200: number; vSma: number };
export interface Check { orig: boolean; final: boolean; adx: boolean; mtf: boolean; vol: boolean; all: boolean; entry: number; stop: number; target: number }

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
// ---- Extra BUY filters (closed candles) ----
/** Pine ta.rma: seeded with the SMA of the first `len` values that are all present, then Wilder smoothing. */
export function rma(src: number[], len: number): number[] {
  const out: number[] = []; let prev = NaN;
  for (let i = 0; i < src.length; i++) {
    if (Number.isNaN(prev)) { let s = 0, ok = i >= len - 1; for (let k = i - len + 1; ok && k <= i; k++) { if (Number.isNaN(src[k]!)) ok = false; else s += src[k]!; } prev = ok ? s / len : NaN; }
    else prev = (src[i]! + (len - 1) * prev) / len; // a missing value after the seed cannot happen with these inputs
    out.push(prev);
  }
  return out;
}
/** Pine ta.dmi(diLength, adxSmoothing) -> [+DI, -DI, ADX]. */
export function dmi(bars: Bar[], diLen: number, adxLen: number) {
  const tr: number[] = [], pdm: number[] = [], mdm: number[] = [];
  for (let i = 0; i < bars.length; i++) { const b = bars[i]!, p = bars[i - 1];
    if (!p) { tr.push(NaN); pdm.push(NaN); mdm.push(NaN); continue; }
    const up = b.h - p.h, down = p.l - b.l;
    tr.push(Math.max(b.h - b.l, Math.abs(b.h - p.c), Math.abs(b.l - p.c))); pdm.push(up > down && up > 0 ? up : 0); mdm.push(down > up && down > 0 ? down : 0); }
  const t = rma(tr, diLen), p = rma(pdm, diLen), m = rma(mdm, diLen), fix = (a: number[]) => { let last = NaN; return a.map((x) => (Number.isNaN(x) ? last : (last = x))); };
  const plus = fix(p.map((x, i) => 100 * x / t[i]!)), minus = fix(m.map((x, i) => 100 * x / t[i]!));
  const adx = rma(plus.map((x, i) => { const s = x + minus[i]!; return Math.abs(x - minus[i]!) / (s === 0 ? 1 : s); }), adxLen).map((x) => 100 * x);
  return { plus, minus, adx };
}
/** request.security(tf, [ema(close, fast)[1], ema(close, slow)[1]], lookahead_on): for every chart candle, the EMAs of the last fully closed higher-timeframe candle. */
export function mtfTrend(bars: Bar[], tfMs: number, fast: number, slow: number): boolean[] {
  const closes: number[] = [], idx: number[] = []; let cur = -1;
  for (const b of bars) { const k = Math.floor(b.t / tfMs); if (k !== cur) { cur = k; closes.push(b.c); } else closes[closes.length - 1] = b.c; idx.push(closes.length - 1); }
  const e = (len: number) => { const out: number[] = []; let prev = NaN; const a = 2 / (len + 1);
    for (let i = 0; i < closes.length; i++) { if (i < len - 1) prev = NaN; else if (Number.isNaN(prev)) { let s = 0; for (let k = i - len + 1; k <= i; k++) s += closes[k]!; prev = s / len; } else prev = a * closes[i]! + (1 - a) * prev; out.push(prev); } return out; };
  const f = e(fast), s = e(slow);
  return idx.map((k) => k >= 1 && f[k - 1]! > s[k - 1]!); // NaN comparisons are false, like na in Pine (fail-closed)
}
export class Indicator {
  readonly rows: Row[] = []; private o: number[] = []; private h: number[] = []; private l: number[] = []; private c: number[] = []; private v: number[] = [];
  private lastDn: number[] = []; readonly adxOk: boolean[]; readonly mtfOk: boolean[];
  constructor(readonly bars: Bar[]) { for (let i = 0; i < bars.length; i++) { const b = bars[i]!, r = this.step(i, b); this.rows.push(r); this.o.push(b.o); this.h.push(b.h); this.l.push(b.l); this.c.push(b.c); this.v.push(b.v); this.lastDn.push(r.flipDn ? i : i > 0 ? this.lastDn[i - 1]! : -1); }
    const d = dmi(bars, P.adxDiLen, P.adxSmooth); this.adxOk = bars.map((_, i) => d.adx[i]! > P.adxThreshold && d.plus[i]! > d.minus[i]!);
    this.mtfOk = mtfTrend(bars, P.mtfMs, P.mtfFast, P.mtfSlow); }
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
  /** The script's signal expressions for bar i: `final` is what the uploaded script plots (extra filters OFF); adx / mtf / vol / all are the same signal with an extra filter switched ON (barstate.isconfirmed is the caller's business: pass the closed candle). */
  check(i: number, b: Bar = this.bars[i]!, r: Row = this.rows[i]!): Check {
    const dn = r.flipDn ? i : i > 0 ? this.lastDn[i - 1]! : -1;
    const touch = !Number.isNaN(r.sig) && r.lrL <= r.sig && r.lrH >= r.sig;
    const sellRecent = P.sellLookback > 0 && dn >= 0 && i - dn <= P.sellLookback;
    const chartOk = b.c > b.o && b.c >= Math.min(r.lrO, r.lrC) && b.o <= Math.max(r.lrO, r.lrC);
    const emaOk = !Number.isNaN(r.e200) && b.h >= r.e200;
    const stop = r.lrC, entry = b.c;
    const orig = r.flipUp && touch && !sellRecent && chartOk && emaOk && !Number.isNaN(stop) && entry > stop;
    const emaBuyOk = r.e9 > r.e21 && r.e21 > r.e200 && b.c > r.e200; // NaN comparisons are false, like na in Pine
    const volOk = !Number.isNaN(r.vSma) && b.v > r.vSma * P.volMult, adxOk = this.adxOk?.[i] === true, mtfOk = this.mtfOk?.[i] === true;
    const final = orig && emaBuyOk; // baseSignal = origBaseSignal and emaBuyOk and extraOk, extraOk = true while useAdx / useMtf / useVol are false
    return { orig, final, adx: final && adxOk, mtf: final && mtfOk, vol: final && volOk, all: final && adxOk && mtfOk && volOk, entry, stop, target: entry + P.rr * (entry - stop) };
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
