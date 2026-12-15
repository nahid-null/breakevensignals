// Plan-43 — RESEARCH ONLY, SIGNALS ONLY. Historical replay of real Binance USD-M futures 1m candles through the shared FibEngine.
//   PLAN43_FROM=2026-06-01 PLAN43_TO=2026-07-01 bun research/plan-43/backtest.ts     (TO is exclusive; default = June 2026)
import { createHash } from "node:crypto";
import { mkdirSync } from "node:fs";
import { FibEngine, SYMBOLS, RULES, M1, type Sig, type Skip } from "./fib";
import { cached, tickSizes } from "./data";
const DAY = 86_400_000, FROM = Date.parse(`${process.env["PLAN43_FROM"] ?? "2026-06-01"}T00:00:00Z`), TO = Date.parse(`${process.env["PLAN43_TO"] ?? "2026-07-01"}T00:00:00Z`);
const OUT = process.env["PLAN43_OUT"] ?? "/tmp/plan43/out", WARM = 2 * DAY, TAIL = 3 * DAY;
mkdirSync(OUT, { recursive: true });
const ticks = await tickSizes(SYMBOLS), signals: Sig[] = [], skips: Skip[] = [], coins: Record<string, unknown> = {};
for (const sym of SYMBOLS) {
  const end = Math.min(TO + TAIL, Math.floor(Date.now() / M1) * M1 - M1), candles = await cached(sym, FROM - WARM, end, "/tmp/plan43/bars");
  const eng = new FibEngine(sym, "BACKTEST", ticks[sym]!, (e) => { if (e.type === "signal") signals.push(e.sig); else if (e.type === "skip") skips.push(e.skip); });
  eng.silent = true; let inRange = 0;
  for (const k of candles) {
    if (k.t >= FROM) eng.silent = false;
    if (k.t >= TO) { eng.closed = true; if (!eng.active) break; }
    if (k.t >= FROM && k.t < TO) inRange++;
    eng.onCandle(k);
  }
  coins[sym] = { tick_size: ticks[sym], candles_in_range: inRange, candles_expected: (TO - FROM) / M1, missing_candles: (TO - FROM) / M1 - inRange, data_gaps: eng.gaps, wick_only_breaks_ignored: eng.wickOnly,
    first_candle: new Date(candles[0]!.t).toISOString(), last_candle: new Date(candles[candles.length - 1]!.t).toISOString(), sha256: createHash("sha256").update(JSON.stringify(candles)).digest("hex") };
  console.log(sym, coins[sym]);
}
signals.sort((a, b) => a.t - b.t || a.sym.localeCompare(b.sym)); skips.sort((a, b) => a.t - b.t);
const by = (st: string) => signals.filter((s) => s.status === st).length;
const summary = { id: `BT-${new Date(FROM).toISOString().slice(0, 10)}_${new Date(TO - DAY).toISOString().slice(0, 10)}`, from: FROM, to: TO, generated_at: Date.now(), rules: RULES, data: "Binance USD-M futures 1m klines (fapi/v1/klines), last-price candles", coins,
  totals: { signals: signals.length, tp: by("TP HIT"), sl: by("SL HIT"), active: by("ACTIVE"), missed: by("MISSED ENTRY"), invalidated: by("INVALIDATED"), ambiguous: by("AMBIGUOUS"), skipped_setups: skips.length } };
await Bun.write(`${OUT}/signals.json`, JSON.stringify(signals)); await Bun.write(`${OUT}/skips.json`, JSON.stringify(skips)); await Bun.write(`${OUT}/summary.json`, JSON.stringify(summary, null, 1));
console.log(JSON.stringify(summary.totals));
