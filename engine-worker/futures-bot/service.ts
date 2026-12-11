// Always-on futures bot loop (Plan-13/15): the latest indicator is the ONLY signal source.
// Every closed 15m bar: scan all verified coins, record every confirmed signal with an outcome, execute in the
// current mode, and manage open trades minute by minute. Plan-17: REAL only; real orders are placed only while the owner's
// Live Trading switch is ON (trading_enabled + recorded authorization) and Emergency STOP is off.
import { binanceFetch, BINANCE_REST, BINANCE_WS } from "../binance";
import WebSocket from "../websocket";
import { loadSource, type Bar15, type LatestSignal } from "./latest-indicator";
import { runIndicatorIsolated } from "./isolated-indicator";
import { REQUESTED_SYMBOLS, verifySymbols, type ExchangeSymbol, type SymbolCheck } from "../../src/lib/futures-bot/symbols";
import { BotEngine, type Exchange, type Fill } from "../../src/lib/futures-bot/engine";
import { DEFAULT_SETTINGS, bracketFor, freeMargin, liquidationPrice, lockedMargin, type AccountState, type Bracket, type BotSettings, type SymbolFilters } from "../../src/lib/futures-bot/risk";
import { isLiveOn, type BotClose, type BotCommit, type BotSignalRow, type BotStateResponse } from "../../src/lib/futures-bot/protocol";
import { BinanceFuturesExchange } from "../../src/lib/futures-bot/binance-futures.server";
import { checkBinance } from "../../src/lib/futures-bot/credentials.server";
import { loadSpotBars, SPOT_REST } from "./signal-data";

const cid = (prefix: string, id: string) => `${prefix}-${id}`.slice(0, 36);

export interface BotHost { app<T>(action: string, data: unknown): Promise<T>; instance: string; leaseOwned: boolean;
  botStatus: { status: string; error: string | null }; botLink: { binanceOkAt: number; wsMessageAt: number } }
const TF = 900_000, MIN = 60_000, TAKER = 0.0005;
const BRACKETS_URL = "https://www.binance.com/bapi/futures/v1/friendly/future/common/brackets";

/** Simulated fills at the current Binance price; never contacts order endpoints. */
class LivePaperExchange implements Exchange {
  readonly mode = "PAPER" as const; private n = 0;
  constructor(private bot: FuturesBotService) {}
  filters(s: string) { return Promise.resolve(this.bot.filtersFor(s)); }
  brackets(s: string) { return Promise.resolve(this.bot.bracketsFor(s)); }
  async marketOpen(symbol: string, _side: "LONG" | "SHORT", qty: number): Promise<Fill> {
    return { orderId: `PAPER-${Date.now()}-${++this.n}`, status: "FILLED", executedQty: qty, avgPrice: await this.bot.price(symbol) };
  }
  async placeStop() { return { orderId: `PAPER-SL-${Date.now()}-${++this.n}` }; }
  async marketClose(symbol: string, _side: "LONG" | "SHORT", qty: number): Promise<Fill> {
    return { orderId: `PAPER-X-${++this.n}`, status: "FILLED", executedQty: qty, avgPrice: await this.bot.price(symbol) };
  }
  async positionQty() { return 0; }
}

/** Real Binance USDT-M orders. Sizing inputs (filters, brackets) come from the bot's verified market data. */
class LiveBinanceExchange implements Exchange {
  readonly mode = "REAL" as const;
  constructor(private bot: FuturesBotService, readonly api: BinanceFuturesExchange) {}
  filters(s: string) { return Promise.resolve(this.bot.filtersFor(s)); }
  brackets(s: string) { return Promise.resolve(this.bot.bracketsFor(s)); }
  setLeverage(s: string, lev: number) { return this.api.prepareSymbol(s, lev); }
  async marketOpen(symbol: string, side: "LONG" | "SHORT", qty: number, clientId: string): Promise<Fill> {
    const f = await this.api.marketOpen(symbol, side, qty, clientId);
    return f.executedQty > 0 && !(f.avgPrice > 0) ? { ...f, avgPrice: await this.bot.price(symbol) } : f;
  }
  placeStop(symbol: string, side: "LONG" | "SHORT", qty: number, stop: number, clientId: string) { return this.api.placeStop(symbol, side, qty, stop, clientId); }
  marketClose(symbol: string, side: "LONG" | "SHORT", qty: number, clientId: string) { return this.api.marketClose(symbol, side, qty, clientId); }
  positionQty(symbol: string, side: "LONG" | "SHORT") { return this.api.positionQty(symbol, side); }
}

