export interface Prompt85Summary {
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

export interface Prompt85CoinSummary {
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

export interface Prompt85Trade {
  id: string;
  signalId: string;
  requestedSymbol: string;
  marketSymbol: string;
  displayDivisor: number;
  symbol: string;
  side: 'LONG' | 'SHORT';
  signalTime: number;
  signalPrice: number;
  entryTime: number;
  entry: number;
  stop: number;
  target: number;
  margin: number;
  notional: number;
  quantity: number;
  entryFee: number;
  exitTime: number | null;
  exitPrice: number | null;
  exitReason: 'TAKE PROFIT' | 'STOP LOSS' | 'LIQUIDATED' | 'OPEN';
  gross: number | null;
  exitFee: number;
  fundingNet: number;
  net: number | null;
  durationMinutes: number | null;
  lastMark: number;
  liquidationMinute: number | null;
  exitAggTradeId: number | null;
  exitAggTradePrice: number | null;
  entryContractPrice: number;
  stopContractPrice: number;
  targetContractPrice: number;
  exitContractPrice: number | null;
  signalContractPrice: number;
}

export interface Prompt85Signal {
  id: string;
  requestedSymbol: string;
  marketSymbol: string;
  displayDivisor: number;
  side: 'LONG' | 'SHORT';
  signalBarOpen: number;
  entryTime: number;
  entry: number;
  stop: number;
  target: number;
  status: 'OPENED' | 'QUEUED' | 'SKIPPED';
  reason: string | null;
  tradeId: string | null;
  executionTime: number | null;
  executionPrice: number | null;
  executionContractPrice: number | null;
  signalContractPrice: number;
  entryContractPrice: number;
  stopContractPrice: number;
  targetContractPrice: number;
}

export interface Prompt85Dashboard {
  summary: Prompt85Summary;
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
  coins: Prompt85CoinSummary[];
  trades: Prompt85Trade[];
  signals: Prompt85Signal[];
  assumptions: string[];
}