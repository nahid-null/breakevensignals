export interface Prompt87Summary {
  periodStart: string;
  periodEnd: string;
  periodDays: number;
  timeframe: string;
  requestedCoinCount: number;
  listedCoinCount: number;
  coinCountDiscrepancy: string;
  startBalance: number;
  finalBalance: number;
  finalEquity: number;
  totalTrades: number;
  totalSignals: number;
  openedSignals: number;
  skippedSignals: number;
  pendingSignals: number;
  wins: number;
  losses: number;
  breakevenTrades: number;
  stopLossHits: number;
  takeProfitHits: number;
  liquidatedPositions: number;
  liquidationEvents: number;
  openTrades: number;
  longTrades: number;
  shortTrades: number;
  winRatePct: number | null;
  grossProfit: number;
  grossLoss: number;
  totalGrossPnl: number;
  entryFees: number;
  exitFees: number;
  totalTradingFees: number;
  fundingNet: number;
  totalNetPnl: number;
  maxDrawdownPct: number;
  maxConsecutiveWins: number;
  maxConsecutiveLosses: number;
  averageNetPerClosedTrade: number;
  averageDurationMinutes: number | null;
  endingUnrealizedPnl: number;
  endingMaintenanceMargin: number;
  pineWarnings: number;
}

export interface Prompt87CoinSummary {
  requestedSymbol: string;
  marketSymbol: string;
  displayDivisor: number;
  signals: number;
  skippedSignals: number;
  queuedSignals: number;
  totalTrades: number;
  openTrades: number;
  wins: number;
  losses: number;
  stopLossHits: number;
  takeProfitHits: number;
  liquidatedPositions: number;
  winRatePct: number | null;
  netPnl: number;
  tradingFees: number;
  fundingNet: number;
}

export interface Prompt87Trade {
  id: string;
  signalId: string;
  requestedSymbol: string;
  marketSymbol: string;
  symbol: string;
  side: 'LONG' | 'SHORT';
  signalTime: number;
  signalPrice: number | null;
  entryTime: number;
  entry: number | null;
  stop: number | null;
  target: number | null;
  leverage: number;
  margin: number;
  notional: number;
  quantity: number;
  entryFee: number;
  exitTime: number | null;
  exitPrice: number | null;
  exitReason: 'TAKE PROFIT' | 'STOP LOSS' | 'LIQUIDATED' | 'OPEN';
  gross: number | null;
  exitFee: number;
  net: number | null;
  durationMinutes: number | null;
  balanceAfterClose: number | null;
  lastMark: number | null;
  liquidationMinute: number | null;
}

export interface Prompt87Signal {
  id: string;
  symbol: string;
  requestedSymbol: string;
  marketSymbol: string;
  side: 'LONG' | 'SHORT';
  signalBarOpen: number;
  entryTime: number;
  entry: number | null;
  stop: number | null;
  target: number | null;
  status: 'OPENED' | 'SKIPPED';
  reason: string | null;
  tradeId: string | null;
  executionTime: number | null;
  executionPrice: number | null;
}

export interface Prompt87Dashboard {
  summary: Prompt87Summary;
  settings: {
    mainBalanceStart: number;
    marginFractionOfCurrentWallet: number;
    leverage: number;
    maxOpenPositions: number;
    sharedCrossCollateral: boolean;
    takerFeePerSide: number;
    syntheticMaintenanceRate: number;
    indicatorDefaults: Record<string, string | boolean | number>;
  };
  coins: Prompt87CoinSummary[];
  trades: Prompt87Trade[];
  signals: Prompt87Signal[];
  assumptions: string[];
}