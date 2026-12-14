// Plan-36 offline port of "LinReg Candles + Kalman Buy (SL/TP + Stats)" (research/plan-36/linreg_kalman_buy.pine) with its
// DEFAULT inputs: LinReg length 11, signal SMA 7, Kalman short 10 / long 25 (R 0.01, Q 0.1), candle source "LinReg candle",
// touch tolerance 0, reject when a Kalman sell happened in the last 5 candles, SL buffer 0, RR 1:3, one trade at a time,
// SL checked before TP on the same candle, exits only from the candle after entry. Research only — never imported by the live bot.
export interface Bar { openTime: number; open: number; high: number; low: number; close: number; volume: number }
export interface LkTrade {
  symbol: string; signalBar: number; signalAt: number; // signal candle open time / close time (ms)
  entry: number; stop: number; target: number;
  exitBar: number | null; exitAt: number | null; result: "TP" | "SL" | "OPEN"; exitPrice: number | null; movePct: number | null;
}
export const LK = { linLen: 11, sigSmooth: 7, shortLen: 10, longLen: 25, R: 0.01, Q: 0.1, sellLookback: 5, rr: 3, barMs: 300_000 } as const;

function linreg(src: number[], i: number, n: number): number {
  if (i < n - 1) return NaN;
  let sx = 0, sy = 0, sxy = 0, sxx = 0;
  for (let k = 0; k < n; k++) { const y = src[i - n + 1 + k]!; sx += k; sy += y; sxy += k * y; sxx += k * k; }
  const slope = (n * sxy - sx * sy) / (n * sxx - sx * sx), intercept = (sy - slope * sx) / n;
  return intercept + slope * (n - 1);
}
/** Kalman filter exactly as the Pine function: state starts at src[1] (na on bar 0), error_est also updates on bar 0. */
function kalman(src: number[], length: number): number[] {
  const out: number[] = []; let est = NaN, errEst = 1.0; const errMeas = LK.R * length;
  for (let i = 0; i < src.length; i++) {
    if (Number.isNaN(est)) est = i >= 1 ? src[i - 1]! : NaN;
    const pred = est, gain = errEst / (errEst + errMeas);
    est = pred + gain * (src[i]! - pred);
    errEst = (1 - gain) * errEst + LK.Q / length;
    out.push(est);
  }
  return out;
}

export interface LkSeries { lrOpen: number[]; lrHigh: number[]; lrLow: number[]; lrClose: number[]; lrSignal: number[]; flipUp: boolean[]; flipDn: boolean[] }
export function series(bars: Bar[]): LkSeries {
  const o = bars.map((b) => b.open), h = bars.map((b) => b.high), l = bars.map((b) => b.low), c = bars.map((b) => b.close);
  const lrOpen = o.map((_, i) => linreg(o, i, LK.linLen)), lrHigh = h.map((_, i) => linreg(h, i, LK.linLen));
  const lrLow = l.map((_, i) => linreg(l, i, LK.linLen)), lrClose = c.map((_, i) => linreg(c, i, LK.linLen));
  const lrSignal = lrClose.map((_, i) => {
    if (i < LK.sigSmooth - 1) return NaN; let s = 0;
    for (let k = i - LK.sigSmooth + 1; k <= i; k++) s += lrClose[k]!;
    return s / LK.sigSmooth; // NaN propagates like Pine's na
  });
  const sk = kalman(c, LK.shortLen), lk = kalman(c, LK.longLen);
  const up = c.map((_, i) => sk[i]! > lk[i]!); // NaN comparisons are false, like Pine
  const flipUp = up.map((u, i) => i > LK.longLen && u && !(i > 0 && up[i - 1]));
  const flipDn = up.map((u, i) => i > LK.longLen && !u && i > 0 && up[i - 1]!);
  return { lrOpen, lrHigh, lrLow, lrClose, lrSignal, flipUp, flipDn };
}

/** Runs the script over 5m bars in order (bar 0 = first chart bar); like TradingView, a missing exchange candle is simply absent. */
export function runLinRegKalman(symbol: string, bars: Bar[]): LkTrade[] {
  const s = series(bars); const trades: LkTrade[] = []; let open: LkTrade | null = null; let lastDn = -1;
  for (let i = 0; i < bars.length; i++) {
    if (s.flipDn[i]) lastDn = i;
    const cH = s.lrHigh[i]!, cL = s.lrLow[i]!, cC = s.lrClose[i]!, sig = s.lrSignal[i]!;
    if (open && i > open.signalBar) {
      if (cL <= open.stop) { open.result = "SL"; open.exitPrice = open.stop; }
      else if (cH >= open.target) { open.result = "TP"; open.exitPrice = open.target; }
      if (open.result !== "OPEN") { open.exitBar = i; open.exitAt = bars[i]!.openTime + LK.barMs; open.movePct = (open.exitPrice! - open.entry) / open.entry * 100; open = null; }
    }
    const touch = !Number.isNaN(sig) && cL <= sig && cH >= sig;
    const sellRecent = LK.sellLookback > 0 && lastDn >= 0 && i - lastDn <= LK.sellLookback;
    const base = s.flipUp[i]! && touch && !sellRecent && !Number.isNaN(cC) && cC > cL;
    if (base && !open) {
      open = { symbol, signalBar: i, signalAt: bars[i]!.openTime + LK.barMs, entry: cC, stop: cL, target: cC + LK.rr * (cC - cL), exitBar: null, exitAt: null, result: "OPEN", exitPrice: null, movePct: null };
      trades.push(open);
    }
  }
  return trades;
}
