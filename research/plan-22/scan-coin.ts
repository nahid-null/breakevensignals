import { runIndicatorAudit, SOURCE_SHA256, type IndicatorExit, type LatestSignal } from "../../engine-worker/futures-bot/latest-indicator";
import { loadSpotBars } from "../../engine-worker/futures-bot/signal-data";
import { END, FROM, futuresMinutes, fundingHistory, readMarket, saveData } from "./market-data";

export interface CoinAudit { symbol: string; bars: number; firstBar: number; signals: LatestSignal[]; exits: IndicatorExit[]; hashes: Record<string, string>; sourceHash: string }
const symbol = process.argv[2];
if (!symbol) throw new Error("Missing study symbol");
try {
  const spot = await loadSpotBars(symbol, END, readMarket);
  const audit = await runIndicatorAudit(symbol, 0.00000001, spot);
  const signals = audit.signals.filter((signal) => signal.confirmedAt >= FROM && signal.confirmedAt < END);
  const hashes: Record<string, string> = { spot: saveData(`${symbol}-spot`, spot) };
  const first = signals[0];
  if (first) {
    const minutes = await futuresMinutes(symbol, first.confirmedAt);
    hashes["minutes"] = saveData(`${symbol}-minutes`, minutes);
    const marks = await futuresMinutes(symbol, first.confirmedAt, true);
    hashes["marks"] = saveData(`${symbol}-marks`, marks);
    hashes["funding"] = saveData(`${symbol}-funding`, await fundingHistory(symbol, first.confirmedAt));
  }
  const result: CoinAudit = { symbol, bars: spot.length, firstBar: spot[0]?.openTime ?? END, signals, exits: audit.exits, hashes, sourceHash: SOURCE_SHA256 };
  saveData(`${symbol}-audit`, result);
  console.log(JSON.stringify({ symbol, bars: spot.length, signals: signals.length }));
} catch (error) {
  console.error(JSON.stringify({ symbol, error: error instanceof Error ? error.message : String(error) }));
  process.exitCode = 1;
}