// Plan-58 — sensitivity study of CISD LONG Only v2: the same rules as research/plan-57, with the downtrend window as a parameter.
// Only the eight variants of the owner's grid exist; nothing else is tuned. No SHORT side exists in this file.
import { H1, M1, RULES as BASE, norm, strong, type Candle, type Signal } from "../plan-57/engine";
export { H1, M1, type Candle, type Signal };

export type Variant = { id: string; n: number; rMin: number; gMax: number; wb: number; wr: number };
const WINDOWS = [["A", 16, 12, 4], ["B", 14, 10, 4], ["C", 12, 8, 4], ["D", 16, 10, 6]] as const;
const WEAK = [["s", 0.6, 0.8], ["r", 0.8, 1.0]] as const;
export const VARIANTS: Variant[] = WINDOWS.flatMap(([w, n, rMin, gMax]) => WEAK.map(([k, wb, wr]) => ({ id: `${w}-${k}`, n, rMin, gMax, wb, wr })));

const body = (c: Candle) => Math.abs(c.c - c.o), range = (c: Candle) => c.h - c.l;
const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const red = (c: Candle) => c.c < c.o, green = (c: Candle) => c.c > c.o;

/** Do the N closed 1H candles `w` pass every downtrend rule of variant `v`? */
export function windowOk(w: Candle[], v: Variant): boolean {
  const reds = w.filter(red), greens = w.filter(green), first = w[0], last = w[w.length - 1];
  if (w.length !== v.n || reds.length < v.rMin || greens.length > v.gMax) return false;
  const ab = avg(reds.map(body)), ar = avg(reds.map(range));
  if (!greens.every((g) => body(g) <= v.wb * ab && range(g) <= v.wr * ar)) return false;
  if (!red(last) || !(last.c < first.o)) return false;
  const lowest = Math.min(...w.map((c) => c.l));
  return w.slice(-BASE.lowInLast).some((c) => c.l === lowest);
}
/** Is X ONE bullish candle that opens at/below the open of the candle before it and closes above it? */
export const crosses = (prev: Candle, x: Candle) => green(x) && x.o <= prev.o && x.c > prev.o;

export type MonthResult = { signals: Signal[]; tested: number; windowsOk: number; valid: number; detected: number; expired: number; failed: number; monthEnd: number; ignored: number; zeroRisk: number };

/**
 * One coin, one month, one variant. `h1` = warm-up + month (contiguous, hourly), `m1` = the month's 1m candles from `monthStart`.
 * Only 1H candles that open inside the month can be CISD candles. One setup or trade per coin at a time.
 */
export function runMonth(h1: Candle[], m1: Candle[], monthStart: number, monthEnd: number, v: Variant): MonthResult {
  const out: MonthResult = { signals: [], tested: 0, windowsOk: 0, valid: 0, detected: 0, expired: 0, failed: 0, monthEnd: 0, ignored: 0, zeroRisk: 0 };
  let wait: { level: number; zone: number; t0: number; cisdTime: number } | null = null;
  let trade: Signal | null = null;
  for (let i = 0; i < h1.length; i++) {
    const hc = h1[i];
    if (hc.t < monthStart) continue;
    const T = hc.t + H1, k0 = (hc.t - monthStart) / M1;
    for (let k = k0; k < k0 + 60 && k < m1.length; k++) {
      const c = m1[k];
      if (trade) {
        const sl = c.l <= trade.sl, tp = c.h >= trade.tp;
        if (sl || tp) { trade.result = sl ? "SL" : "TP"; trade.r = sl ? -1 : BASE.rr; trade.exitTime = c.t; trade = null; }
      } else if (wait && strong(m1, k) && c.c > wait.zone) {
        const noWick = c.l === Math.min(c.o, c.c), sl = noWick ? m1[k - 1].l : c.l, risk = norm(c.c - sl);
        if (!(risk > 0)) { out.zeroRisk++; continue; }
        trade = { cisdTime: wait.cisdTime, level: wait.level, zone: wait.zone, entryTime: c.t + M1, entry: c.c, sl, tp: norm(c.c + BASE.rr * risk), risk, riskPct: (risk / c.c) * 100, slFromPrev: noWick, result: "OPEN", exitTime: null, r: 0, feeR: (BASE.feeRoundTrip * c.c) / risk };
        out.signals.push(trade); wait = null;
      }
    }
    if (wait) {
      if (hc.c < wait.level) { out.failed++; wait = null; }
      else if (T >= wait.t0 + BASE.expiryMs) { out.expired++; wait = null; }
    }
    if (i < v.n) continue;
    out.tested++;
    if (!windowOk(h1.slice(i - v.n, i), v)) continue;
    out.windowsOk++;
    if (!crosses(h1[i - 1], hc)) continue;
    out.valid++;
    if (wait || trade) out.ignored++;
    else { out.detected++; if (T >= monthEnd) out.monthEnd++; else wait = { level: h1[i - 1].o, zone: hc.c, t0: T, cisdTime: hc.t }; }
  }
  if (wait) out.monthEnd++;
  return out;
}
