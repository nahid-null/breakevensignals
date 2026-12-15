// Plan-43 — RESEARCH ONLY, SIGNALS ONLY. Live monitor: Binance USD-M futures PUBLIC 1-minute candle stream (WebSocket) → the same FibEngine as the backtest.
// No orders, no account, no Binance API key, no Telegram. A separate process from the futures bot.
//   bun research/plan-43/live.ts     (ENGINE_APP_URL or PLAN43_APP_URL + ENGINE_SHARED_SECRET to show results on /fib)
import { FibEngine, SYMBOLS, M1, fmt, type Candle, type Ev, type Sig, type Skip } from "./fib";
import { klines, tickSizes } from "./data";
import { APP, SECRET, post, sigRow, skipRow } from "./rows";

const RUN_SECONDS = Number(process.env["PLAN43_RUN_SECONDS"] ?? 0), REST = "https://fapi.binance.com", WARM = 1500 * M1, LATE_MS = 20_000, STALE_MS = 15_000;
const WS_URL = `wss://fstream.binance.com/market/stream?streams=${SYMBOLS.map((s) => `${s.toLowerCase()}@kline_1m`).join("/")}`;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const log = (o: Record<string, unknown>) => console.log(JSON.stringify({ at: new Date().toISOString(), ...o }));
class Lat {
  n = 0; sum = 0; min = Infinity; max = -Infinity; last = NaN;
  add(x: number) { this.n++; this.sum += x; if (x < this.min) this.min = x; if (x > this.max) this.max = x; this.last = x; }
  stats() { const r = (x: number) => +x.toFixed(1); return this.n ? { samples: this.n, avg_ms: r(this.sum / this.n), min_ms: r(this.min), max_ms: r(this.max), last_ms: r(this.last) } : { samples: 0 }; }
}
type St = { sym: string; eng: FibEngine; live: boolean; liveAt: number; price: number; lastMsg: number; lastE: number; lat: Lat; closeDelay: Lat; proc: Lat; missed: number; late: number; stale: boolean; staleCount: number; suppressed: number; processed: number; queue: Promise<void>; catching: boolean; buf: { k: Candle; recv: number }[] };
const G = { offset: 0, rtt: NaN, startedAt: Date.now(), stopping: false, ws: null as WebSocket | null, status: "CONNECTING", connects: 0, disconnects: 0, reconnects: 0, lastMsg: 0, messages: 0, backoff: 1000, signals: 0, lastSignal: null as Sig | null, saveOk: 0, saveFail: 0,
  cur: { delay: 0, recv: 0, viaRest: false, proc0: 0 } };
const S = new Map<string, St>(), dirty = new Map<string, Sig>(), skips: Skip[] = [], events: { at: number; kind: string; symbol: string | null; detail: string }[] = [];
function event(kind: string, symbol: string | null, detail: string) { events.push({ at: Date.now(), kind, symbol, detail }); if (events.length > 60) events.shift(); log({ event: kind, symbol, detail }); }

