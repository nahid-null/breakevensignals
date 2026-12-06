import { describe, expect, it } from 'bun:test';
import {
  exitTouches,
  hasFreeSlot,
  isCrossLiquidated,
  marginFor,
  notionalFor,
  normalizeBinanceKlineTimestamp,
  portfolioMetrics,
  quantityFor,
  resolveCandleExit,
  RULES,
  tradingFee,
  type PositionRisk,
} from './rules';

describe('prompt-87 Spot research account rules', () => {
  it('uses exactly 15% of the latest main balance for each new position', () => {
    expect(RULES.startingBalance).toBe(10);
    expect(RULES.marginRate).toBe(0.15);
    expect(marginFor(10)).toBe(1.5);
    expect(marginFor(12)).toBeCloseTo(1.8, 12);
    expect(marginFor(8)).toBeCloseTo(1.2, 12);
  });

  it('uses exactly 10x leverage to size each position', () => {
    expect(RULES.leverage).toBe(10);
    expect(notionalFor(1.5)).toBe(15);
    expect(quantityFor(1.5, 100)).toBe(0.15);
  });

  it('allows exactly two simultaneous positions', () => {
    expect(RULES.maxSlots).toBe(2);
    expect(hasFreeSlot(0)).toBe(true);
    expect(hasFreeSlot(1)).toBe(true);
    expect(hasFreeSlot(2)).toBe(false);
  });

  it('shares all wallet equity across both cross-margin positions', () => {
    const positions: PositionRisk[] = [
      { symbol: 'SOLUSDT', side: 'LONG', entry: 100, quantity: 0.15, margin: 1.5 },
      { symbol: 'ADAUSDT', side: 'SHORT', entry: 50, quantity: 0.3, margin: 1.5 },
    ];
    const metrics = portfolioMetrics(10, positions, new Map([['SOLUSDT', 99], ['ADAUSDT', 51]]));
    expect(metrics.equity).toBeCloseTo(9.55, 12);
    expect(metrics.initialMarginReserved).toBe(3);
    expect(metrics.sharedAvailableCollateral).toBeCloseTo(6.55, 12);
    expect(metrics.maintenanceMargin).toBeCloseTo(0.15075, 12);
    expect(isCrossLiquidated(metrics)).toBe(false);
  });

  it('applies the stated fee assumption to entry and exit notionals', () => {
    expect(RULES.takerFeeRate).toBe(0.0005);
    expect(tradingFee(15)).toBeCloseTo(0.0075, 12);
  });

  it('normalizes official archive microseconds and leaves API milliseconds unchanged', () => {
    expect(normalizeBinanceKlineTimestamp(1_785_542_400_000_000)).toBe(1_785_542_400_000);
    expect(normalizeBinanceKlineTimestamp(1_785_542_400_000)).toBe(1_785_542_400_000);
  });

  it('resolves a same-minute stop/target tie as a stop loss', () => {
    expect(exitTouches('LONG', 104, 94, 95, 103)).toBe('BOTH');
    expect(exitTouches('SHORT', 106, 96, 105, 97)).toBe('BOTH');
    expect(resolveCandleExit('BOTH')).toBe('STOP LOSS');
    expect(resolveCandleExit('TARGET')).toBe('TAKE PROFIT');
    expect(resolveCandleExit('NONE')).toBeNull();
  });
});