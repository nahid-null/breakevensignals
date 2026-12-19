// Plan-60 — CISD Reversal Strategy (LONG and SHORT), pure rules from CISD_Strategy_Guide_EN.pdf + Plan-60.txt. Offline research only.
// Closed candles only: a 1H setup is decided at the trigger candle's close; a 1m entry at the entry candle's close; outcomes start on the next 1m candle.
export type Candle = { t: number; o: number; h: number; l: number; c: number };
export type Dir = "LONG" | "SHORT";
export const RULES = { window: 16, minTrend: 12, beyond: 0.8, rr: 10, expiryMs: 86_400_000, feeRoundTrip: 0.001 } as const;
const H = 3_600_000, M = 60_000;
const sgn = (d: Dir) => (d === "LONG" ? 1 : -1);

export type Reject = "fewer than 12 trend candles" | "counter-trend candle with a big body" | "no counter-trend candle in the window (no CISD level)" | "candle before the trigger is not the trend colour" | "no trigger candle (trend colour or doji)" | "trigger candle did not close beyond the CISD level";
export type Check = { ok: true; level: number; trend: number; counter: number } | { ok: false; reason: Reject };

/** 1H rules for the candle at index i being the trigger candle (uses candles i-16..i only). */
export function check(h1: Candle[], i: number, dir: Dir, bodyMult = 1): Check {
  const s = sgn(dir), w = h1.slice(i - RULES.window, i), x = h1[i];
  if (w.length !== RULES.window) throw new Error("window needs 16 earlier candles");
  const trend = w.filter((c) => s * (c.c - c.o) < 0), counter = w.filter((c) => s * (c.c - c.o) > 0);
  if (trend.length < RULES.minTrend) return { ok: false, reason: "fewer than 12 trend candles" };
  const avg = trend.reduce((a, c) => a + Math.abs(c.c - c.o), 0) / trend.length;
  if (counter.some((c) => Math.abs(c.c - c.o) >= bodyMult * avg)) return { ok: false, reason: "counter-trend candle with a big body" };
  if (!counter.length) return { ok: false, reason: "no counter-trend candle in the window (no CISD level)" };
  const prev = w[w.length - 1];
  if (!(s * (prev.c - prev.o) < 0)) return { ok: false, reason: "candle before the trigger is not the trend colour" };
  if (!(s * (x.c - x.o) > 0)) return { ok: false, reason: "no trigger candle (trend colour or doji)" };
  const level = counter[counter.length - 1].o;
  if (!(s * (x.c - level) > 0)) return { ok: false, reason: "trigger candle did not close beyond the CISD level" };
  return { ok: true, level, trend: trend.length, counter: counter.length };
}

/** Strong 1m entry candle: bigger (high-low) than the previous candle, closes beyond the zone line, >= 80% of its range beyond the line. */
export function strong(c: Candle, prev: Candle, dir: Dir, zone: number): boolean {
  const range = c.h - c.l;
  if (!(range > 0) || !(range > prev.h - prev.l)) return false;
  if (dir === "LONG") return c.c > zone && (c.h - Math.max(c.l, zone)) / range >= RULES.beyond - 1e-12;
  return c.c < zone && (Math.min(c.h, zone) - c.l) / range >= RULES.beyond - 1e-12;
}
/** SL = the entry candle's wick on the losing side; when it has none, the previous candle's low (LONG) / high (SHORT). */
export function stop(c: Candle, prev: Candle, dir: Dir): number {
  if (dir === "LONG") return c.l < Math.min(c.o, c.c) ? c.l : prev.l;
  return c.h > Math.max(c.o, c.c) ? c.h : prev.h;
}

export type Wait = { kind: "ENTRY"; k: number; entry: number; sl: number; tp: number } | { kind: "CANCELLED" | "EXPIRED" | "DATA END"; time: number };
/** Walks 1m candles from index k0 (first candle after the trigger close). extreme = trigger candle low (LONG) / high (SHORT). */
export function findEntry(m1: Candle[], k0: number, dir: Dir, zone: number, extreme: number): Wait {
  const s = sgn(dir), until = m1[k0].t + RULES.expiryMs;
  for (let k = k0; k < m1.length; k++) {
    const c = m1[k];
    if (c.t >= until) return { kind: "EXPIRED", time: until };
    if (dir === "LONG" ? c.l < extreme : c.h > extreme) return { kind: "CANCELLED", time: c.t + M };
    if (!strong(c, m1[k - 1], dir, zone)) continue;
    const sl = stop(c, m1[k - 1], dir), risk = s * (c.c - sl);
    if (!(risk > 0)) continue; // no usable stop on this candle: keep waiting
    return { kind: "ENTRY", k, entry: c.c, sl, tp: c.c + s * RULES.rr * risk };
  }
  return { kind: "DATA END", time: m1[m1.length - 1].t + M };
}
/** From the candle after the entry candle: SL or TP; both inside one candle = SL. */
export function outcome(m1: Candle[], k: number, dir: Dir, sl: number, tp: number): { result: "TP" | "SL" | "OPEN"; exit: number | null } {
  for (let j = k + 1; j < m1.length; j++) {
    const c = m1[j];
    if (dir === "LONG" ? c.l <= sl : c.h >= sl) return { result: "SL", exit: c.t + M };
    if (dir === "LONG" ? c.h >= tp : c.l <= tp) return { result: "TP", exit: c.t + M };
  }
  return { result: "OPEN", exit: null };
}

