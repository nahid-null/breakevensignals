// Plan-32: Binance SPOT 5m candles are the indicator's chart. Futures orders never pretend to fill at spot.
import type { Bar5 } from "../../src/lib/engine/sniper";

export const SPOT_REST = "https://api.binance.com";
export const M5 = 300_000;
/** 30 days of 5m bars: enough for every 12h open, ATR(14) and the strategy's own open trade on each coin. */
export const SNIPER_HISTORY_BARS = 8_640;

export async function loadSpot5m(symbol: string, end: number, read: (path: string, base: string) => Promise<unknown>, count = SNIPER_HISTORY_BARS): Promise<Bar5[]> {
  const out: Bar5[] = [];
  let start = end - count * M5;
  while (start < end) {
    const query = new URLSearchParams({ symbol, interval: "5m", startTime: String(start), endTime: String(end - 1), limit: "1000" });
    const rows = await read(`/api/v3/klines?${query}`, SPOT_REST);
    if (!Array.isArray(rows)) throw new Error(`${symbol}: malformed spot candles`);
    if (!rows.length) break;
    for (const row of rows) {
      if (!Array.isArray(row)) throw new Error(`${symbol}: malformed spot candle`);
      const bar = { openTime: Number(row[0]), open: Number(row[1]), high: Number(row[2]), low: Number(row[3]), close: Number(row[4]), volume: Number(row[5]) };
      if (![bar.openTime, bar.open, bar.high, bar.low, bar.close, bar.volume].every(Number.isFinite) || !(bar.open > 0 && bar.close > 0 && bar.high >= bar.low)) throw new Error(`${symbol}: invalid spot candle`);
      if (bar.openTime >= start && bar.openTime + M5 <= end) out.push(bar);
    }
    const last = out.at(-1);
    if (!last || last.openTime + M5 <= start) throw new Error(`${symbol}: spot history made no progress`);
    start = last.openTime + M5;
    if (rows.length < 1000) break;
  }
  for (let i = 1; i < out.length; i++) if (out[i]!.openTime - out[i - 1]!.openTime !== M5) throw new Error(`${symbol}: spot candle gap`);
  if (out.at(-1)?.openTime !== end - M5) throw new Error(`${symbol}: latest closed spot candle unavailable`);
  return out;
}
