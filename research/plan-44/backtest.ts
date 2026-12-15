// Plan-44 — RESEARCH ONLY, SIGNALS ONLY. Historical replay of real Binance USD-M futures 1m candles through PbdEngine, one continuous pass.
//   PLAN44_FROM=2026-06-01 PLAN44_TO=2026-09-01 bun research/plan-44/backtest.ts      (TO exclusive; default = June–August 2026)
//   PLAN44_STUDY=plan-45 (default): Take Profit fixed at exactly 1:3. PLAN44_STUDY=plan-44: the earlier profile-level target, kept so that study stays reproducible.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync } from "node:fs";
import { candles as load, DAY, M1, tickSizes, type Candle } from "./data";
import { PbdEngine, PLAN45_FIXED_RR, RULES, SYMBOLS, resultR, type Session, type Sig, type Skip } from "./engine";
const FROM = Date.parse(`${process.env["PLAN44_FROM"] ?? "2026-06-01"}T00:00:00Z`), TO = Date.parse(`${process.env["PLAN44_TO"] ?? "2026-09-01"}T00:00:00Z`);
const OUT = process.env["PLAN44_OUT"] ?? "/tmp/plan44/out", ZIPS = "/tmp/plan44/zips", WARM = 61 * DAY, TAIL = 4 * DAY;
const STUDY = process.env["PLAN44_STUDY"] ?? "plan-45"; if (STUDY !== "plan-44" && STUDY !== "plan-45") throw new Error(`unknown study ${STUDY}`);
const FIXED_RR = STUDY === "plan-45" ? PLAN45_FIXED_RR : undefined;
mkdirSync(OUT, { recursive: true });
const FALLBACK: Record<string, number> = { NEARUSDT: 0.001, LINKUSDT: 0.001, PENGUUSDT: 0.000001 };
const ticks = await tickSizes(SYMBOLS).catch(() => FALLBACK);
const signals: Sig[] = [], skips: Skip[] = [], sessions: Session[] = [], coins: Record<string, unknown> = {};

