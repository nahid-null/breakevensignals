import type { Bar15 } from "./latest-indicator";

export const SPOT_REST = "https://api.binance.com";
export const CHART_MS = 900_000;
export const SIGNAL_HISTORY_BARS = 10_000;

/** Spot data is only the signal reference. Futures orders never pretend to fill at spot. */
export async function loadSpotBars(
  symbol: string, end: number,
  read: (path: string, base: string) => Promise<unknown>,
  count = SIGNAL_HISTORY_BARS,
): Promise<Bar15[]> {
  const out: Bar15[] = [];
  let start = end - count * CHART_MS;
  while (start < end) {
    const query = new URLSearchParams({ symbol, interval: "15m", startTime: String(start), endTime: String(end - 1), limit: "1000" });
    const rows = await read(`/api/v3/klines?${query}`, SPOT_REST);
    if (!Array.isArray(rows)) throw new Error(`${symbol}: malformed spot candles`);
    if (!rows.length) break;
    for (const row of rows) {
      if (!Array.isArray(row)) throw new Error(`${symbol}: malformed spot candle`);
      const bar = { openTime: Number(row[0]), open: Number(row[1]), high: Number(row[2]), low: Number(row[3]), close: Number(row[4]), volume: Number(row[5]) };
      if (![bar.openTime, bar.open, bar.high, bar.low, bar.close, bar.volume].every(Number.isFinite) || !(bar.open > 0 && bar.close > 0 && bar.high >= bar.low)) throw new Error(`${symbol}: invalid spot candle`);
      if (bar.openTime >= start && bar.openTime + CHART_MS <= end) out.push(bar);
    }
    const last = out.at(-1);
    if (!last || last.openTime + CHART_MS <= start) throw new Error(`${symbol}: spot history made no progress`);
    start = last.openTime + CHART_MS;
    if (rows.length < 1000) break;
  }
  for (let index = 1; index < out.length; index++) {
    const current = out[index], previous = out[index - 1];
    if (current && previous && current.openTime - previous.openTime !== CHART_MS) throw new Error(`${symbol}: spot candle gap`);
  }
  if (out.at(-1)?.openTime !== end - CHART_MS) throw new Error(`${symbol}: latest closed spot candle unavailable`);
  return out;
}