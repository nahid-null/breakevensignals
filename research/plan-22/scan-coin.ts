import { runIndicatorAudit, SOURCE_SHA256, type IndicatorExit, type LatestSignal } from "../../engine-worker/futures-bot/latest-indicator";
import { loadSpotBars } from "../../engine-worker/futures-bot/signal-data";
import { existsSync } from "node:fs";
import { END, OUT, SPOT_BARS, ANALYSIS_BARS, STUDY_FINGERPRINT, acceptsSignal, futuresMinutes, fundingHistory, readData, readMarket, saveData } from "./market-data";
// Reuse frozen candles already saved for this window (same END) so reruns use identical data.
async function cached<T>(name: string, load: () => Promise<T>): Promise<T> { return existsSync(`${OUT}/${name}.json.gz`) ? readData<T>(name) : load(); }

export interface CoinAudit { symbol: string; bars: number; firstBar: number; signals: LatestSignal[]; exits: IndicatorExit[]; hashes: Record<string, string>; sourceHash: string; studyFingerprint?: string }
const symbol = process.argv[2];
if (!symbol) throw new Error("Missing study symbol");
try {
  // Resume: an audit already saved by the same hash-locked source is reused, so a long study can continue after a stop.
  if (existsSync(`${OUT}/${symbol}-audit.json.gz`) && readData<CoinAudit>(`${symbol}-audit`).studyFingerprint === STUDY_FINGERPRINT) { console.log(JSON.stringify({ symbol, resumed: true })); process.exit(0); }
  const spot = await cached(`${symbol}-spot`, () => loadSpotBars(symbol, END, readMarket, SPOT_BARS));
  const audit = await runIndicatorAudit(symbol, 0.00000001, spot, undefined, ANALYSIS_BARS);
  const signals = audit.signals.filter((signal) => acceptsSignal(signal.confirmedAt));
  const hashes: Record<string, string> = { spot: saveData(`${symbol}-spot`, spot) };
  const first = signals[0];
  if (first) {
    const minutes = await cached(`${symbol}-minutes`, () => futuresMinutes(symbol, first.confirmedAt));
    hashes["minutes"] = saveData(`${symbol}-minutes`, minutes);
    const marks = await cached(`${symbol}-marks`, () => futuresMinutes(symbol, first.confirmedAt, true));
    hashes["marks"] = saveData(`${symbol}-marks`, marks);
    hashes["funding"] = saveData(`${symbol}-funding`, await cached(`${symbol}-funding`, () => fundingHistory(symbol, first.confirmedAt)));
  }
  const result: CoinAudit = { symbol, bars: spot.length, firstBar: spot[0]?.openTime ?? END, signals, exits: audit.exits, hashes, sourceHash: SOURCE_SHA256, studyFingerprint: STUDY_FINGERPRINT };
  saveData(`${symbol}-audit`, result);
  console.log(JSON.stringify({ symbol, bars: spot.length, signals: signals.length }));
} catch (error) {
  console.error(JSON.stringify({ symbol, error: error instanceof Error ? error.message : String(error) }));
  process.exitCode = 1;
}