// Always-on futures bot loop (Plan-13/15): the latest indicator is the ONLY signal source.
// Every closed 15m bar: scan all verified coins, record every confirmed signal with an outcome, execute in the
// current mode (PAPER only until real trading is separately authorized), and manage open trades minute by minute.
import { binanceFetch, BINANCE_REST, BINANCE_WS } from "../binance";
import WebSocket from "../websocket";
import { runLatestIndicator, loadSource, type Bar15, type LatestSignal } from "./latest-indicator";
import { REQUESTED_SYMBOLS, verifySymbols, type ExchangeSymbol, type SymbolCheck } from "../../src/lib/futures-bot/symbols";
import { BotEngine, type Exchange, type Fill } from "../../src/lib/futures-bot/engine";
import { DEFAULT_SETTINGS, freeMargin, liquidationPrice, lockedMargin, type AccountState, type Bracket, type BotSettings, type SymbolFilters } from "../../src/lib/futures-bot/risk";
import type { BotClose, BotCommit, BotSignalRow, BotStateResponse } from "../../src/lib/futures-bot/protocol";

export interface BotHost { app<T>(action: string, data: unknown): Promise<T>; instance: string; leaseOwned: boolean;
  botStatus: { status: string; error: string | null }; botLink: { binanceOkAt: number; wsMessageAt: number } }
const TF = 900_000, MIN = 60_000, TAKER = 0.0005, BARS = 1500;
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

export class FuturesBotService {
  private running = false; private timer: ReturnType<typeof setTimeout> | null = null; private busy = false;
  private readonly abort = new AbortController();
  private symbols: SymbolCheck[] = []; private symbolsAt = 0;
  private brackets = new Map<string, Bracket[]>(); private bracketsAt = 0;
  private lastBarClose: number | null = null; private lastManaged = new Map<number, number>();
  private source = ""; private socket: WebSocket | null = null; private socketTimer: ReturnType<typeof setTimeout> | null = null; private socketFailures = 0;
  constructor(private readonly host: BotHost, private readonly log = (m: string) => console.log(m)) {}

