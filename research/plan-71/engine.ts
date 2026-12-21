// Plan-71: filters and entry types tested one at a time on top of the unchanged Plan-70 rules (signal only when the 15M sweep candle is in a valid 4H order block, TP 3R).
// Detection is the Plan-69 / Plan-70 code, re-exported. New here: the five filters, the two extra entries, and order handling with stricter fills and funding. Offline research only.
import { R, M1, M15, H4, strong, type C, type Side, type Sig, type Block } from "../plan-70/engine";
export * from "../plan-70/engine";

export const P = {
  atrMin: 0.5, atrMax: 3, // filter 4: stop distance in 15M ATR(14)
  m5: 300_000, // entry 3 timeframe
  sessLocalFrom: 8, sessLocalTo: 17, // filter 5: London 08:00-17:00 London time, New York 08:00-17:00 New York time
};
export type Cols = { t: Float64Array; o: Float64Array; h: Float64Array; l: Float64Array; c: Float64Array };
/** First index whose time is >= t. */
export const idx = (t: Float64Array, x: number) => { let a = 0, b = t.length; while (a < b) { const m = (a + b) >> 1; if (t[m] < x) a = m + 1; else b = m; } return a; };

// ---- Filter 1: 4H swing trend. Swings are 2 candles each side, known when the 2nd candle after them closes.
/** Per 4H candle i: the trend known once candle i has closed. +1 = last two swing highs AND last two swing lows both rising, -1 = both falling, 0 = anything else. */
export function trend4h(h: C[]): Int8Array {
  const out = new Int8Array(h.length); const hi: number[] = [], lo: number[] = [];
  const sw = (i: number, top: boolean) => { for (let d = 1; d <= 2; d++) for (const j of [i - d, i + d]) { if (j < 0 || j >= h.length) return false; if (top ? h[j].h >= h[i].h : h[j].l <= h[i].l) return false; } return true; };
  for (let i = 0; i < h.length; i++) {
    if (i >= 4) { if (sw(i - 2, true)) hi.push(h[i - 2].h); if (sw(i - 2, false)) lo.push(h[i - 2].l); }
    const a = hi.length, b = lo.length;
    if (a >= 2 && b >= 2) out[i] = hi[a - 1] > hi[a - 2] && lo[b - 1] > lo[b - 2] ? 1 : hi[a - 1] < hi[a - 2] && lo[b - 1] < lo[b - 2] ? -1 : 0;
  }
  return out;
}
/** Trend from 4H candles that closed at or before t. */
export function trendAt(h: C[], tr: Int8Array, t: number): number {
  let a = 0, b = h.length; while (a < b) { const m = (a + b) >> 1; if (h[m].t + H4 <= t) a = m + 1; else b = m; }
  return a ? tr[a - 1] : 0;
}

// ---- Filter 2: first tap. A tap = one unbroken run of 15M candles that touch the block. First tap = no earlier run since the block became known.
export function firstTap(side: Side, sigT: number, c: C[], iSweep: number, blocks: Block[]): boolean {
  const sw = c[iSweep];
  for (const b of blocks) {
    if (!(b.side === side && b.knownAt <= sw.t && b.brokenAt > sigT && sw.h >= b.lo && sw.l <= b.hi)) continue;
    let first = true, left = false;
    for (let q = iSweep - 1; q >= 0 && c[q].t >= b.knownAt; q--) {
      const touch = c[q].h >= b.lo && c[q].l <= b.hi;
      if (!touch) left = true; else if (left) { first = false; break; }
    }
    if (first) return true;
  }
  return false;
}

// ---- Filter 3: the CISD move (candles after the delivery leg up to the CISD candle) leaves a 3-candle gap. Returns the time the gap is known (close of its 3rd candle, which may be the candle after the CISD candle), or 0.
export function fvgKnown(c: C[], iOrigin: number, iCisd: number, side: Side): number {
  const sell = side === "SELL", grn = (x: C) => (sell ? x.c > x.o : x.c < x.o);
  let e = iOrigin; while (e + 1 < iCisd && grn(c[e + 1])) e++;
  for (let m = e + 1; m <= iCisd; m++) {
    if (m < 1 || m + 1 >= c.length) continue;
    if (sell ? c[m - 1].l > c[m + 1].h : c[m - 1].h < c[m + 1].l) return c[m + 1].t + M15;
  }
  return 0;
}

