// prompt-87 is an offline Spot replay. It writes only frozen research outputs.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gunzipSync, gzipSync } from 'node:zlib';
import { Indicator, PineTS, type ISymbolInfo } from 'pinets';
import { createPineMarketDataProvider } from '../../src/lib/parity/pine-market-data';
import {
  exitTouches,
  grossPnl,
  hasFreeSlot,
  isCrossLiquidated,
  marginFor,
  normalizeBinanceKlineTimestamp,
  notionalFor,
  portfolioMetrics,
  quantityFor,
  resolveCandleExit,
  RULES,
  tradingFee,
  type PositionRisk,
  type Side,
} from './rules';

const COINS = [
  'SOLUSDT', 'ADAUSDT', 'SUIUSDT', 'DOTUSDT', 'SEIUSDT', 'TIAUSDT', 'INJUSDT',
  'LINKUSDT', 'TAOUSDT', 'OPUSDT', 'WLDUSDT', 'DOGEUSDT', 'PEPEUSDT', 'SHIBUSDT',
] as const;
type Coin = typeof COINS[number];
type RawRow = unknown[];
type ExitReason = 'TAKE PROFIT' | 'STOP LOSS' | 'LIQUIDATED' | 'OPEN';
const MINUTE = 60_000;
const TF = 15 * MINUTE;
const DAY = 24 * 60 * MINUTE;
const WINDOW_END = Date.UTC(2026, 11, 6, 11, 45, 0);
const WINDOW_START = WINDOW_END - 30 * DAY;
const ANALYSIS_BARS = 10_000;
const ANALYSIS_START = WINDOW_END - ANALYSIS_BARS * TF;
const HTF_TIMEFRAME_MS = 4 * 60 * MINUTE;
const HTF_WARMUP_BARS = 100 * (HTF_TIMEFRAME_MS / TF);
const HTF_ALIGNMENT_BARS = Math.floor((ANALYSIS_START % HTF_TIMEFRAME_MS) / TF);
const MTF_WARMUP_BARS = HTF_WARMUP_BARS + HTF_ALIGNMENT_BARS;
const DATA_START = ANALYSIS_START - MTF_WARMUP_BARS * TF;
const SPOT_API = 'https://api.binance.com';
const ARCHIVE_ROOT = 'https://data.binance.vision/data/spot/monthly/klines';
const ROOT = dirname(fileURLToPath(import.meta.url));
const V2_DIR = join(ROOT, 'v2');
const DATA_DIR = join(V2_DIR, 'data');
const ARCHIVE_CACHE = '/tmp/prompt87-spot-archives';
const PUBLIC_DIR = join(process.cwd(), 'public/reports/prompt-87-v2');
const REFRESH = process.argv.includes('--refresh');
const PINE_PROVIDER_VERSION = 'timeframe-aware-utc-grid-v1';
const iso = (time: number) => new Date(time).toISOString().replace('.000Z', 'Z');
const round = (value: number, digits = 10) => Number(value.toFixed(digits));
const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);
const csvCell = (value: unknown) => {
  const text = value === null || value === undefined ? '' : String(value);
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
};

interface Candle {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

interface SpotFilter {
  filterType: string;
  tickSize?: string;
}

interface SpotSymbol {
  symbol: string;
  status: string;
  baseAsset: string;
  quoteAsset: string;
  filters: SpotFilter[];
}

interface SpotExchangeInfo {
  serverTime: number;
  symbols: SpotSymbol[];
}

interface CoinData {
  symbol: Coin;
  bars15m: RawRow[];
  bars1m: RawRow[];
  candles1m: Map<number, Candle>;
  tickSize: number;
  baseAsset: string;
}

interface Signal {
  id: string;
  symbol: Coin;
  side: Side;
  signalBarOpen: number;
  entryTime: number;
  entry: number;
  stop: number;
  target: number;
}

interface SignalRecord extends Signal {
  status: 'OPENED' | 'SKIPPED';
  reason: string | null;
  tradeId: string | null;
  executionTime: number | null;
  executionPrice: number | null;
}

interface TradeRecord extends PositionRisk {
  id: string;
  signalId: string;
  requestedSymbol: Coin;
  signalTime: number;
  signalPrice: number;
  entryTime: number;
  entry: number;
  stop: number;
  target: number;
  leverage: number;
  notional: number;
  entryFee: number;
  exitTime: number | null;
  exitPrice: number | null;
  exitReason: ExitReason;
  gross: number | null;
  exitFee: number;
  net: number | null;
  durationMinutes: number | null;
  balanceAfterClose: number | null;
  lastMark: number;
  liquidationMinute: number | null;
}

interface AccountEvent {
  time: number;
  type: 'ENTRY' | 'TAKE PROFIT' | 'STOP LOSS' | 'LIQUIDATION';
  symbol: Coin;
  tradeId: string;
  amount: number;
  balanceAfter: number;
  note: string;
}

interface LiquidationEvent {
  id: string;
  time: number;
  symbols: Coin[];
  tradeIds: string[];
  equityBefore: number;
  maintenanceMargin: number;
  balanceAfter: number;
}

interface ArchiveHash {
  url: string;
  sha256: string;
  bytes: number;
}

const archiveHashes = new Map<string, ArchiveHash>();

function delay(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

function sha256(data: Uint8Array | string): string {
  return createHash('sha256').update(data).digest('hex');
}

async function getResponse(url: string): Promise<Response> {
  let lastMessage = '';
  for (let attempt = 0; attempt < 6; attempt++) {
    let response: Response;
    try {
      response = await fetch(url);
    } catch (error) {
      lastMessage = error instanceof Error ? error.message : String(error);
      await delay(350 * (attempt + 1));
      continue;
    }
    if (response.status === 418 || response.status === 451) {
      throw new Error(`Binance rejected the Spot research request (${response.status}); no alternate data source will be used.`);
    }
    if (response.status === 429) {
      const retryAfter = Number(response.headers.get('retry-after'));
      await delay(Math.max(1000, Number.isFinite(retryAfter) ? retryAfter * 1000 : 1000 * (attempt + 1)));
      lastMessage = 'rate limited';
      continue;
    }
    if (response.ok) return response;
    lastMessage = `HTTP ${response.status}: ${(await response.text()).slice(0, 200)}`;
    if (response.status < 500) throw new Error(`${lastMessage} (${url})`);
    await delay(500 * (attempt + 1));
  }
  throw new Error(`Could not read Binance Spot research data: ${lastMessage} (${url})`);
}

async function getJson<T>(url: string): Promise<T> {
  return await (await getResponse(url)).json() as T;
}

async function readGzip<T>(path: string): Promise<T | null> {
  if (!existsSync(path)) return null;
  return JSON.parse(gunzipSync(await readFile(path)).toString('utf8')) as T;
}

async function writeGzip(path: string, value: unknown): Promise<void> {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, gzipSync(Buffer.from(JSON.stringify(value)), { level: 9 }));
}

function monthStart(time: number): number {
  const date = new Date(time);
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1);
}

function monthsBetween(start: number, endExclusive: number): { year: number; month: number; start: number; end: number }[] {
  const months: { year: number; month: number; start: number; end: number }[] = [];
  for (let cursor = monthStart(start); cursor < endExclusive;) {
    const date = new Date(cursor);
    const next = Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1);
    months.push({ year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, start: cursor, end: next });
    cursor = next;
  }
  return months;
}

function parseCsvRows(csvText: string): RawRow[] {
  const rows: RawRow[] = [];
  for (const line of csvText.split(/\r?\n/)) {
    if (!line || !Number.isFinite(Number(line.split(',', 1)[0]))) continue;
    rows.push(line.split(','));
  }
  return rows;
}

function rowTime(row: RawRow): number {
  const time = Number(row[0]);
  if (!Number.isFinite(time)) throw new Error('Binance returned a candle with an invalid open time');
  return time;
}