function onEngine(st: St, e: Ev) {
  if (e.type === "skip") { if (e.skip.reason === "Market data stale") st.suppressed++; skips.push(e.skip); return; }
  const sig = e.sig;
  if (e.type === "signal") {
    sig.latency = { candle_close_exchange_ms: sig.t, candle_received_local_ms: G.cur.recv, signal_delay_after_candle_close_ms: Math.round(G.cur.delay), decision_processing_ms: +(performance.now() - G.cur.proc0).toFixed(3), feed_latency_avg_ms: +(st.lat.sum / Math.max(1, st.lat.n)).toFixed(1), clock_offset_ms: +G.offset.toFixed(1) };
    G.signals++; G.lastSignal = sig; event("SIGNAL", st.sym, `${sig.id} ${sig.dir} entry ${fmt(sig.entry)} SL ${fmt(sig.stop)} TP ${fmt(sig.target)}`);
  } else if (e.type === "filled") event("ENTRY_FILLED", st.sym, `${sig.id} entry ${fmt(sig.entry)} traded through`);
  else event("SIGNAL_RESULT", st.sym, `${sig.id} ${sig.status}`);
  dirty.set(sig.id, sig);
}
async function save(action: string, data: unknown) { if (!APP || !SECRET) return null; try { const r = await post(action, data); G.saveOk++; return r; } catch (error) { G.saveFail++; log({ event: "save_failed", action, error: error instanceof Error ? error.message : String(error) }); return null; } }
let flushing = false;
async function flush() {
  if (flushing) return; flushing = true;
  try {
    if (dirty.size) { const batch = [...dirty.values()].slice(0, 50), snap = batch.map(sigRow); if (await save("signals", snap)) batch.forEach((s, i) => { if (dirty.get(s.id) === s && s.status === snap[i]!.status && (s.filledAt ?? null) === snap[i]!.filled_at) dirty.delete(s.id); }); }
    if (skips.length) { const batch = skips.slice(0, 200); if (await save("skips", batch.map(skipRow))) skips.splice(0, batch.length); else if (skips.length > 5000) skips.splice(0, skips.length - 5000); }
  } finally { flushing = false; }
}
function status(phase?: string) {
  const now = Date.now(), all = new Lat(), symbols: Record<string, unknown> = {};
  for (const st of S.values()) {
    symbols[st.sym] = { phase: st.live ? (st.stale ? "STALE" : "LIVE") : "LOADING HISTORY", last_price: st.price || null, last_update_exchange_ms: st.lastE || null, last_update_received_ms: st.lastMsg || null, last_closed_candle_open_ms: st.eng.lastT || null,
      latency: st.lat.stats(), candle_close_delay: st.closeDelay.stats(), processing: st.proc.stats(), candles_processed: st.processed, missed_candles_backfilled: st.missed, late_candles: st.late, stale_warnings: st.staleCount, setups_skipped_stale: st.suppressed,
      active_signal: st.eng.active ? { id: st.eng.active.id, filled: st.eng.active.filledAt !== undefined } : null };
    if (st.lat.n) { all.n += st.lat.n; all.sum += st.lat.sum; all.min = Math.min(all.min, st.lat.min); all.max = Math.max(all.max, st.lat.max); }
  }
  return { runner: "plan-43 fib scalping signal monitor", trading: "NONE — public Binance market data only; no orders, no account, no API key", phase: phase ?? ([...S.values()].every((s) => s.live) ? "LIVE" : "STARTING"), started_at_ms: G.startedAt, reported_at_local_ms: now,
    websocket: G.status, websocket_host: "fstream.binance.com/market (kline_1m)", last_message_received_ms: G.lastMsg || null, messages: G.messages, connections: G.connects, disconnections: G.disconnects, reconnections: G.reconnects,
    clock_offset_ms: +G.offset.toFixed(1), clock_round_trip_ms: Number.isFinite(G.rtt) ? +G.rtt.toFixed(1) : null, latency_all: all.n ? { samples: all.n, avg_ms: +(all.sum / all.n).toFixed(1), min_ms: +all.min.toFixed(1), max_ms: +all.max.toFixed(1) } : { samples: 0 },
    signals_generated: G.signals, last_signal_id: G.lastSignal?.id ?? null, saves_ok: G.saveOk, saves_failed: G.saveFail, symbols, events: events.slice(-40).reverse() };
}
async function heartbeat(phase?: string) { await save("feed", status(phase)); await flush(); }
async function syncClock() {
  let best: { off: number; rtt: number } | undefined;
  for (let i = 0; i < 5; i++) { try { const t0 = Date.now(), p0 = performance.now(); const j = (await (await fetch(`${REST}/fapi/v1/time`, { signal: AbortSignal.timeout(5000) })).json()) as { serverTime: number }; const rtt = performance.now() - p0; if (!best || rtt < best.rtt) best = { off: j.serverTime - (t0 + rtt / 2), rtt }; } catch { /* next sample */ } await sleep(150); }
  if (best) { G.offset = best.off; G.rtt = best.rtt; }
}

