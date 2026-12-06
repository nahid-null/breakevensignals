// prompt-86 is an offline historical study. It writes only research artifacts and a frozen dashboard report.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync, gunzipSync } from 'node:zlib';
import { Indicator, PineTS, type ISymbolInfo } from 'pinets';
import { createPineMarketDataProvider } from '../../src/lib/parity/pine-market-data';
import { aggregateTradesForMinute, indexDailyAggregateTrades, type AggregateTrade } from './agg-archive';
import {
  exitTouches,
  grossPnl,
  hasFreeSlot,
  isCrossLiquidated,
  is15mClose,
  marginFor,
  portfolioMetrics,
  quantityFor,
  RULES,
  takeQueuedSignals,
  tradingFee,
  type ExitTouches,
  type PositionRisk,
  type Side,
} from './rules';

const COINS = [
  { requestedSymbol: 'SOLUSDT', marketSymbol: 'SOLUSDT', displayDivisor: 1 },
  { requestedSymbol: 'ADAUSDT', marketSymbol: 'ADAUSDT', displayDivisor: 1 },
  { requestedSymbol: 'SUIUSDT', marketSymbol: 'SUIUSDT', displayDivisor: 1 },
  { requestedSymbol: 'DOTUSDT', marketSymbol: 'DOTUSDT', displayDivisor: 1 },
  { requestedSymbol: 'SEIUSDT', marketSymbol: 'SEIUSDT', displayDivisor: 1 },
  { requestedSymbol: 'TIAUSDT', marketSymbol: 'TIAUSDT', displayDivisor: 1 },
  { requestedSymbol: 'INJUSDT', marketSymbol: 'INJUSDT', displayDivisor: 1 },
  { requestedSymbol: 'LINKUSDT', marketSymbol: 'LINKUSDT', displayDivisor: 1 },
  { requestedSymbol: 'TAOUSDT', marketSymbol: 'TAOUSDT', displayDivisor: 1 },
  { requestedSymbol: 'OPUSDT', marketSymbol: 'OPUSDT', displayDivisor: 1 },
  { requestedSymbol: 'WLDUSDT', marketSymbol: 'WLDUSDT', displayDivisor: 1 },
  { requestedSymbol: 'DOGEUSDT', marketSymbol: 'DOGEUSDT', displayDivisor: 1 },
  { requestedSymbol: 'PEPEUSDT', marketSymbol: '1000PEPEUSDT', displayDivisor: 1000 },
  { requestedSymbol: 'SHIBUSDT', marketSymbol: '1000SHIBUSDT', displayDivisor: 1000 },
] as const;

type Coin = (typeof COINS)[number];
type RawRow = (string | number)[];
type MinuteKind = 'klines' | 'markPriceKlines';
type TradeStatus = 'TAKE PROFIT' | 'STOP LOSS' | 'LIQUIDATED' | 'OPEN';
const MINUTE = 60_000;
const TF = 15 * MINUTE;
const DAY = 24 * 60 * MINUTE;
const WINDOW_END = Date.UTC(2026, 11, 5, 9, 15, 0);
const WINDOW_START = WINDOW_END - 365 * DAY;
const ANALYSIS_BARS = 365 * 96;
const WARMUP_BARS = 2500;
const DATA_START = WINDOW_START - WARMUP_BARS * TF;
const PAGE_MINUTES = 1000;
const PAGE_MS = PAGE_MINUTES * MINUTE;
const API = 'https://fapi.binance.com';
const ARCHIVE = 'https://data.binance.vision/data/futures/um/monthly/klines';
const ROOT = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = join(ROOT, 'data');
const ARCHIVE_CACHE = '/tmp/prompt85-binance-archives';
const DAILY_TRADE_ARCHIVE_CACHE = '/tmp/prompt85-binance-daily';
const REFRESH = process.argv.includes('--refresh');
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

interface ExchangeFilter {
  filterType: string;
  tickSize?: string;
}

interface ExchangeSymbol {
  symbol: string;
  status: string;
  contractType: string;
  quoteAsset: string;
  baseAsset: string;
  onboardDate: number;
  filters: ExchangeFilter[];
}

interface ExchangeInfo {
  serverTime: number;
  symbols: ExchangeSymbol[];
}

interface FundingRate {
  symbol: string;
  fundingTime: number;
  fundingRate: string;
  markPrice: string;
  rateType: string;
}

interface Signal {
  id: string;
  requestedSymbol: string;
  marketSymbol: string;
  displayDivisor: number;
  side: Side;
  signalBarOpen: number;
  entryTime: number;
  entry: number;
  stop: number;
  target: number;
}

interface TradeRecord extends PositionRisk {
  id: string;
  signalId: string;
  requestedSymbol: string;
  marketSymbol: string;
  displayDivisor: number;
  signalTime: number;
  signalPrice: number;
  entryTime: number;
  entry: number;
  stop: number;
  target: number;
  notional: number;
  entryFee: number;
  exitTime: number | null;
  exitPrice: number | null;
  exitReason: TradeStatus;
  gross: number | null;
  exitFee: number;
  fundingNet: number;
  net: number | null;
  durationMinutes: number | null;
  lastMark: number;
  liquidationMinute: number | null;
  exitAggTradeId: number | null;
  exitAggTradePrice: number | null;
}

interface SignalRecord extends Signal {
  status: 'OPENED' | 'QUEUED' | 'SKIPPED';
  reason: string | null;
  tradeId: string | null;
  executionTime: number | null;
  executionPrice: number | null;
}

interface ExitResult {
  reason: 'TAKE PROFIT' | 'STOP LOSS';
  price: number;
  time: number;
  aggregateTradeId: number;
  aggregateTradePrice: number;
}

interface MinuteBundle {
  time: number;
  last: Candle;
  mark: Candle;
}

interface ExecutionRecord {
  requestedSymbol: string;
  marketSymbol: string;
  bundle: MinuteBundle;
}

interface AccountEvent {
  time: number;
  type: 'ENTRY' | 'FUNDING' | 'TAKE PROFIT' | 'STOP LOSS' | 'LIQUIDATION';
  symbol: string;
  tradeId: string;
  amount: number;
  balanceAfter: number;
  note: string;
}

interface LiquidationEvent {
  time: number;
  tradeIds: string[];
  symbols: string[];
  equityBefore: number;
  maintenanceMargin: number;
  balanceAfter: number;
}

interface ChartMetadata {
  tickSize: number;
  symbol: ExchangeSymbol;
}

const archiveManifest: { url: string; sha256: string; bytes: number }[] = [];
const tradeArchiveManifest: { url: string; sha256: string; bytes: number }[] = [];
const minutePageHashes = new Map<string, string>();
const aggregateHashes = new Map<string, string>();
const executionEvidence = new Map<string, ExecutionRecord>();
const minutePageCache = new Map<string, Map<number, MinuteBundle>>();
const aggregateCache = new Map<string, AggregateTrade[]>();
const dailyTradeArchiveCache = new Map<string, { data: Buffer; minuteRanges: Map<number, { start: number; end: number }> }>();
const eventLog: AccountEvent[] = [];
const liquidationEvents: LiquidationEvent[] = [];

function delay(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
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
      throw new Error(`Binance rejected the research data request (${response.status}); no alternate market source will be used.`);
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
  throw new Error(`Could not read Binance research data: ${lastMessage} (${url})`);
}

async function getJson<T>(url: string): Promise<T> {
  return (await getResponse(url)).json() as Promise<T>;
}

async function readGzip<T>(path: string): Promise<T | null> {
  if (!existsSync(path)) return null;
  return JSON.parse(gunzipSync(await readFile(path)).toString('utf8')) as T;
}

async function writeGzip(path: string, value: unknown): Promise<void> {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, gzipSync(Buffer.from(JSON.stringify(value)), { level: 9 }));
}