function rowToCandle(row: RawRow): Candle {
  const values = [1, 2, 3, 4, 5].map((index) => Number(row[index]));
  const [open, high, low, close, volume] = values;
  if (values.some((value) => !Number.isFinite(value)) || open === undefined || high === undefined || low === undefined || close === undefined || volume === undefined) {
    throw new Error(`Invalid OHLCV row at ${iso(rowTime(row))}`);
  }
  if (!(open > 0) || !(high > 0) || !(low > 0) || !(close > 0) || low > Math.min(open, close) || high < Math.max(open, close)) {
    throw new Error(`Invalid Spot OHLC relationship at ${iso(rowTime(row))}`);
  }
  return { time: rowTime(row), open, high, low, close, volume };
}

async function fetchKlines(symbol: Coin, interval: '1m' | '15m', start: number, endExclusive: number): Promise<RawRow[]> {
  const step = interval === '1m' ? MINUTE : TF;
  const result: RawRow[] = [];
  for (let from = start; from < endExclusive;) {
    const query = new URLSearchParams({
      symbol,
      interval,
      startTime: String(from),
      endTime: String(endExclusive - 1),
      limit: '1000',
    });
    const rows = await getJson<unknown>(`${SPOT_API}/api/v3/klines?${query}`);
    if (!Array.isArray(rows)) throw new Error(`${symbol} Spot ${interval} response was not a candle list`);
    const valid = rows.filter((row): row is RawRow => Array.isArray(row) && rowTime(row) >= from && rowTime(row) < endExclusive);
    result.push(...valid);
    if (!valid.length) break;
    const lastOpen = rowTime(valid[valid.length - 1] ?? []);
    if (lastOpen + step <= from) throw new Error(`${symbol} Spot ${interval} paging stopped progressing at ${iso(from)}`);
    from = lastOpen + step;
    if (rows.length < 1000) break;
    await delay(80);
  }
  return result;
}

async function loadMonthlyArchive(symbol: Coin, interval: '1m' | '15m', year: number, month: number): Promise<RawRow[] | null> {
  const monthText = String(month).padStart(2, '0');
  const filename = `${symbol}-${interval}-${year}-${monthText}.zip`;
  const url = `${ARCHIVE_ROOT}/${symbol}/${interval}/${filename}`;
  const path = join(ARCHIVE_CACHE, filename);
  await mkdir(ARCHIVE_CACHE, { recursive: true });
  let bytes: Buffer;
  if (!REFRESH && existsSync(path)) {
    bytes = await readFile(path);
  } else {
    const response = await getResponse(url).catch((error: unknown) => {
      if (error instanceof Error && error.message.includes('HTTP 404')) return null;
      throw error;
    });
    if (!response) return null;
    bytes = Buffer.from(await response.arrayBuffer());
    await writeFile(path, bytes);
  }
  archiveHashes.set(url, { url, sha256: sha256(bytes), bytes: bytes.byteLength });
  const csvText = execFileSync('unzip', ['-p', path], { maxBuffer: 1024 * 1024 * 1024 }).toString('utf8');
  return parseCsvRows(csvText).map((row) => {
    const normalized = [...row];
    normalized[0] = normalizeBinanceKlineTimestamp(Number(row[0]));
    if (row[6] !== undefined) normalized[6] = normalizeBinanceKlineTimestamp(Number(row[6]));
    return normalized;
  });
}

function validateRows(rows: RawRow[], symbol: Coin, interval: '1m' | '15m', start: number, endExclusive: number): void {
  const step = interval === '1m' ? MINUTE : TF;
  const expected = (endExclusive - start) / step;
  if (!Number.isInteger(expected) || rows.length !== expected) {
    throw new Error(`${symbol}: expected ${expected} Spot ${interval} candles, received ${rows.length}`);
  }
  for (let index = 0; index < expected; index++) {
    const row = rows[index];
    const expectedTime = start + index * step;
    if (!row || rowTime(row) !== expectedTime) {
      throw new Error(`${symbol}: missing or duplicate Spot ${interval} candle at ${iso(expectedTime)}`);
    }
    rowToCandle(row);
  }
}

async function loadIntervalRows(symbol: Coin, interval: '1m' | '15m', start: number, endExclusive: number): Promise<RawRow[]> {
  const cachePath = join(DATA_DIR, `${symbol}.${interval}.json.gz`);
  if (!REFRESH) {
    const cached = await readGzip<RawRow[]>(cachePath);
    if (cached) {
      validateRows(cached, symbol, interval, start, endExclusive);
      return cached;
    }
  }
  const step = interval === '1m' ? MINUTE : TF;
  const currentMonth = monthStart(endExclusive - 1);
  const rows: RawRow[] = [];
  for (const month of monthsBetween(start, endExclusive)) {
    const partStart = Math.max(start, month.start);
    const partEnd = Math.min(endExclusive, month.end);
    if (month.start < currentMonth) {
      const archived = await loadMonthlyArchive(symbol, interval, month.year, month.month);
      if (archived) {
        const monthRows = archived.filter((row) => rowTime(row) >= partStart && rowTime(row) < partEnd);
        rows.push(...monthRows);
        console.log(`${symbol} ${interval} ${month.year}-${String(month.month).padStart(2, '0')}: ${monthRows.length} archive rows`);
      } else {
        const monthRows = await fetchKlines(symbol, interval, partStart, partEnd);
        rows.push(...monthRows);
        console.log(`${symbol} ${interval} ${month.year}-${String(month.month).padStart(2, '0')}: ${monthRows.length} API rows`);
      }
    } else {
      const monthRows = await fetchKlines(symbol, interval, partStart, partEnd);
      rows.push(...monthRows);
      console.log(`${symbol} ${interval} ${month.year}-${String(month.month).padStart(2, '0')}: ${monthRows.length} current API rows`);
    }
  }
  const sorted = rows.filter((row) => rowTime(row) >= start && rowTime(row) < endExclusive)
    .sort((left, right) => rowTime(left) - rowTime(right));
  const unique = sorted.filter((row, index) => index === 0 || rowTime(row) !== rowTime(sorted[index - 1] ?? []));
  validateRows(unique, symbol, interval, start, endExclusive);
  await writeGzip(cachePath, unique);
  console.log(`${symbol}: saved ${unique.length} official Spot ${interval} candles`);
  return unique;
}

async function getExchangeInfo(): Promise<{ info: SpotExchangeInfo; bySymbol: Map<Coin, SpotSymbol> }> {
  const cachePath = join(DATA_DIR, 'spot-exchange-info.json.gz');
  let info = REFRESH ? null : await readGzip<SpotExchangeInfo>(cachePath);
  if (!info) {
    const query = new URLSearchParams({ symbols: JSON.stringify(COINS) });
    info = await getJson<SpotExchangeInfo>(`${SPOT_API}/api/v3/exchangeInfo?${query}`);
    info = { ...info, symbols: info.symbols.filter((item) => (COINS as readonly string[]).includes(item.symbol)) };
    await writeGzip(cachePath, info);
  }
  const bySymbol = new Map<Coin, SpotSymbol>();
  for (const symbol of COINS) {
    const item = info.symbols.find((candidate) => candidate.symbol === symbol);
    if (!item || item.status !== 'TRADING' || item.quoteAsset !== 'USDT') {
      throw new Error(`${symbol}: no active Binance Spot USDT symbol was found`);
    }
    bySymbol.set(symbol, item);
  }
  return { info, bySymbol };
}

async function mapConcurrent<T, R>(items: readonly T[], max: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const result = new Array<R>(items.length);
  let cursor = 0;
  await Promise.all(Array.from({ length: Math.min(max, items.length) }, async () => {
    while (cursor < items.length) {
      const index = cursor++;
      const item = items[index];
      if (item === undefined) continue;
      result[index] = await fn(item);
    }
  }));
  return result;
}