export class FuturesBotService {
  /** True only while the owner's Live Trading switch is ON, authorization is recorded and Emergency STOP is off. */
  private liveOn = false;
  private keys: { apiKey: string; secret: string } | null = null; private keysAt = 0; private client: BinanceFuturesExchange | null = null;
  private linkAt = 0; private outboundIp: string | null = null; private ipAt = 0; private lastStopCheck = new Map<number, number>();
  private running = false; private timer: ReturnType<typeof setTimeout> | null = null; private busy = false;
  private readonly abort = new AbortController();
  private symbols: SymbolCheck[] = []; private symbolsAt = 0;
  private brackets = new Map<string, Bracket[]>(); private bracketsAt = 0;
  private lastBarClose: number | null = null; private lastManaged = new Map<number, number>();
  private spotHistory = new Map<string, Bar15[]>();
  private socket: WebSocket | null = null; private socketTimer: ReturnType<typeof setTimeout> | null = null; private socketFailures = 0;
  constructor(private readonly host: BotHost, private readonly log = (m: string) => console.log(m)) {}

  start() {
    if (this.running) return; loadSource(); /* refuses to start if the approved indicator file changed */ this.running = true; this.host.botStatus = { status: "RECOVERING", error: null };
    this.log(JSON.stringify({ event: "bot_start", note: "Futures bot started: CRT session filter, spot 15m with 1h/4h zones; futures execution" }));
    this.connectStream(); this.schedule(2000);
  }
  stop() { this.running = false; this.abort.abort(); if (this.timer) clearTimeout(this.timer); if (this.socketTimer) clearTimeout(this.socketTimer); this.socket?.terminate(); }
  /** Binance USDT-M market stream (all-symbol mini tickers). It proves live market connectivity; trading decisions still use closed REST candles. */
  private connectStream() {
    if (!this.running) return;
    this.socketTimer = null;
    const ws = new WebSocket(`${BINANCE_WS}!miniTicker@arr`); this.socket = ws;
    ws.on("open", () => { this.socketFailures = 0; this.log(JSON.stringify({ event: "bot_stream_connected" })); });
    ws.on("message", () => { this.host.botLink.wsMessageAt = Date.now(); });
    ws.on("error", (e: Error) => { this.log(JSON.stringify({ event: "bot_stream_error", error: e.message })); });
    ws.on("close", () => {
      if (this.socket !== ws || !this.running) return;
      this.host.botLink.wsMessageAt = 0; this.socket = null;
      const wait = Math.min(60_000, 2_000 * 2 ** this.socketFailures++);
      this.log(JSON.stringify({ event: "bot_stream_closed", reconnect_in_ms: wait }));
      this.socketTimer = setTimeout(() => this.connectStream(), wait);
    });
  }
  /** Any successful Binance REST reply counts as connection evidence. */
  private async rest(path: string, base?: string): Promise<unknown> {
    const r = await binanceFetch(path, this.abort.signal, base); this.host.botLink.binanceOkAt = Date.now(); return r;
  }
  private schedule(ms: number) { if (this.running) this.timer = setTimeout(() => { void this.tick().finally(() => this.schedule(15_000)); }, ms); }

  filtersFor(s: string): SymbolFilters {
    const c = this.symbols.find((x) => x.symbol === s);
    if (!c?.supported || !c.step || !c.tick) throw new Error(`${s}: exchange filters unavailable`);
    return { stepSize: c.step, tickSize: c.tick, minQty: c.min_qty ?? c.step, maxQty: c.max_qty ?? Number.MAX_SAFE_INTEGER, minNotional: c.min_notional ?? 5 };
  }
  bracketsFor(s: string): Bracket[] { const b = this.brackets.get(s); if (!b) throw new Error(`${s}: Binance leverage brackets unavailable`); return b; }
  async price(s: string): Promise<number> {
    const r = await this.rest(`/fapi/v1/ticker/price?symbol=${s}`) as { price?: string };
    const p = Number(r?.price); if (!(p > 0)) throw new Error(`${s}: no live price`); return p;
  }

