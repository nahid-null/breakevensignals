import {
  aggregateCandles,
  getAggregationRatio,
  type IProvider,
  type ISymbolInfo,
  type Kline,
} from 'pinets';

export interface PineMarketDataOptions {
  symbolInfo: ISymbolInfo;
  chartTimeframe: string;
  chartBars: readonly Kline[];
  exactTimeframes?: ReadonlyMap<string, readonly Kline[]>;
  /**
   * Also expose the still-forming higher-timeframe candle that contains the newest chart bar.
   * Needed when the newest chart bar sits inside an unfinished HTF candle: Pine's
   * `request.security(expr[1], lookahead_on)` must then return the previous CLOSED candle
   * (as TradingView does), instead of na because the forming candle is missing.
   */
  includeFormingCandle?: boolean;
}

function filterRange(bars: readonly Kline[], limit?: number, start?: number, end?: number): Kline[] {
  const selected = bars.filter((bar) =>
    (start === undefined || bar.openTime >= start) &&
    (end === undefined || bar.openTime < end),
  );
  return limit !== undefined && limit > 0 && selected.length > limit
    ? selected.slice(-limit)
    : selected;
}

function completeAggregates(
  chartBars: readonly Kline[],
  targetTimeframe: string,
  chartTimeframe: string,
  includeFormingCandle = false,
): Kline[] {
  const ratio = getAggregationRatio(targetTimeframe, chartTimeframe);
  if (!(ratio > 1) && ratio !== Number.POSITIVE_INFINITY) {
    throw new Error(`Cannot aggregate Pine timeframe ${targetTimeframe} from chart timeframe ${chartTimeframe}`);
  }

  const firstBar = chartBars[0];
  const lastBar = chartBars[chartBars.length - 1];
  const secondBar = chartBars[1];
  if (!firstBar || !lastBar || !secondBar) return [];

  const chartStep = secondBar.openTime - firstBar.openTime;
  if (!(chartStep > 0)) throw new Error('Pine chart candles must be in chronological order');

  const aggregated = aggregateCandles([...chartBars], targetTimeframe, chartTimeframe, { calendarGrid: true });
  return aggregated.filter((bar, index) => {
    const forming = includeFormingCandle && index === aggregated.length - 1 && bar.closeTime > lastBar.closeTime && bar.openTime <= lastBar.openTime;
    if (bar.openTime < firstBar.openTime || (bar.closeTime > lastBar.closeTime && !forming)) return false;
    if (!Number.isInteger(ratio)) return ratio === Number.POSITIVE_INFINITY;

    const offset = bar.openTime - firstBar.openTime;
    if (offset < 0 || offset % chartStep !== 0 || bar.closeTime - bar.openTime !== chartStep * ratio) return false;
    const firstIndex = offset / chartStep;
    const parts = forming ? (lastBar.openTime - bar.openTime) / chartStep + 1 : ratio;
    for (let part = 0; part < parts; part++) {
      const source = chartBars[firstIndex + part];
      const expectedOpen = bar.openTime + part * chartStep;
      if (!source || source.openTime !== expectedOpen || source.closeTime !== source.openTime + chartStep) return false;
    }
    return true;
  });
}

export function createPineMarketDataProvider(options: PineMarketDataOptions): IProvider {
  const chartBars = [...options.chartBars];
  const supplied = new Map<string, readonly Kline[]>(options.exactTimeframes ?? []);
  supplied.set(options.chartTimeframe, chartBars);
  const aggregateCache = new Map<string, Kline[]>();

  return {
    async getMarketData(_tickerId, timeframe, limit, start, end) {
      let series = supplied.get(timeframe);
      if (!series) {
        const ratio = getAggregationRatio(timeframe, options.chartTimeframe);
        if (ratio === 1) {
          series = chartBars;
        } else if (ratio > 1 || ratio === Number.POSITIVE_INFINITY) {
          let aggregated = aggregateCache.get(timeframe);
          if (!aggregated) {
            aggregated = completeAggregates(chartBars, timeframe, options.chartTimeframe, options.includeFormingCandle === true);
            aggregateCache.set(timeframe, aggregated);
          }
          series = aggregated;
        } else {
          throw new Error(`Pine requested ${timeframe} without exact lower-timeframe candles; chart timeframe is ${options.chartTimeframe}`);
        }
      }

      return filterRange(series, limit, start, end);
    },
    async getSymbolInfo() {
      return options.symbolInfo;
    },
    configure() {},
  };
}