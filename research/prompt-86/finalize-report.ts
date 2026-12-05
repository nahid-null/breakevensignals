import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { attachExitBalances, type ExitBalanceEvent, type TradeExitRow } from './exit-balance';

type Trade = TradeExitRow & Record<string, unknown> & {
  balanceAfterClose?: number | null;
  leverage?: number;
};

interface BacktestResult {
  settings: { leverage: number };
  trades: Trade[];
  accountEvents: ExitBalanceEvent[];
  dataManifest: { outputSha256: Record<string, string> };
  assumptions: string[];
  [key: string]: unknown;
}

interface DashboardData {
  trades: Trade[];
  assumptions: string[];
  [key: string]: unknown;
}

interface Manifest {
  outputSha256: Record<string, string>;
  [key: string]: unknown;
}

const ROOT = dirname(fileURLToPath(import.meta.url));
const iso = (value: unknown) => new Date(Number(value)).toISOString().replace('.000Z', 'Z');
const sha256 = (text: string) => createHash('sha256').update(text).digest('hex');

function renderTradeLedger(trades: Trade[]): string {
  const headers = [
    'ID', 'Coin', 'Side', 'Signal UTC', 'Signal price', 'Entry UTC', 'Entry price',
    'Exit UTC', 'Exit price', 'Margin USD', 'Leverage', 'Notional USD', 'Quantity',
    'Stop', 'Target', 'Exit reason', 'Gross P&L USD', 'Entry fee USD', 'Exit fee USD',
    'Funding net USD', 'Net P&L USD', 'Balance after close USD',
  ];
  const rows = trades.map((trade) => [
    trade['id'], trade['requestedSymbol'], trade['side'], iso(trade['signalTime']), trade['signalPrice'],
    iso(trade['entryTime']), trade['entry'], trade['exitTime'] === null ? '—' : iso(trade['exitTime']),
    trade['exitPrice'] === null ? '—' : trade['exitPrice'], trade['margin'], trade['leverage'],
    trade['notional'], trade['quantity'], trade['stop'], trade['target'], trade['exitReason'],
    trade['gross'] === null ? '—' : trade['gross'], trade['entryFee'], trade['exitFee'],
    trade['fundingNet'], trade['net'] === null ? 'OPEN' : trade['net'],
    trade['balanceAfterClose'] === null ? 'OPEN' : trade['balanceAfterClose'],
  ].map((value) => String(value ?? '—').replaceAll('|', '\\|')));
  return [
    '## Trade ledger · full position and account details',
    '',
    `| ${headers.join(' | ')} |`,
    `| ${headers.map(() => '---').join(' | ')} |`,
    ...rows.map((row) => `| ${row.join(' | ')} |`),
    '',
  ].join('\n');
}

async function main(): Promise<void> {
  const resultPath = join(ROOT, 'result.json');
  const dashboardPath = join(ROOT, 'dashboard.json');
  const manifestPath = join(ROOT, 'manifest.json');
  const tradesCsvPath = join(ROOT, 'trades.csv');
  const reportPath = join(ROOT, 'report.md');

  const result = JSON.parse(await readFile(resultPath, 'utf8')) as BacktestResult;
  const dashboard = JSON.parse(await readFile(dashboardPath, 'utf8')) as DashboardData;
  const manifest = JSON.parse(await readFile(manifestPath, 'utf8')) as Manifest;
  const trades = attachExitBalances(result.trades, result.accountEvents, result.settings.leverage);
  const dashboardTrades = attachExitBalances(dashboard.trades, result.accountEvents, result.settings.leverage);
  const balanceByTrade = new Map(trades.map((trade) => [trade.id, trade.balanceAfterClose]));

  const originalTradesCsv = await readFile(tradesCsvPath, 'utf8');
  const [header, ...lines] = originalTradesCsv.trimEnd().split(/\r?\n/);
  if (!header || header.includes('balance_after_close_usd')) throw new Error('Trade CSV is missing or already finalized');
  const outputLines = [
    `${header},balance_after_close_usd`,
    ...lines.map((line) => {
      const id = line.split(',', 1)[0];
      if (!id || !balanceByTrade.has(id)) throw new Error(`Trade CSV row has no matching result: ${id ?? ''}`);
      const balance = balanceByTrade.get(id);
      return `${line},${balance === null ? '' : String(balance)}`;
    }),
  ];
  const tradesCsv = `${outputLines.join('\n')}\n`;
  await writeFile(tradesCsvPath, tradesCsv);

  result.trades = trades;
  dashboard.trades = dashboardTrades;
  const comparisonAssumption = 'This is a fresh one-year replay. The 15m candles, Pine source, coin list, and all other account assumptions match prompt-85; leverage alone changed from 300x to 10x.';
  if (!result.assumptions.includes(comparisonAssumption)) result.assumptions.push(comparisonAssumption);
  if (!dashboard.assumptions.includes(comparisonAssumption)) dashboard.assumptions.push(comparisonAssumption);
  manifest.outputSha256.tradesCsv = sha256(tradesCsv);
  result.dataManifest = manifest;

  let report = await readFile(reportPath, 'utf8');
  const start = report.indexOf('## Trade ledger\n');
  const end = report.indexOf('\n## Signals and queued entries', start);
  if (start < 0 || end < 0) throw new Error('Could not locate the trade ledger section in the report');
  report = `${report.slice(0, start)}${renderTradeLedger(trades)}${report.slice(end + 1)}`;
  const assumptionsStart = report.indexOf('## Assumptions and limitations\n');
  const filesStart = report.indexOf('\n## Files\n', assumptionsStart);
  if (assumptionsStart < 0 || filesStart < 0) throw new Error('Could not locate the report assumptions section');
  const assumptionSection = `## Assumptions and limitations\n\n${result.assumptions.map((item) => `- ${item}`).join('\n')}\n`;
  const updatedReport = `${report.slice(0, assumptionsStart)}${assumptionSection}${report.slice(filesStart + 1)}`;

  await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
  await writeFile(resultPath, `${JSON.stringify(result, null, 2)}\n`);
  await writeFile(dashboardPath, `${JSON.stringify(dashboard, null, 2)}\n`);
  await writeFile(reportPath, updatedReport);
  console.log(`Added leverage and exit-balance details for ${trades.length} trades; the close balances reconcile to account events.`);
}

if (import.meta.main) {
  main().catch((error: unknown) => {
    console.error(error instanceof Error ? error.stack ?? error.message : error);
    process.exitCode = 1;
  });
}