function sha256(data: Uint8Array | string): string {
  return createHash('sha256').update(data).digest('hex');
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

function parseCsvRows(csv: string): RawRow[] {
  const rows: RawRow[] = [];
  for (const line of csv.split(/\r?\n/)) {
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
  if (values.some((value) => !Number.isFinite(value))) throw new Error(`Invalid OHLCV row at ${iso(rowTime(row))}`);
  const [open, high, low, close, volume] = values;
  if (open === undefined || high === undefined || low === undefined || close === undefined || volume === undefined) {
    throw new Error(`Incomplete OHLCV row at ${iso(rowTime(row))}`);
  }
  if (!(open > 0) || !(high > 0) || !(low > 0) || !(close > 0) || low > Math.min(open, close) || high < Math.max(open, close)) {
    throw new Error(`Invalid OHLC relationship at ${iso(rowTime(row))}`);
  }
  return { time: rowTime(row), open, high, low, close, volume };
}

async function fetchKlinesApi(
  marketSymbol: string,
  interval: '1m' | '15m',
  start: number,
  endExclusive: number,
  kind: MinuteKind = 'klines',
  pageLimit = 1000,
): Promise<RawRow[]> {
  const step = interval === '1m' ? MINUTE : TF;
  const result: RawRow[] = [];
  for (let from = start; from < endExclusive;) {
    const endTime = endExclusive - 1;
    const query = new URLSearchParams({
      symbol: marketSymbol,
      interval,
      startTime: String(from),
      endTime: String(endTime),
      limit: String(pageLimit),
    });
    const endpoint = kind === 'markPriceKlines' ? 'markPriceKlines' : 'klines';
    const rows = await getJson<unknown>(`${API}/fapi/v1/${endpoint}?${query}`);
    if (!Array.isArray(rows)) throw new Error(`${marketSymbol} ${interval} ${endpoint} response was not a candle list`);
    const valid = rows.filter((row): row is RawRow => Array.isArray(row) && rowTime(row) >= from && rowTime(row) < endExclusive);
    result.push(...valid);
    if (!valid.length) break;
    const lastOpen = rowTime(valid[valid.length - 1] ?? []);
    if (lastOpen + step <= from) throw new Error(`${marketSymbol} ${interval} paging stopped progressing at ${iso(from)}`);
    from = lastOpen + step;
    if (rows.length < pageLimit) break;
    await delay(80);
  }
  return result;
}

async function loadArchiveRows(marketSymbol: string, year: number, month: number): Promise<RawRow[] | null> {
  const monthText = String(month).padStart(2, '0');
  const filename = `${marketSymbol}-15m-${year}-${monthText}.zip`;
  const url = `${ARCHIVE}/${marketSymbol}/15m/${filename}`;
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
  archiveManifest.push({ url, sha256: sha256(bytes), bytes: bytes.byteLength });
  const csv = execFileSync('unzip', ['-p', path], { maxBuffer: 16 * 1024 * 1024 }).toString('utf8');
  return parseCsvRows(csv);
}

async function getExchangeInfo(): Promise<{ info: ExchangeInfo; metadata: Map<string, ChartMetadata> }> {
  const info = await getJson<ExchangeInfo>(`${API}/fapi/v1/exchangeInfo`);
  const metadata = new Map<string, ChartMetadata>();
  for (const coin of COINS) {
    const symbol = info.symbols.find((candidate) => candidate.symbol === coin.marketSymbol);
    if (!symbol || symbol.status !== 'TRADING' || symbol.contractType !== 'PERPETUAL' || symbol.quoteAsset !== 'USDT') {
      throw new Error(`${coin.requestedSymbol}: Binance USD-M symbol ${coin.marketSymbol} is unavailable or not trading`);
    }
    if (symbol.onboardDate > DATA_START) {
      throw new Error(`${coin.requestedSymbol}: ${coin.marketSymbol} was listed after the requested warm-up begins (${iso(symbol.onboardDate)})`);
    }
    const filter = symbol.filters.find((item) => item.filterType === 'PRICE_FILTER');
    const tickSize = Number(filter?.tickSize);
    if (!(tickSize > 0)) throw new Error(`${coin.marketSymbol}: Binance did not provide a valid price tick size`);
    metadata.set(coin.marketSymbol, { tickSize, symbol });
  }
  await writeGzip(join(DATA_DIR, 'exchange-info.json.gz'), {
    serverTime: info.serverTime,
    symbols: COINS.map((coin) => metadata.get(coin.marketSymbol)?.symbol),
  });
  return { info, metadata };
}

async function fetchCoin15m(coin: Coin): Promise<{ rows: RawRow[]; gaps: number[] }> {
  const cachePath = join(DATA_DIR, `${coin.marketSymbol}.15m.json.gz`);
  if (!REFRESH) {
    const cached = await readGzip<RawRow[]>(cachePath);
    if (cached) {
      const currentMonth = monthStart(WINDOW_END);
      for (const month of monthsBetween(DATA_START, currentMonth)) {
        const monthText = String(month.month).padStart(2, '0');
        const filename = `${coin.marketSymbol}-15m-${month.year}-${monthText}.zip`;
        const path = join(ARCHIVE_CACHE, filename);
        if (!existsSync(path)) continue;
        const bytes = await readFile(path);
        const url = `${ARCHIVE}/${coin.marketSymbol}/15m/${filename}`;
        if (!archiveManifest.some((item) => item.url === url)) {
          archiveManifest.push({ url, sha256: sha256(bytes), bytes: bytes.byteLength });
        }
      }
      return { rows: cached, gaps: validate15m(cached, coin.marketSymbol) };
    }
  }
  const rows: RawRow[] = [];
  const currentMonth = monthStart(WINDOW_END);
  for (const month of monthsBetween(DATA_START, currentMonth)) {
    const archiveRows = await loadArchiveRows(coin.marketSymbol, month.year, month.month);
    if (archiveRows) {
      rows.push(...archiveRows.filter((row) => rowTime(row) >= month.start && rowTime(row) < month.end));
    } else {
      const missingMonthRows = await fetchKlinesApi(coin.marketSymbol, '15m', month.start, month.end);
      rows.push(...missingMonthRows);
    }
  }
  if (currentMonth < WINDOW_END) rows.push(...await fetchKlinesApi(coin.marketSymbol, '15m', currentMonth, WINDOW_END));
  const filtered = rows.filter((row) => rowTime(row) >= DATA_START && rowTime(row) < WINDOW_END)
    .sort((left, right) => rowTime(left) - rowTime(right));
  const unique = filtered.filter((row, index) => index === 0 || rowTime(row) !== rowTime(filtered[index - 1] ?? []));
  const gaps = validate15m(unique, coin.marketSymbol);
  if (gaps.length) {
    throw new Error(`${coin.marketSymbol}: missing or duplicate 15m candles: ${gaps.slice(0, 5).map(iso).join(', ')}`);
  }
  await writeGzip(cachePath, unique);
  console.log(`${coin.requestedSymbol} (${coin.marketSymbol}): ${unique.length} validated 15m candles`);
  return { rows: unique, gaps };
}

function validate15m(rows: RawRow[], marketSymbol: string): number[] {
  const expectedCount = (WINDOW_END - DATA_START) / TF;
  const gaps: number[] = [];
  if (rows.length !== expectedCount) {
    throw new Error(`${marketSymbol}: expected ${expectedCount} 15m candles from ${iso(DATA_START)} to ${iso(WINDOW_END)}, received ${rows.length}`);
  }
  for (let index = 0; index < expectedCount; index++) {
    const row = rows[index];
    const expectedTime = DATA_START + index * TF;
    if (!row || rowTime(row) !== expectedTime) {
      gaps.push(expectedTime);
      if (gaps.length >= 5) break;
    } else {
      rowToCandle(row);
    }
  }
  return gaps;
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

function buildPineSource(original: string): string {
  const timeframeGuard = /var bool tfCheck = false\s*if not tfCheck[\s\S]*?tfCheck := true\s*/;
  if (!timeframeGuard.test(original)) throw new Error('Could not locate the Pine timeframe validation block for the documented PineTS compatibility shim');
  let source = original.replace(timeframeGuard, '');
  const historyInput = 'maxBarsToAnalyze = input.int(3000, "Max Bars To Analyze", minval = 300, maxval = 20000';
  if (!source.includes(historyInput)) throw new Error('Could not locate the original 20,000-bar analysis cap');
  source = source.replace(historyInput, 'maxBarsToAnalyze = input.int(3000, "Max Bars To Analyze", minval = 300, maxval = 40000');
  source += '\nplot(buyAlertTick ? 1 : sellAlertTick ? -1 : na, title="P86 Side")';
  source += '\nplot(buyAlertTick or sellAlertTick ? lastCRT.entryPrice : na, title="P86 Entry")';
  source += '\nplot(buyAlertTick or sellAlertTick ? lastCRT.slTarget : na, title="P86 Stop")';
  source += '\nplot(buyAlertTick or sellAlertTick ? lastCRT.tpTarget : na, title="P86 Target")\n';
  return source;
}

function plotSeries(context: unknown, title: string): { data?: { value: unknown }[] } {
  const plots = (context as { plots?: Record<string, { title?: string; data?: { value: unknown }[] }> }).plots;
  const series = Object.values(plots ?? {}).find((plot) => plot.title === title);
  if (!series) throw new Error(`PineTS did not return research output series '${title}'`);
  return series;
}

const PINE_PROVIDER_VERSION = 'timeframe-aware-utc-grid-v1';

async function pineSignals(coin: Coin, rows: RawRow[], meta: ChartMetadata, source: string): Promise<{ signals: Signal[]; warningCount: number; warnings: string[] }> {
  const candles = rows.map(rowToCandle);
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
    ignore: 0,
  }));
  const symbolInfo = {
    ticker: coin.marketSymbol,
    tickerid: `BINANCE:${coin.marketSymbol}`,
    mintick: meta.tickSize,
    pricescale: Math.round(1 / meta.tickSize),
    type: 'crypto',
    timezone: 'Etc/UTC',
    session: '24x7',
    currency: 'USDT',
    basecurrency: meta.symbol.baseAsset,
  } as unknown as ISymbolInfo;
  const provider = createPineMarketDataProvider({ symbolInfo, chartTimeframe: '15', chartBars: bars });
  const runtime = new PineTS(provider, coin.marketSymbol, '15', bars.length, bars[0]?.openTime, bars.at(-1)?.closeTime);
  runtime.setAlertMode('all');
  const indicator = new Indicator(source, {
    'Max Bars To Analyze': ANALYSIS_BARS,
    'Draw HTF Zones On Chart': false,
    'Show HTF Candle Lines': false,
    'Show FVGs': false,
    'Show Order Blocks': false,
  });
  const context = await runtime.run(indicator);
  const sideSeries = plotSeries(context, 'P86 Side').data ?? [];
  const entrySeries = plotSeries(context, 'P86 Entry').data ?? [];
  const stopSeries = plotSeries(context, 'P86 Stop').data ?? [];
  const targetSeries = plotSeries(context, 'P86 Target').data ?? [];
  const signals: Signal[] = [];
  for (let index = 0; index < sideSeries.length; index++) {
    const sideValue = Number(sideSeries[index]?.value);
    if (!Number.isFinite(sideValue) || sideValue === 0) continue;
    const bar = candles[index];
    if (!bar) throw new Error(`${coin.marketSymbol}: Pine output points to missing bar ${index}`);
    const entry = Number(entrySeries[index]?.value);
    const stop = Number(stopSeries[index]?.value);
    const target = Number(targetSeries[index]?.value);
    const side: Side = sideValue > 0 ? 'LONG' : 'SHORT';
    if (!(entry > 0) || !(stop > 0) || !(target > 0)) throw new Error(`${coin.marketSymbol}: Pine returned an incomplete entry/SL/TP at ${iso(bar.time)}`);
    if (Math.abs(entry - bar.close) > meta.tickSize * 0.51) {
      throw new Error(`${coin.marketSymbol}: Pine entry ${entry} differs from the confirmed bar close ${bar.close} at ${iso(bar.time)}`);
    }
    const entryTime = bar.time + TF;
    if (bar.time >= WINDOW_START && entryTime <= WINDOW_END) {
      signals.push({
        id: `${coin.marketSymbol}-${entryTime}-${side}-${signals.length + 1}`,
        requestedSymbol: coin.requestedSymbol,
        marketSymbol: coin.marketSymbol,
        displayDivisor: coin.displayDivisor,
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
    warnings: warnings.slice(0, 20).map((warning) => `${coin.marketSymbol} bar ${warning.bar}: ${warning.message}`),
  };
}

async function loadFunding(coin: Coin): Promise<FundingRate[]> {
  const cachePath = join(DATA_DIR, `${coin.marketSymbol}.funding.json.gz`);
  if (!REFRESH) {
    const cached = await readGzip<FundingRate[]>(cachePath);
    if (cached) return cached;
  }
  const result: FundingRate[] = [];
  for (let from = WINDOW_START; from < WINDOW_END;) {
    const query = new URLSearchParams({ symbol: coin.marketSymbol, startTime: String(from), endTime: String(WINDOW_END - 1), limit: '1000' });
    const rows = await getJson<FundingRate[]>(`${API}/fapi/v1/fundingRate?${query}`);
    if (!Array.isArray(rows)) throw new Error(`${coin.marketSymbol}: funding endpoint returned invalid data`);
    const valid = rows.filter((row) => Number(row.fundingTime) >= from && Number(row.fundingTime) < WINDOW_END);
    result.push(...valid);
    const last = valid.at(-1);
    if (!last || valid.length < 1000) break;
    from = Number(last.fundingTime) + 1;
  }
  result.sort((left, right) => left.fundingTime - right.fundingTime);
  await writeGzip(cachePath, result);
  return result;
}

function groupByMinute<T>(rows: readonly T[], getTime: (row: T) => number): Map<number, T[]> {
  const grouped = new Map<number, T[]>();
  for (const row of rows) {
    const minute = Math.floor(getTime(row) / MINUTE) * MINUTE;
    const current = grouped.get(minute) ?? [];
    current.push(row);
    grouped.set(minute, current);
  }
  return grouped;
}

async function getMinuteBundle(marketSymbol: string, time: number): Promise<MinuteBundle> {
  const pageStart = Math.floor(time / PAGE_MS) * PAGE_MS;
  let pages = minutePageCache.get(marketSymbol);
  if (!pages) {
    pages = new Map<number, MinuteBundle>();
    minutePageCache.set(marketSymbol, pages);
  }
  const cached = pages.get(pageStart);
  if (cached?.time === time) return cached;
  if (!cached) {
    const pageEnd = Math.min(pageStart + PAGE_MS, WINDOW_END);
    const [lastRows, markRows] = await Promise.all([
      fetchKlinesApi(marketSymbol, '1m', pageStart, pageEnd, 'klines', PAGE_MINUTES),
      fetchKlinesApi(marketSymbol, '1m', pageStart, pageEnd, 'markPriceKlines', PAGE_MINUTES),
    ]);
    const lastByTime = new Map(lastRows.map((row) => [rowTime(row), rowToCandle(row)]));
    const markByTime = new Map(markRows.map((row) => [rowTime(row), rowToCandle(row)]));
    if (lastByTime.size !== markByTime.size) {
      throw new Error(`${marketSymbol}: 1m trade and mark candle counts differ in page starting ${iso(pageStart)} (${lastByTime.size} vs ${markByTime.size})`);
    }
    const bundles = new Map<number, MinuteBundle>();
    for (const [minuteTime, last] of lastByTime) {
      const mark = markByTime.get(minuteTime);
      if (!mark) throw new Error(`${marketSymbol}: missing 1m mark-price candle at ${iso(minuteTime)}`);
      bundles.set(minuteTime, { time: minuteTime, last, mark });
    }
    minutePageHashes.set(`${marketSymbol}:${pageStart}`, sha256(JSON.stringify([...bundles.values()])));
    for (const oldStart of pages.keys()) if (oldStart < pageStart - PAGE_MS) pages.delete(oldStart);
    for (const [minuteTime, bundle] of bundles) pages.set(minuteTime, bundle);
  }
  const bundle = pages.get(time);
  if (!bundle) throw new Error(`${marketSymbol}: Binance has no paired 1m trade/mark candle for an open position at ${iso(time)}`);
  return bundle;
}

async function getMinuteBundleSafe(marketSymbol: string, time: number): Promise<MinuteBundle> {
  const pages = minutePageCache.get(marketSymbol);
  if (pages?.has(time)) {
    const value = pages.get(time);
    if (value) return value;
  }
  return getMinuteBundle(marketSymbol, time);
}

async function loadDailyTradeArchive(marketSymbol: string, minute: number): Promise<{ data: Buffer; minuteRanges: Map<number, { start: number; end: number }> }> {
  const date = new Date(minute);
  const day = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}-${String(date.getUTCDate()).padStart(2, '0')}`;
  const cacheKey = `${marketSymbol}:${day}`;
  const cached = dailyTradeArchiveCache.get(cacheKey);
  if (cached) {
    dailyTradeArchiveCache.delete(cacheKey);
    dailyTradeArchiveCache.set(cacheKey, cached);
    return cached;
  }

  const filename = `${marketSymbol}-aggTrades-${day}.zip`;
  const url = `https://data.binance.vision/data/futures/um/daily/aggTrades/${marketSymbol}/${filename}`;
  const path = join(DAILY_TRADE_ARCHIVE_CACHE, filename);
  await mkdir(DAILY_TRADE_ARCHIVE_CACHE, { recursive: true });
  let bytes: Buffer;
  if (existsSync(path)) {
    bytes = await readFile(path);
  } else {
    const response = await getResponse(url);
    bytes = Buffer.from(await response.arrayBuffer());
    await writeFile(path, bytes);
  }
  if (!tradeArchiveManifest.some((item) => item.url === url)) {
    tradeArchiveManifest.push({ url, sha256: sha256(bytes), bytes: bytes.byteLength });
  }
  const data = execFileSync('unzip', ['-p', path], { maxBuffer: 512 * 1024 * 1024 });
  const archive = { data, minuteRanges: indexDailyAggregateTrades(data) };
  dailyTradeArchiveCache.set(cacheKey, archive);
  while (dailyTradeArchiveCache.size > 2) {
    const oldestKey = dailyTradeArchiveCache.keys().next().value;
    if (oldestKey === undefined) break;
    dailyTradeArchiveCache.delete(oldestKey);
  }
  return archive;
}

async function getArchivedAggregateTrades(marketSymbol: string, minute: number): Promise<AggregateTrade[]> {
  const archive = await loadDailyTradeArchive(marketSymbol, minute);
  return aggregateTradesForMinute(archive.data, archive.minuteRanges.get(minute), minute);
}

async function getRecentAggregateTrades(marketSymbol: string, minute: number): Promise<AggregateTrade[]> {
  const endTime = minute + MINUTE - 1;
  let fromId: number | null = null;
  let all: AggregateTrade[] = [];
  for (let page = 0; page < 50; page++) {
    const params = new URLSearchParams({ symbol: marketSymbol, limit: '1000' });
    if (fromId === null) {
      params.set('startTime', String(minute));
      params.set('endTime', String(endTime));
    } else {
      params.set('fromId', String(fromId));
    }
    const rows = await getJson<unknown>(`${API}/fapi/v1/aggTrades?${params}`);
    if (!Array.isArray(rows)) throw new Error(`${marketSymbol}: aggregate-trade endpoint returned invalid data at ${iso(minute)}`);
    const trades = rows.flatMap((row): AggregateTrade[] => {
      if (typeof row !== 'object' || row === null) return [];
      const value = row as Record<string, unknown>;
      const id = Number(value['a']);
      const time = Number(value['T']);
      const price = Number(value['p']);
      if (!Number.isFinite(id) || !Number.isFinite(time) || !Number.isFinite(price)) return [];
      return time >= minute && time <= endTime ? [{ id, time, price }] : [];
    });
    all.push(...trades);
    const lastRow = rows.at(-1) as Record<string, unknown> | undefined;
    const lastTime = Number(lastRow?.['T']);
    if (rows.length < 1000 || (Number.isFinite(lastTime) && lastTime > endTime)) break;
    const lastId = Number(lastRow?.['a']);
    if (!Number.isFinite(lastId)) throw new Error(`${marketSymbol}: aggregate-trade pagination did not advance at ${iso(minute)}`);
    fromId = lastId + 1;
  }
  all.sort((left, right) => left.time - right.time || left.id - right.id);
  if (!all.length) throw new Error(`${marketSymbol}: no Binance aggregate trades were returned for a touched 1m candle at ${iso(minute)}`);
  return all;
}

async function getAggregateTrades(marketSymbol: string, minute: number): Promise<AggregateTrade[]> {
  const key = `${marketSymbol}:${minute}`;
  const cached = aggregateCache.get(key);
  if (cached) return cached;
  let all: AggregateTrade[];
  if (minute >= Date.now() - 2 * DAY + 5 * MINUTE) {
    try {
      all = await getRecentAggregateTrades(marketSymbol, minute);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      if (!message.includes('-4166') && !message.toLowerCase().includes('restricted to recent 2 days')) throw error;
      all = await getArchivedAggregateTrades(marketSymbol, minute);
    }
  } else {
    all = await getArchivedAggregateTrades(marketSymbol, minute);
  }
  all.sort((left, right) => left.time - right.time || left.id - right.id);
  if (!all.length) throw new Error(`${marketSymbol}: official Binance sources returned no aggregate trades for a touched 1m candle at ${iso(minute)}`);
  aggregateHashes.set(key, sha256(JSON.stringify(all)));
  aggregateCache.set(key, all);
  return all;
}

function tradeTouches(position: TradeRecord, price: number): 'TAKE PROFIT' | 'STOP LOSS' | null {
  if (position.side === 'LONG') {
    if (price <= position.stop) return 'STOP LOSS';
    if (price >= position.target) return 'TAKE PROFIT';
  } else {
    if (price >= position.stop) return 'STOP LOSS';
    if (price <= position.target) return 'TAKE PROFIT';
  }
  return null;
}

async function resolveMinuteExit(position: TradeRecord, candle: Candle, minute: number): Promise<ExitResult | null> {
  const touches: ExitTouches = exitTouches(position.side, candle.high, candle.low, position.stop, position.target);
  if (touches === 'NONE') return null;
  const trades = await getAggregateTrades(position.marketSymbol, minute);
  for (const trade of trades) {
    const reason = tradeTouches(position, trade.price);
    if (!reason) continue;
    return {
      reason,
      price: reason === 'STOP LOSS' ? position.stop : position.target,
      time: trade.time,
      aggregateTradeId: trade.id,
      aggregateTradePrice: trade.price,
    };
  }
  throw new Error(`${position.marketSymbol}: 1m OHLC touched ${touches} but no timestamped aggregate trade reached either threshold at ${iso(minute)}`);
}

function closePosition(
  position: TradeRecord,
  exitTime: number,
  exitPrice: number,
  reason: TradeStatus,
  walletBalance: number,
  liquidationMinute: number | null,
  aggTrade?: AggregateTrade,
): { balance: number; trade: TradeRecord } {
  const gross = grossPnl(position.side, position.entry, exitPrice, position.quantity);
  const exitFee = tradingFee(Math.abs(position.quantity * exitPrice));
  const balance = walletBalance + gross - exitFee;
  const net = gross - position.entryFee - exitFee + position.fundingNet;
  return {
    balance,
    trade: {
      ...position,
      exitTime,
      exitPrice,
      exitReason: reason,
      gross,
      exitFee,
      net,
      durationMinutes: (exitTime - position.entryTime) / MINUTE,
      lastMark: exitPrice,
      liquidationMinute,
      exitAggTradeId: aggTrade?.id ?? null,
      exitAggTradePrice: aggTrade?.price ?? null,
    },
  };
}

function csv(headers: string[], rows: unknown[][]): string {
  return [headers.map(csvCell).join(','), ...rows.map((row) => row.map(csvCell).join(','))].join('\n') + '\n';
}

function formatPrice(price: number | null, divisor = 1): number | null {
  return price === null ? null : round(price / divisor, 12);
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
    } else {
      current = 0;
    }
  }
  return maximum;
}