export type Setup = { dir: Dir; trigger: number; level: number; zone: number; trend: number; counter: number; status: "TRADE" | "CANCELLED: price broke the trigger candle" | "EXPIRED: 24 hours without an entry" | "SKIPPED: another trade open on this coin" | "SKIPPED: SL distance below the minimum" | "DATA END: still waiting";
  statusTime: number; entryTime?: number; entry?: number; sl?: number; tp?: number; riskPct?: number; result?: "TP" | "SL" | "OPEN"; exitTime?: number | null; r?: number; feeR?: number };
export type CoinResult = { setups: Setup[]; tested: number; windows: Record<Dir, number>; rejects: Record<string, number> };

/** Plan-61 variants: bodyMult relaxes the small-body test (1 = PDF rule); minRiskPct skips a trade whose SL distance is below that % of entry (0 = no filter). */
export type Options = { bodyMult?: number; minRiskPct?: number };
/** h1 and m1 are continuous; periods = [start, end) UTC ms ranges in which a trigger candle may open. */
export function runCoin(h1: Candle[], m1: Candle[], periods: [number, number][], opt: Options = {}): CoinResult {
  const bodyMult = opt.bodyMult ?? 1, minRiskPct = opt.minRiskPct ?? 0;
  const setups: Setup[] = [], rejects: Record<string, number> = {}, windows = { LONG: 0, SHORT: 0 }, waits = new Map<Setup, Wait>();
  let tested = 0;
  for (let i = RULES.window; i < h1.length; i++) {
    const x = h1[i];
    if (!periods.some(([a, b]) => x.t >= a && x.t < b)) continue;
    tested++;
    for (const dir of ["LONG", "SHORT"] as Dir[]) {
      const r = check(h1, i, dir, bodyMult);
      if (!r.ok) { if (r.reason !== "fewer than 12 trend candles") { windows[dir]++; rejects[r.reason] = (rejects[r.reason] ?? 0) + 1; } continue; }
      windows[dir]++;
      const k0 = (x.t + H - m1[0].t) / M;
      if (m1[k0]?.t !== x.t + H) throw new Error("1m data does not cover the trigger close");
      const w = findEntry(m1, k0, dir, x.c, dir === "LONG" ? x.l : x.h);
      const st: Setup = { dir, trigger: x.t, level: r.level, zone: x.c, trend: r.trend, counter: r.counter, statusTime: w.kind === "ENTRY" ? m1[w.k].t + M : w.time,
        status: w.kind === "ENTRY" ? "TRADE" : w.kind === "CANCELLED" ? "CANCELLED: price broke the trigger candle" : w.kind === "EXPIRED" ? "EXPIRED: 24 hours without an entry" : "DATA END: still waiting" };
      setups.push(st); waits.set(st, w);
    }
  }
  let busyUntil = -Infinity; // close time of the candle that ended the last trade
  for (const st of setups.filter((x) => x.status === "TRADE").sort((a, b) => a.statusTime - b.statusTime || a.trigger - b.trigger)) {
    const w = waits.get(st) as Extract<Wait, { kind: "ENTRY" }>;
    const risk = Math.abs(w.entry - w.sl);
    if ((100 * risk) / w.entry < minRiskPct) { Object.assign(st, { status: "SKIPPED: SL distance below the minimum", entry: w.entry, sl: w.sl, tp: w.tp, riskPct: (100 * risk) / w.entry }); continue; }
    if (st.statusTime <= busyUntil) { st.status = "SKIPPED: another trade open on this coin"; continue; }
    const o = outcome(m1, w.k, st.dir, w.sl, w.tp);
    Object.assign(st, { entryTime: st.statusTime, entry: w.entry, sl: w.sl, tp: w.tp, riskPct: (100 * risk) / w.entry, result: o.result, exitTime: o.exit,
      r: o.result === "TP" ? RULES.rr : o.result === "SL" ? -1 : 0, feeR: o.result === "OPEN" ? 0 : (RULES.feeRoundTrip * w.entry) / risk });
    busyUntil = o.exit ?? Infinity;
  }
  return { setups, tested, windows, rejects };
}
