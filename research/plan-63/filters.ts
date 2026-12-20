// Plan-63 — BTC market filters F1 / F2 / F3: a pure yes/no screen on Plan-62 baseline signals. Nothing here creates a signal or is tuned.
import { H1, type Candle, type Dir } from "../plan-62/engine";
export const H4 = 4 * H1;
export const FILTER = { emaLen: 50, shockPct: 3.0, chgHours: 24 } as const;

/** Standard EMA (alpha = 2 / (len + 1)) seeded with the SMA of the first `len` values; null before the seed exists. */
export function ema(values: number[], len: number): (number | null)[] {
  const out: (number | null)[] = values.map(() => null), a = 2 / (len + 1);
  if (values.length < len) return out;
  let e = values.slice(0, len).reduce((x, y) => x + y, 0) / len;
  out[len - 1] = e;
  for (let i = len; i < values.length; i++) { e = values[i] * a + e * (1 - a); out[i] = e; }
  return out;
}

export type Btc = { h4Time: number; h4Close: number; ema50: number; h1Time: number; chg24: number };
const contiguous = (cs: Candle[], step: number) => cs.every((c, i) => c.t === cs[0].t + i * step);

/** BTC values at time T from candles that closed at or before T (a candle closing exactly at T counts). */
export function btcReader(h1: Candle[], h4: Candle[]) {
  if (!contiguous(h1, H1) || !contiguous(h4, H4)) throw new Error("BTC filter candles have a gap");
  const e = ema(h4.map((c) => c.c), FILTER.emaLen);
  return (T: number): Btc => {
    const j = Math.floor((T - h4[0].t) / H4) - 1, i = Math.floor((T - h1[0].t) / H1) - 1, p = i - FILTER.chgHours;
    if (j < 0 || j >= h4.length || e[j] === null || p < 0 || i >= h1.length) throw new Error(`BTC filter data does not cover ${new Date(T).toISOString()}`);
    return { h4Time: h4[j].t, h4Close: h4[j].c, ema50: e[j]!, h1Time: h1[i].t, chg24: (h1[i].c / h1[p].c - 1) * 100 };
  };
}

export const allowF1 = (dir: Dir, b: Btc) => (dir === "LONG" ? b.h4Close > b.ema50 : b.h4Close < b.ema50);
export const allowF2 = (dir: Dir, b: Btc) => (dir === "LONG" ? !(b.chg24 <= -FILTER.shockPct) : !(b.chg24 >= FILTER.shockPct));
export const allowF3 = (dir: Dir, b: Btc) => allowF1(dir, b) && allowF2(dir, b);