async function captureCachedArchiveHashes(): Promise<void> {
  const currentMonth = monthStart(WINDOW_END - 1);
  for (const symbol of COINS) {
    for (const interval of ['1m', '15m'] as const) {
      const start = interval === '1m' ? WINDOW_START : DATA_START;
      for (const month of monthsBetween(start, WINDOW_END)) {
        if (month.start >= currentMonth) continue;
        const monthText = String(month.month).padStart(2, '0');
        const filename = `${symbol}-${interval}-${month.year}-${monthText}.zip`;
        const path = join(ARCHIVE_CACHE, filename);
        if (!existsSync(path)) continue;
        const bytes = await readFile(path);
        const url = `${ARCHIVE_ROOT}/${symbol}/${interval}/${filename}`;
        archiveHashes.set(url, { url, sha256: sha256(bytes), bytes: bytes.byteLength });
      }
    }
  }
}

async function loadCoinData(symbol: Coin, exchangeSymbol: SpotSymbol): Promise<CoinData> {
  const bars15m = await loadIntervalRows(symbol, '15m', DATA_START, WINDOW_END);
  const bars1m = await loadIntervalRows(symbol, '1m', WINDOW_START, WINDOW_END);
  const priceFilter = exchangeSymbol.filters.find((filter) => filter.filterType === 'PRICE_FILTER');
  const tickSize = Number(priceFilter?.tickSize);
  if (!(tickSize > 0)) throw new Error(`${symbol}: Binance Spot did not provide a valid price tick size`);
  const candles1m = new Map(bars1m.map((row) => {
    const candle = rowToCandle(row);
    return [candle.time, candle] as const;
  }));
  return { symbol, bars15m, bars1m, candles1m, tickSize, baseAsset: exchangeSymbol.baseAsset };
}

function buildResearchSource(original: string): string {
  const timeframeGuard = /var bool tfCheck = false\s*if not tfCheck[\s\S]*?tfCheck := true\s*/;
  if (!timeframeGuard.test(original)) throw new Error('Pine timeframe validation block was not found for the documented nested-security compatibility shim');
  const inputDefault = 'maxBarsToAnalyze = input.int(3000, "Max Bars To Analyze", minval = 300, maxval = 20000';
  if (!original.includes(inputDefault)) throw new Error('The original Pine Max Bars To Analyze setting was not found unchanged');
  const runtimeSource = original.replace(timeframeGuard, '');
  return `${runtimeSource}\nplot(buyAlertTick ? 1 : sellAlertTick ? -1 : na, title="P87 Side")\nplot(buyAlertTick or sellAlertTick ? lastCRT.entryPrice : na, title="P87 Entry")\nplot(buyAlertTick or sellAlertTick ? lastCRT.slTarget : na, title="P87 Stop")\nplot(buyAlertTick or sellAlertTick ? lastCRT.tpTarget : na, title="P87 Target")\n`;
}

function plotSeries(context: unknown, title: string): { data?: { value: unknown }[] } {
  const plots = (context as { plots?: Record<string, { title?: string; data?: { value: unknown }[] }> }).plots;
  const series = Object.values(plots ?? {}).find((plot) => plot.title === title);
  if (!series) throw new Error(`PineTS did not return research output series '${title}'`);
  return series;
}

async function pineSignals(
  data: CoinData,
  source: string,
): Promise<{ signals: Signal[]; warningCount: number; warnings: string[] }> {
  const candles = data.bars15m.map(rowToCandle);
  const bars = candles.map((candle) => ({
    open: candle.open,
    high: candle.high,
    low: candle.low,
    close: candle.close,
    volume: candle.volume,
    openTime: candle.time,
    closeTime: candle.time + TF,
    quoteAssetVolume: 0,
    numberOfTrades: 0,
    takerBuyBaseAssetVolume: 0,
    takerBuyQuoteAssetVolume: 0,
  }));
  const symbolInfo = {
    ticker: data.symbol,
    tickerid: `BINANCE:${data.symbol}`,
    mintick: data.tickSize,
    pricescale: Math.round(1 / data.tickSize),
    type: 'crypto',
    timezone: 'Etc/UTC',
    session: '24x7',
    currency: 'USDT',
    basecurrency: data.baseAsset,
  } as unknown as ISymbolInfo;
  const provider = createPineMarketDataProvider({ symbolInfo, chartTimeframe: '15', chartBars: bars });
  const runtime = new PineTS(provider, data.symbol, '15', bars.length, bars[0]?.openTime, bars.at(-1)?.closeTime);
  runtime.setAlertMode('all');
  const context = await runtime.run(new Indicator(source, { 'Max Bars To Analyze': ANALYSIS_BARS }));
  const sideSeries = plotSeries(context, 'P87 Side').data ?? [];
  const entrySeries = plotSeries(context, 'P87 Entry').data ?? [];
  const stopSeries = plotSeries(context, 'P87 Stop').data ?? [];
  const targetSeries = plotSeries(context, 'P87 Target').data ?? [];
  const signals: Signal[] = [];
  for (let index = 0; index < sideSeries.length; index++) {
    const sideValue = Number(sideSeries[index]?.value);
    if (!Number.isFinite(sideValue) || sideValue === 0) continue;
    const bar = candles[index];
    if (!bar) throw new Error(`${data.symbol}: Pine output points to missing bar ${index}`);
    const entry = Number(entrySeries[index]?.value);
    const stop = Number(stopSeries[index]?.value);
    const target = Number(targetSeries[index]?.value);
    const side: Side = sideValue > 0 ? 'LONG' : 'SHORT';
    if (!(entry > 0) || !(stop > 0) || !(target > 0)) throw new Error(`${data.symbol}: incomplete Pine entry/SL/TP at ${iso(bar.time)}`);
    if (Math.abs(entry - bar.close) > data.tickSize * 0.51) {
      throw new Error(`${data.symbol}: Pine entry ${entry} does not match the confirmed 15m close ${bar.close} at ${iso(bar.time)}`);
    }
    const entryTime = bar.time + TF;
    if (entryTime >= WINDOW_START && entryTime < WINDOW_END) {
      signals.push({
        id: `${data.symbol}-${entryTime}-${side}-${signals.length + 1}`,
        symbol: data.symbol,
        side,
        signalBarOpen: bar.time,
        entryTime,
        entry,
        stop,
        target,
      });
    }
  }
  const warnings = (context as { warnings?: { bar: number; message: string }[] }).warnings ?? [];
  return {
    signals,
    warningCount: warnings.length,
    warnings: warnings.slice(0, 20).map((warning) => `${data.symbol} bar ${warning.bar}: ${warning.message}`),
  };
}

function groupByTime<T>(rows: readonly T[], getTime: (row: T) => number): Map<number, T[]> {
  const grouped = new Map<number, T[]>();
  for (const row of rows) grouped.set(getTime(row), [...(grouped.get(getTime(row)) ?? []), row]);
  return grouped;
}

function csv(headers: string[], rows: unknown[][]): string {
  return [headers.map(csvCell).join(','), ...rows.map((row) => row.map(csvCell).join(','))].join('\n') + '\n';
}

function fmtPrice(value: number | null): number | null {
  return value === null ? null : round(value, 12);
}

function percent(numerator: number, denominator: number): number | null {
  return denominator > 0 ? round((numerator / denominator) * 100, 4) : null;
}

function maxConsecutive(trades: TradeRecord[], isWin: (trade: TradeRecord) => boolean): number {
  let current = 0;
  let maximum = 0;
  for (const trade of [...trades].filter((item) => item.net !== null).sort((a, b) => (a.exitTime ?? 0) - (b.exitTime ?? 0))) {
    if (isWin(trade)) {
      current++;
      maximum = Math.max(maximum, current);
    } else current = 0;
  }
  return maximum;
}