/** Finer-grained data for an AMBIGUOUS minute: Binance's archived aggregate trades show which level traded first. */
async function resolve(sig: Sig) {
  const day = new Date(sig.exitMinute!).toISOString().slice(0, 10), name = `${sig.sym}-aggTrades-${day}.zip`, file = `${ZIPS}/${name}`;
  if (!existsSync(file)) { const r = await fetch(`https://data.binance.vision/data/futures/um/daily/aggTrades/${sig.sym}/${name}`); if (!r.ok) return false; await Bun.write(file, await r.arrayBuffer()); }
  const text = new TextDecoder().decode(Bun.spawnSync(["unzip", "-p", file], { stdout: "pipe", maxBuffer: 2 ** 31 - 1 } as never).stdout);
  for (const line of text.split("\n")) {
    const a = line.split(","), T = +a[5]!, p = +a[1]!; if (!(T >= sig.exitMinute!) || T >= sig.exitMinute! + M1) { if (T >= sig.exitMinute! + M1) break; continue; }
    const tp = sig.s * (p - sig.target) >= 0, sl = sig.s * (p - sig.stop) <= 0; if (!tp && !sl) continue;
    const exit = tp ? sig.target : sig.stop, r = resultR(sig.fill!, sig.stop, exit, sig.s, tp, ticks[sig.sym]!);
    sig.status = tp ? "TP HIT" : "SL HIT"; sig.exitPrice = exit; sig.grossR = r.gross; sig.netR = r.net; sig.netPct = r.pct; sig.costR = r.cost;
    sig.exitReason = `${tp ? "Take Profit" : "Stop Loss"} reached first; both levels were inside one 1-minute candle and the order was resolved from Binance's trade-by-trade archive (${new Date(T).toISOString().slice(11, 23)} UTC)`;
    return true;
  }
  return false;
}
for (const sym of SYMBOLS) {
  const { candles, missing } = await load(sym, FROM - WARM, TO + TAIL, ZIPS), first = candles[0]!;
  const tick = ticks[sym]!, bin = +(Math.max(1, Math.round((first.c * RULES.binPct) / tick)) * tick).toPrecision(12);
  const eng = new PbdEngine(sym, tick, bin, FROM, TO, (e) => { if (e.type === "signal") signals.push(e.sig); else if (e.type === "skip") skips.push(e.skip); else if (e.type === "session") sessions.push(e.session); }, FIXED_RR);
  let inRange = 0; const missingMinutes: string[] = []; let prev: Candle | undefined;
  for (const k of candles) {
    if (k.t >= TO && !eng.active) break;
    if (prev && k.t !== prev.t + M1 && k.t >= FROM && prev.t < TO) missingMinutes.push(`${new Date(prev.t + M1).toISOString().slice(0, 16)} to ${new Date(k.t - M1).toISOString().slice(0, 16)}`);
    if (k.t >= FROM && k.t < TO) inRange++;
    eng.onCandle(k); prev = k;
  }
  eng.flush();
  coins[sym] = { tick_size: tick, profile_bin: bin, candles_in_range: inRange, candles_expected: (TO - FROM) / M1, missing_candles: (TO - FROM) / M1 - inRange, missing_periods: missingMinutes, missing_archive_days: missing, history_from: new Date(first.t).toISOString(),
    last_candle: new Date(candles[candles.length - 1]!.t).toISOString(), sha256: createHash("sha256").update(JSON.stringify(candles)).digest("hex") };
  console.log(sym, JSON.stringify(coins[sym]).slice(0, 330));
}
let resolved = 0; const amb = signals.filter((s) => s.status === "AMBIGUOUS");
for (const s of amb) if (await resolve(s)) resolved++;
signals.sort((a, b) => a.t - b.t || a.sym.localeCompare(b.sym)); skips.sort((a, b) => a.t - b.t); sessions.sort((a, b) => a.day - b.day || a.sym.localeCompare(b.sym));
await Bun.write(`${OUT}/signals.json`, JSON.stringify(signals)); await Bun.write(`${OUT}/skips.json`, JSON.stringify(skips)); await Bun.write(`${OUT}/sessions.json`, JSON.stringify(sessions));
// Plan-45 check: Take Profit must be exactly Entry ± 3 × (Entry − Stop) on every signal, to the last price digit.
const off = FIXED_RR ? signals.filter((s) => Math.abs(Math.abs(s.target - s.entry) - FIXED_RR * Math.abs(s.entry - s.stop)) > s.entry * 1e-9) : [];
if (off.length) throw new Error(`${off.length} signal(s) are not exactly 1:${FIXED_RR}: ${off.slice(0, 5).map((s) => s.id).join(", ")}`);
await Bun.write(`${OUT}/meta.json`, JSON.stringify({ study: STUDY, fixed_rr: FIXED_RR ?? null, rr_check: FIXED_RR ? { exact: signals.length, total: signals.length } : null, from: FROM, to: TO, generated_at: Date.now(), rules: RULES, coins, ambiguous_candles: amb.length, ambiguous_resolved_from_trades: resolved }, null, 1));
const n = (st: string) => signals.filter((s) => s.status === st).length, closed = signals.filter((s) => s.netR !== undefined);
console.log(JSON.stringify({ signals: signals.length, tp: n("TP HIT"), sl: n("SL HIT"), inv: n("INVALIDATED"), missed: n("MISSED ENTRY"), amb: n("AMBIGUOUS"), ambCandles: amb.length, resolved, active: n("ACTIVE"), netR: +closed.reduce((a, s) => a + s.netR!, 0).toFixed(1), grossR: +closed.reduce((a, s) => a + s.grossR!, 0).toFixed(1),
  skips: skips.length, sessions: sessions.length, imbalance: sessions.filter((s) => s.regime === "IMBALANCE").length }));
const r: Record<string, number> = {}; for (const k of skips) r[k.reason] = (r[k.reason] ?? 0) + 1; console.log(r);
const sr: Record<string, number> = {}; for (const k of sessions) sr[k.reason] = (sr[k.reason] ?? 0) + 1; console.log(sr);
