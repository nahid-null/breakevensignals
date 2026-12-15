// Plan-42 — RESEARCH ONLY, SIGNALS ONLY. Live runner: real-time Binance USD-M futures PUBLIC market data over WebSocket
// (trade-by-trade, best bid/ask, 5m/15m/1h/4h candles) → the same SignalEngine as the June backtest → signal tracking.
// It never places orders, never reads an account and uses no Binance API key. It is a separate process from the futures bot.
//   bun research/plan-41/signals/live.ts            (ENGINE_APP_URL / PLAN42_APP_URL + ENGINE_SHARED_SECRET to save to the dashboard)
import { mkdirSync, existsSync, appendFileSync, writeFileSync } from "node:fs";
import { SignalEngine, SYMBOLS, readArchive, fmt, type Sig, type EngineEvent } from "./engine";
import { M5, type Bar } from "../orderflow";

const DIR = process.env["PLAN42_DIR"] ?? "/tmp/plan42/live", ZIPS = `${DIR}/zips`; mkdirSync(ZIPS, { recursive: true });
const APP = (process.env["PLAN42_APP_URL"] ?? process.env["ENGINE_APP_URL"] ?? "").replace(/\/$/, ""), SECRET = process.env["ENGINE_SHARED_SECRET"] ?? "";
const RUN_SECONDS = Number(process.env["PLAN42_RUN_SECONDS"] ?? 0), WARM_DAYS = 12, DAY = 86_400_000;
const REST = "https://fapi.binance.com", ARCHIVE = "https://data.binance.vision/data/futures/um/daily/aggTrades";
const TFS = ["5m", "15m", "1h", "4h"] as const;
// Binance serves USD-M futures streams from two addresses: /market (trades, candles) and /public (best bid/ask).
type Sock = { name: string; url: string; ws: WebSocket | null; status: string; connects: number; disconnects: number; reconnects: number; lastMsg: number; backoff: number };
const sock = (name: string, path: string, streams: string[]): Sock => ({ name, url: `wss://fstream.binance.com/${path}/stream?streams=${streams.join("/")}`, ws: null, status: "CONNECTING", connects: 0, disconnects: 0, reconnects: 0, lastMsg: 0, backoff: 1000 });
const MARKET = sock("trades and candles", "market", SYMBOLS.flatMap((s) => { const l = s.toLowerCase(); return [`${l}@aggTrade`, ...TFS.map((t) => `${l}@kline_${t}`)]; }));
const PUBLIC = sock("best bid/ask", "public", SYMBOLS.map((s) => `${s.toLowerCase()}@bookTicker`));
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const log = (o: Record<string, unknown>) => console.log(JSON.stringify({ at: new Date().toISOString(), ...o }));

/** Latency samples in milliseconds: totals since start, percentile over the most recent 20,000 samples. */
class Lat {
  n = 0; sum = 0; min = Infinity; max = -Infinity; last = NaN; private ring: number[] = []; private i = 0;
  add(x: number) { this.n++; this.sum += x; if (x < this.min) this.min = x; if (x > this.max) this.max = x; this.last = x; if (this.ring.length < 20_000) this.ring.push(x); else { this.ring[this.i] = x; this.i = (this.i + 1) % 20_000; } }
  stats() { if (!this.n) return { samples: 0 }; const s = [...this.ring].sort((a, b) => a - b); const r = (x: number) => +x.toFixed(2);
    return { samples: this.n, avg_ms: r(this.sum / this.n), min_ms: r(this.min), max_ms: r(this.max), p95_ms: r(s[Math.min(s.length - 1, Math.floor(s.length * 0.95))]!), last_ms: r(this.last) }; }
}
type Agg = { a: number; p: string; q: string; T: number; m: boolean; E?: number };
type K = { t: number; o: number; h: number; l: number; c: number; v: number; V: number };
type St = {
  sym: string; eng: SignalEngine; lastA: number; synced: boolean; warm: boolean; live: boolean; filling: boolean; buf: Agg[]; filled: number;
  lastTradeT: number; lastTradeE: number; lastTradeRecv: number; bid: number; ask: number; bookE: number; bookRecv: number;
  kl: Record<string, { open_time: number; exchange_ms: number; recv_ms: number; closed: boolean }>; net: Lat; book: Lat; proc: Lat;
  gaps: number; missed: number; delayed: number; stale: boolean; staleCount: number; suppressed: number; bars: Map<number, Bar>; kc: Map<number, K>; cmpOk: number; cmpBad: number; liveSince: number;
};
const G = { messages: 0, offset: 0, rtt: NaN, offsetAt: 0, startedAt: Date.now(), stopping: false,
  gen: new Lat(), decide: new Lat(), signals: 0, lastSignalAt: 0, procStart: 0, trigger: "trade", sinkOk: 0, sinkFail: 0, lastRest: 0 };