function buildReport(result: {
  summary: Record<string, unknown>;
  settings: Record<string, unknown>;
  coins: Record<string, unknown>[];
  trades: Record<string, unknown>[];
  signals: Record<string, unknown>[];
  liquidations: Record<string, unknown>[];
  assumptions: string[];
  pineWarningSamples: string[];
}): string {
  const s = result.summary;
  const table = (headers: string[], rows: string[][]) => [
    `| ${headers.join(' | ')} |`,
    `| ${headers.map(() => '---').join(' | ')} |`,
    ...rows.map((row) => `| ${row.map((cell) => cell.replaceAll('|', '\\|')).join(' | ')} |`),
  ].join('\n');
  const coinRows = result.coins.map((coin) => [
    String(coin['requestedSymbol']), String(coin['signals']), String(coin['totalTrades']), String(coin['wins']),
    String(coin['losses']), String(coin['stopLossHits']), String(coin['takeProfitHits']), String(coin['liquidatedPositions']),
    coin['winRatePct'] === null ? '—' : `${coin['winRatePct']}%`, `$${Number(coin['netPnl']).toFixed(5)}`,
  ]);
  const tradeRows = result.trades.map((trade) => [
    String(trade['id']), String(trade['requestedSymbol']), String(trade['side']), iso(Number(trade['entryTime'])),
    String(trade['entry']), String(trade['stop']), String(trade['target']), trade['exitTime'] === null ? '—' : iso(Number(trade['exitTime'])),
    trade['exitPrice'] === null ? '—' : String(trade['exitPrice']), String(trade['exitReason']),
    `$${Number(trade['margin']).toFixed(6)}`, `${trade['leverage']}x`, String(trade['quantity']),
    trade['gross'] === null ? '—' : `$${Number(trade['gross']).toFixed(6)}`,
    `$${Number(trade['entryFee']).toFixed(6)}`, `$${Number(trade['exitFee']).toFixed(6)}`,
    trade['net'] === null ? 'OPEN' : `$${Number(trade['net']).toFixed(6)}`,
    trade['balanceAfterClose'] === null ? 'OPEN' : `$${Number(trade['balanceAfterClose']).toFixed(6)}`,
  ]);
  const signalRows = result.signals.map((signal) => [
    String(signal['requestedSymbol']), String(signal['side']), iso(Number(signal['entryTime'])), String(signal['entry']),
    String(signal['stop']), String(signal['target']), String(signal['status']), String(signal['reason'] ?? '—'),
  ]);
  const liquidationRows = result.liquidations.map((event) => [
    String(event['time']), String(event['symbols']), `$${Number(event['equityBefore']).toFixed(6)}`,
    `$${Number(event['maintenanceMargin']).toFixed(6)}`, `$${Number(event['balanceAfter']).toFixed(6)}`,
  ]);
  const warnings = result.pineWarningSamples.length ? result.pineWarningSamples.map((warning) => `- ${warning}`).join('\n') : 'No PineTS runtime warnings were returned.';
  const assumptions = result.assumptions.map((item) => `- ${item}`).join('\n');
  return `# CRT + HTF Zones Updated — 1-Month Binance Spot Backtest (10x, MTF-corrected v2)

**Period:** ${s['periodStart']} to ${s['periodEnd']} UTC (30 complete days)  
**Chart:** Binance Spot 15-minute candles; 10,000-bar analysis input  
**Signal context:** Separate UTC-aligned 1-hour and 4-hour candles are used for the indicator's higher-timeframe requests; 1,615 earlier 15-minute candles warm the zone state but are outside the 10,000-bar entry window.  
**Status:** Offline historical research only. No live trades, Simulator records, worker, Telegram, or order execution were changed.

## Account results

| Metric | Result |
| --- | ---: |
| Starting main balance | $${Number(s['startBalance']).toFixed(4)} |
| Final main balance (cash) | $${Number(s['finalBalance']).toFixed(8)} |
| Final equity (includes open P&L) | $${Number(s['finalEquity']).toFixed(8)} |
| Total confirmed signals | ${s['totalSignals']} |
| Executed trades | ${s['totalTrades']} |
| LONG / SHORT trades | ${s['longTrades']} / ${s['shortTrades']} |
| Winning / losing / breakeven closes | ${s['wins']} / ${s['losses']} / ${s['breakevenTrades']} |
| Stop-loss / take-profit exits | ${s['stopLossHits']} / ${s['takeProfitHits']} |
| Liquidated positions / events | ${s['liquidatedPositions']} / ${s['liquidationEvents']} |
| Signals skipped (full slots or non-positive balance) | ${s['skippedSignals']} |
| Win rate | ${s['winRatePct'] === null ? '—' : `${s['winRatePct']}%`} |
| Gross profit / gross loss | $${Number(s['grossProfit']).toFixed(8)} / $${Number(s['grossLoss']).toFixed(8)} |
| Total trading fees | $${Number(s['totalTradingFees']).toFixed(8)} |
| Net P&L at cutoff | $${Number(s['totalNetPnl']).toFixed(8)} |
| Maximum drawdown (1m closes) | ${s['maxDrawdownPct']}% |
| Open positions at cutoff | ${s['openTrades']} |

## Coin-by-coin results

${table(['Coin', 'Signals', 'Trades', 'Wins', 'Losses', 'Stops', 'Targets', 'Liquidated', 'Win rate', 'Net P&L'], coinRows)}

## Complete trade history

${table(['ID', 'Coin', 'Side', 'Entry UTC', 'Entry', 'SL', 'TP', 'Exit UTC', 'Exit', 'Reason', 'Margin', 'Leverage', 'Quantity', 'Gross P&L', 'Entry fee', 'Exit fee', 'Net P&L', 'Balance after close'], tradeRows)}

## Confirmed signals

${table(['Coin', 'Side', 'Confirmed UTC', 'Pine entry', 'Pine SL', 'Pine TP', 'Status', 'Reason'], signalRows)}

## Shared-margin liquidations

${liquidationRows.length ? table(['Time UTC', 'Positions', 'Equity before', 'Maintenance', 'Balance after'], liquidationRows) : 'No shared-margin liquidation events were recorded.'}

## Settings and assumptions

${assumptions}

### Interpreter notes

The original Pine upload is preserved byte-for-byte. The research copy adds output plots to read Pine-generated entry, stop, and target values, and removes only the chart-timeframe guard that PineTS re-evaluates inside nested security calls. The Pine input is overridden externally to 10,000 bars; all other indicator inputs retain their original defaults. Local PineTS output is not independent TradingView certification.

${warnings}

### Data files

- \`trades.csv\`: executed positions, original Pine levels, size, costs, exits, and balance after close.
- \`signals.csv\`: each confirmed signal, including any skipped because slots were full.
- \`coin-summary.csv\`: per-coin results for every symbol named in Plan-10.
- \`account-events.csv\`: entries, exits, and shared liquidations.
- \`manifest.json\`: study window, source hash, candle hashes, archive references, and output hashes.
`;
}