// ---- Filter 5: London and New York sessions, with daylight saving (UK: last Sunday of March to last Sunday of October; US: 2nd Sunday of March to 1st Sunday of November).
const nthSun = (y: number, mo: number, n: number) => { const d = new Date(Date.UTC(y, mo, 1)); return Date.UTC(y, mo, 1 + ((7 - d.getUTCDay()) % 7) + 7 * (n - 1)); };
const lastSun = (y: number, mo: number) => { const d = new Date(Date.UTC(y, mo + 1, 0)); return Date.UTC(y, mo, d.getUTCDate() - d.getUTCDay()); };
export function londonNy(t: number): boolean {
  const y = new Date(t).getUTCFullYear(), hr = (t % 86_400_000) / 3_600_000;
  const uk = t >= lastSun(y, 2) + 3_600_000 && t < lastSun(y, 9) + 3_600_000 ? 1 : 0, us = t >= nthSun(y, 2, 2) + 7 * 3_600_000 && t < nthSun(y, 10, 1) + 6 * 3_600_000 ? -4 : -5;
  const lon = hr + uk, ny = hr + us;
  return (lon >= P.sessLocalFrom && lon < P.sessLocalTo) || (ny >= P.sessLocalFrom && ny < P.sessLocalTo);
}
export const baseSession = (t: number) => { const h = new Date(t).getUTCHours(); return h >= R.sessFrom && h < R.sessTo; };

// ---- Orders. Limit orders fill only when price trades BEYOND the level (entry and take profit). The stop triggers on a touch. Stop before target inside one minute.
export type Order = { side: Side; startT: number; armT: number; entry: number; sl: number; tp: number; far: number; extreme: number };
export type Status = "TP HIT" | "SL HIT" | "NOT FILLED" | "OPEN" | "PENDING";
export type Outcome = { status: Status; reason: string; fillT: number; endT: number; entry: number; sl: number; tp: number; exit: number; r: number; fee: number; funding: number; rNet: number };
export type Fund = { t: Float64Array; r: Float64Array };
const none = (status: Status, reason: string, endT: number, o: { entry: number; sl: number; tp: number }): Outcome => ({ status, reason, fillT: 0, endT, entry: o.entry, sl: o.sl, tp: o.tp, exit: 0, r: 0, fee: 0, funding: 0, rNet: 0 });

/** Runs an open position from minute index i0. checkTp = false for the minute a limit order filled in (no target in the entry minute).
 *  Costs in R: entry fee (maker for a limit, taker + slippage for a market entry), exit fee (maker at the target, taker + slippage at the stop),
 *  funding for every payment time fillT < t <= exit time, at that minute's open price (a short receives a positive rate, a long pays it). */
export function manage(side: Side, fillT: number, entry: number, sl: number, tp: number, market: boolean, i0: number, m: Cols, fund: Fund): Outcome {
  const sell = side === "SELL", risk = Math.abs(sl - entry);
  const done = (status: Status, reason: string, endT: number, exit: number): Outcome => {
    if (status === "OPEN") return { status, reason, fillT, endT, entry, sl, tp, exit: 0, r: 0, fee: 0, funding: 0, rNet: 0 };
    const r = (sell ? entry - exit : exit - entry) / risk;
    const fee = (entry * (market ? R.taker + R.slip : R.maker) + exit * (status === "TP HIT" ? R.maker : R.taker + R.slip)) / risk;
    let f = 0;
    for (let q = idx(fund.t, fillT + 1); q < fund.t.length && fund.t[q] <= endT; q++) {
      const k = idx(m.t, fund.t[q]), px = k < m.t.length ? m.o[k] : entry;
      f += ((sell ? 1 : -1) * fund.r[q] * px) / risk;
    }
    return { status, reason, fillT, endT, entry, sl, tp, exit, r, fee, funding: f, rNet: r - fee + f };
  };
  for (let i = i0; i < m.t.length; i++) {
    const first = !market && i === i0;
    if (sell ? m.h[i] >= sl : m.l[i] <= sl) return done("SL HIT", first ? "stop loss hit in the entry minute" : "stop loss hit", m.t[i] + M1, sl);
    if (!first && (sell ? m.l[i] < tp : m.h[i] > tp)) return done("TP HIT", "take profit hit", m.t[i] + M1, tp);
  }
  return done("OPEN", "data ends", m.t.length ? m.t[m.t.length - 1] + M1 : 0, 0);
}

