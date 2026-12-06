export const RULES = {
  startingBalance: 50,
  marginRate: 0.03,
  leverage: 10,
  maxSlots: 10,
  takerFeeRate: 0.0005,
  syntheticMaintenanceRate: 0.005,
} as const;

export type Side = 'LONG' | 'SHORT';
export type ExitTouch = 'NONE' | 'STOP' | 'TARGET' | 'BOTH';
export type CandleExit = 'STOP LOSS' | 'TAKE PROFIT' | null;

export interface PositionRisk {
  symbol: string;
  side: Side;
  entry: number;
  quantity: number;
  margin: number;
}

export interface PortfolioMetrics {
  unrealizedPnl: number;
  equity: number;
  maintenanceMargin: number;
  initialMarginReserved: number;
  sharedAvailableCollateral: number;
  maintenanceHeadroom: number;
}

export function marginFor(currentMainBalance: number): number {
  if (!Number.isFinite(currentMainBalance) || currentMainBalance <= 0) return 0;
  return currentMainBalance * RULES.marginRate;
}

export function hasFreeSlot(openPositionCount: number): boolean {
  return Number.isInteger(openPositionCount) && openPositionCount >= 0 && openPositionCount < RULES.maxSlots;
}

export function notionalFor(margin: number): number {
  if (!Number.isFinite(margin) || margin < 0) throw new Error('Margin must be a non-negative number');
  return margin * RULES.leverage;
}

export function quantityFor(margin: number, entry: number): number {
  if (!(margin > 0) || !(entry > 0)) throw new Error('Margin and entry must be positive');
  return notionalFor(margin) / entry;
}

export function tradingFee(notional: number): number {
  if (!Number.isFinite(notional) || notional < 0) throw new Error('Notional must be a non-negative number');
  return notional * RULES.takerFeeRate;
}

export function normalizeBinanceKlineTimestamp(timestamp: number): number {
  if (!Number.isSafeInteger(timestamp) || timestamp < 0) throw new Error('Binance candle timestamp must be a non-negative safe integer');
  return timestamp >= 100_000_000_000_000 ? Math.floor(timestamp / 1000) : timestamp;
}

export function grossPnl(side: Side, entry: number, mark: number, quantity: number): number {
  return (side === 'LONG' ? 1 : -1) * quantity * (mark - entry);
}

export function portfolioMetrics(
  balance: number,
  positions: readonly PositionRisk[],
  prices: ReadonlyMap<string, number>,
): PortfolioMetrics {
  let unrealizedPnl = 0;
  let maintenanceMargin = 0;
  let initialMarginReserved = 0;

  for (const position of positions) {
    const mark = prices.get(position.symbol);
    if (mark === undefined || !(mark > 0)) throw new Error(`Missing positive mark price for ${position.symbol}`);
    unrealizedPnl += grossPnl(position.side, position.entry, mark, position.quantity);
    maintenanceMargin += position.quantity * mark * RULES.syntheticMaintenanceRate;
    initialMarginReserved += position.margin;
  }

  const equity = balance + unrealizedPnl;
  return {
    unrealizedPnl,
    equity,
    maintenanceMargin,
    initialMarginReserved,
    sharedAvailableCollateral: equity - initialMarginReserved,
    maintenanceHeadroom: equity - maintenanceMargin,
  };
}

export function isCrossLiquidated(metrics: PortfolioMetrics): boolean {
  return metrics.equity <= metrics.maintenanceMargin;
}

export function exitTouches(side: Side, high: number, low: number, stop: number, target: number): ExitTouch {
  const stopTouched = side === 'LONG' ? low <= stop : high >= stop;
  const targetTouched = side === 'LONG' ? high >= target : low <= target;
  if (stopTouched && targetTouched) return 'BOTH';
  if (stopTouched) return 'STOP';
  if (targetTouched) return 'TARGET';
  return 'NONE';
}

export function resolveCandleExit(touches: ExitTouch): CandleExit {
  if (touches === 'STOP' || touches === 'BOTH') return 'STOP LOSS';
  if (touches === 'TARGET') return 'TAKE PROFIT';
  return null;
}