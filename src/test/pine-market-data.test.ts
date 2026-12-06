// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { Indicator, PineTS, type ISymbolInfo, type Kline } from 'pinets';
import { createPineMarketDataProvider } from '@/lib/parity/pine-market-data';

const FIFTEEN_MINUTES = 15 * 60_000;
const HOUR = 60 * 60_000;
const start = Date.UTC(2026, 0, 1, 0, 0);

function makeBars(firstOpen: number, count: number): Kline[] {
  return Array.from({ length: count }, (_, index) => {
    const openTime = firstOpen + index * FIFTEEN_MINUTES;
    const open = 100 + index;
    return {
      openTime,
      closeTime: openTime + FIFTEEN_MINUTES,
      open,
      high: open + 2,
      low: open - 2,
      close: open + 1,
      volume: index + 1,
      quoteAssetVolume: 0,
      numberOfTrades: 0,
      takerBuyBaseAssetVolume: 0,
      takerBuyQuoteAssetVolume: 0,
      ignore: 0,
    };
  });
}

const symbolInfo = { ticker: 'TSTUSDT', tickerid: 'BINANCE:TSTUSDT', timezone: 'Etc/UTC', session: '24x7' } as unknown as ISymbolInfo;

describe('PineTS timeframe-aware market data', () => {
  it('serves aggregated 1h and 4h candles instead of repeating 15m bars', async () => {
    const chartBars = makeBars(start, 16);
    const provider = createPineMarketDataProvider({ symbolInfo, chartTimeframe: '15', chartBars });
    const hourly = await provider.getMarketData('BINANCE:TSTUSDT', '60');
    const fourHourly = await provider.getMarketData('BINANCE:TSTUSDT', '240');

    expect(hourly).toHaveLength(4);
    expect(hourly[0]).toMatchObject({ openTime: start, closeTime: start + HOUR, open: 100, high: 105, low: 98, close: 104, volume: 10 });
    expect(fourHourly).toHaveLength(1);
    expect(fourHourly[0]).toMatchObject({ openTime: start, closeTime: start + 4 * HOUR, open: 100, high: 117, low: 98, close: 116, volume: 136 });

    const runtime = new PineTS(provider, 'BINANCE:TSTUSDT', '15', chartBars.length, start, chartBars.at(-1)?.closeTime);
    const output = await runtime.run(new Indicator('//@version=5\nindicator("higher timeframe audit")\nplot(request.security(syminfo.tickerid, "60", high, lookahead=barmerge.lookahead_on), "H1 High")'));
    expect(output.plots['H1 High']?.data.slice(0, 4).map((point: { value: unknown }) => point.value)).toEqual([105, 105, 105, 105]);
  });

  it('drops incomplete higher-timeframe candles at the beginning of available chart history', async () => {
    const chartBars = makeBars(start + FIFTEEN_MINUTES, 8);
    const provider = createPineMarketDataProvider({ symbolInfo, chartTimeframe: '15', chartBars });
    const hourly = await provider.getMarketData('BINANCE:TSTUSDT', '60');

    expect(hourly).toHaveLength(1);
    expect(hourly[0]?.openTime).toBe(start + HOUR);
    expect(hourly[0]?.closeTime).toBe(start + 2 * HOUR);
  });

  it('fails explicitly when a lower timeframe was not supplied instead of silently reusing chart bars', async () => {
    const chartBars = makeBars(start, 4);
    const provider = createPineMarketDataProvider({ symbolInfo, chartTimeframe: '15', chartBars });

    await expect(provider.getMarketData('BINANCE:TSTUSDT', '1')).rejects.toThrow('without exact lower-timeframe candles');
  });
});