const dirty = new Map<string, Sig>(), events: { at: number; kind: string; symbol: string | null; detail: string }[] = [];
function event(kind: string, symbol: string | null, detail: string) { const e = { at: Date.now(), kind, symbol, detail }; events.push(e); appendFileSync(`${DIR}/events.jsonl`, JSON.stringify(e) + "\n"); log({ event: kind, symbol, detail }); }

const S = new Map<string, St>();
for (const sym of SYMBOLS) {
  const st: St = { sym, eng: null as never, lastA: 0, synced: false, warm: false, live: false, filling: false, buf: [], filled: 0, lastTradeT: 0, lastTradeE: 0, lastTradeRecv: 0, bid: NaN, ask: NaN, bookE: 0, bookRecv: 0,
    kl: {}, net: new Lat(), book: new Lat(), proc: new Lat(), gaps: 0, missed: 0, delayed: 0, stale: false, staleCount: 0, suppressed: 0, bars: new Map(), kc: new Map(), cmpOk: 0, cmpBad: 0, liveSince: 0 };
  st.eng = new SignalEngine(sym, "LIVE", (e) => onEngine(st, e)); S.set(sym, st);
}

function onEngine(st: St, e: EngineEvent) {
  if (e.type === "bar") { if (st.live) { st.bars.set(e.bar.t, e.bar); compare(st, e.bar.t); if (st.bars.size > 30) st.bars.delete(st.bars.keys().next().value!); } return; }
  if (e.type === "notrade") { if (st.live) appendFileSync(`${DIR}/no-trades.jsonl`, JSON.stringify(e.nt) + "\n"); return; }
  const sig = e.sig;
  if (e.type === "signal") {
    const now = Date.now(), ex = now + G.offset, decision = performance.now() - G.procStart;
    sig.marketPrice = st.eng.lastP;
    sig.latency = { candle_close_exchange_ms: sig.t, signal_generated_local_ms: now, signal_generated_exchange_clock_ms: Math.round(ex), signal_delay_after_candle_close_ms: Math.round(ex - sig.t), candle_closed_by: G.trigger,
      last_trade_exchange_ms: st.lastTradeE, last_trade_received_local_ms: st.lastTradeRecv, last_trade_feed_latency_ms: +(st.net.last).toFixed(1), avg_feed_latency_ms: +(st.net.sum / Math.max(1, st.net.n)).toFixed(1),
      decision_processing_ms: +decision.toFixed(3), best_bid: st.bid, best_ask: st.ask, clock_offset_ms: +G.offset.toFixed(1), clock_round_trip_ms: +G.rtt.toFixed(1) };
    G.signals++; G.lastSignalAt = now; G.gen.add(ex - sig.t); G.decide.add(decision);
    event("SIGNAL", st.sym, `${sig.id} ${sig.dir} entry ${fmt(sig.entry)} SL ${fmt(sig.stop)} TP ${fmt(sig.target)} (${sig.quality})`);
  } else event("SIGNAL_RESULT", st.sym, `${sig.id} ${sig.status}${sig.laterOutcome ? ` — ${sig.laterOutcome}` : ""}`);
  dirty.set(sig.id, sig); appendFileSync(`${DIR}/signals.jsonl`, JSON.stringify({ event: e.type, ...sig }) + "\n");
}
/** Integrity check: our 5m candle built from the trade stream must equal Binance's own closed 5m candle. */
function compare(st: St, t: number) {
  const b = st.bars.get(t), k = st.kc.get(t); if (!b || !k) return; st.kc.delete(t);
  const close = (x: number, y: number) => Math.abs(x - y) <= Math.max(1e-9, Math.abs(y) * 1e-6);
  if (close(b.o, k.o) && close(b.h, k.h) && close(b.l, k.l) && close(b.c, k.c) && close(b.v, k.v) && close(b.buy, k.V)) st.cmpOk++;
  else { st.cmpBad++; event("CANDLE_MISMATCH", st.sym, `5m ${new Date(t).toISOString().slice(11, 16)} ours O${b.o} H${b.h} L${b.l} C${b.c} V${b.v.toFixed(2)} buy${b.buy.toFixed(2)} vs Binance O${k.o} H${k.h} L${k.l} C${k.c} V${k.v} buy${k.V}`); }
}

