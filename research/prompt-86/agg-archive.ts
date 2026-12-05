export interface AggregateTrade {
  id: number;
  time: number;
  price: number;
}

export interface ByteRange {
  start: number;
  end: number;
}

const MINUTE_MS = 60_000;

function parseTradeLine(line: string): AggregateTrade {
  const fields = line.split(',');
  const id = Number(fields[0]);
  const price = Number(fields[1]);
  const time = Number(fields[5]);
  if (fields.length < 7 || !Number.isSafeInteger(id) || !(price > 0) || !Number.isFinite(time)) {
    throw new Error('Binance aggregate-trade archive contains an invalid row');
  }
  return { id, time, price };
}

export function indexDailyAggregateTrades(data: Buffer): Map<number, ByteRange> {
  const ranges = new Map<number, ByteRange>();
  let lineStart = 0;
  let previousTime = -Infinity;
  let previousId = -1;

  while (lineStart < data.length) {
    const newline = data.indexOf(10, lineStart);
    const lineEnd = newline < 0 ? data.length : newline;
    if (lineEnd > lineStart) {
      const line = data.toString('utf8', lineStart, lineEnd).replace(/\r$/, '');
      if (!line.startsWith('agg_trade_id,')) {
        const trade = parseTradeLine(line);
        if (trade.time < previousTime || trade.id <= previousId) {
          throw new Error('Binance aggregate-trade archive is not in chronological ID order');
        }
        previousTime = trade.time;
        previousId = trade.id;
        const minute = Math.floor(trade.time / MINUTE_MS) * MINUTE_MS;
        const existing = ranges.get(minute);
        ranges.set(minute, { start: existing?.start ?? lineStart, end: lineEnd });
      }
    }
    lineStart = newline < 0 ? data.length : newline + 1;
  }

  if (ranges.size === 0) throw new Error('Binance aggregate-trade archive contains no trades');
  return ranges;
}

export function aggregateTradesForMinute(data: Buffer, range: ByteRange | undefined, minute: number): AggregateTrade[] {
  if (!range) return [];
  const csv = data.toString('utf8', range.start, range.end).trimEnd();
  if (!csv) return [];
  const trades = csv.split('\n').map((line) => parseTradeLine(line.replace(/\r$/, '')));
  if (trades.some((trade) => Math.floor(trade.time / MINUTE_MS) * MINUTE_MS !== minute)) {
    throw new Error('Indexed Binance archive range contains a trade from another minute');
  }
  return trades;
}