  private async commit(p: Omit<BotCommit, "instance_id" | "signals" | "closes" | "alerts"> & Partial<Pick<BotCommit, "signals" | "closes" | "alerts">>) {
    const r = await this.host.app<{ ok: boolean; error?: string }>("bot-commit", { instance_id: this.host.instance, signals: [], closes: [], alerts: [], ...p });
    if (!r.ok) throw new Error(`Bot commit refused: ${r.error ?? "unknown"}`);
  }
  private async refreshMarketData(mode: "PAPER" | "REAL") {
    if (Date.now() - this.symbolsAt > 6 * 3_600_000 || !this.symbols.length) {
      const info = await this.rest("/fapi/v1/exchangeInfo") as { symbols?: ExchangeSymbol[] };
      if (!Array.isArray(info?.symbols)) throw new Error("Binance exchange info unavailable");
      const spotInfo = await this.rest("/api/v3/exchangeInfo", SPOT_REST) as { symbols?: { symbol: string; status: string }[] };
      if (!Array.isArray(spotInfo.symbols)) throw new Error("Binance spot exchange info unavailable");
      const spotSymbols = new Set(spotInfo.symbols.filter((symbol) => symbol.status === "TRADING").map((symbol) => symbol.symbol));
      this.symbols = verifySymbols(REQUESTED_SYMBOLS, info.symbols).map((symbol) => symbol.supported && !spotSymbols.has(symbol.symbol)
        ? { ...symbol, supported: false, reason: "No trading Binance spot pair for the indicator" } : symbol); this.symbolsAt = Date.now();
      const bad = this.symbols.filter((s) => !s.supported);
      await this.commit({ mode, symbols: this.symbols, alerts: bad.length ? [{ kind: "UNSUPPORTED_SYMBOLS", event_id: `bot-unsupported-${bad.map((b) => b.symbol).join(",")}`.slice(0, 120), notify: true,
        detail: `ℹ️ Coin check: ${this.symbols.length - bad.length} of ${this.symbols.length} coins have both Binance spot signals and USDT-M Futures execution.\nNot scanned:\n${bad.map((b) => `• ${b.requested}: ${b.reason}`).join("\n")}`.slice(0, 600) }] : [] });
    }
    if (Date.now() - this.bracketsAt > 6 * 3_600_000 || !this.brackets.size) {
      const res = await fetch(BRACKETS_URL, { method: "POST", headers: { "content-type": "application/json" }, body: "{}", signal: AbortSignal.any([this.abort.signal, AbortSignal.timeout(20_000)]) });
      const list = ((await res.json()) as { data?: { brackets?: { symbol: string; riskBrackets: { bracketNotionalCap: number; bracketMaintenanceMarginRate: number; maxOpenPosLeverage: number }[] }[] } })?.data?.brackets;
      if (!Array.isArray(list)) throw new Error("Binance leverage brackets unavailable");
      for (const b of list) this.brackets.set(b.symbol, b.riskBrackets.map((r) => ({ notionalCap: Number(r.bracketNotionalCap), mmr: Number(r.bracketMaintenanceMarginRate), maxLeverage: Number(r.maxOpenPosLeverage) })));
      this.bracketsAt = Date.now();
    }
  }

  private async bars(symbol: string, interval: "15m" | "1m", start: number | null, end: number, limit: number): Promise<Bar15[]> {
    const q = new URLSearchParams({ symbol, interval, limit: String(limit), endTime: String(end - 1), ...(start !== null ? { startTime: String(start) } : {}) });
    const rows = await this.rest(`/fapi/v1/klines?${q}`, BINANCE_REST);
    if (!Array.isArray(rows)) throw new Error(`${symbol}: malformed candles`);
    const span = interval === "15m" ? TF : MIN;
    return (rows as unknown[][]).map((k) => ({ openTime: Number(k[0]), open: +String(k[1]), high: +String(k[2]), low: +String(k[3]), close: +String(k[4]), volume: +String(k[5]) }))
      .filter((b) => b.openTime + span <= end);
  }

