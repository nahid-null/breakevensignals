export interface ExitBalanceEvent {
  type: string;
  tradeId: string;
  balanceAfter: number;
}

export interface TradeExitRow {
  id: string;
  exitReason: string;
}

export function attachExitBalances<T extends TradeExitRow>(
  trades: readonly T[],
  events: readonly ExitBalanceEvent[],
  leverage: number,
): (T & { leverage: number; balanceAfterClose: number | null })[] {
  if (!Number.isFinite(leverage) || leverage <= 0) throw new Error('Leverage must be positive');

  const closeTypes = new Set(['TAKE PROFIT', 'STOP LOSS', 'LIQUIDATION']);
  const balances = new Map<string, number>();
  for (const event of events) {
    if (!closeTypes.has(event.type)) continue;
    if (!event.tradeId || !Number.isFinite(event.balanceAfter)) {
      throw new Error('Exit event must include a trade ID and finite post-close balance');
    }
    balances.set(event.tradeId, event.balanceAfter);
  }

  return trades.map((trade) => {
    const balanceAfterClose = trade.exitReason === 'OPEN' ? null : balances.get(trade.id);
    if (trade.exitReason !== 'OPEN' && balanceAfterClose === undefined) {
      throw new Error(`Missing closing account event for ${trade.id}`);
    }
    return { ...trade, leverage, balanceAfterClose: balanceAfterClose ?? null };
  });
}