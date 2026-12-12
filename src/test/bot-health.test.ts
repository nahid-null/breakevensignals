import { describe, expect, it } from 'vitest';
import { engineHealth } from '@/lib/engine/health';

// Plan-16/32: the status bar follows the futures bot scans (5m bars since Plan-32), not the retired 1m feeds.
const now = Date.parse('2026-12-08T16:20:00Z');
const engine = { instance_id: 'a', host_kind: 'hosted', runtime_mode: 'production', status: 'RUNNING', last_heartbeat_at: '2026-12-08T16:19:50Z',
  binance_connected: true, websocket_connected: true, available_symbols: 0, feed_health: { version: 1, initialized: false, feeds: [] } };
const bot = { instance_id: 'a', status: 'WAITING', last_scan_at: '2026-12-08T16:16:58Z', last_bar_close: '2026-12-08T16:15:00Z', updated_at: '2026-12-08T16:16:59Z' };

describe('futures bot health', () => {
  it('shows RUNNING and connected when the bot scanned the last 15m bar', () => {
    expect(engineHealth(engine, true, now, bot)).toMatchObject({ scanner: 'RUNNING', binance: 'CONNECTED', websocket: 'CONNECTED', cloud: 'ONLINE', botLastBarClose: '2026-12-08T16:15:00Z' });
  });
  it('shows RECOVERING when no scan finished within 25 minutes', () => {
    expect(engineHealth(engine, true, now, { ...bot, last_scan_at: '2026-12-08T15:50:00Z', updated_at: '2026-12-08T15:50:00Z' }).scanner).toBe('RECOVERING');
  });
  it('shows a lost Binance stream or REST connection as disconnected', () => {
    const h = engineHealth({ ...engine, websocket_connected: false, binance_connected: false }, true, now, bot);
    expect(h).toMatchObject({ websocket: 'DISCONNECTED', binance: 'DISCONNECTED', scanner: 'RECOVERING' });
  });
  it('shows STOPPED when the heartbeat is stale', () => {
    expect(engineHealth({ ...engine, last_heartbeat_at: '2026-12-08T16:10:00Z' }, true, now, bot).scanner).toBe('STOPPED');
  });
});