  start() {
    if (this.running) return; this.source = loadSource(); this.running = true; this.host.botStatus = { status: "RECOVERING", error: null };
    this.log(JSON.stringify({ event: "bot_start", note: "Futures bot started: latest indicator, 15m with 1h/4h zones" }));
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

  private async commit(p: Omit<BotCommit, "instance_id">) {
    const r = await this.host.app<{ ok: boolean; error?: string }>("bot-commit", { instance_id: this.host.instance, signals: [], closes: [], alerts: [], ...p });
    if (!r.ok) throw new Error(`Bot commit refused: ${r.error ?? "unknown"}`);
  }
  private async refreshMarketData(mode: "PAPER" | "REAL") {
    if (Date.now() - this.symbolsAt > 6 * 3_600_000 || !this.symbols.length) {
      const info = await this.rest("/fapi/v1/exchangeInfo") as { symbols?: ExchangeSymbol[] };
      if (!Array.isArray(info?.symbols)) throw new Error("Binance exchange info unavailable");
      this.symbols = verifySymbols(REQUESTED_SYMBOLS, info.symbols); this.symbolsAt = Date.now();
      const bad = this.symbols.filter((s) => !s.supported);
      await this.commit({ mode, symbols: this.symbols, alerts: bad.length ? [{ kind: "UNSUPPORTED_SYMBOLS", event_id: `bot-unsupported-${bad.map((b) => b.symbol).join(",")}`.slice(0, 120), notify: true,
        detail: `ℹ️ Coin check: ${this.symbols.length - bad.length} of ${this.symbols.length} coins are tradable on Binance USDT-M Futures.\nNot scanned:\n${bad.map((b) => `• ${b.requested}: ${b.reason}`).join("\n")}` }] : [] });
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
      if (mode === "REAL" && !st.settings.real_authorized_at) throw new Error("REAL mode without recorded authorization — refusing to trade");
      if (mode === "REAL") throw new Error("Real order execution is not switched on in this worker release");
      await this.refreshMarketData(mode);
      if (Date.now() - this.host.botLink.binanceOkAt > 45_000) await this.rest("/fapi/v1/time");   // keeps the Binance light honest between scans
      await this.manage(st);
      const latestClose = Math.floor(Date.now() / TF) * TF;
      if (this.lastBarClose === null) this.lastBarClose = st.last_bar_close ? Date.parse(st.last_bar_close) : null;
      if (this.lastBarClose === null) {
        // First start: begin from the current bar; historical signals are never executed or announced.
        this.lastBarClose = latestClose;
        await this.commit({ mode, scanner: { status: "WAITING", last_scan_at: null, last_bar_close: new Date(latestClose).toISOString(), scanned: 0, failed: 0, scan_ms: null, error: null },
          alerts: [{ kind: "BOT_STARTED", event_id: `bot-started-${latestClose}`, notify: true, detail: `🤖 Futures bot started in ${mode} mode. Scanning ${this.symbols.filter((s) => s.supported).length} coins on every closed 15m bar (latest indicator only). Real trading: OFF.` }] });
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
    return { ...DEFAULT_SETTINGS, riskPct: Number(s.risk_pct), leverage: s.leverage, maxSlots: s.max_slots, maxOpenRiskPct: Number(s.max_open_risk_pct), maxNotional: Number(s.max_notional),
      minQtyMaxRiskPct: Number(s.min_qty_max_risk_pct), drawdownReducePct: Number(s.drawdown_reduce_pct), drawdownHaltPct: Number(s.drawdown_halt_pct) };
  }

  /** One scan per closed 15m bar. Signals confirmed on bars the bot missed are recorded and alerted, never executed late. */
  private async scan(st0: BotStateResponse, latestClose: number) {
    const started = Date.now(); const mode = st0.settings.mode; let from = this.lastBarClose!;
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
        const bars = await this.bars(sym.symbol, "15m", null, latestClose, BARS);
        found = (await runLatestIndicator(sym.symbol, sym.tick!, bars, this.source)).filter((s) => s.confirmedAt > from && s.confirmedAt <= latestClose);
        scanned++;
      } catch (e) { failed++; errors.push(`${sym.symbol}: ${e instanceof Error ? e.message : e}`); continue; }
      for (const sig of found) await this.handleSignal(sig, sig.confirmedAt === latestClose ? null : "Signal confirmed while the bot was not scanning; not executed late");
    }
    this.lastBarClose = latestClose;
    const alerts = failed ? [{ kind: "SCAN_ERRORS", event_id: `bot-scanerr-${latestClose}`, notify: failed >= Math.max(5, supported.length / 10),
      detail: `⚠️ Scan of the ${new Date(latestClose).toISOString().slice(11, 16)} UTC bar: ${failed} coin(s) could not be checked.\n${errors.slice(0, 8).join("\n")}` }] : [];
    this.log(JSON.stringify({ event: "bot_scan_complete", bar_close: new Date(latestClose).toISOString(), scanned, failed, seconds: Math.round((Date.now() - started) / 1000) }));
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
    if (!st.settings.trading_enabled || st.settings.emergency_stop) return skip("Safety Restricted", st.settings.emergency_stop ? "Emergency STOP is on" : "Trading switched off");
    let now: number;
    try { now = await this.price(sig.symbol); } catch (e) { return skip("Technical Error", `No live price: ${e instanceof Error ? e.message : e}`); }
    if ((sig.side === "LONG" && (now <= sig.stop || now >= sig.target)) || (sig.side === "SHORT" && (now >= sig.stop || now <= sig.target)))
      return skip("Safety Restricted", `Price ${now} already beyond the signal's stop or target`);
    const engine = new BotEngine(acct, cfg, new LivePaperExchange(this), () => true);
    let ev;
    try { ev = await engine.submit({ id: sig.id, symbol: sig.symbol, side: sig.side, entry: now, stop: sig.stop, time: sig.confirmedAt }); }
    catch (e) { return skip("Technical Error", `Execution error: ${e instanceof Error ? e.message : e}`); }
    if (ev.type === "SKIPPED") return skip("Safety Restricted", ev.reason);
    if (ev.type === "FAILED") return skip(/REJECTED|EXPIRED|CANCELED/.test(ev.reason) ? "Exchange Rejected" : "Technical Error", ev.reason);
    if (ev.type === "STOP_FAILED") return record({ ...base, result: "FAILED", outcome: "Technical Error", skip_reason: `Stop-loss could not be placed; emergency close ${ev.closed ? "completed" : `left ${ev.residualQty} open`}` },
      [{ kind: "STOP_FAILED", event_id: `bot-stopfail-${sig.id}`, notify: true, detail: `🚨 URGENT: stop-loss failed for ${sig.symbol} ${sig.side}. Emergency close ${ev.closed ? "completed" : `INCOMPLETE — ${ev.residualQty} still open, check Binance now`}.` }]);
    if (ev.type !== "OPENED") return;
    const t = ev.trade;
    const liq = liquidationPrice(t.side, t.entry, t.qty, t.margin, this.bracketsFor(t.symbol)[0]?.mmr ?? cfg.maintenanceMarginRate);
    return record({ ...base, result: "OPENED", skip_reason: null, outcome: "Executed", trade: { slot: t.slot, entry: t.entry, stop: t.stop, target: sig.target, qty: t.qty,
      notional: t.qty * t.entry, margin: t.margin, risk: t.riskAmount, leverage: ev.leverage, liquidation: liq, notes: ev.notes, entry_order_id: ev.orderId, stop_order_id: ev.stopOrderId,
      fees: t.qty * t.entry * TAKER, opened_at: new Date().toISOString() } });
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
      this.lastManaged.set(t.id, mins.length ? mins.at(-1)!.openTime + MIN : since);
      if (!exit) continue;
      const qty = Number(t.qty), entry = Number(t.entry_price);
      const gross = (t.direction === "LONG" ? exit.price - entry : entry - exit.price) * qty;
      const fees = Number(t.fees) + exit.price * qty * TAKER;
      closes.push({ trade_id: t.id, exit: exit.price, gross, fees, funding: 0, net: gross - fees, reason: exit.reason, closed_at: new Date(exit.at).toISOString() });
    }
    if (closes.length) await this.commit({ mode: st.settings.mode, closes, snapshot: { reason: "Trade closed" } });
  }
}
