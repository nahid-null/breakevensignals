// Plan-42 — RESEARCH ONLY. June 2026 signal backtest: replays real Binance futures trades in time order through the same
// SignalEngine the live runner uses. Signals only (fixed 1:3); no account, no orders, no fees.
import { mkdirSync } from "node:fs";
import { SignalEngine, SYMBOLS, readArchive, type Sig } from "./engine";
const ZIPS = process.env.PLAN42_ZIPS ?? "/tmp/plan41/zips", OUT = process.env.PLAN42_OUT ?? "/tmp/plan42/backtest"; mkdirSync(OUT, { recursive: true });
const FROM = Date.parse("2026-05-15T00:00:00Z"), START = Date.parse("2026-06-01T00:00:00Z"), END = Date.parse("2026-07-01T00:00:00Z");
const signals: Sig[] = [], noTrades: unknown[] = [], meta: Record<string, unknown> = {};
for (const sym of SYMBOLS) {
  let n = 0;
  const eng = new SignalEngine(sym, "BACKTEST", (e) => { if (e.type === "signal") signals.push(e.sig); else if (e.type === "notrade") noTrades.push(e.nt); });
  for (let d = FROM; d < END; d += 86_400_000)
    readArchive(`${ZIPS}/${sym}-aggTrades-${new Date(d).toISOString().slice(0, 10)}.zip`, (t, p, q, sell) => { eng.armed = t >= START; eng.onTrade(t, p, q, sell); n++; });
  eng.armed = false; eng.closeBar();
  for (const x of eng.shadow) x.laterOutcome = "Neither level was reached by the end of June";
  meta[sym] = { trades: n, evaluations: eng.evals, levelSize: eng.ctx!.bin };
  console.log(sym, "trades", n, "signals", eng.seq);
}
signals.sort((a, b) => a.t - b.t);
await Bun.write(`${OUT}/signals.json`, JSON.stringify({ meta, signals, noTrades }));
const c = (s: string) => signals.filter((x) => x.status === s).length;
console.log({ total: signals.length, long: signals.filter((x) => x.s > 0).length, tp: c("TP HIT"), sl: c("SL HIT"), inv: c("INVALIDATED"), active: c("ACTIVE"), R: signals.reduce((a, x) => a + (x.resultR ?? 0), 0).toFixed(1), noTrades: noTrades.length });
