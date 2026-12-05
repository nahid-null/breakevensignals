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

describe('prompt-85 research account rules', () => {
  it('uses 10% of the current balance for each new allocation', () => {
    expect(marginFor(10)).toBe(1);
    expect(marginFor(8)).toBeCloseTo(0.8, 12);
  });

  it('sizes at exactly 300x', () => {
    expect(RULES.leverage).toBe(300);
    expect(notionalFor(1)).toBe(300);
    expect(quantityFor(1, 100)).toBe(3);
  });

  it('allows exactly two open slots', () => {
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

  it('keeps the standard taker-fee assumption separate from P&L', () => {
    expect(tradingFee(300)).toBeCloseTo(0.15, 12);
  });

  it('detects long and short stop/target collisions for lower-timeframe resolution', () => {
    expect(exitTouches('LONG', 104, 94, 95, 103)).toBe('BOTH');
    expect(exitTouches('SHORT', 106, 96, 105, 97)).toBe('BOTH');
    expect(exitTouches('LONG', 102, 96, 95, 103)).toBe('NONE');
  });
});