  private async tick() {
    if (this.busy || !this.running || !this.host.leaseOwned) return;
    this.busy = true;
    try {
      const st = await this.host.app<BotStateResponse>("bot-state", {});
      const mode = st.settings.mode;
      this.liveOn = isLiveOn(st);
      await this.refreshMarketData(mode);
      if (Date.now() - this.host.botLink.binanceOkAt > 45_000) await this.rest("/fapi/v1/time");   // keeps the Binance light honest between scans
      if (mode === "REAL") { await this.refreshLink(mode); await this.manageReal(st); } else await this.manage(st);
      const latestClose = Math.floor(Date.now() / TF) * TF;
      if (this.lastBarClose === null) this.lastBarClose = st.last_bar_close ? Date.parse(st.last_bar_close) : null;
      if (this.lastBarClose === null) {
        // First start: begin from the current bar; historical signals are never executed or announced.
        this.lastBarClose = latestClose;
        await this.commit({ mode, scanner: { status: "WAITING", last_scan_at: null, last_bar_close: new Date(latestClose).toISOString(), scanned: 0, failed: 0, scan_ms: null, error: null },
          alerts: [{ kind: "BOT_STARTED", event_id: `bot-started-${latestClose}`, notify: true, detail: `🤖 Futures bot started in ${mode} mode. Scanning ${this.symbols.filter((s) => s.supported).length} coins on every closed 15m bar (latest indicator only). Live Trading: ${this.liveOn ? "ON — real orders" : "OFF — signals are recorded, no orders"}.` }] });
      } else if (latestClose > this.lastBarClose && Date.now() - latestClose >= 5_000) {
        await this.scan(st, latestClose);
      }
      this.host.botStatus = { status: "RUNNING", error: null };
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      this.host.botStatus = { status: "ERROR", error: msg.slice(0, 400) };
      this.log(JSON.stringify({ event: "bot_error", error: msg }));
    } finally { this.busy = false; }
  }

  private account(st: BotStateResponse): AccountState {
    return { realizedBalance: Number(st.account.realized_balance), peakBalance: Number(st.account.peak_balance), dayStartBalance: Number(st.account.realized_balance),
      consecutiveLosses: st.account.consecutive_losses, pausedUntil: null,
      open: st.open.map((t) => ({ id: t.signal_id, slot: t.slot, symbol: t.symbol, side: t.direction, entry: Number(t.entry_price), stop: Number(t.stop_price), qty: Number(t.qty), margin: Number(t.margin), riskAmount: Number(t.risk_amount) })) };
  }
  private settings(st: BotStateResponse): BotSettings {
    const s = st.settings;
    return { ...DEFAULT_SETTINGS, riskPct: Number(s.risk_pct), leverage: s.leverage, maxSlots: s.max_slots, maxNotional: Number(s.max_notional),
      minQtyMaxRiskPct: Number(s.min_qty_max_risk_pct), drawdownReducePct: Number(s.drawdown_reduce_pct), drawdownHaltPct: Number(s.drawdown_halt_pct) };
  }