function safeNumber(value: number): number {
  return Number.isFinite(value) ? round(value, 10) : 0;
}

async function main(): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  const originalSource = await readFile(join(ROOT, 'evidence/source.original.pine'), 'utf8');
  const sourceHash = sha256(originalSource);
  const researchSource = buildPineSource(originalSource);
  const { metadata } = await getExchangeInfo();
  const onlyPineIndex = process.argv.indexOf('--only-pine');
  if (onlyPineIndex >= 0) {
    const targetSymbol = process.argv[onlyPineIndex + 1];
    const coin = COINS.find((item) => item.marketSymbol === targetSymbol);
    if (!coin) throw new Error(`Unknown --only-pine symbol: ${targetSymbol ?? '(missing)'}`);
    const { rows } = await fetchCoin15m(coin);
    const meta = metadata.get(coin.marketSymbol);
    if (!meta) throw new Error(`${coin.marketSymbol}: missing contract metadata`);
    const candleHash = sha256(JSON.stringify(rows));
    const output = await pineSignals(coin, rows, meta, researchSource);
    await writeFile(
      join(DATA_DIR, `${coin.marketSymbol}.pine-signals.json`),
      JSON.stringify({ sourceHash, candleHash, providerVersion: PINE_PROVIDER_VERSION, ...output }),
    );
    return;
  }
  const dataRows = new Map<string, RawRow[]>();
  await mapConcurrent(COINS, 4, async (coin) => {
    const result = await fetchCoin15m(coin);
    dataRows.set(coin.marketSymbol, result.rows);
    return result;
  });
  const dataHash: Record<string, string> = {};
  for (const coin of COINS) {
    const rows = dataRows.get(coin.marketSymbol);
    if (!rows) throw new Error(`${coin.marketSymbol}: no 15m candle dataset`);
    dataHash[coin.marketSymbol] = sha256(JSON.stringify(rows));
  }

  const readCachedSignals = async (
    coin: Coin,
  ): Promise<{ signals: Signal[]; warningCount: number; warnings: string[] } | null> => {
    const cachePath = join(DATA_DIR, `${coin.marketSymbol}.pine-signals.json`);
    if (!existsSync(cachePath)) return null;
    try {
      const parsed = JSON.parse(await readFile(cachePath, 'utf8')) as {
        sourceHash?: string;
        candleHash?: string;
        providerVersion?: string;
        signals?: Signal[];
        warningCount?: number;
        warnings?: string[];
      };
      if (
        parsed.sourceHash === sourceHash &&
        parsed.candleHash === dataHash[coin.marketSymbol] &&
        parsed.providerVersion === PINE_PROVIDER_VERSION &&
        Array.isArray(parsed.signals) &&
        typeof parsed.warningCount === 'number' &&
        Array.isArray(parsed.warnings)
      ) {
        return { signals: parsed.signals, warningCount: parsed.warningCount, warnings: parsed.warnings };
      }
    } catch {
      return null;
    }
    return null;
  };

  const missingPineCoins: Coin[] = [];
  for (const coin of COINS) {
    if (!(await readCachedSignals(coin))) missingPineCoins.push(coin);
  }
  if (missingPineCoins.length > 0) {
    const scriptPath = fileURLToPath(import.meta.url);
    await mapConcurrent(missingPineCoins, 4, async (coin) => {
      const proc = Bun.spawn(['bun', scriptPath, '--only-pine', coin.marketSymbol], {
        stdout: 'inherit',
        stderr: 'inherit',
      });
      const exitCode = await proc.exited;
      if (exitCode !== 0) throw new Error(`${coin.marketSymbol}: --only-pine exited with code ${exitCode}`);
    });
  }

  const allSignals: Signal[] = [];
  let pineWarnings = 0;
  const warningSamples: string[] = [];
  for (const coin of COINS) {
    const output = await readCachedSignals(coin);
    if (!output) throw new Error(`${coin.marketSymbol}: missing verified PineTS signal cache`);
    allSignals.push(...output.signals);
    pineWarnings += output.warningCount;
    warningSamples.push(...output.warnings);
    console.log(`${coin.requestedSymbol}: ${output.signals.length} Pine entries; ${output.warningCount} interpreter warnings`);
  }
  const fundingRows = await mapConcurrent(COINS, 4, async (coin) => ({ coin, rows: await loadFunding(coin) }));
  const fundingByMinute = new Map<number, { coin: Coin; funding: FundingRate }[]>();
  for (const { coin, rows } of fundingRows) {
    for (const funding of rows) {
      if (!Number.isFinite(Number(funding.markPrice)) || !(Number(funding.markPrice) > 0) || !Number.isFinite(Number(funding.fundingRate))) {
        throw new Error(`${coin.marketSymbol}: invalid funding event at ${iso(Number(funding.fundingTime))}`);
      }
      const time = Math.floor(Number(funding.fundingTime) / MINUTE) * MINUTE;
      const current = fundingByMinute.get(time) ?? [];
      current.push({ coin, funding });
      fundingByMinute.set(time, current);
    }
  }
  await Promise.all(fundingRows.map(({ coin, rows }) => writeGzip(join(DATA_DIR, `${coin.marketSymbol}.funding.json.gz`), rows)));

  const signalsByMinute = groupByMinute(allSignals, (signal) => signal.entryTime);
  const signalRecords = new Map<string, SignalRecord>();
  const trades: TradeRecord[] = [];
  const openPositions: TradeRecord[] = [];
  const pendingSignals: Signal[] = [];
  const latestMarks = new Map<string, number>();
  let walletBalance: number = RULES.startingBalance;
  let equityPeak: number = RULES.startingBalance;
  let maxDrawdown = 0;
  let cursorId = 0;

  const closeAt15m = (marketSymbol: string, closeTime: number): number => {
    const rows = dataRows.get(marketSymbol);
    if (!rows) throw new Error(`${marketSymbol}: missing 15m data for queued signal fill at ${iso(closeTime)}`);
    const rowIndex = (closeTime - TF - DATA_START) / TF;
    if (!Number.isInteger(rowIndex)) throw new Error(`${marketSymbol}: queued fill does not align to a 15m close at ${iso(closeTime)}`);
    const row = rows[rowIndex];
    const close = Number(row?.[4]);
    if (!(close > 0)) throw new Error(`${marketSymbol}: missing positive 15m close at ${iso(closeTime)}`);
    return close;
  };

  const processSignal = (signal: Signal, fillTime: number, fillPrice: number): void => {
    let reason: string | null = null;
    if (!(walletBalance > 0)) reason = 'Main balance was non-positive';
    if (reason) {
      signalRecords.set(signal.id, { ...signal, status: 'SKIPPED', reason, tradeId: null, executionTime: null, executionPrice: null });
      return;
    }
    const margin = marginFor(walletBalance);
    const notional = margin * RULES.leverage;
    const quantity = quantityFor(margin, fillPrice);
    const entryFee = tradingFee(notional);
    const id = `P86-${String(++cursorId).padStart(5, '0')}`;
    const position: TradeRecord = {
      id,
      signalId: signal.id,
      requestedSymbol: signal.requestedSymbol,
      marketSymbol: signal.marketSymbol,
      displayDivisor: signal.displayDivisor,
      signalTime: signal.entryTime,
      signalPrice: signal.entry,
      symbol: signal.marketSymbol,
      side: signal.side,
      entryTime: fillTime,
      entry: fillPrice,
      stop: signal.stop,
      target: signal.target,
      margin,
      notional,
      quantity,
      entryFee,
      exitTime: null,
      exitPrice: null,
      exitReason: 'OPEN',
      gross: null,
      exitFee: 0,
      fundingNet: 0,
      net: null,
      durationMinutes: null,
      lastMark: fillPrice,
      liquidationMinute: null,
      exitAggTradeId: null,
      exitAggTradePrice: null,
    };
    walletBalance -= entryFee;
    openPositions.push(position);
    trades.push(position);
    latestMarks.set(position.marketSymbol, position.entry);
    signalRecords.set(signal.id, { ...signal, status: 'OPENED', reason: null, tradeId: id, executionTime: fillTime, executionPrice: fillPrice });
    eventLog.push({ time: fillTime, type: 'ENTRY', symbol: signal.requestedSymbol, tradeId: id, amount: -entryFee, balanceAfter: walletBalance, note: `entry fee; ${notional.toFixed(8)} USDT notional; source signal ${iso(signal.entryTime)}` });
  };

  for (let time = WINDOW_START; time <= WINDOW_END; time += MINUTE) {
    const sameTimeSignals = [...(signalsByMinute.get(time) ?? [])].sort((a, b) =>
      COINS.findIndex((coin) => coin.marketSymbol === a.marketSymbol) - COINS.findIndex((coin) => coin.marketSymbol === b.marketSymbol));
    if (is15mClose(time)) {
      const { ready, waiting } = takeQueuedSignals(pendingSignals, openPositions.length);
      pendingSignals.length = 0;
      pendingSignals.push(...waiting);
      for (const signal of ready) processSignal(signal, time, closeAt15m(signal.marketSymbol, time));
      for (const signal of sameTimeSignals) {
        if (hasFreeSlot(openPositions.length)) {
          processSignal(signal, time, signal.entry);
        } else {
          pendingSignals.push(signal);
          signalRecords.set(signal.id, {
            ...signal,
            status: 'QUEUED',
            reason: 'Queued FIFO; will be filled at the first later 15m close when a slot is available',
            tradeId: null,
            executionTime: null,
            executionPrice: null,
          });
        }
      }
    }
    if (time === WINDOW_END || openPositions.length === 0) {
      const endingMarks = new Map(openPositions.map((position) => [position.marketSymbol, latestMarks.get(position.marketSymbol) ?? position.lastMark]));
      const metrics = portfolioMetrics(walletBalance, openPositions, endingMarks);
      equityPeak = Math.max(equityPeak, metrics.equity);
      if (equityPeak > 0) maxDrawdown = Math.max(maxDrawdown, (equityPeak - metrics.equity) / equityPeak);
      continue;
    }

    const activeAtMinuteStart = [...openPositions];
    const bundles = await Promise.all(activeAtMinuteStart.map((position) => getMinuteBundleSafe(position.marketSymbol, time)));
    const bundleByTrade = new Map(activeAtMinuteStart.map((position, index) => [position.id, bundles[index]]));
    for (let index = 0; index < bundles.length; index++) {
      const position = activeAtMinuteStart[index];
      const bundle = bundles[index];
      if (!position || !bundle) throw new Error(`Missing active position or candle while saving evidence at ${iso(time)}`);
      executionEvidence.set(`${position.marketSymbol}:${bundle.time}`, { requestedSymbol: position.requestedSymbol, marketSymbol: position.marketSymbol, bundle });
    }

    const exitEvents: { position: TradeRecord; exit: ExitResult }[] = [];
    for (const position of activeAtMinuteStart) {
      const bundle = bundleByTrade.get(position.id);
      if (!bundle) throw new Error(`${position.id}: missing paired 1m data at ${iso(time)}`);
      const exit = await resolveMinuteExit(position, bundle.last, time);
      if (exit) exitEvents.push({ position, exit });
      latestMarks.set(position.marketSymbol, bundle.mark.close);
      position.lastMark = bundle.mark.close;
    }

    type OrderedEvent =
      | { time: number; kind: 'FUNDING'; coin: Coin; funding: FundingRate }
      | { time: number; kind: 'EXIT'; position: TradeRecord; exit: ExitResult };
    const orderedEvents: OrderedEvent[] = [];
    for (const { coin, funding } of fundingByMinute.get(time) ?? []) {
      orderedEvents.push({ time: Number(funding.fundingTime), kind: 'FUNDING', coin, funding });
    }
    for (const event of exitEvents) orderedEvents.push({ time: event.exit.time, kind: 'EXIT', position: event.position, exit: event.exit });
    orderedEvents.sort((left, right) => left.time - right.time || (left.kind === right.kind ? 0 : left.kind === 'FUNDING' ? -1 : 1));

    for (const event of orderedEvents) {
      if (event.kind === 'FUNDING') {
        const rate = Number(event.funding.fundingRate);
        const markPrice = Number(event.funding.markPrice);
        for (const position of [...openPositions]) {
          if (position.marketSymbol !== event.coin.marketSymbol || position.entryTime >= event.time) continue;
          const direction = position.side === 'LONG' ? 1 : -1;
          const payment = -direction * rate * markPrice * position.quantity;
          walletBalance += payment;
          position.fundingNet += payment;
          eventLog.push({ time: event.time, type: 'FUNDING', symbol: position.requestedSymbol, tradeId: position.id, amount: payment, balanceAfter: walletBalance, note: `rate ${rate}` });
        }
      } else {
        const index = openPositions.findIndex((position) => position.id === event.position.id);
        if (index < 0) continue;
        const closed = closePosition(event.position, event.exit.time, event.exit.price, event.exit.reason, walletBalance, null, {
          id: event.exit.aggregateTradeId,
          price: event.exit.aggregateTradePrice,
          time: event.exit.time,
        });
        walletBalance = closed.balance;
        openPositions.splice(index, 1);
        const tradeIndex = trades.findIndex((trade) => trade.id === closed.trade.id);
        if (tradeIndex >= 0) trades[tradeIndex] = closed.trade;
        eventLog.push({ time: event.exit.time, type: event.exit.reason, symbol: event.position.requestedSymbol, tradeId: event.position.id, amount: closed.trade.net ?? 0, balanceAfter: walletBalance, note: `price ${event.exit.price}` });
      }
    }

    if (openPositions.length > 0) {
      const priceMap = new Map<string, number>();
      for (const position of openPositions) {
        const mark = latestMarks.get(position.marketSymbol);
        if (!mark || !(mark > 0)) throw new Error(`${position.marketSymbol}: no mark price at ${iso(time)}`);
        priceMap.set(position.marketSymbol, mark);
      }
      const metrics = portfolioMetrics(walletBalance, openPositions, priceMap);
      if (isCrossLiquidated(metrics)) {
        const activeIds = openPositions.map((position) => position.id);
        const activeSymbols = openPositions.map((position) => position.requestedSymbol);
        for (const position of [...openPositions]) {
          const mark = priceMap.get(position.marketSymbol);
          if (!mark) throw new Error(`${position.marketSymbol}: missing mark price during cross liquidation`);
          const closed = closePosition(position, time + MINUTE, mark, 'LIQUIDATED', walletBalance, time);
          walletBalance = closed.balance;
          const index = trades.findIndex((trade) => trade.id === position.id);
          if (index >= 0) trades[index] = closed.trade;
          eventLog.push({ time: time + MINUTE, type: 'LIQUIDATION', symbol: position.requestedSymbol, tradeId: position.id, amount: closed.trade.net ?? 0, balanceAfter: walletBalance, note: 'Shared account equity at 1m mark close was at or below 0.5% maintenance margin' });
        }
        openPositions.length = 0;
        liquidationEvents.push({
          time: time + MINUTE,
          tradeIds: activeIds,
          symbols: activeSymbols,
          equityBefore: metrics.equity,
          maintenanceMargin: metrics.maintenanceMargin,
          balanceAfter: walletBalance,
        });
      }
    }
    const endingMarks = new Map(openPositions.map((position) => [position.marketSymbol, latestMarks.get(position.marketSymbol) ?? position.lastMark]));
    const endingMetrics = portfolioMetrics(walletBalance, openPositions, endingMarks);
    equityPeak = Math.max(equityPeak, endingMetrics.equity);
    if (equityPeak > 0) maxDrawdown = Math.max(maxDrawdown, (equityPeak - endingMetrics.equity) / equityPeak);
  }

  const openTradeIds = new Set(openPositions.map((position) => position.id));
  const closedTrades = trades.filter((trade) => !openTradeIds.has(trade.id));
  const markMap = new Map(openPositions.map((position) => [position.marketSymbol, latestMarks.get(position.marketSymbol) ?? position.lastMark]));
  const endingMetrics = portfolioMetrics(walletBalance, openPositions, markMap);
  const finalEquity = endingMetrics.equity;
  const wins = closedTrades.filter((trade) => Number(trade.net) > 0);
  const losses = closedTrades.filter((trade) => Number(trade.net) < 0);
  const neutral = closedTrades.filter((trade) => Number(trade.net) === 0);
  const totalGrossProfit = sum(closedTrades.map((trade) => Math.max(0, trade.gross ?? 0)));
  const totalGrossLoss = sum(closedTrades.map((trade) => Math.min(0, trade.gross ?? 0) * -1));
  const totalEntryFees = sum(trades.map((trade) => trade.entryFee));
  const totalExitFees = sum(closedTrades.map((trade) => trade.exitFee));
  const totalFees = totalEntryFees + totalExitFees;
  const totalFundingPaidNet = sum(trades.map((trade) => trade.fundingNet));
  const totalNet = finalEquity - RULES.startingBalance;
  const tradeDurations = closedTrades.map((trade) => trade.durationMinutes ?? 0);
  const sortedClosed = [...closedTrades].sort((a, b) => (a.exitTime ?? 0) - (b.exitTime ?? 0));
  const coinSummary = COINS.map((coin) => {
    const coinTrades = trades.filter((trade) => trade.marketSymbol === coin.marketSymbol);
    const coinClosed = coinTrades.filter((trade) => trade.exitReason !== 'OPEN');
    const coinOpenContribution = sum(coinTrades.filter((trade) => trade.exitReason === 'OPEN').map((trade) =>
      grossPnl(trade.side, trade.entry, trade.lastMark, trade.quantity) - trade.entryFee + trade.fundingNet));
    const coinWins = coinClosed.filter((trade) => Number(trade.net) > 0).length;
    return {
      requestedSymbol: coin.requestedSymbol,
      marketSymbol: coin.marketSymbol,
      displayDivisor: coin.displayDivisor,
      signals: allSignals.filter((signal) => signal.marketSymbol === coin.marketSymbol).length,
      skippedSignals: [...signalRecords.values()].filter((signal) => signal.marketSymbol === coin.marketSymbol && signal.status === 'SKIPPED').length,
      queuedSignals: [...signalRecords.values()].filter((signal) => signal.marketSymbol === coin.marketSymbol && signal.status === 'QUEUED').length,
      totalTrades: coinTrades.length,
      openTrades: coinTrades.filter((trade) => trade.exitReason === 'OPEN').length,
      wins: coinWins,
      losses: coinClosed.filter((trade) => Number(trade.net) < 0).length,
      stopLossHits: coinClosed.filter((trade) => trade.exitReason === 'STOP LOSS').length,
      takeProfitHits: coinClosed.filter((trade) => trade.exitReason === 'TAKE PROFIT').length,
      liquidatedPositions: coinClosed.filter((trade) => trade.exitReason === 'LIQUIDATED').length,
      winRatePct: percent(coinWins, coinClosed.length),
      netPnl: round(sum(coinClosed.map((trade) => trade.net ?? 0)) + coinOpenContribution, 8),
      tradingFees: round(sum(coinTrades.map((trade) => trade.entryFee + trade.exitFee)), 8),
      fundingNet: round(sum(coinTrades.map((trade) => trade.fundingNet)), 8),
    };
  });
  const summary = {
    periodStart: iso(WINDOW_START),
    periodEnd: iso(WINDOW_END),
    periodDays: 365,
    timeframe: '15m',
    requestedCoinCount: 15,
    listedCoinCount: COINS.length,
    coinCountDiscrepancy: 'The plan says 15 coins but lists 14 symbols; all 14 listed symbols were tested, with no 15th invented.',
    startBalance: RULES.startingBalance,
    finalBalance: round(walletBalance, 8),
    finalEquity: round(finalEquity, 8),
    totalTrades: trades.length,
    totalSignals: allSignals.length,
    openedSignals: trades.length,
    skippedSignals: [...signalRecords.values()].filter((signal) => signal.status === 'SKIPPED').length,
    pendingSignals: pendingSignals.length,
    wins: wins.length,
    losses: losses.length,
    breakevenTrades: neutral.length,
    stopLossHits: closedTrades.filter((trade) => trade.exitReason === 'STOP LOSS').length,
    takeProfitHits: closedTrades.filter((trade) => trade.exitReason === 'TAKE PROFIT').length,
    liquidatedPositions: closedTrades.filter((trade) => trade.exitReason === 'LIQUIDATED').length,
    liquidationEvents: liquidationEvents.length,
    openTrades: openPositions.length,
    longTrades: trades.filter((trade) => trade.side === 'LONG').length,
    shortTrades: trades.filter((trade) => trade.side === 'SHORT').length,
    winRatePct: percent(wins.length, closedTrades.length),
    grossProfit: round(totalGrossProfit, 8),
    grossLoss: round(totalGrossLoss, 8),
    totalGrossPnl: round(totalGrossProfit - totalGrossLoss, 8),
    entryFees: round(totalEntryFees, 8),
    exitFees: round(totalExitFees, 8),
    totalTradingFees: round(totalFees, 8),
    fundingNet: round(totalFundingPaidNet, 8),
    totalNetPnl: round(totalNet, 8),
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
    signalPrice: formatPrice(trade.signalPrice, trade.displayDivisor),
    entry: formatPrice(trade.entry, trade.displayDivisor),
    stop: formatPrice(trade.stop, trade.displayDivisor),
    target: formatPrice(trade.target, trade.displayDivisor),
    exitPrice: formatPrice(trade.exitPrice, trade.displayDivisor),
    signalContractPrice: trade.signalPrice,
    entryContractPrice: trade.entry,
    stopContractPrice: trade.stop,
    targetContractPrice: trade.target,
    exitContractPrice: trade.exitPrice,
    quantity: round(trade.quantity, 12),
    margin: round(trade.margin, 10),
    notional: round(trade.notional, 10),
    entryFee: round(trade.entryFee, 10),
    exitFee: round(trade.exitFee, 10),
    fundingNet: round(trade.fundingNet, 10),
    gross: trade.gross === null ? null : round(trade.gross, 10),
    net: trade.net === null ? null : round(trade.net, 10),
    lastMark: formatPrice(trade.lastMark, trade.displayDivisor),
  }));
  const serializedSignals = [...signalRecords.values()].sort((a, b) => a.entryTime - b.entryTime || a.requestedSymbol.localeCompare(b.requestedSymbol)).map((signal) => ({
    ...signal,
    executionPrice: formatPrice(signal.executionPrice, signal.displayDivisor),
    entry: formatPrice(signal.entry, signal.displayDivisor),
    stop: formatPrice(signal.stop, signal.displayDivisor),
    target: formatPrice(signal.target, signal.displayDivisor),
    signalContractPrice: signal.entry,
    executionContractPrice: signal.executionPrice,
    entryContractPrice: signal.entry,
    stopContractPrice: signal.stop,
    targetContractPrice: signal.target,
  }));

  const tradeHeaders = ['trade_id', 'signal_id', 'coin', 'market_contract', 'side', 'signal_time_utc', 'signal_price', 'entry_time_utc', 'entry_price', 'stop_price', 'target_price', 'margin_usd', 'notional_usd', 'leverage', 'quantity_contracts', 'entry_fee_usd', 'exit_time_utc', 'exit_price', 'exit_reason', 'gross_pnl_usd', 'exit_fee_usd', 'funding_net_usd', 'net_pnl_usd', 'duration_minutes', 'last_mark', 'exit_agg_trade_id', 'exit_agg_trade_price'];
  const tradesCsv = csv(tradeHeaders, serializedTrades.map((trade) => [
    trade.id, trade.signalId, trade.requestedSymbol, trade.marketSymbol, trade.side, iso(trade.signalTime), trade.signalPrice, iso(trade.entryTime),
    trade.entry, trade.stop, trade.target, trade.margin, trade.notional, RULES.leverage, trade.quantity, trade.entryFee,
    trade.exitTime === null ? '' : iso(trade.exitTime), trade.exitPrice, trade.exitReason, trade.gross, trade.exitFee, trade.fundingNet,
    trade.net, trade.durationMinutes, trade.lastMark, trade.exitAggTradeId, trade.exitAggTradePrice,
  ]));
  const signalsCsv = csv(['signal_id', 'coin', 'market_contract', 'signal_bar_open_utc', 'signal_time_utc', 'signal_price', 'execution_time_utc', 'execution_price', 'side', 'stop_price', 'target_price', 'status', 'reason', 'trade_id'], serializedSignals.map((signal) => [
    signal.id, signal.requestedSymbol, signal.marketSymbol, iso(signal.signalBarOpen), iso(signal.entryTime), signal.entry, signal.executionTime === null ? '' : iso(signal.executionTime), signal.executionPrice,
    signal.side, signal.stop, signal.target, signal.status, signal.reason, signal.tradeId,
  ]));
  const coinCsv = csv(['coin', 'market_contract', 'signals', 'skipped_signals', 'queued_at_cutoff', 'trades', 'open', 'wins', 'losses', 'stop_loss_hits', 'take_profit_hits', 'liquidated_positions', 'win_rate_pct', 'net_pnl_usd', 'trading_fees_usd', 'funding_net_usd'], coinSummary.map((coin) => [
    coin.requestedSymbol, coin.marketSymbol, coin.signals, coin.skippedSignals, coin.queuedSignals, coin.totalTrades, coin.openTrades, coin.wins, coin.losses,
    coin.stopLossHits, coin.takeProfitHits, coin.liquidatedPositions, coin.winRatePct, coin.netPnl, coin.tradingFees, coin.fundingNet,
  ]));
  const eventsCsv = csv(['time_utc', 'type', 'coin', 'trade_id', 'amount_usd', 'balance_after_usd', 'note'], eventLog.sort((a, b) => a.time - b.time).map((event) => [
    iso(event.time), event.type, event.symbol, event.tradeId, round(event.amount, 10), round(event.balanceAfter, 10), event.note,
  ]));
  const evidenceCsv = csv(['time_utc', 'coin', 'market_contract', 'last_open', 'last_high', 'last_low', 'last_close', 'mark_open', 'mark_high', 'mark_low', 'mark_close'], [...executionEvidence.values()].sort((a, b) => a.bundle.time - b.bundle.time || a.marketSymbol.localeCompare(b.marketSymbol)).map((record) => [
    iso(record.bundle.time), record.requestedSymbol, record.marketSymbol,
    record.bundle.last.open, record.bundle.last.high, record.bundle.last.low, record.bundle.last.close,
    record.bundle.mark.open, record.bundle.mark.high, record.bundle.mark.low, record.bundle.mark.close,
  ]));
  await writeGzip(join(DATA_DIR, 'execution-1m.csv.gz'), evidenceCsv);
  await writeFile(join(ROOT, 'trades.csv'), tradesCsv);
  await writeFile(join(ROOT, 'signals.csv'), signalsCsv);
  await writeFile(join(ROOT, 'coin-summary.csv'), coinCsv);
  await writeFile(join(ROOT, 'account-events.csv'), eventsCsv);

  const manifest = {
    source: 'Binance USD-M Futures',
    candleInterval: '15m',
    executionIntervals: ['1m trade-price klines', '1m mark-price klines', 'timestamped Binance aggregate trades from official daily archives for historical touched SL/TP minutes, with recent API fallback'],
    periodStart: iso(WINDOW_START),
    periodEnd: iso(WINDOW_END),
    dataStartWithWarmup: iso(DATA_START),
    expected15mBarsPerCoin: (WINDOW_END - DATA_START) / TF,
    window15mBars: ANALYSIS_BARS,
    sourceSha256: sourceHash,
    sourceRuntimeShim: 'PineTS nested request.security re-evaluates the timeframe guard; the guard was removed only in the runtime copy because the 15m chart inputs satisfy it. The original source remains byte-identical.',
    historyWindowShim: 'The analysis cap was widened only to 40,000 so the original inRange gate can cover 35,040 bars; all entry/SL/TP conditions and defaults remain unchanged.',
    candleDataSha256ByMarketSymbol: dataHash,
    monthlyArchiveFiles: archiveManifest.sort((a, b) => a.url.localeCompare(b.url)),
    dailyAggregateTradeArchiveFiles: tradeArchiveManifest.sort((a, b) => a.url.localeCompare(b.url)),
    minutePageSha256: Object.fromEntries([...minutePageHashes.entries()].sort(([a], [b]) => a.localeCompare(b))),
    aggregateTradeSha256: Object.fromEntries([...aggregateHashes.entries()].sort(([a], [b]) => a.localeCompare(b))),
    fundingRateCountByMarketSymbol: Object.fromEntries(fundingRows.map(({ coin, rows }) => [coin.marketSymbol, rows.length])),
    usedMinuteCandles: executionEvidence.size,
    aggregateTradeMinutes: aggregateHashes.size,
    outputSha256: {
      tradesCsv: sha256(tradesCsv),
      signalsCsv: sha256(signalsCsv),
      coinSummaryCsv: sha256(coinCsv),
      accountEventsCsv: sha256(eventsCsv),
    },
  };
  await writeFile(join(ROOT, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  const result = {
    study: 'prompt-86 CRT + HTF Zones',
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
        tpSlMethod: 'Dynamic',
        dynamicRisk: 'High (8 × ATR(50) stop; target = 0.39 × stop distance)',
      },
    },
    coins: coinSummary,
    trades: serializedTrades,
    signals: serializedSignals,
    liquidations: liquidationEvents.map((event) => ({ ...event, time: iso(event.time) })),
    accountEvents: eventLog.sort((a, b) => a.time - b.time).map((event) => ({ ...event, time: iso(event.time) })),
    assumptions: [
      'The plan claims 15 coins but lists 14; exactly those 14 were tested. PEPEUSDT and SHIBUSDT use Binance 1000PEPEUSDT and 1000SHIBUSDT contracts, with displayed prices divided by 1,000 and all P&L calculated in native contract units.',
      'Signals are evaluated at confirmed 15m closes and simultaneous new signals use the plan coin order. Signals received while both slots are occupied are queued FIFO and filled at the first later 15m close with an available slot; queued fills use that later candle close while preserving the original Pine stop and target. Stop/target checks begin only after the delayed fill because the signal was not yet an open position. The plan does not define a queued fill price, so this is an explicit assumption. Any signals still queued at cutoff remain listed as pending.',
      'Cross liquidation uses wallet balance plus all open-position unrealized P&L at paired 1m mark-price closes; synthetic maintenance is 0.5% of open marked notional. The requested 10x leverage is simulated for research only; no live orders are placed.',
      'Entry and exit commissions use a standard 0.05% taker rate per side; actual historical funding rates and Binance funding mark prices are applied. No slippage, minimum-order restriction, or extra liquidation penalty is modeled.',
      'The indicator specifies exact stop/target prices. Any 1m candle touching either level is checked against timestamped Binance aggregate trades; historical minutes use Binance official daily archive files and recent minutes use the public API. When both levels are touched, the first qualifying aggregate trade determines the result. A missing or contradictory trade tape stops the run instead of guessing.',
      'Liquidation is confirmed only when shared equity at the 1m mark close is at or below maintenance. This avoids inferring an intraminute mark-price order that the available historical mark candles do not reveal; brief wick-only breaches are a known limitation.',
      'A fast move beyond maintenance by the 1m mark close can leave a small negative paper balance; no bankruptcy-price or insurance-fund cap is modeled. Any such residual is a simulation overrun, not real debt.',
      'Maximum drawdown is sampled from 1m mark closes; brief intraminute equity excursions are not included.',
      'Trades still open at the cutoff remain open. Final main balance is wallet cash; final equity also includes unrealized P&L on open positions.',
      'The provided Pine file is preserved byte-for-byte. The local PineTS execution copy removes only the chart-timeframe validation block that is incorrectly re-entered inside nested request.security contexts and widens the historical-bar cap to cover the required year; no CRT, entry, stop, or target conditions were changed.',
      'PineTS receives the actual 15m chart candles plus separate UTC-aligned 1h/4h candles for request.security; the old provider that repeated 15m bars across requested timeframes is no longer used.',
      'PineTS output is a local interpreter replay, not an independent TradingView export. No matching TradingView alert export was provided for bar-by-bar certification.',
    ],
    dataManifest: manifest,
    pineWarningSamples: warningSamples,
  };
  await writeFile(join(ROOT, 'result.json'), JSON.stringify(result, null, 2) + '\n');
  const dashboardData = { summary, settings: result.settings, coins: coinSummary, trades: serializedTrades, signals: serializedSignals, assumptions: result.assumptions };
  await writeFile(join(ROOT, 'dashboard.json'), JSON.stringify(dashboardData, null, 2) + '\n');
  await writeFile(join(ROOT, 'report.md'), buildReport(result));
  console.log(`Completed: ${summary.totalSignals} signals, ${summary.totalTrades} opened trades, ending equity $${summary.finalEquity}`);
}