/** One closed candle into the engine. Signals are only allowed from a candle that arrived on the stream, on time, while the feed was fresh. */
function feed(st: St, k: Candle, recv: number, viaRest: boolean) {
  const delay = recv + G.offset - (k.t + M1), fresh = !viaRest && !st.stale && G.status === "OPEN" && delay <= LATE_MS;
  if (!fresh) st.late++; else st.closeDelay.add(delay);
  st.eng.armed = fresh; G.cur = { delay, recv, viaRest, proc0: performance.now() };
  st.eng.onCandle(k); st.proc.add(performance.now() - G.cur.proc0); st.processed++; st.price = k.c;
}
/** Candles the stream did not deliver: read from Binance REST so tracking stays complete; they can settle open signals but never create one. */
async function catchUp(st: St, why: string) {
  const exNow = Date.now() + G.offset;
  try {
    const rows = (await klines(st.sym, st.eng.lastT + M1, Math.floor(exNow / M1) * M1)).filter((k) => k.t + M1 <= exNow && k.t > st.eng.lastT);
    if (!rows.length) return;
    for (const k of rows) feed(st, k, Date.now(), true);
    st.missed += rows.length; event("CANDLES_BACKFILLED", st.sym, `${rows.length} closed candle(s) read from Binance REST (${why}); no signal is generated from them`);
  } catch (error) { event("BACKFILL_ERROR", st.sym, error instanceof Error ? error.message : "request failed"); }
}
function closed(st: St, k: Candle, recv: number) {
  st.queue = st.queue.then(async () => { if (k.t <= st.eng.lastT) return; if (k.t > st.eng.lastT + M1) await catchUp(st, "the stream skipped candles"); if (k.t > st.eng.lastT) feed(st, k, recv, false); }).catch((e) => log({ event: "process_error", error: String(e) }));
}
function onMessage(raw: string, recv: number) {
  const d = (JSON.parse(raw) as { data: any }).data; if (d?.e !== "kline") return; const st = S.get(d.s); if (!st) return;
  G.lastMsg = recv; G.messages++; st.lastMsg = recv; st.lastE = d.E; st.lat.add(recv + G.offset - d.E);
  const k = d.k; if (st.live) st.price = +k.c;
  if (!k.x) return;
  const c: Candle = { t: k.t, o: +k.o, h: +k.h, l: +k.l, c: +k.c, q: +k.q };
  if (!st.live) st.buf.push({ k: c, recv }); else closed(st, c, recv);
}
function connect() {
  G.status = "CONNECTING"; const ws = new WebSocket(WS_URL); G.ws = ws;
  ws.onopen = () => { G.status = "OPEN"; G.connects++; G.backoff = 1000; if (G.connects > 1) { G.reconnects++; event("RECONNECTED", null, `WebSocket reconnected (reconnection ${G.reconnects})`); } else event("CONNECTED", null, "WebSocket connected to Binance USD-M futures 1-minute candles"); };
  ws.onmessage = (m) => onMessage(String(m.data), Date.now());
  ws.onerror = () => log({ event: "websocket_error" });
  ws.onclose = (c) => { if (G.stopping) return; G.status = "DISCONNECTED"; G.disconnects++; event("DISCONNECTED", null, `WebSocket closed (code ${c.code}); reconnecting in ${G.backoff / 1000}s`); setTimeout(connect, G.backoff); G.backoff = Math.min(30_000, G.backoff * 2); };
}
function tick() {
  const now = Date.now(), ex = now + G.offset;
  for (const st of S.values()) {
    if (!st.live) continue;
    const why = G.status !== "OPEN" ? "WebSocket is not connected" : !st.lastMsg ? (now - st.liveAt > STALE_MS ? "no candle update received yet" : "") : now - st.lastMsg > STALE_MS ? `no candle update for ${((now - st.lastMsg) / 1000).toFixed(0)}s` : "";
    if (why && !st.stale) { st.stale = true; st.staleCount++; event("STALE_DATA", st.sym, `Signals paused: ${why}`); }
    if (!why && st.stale) { st.stale = false; event("DATA_FRESH", st.sym, "Live data is fresh again; signals resumed"); }
    if (ex > st.eng.lastT + 2 * M1 + 10_000 && !st.catching) { st.catching = true; st.queue = st.queue.then(() => catchUp(st, "a closed candle did not arrive within 10s")).finally(() => { st.catching = false; }); }
  }
}
async function stop(code: number) { if (G.stopping) return; G.stopping = true; event("STOPPED", null, "Live monitor stopped"); try { G.ws?.close(); } catch { /* closing */ } G.status = "STOPPED"; await heartbeat("STOPPED"); process.exit(code); }
for (const s of ["SIGINT", "SIGTERM"] as const) process.on(s, () => { void stop(0); });
const port = Number(process.env["PORT"] ?? 0);
if (port > 0) Bun.serve({ hostname: "0.0.0.0", port, fetch: (r) => (new URL(r.url).pathname === "/healthz" ? new Response("ok") : new Response("Not found", { status: 404 })) });