  /** One scan per closed 15m bar. Signals confirmed on bars the bot missed are recorded and alerted, never executed late. */
  private async scan(st0: BotStateResponse, latestClose: number) {
    if (this.lastBarClose === null) return;
    const started = Date.now(); const mode = st0.settings.mode; let from = this.lastBarClose;
    const gapAlerts: BotCommit["alerts"] = [];
    if (latestClose - from > 16 * TF) {
      // Long outage: record the gap once instead of replaying a day of stale signals as alerts.
      gapAlerts.push({ kind: "SCAN_GAP", event_id: `bot-gap-${from}-${latestClose}`, notify: true,
        detail: `⚠️ The bot was not scanning from ${new Date(from).toISOString().slice(0, 16)} to ${new Date(latestClose - 16 * TF).toISOString().slice(0, 16)} UTC. Signals in that time were not checked or traded.` });
      from = latestClose - 16 * TF;
    }
    const supported = this.symbols.filter((s) => s.supported); let scanned = 0, failed = 0; const errors: string[] = [];
    this.log(JSON.stringify({ event: "bot_scan_start", bar_close: new Date(latestClose).toISOString(), coins: this.symbols.filter((s) => s.supported).length }));
    await this.commit({ mode, alerts: gapAlerts, scanner: { status: "SCANNING", last_scan_at: null, last_bar_close: new Date(from).toISOString(), scanned: 0, failed: 0, scan_ms: null, error: null } });
    for (const sym of supported) {
      if (!this.running || !this.host.leaseOwned) return;
      let found: LatestSignal[];
      try {
        if (!sym.tick) throw new Error("Spot indicator tick precision unavailable");
        const cached = this.spotHistory.get(sym.symbol), last = cached?.at(-1);
        const missing = last ? (latestClose - last.openTime - TF) / TF : null;
        const fresh = missing !== null && missing > 0 && missing <= 10_000
          ? await loadSpotBars(sym.symbol, latestClose, (path, base) => this.rest(path, base), missing)
          : await loadSpotBars(sym.symbol, latestClose, (path, base) => this.rest(path, base));
        const bars = cached && missing !== null && missing > 0 && missing <= 10_000 ? [...cached, ...fresh].slice(-10_000) : fresh;
        this.spotHistory.set(sym.symbol, bars);
        // Plan-31: each coin runs in its own short-lived process so memory is returned after every coin.
        found = (await runIndicatorIsolated(sym.symbol, sym.tick, bars)).filter((s) => s.confirmedAt > from && s.confirmedAt <= latestClose);
        scanned++;
      } catch (e) { failed++; errors.push(`${sym.symbol}: ${e instanceof Error ? e.message : e}`); continue; }
      finally {
        // Progress every 20 coins, so a long scan is visibly alive on the dashboard and in the host's log.
        const done = scanned + failed;
        if (done % 20 === 0 && done < supported.length) {
          this.log(JSON.stringify({ event: "bot_scan_progress", done, of: supported.length, failed, seconds: Math.round((Date.now() - started) / 1000), memory_mb: Math.round(process.memoryUsage().rss / 1e6) }));
          await this.commit({ mode, scanner: { status: "SCANNING", last_scan_at: null, last_bar_close: new Date(from).toISOString(), scanned, failed, scan_ms: null, error: null } }).catch(() => undefined);
        }
      }
      for (const sig of found) await this.handleSignal(sig, sig.confirmedAt === latestClose ? null : "Signal confirmed while the bot was not scanning; not executed late");
    }
    this.lastBarClose = latestClose;
    const alerts = failed ? [{ kind: "SCAN_ERRORS", event_id: `bot-scanerr-${latestClose}`, notify: failed >= Math.max(5, supported.length / 10),
      detail: `⚠️ Scan of the ${new Date(latestClose).toISOString().slice(11, 16)} UTC bar: ${failed} coin(s) could not be checked.\n${errors.slice(0, 8).join("\n")}` }] : [];
    this.log(JSON.stringify({ event: "bot_scan_complete", bar_close: new Date(latestClose).toISOString(), scanned, failed, seconds: Math.round((Date.now() - started) / 1000), memory_mb: Math.round(process.memoryUsage().rss / 1e6) }));
    await this.commit({ mode, alerts, scanner: { status: "WAITING", last_scan_at: new Date().toISOString(), last_bar_close: new Date(latestClose).toISOString(), scanned, failed, scan_ms: Date.now() - started, error: errors[0]?.slice(0, 400) ?? null } });
  }

