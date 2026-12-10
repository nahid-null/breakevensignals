// Frozen one-month Plan-22 study. Subprocess per coin bounds interpreter memory.
import { fileURLToPath } from "node:url";
import { writeFileSync } from "node:fs";
import { REQUESTED_SYMBOLS, verifySymbols, type ExchangeSymbol } from "../../src/lib/futures-bot/symbols";
import type { Bar15, LatestSignal } from "../../engine-worker/futures-bot/latest-indicator";
import type { Bracket, SymbolFilters } from "../../src/lib/futures-bot/risk";
import { END, FROM, OUT, SIGNAL_END, SIGNAL_MONTHS, ANALYSIS_BARS, STUDY_FINGERPRINT, readMarket, readData, saveData, type Funding } from "./market-data";
import type { CoinAudit } from "./scan-coin";
import { replayAccount, type Paths } from "./replay";

const info = await readMarket("/fapi/v1/exchangeInfo", "https://fapi.binance.com") as { symbols: ExchangeSymbol[] };
const spot = await readMarket("/api/v3/exchangeInfo", "https://api.binance.com") as { symbols: { symbol: string; status: string }[] };
const spotNames = new Set(spot.symbols.filter((symbol) => symbol.status === "TRADING").map((symbol) => symbol.symbol));
const all = verifySymbols(REQUESTED_SYMBOLS, info.symbols).map((coin) => coin.supported && !spotNames.has(coin.symbol) ? { ...coin, supported: false, reason: "No trading Binance spot pair" } : coin);
const coins = all.filter((coin) => coin.supported);
saveData("exchange-info", { futures: info, spot });
const bracketMap = new Map<string, Bracket[]>();
const response = await fetch("https://www.binance.com/bapi/futures/v1/friendly/future/common/brackets", { method: "POST", headers: { "content-type": "application/json" }, body: "{}", signal: AbortSignal.timeout(30_000) });
if (!response.ok) throw new Error(`Bracket HTTP ${response.status}`);
const bracketData = await response.json() as { data?: { brackets?: { symbol: string; riskBrackets: { bracketNotionalCap: number; bracketMaintenanceMarginRate: number; maxOpenPosLeverage: number }[] }[] } };
if (!bracketData.data?.brackets) throw new Error("Missing Binance bracket snapshot");
saveData("brackets", bracketData);
for (const coin of bracketData.data.brackets) bracketMap.set(coin.symbol, coin.riskBrackets.map((bracket) => ({ notionalCap: Number(bracket.bracketNotionalCap), mmr: Number(bracket.bracketMaintenanceMarginRate), maxLeverage: Number(bracket.maxOpenPosLeverage) })));
const audits: CoinAudit[] = [], failures: { symbol: string; error: string }[] = [];
for (const [index, coin] of coins.entries()) {
  const proc = Bun.spawn([process.execPath, fileURLToPath(new URL("./scan-coin.ts", import.meta.url)), coin.symbol], { env: { ...process.env, PLAN22_OUTPUT: OUT }, stdout: "pipe", stderr: "pipe" });
  const [status, stdout, stderr] = await Promise.all([proc.exited, new Response(proc.stdout).text(), new Response(proc.stderr).text()]);
  if (status === 0) audits.push(readData<CoinAudit>(`${coin.symbol}-audit`));
  else failures.push({ symbol: coin.symbol, error: stderr.slice(-600) });
  console.log(JSON.stringify({ progress: index + 1, total: coins.length, symbol: coin.symbol, status, result: stdout.slice(-200), error: status ? stderr.slice(-200) : undefined }));
  if (/Provider restriction/.test(stderr)) throw new Error("Provider restriction stopped the study");
}
const signals = audits.flatMap((audit) => audit.signals).sort((a, b) => a.confirmedAt - b.confirmedAt || a.symbol.localeCompare(b.symbol));
const paths = new Map<string, Paths>(), filters = new Map<string, SymbolFilters>();
for (const audit of audits) {
  const coin = coins.find((value) => value.symbol === audit.symbol);
  if (!coin?.step || !coin.tick) throw new Error(`Missing filters for ${audit.symbol}`);
  filters.set(audit.symbol, { stepSize: coin.step, minQty: coin.min_qty ?? coin.step, maxQty: coin.max_qty ?? Number.MAX_SAFE_INTEGER, tickSize: coin.tick, minNotional: coin.min_notional ?? 5 });
  if (audit.signals.length) paths.set(audit.symbol, { minutes: readData<Bar15[]>(`${audit.symbol}-minutes`), marks: readData<Bar15[]>(`${audit.symbol}-marks`), funding: readData<Funding[]>(`${audit.symbol}-funding`) });
}
const replay = replayAccount(signals, paths, filters, bracketMap, END);
const signalRows = signals.map((signal) => {
  const audit = audits.find((value) => value.symbol === signal.symbol);
  const next = audit?.signals.find((value) => value.confirmedAt > signal.confirmedAt);
  const closed = audit?.exits.find((exit) => exit.barOpen >= signal.confirmedAt && exit.barOpen < (next?.barOpen ?? END));
  const decision = replay.decisions.find((value) => value.signalId === signal.id);
  return { ...signal, indicatorResult: closed?.result ?? "OPEN", indicatorExitTime: closed ? new Date(closed.barOpen + 900_000).toISOString() : "", indicatorExitPrice: closed?.price ?? "", botOutcome: decision?.outcome ?? "", botReason: decision?.reason ?? "" };
});
const counts = { signals: signals.length, indicatorTargets: signalRows.filter((signal) => signal.indicatorResult === "TARGET").length, indicatorStops: signalRows.filter((signal) => signal.indicatorResult === "STOP").length,
  indicatorOpen: signalRows.filter((signal) => signal.indicatorResult === "OPEN").length, trades: replay.records.length, targets: replay.records.filter((trade) => trade.result === "TARGET").length,
  stops: replay.records.filter((trade) => trade.result === "STOP").length, liquidations: replay.records.filter((trade) => trade.result === "LIQUIDATION").length, open: replay.records.filter((trade) => trade.result === "OPEN").length,
  profitableCloses: replay.records.filter((trade) => trade.closedAt !== null && trade.net > 0).length };
const result = { from: new Date(FROM).toISOString(), to: new Date(END).toISOString(), startBalance: 100, endBalance: replay.account.realizedBalance, counts, requested: all.length, eligible: coins.length,
  signalEnd: new Date(SIGNAL_END).toISOString(), signalMonths: SIGNAL_MONTHS, analysisBars: ANALYSIS_BARS ?? 10_000, studyFingerprint: STUDY_FINGERPRINT,
  checked: audits.length, failures, unsupported: all.filter((coin) => !coin.supported), coverage: audits.map(({ symbol, bars, firstBar, hashes, sourceHash }) => ({ symbol, bars, firstBar, hashes, sourceHash })), signals: signalRows, trades: replay.records, decisions: replay.decisions };
writeFileSync(`${OUT}/result.json`, JSON.stringify(result, null, 2));
console.log(JSON.stringify({ ...result, coverage: result.coverage.length, signals: signals.length, trades: result.trades.length, decisions: result.decisions.length }, null, 2));