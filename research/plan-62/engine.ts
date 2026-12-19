// Plan-62 — CISD 1H exhaustion + 1m confirmation (original PDF, LONG and SHORT), signals only.
// One change from the owner's brief: NO Stop Loss, Take Profit = 1.5% from the entry price. Nothing here is tuned.
import { strong, norm, H1, M1, type Candle, type Dir } from "../plan-56/engine";
export { strong, norm, H1, M1, type Candle, type Dir };
export const RULES = { window: 8, minTrend: 5, maxPullback: 3, weakBody: 0.6, weakRange: 0.8, expiryMs: 4 * H1, tpPct: 1.5, feePct: 0.1, lookback16: 16, preMs: 48 * H1 } as const;

const body = (c: Candle) => Math.abs(c.c - c.o);
const range = (c: Candle) => c.h - c.l;
const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const isTrend = (c: Candle, dir: Dir) => (dir === "LONG" ? c.c < c.o : c.c > c.o); // LONG looks for a bearish trend
const isPull = (c: Candle, dir: Dir) => (dir === "LONG" ? c.c > c.o : c.c < c.o);

/** Does the 8-candle window before 1H candle `i` pass the trend rule? At most one direction can. */
export function windowDir(h1: Candle[], i: number): Dir | null {
  if (i < RULES.window) return null;
  const w = h1.slice(i - RULES.window, i), first = w[0], last = w[w.length - 1];
  for (const dir of ["LONG", "SHORT"] as const) {
    const t = w.filter((c) => isTrend(c, dir)), p = w.filter((c) => isPull(c, dir));
    if (t.length < RULES.minTrend || p.length > RULES.maxPullback) continue;
    const ab = avg(t.map(body)), ar = avg(t.map(range));
    if (!p.every((c) => body(c) <= RULES.weakBody * ab && range(c) <= RULES.weakRange * ar)) continue;
    if (!isTrend(last, dir)) continue;
    if (dir === "LONG" ? !(last.c < first.o) : !(last.c > first.o)) continue;
    return dir;
  }
  return null;
}

export type Cisd = { dir: Dir; level: number; zone: number; openBeyond: boolean; trend16: number };
/** Is 1H candle `i` a CISD candle X? Uses only candles up to `i`, all closed. */
export function cisd(h1: Candle[], i: number): Cisd | null {
  const dir = windowDir(h1, i);
  if (!dir) return null;
  const x = h1[i], level = h1[i - 1].o;
  if (dir === "LONG" ? !(x.c > x.o && x.c > level) : !(x.c < x.o && x.c < level)) return null;
  const trend16 = h1.slice(Math.max(0, i - RULES.lookback16), i).filter((c) => isTrend(c, dir)).length;
  return { dir, level, zone: x.c, openBeyond: dir === "LONG" ? x.o <= level : x.o >= level, trend16 };
}

export type Outcome = "SIGNAL" | "EXPIRED" | "FAILED" | "IGNORED" | "MONTH_END";
export type Setup = Cisd & { xTime: number; t0: number; outcome: Outcome; entryIdx?: number; entryTime?: number; entry?: number };
export type MonthRun = { setups: Setup[]; tested: number; windows: Record<Dir, number>; valid: Record<Dir, number> };

/**
 * One coin, one month. `h1` = the coin's contiguous hourly history; `m1` = contiguous 1m candles starting RULES.preMs before `monthStart`
 * and ending at `monthEnd`. Setups start from 1H candles that close after the first hour of `m1` and before `monthEnd`, so a setup that
 * began just before the month can still give an entry inside it. One waiting setup per direction; a signal never blocks later setups.
 */