  private async handleSignal(sig: LatestSignal, missedReason: string | null) {
    const st = await this.host.app<BotStateResponse>("bot-state", {});   // fresh balance and slots for each signal
    const mode = st.settings.mode; const acct = this.account(st); const cfg = this.settings(st);
    const base = { signal_id: sig.id, mode, symbol: sig.symbol, direction: sig.side, signal_time: new Date(sig.confirmedAt).toISOString(), entry: sig.entry, stop: sig.stop, target: sig.target,
      stop_pct: Math.abs(sig.entry - sig.stop) / sig.entry, balance: acct.realizedBalance, open_trades: acct.open.length, locked: lockedMargin(acct), free: freeMargin(acct) };
    const record = (row: BotSignalRow, alerts: BotCommit["alerts"] = []) => this.commit({ mode, signals: [row], alerts, snapshot: { reason: row.trade ? "Trade opened" : "Signal recorded" } });
    const skip = (outcome: BotSignalRow["outcome"], reason: string) => record({ ...base, result: outcome === "Safety Restricted" ? "SKIPPED" : "FAILED", skip_reason: reason, outcome });
    if (missedReason) return skip("Technical Error", missedReason);
    if (st.settings.emergency_stop) return skip("Safety Restricted", "Emergency STOP is on");
    if (!st.settings.trading_enabled || (mode === "REAL" && !st.settings.real_authorized_at)) return skip("Safety Restricted", "Live Trading is OFF");
    let exchange: Exchange = new LivePaperExchange(this);
    if (mode === "REAL") {
      // Real balance and orders: Binance is the source of truth for the wallet used in sizing.
      try {
        const api = await this.api(); exchange = new LiveBinanceExchange(this, api);
        const w = await this.wallet(api); acct.realizedBalance = w.balance; acct.peakBalance = Math.max(acct.peakBalance, w.balance);
        base.balance = w.balance; base.free = freeMargin(acct);
        if (!(w.balance > 0)) return skip("Safety Restricted", "Binance Futures wallet has no USDT balance");
      } catch (e) { return skip("Technical Error", `Binance account unavailable: ${e instanceof Error ? e.message : e}`); }
    }
    let now: number;
    try { now = await this.price(sig.symbol); } catch (e) { return skip("Technical Error", `No live price: ${e instanceof Error ? e.message : e}`); }
    if ((sig.side === "LONG" && (now <= sig.stop || now >= sig.target)) || (sig.side === "SHORT" && (now >= sig.stop || now <= sig.target)))
      return skip("Safety Restricted", `Price ${now} already beyond the signal's stop or target`);
    const engine = new BotEngine(acct, cfg, exchange, () => mode !== "REAL" || this.liveOn);
    let ev;
    try { ev = await engine.submit({ id: sig.id, symbol: sig.symbol, side: sig.side, entry: now, stop: sig.stop, time: sig.confirmedAt }); }
    catch (e) { return skip("Technical Error", `Execution error: ${e instanceof Error ? e.message : e}`); }
    if (ev.type === "SKIPPED") return skip("Safety Restricted", ev.reason);
    if (ev.type === "FAILED") return skip(/REJECTED|EXPIRED|CANCELED/.test(ev.reason) ? "Exchange Rejected" : "Technical Error", ev.reason);
    if (ev.type === "STOP_FAILED") return record({ ...base, result: "FAILED", outcome: "Technical Error", skip_reason: `Stop-loss could not be placed; emergency close ${ev.closed ? "completed" : `left ${ev.residualQty} open`}` },
      [{ kind: "STOP_FAILED", event_id: `bot-stopfail-${sig.id}`, notify: true, detail: `🚨 URGENT: stop-loss failed for ${sig.symbol} ${sig.side}. Emergency close ${ev.closed ? "completed" : `INCOMPLETE — ${ev.residualQty} still open, check Binance now`}.` }]);
    if (ev.type !== "OPENED") return;
    const t = ev.trade;
    if (exchange instanceof LiveBinanceExchange) {
      // Exchange-side take profit; if Binance refuses it, manageReal closes at market when the target is reached.
      const tp = await exchange.api.placeTakeProfit(t.symbol, t.side, t.qty, sig.target, cid("t", sig.id)).catch(() => null);
      if (!tp) ev.notes.push("Take-profit not accepted by Binance; the bot closes at the target itself");
    }
    const liq = liquidationPrice(t.side, t.entry, t.qty, t.margin, bracketFor(this.bracketsFor(t.symbol), t.qty * t.entry)?.mmr ?? cfg.maintenanceMarginRate);
    return record({ ...base, result: "OPENED", skip_reason: null, outcome: "Executed", trade: { slot: t.slot, entry: t.entry, stop: t.stop, target: sig.target, qty: t.qty,
      notional: t.qty * t.entry, margin: t.margin, risk: t.riskAmount, leverage: ev.leverage, liquidation: liq, notes: ev.notes, entry_order_id: ev.orderId, stop_order_id: ev.stopOrderId,
      fees: t.qty * t.entry * TAKER, opened_at: new Date().toISOString() } });
  }

