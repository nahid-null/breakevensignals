// Plan-46 — RESEARCH ONLY, SIGNALS ONLY. Historical replay of real Binance USD-M futures 1m candles through SmcEngine, one continuous pass.
//   PLAN46_FROM=2026-06-01 PLAN46_TO=2026-08-01 bun research/plan-46/backtest.ts      (TO exclusive; default = June–July 2026)
import { createHash } from "node:crypto";
import { existsSync, mkdirSync } from "node:fs";
import { candles as load, DAY, tickSizes, type Candle } from "../plan-44/data";
import { M1, PLAN47_FIXED_RR, RULES, SmcEngine, SYMBOLS, type Out, type Sig, type Skip } from "./engine";
const FROM = Date.parse(`${process.env["PLAN46_FROM"] ?? "2026-06-01"}T00:00:00Z`), TO = Date.parse(`${process.env["PLAN46_TO"] ?? "2026-08-01"}T00:00:00Z`);
// PLAN46_STUDY=plan-47 (default): Take Profit fixed at exactly 1:3. PLAN46_STUDY=plan-46 reproduces the earlier liquidity-target run.
const STUDY = process.env["PLAN46_STUDY"] === "plan-46" ? "plan-46" : "plan-47", FIXED = STUDY === "plan-47" ? PLAN47_FIXED_RR : undefined;
const OUT = process.env["PLAN46_OUT"] ?? `/tmp/${STUDY.replace("-", "")}/out`, ZIPS = "/tmp/plan44/zips", TRADES = "/tmp/plan46/trades", WARM = 61 * DAY, TAIL = 21 * DAY;
mkdirSync(OUT, { recursive: true }); mkdirSync(TRADES, { recursive: true });
const FALLBACK: Record<string, number> = { NEARUSDT: 0.001, LINKUSDT: 0.001, PENGUUSDT: 0.000001 };
const ticks = await tickSizes(SYMBOLS).catch(() => FALLBACK);
const data: Record<string, { candles: Candle[]; missing: string[] }> = {};
for (const sym of SYMBOLS) data[sym] = await load(sym, FROM - WARM, TO + TAIL, ZIPS);

