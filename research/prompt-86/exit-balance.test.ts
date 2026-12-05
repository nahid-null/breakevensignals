import { describe, expect, it } from 'bun:test';
import { attachExitBalances } from './exit-balance';

describe('prompt-86 trade balance reporting', () => {
  it('uses the exact shared-account balance recorded by each close event', () => {
    const trades = attachExitBalances(
      [
        { id: 'P86-00001', exitReason: 'TAKE PROFIT' },
        { id: 'P86-00002', exitReason: 'LIQUIDATED' },
        { id: 'P86-00003', exitReason: 'OPEN' },
      ],
      [
        { type: 'ENTRY', tradeId: 'P86-00001', balanceAfter: 9.995 },
        { type: 'TAKE PROFIT', tradeId: 'P86-00001', balanceAfter: 10.245 },
        { type: 'LIQUIDATION', tradeId: 'P86-00002', balanceAfter: 9.745 },
      ],
      10,
    );

    expect(trades).toEqual([
      { id: 'P86-00001', exitReason: 'TAKE PROFIT', leverage: 10, balanceAfterClose: 10.245 },
      { id: 'P86-00002', exitReason: 'LIQUIDATED', leverage: 10, balanceAfterClose: 9.745 },
      { id: 'P86-00003', exitReason: 'OPEN', leverage: 10, balanceAfterClose: null },
    ]);
  });

  it('fails rather than inventing a closed-trade balance', () => {
    expect(() => attachExitBalances(
      [{ id: 'P86-missing', exitReason: 'STOP LOSS' }],
      [],
      10,
    )).toThrow('Missing closing account event');
  });
});