/** One limit order from startT. Before armT (filter 3: the gap is not confirmed yet) the order cannot fill; price trading through the entry before then cancels it. */
export function follow(o: Order, m: Cols, fund: Fund, sess: (t: number) => boolean): Outcome {
  const sell = o.side === "SELL", deadline = o.startT + R.retest * M15;
  for (let i = idx(m.t, o.startT); i < m.t.length; i++) {
    const t = m.t[i], h = m.h[i], l = m.l[i];
    if (t >= deadline) return none("NOT FILLED", "no retest within 20 candles", deadline, o);
    if (sell ? h > o.entry : l < o.entry) {
      if (t < o.armT) return none("NOT FILLED", "retest came before the FVG was confirmed", t + M1, o);
      if (!sess(t)) return none("NOT FILLED", "retest came outside the session", t + M1, o);
      return manage(o.side, t, o.entry, o.sl, o.tp, false, i, m, fund);
    }
    if (sell ? l <= o.tp : h >= o.tp) return none("NOT FILLED", "target reached before entry", t + M1, o);
    if (sell ? h > o.extreme : l < o.extreme) return none("NOT FILLED", "sweep extreme broken before entry", t + M1, o);
    if ((t + M1) % M15 === 0 && (sell ? m.c[i] > o.far : m.c[i] < o.far)) return none("NOT FILLED", "15M close beyond the far side of the zone", t + M1, o);
  }
  return none("PENDING", "data ends", m.t.length ? m.t[m.t.length - 1] + M1 : 0, o);
}

/** Entry 3: after the 15M signal, wait for a 5M CISD inside the origin zone: a run of 5M candles towards the zone that trades beyond its near edge, then a strong (60% body)
 *  5M candle that is the first close back beyond the open of that run's first candle. Entry at market at that close (taker + slippage). Same stop; target 3R from the real entry.
 *  Cancels as the base order (20 x 15M candles, base target first, sweep extreme broken, 15M close beyond the far side). `ok` can veto the entry (filter 4 on the real entry). */
export function follow5m(o: Order, near: number, tpAt: (entry: number) => number, m: Cols, fund: Fund, sess: (t: number) => boolean, ok: (entry: number) => string = () => ""): Outcome {
  const sell = o.side === "SELL", g = sell ? 1 : -1, deadline = o.startT + R.retest * M15;
  let runO = NaN, runHi = -Infinity, live = false, prevGreen = false, i = idx(m.t, o.startT);
  for (let t0 = o.startT; t0 < deadline; t0 += P.m5) {
    let n = 0, O = 0, H = -Infinity, L = Infinity, Cl = 0;
    for (; i < m.t.length && m.t[i] < t0 + P.m5; i++) { // candle in SELL orientation
      const hh = sell ? m.h[i] : -m.l[i], ll = sell ? m.l[i] : -m.h[i];
      if (!n++) O = g * m.o[i]; H = Math.max(H, hh); L = Math.min(L, ll); Cl = g * m.c[i];
    }
    if (i >= m.t.length && (!n || m.t[i - 1] + M1 < t0 + P.m5)) return none("PENDING", "data ends", m.t[m.t.length - 1] + M1, o);
    if (!n) { live = false; prevGreen = false; continue; }
    const end = t0 + P.m5;
    if (H > g * o.extreme) return none("NOT FILLED", "sweep extreme broken before entry", end, o);
    if (L <= g * o.tp) return none("NOT FILLED", "target reached before entry", end, o);
    const green = Cl > O;
    if (green) { if (!prevGreen) { runO = O; runHi = -Infinity; live = true; } runHi = Math.max(runHi, H); }
    else if (live) {
      runHi = Math.max(runHi, H);
      if (Cl < runO) {
        live = false;
        if (runHi > g * near && Cl < O && H > L && (O - Cl) / (H - L) >= R.strongBody && sess(end - M1)) {
          const entry = g * Cl; if (!(sell ? o.sl > entry : o.sl < entry)) return none("NOT FILLED", "5M CISD closed beyond the stop", end, o);
          const veto = ok(entry); if (veto) return none("NOT FILLED", veto, end, { entry, sl: o.sl, tp: o.tp });
          return manage(o.side, end, entry, o.sl, tpAt(entry), true, i, m, fund);
        }
      }
    }
    prevGreen = green;
    if (end % M15 === 0 && Cl > g * o.far) return none("NOT FILLED", "15M close beyond the far side of the zone", end, o);
  }
  return none("NOT FILLED", "no 5M CISD in the zone within 20 candles", deadline, o);
}
export { strong };
export type { Sig };
