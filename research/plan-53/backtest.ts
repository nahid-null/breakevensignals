// Plan-53 — RESEARCH ONLY, SIGNALS ONLY. Historical replay of real Binance USD-M futures 1m candles through EtmEngine, one continuous pass per coin.
//   PLAN53_FROM=2026-06-01 PLAN53_TO=2026-09-01 bun research/plan-53/backtest.ts      (TO exclusive; default = June–August 2026)
//   ETM_STUDY=plan-54 (default): entry only after a closed 1-minute confirmation at the Extreme Order Block (owner's Plan-54). ETM_STUDY=plan-53: the earlier limit entry at the Order Block edge, unchanged.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync } from "node:fs";
import { candles as load, DAY, tickSizes, type Candle } from "../plan-44/data";
import { EtmEngine, M1, M1_RULES, RULES, SYMBOLS, type Out, type Sig, type Skip } from "./engine";
export const STUDY = process.env["ETM_STUDY"] === "plan-53" ? "plan-53" : "plan-54", CONFIRM = STUDY === "plan-54";
const FROM = Date.parse(`${process.env["PLAN53_FROM"] ?? "2026-06-01"}T00:00:00Z`), TO = Date.parse(`${process.env["PLAN53_TO"] ?? "2026-09-01"}T00:00:00Z`);
const OUT = process.env["PLAN53_OUT"] ?? (CONFIRM ? "/tmp/plan54/out" : "/tmp/plan53/out"), ZIPS = "/tmp/plan53/zips", TRADES = "/tmp/plan53/trades", WARM = 31 * DAY, TAIL = 30 * DAY;
mkdirSync(OUT, { recursive: true }); mkdirSync(TRADES, { recursive: true });
const ticks = await tickSizes(SYMBOLS); // real exchange price steps; the run stops if Binance does not return them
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
type Day = { sym: string; day: number; open: number; bias: number };
let signals: Sig[] = [], skips: Skip[] = [], days: Day[] = [], coins: Record<string, unknown> = {}, passes = 0;
for (; passes < 8; passes++) {
  signals = []; skips = []; days = []; coins = {};
  for (const sym of SYMBOLS) {
    const { candles, missing } = data[sym]!, tick = ticks[sym]!;
    const eng = new EtmEngine(sym, tick, FROM, TO, (e: Out) => { if (e.type === "signal") signals.push(e.sig); else if (e.type === "skip") skips.push(e.skip); else days.push({ sym, day: e.day, open: e.open, bias: e.bias }); }, resolver, CONFIRM);
    let inRange = 0; const gaps: string[] = []; let prev: Candle | undefined;
    for (const k of candles) {
      if (k.t >= TO + DAY && !eng.sigs.length) break;
      if (prev && k.t !== prev.t + M1 && k.t >= FROM && prev.t < TO) gaps.push(`${new Date(prev.t + M1).toISOString().slice(0, 16)} to ${new Date(k.t - M1).toISOString().slice(0, 16)}`);
      if (k.t >= FROM && k.t < TO) inRange++;
      eng.onCandle(k); prev = k;
    }
    coins[sym] = { tick_size: tick, candles_in_range: inRange, candles_expected: (TO - FROM) / M1, missing_candles: (TO - FROM) / M1 - inRange, missing_periods: gaps, missing_archive_days: missing.filter((d) => Date.parse(d) < TO), history_from: new Date(candles[0]!.t).toISOString(), last_candle: new Date(candles[candles.length - 1]!.t).toISOString(),
      sha256: createHash("sha256").update(JSON.stringify(candles)).digest("hex") };
  }
  if (!need.size) break;
  await fetchTrades();
}
signals.sort((a, b) => a.t - b.t || a.sym.localeCompare(b.sym)); skips.sort((a, b) => a.t - b.t || a.sym.localeCompare(b.sym));
const ids = new Set(signals.map((s) => s.id)); if (ids.size !== signals.length) throw new Error("duplicate signal ids");
const perDay = new Set(signals.map((s) => `${s.sym}:${s.day}`)); if (perDay.size !== signals.length) throw new Error("two signals for one coin on one day");
// Audit of every signal: the twelve steps of the brief in their order and on their correct sides. Anything else stops the run instead of being reported.
for (const s of signals) {
  const d = s.s, mid = (s.accLow + s.accHigh) / 2, risk = d * (s.entry - s.stop), far = d === 1 ? s.obLow : s.obHigh;
  if (CONFIRM) {
    // Plan-54: the signal exists only from the entry. 5m setup → price reaches the Extreme Order Block → reaction extreme → 1m candle closes beyond the 1m swing → entry at the next open, all in that order.
    const x = s.details, n = (k: string) => Number(x[k]), edge = n("ob_edge");
    const seq = s.id.startsWith("ETM1-") && s.fill === s.entry && s.filledAt === s.t && s.bosT === n("setup_time") && n("setup_time") <= n("ob_touch_time") && n("ob_touch_time") <= n("m1_extreme_time") && n("m1_level_time") < n("m1_extreme_time") && n("m1_extreme_time") < n("m1_confirm_close_time") && n("m1_confirm_close_time") === s.t && s.t < s.expires && s.t % M1 === 0;
    const lv = d * (n("m1_confirm_close") - n("m1_level")) > 0 && d * (n("m1_confirm_close") - edge) > 0 && d * (edge - n("m1_extreme")) >= 0 && d * (n("m1_extreme") - s.stop) > 0 && d * ((d === 1 ? s.indLow : s.indHigh) - edge) > 0 && edge === (d === 1 ? s.obHigh : s.obLow) && s.status !== "MISSED ENTRY";
    const k = data[s.sym]!.candles.find((c) => c.t === s.t); // the entry must be the real open of the minute after the confirmation
    if (!seq || !lv || !k || k.o !== s.entry) throw new Error(`${s.id}: 1m confirmation audit failed (${!seq ? "sequence" : !lv ? "levels" : "entry is not the next open"})`);
  }
  const order = s.day <= s.accFrom && s.accFrom < s.accTo && s.accTo <= s.sweepT && s.obT <= s.sweepT && Number(s.details["structure_level_time"]) < s.sweepT && s.sweepT < s.bosT && (CONFIRM ? s.bosT < s.t : s.bosT === s.t) && s.t < s.expires && (s.filledAt === undefined || s.filledAt >= s.t) && (s.exitT === undefined || s.exitT > s.t);
  const sides = d * (s.dailyOpen - mid) > 0 && d * (s.accLow * (d === 1 ? 1 : 0) + s.accHigh * (d === 1 ? 0 : 1) - s.sweepPrice) > 0 && d * (s.dailyOpen - s.sweepPrice) > 0 && d * (s.dailyOpen - s.entry) > 0 && d * (Number(s.details["break_close"]) - s.bosLevel) > 0
    && d * (far - s.stop) > 0 && d * (s.sweepPrice - s.stop) > 0 && (CONFIRM || d * ((d === 1 ? s.indLow : s.indHigh) - s.entry) > 0) && risk > 0 && d * (s.target - s.entry) > 0 && Math.abs((d * (s.target - s.entry)) / risk - s.rr) < 1e-3 && s.rr >= RULES.minRR
    && (d === 1 ? s.target > s.dayHigh : s.target < s.dayLow) && s.dayLow <= s.sweepPrice && s.sweepPrice <= s.dayHigh;
  if (!order || !sides) throw new Error(`${s.id}: audit failed (${order ? "sides" : "sequence"})`);
  if ((s.status === "TP HIT" || s.status === "SL HIT") !== (s.netR !== undefined)) throw new Error(`${s.id}: outcome without a result`);
}
await Bun.write(`${OUT}/signals.json`, JSON.stringify(signals)); await Bun.write(`${OUT}/skips.json`, JSON.stringify(skips)); await Bun.write(`${OUT}/days.json`, JSON.stringify(days));
const fineUsed = [...fine.values()], n = (st: string) => signals.filter((s) => s.status === st).length, closed = signals.filter((s) => s.netR !== undefined);
await Bun.write(`${OUT}/meta.json`, JSON.stringify({ study: STUDY, audit_passed: signals.length, from: FROM, to: TO, generated_at: Date.now(), rules: CONFIRM ? { ...RULES, m1: M1_RULES } : RULES, coins, passes: passes + 1, two_level_minutes: fineUsed.length, two_level_minutes_resolved: fineUsed.filter(Boolean).length }, null, 1));
for (const [s, c] of Object.entries(coins)) console.log(s, JSON.stringify(c).slice(0, 300));
console.log(JSON.stringify({ days: days.length, bull: days.filter((d) => d.bias === 1).length, bear: days.filter((d) => d.bias === -1).length, unclear: days.filter((d) => !d.bias).length, signals: signals.length, long: signals.filter((s) => s.s === 1).length, filled: signals.filter((s) => s.fill !== undefined).length, tp: n("TP HIT"), sl: n("SL HIT"), missed: n("MISSED ENTRY"), inv: n("INVALIDATED"), amb: n("AMBIGUOUS"), active: n("ACTIVE"),
  grossR: +closed.reduce((a, s) => a + s.grossR!, 0).toFixed(1), netR: +closed.reduce((a, s) => a + s.netR!, 0).toFixed(1), rr15: signals.filter((s) => s.rr >= 15).length, skips: skips.length, fine: fineUsed.length, passes: passes + 1 }));
const r: Record<string, number> = {}; for (const k of skips) r[k.reason] = (r[k.reason] ?? 0) + 1; console.log(r);