  /** Signed Binance client. Keys: Railway variables if set, otherwise the project secret over the authenticated engine API (refreshed so a changed key applies). */
  private async api(): Promise<BinanceFuturesExchange> {
    if (!this.client || Date.now() - this.keysAt > 10 * MIN) {
      const apiKey = process.env["BINANCE_API_KEY"]?.trim(), secret = process.env["BINANCE_API_SECRET"]?.trim();
      const env = apiKey && secret ? { apiKey, secret } : null;
      const keys = env ?? (await this.host.app<{ keys: { apiKey: string; secret: string } | null }>("bot-keys", {})).keys;
      if (!keys) throw new Error("No Binance API key saved");
      if (!this.client || keys.apiKey !== this.keys?.apiKey || keys.secret !== this.keys?.secret) this.client = new BinanceFuturesExchange(keys.apiKey, keys.secret, () => this.liveOn);
      this.keys = keys; this.keysAt = Date.now();
    }
    if (!this.client) throw new Error("Binance client unavailable");
    return this.client;
  }
  private async wallet(api: BinanceFuturesExchange) {
    const acct = await api.account() as { assets?: { asset: string; walletBalance: string; availableBalance: string }[] };
    const usdt = acct.assets?.find((a) => a.asset === "USDT");
    return { balance: Number(usdt?.walletBalance ?? 0), available: Number(usdt?.availableBalance ?? 0) };
  }
  /** The service's own public IP (what Binance sees) — shown on the website for the key's trusted-IP list. */
  private async ip(): Promise<string | null> {
    if (Date.now() - this.ipAt > 2 * MIN - 5_000) {
      this.ipAt = Date.now();
      try { const r = await fetch("https://api.ipify.org?format=json", { signal: AbortSignal.timeout(8_000) }); this.outboundIp = ((await r.json()) as { ip?: string }).ip ?? null; } catch { /* keep last */ }
    }
    return this.outboundIp;
  }
  /** Every 2 minutes: read-only key check from this server's IP, plus the real wallet balance. Never throws. */
  private async refreshLink(mode: "PAPER" | "REAL") {
    if (Date.now() - this.linkAt < 2 * MIN) return; this.linkAt = Date.now();
    const checkedFrom = await this.ip();
    try {
      const api = await this.api(); const keys = this.keys;
      if (!keys) throw new Error("Binance keys unavailable");
      const link = { ...(await checkBinance(keys.apiKey, keys.secret)), checkedFrom };
      await this.commit({ mode, link, ...(link.walletBalance !== null && link.availableBalance !== null ? { wallet: { balance: link.walletBalance, available: link.availableBalance } } : {}) });
      void api;
    } catch (e) {
      await this.commit({ mode, link: { ok: false, checkedAt: new Date().toISOString(), futuresEnabled: null, withdrawalsDisabled: null, canTrade: null, walletBalance: null,
        availableBalance: null, openPositions: null, error: (e instanceof Error ? e.message : String(e)).slice(0, 300), checkedFrom } }).catch(() => undefined);
    }
  }