async function main(): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  const originalSource = await readFile(join(ROOT, 'evidence/source.original.pine'), 'utf8');
  const plan = await readFile(join(ROOT, 'evidence/plan.original.txt'), 'utf8');
  if (!originalSource.includes('useDominance = input.bool(true') || !originalSource.includes('oppStrongerAny')) {
    throw new Error('The preserved Pine source is not the uploaded dominance-filter version');
  }
  if (!plan.includes('Margin Per Slot: 15% of current Main Balance') || !plan.includes('Max Bars to Analyze')) {
    throw new Error('The preserved Plan-10 does not match the requested account and history settings');
  }
  if (!originalSource.includes('maxHTFBars = 100')) {
    throw new Error('The preserved Pine source no longer has the 100-HTF-bar zone history limit used for warmup sizing');
  }
  const sourceHash = sha256(originalSource);
  const planHash = sha256(plan);
  const researchSource = buildResearchSource(originalSource);
  const { info, bySymbol } = await getExchangeInfo();
  const onlyPineIndex = process.argv.indexOf('--only-pine');
  const onlyPineSymbol = onlyPineIndex >= 0 ? process.argv[onlyPineIndex + 1] : undefined;
  if (onlyPineIndex >= 0 && !COINS.includes(onlyPineSymbol as Coin)) {
    throw new Error(`Unknown --only-pine symbol: ${onlyPineSymbol ?? '(missing)'}`);
  }
  const selectedCoins = onlyPineSymbol ? [onlyPineSymbol as Coin] : [...COINS];
  const dataBySymbol = new Map<Coin, CoinData>();
  const loaded = await mapConcurrent(selectedCoins, 2, async (symbol) => {
    const exchangeSymbol = bySymbol.get(symbol);
    if (!exchangeSymbol) throw new Error(`${symbol}: missing Spot exchange metadata`);
    return await loadCoinData(symbol, exchangeSymbol);
  });
  for (const item of loaded) dataBySymbol.set(item.symbol, item);

  const allSignals: Signal[] = [];
  let pineWarnings = 0;
  const pineWarningSamples: string[] = [];
  const candleDataSha256BySymbol: Record<string, { bars15m: string; bars1m: string }> = {};
  for (const symbol of selectedCoins) {
    const data = dataBySymbol.get(symbol);
    if (!data) throw new Error(`${symbol}: missing frozen Spot data`);
    const candleHashes = {
      bars15m: sha256(JSON.stringify(data.bars15m)),
      bars1m: sha256(JSON.stringify(data.bars1m)),
    };
    candleDataSha256BySymbol[symbol] = candleHashes;
    const cachePath = join(DATA_DIR, `${symbol}.pine-signals.json`);
    let cached: { sourceHash?: string; candleHash?: string; providerVersion?: string; signals?: Signal[]; warningCount?: number; warnings?: string[] } | null = null;
    if (!REFRESH && existsSync(cachePath)) {
      try {
        cached = JSON.parse(await readFile(cachePath, 'utf8')) as typeof cached;
      } catch {
        cached = null;
      }
    }
    const output = cached?.sourceHash === sourceHash && cached.candleHash === candleHashes.bars15m
      && cached.providerVersion === PINE_PROVIDER_VERSION
      && Array.isArray(cached.signals) && typeof cached.warningCount === 'number' && Array.isArray(cached.warnings)
      ? { signals: cached.signals, warningCount: cached.warningCount, warnings: cached.warnings }
      : await pineSignals(data, researchSource);
    if (output !== cached) {
      await writeFile(cachePath, JSON.stringify({ sourceHash, candleHash: candleHashes.bars15m, providerVersion: PINE_PROVIDER_VERSION, ...output }));
    }
    allSignals.push(...output.signals);
    pineWarnings += output.warningCount;
    pineWarningSamples.push(...output.warnings);
    console.log(`${symbol}: ${output.signals.length} confirmed Pine entries; ${output.warningCount} interpreter warnings`);
  }
  if (onlyPineSymbol) return;

  const coinOrder = new Map(COINS.map((symbol, index) => [symbol, index] as const));
  allSignals.sort((left, right) => left.entryTime - right.entryTime
    || (coinOrder.get(left.symbol) ?? 0) - (coinOrder.get(right.symbol) ?? 0));
  const signalsAt = groupByTime(allSignals, (signal) => signal.entryTime);
  const signalRecords = new Map<string, SignalRecord>();
  const trades: TradeRecord[] = [];
  const openPositions: TradeRecord[] = [];
  const accountEvents: AccountEvent[] = [];
  const liquidations: LiquidationEvent[] = [];
  const latestMarks = new Map<string, number>();
  let walletBalance = RULES.startingBalance;
  let equityPeak = RULES.startingBalance;
  let maxDrawdown = 0;
  let tradeSequence = 0;

  const closePosition = (position: TradeRecord, time: number, price: number, reason: Exclude<ExitReason, 'OPEN'>): void => {
    const gross = grossPnl(position.side, position.entry, price, position.quantity);
    const exitFee = tradingFee(Math.abs(position.quantity * price));
    walletBalance += gross - exitFee;
    position.exitTime = time;
    position.exitPrice = price;
    position.exitReason = reason;
    position.gross = gross;
    position.exitFee = exitFee;
    position.net = gross - position.entryFee - exitFee;
    position.durationMinutes = (time - position.entryTime) / MINUTE;
    position.balanceAfterClose = walletBalance;
    position.lastMark = price;
    position.liquidationMinute = reason === 'LIQUIDATED' ? time - MINUTE : null;
    const openIndex = openPositions.findIndex((item) => item.id === position.id);
    if (openIndex >= 0) openPositions.splice(openIndex, 1);
    const eventType = reason === 'LIQUIDATED' ? 'LIQUIDATION' : reason;
    accountEvents.push({
      time,
      type: eventType,
      symbol: position.requestedSymbol,
      tradeId: position.id,
      amount: gross - exitFee,
      balanceAfter: walletBalance,
      note: reason === 'LIQUIDATED' ? `shared cross equity at 1m close was at/below synthetic maintenance; exit ${price}` : `exit ${price}`,
    });
  };

  const processSignal = (signal: Signal, time: number): void => {
    let reason: string | null = null;
    if (!hasFreeSlot(openPositions.length)) reason = 'Both shared trade slots were occupied at the confirmed signal close; the signal was not delayed.';
    else if (!(walletBalance > 0)) reason = 'Main balance was non-positive.';
    if (reason) {
      signalRecords.set(signal.id, { ...signal, status: 'SKIPPED', reason, tradeId: null, executionTime: null, executionPrice: null });
      return;
    }
    const data = dataBySymbol.get(signal.symbol);
    const entryCandle = data?.candles1m.get(time);
    if (!data || !entryCandle) throw new Error(`${signal.symbol}: missing first Spot 1m candle after confirmed signal ${iso(time)}`);
    const signalBarIndex = (time - TF - DATA_START) / TF;
    const signalBar = data.bars15m[signalBarIndex];
    const signalBarClose = Number(signalBar?.[4]);
    if (!Number.isInteger(signalBarIndex) || !Number.isFinite(signalBarClose)
      || Math.abs(signal.entry - signalBarClose) > data.tickSize * 0.51) {
      throw new Error(`${signal.symbol}: entry price changed after signal extraction at ${iso(time)}`);
    }
    const margin = marginFor(walletBalance);
    const notional = notionalFor(margin);
    const quantity = quantityFor(margin, signal.entry);
    const entryFee = tradingFee(notional);
    const currentPrices = new Map(latestMarks);
    for (const active of openPositions) {
      const activeData = dataBySymbol.get(active.requestedSymbol);
      const activeCandle = activeData?.candles1m.get(time);
      if (!activeData || !activeCandle) throw new Error(`${active.requestedSymbol}: missing shared collateral price at ${iso(time)}`);
      currentPrices.set(active.requestedSymbol, activeCandle.open);
    }
    const metrics = portfolioMetrics(walletBalance, openPositions, currentPrices);
    if (metrics.sharedAvailableCollateral < margin + entryFee) {
      const reasonText = 'Insufficient shared cross collateral for the dynamic 15% allocation.';
      signalRecords.set(signal.id, { ...signal, status: 'SKIPPED', reason: reasonText, tradeId: null, executionTime: null, executionPrice: null });
      return;
    }
    const id = `P87V2-${String(++tradeSequence).padStart(5, '0')}`;
    const position: TradeRecord = {
      id,
      signalId: signal.id,
      requestedSymbol: signal.symbol,
      symbol: signal.symbol,
      side: signal.side,
      signalTime: time,
      signalPrice: signal.entry,
      entryTime: time,
      entry: signal.entry,
      stop: signal.stop,
      target: signal.target,
      margin,
      notional,
      leverage: RULES.leverage,
      quantity,
      entryFee,
      exitTime: null,
      exitPrice: null,
      exitReason: 'OPEN',
      gross: null,
      exitFee: 0,
      net: null,
      durationMinutes: null,
      balanceAfterClose: null,
      lastMark: signal.entry,
      liquidationMinute: null,
    };
    walletBalance -= entryFee;
    openPositions.push(position);
    trades.push(position);
    latestMarks.set(signal.symbol, entryCandle.open);
    signalRecords.set(signal.id, { ...signal, status: 'OPENED', reason: null, tradeId: id, executionTime: time, executionPrice: signal.entry });
    accountEvents.push({ time, type: 'ENTRY', symbol: signal.symbol, tradeId: id, amount: -entryFee, balanceAfter: walletBalance, note: `${margin.toFixed(8)} margin; ${notional.toFixed(8)} notional; Pine close entry ${signal.entry}` });
  };

  for (let time = WINDOW_START; time < WINDOW_END; time += MINUTE) {
    if (time % TF === 0) {
      for (const signal of signalsAt.get(time) ?? []) processSignal(signal, time);
    }
    const activeAtMinuteStart = [...openPositions];
    for (const position of activeAtMinuteStart) {
      const data = dataBySymbol.get(position.requestedSymbol);
      const candle = data?.candles1m.get(time);
      if (!data || !candle) throw new Error(`${position.requestedSymbol}: missing Spot 1m candle at ${iso(time)}`);
      latestMarks.set(position.requestedSymbol, candle.close);
      position.lastMark = candle.close;
      const touch = exitTouches(position.side, candle.high, candle.low, position.stop, position.target);
      const reason = resolveCandleExit(touch);
      if (reason) closePosition(position, time + MINUTE, reason === 'STOP LOSS' ? position.stop : position.target, reason);
    }

    if (openPositions.length > 0) {
      const prices = new Map<string, number>();
      for (const position of openPositions) {
        const price = latestMarks.get(position.requestedSymbol);
        if (price === undefined || !(price > 0)) throw new Error(`${position.requestedSymbol}: missing 1m close mark at ${iso(time)}`);
        prices.set(position.requestedSymbol, price);
      }
      const metrics = portfolioMetrics(walletBalance, openPositions, prices);
      if (isCrossLiquidated(metrics)) {
        const positionsBeingClosed = [...openPositions];
        const eventId = `P87-L${String(liquidations.length + 1).padStart(4, '0')}`;
        const eventTime = time + MINUTE;
        const event: LiquidationEvent = {
          id: eventId,
          time: eventTime,
          symbols: positionsBeingClosed.map((position) => position.requestedSymbol),
          tradeIds: positionsBeingClosed.map((position) => position.id),
          equityBefore: metrics.equity,
          maintenanceMargin: metrics.maintenanceMargin,
          balanceAfter: walletBalance,
        };
        for (const position of positionsBeingClosed) {
          const mark = prices.get(position.requestedSymbol);
          if (mark === undefined) throw new Error(`${position.requestedSymbol}: liquidation price was missing`);
          closePosition(position, eventTime, mark, 'LIQUIDATED');
        }
        event.balanceAfter = walletBalance;
        liquidations.push(event);
      }
    }
    const pricesAfter = new Map(openPositions.map((position) => [position.requestedSymbol, latestMarks.get(position.requestedSymbol) ?? position.lastMark]));
    const equity = portfolioMetrics(walletBalance, openPositions, pricesAfter).equity;
    equityPeak = Math.max(equityPeak, equity);
    if (equityPeak > 0) maxDrawdown = Math.max(maxDrawdown, (equityPeak - equity) / equityPeak);
  }

  for (const trade of trades.filter((item) => item.exitReason === 'LIQUIDATED')) {
    const liquidationMinute = trade.liquidationMinute;
    const data = dataBySymbol.get(trade.requestedSymbol);
    if (liquidationMinute === null || !data) throw new Error(`${trade.id}: liquidation audit lacked a minute candle`);
    for (let time = trade.entryTime; time <= liquidationMinute; time += MINUTE) {
      const candle = data.candles1m.get(time);
      if (!candle) throw new Error(`${trade.id}: missing historical candle during liquidation audit at ${iso(time)}`);
      const touch = exitTouches(trade.side, candle.high, candle.low, trade.stop, trade.target);
      if (touch === 'TARGET') throw new Error(`Refusing false liquidation: ${trade.id} had an earlier target touch at ${iso(time)}`);
    }
  }

  const ledgerBalance = RULES.startingBalance + sum(accountEvents.map((event) => event.amount));
  if (Math.abs(ledgerBalance - walletBalance) > 1e-8) {
    throw new Error(`Account event ledger does not reconcile to cash: events=${ledgerBalance}, wallet=${walletBalance}`);
  }
  for (const trade of trades.filter((item) => item.exitReason !== 'OPEN')) {
    const closeEvent = accountEvents.find((event) => event.tradeId === trade.id && event.type !== 'ENTRY');
    if (!closeEvent || trade.balanceAfterClose === null || Math.abs(closeEvent.balanceAfter - trade.balanceAfterClose) > 1e-8) {
      throw new Error(`${trade.id}: displayed post-close balance does not match its account event`);
    }
  }

  const finalPrices = new Map(openPositions.map((position) => [position.requestedSymbol, latestMarks.get(position.requestedSymbol) ?? position.lastMark]));
  const endingMetrics = portfolioMetrics(walletBalance, openPositions, finalPrices);
  const closedTrades = trades.filter((trade) => trade.exitReason !== 'OPEN');
  const wins = closedTrades.filter((trade) => Number(trade.net) > 0);
  const losses = closedTrades.filter((trade) => Number(trade.net) < 0);
  const breakeven = closedTrades.filter((trade) => Number(trade.net) === 0);
  const totalGrossProfit = sum(closedTrades.map((trade) => Math.max(0, trade.gross ?? 0)));
  const totalGrossLoss = sum(closedTrades.map((trade) => Math.max(0, -(trade.gross ?? 0))));
  const entryFees = sum(trades.map((trade) => trade.entryFee));
  const exitFees = sum(closedTrades.map((trade) => trade.exitFee));
  const openPnlByCoin = new Map<Coin, number>();
  for (const position of openPositions) {
    openPnlByCoin.set(position.requestedSymbol,
      (openPnlByCoin.get(position.requestedSymbol) ?? 0)
        + grossPnl(position.side, position.entry, position.lastMark, position.quantity) - position.entryFee);
  }
  const coinSummary = COINS.map((symbol) => {
    const coinTrades = trades.filter((trade) => trade.requestedSymbol === symbol);
    const coinClosed = coinTrades.filter((trade) => trade.exitReason !== 'OPEN');
    const coinWins = coinClosed.filter((trade) => Number(trade.net) > 0).length;
    return {
      requestedSymbol: symbol,
      marketSymbol: symbol,
      displayDivisor: 1,
      signals: allSignals.filter((signal) => signal.symbol === symbol).length,
      skippedSignals: [...signalRecords.values()].filter((signal) => signal.symbol === symbol && signal.status === 'SKIPPED').length,
      queuedSignals: 0,
      totalTrades: coinTrades.length,
      openTrades: coinTrades.filter((trade) => trade.exitReason === 'OPEN').length,
      wins: coinWins,
      losses: coinClosed.filter((trade) => Number(trade.net) < 0).length,
      stopLossHits: coinClosed.filter((trade) => trade.exitReason === 'STOP LOSS').length,
      takeProfitHits: coinClosed.filter((trade) => trade.exitReason === 'TAKE PROFIT').length,
      liquidatedPositions: coinClosed.filter((trade) => trade.exitReason === 'LIQUIDATED').length,
      winRatePct: percent(coinWins, coinClosed.length),
      netPnl: round(sum(coinClosed.map((trade) => trade.net ?? 0)) + (openPnlByCoin.get(symbol) ?? 0), 8),
      tradingFees: round(sum(coinTrades.map((trade) => trade.entryFee + trade.exitFee)), 8),
      fundingNet: 0,
    };
  });
  const tradeDurations = closedTrades.map((trade) => trade.durationMinutes ?? 0);
  const sortedClosed = [...closedTrades].sort((a, b) => (a.exitTime ?? 0) - (b.exitTime ?? 0));
  const summary = {
    periodStart: iso(WINDOW_START),
    periodEnd: iso(WINDOW_END),
    periodDays: 30,
    timeframe: '15m',
    requestedCoinCount: 15,
    listedCoinCount: COINS.length,
    coinCountDiscrepancy: 'Plan-10 claims 15 coins but lists 14 symbols; all 14 named symbols were processed and no 15th was invented.',
    startBalance: RULES.startingBalance,
    finalBalance: round(walletBalance, 8),
    finalEquity: round(endingMetrics.equity, 8),
    totalTrades: trades.length,
    totalSignals: allSignals.length,
    openedSignals: trades.length,
    skippedSignals: [...signalRecords.values()].filter((signal) => signal.status === 'SKIPPED').length,
    pendingSignals: 0,
    wins: wins.length,
    losses: losses.length,
    breakevenTrades: breakeven.length,
    stopLossHits: closedTrades.filter((trade) => trade.exitReason === 'STOP LOSS').length,
    takeProfitHits: closedTrades.filter((trade) => trade.exitReason === 'TAKE PROFIT').length,
    liquidatedPositions: closedTrades.filter((trade) => trade.exitReason === 'LIQUIDATED').length,
    liquidationEvents: liquidations.length,
    openTrades: openPositions.length,
    longTrades: trades.filter((trade) => trade.side === 'LONG').length,
    shortTrades: trades.filter((trade) => trade.side === 'SHORT').length,
    winRatePct: percent(wins.length, closedTrades.length),
    grossProfit: round(totalGrossProfit, 8),
    grossLoss: round(totalGrossLoss, 8),
    totalGrossPnl: round(totalGrossProfit - totalGrossLoss, 8),
    entryFees: round(entryFees, 8),
    exitFees: round(exitFees, 8),
    totalTradingFees: round(entryFees + exitFees, 8),
    fundingNet: 0,
    totalNetPnl: round(endingMetrics.equity - RULES.startingBalance, 8),
    maxDrawdownPct: round(maxDrawdown * 100, 6),
    maxConsecutiveWins: maxConsecutive(sortedClosed, (trade) => Number(trade.net) > 0),
    maxConsecutiveLosses: maxConsecutive(sortedClosed, (trade) => Number(trade.net) < 0),
    averageNetPerClosedTrade: closedTrades.length ? round(sum(closedTrades.map((trade) => trade.net ?? 0)) / closedTrades.length, 8) : 0,
    averageDurationMinutes: tradeDurations.length ? round(sum(tradeDurations) / tradeDurations.length, 4) : null,
    endingUnrealizedPnl: round(endingMetrics.unrealizedPnl, 8),
    endingMaintenanceMargin: round(endingMetrics.maintenanceMargin, 8),
    pineWarnings,
  };
  const serializedTrades = trades.map((trade) => ({
    ...trade,
    marketSymbol: trade.requestedSymbol,
    signalTime: trade.signalTime,
    signalPrice: fmtPrice(trade.signalPrice),
    entry: fmtPrice(trade.entry),
    stop: fmtPrice(trade.stop),
    target: fmtPrice(trade.target),
    exitPrice: fmtPrice(trade.exitPrice),
    quantity: round(trade.quantity, 12),
    margin: round(trade.margin, 10),
    notional: round(trade.notional, 10),
    entryFee: round(trade.entryFee, 10),
    exitFee: round(trade.exitFee, 10),
    gross: trade.gross === null ? null : round(trade.gross, 10),
    net: trade.net === null ? null : round(trade.net, 10),
    lastMark: fmtPrice(trade.lastMark),
  }));
  const serializedSignals = [...signalRecords.values()].sort((a, b) => a.entryTime - b.entryTime
    || (coinOrder.get(a.symbol) ?? 0) - (coinOrder.get(b.symbol) ?? 0)).map((signal) => ({
    ...signal,
    requestedSymbol: signal.symbol,
    marketSymbol: signal.symbol,
    executionPrice: fmtPrice(signal.executionPrice),
    entry: fmtPrice(signal.entry),
    stop: fmtPrice(signal.stop),
    target: fmtPrice(signal.target),
  }));
  const assumptions = [
    'Plan-10 claims 15 coins but names only 14. Exactly SOLUSDT, ADAUSDT, SUIUSDT, DOTUSDT, SEIUSDT, TIAUSDT, INJUSDT, LINKUSDT, TAOUSDT, OPUSDT, WLDUSDT, DOGEUSDT, PEPEUSDT, and SHIBUSDT were tested.',
    `The period is frozen to 2026-11-06 11:45 through 2026-12-06 11:45 UTC, exactly 30 days ending at the latest fully closed 15m boundary when the request arrived at 11:50 UTC. The Pine input is externally set to 10,000 bars. An additional ${MTF_WARMUP_BARS} earlier 15m candles provide complete 1h/4h context and are outside the 10,000-bar entry window.`,
    'PineTS receives the actual 15m chart series and separate UTC-aligned 1h/4h OHLC candles for request.security. Incomplete higher-timeframe candles are omitted, and no 15m series is reused as 1h or 4h data.',
    'The earlier v1 replay incorrectly returned 15m candles for every requested timeframe. Its frozen files remain preserved for audit; this v2 run uses the corrected timeframe-aware data provider.',
    'Signals are evaluated at confirmed 15m closes. Entry price, stop, and target are read directly from the uploaded Pine source and entry is required to equal that bar close. If both slots are occupied at signal time, the signal is skipped rather than delayed or backdated; the plan forbids shifted fills but does not define a delayed fill price.',
    'Binance Spot does not provide 10x cross-margin trading. The report therefore uses a synthetic paper account with 10x leverage, 15% of the current cash balance allocated per new position, two shared slots, and all account equity available as shared collateral.',
    `Trading fees are modeled at ${(RULES.takerFeeRate * 100).toFixed(2)}% taker per side. Synthetic maintenance is ${(RULES.syntheticMaintenanceRate * 100).toFixed(2)}% of marked notional. These values are assumptions because Plan-10 does not set fee or maintenance rates. No funding applies to Spot; slippage, liquidation penalty, and exchange-specific bankruptcy rules are not modeled.`,
    'The original Pine stop and target are evaluated from Binance Spot 1m OHLC. If a single 1m candle touches both, stop loss wins conservatively; lower than 1m event order is not inferred. A 15m touch without a corresponding 1m touch cannot occur in a validated data set; all 1m inputs are checked for gaps.',
    'Cross liquidation is tested against shared wallet equity at each 1m candle close after that minute’s Pine stop/target exits. A trade that reaches its target before the liquidation check is removed from the open account first. Later signals can use the remaining balance after a liquidation. Intraminute cross-liquidation timing is unavailable from minute candles and may differ.',
    'Maximum drawdown uses 1m close equity. Positions still open at the cutoff remain open; final balance is cash and final equity includes unrealized P&L.',
    'The exact uploaded Pine source is immutable. The PineTS execution copy adds extraction plots and removes only the chart-timeframe guard that is re-evaluated in nested security calls; only the Max Bars To Analyze input is overridden, and all other original input defaults remain unchanged.',
    'PineTS is a local Pine interpreter, not an independent TradingView export. The three uploaded LINKUSDT, SEIUSDT, and DOTUSDT screenshots were used for targeted review, but no complete TradingView signal export was supplied for full bar-by-bar certification.',
  ];
  await captureCachedArchiveHashes();
  const archiveList = [...archiveHashes.values()].sort((left, right) => left.url.localeCompare(right.url));
  const tradesCsv = csv(
    ['trade_id', 'signal_id', 'coin', 'side', 'signal_time_utc', 'signal_price', 'entry_time_utc', 'entry_price', 'stop_price', 'target_price', 'margin_usd', 'leverage', 'notional_usd', 'quantity', 'entry_fee_usd', 'exit_time_utc', 'exit_price', 'exit_reason', 'gross_pnl_usd', 'exit_fee_usd', 'net_pnl_usd', 'balance_after_close_usd', 'duration_minutes'],
    serializedTrades.map((trade) => [
      trade.id, trade.signalId, trade.requestedSymbol, trade.side, iso(Number(trade.signalTime)), trade.signalPrice,
      iso(Number(trade.entryTime)), trade.entry, trade.stop, trade.target, trade.margin, RULES.leverage, trade.notional,
      trade.quantity, trade.entryFee, trade.exitTime === null ? '' : iso(Number(trade.exitTime)), trade.exitPrice,
      trade.exitReason, trade.gross, trade.exitFee, trade.net, trade.balanceAfterClose, trade.durationMinutes,
    ]),
  );
  const signalsCsv = csv(
    ['signal_id', 'coin', 'signal_bar_open_utc', 'confirmed_time_utc', 'side', 'pine_entry', 'pine_stop', 'pine_target', 'status', 'reason', 'execution_time_utc', 'execution_price', 'trade_id'],
    serializedSignals.map((signal) => [signal.id, signal.requestedSymbol, iso(Number(signal.signalBarOpen)), iso(Number(signal.entryTime)), signal.side,
      signal.entry, signal.stop, signal.target, signal.status, signal.reason, signal.executionTime === null ? '' : iso(Number(signal.executionTime)), signal.executionPrice, signal.tradeId]),
  );
  const coinCsv = csv(
    ['coin', 'signals', 'skipped_signals', 'trades', 'open', 'wins', 'losses', 'stop_loss_hits', 'take_profit_hits', 'liquidated_positions', 'win_rate_pct', 'net_pnl_usd', 'trading_fees_usd'],
    coinSummary.map((coin) => [coin.requestedSymbol, coin.signals, coin.skippedSignals, coin.totalTrades, coin.openTrades, coin.wins, coin.losses,
      coin.stopLossHits, coin.takeProfitHits, coin.liquidatedPositions, coin.winRatePct, coin.netPnl, coin.tradingFees]),
  );
  const eventsCsv = csv(
    ['time_utc', 'type', 'coin', 'trade_id', 'amount_usd', 'balance_after_usd', 'note'],
    accountEvents.sort((left, right) => left.time - right.time || left.tradeId.localeCompare(right.tradeId)).map((event) => [
      iso(event.time), event.type, event.symbol, event.tradeId, round(event.amount, 10), round(event.balanceAfter, 10), event.note,
    ]),
  );
  const outputSha = {
    tradesCsv: sha256(tradesCsv),
    signalsCsv: sha256(signalsCsv),
    coinSummaryCsv: sha256(coinCsv),
    accountEventsCsv: sha256(eventsCsv),
  };
  const manifest = {
    study: 'prompt-87-v2 CRT + HTF Zones Updated, 1-month Binance Spot',
    source: 'Official Binance Spot klines only',
    dataEndpoints: {
      monthlyArchives: ARCHIVE_ROOT,
      currentOrMissingArchiveFallback: `${SPOT_API}/api/v3/klines`,
    },
    sourceSha256: sourceHash,
    planSha256: planHash,
    requestReceivedAt: '2026-12-06T11:50:00Z',
    periodStart: iso(WINDOW_START),
    periodEnd: iso(WINDOW_END),
    marketDataStart: iso(DATA_START),
    analysisDataStart: iso(ANALYSIS_START),
    mtfWarmupBars: MTF_WARMUP_BARS,
    timeframe: '15m',
    executionTimeframe: '1m',
    analysisBars: ANALYSIS_BARS,
    expected15mBarsPerCoin: ANALYSIS_BARS + MTF_WARMUP_BARS,
    expected1mBarsPerCoin: (WINDOW_END - WINDOW_START) / MINUTE,
    requestedCoins: [...COINS],
    requestedCoinCount: 15,
    processedCoinCount: COINS.length,
    inputOverrides: { 'Max Bars To Analyze': ANALYSIS_BARS },
    originalPineInputsUnchanged: true,
    coinOrder: [...COINS],
    candleDataSha256BySymbol,
    monthlyArchiveFiles: archiveList,
    exchangeInfoServerTime: info.serverTime,
    runtimeShim: 'Removed only the source timeframe validation guard in the research copy and appended extraction plots. The provider serves real 15m chart bars and UTC-aligned 1h/4h aggregates to nested request.security calls. Original source was not rewritten.',
    outputSha256: outputSha,
  };
  const result = {
    study: 'prompt-87-v2 CRT + HTF Zones Updated',
    summary,
    settings: {
      mainBalanceStart: RULES.startingBalance,
      marginFractionOfCurrentWallet: RULES.marginRate,
      leverage: RULES.leverage,
      maxOpenPositions: RULES.maxSlots,
      sharedCrossCollateral: true,
      takerFeePerSide: RULES.takerFeeRate,
      syntheticMaintenanceRate: RULES.syntheticMaintenanceRate,
      indicatorDefaults: {
        chartTimeframe: '15m',
        higherTimeframe: '4h',
        higherTimeframeCandleSize: 'Big (2.1 × ATR)',
        entryMode: 'FVGs',
        requireRetracement: false,
        zoneTimeframe1: '4h',
        zoneTimeframe2: '1h',
        useOrderBlocks: true,
        useFvgs: true,
        useDominance: true,
        dominanceRatio: 2,
        maximumOppositeZoneDistancePct: 0,
        tpSlMethod: 'Dynamic',
        dynamicRisk: 'High (8 × ATR(50) stop; target = 0.39 × stop distance)',
        maxBarsToAnalyze: ANALYSIS_BARS,
      },
    },
    coins: coinSummary,
    trades: serializedTrades,
    signals: serializedSignals,
    liquidations: liquidations.map((event) => ({ ...event, time: iso(event.time) })),
    accountEvents: accountEvents.sort((left, right) => left.time - right.time).map((event) => ({ ...event, time: iso(event.time) })),
    assumptions,
    dataManifest: manifest,
    pineWarningSamples,
  };
  const dashboardData = { summary, settings: result.settings, coins: coinSummary, trades: serializedTrades, signals: serializedSignals, assumptions };
  const report = buildReport({ summary, settings: result.settings, coins: coinSummary, trades: serializedTrades, signals: serializedSignals, liquidations: result.liquidations, assumptions, pineWarningSamples });
  const snapshotSource = `import type { Prompt87Dashboard } from './prompt87-types';\n\nexport const prompt87V2Dashboard: Prompt87Dashboard = ${JSON.stringify(dashboardData, null, 2)};\n`;
  const outputs: Record<string, string> = {
    'trades.csv': tradesCsv,
    'signals.csv': signalsCsv,
    'coin-summary.csv': coinCsv,
    'account-events.csv': eventsCsv,
    'manifest.json': JSON.stringify(manifest, null, 2) + '\n',
    'result.json': JSON.stringify(result, null, 2) + '\n',
    'dashboard.json': JSON.stringify(dashboardData, null, 2) + '\n',
    'report.md': report,
  };
  await mkdir(PUBLIC_DIR, { recursive: true });
  for (const [filename, contents] of Object.entries(outputs)) {
    await writeFile(join(V2_DIR, filename), contents);
    if (filename !== 'dashboard.json') await writeFile(join(PUBLIC_DIR, filename), contents);
  }
  await writeFile(join(process.cwd(), 'src/data/prompt87-v2-snapshot.ts'), snapshotSource);
  console.log(`Completed: ${summary.totalSignals} confirmed signals, ${summary.totalTrades} opened trades, ending equity $${summary.finalEquity}`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.stack ?? error.message : error);
  process.exitCode = 1;
});