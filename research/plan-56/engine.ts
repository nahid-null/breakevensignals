// Plan-56 — CISD 1H exhaustion + 1m confirmation, signals only. Pure rules from the owner's PDF and Plan-56.txt; nothing here is tuned.
export type Candle = { t: number; o: number; h: number; l: number; c: number };
export type Dir = "LONG" | "SHORT";
export const H1 = 3_600_000, M1 = 60_000;
export const RULES = { window: 8, minTrend: 5, maxPullback: 3, weakBody: 0.6, weakRange: 0.75, strongBodyRange: 0.6, strongVsAvg: 1.2, avgLen: 10, expiryMs: 4 * H1, rr: 10, feeRoundTrip: 0.001 } as const;

/** Removes binary floating-point noise from sums of exchange prices (2.183 + 10 × 0.002 must equal 2.203). */
export const norm = (x: number) => Number(x.toPrecision(12));
const body = (c: Candle) => Math.abs(c.c - c.o);
const range = (c: Candle) => c.h - c.l;
const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

export type Cisd = { dir: Dir; level: number; zone: number };
/** Is 1H candle `i` a CISD candle? Uses only candles i-8 … i, all closed. */
export function cisd(h1: Candle[], i: number): Cisd | null {
  if (i < RULES.window) return null;
  const w = h1.slice(i - RULES.window, i), cand = h1[i], first = w[0], last = w[w.length - 1];
  for (const dir of ["LONG", "SHORT"] as const) {
    const trend = (c: Candle) => (dir === "LONG" ? c.c < c.o : c.c > c.o);
    const pull = (c: Candle) => (dir === "LONG" ? c.c > c.o : c.c < c.o);
    const t = w.filter(trend), p = w.filter(pull);
    if (t.length < RULES.minTrend || p.length > RULES.maxPullback) continue;
    const ab = avg(t.map(body)), ar = avg(t.map(range));
    if (!p.every((c) => body(c) <= RULES.weakBody * ab && range(c) <= RULES.weakRange * ar)) continue;
    if (!trend(last)) continue;
    if (dir === "LONG" ? !(last.c < first.o) : !(last.c > first.o)) continue;
    const level = last.o;
    if (dir === "LONG" ? cand.c > cand.o && cand.c > level : cand.c < cand.o && cand.c < level) return { dir, level, zone: cand.c };
  }
  return null;
}

/** Strong 1m candle in the signal direction; needs ten earlier closed 1m candles. */
export function strong(m1: Candle[], k: number, dir: Dir): boolean {
  if (k < RULES.avgLen) return false;
  const c = m1[k], b = body(c), r = range(c);
  if (dir === "LONG" ? !(c.c > c.o) : !(c.c < c.o)) return false;
  if (!(r > 0) || b < RULES.strongBodyRange * r) return false;
  return b >= RULES.strongVsAvg * avg(m1.slice(k - RULES.avgLen, k).map(body));
}

export type Signal = { dir: Dir; cisdTime: number; level: number; zone: number; entryTime: number; entry: number; sl: number; tp: number; risk: number; riskPct: number; slFromPrev: boolean; result: "TP" | "SL" | "OPEN"; exitTime: number | null; r: number; feeR: number };
export type Removed = { dir: Dir; cisdTime: number; time: number; entry: number; sl: number; riskPct: number };
export type MonthResult = { signals: Signal[]; detected: number; expired: number; failed: number; monthEnd: number; ignored: number; minSlSkipped: Removed[]; zeroRisk: number };

/**
 * One coin, one month. `h1` = warm-up + month (contiguous, hourly), `m1` = the month's 1m candles starting at `monthStart`.
 * Only 1H candles that open inside the month can be CISD candles. One setup or trade per coin at a time.
 * `minRiskPct` = 0 for Run A; 0.15 for Run B (a too-tight first entry candle ends the setup without a trade).
 */
export function runMonth(h1: Candle[], m1: Candle[], monthStart: number, monthEnd: number, minRiskPct = 0): MonthResult {
  const out: MonthResult = { signals: [], detected: 0, expired: 0, failed: 0, monthEnd: 0, ignored: 0, minSlSkipped: [], zeroRisk: 0 };
  let wait: (Cisd & { t0: number; cisdTime: number }) | null = null;
  let trade: Signal | null = null;
  for (let i = 0; i < h1.length; i++) {
    const hc = h1[i];
    if (hc.t < monthStart) continue;
    const T = hc.t + H1;
    // 1) the 60 one-minute candles of this hour (they all close at or before T)
    const k0 = (hc.t - monthStart) / M1;
    for (let k = k0; k < k0 + 60 && k < m1.length; k++) {
      const c = m1[k];
      if (trade) {
        const long = trade.dir === "LONG";
        const sl = long ? c.l <= trade.sl : c.h >= trade.sl, tp = long ? c.h >= trade.tp : c.l <= trade.tp;
        if (sl || tp) { trade.result = sl ? "SL" : "TP"; trade.r = sl ? -1 : RULES.rr; trade.exitTime = c.t; trade = null; }
      } else if (wait && strong(m1, k, wait.dir) && (wait.dir === "LONG" ? c.c > wait.zone : c.c < wait.zone)) {
        const long = wait.dir === "LONG", prev = m1[k - 1];
        const noWick = long ? c.l === Math.min(c.o, c.c) : c.h === Math.max(c.o, c.c);
        const sl = long ? (noWick ? prev.l : c.l) : (noWick ? prev.h : c.h);
        const risk = norm(long ? c.c - sl : sl - c.c);
        if (!(risk > 0)) { out.zeroRisk++; continue; } // not a valid entry candle: keep watching
        const riskPct = (risk / c.c) * 100;
        if (minRiskPct > 0 && riskPct < minRiskPct) { out.minSlSkipped.push({ dir: wait.dir, cisdTime: wait.cisdTime, time: c.t + M1, entry: c.c, sl, riskPct }); wait = null; continue; }
        trade = { dir: wait.dir, cisdTime: wait.cisdTime, level: wait.level, zone: wait.zone, entryTime: c.t + M1, entry: c.c, sl, tp: norm(long ? c.c + RULES.rr * risk : c.c - RULES.rr * risk), risk, riskPct, slFromPrev: noWick, result: "OPEN", exitTime: null, r: 0, feeR: (RULES.feeRoundTrip * c.c) / risk };
        out.signals.push(trade); wait = null;
      }
    }
    // 2) the 1H close at T: failure, expiry, then a possible new CISD candle
    if (wait) {
      if (wait.dir === "LONG" ? hc.c < wait.level : hc.c > wait.level) { out.failed++; wait = null; }
      else if (T >= wait.t0 + RULES.expiryMs) { out.expired++; wait = null; }
    }
    const s = cisd(h1, i);
    if (s) {
      if (wait || trade) out.ignored++;
      else { out.detected++; if (T >= monthEnd) out.monthEnd++; else wait = { ...s, t0: T, cisdTime: hc.t }; }
    }
  }
  if (wait) out.monthEnd++;
  return out;
}
