import { describe, expect, it } from 'bun:test';
import { aggregateTradesForMinute, indexDailyAggregateTrades } from './agg-archive';

const sample = Buffer.from([
  'agg_trade_id,price,quantity,first_trade_id,last_trade_id,transact_time,is_buyer_maker',
  '10,1.25,2,10,10,60001,true',
  '11,1.26,3,11,11,60030,false',
  '12,1.27,1,12,12,120000,true',
].join('\n'));

describe('prompt-86 Binance daily aggregate-trade archive reader', () => {
  it('indexes and returns every trade in the requested minute in source order', () => {
    const ranges = indexDailyAggregateTrades(sample);
    expect(aggregateTradesForMinute(sample, ranges.get(60_000), 60_000)).toEqual([
      { id: 10, time: 60_001, price: 1.25 },
      { id: 11, time: 60_030, price: 1.26 },
    ]);
    expect(aggregateTradesForMinute(sample, ranges.get(120_000), 120_000)).toEqual([
      { id: 12, time: 120_000, price: 1.27 },
    ]);
  });

  it('returns an empty result for a minute absent from the archive', () => {
    const ranges = indexDailyAggregateTrades(sample);
    expect(aggregateTradesForMinute(sample, ranges.get(180_000), 180_000)).toEqual([]);
  });

  it('rejects rows that are not in chronological aggregate-trade ID order', () => {
    const invalid = Buffer.from([
      'agg_trade_id,price,quantity,first_trade_id,last_trade_id,transact_time,is_buyer_maker',
      '11,1.25,2,11,11,60001,true',
      '10,1.26,3,10,10,60030,false',
    ].join('\n'));
    expect(() => indexDailyAggregateTrades(invalid)).toThrow('not in chronological ID order');
  });
});