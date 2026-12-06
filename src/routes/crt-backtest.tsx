import { createFileRoute, Link } from '@tanstack/react-router';
import { Activity, ArrowLeft, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { prompt87V2Dashboard } from '@/data/prompt87-v2-data';

export const Route = createFileRoute('/crt-backtest')({
  head: () => ({
    meta: [
      { title: 'CRT + HTF Zones Updated — Corrected 1-Month Spot Backtest — Crypto Signal Terminal' },
      { name: 'description', content: 'A corrected 30-day Binance Spot replay using the original 15-minute indicator and distinct 1-hour and 4-hour candles.' },
      { property: 'og:title', content: 'CRT + HTF Zones Updated — Corrected 1-Month Spot Backtest — Crypto Signal Terminal' },
      { property: 'og:description', content: 'Corrected 30-day Spot signals, exact Pine entries and levels, shared account results, and full trade history.' },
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
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 6 }).format(value);
}

function percent(value: number | null): string {
  return value === null ? '—' : `${value.toFixed(2)}%`;
}

function utc(value: number | null): string {
  return value === null ? '—' : new Date(value).toISOString().replace('.000Z', 'Z');
}

function CrtBacktest() {
  const data = prompt87V2Dashboard;
  if (!data) {
    return (
      <div className="space-y-4">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-4" /> Dashboard
        </Link>
        <div className="border-y border-border py-8">
          <div className="mb-3 flex items-center gap-2 font-mono text-[10px] text-primary">
            <Activity className="size-3" /> BINANCE SPOT · 15-MINUTE · HISTORICAL RESEARCH
          </div>
          <h1 className="text-2xl font-semibold">CRT + HTF Zones Updated · Corrected 1-month backtest · 10x</h1>
          <p className="mt-2 text-sm text-muted-foreground">The replay is still being validated. No sample results are shown.</p>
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
    ['Confirmed signals', String(summary.totalSignals)],
    ['Executed trades', String(summary.totalTrades)],
    ['Signals skipped', String(summary.skippedSignals)],
    ['Wins / losses / breakeven', `${summary.wins} / ${summary.losses} / ${summary.breakevenTrades}`],
    ['Win rate', percent(summary.winRatePct)],
    ['LONG / SHORT', `${summary.longTrades} / ${summary.shortTrades}`],
    ['Stop-loss hits', String(summary.stopLossHits), 'text-short'],
    ['Take-profit hits', String(summary.takeProfitHits), 'text-long'],
    ['Liquidated positions', String(summary.liquidatedPositions), summary.liquidatedPositions ? 'text-short' : undefined],
    ['Liquidation events', String(summary.liquidationEvents), summary.liquidationEvents ? 'text-short' : undefined],
    ['Gross profit', usd(summary.grossProfit), 'text-long'],
    ['Gross loss', usd(summary.grossLoss), 'text-short'],
    ['Total gross P&L', usd(summary.totalGrossPnl)],
    ['Trading fees', usd(summary.totalTradingFees)],
    ['Net P&L at cutoff', usd(summary.totalNetPnl), summary.totalNetPnl >= 0 ? 'text-long' : 'text-short'],
    ['Maximum drawdown', percent(summary.maxDrawdownPct), 'text-short'],
    ['Average net / closed trade', usd(summary.averageNetPerClosedTrade)],
    ['Average duration', summary.averageDurationMinutes === null ? '—' : `${summary.averageDurationMinutes.toFixed(1)} min`],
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
          <Button asChild variant="outline" size="sm"><a href="/reports/prompt-87-v2/report.md" download><Download /> Report</a></Button>
          <Button asChild variant="outline" size="sm"><a href="/reports/prompt-87-v2/trades.csv" download><Download /> Trades CSV</a></Button>
          <Button asChild variant="outline" size="sm"><a href="/reports/prompt-87-v2/signals.csv" download><Download /> Signals CSV</a></Button>
          <Button asChild variant="outline" size="sm"><a href="/reports/prompt-87-v2/coin-summary.csv" download><Download /> Coin CSV</a></Button>
          <Button asChild variant="outline" size="sm"><a href="/reports/prompt-87-v2/account-events.csv" download><Download /> Account events</a></Button>
          <Button asChild variant="outline" size="sm"><a href="/reports/prompt-87-v2/result.json" download><Download /> Full results JSON</a></Button>
        </div>
      </div>

      <header className="border-y border-border py-5">
        <div className="mb-3 flex items-center gap-2 font-mono text-[10px] text-primary">
          <Activity className="size-3" /> BINANCE SPOT · 15-MINUTE · HISTORICAL RESEARCH
        </div>
        <h1 className="text-2xl font-semibold">CRT + HTF Zones Updated · Corrected 1-month backtest · 10x</h1>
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
          The synthetic closeout left {usd(-summary.finalBalance)} below zero. No bankruptcy-price or insurance-fund cap is modeled; this is not real debt.
        </p>
      )}

      <section className="space-y-3">
        <h2 className="text-xs uppercase tracking-widest text-muted-foreground">Coin-by-coin performance</h2>
        <div className="overflow-x-auto border-y border-border">
          <table className="w-full min-w-[900px] text-xs">
            <thead className="text-left text-muted-foreground">
              <tr>{['Coin', 'Signals', 'Skipped', 'Trades', 'Wins', 'Losses', 'Stops', 'Targets', 'Liquidated', 'Win rate', 'Net P&L'].map((label) => <th key={label} className="px-2 py-2 font-normal">{label}</th>)}</tr>
            </thead>
            <tbody>
              {coins.map((coin) => (
                <tr key={coin.requestedSymbol} className="border-t border-border/60 font-mono">
                  <td className="px-2 py-2 font-sans">{coin.requestedSymbol}</td>
                  <td className="px-2 py-2">{coin.signals}</td><td className="px-2 py-2">{coin.skippedSignals}</td>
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
          <table className="w-full min-w-[2200px] text-xs">
            <thead className="text-left text-muted-foreground">
              <tr>{['ID', 'Coin', 'Side', 'Signal UTC', 'Signal price', 'Entry UTC', 'Entry price', 'Exit UTC', 'Exit price', 'Margin', 'Leverage', 'Notional', 'Quantity', 'SL', 'TP', 'Exit reason', 'Gross P&L', 'Entry fee', 'Exit fee', 'Net P&L', 'Balance after close'].map((label) => <th key={label} className="px-2 py-2 font-normal">{label}</th>)}</tr>
            </thead>
            <tbody>
              {trades.map((trade) => (
                <tr key={trade.id} className="border-t border-border/60 font-mono">
                  <td className="px-2 py-2">{trade.id}</td><td className="px-2 py-2 font-sans">{trade.requestedSymbol}</td>
                  <td className={`px-2 py-2 ${trade.side === 'LONG' ? 'text-long' : 'text-short'}`}>{trade.side}</td>
                  <td className="px-2 py-2 whitespace-nowrap">{utc(trade.signalTime)}</td><td className="px-2 py-2">{trade.signalPrice ?? '—'}</td>
                  <td className="px-2 py-2 whitespace-nowrap">{utc(trade.entryTime)}</td><td className="px-2 py-2">{trade.entry ?? '—'}</td>
                  <td className="px-2 py-2 whitespace-nowrap">{utc(trade.exitTime)}</td><td className="px-2 py-2">{trade.exitPrice ?? '—'}</td>
                  <td className="px-2 py-2">{usd(trade.margin)}</td><td className="px-2 py-2">{trade.leverage}x</td>
                  <td className="px-2 py-2">{usd(trade.notional)}</td><td className="px-2 py-2">{trade.quantity}</td>
                  <td className="px-2 py-2">{trade.stop ?? '—'}</td><td className="px-2 py-2">{trade.target ?? '—'}</td>
                  <td className="px-2 py-2">{trade.exitReason}</td>
                  <td className="px-2 py-2">{trade.gross === null ? '—' : usd(trade.gross)}</td>
                  <td className="px-2 py-2">{usd(trade.entryFee)}</td><td className="px-2 py-2">{usd(trade.exitFee)}</td>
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
          <table className="w-full min-w-[1180px] text-xs">
            <thead className="text-left text-muted-foreground">
              <tr>{['Signal UTC', 'Coin', 'Side', 'Pine entry', 'Pine SL', 'Pine TP', 'Status', 'Reason', 'Trade'].map((label) => <th key={label} className="px-2 py-2 font-normal">{label}</th>)}</tr>
            </thead>
            <tbody>
              {signals.map((signal) => (
                <tr key={signal.id} className="border-t border-border/60 font-mono">
                  <td className="px-2 py-2 whitespace-nowrap">{utc(signal.entryTime)}</td>
                  <td className="px-2 py-2 font-sans">{signal.requestedSymbol}</td>
                  <td className={`px-2 py-2 ${signal.side === 'LONG' ? 'text-long' : 'text-short'}`}>{signal.side}</td>
                  <td className="px-2 py-2">{signal.entry ?? '—'}</td><td className="px-2 py-2">{signal.stop ?? '—'}</td>
                  <td className="px-2 py-2">{signal.target ?? '—'}</td>
                  <td className={`px-2 py-2 ${signal.status === 'OPENED' ? 'text-long' : 'text-short'}`}>{signal.status}</td>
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