// ---------- saving (dashboard) ----------
async function post(action: string, data: unknown): Promise<any> {
  if (!APP || !SECRET) return null;
  try {
    const r = await fetch(`${APP}/api/public/research-signals`, { method: "POST", headers: { authorization: `Bearer ${SECRET}`, "content-type": "application/json" }, body: JSON.stringify({ action, data }), signal: AbortSignal.timeout(15_000) });
    if (!r.ok) { G.sinkFail++; log({ event: "save_failed", action, status: r.status, body: (await r.text()).slice(0, 300) }); return null; }
    G.sinkOk++; return await r.json();
  } catch (error) { G.sinkFail++; log({ event: "save_failed", action, error: error instanceof Error ? error.message : String(error) }); return null; }
}
const row = (s: Sig) => ({ id: s.id, source: s.source, symbol: s.sym, direction: s.dir, generated_at: s.t, market_price: s.marketPrice, entry: s.entry, stop: s.stop, target: s.target, quality: s.quality, score: s.score, score_needed: s.need,
  setup: s.setup, level: s.level, htf_context: s.regime, evidence: s.evidence, status: s.status, exit_at: s.exitT ? Math.round(s.exitT) : null, exit_price: s.exitPrice ?? null, exit_reason: s.exitReason ?? null, result_r: s.resultR ?? null, later_outcome: s.laterOutcome ?? null, latency: s.latency ?? null });
