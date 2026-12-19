// Plan-57 — CISD LONG Only v2: long 1H downtrend + ONE-candle CISD + 1m entry, signals only.
// Pure rules from the owner's PDF and Plan-57.txt; nothing here is tuned. No SHORT side exists in this file.
export type Candle = { t: number; o: number; h: number; l: number; c: number };
export const H1 = 3_600_000, M1 = 60_000;
export const RULES = { window: 16, minRed: 12, maxGreen: 4, weakBody: 0.6, weakRange: 0.8, lowInLast: 2, strongBodyRange: 0.6, strongVsAvg: 1.2, avgLen: 10, expiryMs: 4 * H1, rr: 10, feeRoundTrip: 0.001 } as const;

/** Removes binary floating-point noise from sums of exchange prices (2.183 + 10 × 0.002 must equal 2.203). */
export const norm = (x: number) => Number(x.toPrecision(12));
const body = (c: Candle) => Math.abs(c.c - c.o);
const range = (c: Candle) => c.h - c.l;
const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const red = (c: Candle) => c.c < c.o, green = (c: Candle) => c.c > c.o;

export const WINDOW_FAILS = ["fewer than 12 red candles", "more than 4 green candles", "a green candle is not weak", "candle before X is not red", "last close not below first open", "lowest low not in the last 2 candles"] as const;
export type WindowFail = (typeof WINDOW_FAILS)[number];
/** First downtrend-window rule that fails for the 16 closed 1H candles `w`, or null when all hold. */
export function windowFail(w: Candle[]): WindowFail | null {
  const reds = w.filter(red), greens = w.filter(green), first = w[0], last = w[w.length - 1];
  if (reds.length < RULES.minRed) return WINDOW_FAILS[0];
  if (greens.length > RULES.maxGreen) return WINDOW_FAILS[1];
  const ab = avg(reds.map(body)), ar = avg(reds.map(range));
  if (!greens.every((g) => body(g) <= RULES.weakBody * ab && range(g) <= RULES.weakRange * ar)) return WINDOW_FAILS[2];
  if (!red(last)) return WINDOW_FAILS[3];
  if (!(last.c < first.o)) return WINDOW_FAILS[4];
  const lowest = Math.min(...w.map((c) => c.l));
  if (!w.slice(-RULES.lowInLast).some((c) => c.l === lowest)) return WINDOW_FAILS[5];
  return null;
}

export type Check = { candidate: false } | { candidate: true; level: number; zone: number; fail: WindowFail | null };
/** 1H candle `i` (X): is it ONE bullish candle that opens at/below the open of the candle before it and closes above it, and does the window before it pass? */
export function check(h1: Candle[], i: number): Check {
  if (i < RULES.window) return { candidate: false };
  const w = h1.slice(i - RULES.window, i), x = h1[i], level = w[w.length - 1].o;
  if (!(green(x) && x.o <= level && x.c > level)) return { candidate: false };
  return { candidate: true, level, zone: x.c, fail: windowFail(w) };
}

/** Strong bullish 1m candle; needs ten earlier closed 1m candles. */
export function strong(m1: Candle[], k: number): boolean {
  if (k < RULES.avgLen) return false;
  const c = m1[k], b = body(c), r = range(c);
  if (!green(c) || b < RULES.strongBodyRange * r) return false;
  return b >= RULES.strongVsAvg * avg(m1.slice(k - RULES.avgLen, k).map(body));
}

export type Signal = { cisdTime: number; level: number; zone: number; entryTime: number; entry: number; sl: number; tp: number; risk: number; riskPct: number; slFromPrev: boolean; result: "TP" | "SL" | "OPEN"; exitTime: number | null; r: number; feeR: number };
export type MonthResult = { signals: Signal[]; detected: number; expired: number; failed: number; monthEnd: number; ignored: number; zeroRisk: number; candidates: number; rejected: Record<WindowFail, number> };

/**
 * One coin, one month. `h1` = warm-up + month (contiguous, hourly), `m1` = the month's 1m candles starting at `monthStart`.
 * Only 1H candles that open inside the month can be CISD candles. One setup or trade per coin at a time.
 */
export function runMonth(h1: Candle[], m1: Candle[], monthStart: number, monthEnd: number): MonthResult {
  const out: MonthResult = { signals: [], detected: 0, expired: 0, failed: 0, monthEnd: 0, ignored: 0, zeroRisk: 0, candidates: 0, rejected: Object.fromEntries(WINDOW_FAILS.map((f) => [f, 0])) as Record<WindowFail, number> };
  let wait: { level: number; zone: number; t0: number; cisdTime: number } | null = null;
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
        const sl = c.l <= trade.sl, tp = c.h >= trade.tp;
        if (sl || tp) { trade.result = sl ? "SL" : "TP"; trade.r = sl ? -1 : RULES.rr; trade.exitTime = c.t; trade = null; }
      } else if (wait && strong(m1, k) && c.c > wait.zone) {
        const noWick = c.l === Math.min(c.o, c.c), sl = noWick ? m1[k - 1].l : c.l, risk = norm(c.c - sl);
        if (!(risk > 0)) { out.zeroRisk++; continue; } // R must be > 0: this candle is skipped, the setup keeps waiting
        trade = { cisdTime: wait.cisdTime, level: wait.level, zone: wait.zone, entryTime: c.t + M1, entry: c.c, sl, tp: norm(c.c + RULES.rr * risk), risk, riskPct: (risk / c.c) * 100, slFromPrev: noWick, result: "OPEN", exitTime: null, r: 0, feeR: (RULES.feeRoundTrip * c.c) / risk };
        out.signals.push(trade); wait = null;
      }
    }
    // 2) the 1H close at T: failure, expiry, then a possible new CISD candle
    if (wait) {
      if (hc.c < wait.level) { out.failed++; wait = null; }
      else if (T >= wait.t0 + RULES.expiryMs) { out.expired++; wait = null; }
    }
    const s = check(h1, i);
    if (s.candidate) {
      out.candidates++;
      if (s.fail) out.rejected[s.fail]++;
      else if (wait || trade) out.ignored++;
      else { out.detected++; if (T >= monthEnd) out.monthEnd++; else wait = { level: s.level, zone: s.zone, t0: T, cisdTime: hc.t }; }
    }
  }
  if (wait) out.monthEnd++;
  return out;
}