function buildReport(result: {
  summary: Record<string, unknown>;
  settings: {
    mainBalanceStart: number;
    marginFractionOfCurrentWallet: number;
    leverage: number;
    maxOpenPositions: number;
    sharedCrossCollateral: boolean;
    takerFeePerSide: number;
    syntheticMaintenanceRate: number;
    indicatorDefaults: Record<string, unknown>;
  };
  coins: Record<string, unknown>[];
  trades: Record<string, unknown>[];
  signals: Record<string, unknown>[];
  liquidations: Record<string, unknown>[];
  assumptions: string[];
  dataManifest: Record<string, unknown>;
  pineWarningSamples: string[];
}): string {
  const s = result.summary;
  const coinRows = result.coins.map((coin) => [
    String(coin['requestedSymbol']), String(coin['marketSymbol']), String(coin['signals']), String(coin['totalTrades']), String(coin['wins']),
    String(coin['losses']), String(coin['stopLossHits']), String(coin['takeProfitHits']), String(coin['liquidatedPositions']), String(coin['queuedSignals']),
    coin['winRatePct'] === null ? '—' : `${coin['winRatePct']}%`, `$${Number(coin['netPnl']).toFixed(4)}`,
  ]);
  const tradesTable = result.trades.map((trade) => [
    String(trade['id']), String(trade['requestedSymbol']), String(trade['side']), iso(Number(trade['signalTime'])), String(trade['signalPrice']),
    String(trade['entryTime'] ? iso(Number(trade['entryTime'])) : '—'), String(trade['entry']), String(trade['stop']), String(trade['target']), String(trade['exitReason']),
    trade['exitTime'] ? iso(Number(trade['exitTime'])) : '—', trade['exitPrice'] === null ? '—' : String(trade['exitPrice']),
    trade['net'] === null ? '—' : `$${Number(trade['net']).toFixed(5)}`,
  ]);
  const signalsTable = result.signals.map((signal) => [
    String(signal['requestedSymbol']), String(signal['side']), iso(Number(signal['entryTime'])), String(signal['entry']),
    signal['executionTime'] === null ? '—' : iso(Number(signal['executionTime'])), signal['executionPrice'] === null ? '—' : String(signal['executionPrice']),
    String(signal['stop']), String(signal['target']), String(signal['status']), String(signal['reason'] ?? '—'),
  ]);
  const table = (headers: string[], rows: string[][]) => [
    `| ${headers.join(' | ')} |`,
    `| ${headers.map(() => '---').join(' | ')} |`,
    ...rows.map((row) => `| ${row.map((cell) => cell.replaceAll('|', '\\|')).join(' | ')} |`),
  ].join('\n');
  const defaults = Object.entries(result.settings.indicatorDefaults).map(([key, value]) => `- **${key}:** ${String(value)}`).join('\n');
  const accountRows = [
    ['Starting main balance', `$${result.settings.mainBalanceStart.toFixed(2)}`],
    ['Margin per entry', `${(result.settings.marginFractionOfCurrentWallet * 100).toFixed(2)}% of current main balance`],
    ['Simulated leverage', `${result.settings.leverage}x`],
    ['Maximum simultaneous trades', String(result.settings.maxOpenPositions)],
    ['Cross collateral', result.settings.sharedCrossCollateral ? 'Full main balance shared across open trades' : 'Not shared'],
    ['Taker fee assumption', `${(result.settings.takerFeePerSide * 100).toFixed(3)}% per side`],
    ['Synthetic maintenance rate', `${(result.settings.syntheticMaintenanceRate * 100).toFixed(2)}% of marked notional`],
  ];
  const accountSettingsTable = table(['Setting', 'Value'], accountRows);
  const assumptions = result.assumptions.map((item) => `- ${item}`).join('\n');
  const liquidationRows = result.liquidations.map((event) => `| ${event['time']} | ${String(event['symbols'])} | $${Number(event['equityBefore']).toFixed(5)} | $${Number(event['maintenanceMargin']).toFixed(5)} | $${Number(event['balanceAfter']).toFixed(5)} |`);
  const liquidationTable = liquidationRows.length
    ? ['| Time UTC | Positions | Equity before | Maintenance | Balance after |', '| --- | --- | ---: | ---: | ---: |', ...liquidationRows].join('\n')
    : 'No confirmed shared-margin liquidation events.';
  const warnings = result.pineWarningSamples.length ? result.pineWarningSamples.map((warning) => `- ${warning}`).join('\n') : 'No PineTS runtime warnings were returned.';
  return `# CRT + HTF Zones — 1-Year Binance USD-M Backtest (10x)

**Period:** ${s['periodStart']} to ${s['periodEnd']} UTC

**Chart:** 15-minute USD-M perpetual candles

**Status:** Historical research only; no live strategy, orders, worker, Telegram, or stored trade history was changed.

## Results

| Metric | Result |
| --- | ---: |
| Starting main balance | $${Number(s['startBalance']).toFixed(4)} |
| Final main balance (cash) | $${Number(s['finalBalance']).toFixed(8)} |
| Final equity (includes open P&L) | $${Number(s['finalEquity']).toFixed(8)} |
| Total confirmed signals | ${s['totalSignals']} |
| Trades opened | ${s['totalTrades']} |
| Signals queued at cutoff | ${s['pendingSignals']} |
| Signals skipped because the main balance was non-positive | ${s['skippedSignals']} |
| Winning / losing / breakeven closed trades | ${s['wins']} / ${s['losses']} / ${s['breakevenTrades']} |
| Stop-loss / take-profit exits | ${s['stopLossHits']} / ${s['takeProfitHits']} |
| Liquidated positions / liquidation events | ${s['liquidatedPositions']} / ${s['liquidationEvents']} |
| LONG / SHORT entries | ${s['longTrades']} / ${s['shortTrades']} |
| Win rate | ${s['winRatePct'] === null ? '—' : `${s['winRatePct']}%`} |
| Gross profit / gross loss | $${Number(s['grossProfit']).toFixed(6)} / $${Number(s['grossLoss']).toFixed(6)} |
| Trading fees (entry + exit) | $${Number(s['totalTradingFees']).toFixed(6)} |
| Net funding received / paid | $${Number(s['fundingNet']).toFixed(6)} |
| Net P&L at cutoff | $${Number(s['totalNetPnl']).toFixed(8)} |
| Maximum drawdown | ${s['maxDrawdownPct']}% |
| Longest win / loss streak | ${s['maxConsecutiveWins']} / ${s['maxConsecutiveLosses']} |
| Average net per closed trade | $${Number(s['averageNetPerClosedTrade']).toFixed(6)} |
| Average closed-trade duration | ${s['averageDurationMinutes'] === null ? '—' : `${s['averageDurationMinutes']} minutes`} |
| Open positions at cutoff | ${s['openTrades']} |

**Important:** ${String(s['coinCountDiscrepancy'])}

${Number(s['finalBalance']) < 0 ? `**Closeout caveat:** The 1m mark-close assumption left $${Math.abs(Number(s['finalBalance'])).toFixed(8)} of negative paper cash after liquidation. No bankruptcy-price or insurance-fund cap is modeled; this is not real debt.` : ''}

## Account settings

${accountSettingsTable}

## Coin-by-coin results

${table(['Coin', 'Binance contract', 'Signals', 'Trades', 'Wins', 'Losses', 'Stops', 'Targets', 'Liquidated', 'Queued', 'Win rate', 'Net P&L'], coinRows)}

## Indicator settings used

${defaults}

## Trade ledger

${table(['ID', 'Coin', 'Side', 'Signal UTC', 'Signal price', 'Fill UTC', 'Fill price', 'SL', 'TP', 'Exit', 'Exit UTC', 'Exit price', 'Net'], tradesTable)}

## Signals and queued entries

${table(['Coin', 'Side', 'Signal UTC', 'Signal price', 'Fill UTC', 'Fill price', 'SL', 'TP', 'Status', 'Reason'], signalsTable)}

## Shared-margin liquidations

${liquidationTable}

## Data validation and interpreter notes

- 15m candles were sourced from Binance's official USD-M monthly archives, with the current partial month from Binance's public USD-M kline endpoint. Every expected timestamp was checked for gaps, duplicates, valid OHLC relationships, and full coverage including 2,500 warm-up bars.
- 1m trade-price and mark-price candles were fetched only while a position was open. If a 1m candle touched a stop or target, timestamped aggregate trades were checked in ID/time order; a disagreement halts the run rather than inventing event order.
- Historical aggregate trades came from Binance's official daily UM archive files because its live API restricts timestamp searches to the most recent two days. The report manifest records each archive URL and SHA-256 hash.
- Actual historical funding rates and funding mark prices were applied while positions were open.
- The original Pine upload is preserved unchanged. PineTS ran a research-only copy with the 15m chart guard bypassed inside nested \`request.security\` contexts and the historical cap extended to ${ANALYSIS_BARS.toLocaleString()} bars. Only output plots were appended for extracting the indicator's own entry, SL and TP series.
- The Pine source sets a 3,000-bar default and a 20,000-bar maximum. The cap was widened to 40,000 in the research copy solely so the user-requested 35,040-bar year could be evaluated without resetting indicator state between chunks. All CRT, entry, SL, and TP formulas remain unchanged.
- Local PineTS execution is not independent TradingView certification. No TradingView-exported alert list was supplied to compare every signal.

### Interpreter warnings

${warnings}

## Assumptions and limitations

${assumptions}

## Files

- \`trades.csv\`: all opened positions, levels, fees, funding, exits, and open positions at cutoff.
- \`signals.csv\`: every confirmed signal, including any skipped for full slots.
- \`coin-summary.csv\`: performance for each of the 14 listed coins.
- \`account-events.csv\`: timestamped entries, funding, exits, and liquidations.
- \`manifest.json\`: source, candle, archive, execution-page, aggregate-trade, and output hashes.
`;
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.stack ?? error.message : error);
  process.exitCode = 1;
});