log({ event: "starting", note: "Plan-43 Fibonacci scalping signal monitor — public market data only, no orders", saves_to_dashboard: Boolean(APP && SECRET) });
await syncClock(); setInterval(() => { void syncClock(); }, 60_000);
const ticks = await tickSizes(SYMBOLS);
for (const sym of SYMBOLS) { const st: St = { sym, eng: null as never, live: false, liveAt: 0, price: 0, lastMsg: 0, lastE: 0, lat: new Lat(), closeDelay: new Lat(), proc: new Lat(), missed: 0, late: 0, stale: false, staleCount: 0, suppressed: 0, processed: 0, queue: Promise.resolve(), catching: false, buf: [] };
  st.eng = new FibEngine(sym, "LIVE", ticks[sym]!, (e) => onEngine(st, e)); st.eng.silent = true; S.set(sym, st); }
connect();
const warmFrom = Math.floor((Date.now() + G.offset) / M1) * M1 - WARM, restored = await save("active", null);
for (const r of (restored?.active ?? []) as any[]) {
  const st = S.get(r.symbol); if (!st || st.eng.active) continue; const up = r.direction === "LONG";
  const sig: Sig = { id: r.id, source: "LIVE", sym: r.symbol, dir: r.direction, s: up ? 1 : -1, t: Date.parse(r.generated_at), marketPrice: +r.market_price, entry: +r.entry, stop: +r.stop, target: +r.target, rr: +r.rr, fib: r.fib, bos: r.bos, anchors: r.anchors, reasoning: r.reasoning,
    afterSlFlip: r.after_sl_flip, status: "ACTIVE", zone50: +r.fib["0.5"], age: 0, touched: false, zone: false, ...(r.latency ? { latency: r.latency } : {}) };
  st.eng.active = sig;
  if (sig.t < warmFrom) st.eng.end(sig, "INVALIDATED", Date.now(), undefined, "The live monitor was offline for more than a day, so this signal could no longer be followed candle by candle");
  else event("RESTORED", r.symbol, `Following ${r.id} again from its saved Entry/SL/TP (replayed from Binance candles since the signal)`);
}
setInterval(() => { void heartbeat(); }, 10_000); setInterval(() => { void flush(); }, 2000);
for (const st of S.values()) {
  const ex = Date.now() + G.offset, hist = (await klines(st.sym, warmFrom, Math.floor(ex / M1) * M1 + M1)).filter((k) => k.t + M1 <= ex);
  for (const k of hist) st.eng.onCandle(k);
  st.eng.silent = false; st.live = true; st.liveAt = Date.now(); st.price = st.eng.lastC;
  for (const b of st.buf) closed(st, b.k, b.recv); st.buf = [];
  event("HISTORY", st.sym, `${hist.length} closed 1-minute candles loaded up to ${new Date(st.eng.lastT + M1).toISOString().slice(11, 16)} UTC; structure built, no signals taken from history`);
}
setInterval(tick, 1000);
event("LIVE", null, "All three coins are live; signals are generated only from confirmed candle closes on fresh data");
if (RUN_SECONDS > 0) setTimeout(() => { void stop(0); }, RUN_SECONDS * 1000);
