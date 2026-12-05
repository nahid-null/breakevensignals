import { describe, expect, it } from 'bun:test';
import {
  exitTouches,
  hasFreeSlot,
  is15mClose,
  isCrossLiquidated,
  marginFor,
  notionalFor,
  portfolioMetrics,
  quantityFor,
  RULES,
  takeQueuedSignals,
  tradingFee,
  type PositionRisk,
} from './rules';

describe('prompt-86 research account rules', () => {
  it('uses 10% of the current balance for each new allocation', () => {
    expect(RULES.startingBalance).toBe(10);
    expect(RULES.marginRate).toBe(0.1);
    expect(marginFor(10)).toBe(1);
    expect(marginFor(12)).toBeCloseTo(1.2, 12);
    expect(marginFor(8)).toBeCloseTo(0.8, 12);
  });

  it('sizes at exactly 10x', () => {
    expect(RULES.leverage).toBe(10);
    expect(notionalFor(1)).toBe(10);
    expect(quantityFor(1, 100)).toBe(0.1);
  });

  it('allows exactly two open slots', () => {
    expect(RULES.maxSlots).toBe(2);
    expect(hasFreeSlot(0)).toBe(true);
    expect(hasFreeSlot(1)).toBe(true);
    expect(hasFreeSlot(2)).toBe(false);
  });

  it('accepts queued signals in FIFO order only when a slot opens', () => {
    expect(takeQueuedSignals(['older', 'newer'], 1)).toEqual({ ready: ['older'], waiting: ['newer'] });
    expect(takeQueuedSignals(['older', 'newer'], 2)).toEqual({ ready: [], waiting: ['older', 'newer'] });
  });

  it('fills queued entries only on confirmed 15-minute close boundaries', () => {
    expect(is15mClose(Date.parse('2026-12-05T09:15:00Z'))).toBe(true);
    expect(is15mClose(Date.parse('2026-12-05T09:14:00Z'))).toBe(false);
  });

  it('uses the entire wallet as shared collateral rather than one slot margin', () => {
    const position: PositionRisk = { symbol: 'SOLUSDT', side: 'LONG', entry: 100, quantity: 3, margin: 1 };
    const safe = portfolioMetrics(10, [position], new Map([['SOLUSDT', 99]]));
    expect(safe.equity).toBe(7);
    expect(safe.maintenanceMargin).toBeCloseTo(1.485, 12);
    expect(isCrossLiquidated(safe)).toBe(false);
    const breach = portfolioMetrics(10, [position], new Map([['SOLUSDT', 96]]));
    expect(breach.equity).toBe(-2);
    expect(isCrossLiquidated(breach)).toBe(true);
  });

  it('aggregates both open positions against one shared cross account', () => {
    const positions: PositionRisk[] = [
      { symbol: 'SOLUSDT', side: 'LONG', entry: 100, quantity: 0.1, margin: 1 },
      { symbol: 'ADAUSDT', side: 'SHORT', entry: 50, quantity: 0.2, margin: 1 },
    ];
    const metrics = portfolioMetrics(10, positions, new Map([['SOLUSDT', 99], ['ADAUSDT', 51]]));
    expect(metrics.equity).toBeCloseTo(9.7, 12);
    expect(metrics.initialMarginReserved).toBe(2);
    expect(metrics.maintenanceMargin).toBeCloseTo(0.1005, 12);
    expect(metrics.sharedAvailableCollateral).toBeCloseTo(7.7, 12);
    expect(isCrossLiquidated(metrics)).toBe(false);
  });

  it('keeps the standard taker-fee assumption separate from P&L', () => {
    expect(RULES.takerFeeRate).toBe(0.0005);
    expect(tradingFee(10)).toBeCloseTo(0.005, 12);
  });

  it('detects long and short stop/target collisions for lower-timeframe resolution', () => {
    expect(exitTouches('LONG', 104, 94, 95, 103)).toBe('BOTH');
    expect(exitTouches('SHORT', 106, 96, 105, 97)).toBe('BOTH');
    expect(exitTouches('LONG', 102, 96, 95, 103)).toBe('NONE');
  });
});