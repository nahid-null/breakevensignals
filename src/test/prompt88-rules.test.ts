import { describe, expect, it } from 'vitest';
import {
  exitTouches,
  hasFreeSlot,
  isCrossLiquidated,
  marginFor,
  notionalFor,
  portfolioMetrics,
  quantityFor,
  resolveCandleExit,
  RULES,
  tradingFee,
  type PositionRisk,
} from '../../research/prompt-88/rules';

describe('Prompt-88 offline Spot account rules', () => {
  it('starts with the requested $50 and sizes each new margin at 3% of current cash', () => {
    expect(RULES.startingBalance).toBe(50);
    expect(RULES.marginRate).toBe(0.03);
    expect(marginFor(50)).toBe(1.5);
    expect(marginFor(60)).toBeCloseTo(1.8, 12);
    expect(marginFor(40)).toBeCloseTo(1.2, 12);
    expect(marginFor(100)).toBe(3);
    expect(marginFor(200)).toBe(6);
  });

  it('uses 10x sizing and exactly ten simultaneous slots', () => {
    expect(RULES.leverage).toBe(10);
    expect(notionalFor(1.5)).toBe(15);
    expect(quantityFor(1.5, 100)).toBe(0.15);
    expect(RULES.maxSlots).toBe(10);
    expect(hasFreeSlot(0)).toBe(true);
    expect(hasFreeSlot(9)).toBe(true);
    expect(hasFreeSlot(10)).toBe(false);
  });

  it('uses the entire wallet as shared collateral for ten open positions', () => {
    const positions: PositionRisk[] = Array.from({ length: 10 }, (_, index) => ({
      symbol: `TEST${index}`,
      side: 'LONG',
      entry: 100,
      quantity: 0.15,
      margin: 1.5,
    }));
    const prices = new Map(positions.map((position) => [position.symbol, 101] as const));
    const metrics = portfolioMetrics(50, positions, prices);

    expect(metrics.equity).toBeCloseTo(51.5, 12);
    expect(metrics.initialMarginReserved).toBe(15);
    expect(metrics.sharedAvailableCollateral).toBeCloseTo(36.5, 12);
    expect(metrics.maintenanceMargin).toBeCloseTo(0.7575, 12);
    expect(isCrossLiquidated(metrics)).toBe(false);
  });

  it('retains the previous fee and synthetic maintenance assumptions', () => {
    expect(RULES.takerFeeRate).toBe(0.0005);
    expect(RULES.syntheticMaintenanceRate).toBe(0.005);
    expect(tradingFee(15)).toBeCloseTo(0.0075, 12);
  });

  it('resolves an ambiguous one-minute stop/target touch conservatively as a stop', () => {
    expect(exitTouches('LONG', 104, 94, 95, 103)).toBe('BOTH');
    expect(resolveCandleExit('BOTH')).toBe('STOP LOSS');
    expect(exitTouches('SHORT', 106, 96, 105, 97)).toBe('BOTH');
    expect(resolveCandleExit('TARGET')).toBe('TAKE PROFIT');
    expect(resolveCandleExit('NONE')).toBeNull();
  });
});