  /** Real positions: Binance holds the stop and target. Each minute confirm the stop is live, close at target if Binance has no TP, and record closes from Binance fills. */
  private async manageReal(st: BotStateResponse) {
    if (!st.open.length) return;
    const api = await this.api(); const closes: BotClose[] = []; const alerts: BotCommit["alerts"] = [];
    for (const t of st.open) {
      const side = t.direction; const qty = await api.positionQty(t.symbol, side);
      if (qty > 0) {
        if (Date.now() - (this.lastStopCheck.get(t.id) ?? 0) >= MIN) {
          this.lastStopCheck.set(t.id, Date.now());
          const stop = await api.algoOrder(cid("s", t.signal_id));
          if (!stop || !["NEW", "TRIGGERING", "TRIGGERED"].includes(stop.algoStatus)) {
            const again = await api.placeStop(t.symbol, side, qty, Number(t.stop_price), cid("r", `${t.signal_id}-${Math.floor(Date.now() / MIN)}`)).catch(() => null);
            if (!again) {
              await api.marketClose(t.symbol, side, qty, cid("xr", t.signal_id)).catch(() => null);
              alerts.push({ kind: "STOP_FAILED", event_id: `bot-stoplost-${t.id}`, notify: true, detail: `🚨 URGENT: the stop-loss for ${t.symbol} ${side} was no longer on Binance and could not be replaced. The bot sent an emergency market close — check Binance now.` });
            }
          }
        }
        const target = t.target_price === null ? null : Number(t.target_price);
        if (target !== null) {
          const now = await this.price(t.symbol);
          if (side === "LONG" ? now >= target : now <= target) {
            const tp = await api.algoOrder(cid("t", t.signal_id));
            if (!tp || !["NEW", "TRIGGERING", "TRIGGERED", "FINISHED"].includes(tp.algoStatus)) await api.marketClose(t.symbol, side, qty, cid("tx", t.signal_id)).catch(() => null);
          }
        }
        continue;
      }
      // Position is gone on Binance: record the real result from Binance's own fills.
      const since = Date.parse(t.opened_at) - 5_000;
      const fills = await api.userTrades(t.symbol, since);
      const exitSide = side === "LONG" ? "SELL" : "BUY"; const exits = fills.filter((f) => f.side === exitSide);
      const exitQty = exits.reduce((a, f) => a + Number(f.qty), 0);
      const exitPx = exitQty > 0 ? exits.reduce((a, f) => a + Number(f.price) * Number(f.qty), 0) / exitQty : await this.price(t.symbol);
      const gross = fills.reduce((a, f) => a + Number(f.realizedPnl), 0);
      const fees = fills.filter((f) => f.commissionAsset === "USDT").reduce((a, f) => a + Number(f.commission), 0);
      const funding = ((await api.income({ symbol: t.symbol, incomeType: "FUNDING_FEE", startTime: since }).catch(() => [])) as { income: string }[]).reduce((a, r) => a + Number(r.income), 0);
      const [stop, tp, forced] = await Promise.all([api.algoOrder(cid("s", t.signal_id)), api.algoOrder(cid("t", t.signal_id)), api.forceOrders(t.symbol, since).catch(() => [])]);
      const hit = (o: { algoStatus: string } | null) => !!o && ["TRIGGERED", "FINISHED"].includes(o.algoStatus);
      const reason: BotClose["reason"] = forced.length ? "Liquidation" : hit(stop) ? "Stop loss" : hit(tp) ? "Take profit" : "Manual close";
      await api.cancelAllAlgo(t.symbol).catch(() => undefined);   // never leave a stray reduce-only order behind
      const lastAt = exits.length ? Math.max(...exits.map((f) => f.time)) : Date.now();
      closes.push({ trade_id: t.id, exit: exitPx, gross, fees, funding, net: gross - fees + funding, reason, closed_at: new Date(lastAt).toISOString() });
    }
    if (closes.length || alerts.length) await this.commit({ mode: "REAL", closes, alerts, ...(closes.length ? { snapshot: { reason: "Trade closed" } } : {}) });
    if (closes.length) { const w = await this.wallet(api); await this.commit({ mode: "REAL", wallet: w }); }
  }

  /** Paper exits from closed 1m Binance candles: stop first when a minute touches both (conservative). */
  private async manage(st: BotStateResponse) {
    const closes: BotClose[] = []; const end = Math.floor(Date.now() / MIN) * MIN;
    for (const t of st.open) {
      if (t.target_price === null) continue;
      const since = Math.max(this.lastManaged.get(t.id) ?? 0, Math.floor(Date.parse(t.opened_at) / MIN) * MIN + MIN);
      if (since >= end) continue;
      const mins = await this.bars(t.symbol, "1m", since, end, 1000);
      let exit: { price: number; reason: BotClose["reason"]; at: number } | null = null;
      for (const m of mins) {
        const stopHit = t.direction === "LONG" ? m.low <= t.stop_price : m.high >= t.stop_price;
        const tpHit = t.direction === "LONG" ? m.high >= Number(t.target_price) : m.low <= Number(t.target_price);
        if (stopHit) { exit = { price: Number(t.stop_price), reason: "Stop loss", at: m.openTime + MIN }; break; }
        if (tpHit) { exit = { price: Number(t.target_price), reason: "Take profit", at: m.openTime + MIN }; break; }
      }
      const lastMinute = mins.at(-1);
      this.lastManaged.set(t.id, lastMinute ? lastMinute.openTime + MIN : since);
      if (!exit) continue;
      const qty = Number(t.qty), entry = Number(t.entry_price);
      const gross = (t.direction === "LONG" ? exit.price - entry : entry - exit.price) * qty;
      const fees = Number(t.fees) + exit.price * qty * TAKER;
      closes.push({ trade_id: t.id, exit: exit.price, gross, fees, funding: 0, net: gross - fees, reason: exit.reason, closed_at: new Date(exit.at).toISOString() });
    }
    if (closes.length) await this.commit({ mode: st.settings.mode, closes, snapshot: { reason: "Trade closed" } });
  }
}