export function runMonth(h1: Candle[], m1: Candle[], monthStart: number, monthEnd: number): MonthRun {
  const out: MonthRun = { setups: [], tested: 0, windows: { LONG: 0, SHORT: 0 }, valid: { LONG: 0, SHORT: 0 } };
  const m0 = monthStart - RULES.preMs;
  const wait: Record<Dir, Setup | null> = { LONG: null, SHORT: null };
  for (let i = 0; i < h1.length; i++) {
    const hc = h1[i], T = hc.t + H1;
    if (hc.t < m0 || hc.t >= monthEnd) continue;
    // 1) the 60 one-minute candles of this hour (all close at or before T)
    const k0 = (hc.t - m0) / M1;
    for (let k = k0; k < k0 + 60 && k < m1.length; k++) {
      const c = m1[k];
      for (const dir of ["LONG", "SHORT"] as const) {
        const s = wait[dir];
        if (s && strong(m1, k, dir) && (dir === "LONG" ? c.c > s.zone : c.c < s.zone)) {
          s.outcome = "SIGNAL"; s.entryIdx = k; s.entryTime = c.t + M1; s.entry = c.c; wait[dir] = null;
        }
      }
    }
    // 2) the 1H close at T: cancellation, expiry, then a possible new CISD candle
    for (const dir of ["LONG", "SHORT"] as const) {
      const s = wait[dir];
      if (!s) continue;
      if (dir === "LONG" ? hc.c < s.level : hc.c > s.level) { s.outcome = "FAILED"; wait[dir] = null; }
      else if (T >= s.t0 + RULES.expiryMs) { s.outcome = "EXPIRED"; wait[dir] = null; }
    }
    if (T >= monthEnd) continue; // a candle closing exactly at the month end belongs to the next month
    const inMonth = T >= monthStart;
    if (inMonth) out.tested++;
    const wd = windowDir(h1, i);
    if (wd && inMonth) out.windows[wd]++;
    const s = cisd(h1, i);
    if (!s) continue;
    if (inMonth) out.valid[s.dir]++;
    const setup: Setup = { ...s, xTime: hc.t, t0: T, outcome: "MONTH_END" };
    out.setups.push(setup);
    if (wait[s.dir]) setup.outcome = "IGNORED"; else wait[s.dir] = setup;
  }
  return out;
}

export type Track = { tp: number; status: "TP HIT" | "STILL OPEN"; hitTime: number | null; hitRes: "1m" | "1H" | null; hours: number | null; mae: number; mfe: number; lastClose: number; floating: number | null };
/**
 * Follow one signal: 1m candles after the entry candle to the end of the month's 1m file, then 1H candles to the end of `h1` (DATA_END).
 * TP is touched when a high (LONG) / low (SHORT) reaches it. Adverse and favourable moves include the candle that touched the TP.
 */
export function track(dir: Dir, entry: number, entryIdx: number, m1: Candle[], h1: Candle[]): Track {
  const long = dir === "LONG", tp = norm(long ? entry * (1 + RULES.tpPct / 100) : entry * (1 - RULES.tpPct / 100));
  const entryTime = m1[entryIdx].t + M1;
  let worst = entry, best = entry, hitTime: number | null = null, hitRes: Track["hitRes"] = null;
  const step = (c: Candle, len: number, res: "1m" | "1H") => {
    worst = long ? Math.min(worst, c.l) : Math.max(worst, c.h);
    best = long ? Math.max(best, c.h) : Math.min(best, c.l);
    if (long ? c.h >= tp : c.l <= tp) { hitTime = c.t + len; hitRes = res; return true; }
    return false;
  };
  let done = false;
  for (let k = entryIdx + 1; k < m1.length && !done; k++) done = step(m1[k], M1, "1m");
  const m1End = m1[m1.length - 1].t + M1;
  for (let i = 0; i < h1.length && !done; i++) if (h1[i].t >= m1End) done = step(h1[i], H1, "1H");
  const pct = (p: number) => (long ? p / entry - 1 : 1 - p / entry) * 100;
  const lastClose = h1[h1.length - 1].c;
  return { tp, status: done ? "TP HIT" : "STILL OPEN", hitTime, hitRes, hours: hitTime === null ? null : (hitTime - entryTime) / H1, mae: Math.max(0, -pct(worst)), mfe: Math.max(0, pct(best)), lastClose, floating: done ? null : pct(lastClose) };
}
