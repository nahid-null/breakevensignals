import { describe, expect, it } from 'vitest';
import { formatLiveEntrySignalMessage } from '@/lib/telegram-format';

const baseSignal = {
  symbol: 'NEARUSDT',
  direction: 'LONG' as const,
  timeframe: '5',
  entry_price: 5.25,
  stop_loss: 5.1,
  take_profit: 5.6,
  fee_rate_percent: 0.05,
  indicator: 'PRO LONG SCALPER',
  timestamp: '2026-12-07T05:00:00Z',
};

describe('Telegram live signal routing', () => {
  it.each(['LONG', 'SHORT'] as const)('creates an alert for a new live %s entry', (direction) => {
    expect(formatLiveEntrySignalMessage({ ...baseSignal, direction, event: 'entry_confirmed' }, 'live')).not.toBe('');
  });

  it.each([
    { mode: 'warmup' as const, event: 'entry_confirmed', adopted: false },
    { mode: 'recovery' as const, event: 'entry_confirmed', adopted: false },
    { mode: 'live' as const, event: 'entry_confirmed', adopted: true },
    { mode: 'live' as const, event: 'breakeven_activated', adopted: false },
  ])('does not alert for historical, recovery, adopted, or non-entry events', ({ mode, event, adopted }) => {
    expect(formatLiveEntrySignalMessage({ ...baseSignal, event, adopted }, mode)).toBe('');
  });
});