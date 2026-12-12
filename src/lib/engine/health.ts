import { marketAccessLabel } from './market-access';
import { parseFeedHealth, feedHasLiveEvidence, freshTime, MESSAGE_MAX_AGE_MS } from './feed-health';

export const HEARTBEAT_MAX_AGE_MS = 90_000;
const CANDLE_INTERVAL_MS = 60_000;
export type EngineHealthInput = {
  host_kind?: string; runtime_mode?: string; status: string;
  last_heartbeat_at: string; binance_connected: boolean; websocket_connected: boolean;
  uptime_seconds?: number; scanned_symbols?: number; last_scan_at?: string | null;
  error?: string | null;
  available_symbols?: number; feed_health?: unknown; instance_id?: string;
};
/** Plan-16: the futures bot's scanner row; when it belongs to the heartbeat owner it, not the retired 1m feeds, defines scanning. */
export type BotScannerInput = { instance_id: string | null; status: string; last_scan_at: string | null; last_bar_close: string | null; updated_at: string };
const BOT_BAR_MS = 5 * 60_000;
/** Plan-32: a 5m scan stays current until the next bar's scan is due (bar + up to 10 minutes to check every coin). */
export const BOT_SCAN_MAX_AGE_MS = BOT_BAR_MS + 10 * 60_000;

export function engineHealth(engine: EngineHealthInput | null | undefined, databaseOk: boolean, now = Date.now(), bot?: BotScannerInput | null) {
  const age = engine ? now - Date.parse(engine.last_heartbeat_at) : NaN;
  const fresh = databaseOk && Number.isFinite(age) && age >= -5000 && age < HEARTBEAT_MAX_AGE_MS;
  const alive = fresh && !!engine && engine.status !== 'STOPPED';
  const access = marketAccessLabel(engine?.error);
  const scanTime = Date.parse(engine?.last_scan_at ?? '');
  const scanFresh = Number.isFinite(scanTime) && now - scanTime >= -5000 && now - scanTime < 3 * CANDLE_INTERVAL_MS;
  const feeds = parseFeedHealth(engine?.feed_health);
  const expected = engine?.available_symbols ?? feeds?.feeds.length ?? 0;
  const freshMessages = feeds?.feeds.filter((f) => freshTime(f.message_at, MESSAGE_MAX_AGE_MS, now) && freshTime(f.event_at, MESSAGE_MAX_AGE_MS, now)) ?? [];
  const verifiedData = !!feeds?.initialized && expected > 0 && feeds.feeds.length === expected && feeds.feeds.every((f) => feedHasLiveEvidence(f, now));
  // Legacy feeds report available_symbols; the bot-only worker reports 0 and may not have scanned since its own restart yet.
  const botMode = !!bot && !!engine && (bot.instance_id === engine.instance_id || (engine.available_symbols ?? 0) === 0);
  const botScanFresh = !!bot && (freshTime(bot.last_scan_at, BOT_SCAN_MAX_AGE_MS, now) || (bot.status === 'SCANNING' && freshTime(bot.updated_at, BOT_SCAN_MAX_AGE_MS, now)));
  if (botMode) {
    const scanning = alive && !access && engine.status === 'RUNNING' && engine.binance_connected && botScanFresh;
    return {
      heartbeatFresh: fresh, botMode: true,
      cloud: alive && engine.host_kind === 'hosted' && engine.runtime_mode === 'production' ? 'ONLINE' : 'OFFLINE',
      scanner: alive ? access ? 'ERROR' : engine.status === 'ERROR' ? 'ERROR' : scanning ? 'RUNNING' : 'RECOVERING' : 'STOPPED',
      binance: alive ? access ?? (engine.binance_connected ? 'CONNECTED' : 'DISCONNECTED') : 'DISCONNECTED',
      websocket: alive && !access && engine.websocket_connected ? 'CONNECTED' : 'DISCONNECTED',
      lastAccessIssue: access,
      uptimeSeconds: fresh ? engine.uptime_seconds ?? 0 : null,
      scannedSymbols: engine.scanned_symbols ?? 0,
      lastScanAt: bot.last_scan_at,
      feedHealth: feeds,
      liveMessages: 0,
      marketData: alive && !access && engine.websocket_connected && engine.binance_connected ? 'CONNECTED' : 'DISCONNECTED',
      lastMarketMessageAt: null,
      recoverySymbol: null,
      nextScanAt: scanning ? new Date((Math.floor(now / BOT_BAR_MS) + 1) * BOT_BAR_MS).toISOString() : null,
      botLastBarClose: bot.last_bar_close,
    };
  }
  const processing = alive && !access && engine?.status === 'RUNNING' && engine.binance_connected && engine.websocket_connected && scanFresh && verifiedData;
  return {
    botMode: false, botLastBarClose: null as string | null,
    heartbeatFresh: fresh,
    cloud: alive && engine?.host_kind === 'hosted' && engine.runtime_mode === 'production' ? 'ONLINE' : 'OFFLINE',
    scanner: alive ? access ? 'ERROR' : engine.status === 'RUNNING' && !processing ? 'RECOVERING' : engine.status : 'STOPPED',
    binance: alive ? access ?? (engine.binance_connected ? 'CONNECTED' : 'DISCONNECTED') : 'DISCONNECTED',
    websocket: alive && !access && engine.websocket_connected ? 'CONNECTED' : 'DISCONNECTED',
    lastAccessIssue: access,
    uptimeSeconds: fresh ? engine?.uptime_seconds ?? 0 : null,
    scannedSymbols: engine?.scanned_symbols ?? 0,
    lastScanAt: engine?.last_scan_at ?? null,
    feedHealth: feeds,
    liveMessages: alive && !access && engine?.websocket_connected ? freshMessages.length : 0,
    marketData: alive && !access && engine?.websocket_connected && expected > 0 && freshMessages.length === expected ? 'CONNECTED' : 'DISCONNECTED',
    lastMarketMessageAt: feeds?.feeds.flatMap((f) => f.message_at ? [f.message_at] : []).sort().at(-1) ?? null,
    recoverySymbol: feeds?.recovery_symbol ?? null,
    nextScanAt: processing ? new Date((Math.floor(now / CANDLE_INTERVAL_MS) + 1) * CANDLE_INTERVAL_MS).toISOString() : null,
  };
}

export function formatUptime(seconds: number | null | undefined) {
  if (seconds === null || seconds === undefined) return '—';
  const n = Math.max(0, Math.floor(seconds));
  return `${Math.floor(n / 86400)}d ${Math.floor(n % 86400 / 3600)}h ${Math.floor(n % 3600 / 60)}m`;
}