let flushing = false;
async function flush() {
  if (flushing) return; flushing = true;
  try {
    if (dirty.size) { const batch = [...dirty.values()].slice(0, 40); if (await post("signals", batch.map(row))) for (const s of batch) if (dirty.get(s.id) === s) dirty.delete(s.id); }
    if (events.length) { const batch = events.slice(0, 100); if (await post("events", batch)) events.splice(0, batch.length); else if (events.length > 2000) events.splice(0, events.length - 2000); }
  } finally { flushing = false; }
}
function status(phase?: string) {
  const now = Date.now(), all = new Lat();
  const symbols: Record<string, unknown> = {};
  for (const st of S.values()) {
    symbols[st.sym] = { phase: st.live ? (st.stale ? "STALE" : "LIVE") : st.warm ? "CATCHING UP" : "LOADING HISTORY", in_sync: st.synced, last_price: st.eng.lastP || null, best_bid: st.bid, best_ask: st.ask,
      last_trade_exchange_ms: st.lastTradeE || null, last_trade_received_ms: st.lastTradeRecv || null, last_book_exchange_ms: st.bookE || null, last_book_received_ms: st.bookRecv || null, candles: st.kl,
      trade_latency: st.net.stats(), book_latency: st.book.stats(), processing: st.proc.stats(), missed_events: st.missed, sequence_gaps: st.gaps, delayed_events: st.delayed, stale_warnings: st.staleCount, evaluations_skipped_stale: st.suppressed,
      candle_checks_ok: st.cmpOk, candle_checks_failed: st.cmpBad, candle_closes_evaluated: st.eng.evals, backfilled_trades: st.filled, active_signal: st.eng.active?.id ?? null, live_since_ms: st.liveSince || null };
    if (st.net.n) { all.n += st.net.n; all.sum += st.net.sum; all.min = Math.min(all.min, st.net.min); all.max = Math.max(all.max, st.net.max); }
  }
  return { runner: "plan-42 research signal tracker", trading: "NONE — public Binance market data only; no orders, no account, no API key", phase: phase ?? ([...S.values()].every((s) => s.live) ? "LIVE" : "STARTING"),
    started_at_ms: G.startedAt, reported_at_local_ms: now, reported_at_exchange_clock_ms: Math.round(now + G.offset), websocket: MARKET.status, websocket_bid_ask: PUBLIC.status, websocket_host: "fstream.binance.com (/market and /public)", last_message_received_ms: MARKET.lastMsg || null, last_bid_ask_received_ms: PUBLIC.lastMsg || null, messages: G.messages,
    connections: MARKET.connects + PUBLIC.connects, disconnections: MARKET.disconnects + PUBLIC.disconnects, reconnections: MARKET.reconnects + PUBLIC.reconnects, clock_offset_ms: +G.offset.toFixed(1), clock_round_trip_ms: Number.isFinite(G.rtt) ? +G.rtt.toFixed(1) : null, clock_checked_ms: G.offsetAt || null,
    trade_latency_all: all.n ? { samples: all.n, avg_ms: +(all.sum / all.n).toFixed(2), min_ms: +all.min.toFixed(2), max_ms: +all.max.toFixed(2) } : { samples: 0 },
    signals_generated: G.signals, last_signal_at_ms: G.lastSignalAt || null, signal_delay_after_close: G.gen.stats(), decision_processing: G.decide.stats(), saves_ok: G.sinkOk, saves_failed: G.sinkFail, symbols };
}
async function heartbeat(phase?: string) { const s = status(phase); writeFileSync(`${DIR}/status.json`, JSON.stringify(s, null, 1)); await post("feed", s); await flush(); }

// ---------- clock ----------
/** Local clock vs Binance server clock; the estimate is uncertain by about half the round trip. */
async function syncClock() {
  let best: { off: number; rtt: number } | undefined;
  for (let i = 0; i < 5; i++) {
    try { const t0 = Date.now(), p0 = performance.now(); const j = await (await fetch(`${REST}/fapi/v1/time`, { signal: AbortSignal.timeout(5000) })).json() as { serverTime: number }; const rtt = performance.now() - p0;
      if (!best || rtt < best.rtt) best = { off: j.serverTime - (t0 + rtt / 2), rtt }; } catch { /* next sample */ }
    await sleep(150);
  }
  if (best) { G.offset = best.off; G.rtt = best.rtt; G.offsetAt = Date.now(); }
}

