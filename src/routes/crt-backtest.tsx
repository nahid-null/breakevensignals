import { createFileRoute, Link } from '@tanstack/react-router';
import { Activity, ArrowLeft, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { prompt86Dashboard } from '@/data/prompt86-data';

export const Route = createFileRoute('/crt-backtest')({
  head: () => ({
    meta: [
      { title: 'CRT + HTF Zones 10x 1-Year Backtest — Crypto Signal Terminal' },
      { name: 'description', content: 'A frozen one-year Binance USD-M historical replay of the supplied CRT + HTF Zones indicator at 10x simulated leverage.' },
      { property: 'og:title', content: 'CRT + HTF Zones 10x 1-Year Backtest — Crypto Signal Terminal' },
      { property: 'og:description', content: 'One-year 15-minute results at 10x leverage, with coin performance, account metrics, and the complete trade ledger.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
  }),
  component: CrtBacktest,
});

function Metric({ label, value, tone }: { label: string; value: string; tone?: string | undefined }) {
  return (
    <div className="min-w-0 border border-border bg-card/40 px-3 py-3">
      <div className="text-[10px] uppercase tracking-widest text-muted-foreground">{label}</div>
      <div className={`mt-1 break-words font-mono text-lg font-semibold tabular-nums ${tone ?? ''}`}>{value}</div>
    </div>
  );
}

function usd(value: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 4 }).format(value);
}

function percent(value: number | null): string {
  return value === null ? '—' : `${value.toFixed(2)}%`;
}

function utc(value: number | null): string {
  return value === null ? '—' : new Date(value).toISOString().replace('.000Z', 'Z');
}

function CrtBacktest() {
  const data = prompt86Dashboard;
  if (!data) {
    return (
      <div className="space-y-4">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-4" /> Dashboard
        </Link>
        <div className="border-y border-border py-8">
          <div className="mb-3 flex items-center gap-2 font-mono text-[10px] text-primary">
            <Activity className="size-3" /> BINANCE USD-M · 15-MINUTE · HISTORICAL RESEARCH
          </div>
          <h1 className="text-2xl font-semibold">CRT + HTF Zones · 1-year backtest · 10x</h1>
          <p className="mt-2 text-sm text-muted-foreground">The full replay is still being validated. No sample results are shown.</p>
        </div>
      </div>
    );
  }

  const { summary, coins, trades, signals, assumptions } = data;
  const closedCount = summary.wins + summary.losses + summary.breakevenTrades;
  const metrics = [
    ['Starting balance', usd(summary.startBalance)],
    ['Final balance', usd(summary.finalBalance), summary.finalBalance >= summary.startBalance ? 'text-long' : 'text-short'],
    ['Final equity', usd(summary.finalEquity), summary.finalEquity >= summary.startBalance ? 'text-long' : 'text-short'],
    ['Total trades', String(summary.totalTrades)],
    ['Signals', String(summary.totalSignals)],
    ['Queued at cutoff', String(summary.pendingSignals)],
    ['Skipped for non-positive balance', String(summary.skippedSignals)],
    ['Wins / losses', `${summary.wins} / ${summary.losses}`],
    ['Win rate', percent(summary.winRatePct)],
    ['Stop-loss hits', String(summary.stopLossHits), 'text-short'],
    ['Take-profit hits', String(summary.takeProfitHits), 'text-long'],
    ['Liquidated positions', String(summary.liquidatedPositions), summary.liquidatedPositions ? 'text-short' : undefined],
    ['Liquidation events', String(summary.liquidationEvents), summary.liquidationEvents ? 'text-short' : undefined],
    ['LONG / SHORT', `${summary.longTrades} / ${summary.shortTrades}`],
    ['Gross profit', usd(summary.grossProfit), 'text-long'],
    ['Gross loss', usd(summary.grossLoss), 'text-short'],
    ['Trading fees', usd(summary.totalTradingFees)],
    ['Funding net', usd(summary.fundingNet)],
    ['Net P&L at cutoff', usd(summary.totalNetPnl), summary.totalNetPnl >= 0 ? 'text-long' : 'text-short'],
    ['Maximum drawdown', percent(summary.maxDrawdownPct), 'text-short'],
    ['Average net / closed trade', usd(summary.averageNetPerClosedTrade)],
    ['Average duration', summary.averageDurationMinutes === null ? '—' : `${summary.averageDurationMinutes.toFixed(1)} min`],
    ['Longest win / loss streak', `${summary.maxConsecutiveWins} / ${summary.maxConsecutiveLosses}`],
    ['Open at cutoff', String(summary.openTrades)],
    ['Closed trades', String(closedCount)],
  ] as const;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-4" /> Dashboard
        </Link>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" size="sm">
            <a href="/reports/prompt-86/report.md" download><Download /> Report</a>
          </Button>
          <Button asChild variant="outline" size="sm">
            <a href="/reports/prompt-86/trades.csv" download><Download /> Trades CSV</a>
          </Button>
          <Button asChild variant="outline" size="sm">
            <a href="/reports/prompt-86/signals.csv" download><Download /> Signals CSV</a>
          </Button>
          <Button asChild variant="outline" size="sm">
            <a href="/reports/prompt-86/coin-summary.csv" download><Download /> Coin CSV</a>
          </Button>
          <Button asChild variant="outline" size="sm">
            <a href="/reports/prompt-86/account-events.csv" download><Download /> Account events</a>
          </Button>
          <Button asChild variant="outline" size="sm">
            <a href="/reports/prompt-86/result.json" download><Download /> Full results JSON</a>
          </Button>
        </div>
      </div>

      <header className="border-y border-border py-5">
        <div className="mb-3 flex items-center gap-2 font-mono text-[10px] text-primary">
          <Activity className="size-3" /> BINANCE USD-M · 15-MINUTE · HISTORICAL RESEARCH
        </div>
        <h1 className="text-2xl font-semibold">CRT + HTF Zones · 1-year backtest · 10x</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {summary.periodStart} → {summary.periodEnd} UTC · Historical results only; no live orders or Simulator records.
        </p>
        <p className="mt-2 text-xs text-waiting">{summary.coinCountDiscrepancy}</p>
      </header>

      <section className="space-y-3">
        <h2 className="text-xs uppercase tracking-widest text-muted-foreground">Account results</h2>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {metrics.map(([label, value, tone]) => <Metric key={label} label={label} value={value} tone={tone} />)}
        </div>
      </section>

      {summary.finalBalance < 0 && (
        <p className="border-l-2 border-short bg-card/40 px-4 py-3 text-sm text-muted-foreground">
          The final 1-minute mark close left {usd(-summary.finalBalance)} below zero after liquidation. This is a synthetic closeout overshoot; no insurance-fund or bankruptcy-price cap is modeled, and it is not real debt.
        </p>
      )}

      <section className="space-y-3">
        <h2 className="text-xs uppercase tracking-widest text-muted-foreground">Coin-by-coin performance</h2>
        <div className="overflow-x-auto border-y border-border">
          <table className="w-full min-w-[980px] text-xs">
            <thead className="text-left text-muted-foreground">
              <tr>{['Coin', 'Contract', 'Signals', 'Skipped', 'Queued', 'Trades', 'Wins', 'Losses', 'Stops', 'Targets', 'Liquidated', 'Win rate', 'Net P&L'].map((label) => <th key={label} className="px-2 py-2 font-normal">{label}</th>)}</tr>
            </thead>
            <tbody>
              {coins.map((coin) => (
                <tr key={coin.requestedSymbol} className="border-t border-border/60 font-mono">
                  <td className="px-2 py-2 font-sans">{coin.requestedSymbol}</td><td className="px-2 py-2">{coin.marketSymbol}</td>
                  <td className="px-2 py-2">{coin.signals}</td><td className="px-2 py-2">{coin.skippedSignals}</td><td className="px-2 py-2">{coin.queuedSignals}</td>
                  <td className="px-2 py-2">{coin.totalTrades}</td><td className="px-2 py-2 text-long">{coin.wins}</td>
                  <td className="px-2 py-2 text-short">{coin.losses}</td><td className="px-2 py-2">{coin.stopLossHits}</td>
                  <td className="px-2 py-2">{coin.takeProfitHits}</td><td className="px-2 py-2">{coin.liquidatedPositions}</td>
                  <td className="px-2 py-2">{percent(coin.winRatePct)}</td><td className="px-2 py-2">{usd(coin.netPnl)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-3">
          <h2 className="text-xs uppercase tracking-widest text-muted-foreground">Trade ledger · {trades.length} positions</h2>
        <div className="overflow-x-auto border-y border-border">
          <table className="w-full min-w-[2300px] text-xs">
            <thead className="text-left text-muted-foreground">
              <tr>{['ID', 'Coin', 'Side', 'Signal UTC', 'Signal price', 'Entry UTC', 'Entry price', 'Exit UTC', 'Exit price', 'Margin', 'Leverage', 'Notional', 'Quantity', 'SL', 'TP', 'Exit reason', 'Gross P&L', 'Entry fee', 'Exit fee', 'Funding net', 'Net P&L', 'Balance after close'].map((label) => <th key={label} className="px-2 py-2 font-normal">{label}</th>)}</tr>
            </thead>
            <tbody>
              {trades.map((trade) => (
                <tr key={trade.id} className="border-t border-border/60 font-mono">
                  <td className="px-2 py-2">{trade.id}</td><td className="px-2 py-2 font-sans">{trade.requestedSymbol}</td>
                  <td className={`px-2 py-2 ${trade.side === 'LONG' ? 'text-long' : 'text-short'}`}>{trade.side}</td>
                  <td className="px-2 py-2 whitespace-nowrap">{utc(trade.signalTime)}</td><td className="px-2 py-2">{trade.signalPrice}</td>
                  <td className="px-2 py-2 whitespace-nowrap">{utc(trade.entryTime)}</td><td className="px-2 py-2">{trade.entry}</td>
                  <td className="px-2 py-2 whitespace-nowrap">{utc(trade.exitTime)}</td><td className="px-2 py-2">{trade.exitPrice ?? '—'}</td>
                  <td className="px-2 py-2">{usd(trade.margin)}</td><td className="px-2 py-2">{trade.leverage}x</td>
                  <td className="px-2 py-2">{usd(trade.notional)}</td><td className="px-2 py-2">{trade.quantity}</td>
                  <td className="px-2 py-2">{trade.stop}</td><td className="px-2 py-2">{trade.target}</td>
                  <td className="px-2 py-2">{trade.exitReason}</td>
                  <td className="px-2 py-2">{trade.gross === null ? '—' : usd(trade.gross)}</td>
                  <td className="px-2 py-2">{usd(trade.entryFee)}</td><td className="px-2 py-2">{usd(trade.exitFee)}</td>
                  <td className="px-2 py-2">{usd(trade.fundingNet)}</td>
                  <td className={`px-2 py-2 ${trade.net === null ? 'text-muted-foreground' : trade.net >= 0 ? 'text-long' : 'text-short'}`}>{trade.net === null ? 'OPEN' : usd(trade.net)}</td>
                  <td className="px-2 py-2">{trade.balanceAfterClose === null ? 'OPEN' : usd(trade.balanceAfterClose)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-xs uppercase tracking-widest text-muted-foreground">Confirmed signals · {signals.length}</h2>
        <div className="overflow-x-auto border-y border-border">
          <table className="w-full min-w-[1280px] text-xs">
            <thead className="text-left text-muted-foreground">
              <tr>{['Signal UTC', 'Coin', 'Side', 'Signal price', 'Fill UTC', 'Fill price', 'SL', 'TP', 'Status', 'Reason', 'Trade'].map((label) => <th key={label} className="px-2 py-2 font-normal">{label}</th>)}</tr>
            </thead>
            <tbody>
              {signals.map((signal) => (
                <tr key={signal.id} className="border-t border-border/60 font-mono">
                  <td className="px-2 py-2 whitespace-nowrap">{utc(signal.entryTime)}</td>
                  <td className="px-2 py-2 font-sans">{signal.requestedSymbol}</td>
                  <td className={`px-2 py-2 ${signal.side === 'LONG' ? 'text-long' : 'text-short'}`}>{signal.side}</td>
                  <td className="px-2 py-2">{signal.entry}</td>
                  <td className="px-2 py-2 whitespace-nowrap">{utc(signal.executionTime)}</td><td className="px-2 py-2">{signal.executionPrice ?? '—'}</td>
                  <td className="px-2 py-2">{signal.stop}</td><td className="px-2 py-2">{signal.target}</td>
                  <td className={`px-2 py-2 ${signal.status === 'OPENED' ? 'text-long' : signal.status === 'QUEUED' ? 'text-waiting' : 'text-short'}`}>{signal.status}</td>
                  <td className="px-2 py-2 font-sans">{signal.reason ?? '—'}</td><td className="px-2 py-2">{signal.tradeId ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-3 border-t border-border pt-5">
        <h2 className="text-xs uppercase tracking-widest text-muted-foreground">Account settings</h2>
        <dl className="grid gap-x-8 gap-y-2 sm:grid-cols-2">
          {[
            ['Starting main balance', usd(data.settings.mainBalanceStart)],
            ['Margin per entry', `${(data.settings.marginFractionOfCurrentWallet * 100).toFixed(2)}% of current main balance`],
            ['Simulated leverage', `${data.settings.leverage}x`],
            ['Maximum simultaneous trades', String(data.settings.maxOpenPositions)],
            ['Cross collateral', data.settings.sharedCrossCollateral ? 'Full main balance shared across open trades' : 'Not shared'],
            ['Taker fee assumption', `${(data.settings.takerFeePerSide * 100).toFixed(3)}% per side`],
            ['Synthetic maintenance rate', `${(data.settings.syntheticMaintenanceRate * 100).toFixed(2)}% of marked notional`],
          ].map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4 border-b border-border/60 py-2 text-sm">
              <dt className="text-muted-foreground">{label}</dt><dd className="text-right">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="space-y-3 border-t border-border pt-5">
        <h2 className="text-xs uppercase tracking-widest text-muted-foreground">Indicator settings and assumptions</h2>
        <dl className="grid gap-x-8 gap-y-2 sm:grid-cols-2">
          {Object.entries(data.settings.indicatorDefaults).map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4 border-b border-border/60 py-2 text-sm">
              <dt className="text-muted-foreground">{label}</dt><dd className="text-right">{String(value)}</dd>
            </div>
          ))}
        </dl>
        <ul className="list-disc space-y-2 pl-5 text-sm text-muted-foreground">
          {assumptions.map((assumption) => <li key={assumption}>{assumption}</li>)}
        </ul>
      </section>
    </div>
  );
}