// Finer data for a minute that holds two levels: Binance's archived aggregate trades. Fetched between passes; a pass is repeated until nothing new is needed.
const fine = new Map<string, number[] | null>(), need = new Set<string>();
const resolver = (sym: string, minute: number) => { const k = `${sym}:${minute}`; if (fine.has(k)) return fine.get(k)!; need.add(k); return null; };
async function fetchTrades() {
  const byDay = new Map<string, number[]>();
  for (const k of need) { const [sym, m] = k.split(":") as [string, string], d = `${sym}:${new Date(+m).toISOString().slice(0, 10)}`; byDay.set(d, [...(byDay.get(d) ?? []), +m]); }
  for (const [d, minutes] of byDay) {
    const [sym, day] = d.split(":") as [string, string], name = `${sym}-aggTrades-${day}.zip`, file = `${TRADES}/${name}`;
    if (!existsSync(file)) { const r = await fetch(`https://data.binance.vision/data/futures/um/daily/aggTrades/${sym}/${name}`); if (r.ok) await Bun.write(file, await r.arrayBuffer()); }
    const got = new Map<number, number[]>(minutes.map((m) => [m, []]));
    if (existsSync(file)) for (const line of new TextDecoder().decode(Bun.spawnSync(["unzip", "-p", file], { stdout: "pipe", maxBuffer: 2 ** 31 - 1 } as never).stdout).split("\n")) { const a = line.split(","), T = +a[5]!; if (!(T > 0)) continue; got.get(Math.floor(T / M1) * M1)?.push(+a[1]!); }
    for (const m of minutes) { const p = got.get(m)!; fine.set(`${sym}:${m}`, p.length ? p : null); }
  }
  need.clear();
}
let signals: Sig[] = [], skips: Skip[] = [], pois: { sym: string; t: number; dir: number; kind: string }[] = [], coins: Record<string, unknown> = {}, passes = 0;
for (; passes < 8; passes++) {
  signals = []; skips = []; pois = []; coins = {};
  for (const sym of SYMBOLS) {
    const { candles, missing } = data[sym]!, tick = ticks[sym]!;
    const eng = new SmcEngine(sym, tick, FROM, TO, (e: Out) => { if (e.type === "signal") signals.push(e.sig); else if (e.type === "skip") skips.push(e.skip); else pois.push({ sym, t: e.t, dir: e.dir, kind: e.kind }); }, resolver, FIXED);
    let inRange = 0; const gaps: string[] = []; let prev: Candle | undefined;
    for (const k of candles) {
      if (k.t >= TO && !eng.sig) break;
      if (prev && k.t !== prev.t + M1 && k.t >= FROM && prev.t < TO) gaps.push(`${new Date(prev.t + M1).toISOString().slice(0, 16)} to ${new Date(k.t - M1).toISOString().slice(0, 16)}`);
      if (k.t >= FROM && k.t < TO) inRange++;
      eng.onCandle(k); prev = k;
    }
    coins[sym] = { tick_size: tick, candles_in_range: inRange, candles_expected: (TO - FROM) / M1, missing_candles: (TO - FROM) / M1 - inRange, missing_periods: gaps, missing_archive_days: missing, history_from: new Date(candles[0]!.t).toISOString(), last_candle: new Date(candles[candles.length - 1]!.t).toISOString(),
      sha256: createHash("sha256").update(JSON.stringify(candles)).digest("hex") };
  }
  if (!need.size) break;
  await fetchTrades();
}
signals.sort((a, b) => a.t - b.t || a.sym.localeCompare(b.sym)); skips.sort((a, b) => a.t - b.t || a.sym.localeCompare(b.sym));
const ids = new Set(signals.map((s) => s.id)); if (ids.size !== signals.length) throw new Error("duplicate signal ids");
// Plan-47: every signal must be exactly 1:3 of its own Entry and Stop Loss; anything else stops the run instead of being reported.
let exact = 0, maxDev = 0;
if (FIXED) for (const s of signals) { const dev = Math.abs(Math.abs(s.target - s.entry) - FIXED * Math.abs(s.entry - s.stop)); if (dev > maxDev) maxDev = dev; if (dev > s.entry * 1e-9 || s.s * (s.target - s.entry) <= 0) throw new Error(`${s.id}: Take Profit ${s.target} is not exactly 1:${FIXED} of entry ${s.entry} / stop ${s.stop}`); exact++; }
await Bun.write(`${OUT}/signals.json`, JSON.stringify(signals)); await Bun.write(`${OUT}/skips.json`, JSON.stringify(skips)); await Bun.write(`${OUT}/pois.json`, JSON.stringify(pois));
const fineUsed = [...fine.values()], n = (st: string) => signals.filter((s) => s.status === st).length, closed = signals.filter((s) => s.netR !== undefined);
await Bun.write(`${OUT}/meta.json`, JSON.stringify({ study: STUDY, ...(FIXED ? { fixed_rr: FIXED, fixed_rr_exact: exact, fixed_rr_max_deviation: maxDev } : {}), from: FROM, to: TO, generated_at: Date.now(), rules: RULES, coins, passes: passes + 1, two_level_minutes: fineUsed.length, two_level_minutes_resolved: fineUsed.filter(Boolean).length }, null, 1));
for (const [s, c] of Object.entries(coins)) console.log(s, JSON.stringify(c).slice(0, 260));
console.log(JSON.stringify({ signals: signals.length, long: signals.filter((s) => s.s === 1).length, reached: signals.filter((s) => s.reached).length, filled: signals.filter((s) => s.fill !== undefined).length, tp: n("TP HIT"), sl: n("SL HIT"), missed: n("MISSED ENTRY"), inv: n("INVALIDATED"), amb: n("AMBIGUOUS"), active: n("ACTIVE"),
  grossR: +closed.reduce((a, s) => a + s.grossR!, 0).toFixed(1), netR: +closed.reduce((a, s) => a + s.netR!, 0).toFixed(1), avgRR: +(signals.reduce((a, s) => a + s.rr, 0) / (signals.length || 1)).toFixed(2), skips: skips.length, pois: pois.length, fine: fineUsed.length, passes: passes + 1 }));
const r: Record<string, number> = {}; for (const k of skips) r[k.reason] = (r[k.reason] ?? 0) + 1; console.log(r);