// ---------- history and gap filling (real trades only) ----------
async function throttle() { const wait = G.lastRest + 700 - Date.now(); if (wait > 0) await sleep(wait); G.lastRest = Date.now(); } // aggTrades costs weight 20; stay far below 2400/min
function apply(st: St, a: number, T: number, p: number, q: number, m: boolean) { st.eng.onTrade(T, p, q, m); st.lastA = a; st.lastTradeT = T; }
async function warm(st: St) {
  const today = Math.floor((Date.now() + G.offset) / DAY) * DAY;
  for (let d = today - WARM_DAYS * DAY; d < today; d += DAY) {
    const name = `${st.sym}-aggTrades-${new Date(d).toISOString().slice(0, 10)}.zip`, file = `${ZIPS}/${name}`;
    if (!existsSync(file)) { const r = await fetch(`${ARCHIVE}/${st.sym}/${name}`); if (!r.ok) { event("HISTORY", st.sym, `Archive ${name} not published yet (HTTP ${r.status}); continuing from Binance's recent-trades API`); break; } await Bun.write(file, await r.arrayBuffer()); }
    st.lastA = readArchive(file, (t, p, q, sell) => { st.eng.onTrade(t, p, q, sell); st.lastTradeT = t; });
    await sleep(0);
  }
  st.warm = true; event("HISTORY", st.sym, `History loaded from Binance archives up to ${new Date(st.lastTradeT).toISOString().slice(0, 19)} UTC; fetching the trades since then`);
  await fill(st);
}
/** Fetch every trade after the last one we have (by Binance's aggregate trade id) until it joins the live stream without a hole. */
async function fill(st: St) {
  if (st.filling) return; st.filling = true; const from = st.lastA, t0 = Date.now(); let spins = 0;
  try {
    for (;;) {
      if (G.stopping) return;
      await throttle();
      let batch: Agg[];
      try {
        const r = await fetch(`${REST}/fapi/v1/aggTrades?symbol=${st.sym}&fromId=${st.lastA + 1}&limit=1000`, { signal: AbortSignal.timeout(10_000) });
        if (!r.ok) { const body = (await r.text()).slice(0, 160); event("BACKFILL_ERROR", st.sym, `HTTP ${r.status} ${body}`); if (r.status === 400) { await hole(st); spins = 0; continue; } await sleep(r.status === 429 || r.status === 418 ? 60_000 : 5000); continue; }
        batch = await r.json() as Agg[];
      } catch (error) { event("BACKFILL_ERROR", st.sym, error instanceof Error ? error.message : "request failed"); await sleep(5000); continue; }
      for (const x of batch) if (x.a > st.lastA) { apply(st, x.a, x.T, +x.p, +x.q, x.m); st.filled++; }
      if (batch.length >= 1000) continue;
      // joined the head of Binance's history: now drain what the WebSocket delivered meanwhile
      let holeAt = -1;
      for (let i = 0; i < st.buf.length; i++) { const d = st.buf[i]!; if (d.a <= st.lastA) continue; if (d.a !== st.lastA + 1) { holeAt = i; break; } apply(st, d.a, d.T, +d.p, +d.q, d.m); }
      if (holeAt >= 0) { st.buf.splice(0, holeAt); if (++spins > 40) { await hole(st); spins = 0; } else await sleep(250); continue; }
      // Never call the feed "in sync" on history alone: a live trade from the stream must have joined on to it.
      const joined = st.buf.some((d) => d.a <= st.lastA); st.buf = [];
      if (MARKET.status !== "OPEN") return; // stays out of sync; filled again when the stream is back
      if (!joined) { if (++spins % 60 === 0) event("WAITING_FOR_TRADES", st.sym, "No live trade has arrived from the stream yet; still waiting (signals stay paused)"); await sleep(1500); continue; }
      st.synced = true; st.lastTradeE = st.lastTradeT; st.lastTradeRecv = Date.now();
      event("IN_SYNC", st.sym, `Joined the live stream with no missing trade: ${st.lastA - from} trades fetched in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
      if (!st.live) { st.live = true; st.liveSince = Date.now(); }
      return;
    }
  } finally { st.filling = false; }
}
/** Trades that cannot be fetched any more: skip to the live stream, say so, and settle an open signal from 1-minute candles (AMBIGUOUS when both levels are inside one candle). */
async function hole(st: St) {
  const first = st.buf.find((d) => d.a > st.lastA); if (!first) { await sleep(1000); return; }
  const from = st.lastTradeT; event("GAP_UNFILLED", st.sym, `Trades between ${new Date(from).toISOString().slice(0, 19)} and ${new Date(first.T).toISOString().slice(0, 19)} UTC could not be fetched; footprint for that period is incomplete`);
  st.missed += first.a - st.lastA - 1; st.lastA = first.a - 1;
  const a = st.eng.active; if (!a) return;
  try {
    const ks = await (await fetch(`${REST}/fapi/v1/klines?symbol=${st.sym}&interval=1m&startTime=${Math.max(from, a.t)}&endTime=${first.T}&limit=1500`)).json() as string[][];
    for (const k of ks) {
      const hi = +k[2]!, lo = +k[3]!, sl = a.s > 0 ? lo <= a.stop : hi >= a.stop, tp = a.s > 0 ? hi >= a.target : lo <= a.target, t = +k[0]! + 60_000;
      if (sl && tp) { st.eng.end(a, "AMBIGUOUS", t, a.entry, a.entry, "Both Take Profit and Stop Loss were inside one 1-minute candle during a data gap; the order cannot be established"); return; }
      if (sl) { st.eng.end(a, "SL HIT", t, a.stop, lo, "Stop Loss reached during a data gap (settled from 1-minute candles)"); return; }
      if (tp) { st.eng.end(a, "TP HIT", t, a.target, hi, "Take Profit reached during a data gap (settled from 1-minute candles)"); return; }
    }
  } catch { event("GAP_UNFILLED", st.sym, "1-minute candles for the gap could not be read; the open signal continues from the live price"); }
}

// ---------- WebSocket ----------
function onMessage(so: Sock, raw: string, recv: number, perf: number) {
  const msg = JSON.parse(raw) as { stream: string; data: any }, d = msg.data, st = S.get(d.s ?? ""); if (!st) return;
  so.lastMsg = recv; G.messages++;
  if (d.e === "bookTicker") { st.bid = +d.b; st.ask = +d.a; st.bookE = d.E; st.bookRecv = recv; st.book.add(recv + G.offset - d.E); return; }
  if (d.e === "kline") { const k = d.k; st.kl[k.i] = { open_time: k.t, exchange_ms: d.E, recv_ms: recv, closed: k.x }; if (k.i === "5m" && k.x && st.live) { st.kc.set(k.t, { t: k.t, o: +k.o, h: +k.h, l: +k.l, c: +k.c, v: +k.v, V: +k.V }); compare(st, k.t); if (st.kc.size > 30) st.kc.delete(st.kc.keys().next().value!); } return; }
  if (d.e !== "aggTrade") return;
  if (!st.synced) { st.buf.push(d); if (st.warm && !st.filling) void fill(st); return; }
  if (d.a <= st.lastA) return;
  if (d.a !== st.lastA + 1) { st.gaps++; st.missed += d.a - st.lastA - 1; st.synced = false; st.buf.push(d); event("MISSED_EVENTS", st.sym, `${d.a - st.lastA - 1} trade event(s) missing from the stream; fetching them from Binance before continuing`); void fill(st); return; }
  const lat = recv + G.offset - d.E; st.net.add(lat); if (lat > 1000) st.delayed++;
  G.procStart = perf; G.trigger = "first trade of the next candle";
  apply(st, d.a, d.T, +d.p, +d.q, d.m); st.lastTradeE = d.E; st.lastTradeRecv = recv;
  st.proc.add(performance.now() - perf);
}
function connect(so: Sock) {
  so.status = "CONNECTING"; const ws = new WebSocket(so.url); so.ws = ws;
  ws.onopen = () => { so.status = "OPEN"; so.connects++; so.backoff = 1000; if (so.connects > 1) { so.reconnects++; event("RECONNECTED", null, `WebSocket for ${so.name} reconnected (reconnection ${so.reconnects})`); } else event("CONNECTED", null, `WebSocket for ${so.name} connected to fstream.binance.com`); };
  ws.onmessage = (m) => onMessage(so, String(m.data), Date.now(), performance.now());
  ws.onerror = () => log({ event: "websocket_error", socket: so.name });
  ws.onclose = (c) => { if (G.stopping) return; so.status = "DISCONNECTED"; so.disconnects++; if (so === MARKET) for (const st of S.values()) st.synced = false;
    event("DISCONNECTED", null, `WebSocket for ${so.name} closed (code ${c.code}); reconnecting in ${so.backoff / 1000}s`); setTimeout(() => connect(so), so.backoff); so.backoff = Math.min(30_000, so.backoff * 2); };
}
/** Every 250 ms: freshness check (no signals from stale data) and candle close by the exchange clock when no trade has arrived yet. */
function tick() {
  const now = Date.now(), ex = now + G.offset;
  for (const st of S.values()) {
    if (!st.live) continue;
    const why = MARKET.status !== "OPEN" ? "trade WebSocket is not connected" : now - MARKET.lastMsg > 5000 ? `no trade or candle message for ${((now - MARKET.lastMsg) / 1000).toFixed(1)}s` : !st.synced ? "trade stream is being re-synchronised" : PUBLIC.status !== "OPEN" ? "bid/ask WebSocket is not connected" : now - st.bookRecv > 15_000 ? `no bid/ask update for ${((now - st.bookRecv) / 1000).toFixed(0)}s` : "";
    if (why && !st.stale) { st.stale = true; st.staleCount++; event("STALE_DATA", st.sym, `Signals paused: ${why}`); }
    if (!why && st.stale) { st.stale = false; event("DATA_FRESH", st.sym, "Live data is fresh again; signals resumed"); }
    st.eng.armed = !why;
    const cur = st.eng.cur;
    if (st.synced && cur && ex >= cur.t + M5 + 1500) { if (why) st.suppressed++; G.procStart = performance.now(); G.trigger = "exchange clock (+1.5s)"; st.eng.closeBar(); }
  }
}

// ---------- run ----------
async function stop(code: number) {
  if (G.stopping) return; G.stopping = true; event("STOPPED", null, "Research runner stopped"); for (const so of [MARKET, PUBLIC]) { try { so.ws?.close(); } catch { /* closing */ } so.status = "STOPPED"; } await heartbeat("STOPPED"); writeFileSync(`${DIR}/session-summary.json`, JSON.stringify(status("STOPPED"), null, 1)); process.exit(code);
}
for (const s of ["SIGINT", "SIGTERM"] as const) process.on(s, () => { void stop(0); });
const port = Number(process.env["PORT"] ?? 0);
if (port > 0) Bun.serve({ hostname: "0.0.0.0", port, fetch: (r) => (new URL(r.url).pathname === "/healthz" ? new Response("ok") : new Response("Not found", { status: 404 })) });
log({ event: "starting", note: "Plan-42 research signal tracker — public market data only, no orders", saves_to_dashboard: Boolean(APP && SECRET) });
await syncClock(); setInterval(() => { void syncClock(); }, 60_000);
connect(MARKET); connect(PUBLIC);
const restored = await post("active", null);
for (const r of (restored?.active ?? []) as any[]) {
  const st = S.get(r.symbol); if (!st) continue;
  st.eng.active = { id: r.id, source: "LIVE", sym: r.symbol, dir: r.direction, s: r.direction === "LONG" ? 1 : -1, t: Date.parse(r.generated_at), marketPrice: +r.market_price, entry: +r.entry, stop: +r.stop, target: +r.target, rr: +r.rr, riskPct: Math.abs(r.entry - r.stop) / r.entry,
    setup: r.setup, quality: r.quality, score: +r.score, need: +r.score_needed, level: r.level, levelP: parseFloat(String(r.level).split(" ").pop() ?? "0"), regime: r.htf_context, evidence: r.evidence ?? [], status: "ACTIVE", bars: 2, latency: r.latency ?? undefined };
  event("RESTORED", r.symbol, `Continuing to track ${r.id} from its saved Entry/SL/TP`);
}
setInterval(() => { void heartbeat(); }, 10_000); setInterval(() => { void flush(); }, 2000);
for (const st of S.values()) await warm(st);
setInterval(tick, 250);
event("LIVE", null, "All three coins are live; signal generation armed");
if (RUN_SECONDS > 0) setTimeout(() => { void stop(0); }, RUN_SECONDS * 1000);
