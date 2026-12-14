// Plan-40 offline study: "LinReg Candles + Kalman Buy (Entry=Signal Close, SL=2nd Candle Wick, RR 1:3)" on Binance SPOT 5m charts for
// NEARUSDT, LINKUSDT, PENGUUSDT (same coins, window and account as Plan-36/38). Signals 1 Jun – 31 Jul 2026.
// Owner's execution rules (backtest only, indicator unchanged):
//   1. Entry window: the next 3 five-minute candles after the signal; buy at the first real Binance USD-M futures trade at or below the
//      indicator's Entry. Not reached → the signal expires for good.
//   2. TP (original) active from the fill.
//   3. SL (original) inactive for 2 complete 5-minute candles after the fill; then checked against the first real trade: already at or
//      below the SL → market close at that real price; otherwise the SL is active at its original price until the trade closes.
// Every event is resolved trade by trade (Binance futures aggTrades archive) in the minutes where a level could be touched.
// $10, 10 slots, 10% of the current balance at the original stop, dynamic leverage (bot's sizeTrade), cross, taker fees, slippage,
// funding; liquidation checked while the SL is inactive. Research only: never imported by the live bot.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { runBotLogic, type BlTrade } from "../plan-39/linreg-kalman-botlogic";
import type { Bar } from "../plan-36/linreg-kalman";
import { verifySymbols, type ExchangeSymbol } from "../../src/lib/futures-bot/symbols";
import { sizeTrade, DEFAULT_SETTINGS, type BotSettings, type Bracket, type SymbolFilters, type AccountState, type OpenTrade } from "../../src/lib/futures-bot/risk";

const M1 = 60_000, M5 = 300_000, OUT = process.env["PLAN40_OUT"] ?? "/tmp/plan40", ZIPS = "/tmp/plan38/zips", BARS = "/tmp/plan37/bars";
const COINS = ["NEARUSDT", "LINKUSDT", "PENGUUSDT"];
const D15 = Date.UTC(2026, 4, 15), WARM = Date.UTC(2026, 4, 25), FROM = Date.UTC(2026, 5, 1), SIGNAL_END = Date.UTC(2026, 7, 1), END = Date.UTC(2026, 7, 16);
// PLAN40_SL_DELAY is only for the comparison run (0 = SL active from the fill); the owner's rule is 2.
const ENTRY_CANDLES = 3, SL_DELAY_CANDLES = Number(process.env["PLAN40_SL_DELAY"] ?? 2), START = 10, TAKER = 0.0005, SLIP = 0.0002;
const CFG: BotSettings = { ...DEFAULT_SETTINGS, sizing: "RISK", riskPct: 0.10, leverage: 5, maxSlots: 10, minQtyMaxRiskPct: 0.10, drawdownReducePct: Infinity, drawdownHaltPct: Infinity };
mkdirSync(`${OUT}/reports`, { recursive: true });

async function get(url: string, init?: RequestInit): Promise<any> {
  for (let i = 0; i < 6; i++) {
    try { const r = await fetch(url, { ...init, signal: AbortSignal.timeout(30_000) }); if (r.ok) return r.json(); } catch (e) { if (i === 5) throw e; }
    await new Promise((s) => setTimeout(s, 2000 * (i + 1)));
  }
  throw new Error("request failed");
}
const iso = (t: number | null) => (t === null ? "" : new Date(t).toISOString().replace("T", " ").slice(0, 19));
const isoMs = (t: number | null) => (t === null ? "" : new Date(t).toISOString().replace("T", " ").slice(0, 23));
const csv = (rows: Record<string, unknown>[]) => { const cols = Object.keys(rows[0] ?? { none: "" }); return [cols.join(","), ...rows.map((r) => cols.map((c) => String(r[c] ?? "")).join(","))].join("\n") + "\n"; };
const mean = (x: number[]) => (x.length ? x.reduce((a, b) => a + b, 0) / x.length : 0);
const p8 = (x: number | null) => (x === null ? "" : +x.toPrecision(8));
const load1m = (tag: string, sym: string): Bar[] => (JSON.parse(readFileSync(`${BARS}/${tag}-${sym}.json`, "utf8")) as Omit<Bar, "volume">[]).map((b) => ({ ...b, volume: 0 }));
function to5m(m1: Bar[], from: number): Bar[] {
  const out: Bar[] = [];
  for (const b of m1) {
    if (b.openTime < from) continue; const k = Math.floor(b.openTime / M5) * M5, last = out.at(-1);
    if (last && last.openTime === k) { last.high = Math.max(last.high, b.high); last.low = Math.min(last.low, b.low); last.close = b.close; }
    else out.push({ openTime: k, open: b.open, high: b.high, low: b.low, close: b.close, volume: 0 });
  }
  return out;
}
// ---------- trade-by-trade data (Binance USD-M futures aggTrades daily archive) ----------
type Ticks = { t: Float64Array; p: Float64Array };
const dayCache = new Map<string, Ticks>();
function dayTicks(sym: string, day: number): Ticks {
  const d = new Date(day).toISOString().slice(0, 10), k = `${sym}|${d}`;
  const hit = dayCache.get(k); if (hit) return hit;
  const f = `${ZIPS}/${sym}-aggTrades-${d}.zip`;
  if (!existsSync(f)) throw new Error(`missing tick archive ${f}`);
  const text = new TextDecoder().decode(Bun.spawnSync(["unzip", "-p", f], { stdout: "pipe" }).stdout);
  const lines = text.split("\n"); const t = new Float64Array(lines.length), p = new Float64Array(lines.length); let n = 0;
  for (const ln of lines) { if (!ln || ln.charCodeAt(0) > 57) continue; const c = ln.split(","); p[n] = +c[1]!; t[n] = +c[5]!; n++; }
  const out = { t: t.subarray(0, n), p: p.subarray(0, n) };
  if (dayCache.size > 8) dayCache.delete(dayCache.keys().next().value!);
  dayCache.set(k, out); return out;
}
let tickMinutes = 0;
function minuteTicks(sym: string, m: number): { t: number; p: number }[] {
  tickMinutes++; const d = dayTicks(sym, Math.floor(m / 86_400_000) * 86_400_000); const out: { t: number; p: number }[] = [];
  let lo = 0, hi = d.t.length; while (lo < hi) { const x = (lo + hi) >> 1; if (d.t[x]! < m) lo = x + 1; else hi = x; }
  for (let i = lo; i < d.t.length && d.t[i]! < m + M1; i++) out.push({ t: d.t[i]!, p: d.p[i]! });
  return out;
}

const info = await get("https://fapi.binance.com/fapi/v1/exchangeInfo") as { symbols: ExchangeSymbol[] };
const checks = verifySymbols(COINS, info.symbols);
const bracketList = (await get("https://www.binance.com/bapi/futures/v1/friendly/future/common/brackets", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" }))?.data?.brackets as { symbol: string; riskBrackets: any[] }[];
const brackets = new Map<string, Bracket[]>(bracketList.map((b) => [b.symbol, b.riskBrackets.map((r) => ({ notionalCap: +r.bracketNotionalCap, mmr: +r.bracketMaintenanceMarginRate, maxLeverage: +r.maxOpenPosLeverage }))]));
const filters = (sym: string): SymbolFilters => { const c = checks.find((x) => x.symbol === sym)!; return { stepSize: c.step!, tickSize: c.tick!, minQty: c.min_qty ?? c.step!, maxQty: c.max_qty ?? Number.MAX_SAFE_INTEGER, minNotional: c.min_notional ?? 5 }; };
const spot1 = new Map<string, Bar[]>(), fut1 = new Map<string, Bar[]>(), futIdx = new Map<string, Map<number, number>>(), funding = new Map<string, { t: number; r: number }[]>();
for (const sym of COINS) {
  spot1.set(sym, load1m("spot1m", sym)); const f = load1m("fut1m", sym); fut1.set(sym, f); futIdx.set(sym, new Map(f.map((b, i) => [b.openTime, i])));
  const fr = await get(`https://fapi.binance.com/fapi/v1/fundingRate?symbol=${sym}&startTime=${FROM}&endTime=${END}&limit=1000`) as any[];
  funding.set(sym, fr.map((x) => ({ t: +x.fundingTime, r: +x.fundingRate })));
}

// ---------- 1. Indicator signals (+ chart start-date repaint check) ----------
const inWin = (t: BlTrade) => t.signalAt - M5 >= FROM && t.signalAt - M5 < SIGNAL_END;
const key = (t: BlTrade) => `${t.symbol}|${t.signalAt}|${t.entry}|${t.stop}`;
const signals: BlTrade[] = []; const repaint: Record<string, unknown>[] = [];
for (const sym of COINS) {
  const s1 = spot1.get(sym)!; const main = runBotLogic(sym, to5m(s1, WARM)).filter(inWin); signals.push(...main);
  const a = new Set(main.map(key)), b = new Set(runBotLogic(sym, to5m(s1, D15)).filter(inWin).map(key));
  repaint.push({ symbol: sym, from_25_may: a.size, from_15_may: b.size, identical: [...b].filter((x) => a.has(x)).length });
}
signals.sort((x, y) => x.signalAt - y.signalAt);

// ---------- 2. Execution rules, trade by trade ----------
type Res = "EXPIRED" | "TP_WAIT" | "TP_AFTER" | "SL_AFTER" | "SL_CROSSED" | "OPEN";
type Exec = { s: BlTrade; result: Res; note: string; futAtSignal: number; windowLow: number;
  fillAt: number | null; fillRaw: number | null; fill: number | null; slActiveAt: number | null; activationPrice: number | null;
  minDuringWait: number; dippedBelowSlDuringWait: boolean; exitAt: number | null; exitRaw: number | null; exitPrice: number | null };
function simulate(s: BlTrade): Exec {
  const sym = s.symbol, bars = fut1.get(sym)!, idx = futIdx.get(sym)!;
  const fi = idx.get(s.signalAt - M1);
  const e: Exec = { s, result: "OPEN", note: "", futAtSignal: fi === undefined ? NaN : bars[fi]!.close, windowLow: Infinity, fillAt: null, fillRaw: null, fill: null,
    slActiveAt: null, activationPrice: null, minDuringWait: Infinity, dippedBelowSlDuringWait: false, exitAt: null, exitRaw: null, exitPrice: null };
  const entryDeadline = s.signalAt + ENTRY_CANDLES * M5;
  let phase: "ENTRY" | "WAIT" | "SL_ON" = "ENTRY";
  const close = (res: Res, t: number, p: number, note = "") => { e.result = res; e.exitAt = t; e.exitRaw = p; e.exitPrice = p * (1 - SLIP); if (note) e.note = note; };
  // one real trade through the rules; returns true when the trade is finished
  const onTick = (t: number, p: number): boolean => {
    if (phase === "ENTRY") {
      if (t >= entryDeadline) return false;
      e.windowLow = Math.min(e.windowLow, p);
      if (p <= s.entry) {
        phase = "WAIT"; e.fillAt = t; e.fillRaw = p; e.fill = p * (1 + SLIP);
        e.slActiveAt = SL_DELAY_CANDLES === 0 ? t : Math.ceil(t / M5) * M5 + SL_DELAY_CANDLES * M5; // 2 complete 5-minute candles after the fill
        if (p <= s.stop) e.note = "Filled at or below the original SL (SL was not active yet)";
      }
      return false;
    }
    if (phase === "WAIT" && t >= e.slActiveAt!) { // first real trade after the waiting period = the "current market price"
      e.activationPrice = p;
      if (p <= s.stop) { close("SL_CROSSED", t, p, "Price already beyond the SL when the waiting period ended: closed at market"); return true; }
      phase = "SL_ON";
    }
    if (phase === "WAIT") { e.minDuringWait = Math.min(e.minDuringWait, p); if (p <= s.stop) e.dippedBelowSlDuringWait = true; }
    if (phase === "SL_ON" && p <= s.stop) { close("SL_AFTER", t, p, p < s.stop ? "Stop filled below the level" : ""); return true; }
    if (p >= s.target) { close(phase === "WAIT" ? "TP_WAIT" : "TP_AFTER", t, p); return true; }
    return false;
  };
  for (let m = s.signalAt; m < END; m += M1) {
    if (phase === "ENTRY" && m >= entryDeadline) { e.result = "EXPIRED"; e.note = "Entry price not reached within the next 3 five-minute candles"; return e; }
    const i = idx.get(m); if (i === undefined) continue; const b = bars[i]!;
    const needTicks = phase === "ENTRY" ? b.low <= s.entry
      : phase === "WAIT" ? (m + M1 > e.slActiveAt! || b.high >= s.target || b.low <= s.stop)
      : (b.low <= s.stop || b.high >= s.target);
    if (!needTicks) { if (phase === "ENTRY") e.windowLow = Math.min(e.windowLow, b.low); else if (phase === "WAIT") e.minDuringWait = Math.min(e.minDuringWait, b.low); continue; }
    for (const x of minuteTicks(sym, m)) if (onTick(x.t, x.p)) return e;
  }
  if (phase === "ENTRY") { e.result = "EXPIRED"; e.note = "Entry price not reached within the next 3 five-minute candles"; return e; }
  e.result = "OPEN"; e.note = "Still open at data end"; e.exitPrice = bars.at(-1)!.close; return e;
}
const execs = signals.map(simulate);

// ---------- 3. $10 account (only filled trades use slots and margin) ----------
let state: AccountState = { realizedBalance: START, peakBalance: START, dayStartBalance: START, consecutiveLosses: 0, pausedUntil: null, open: [] };
let maxDd = 0; const rows: Record<string, unknown>[] = []; const acctSkip = new Map<Exec, string>(); const liquidated = new Set<Exec>();
const pos = new Map<Exec, { o: OpenTrade; lev: number; notional: number; entryFee: number; liq: number }>();
const filled = execs.filter((e) => e.fill !== null);
const evs = filled.flatMap((e) => [{ at: e.fillAt!, kind: 1, e }, { at: e.exitAt ?? END, kind: 0, e }]).sort((a, b) => a.at - b.at || a.kind - b.kind);
const liqTime = new Map<Exec, number>();
function firstAtOrBelow(sym: string, from: number, to: number, level: number): number | null {
  const bars = fut1.get(sym)!, idx = futIdx.get(sym)!;
  for (let m = Math.floor(from / M1) * M1; m < to; m += M1) { const i = idx.get(m); if (i === undefined || bars[i]!.low > level) continue;
    for (const x of minuteTicks(sym, m)) if (x.t >= from && x.t < to && x.p <= level) return x.t; }
  return null;
}
for (let n = 0; n < evs.length; n++) {
  const ev = evs[n]!, e = ev.e, sym = e.s.symbol;
  if (ev.kind === 1) {
    if (state.open.some((x) => x.symbol === sym)) { acctSkip.set(e, "Position already open on this coin"); continue; }
    if (e.fill! <= e.s.stop) { acctSkip.set(e, "Fill at or below the original SL: risk at the stop cannot be sized"); continue; }
    const sz = sizeTrade(state, CFG, { symbol: sym, side: "LONG", entry: e.fill!, stop: e.s.stop, filters: filters(sym), brackets: brackets.get(sym) }, ev.at);
    if (!sz.ok) { acctSkip.set(e, sz.reason); continue; }
    const o: OpenTrade = { id: key(e.s), slot: sz.slot, symbol: sym, side: "LONG", entry: e.fill!, stop: e.s.stop, qty: sz.qty, margin: sz.margin, riskAmount: sz.riskAmount };
    state = { ...state, open: [...state.open, o] }; pos.set(e, { o, lev: sz.leverage, notional: sz.notional, entryFee: sz.notional * TAKER, liq: sz.liquidation });
    // While the SL is inactive the position can reach its liquidation price: find the first real trade at or below it.
    const waitEnd = e.result === "SL_CROSSED" ? e.exitAt! + 1 : Math.min(e.slActiveAt!, e.exitAt ?? END);
    const liqAt = e.minDuringWait <= sz.liquidation || (e.result === "SL_CROSSED" && e.exitRaw! <= sz.liquidation) ? firstAtOrBelow(sym, e.fillAt!, waitEnd, sz.liquidation) : null;
    if (liqAt !== null) { liqTime.set(e, liqAt); const ne = { at: liqAt, kind: 0, e }; let j = evs.findIndex((x) => x.at > liqAt || (x.at === liqAt && x.kind > 0)); if (j < 0) j = evs.length; evs.splice(j, 0, ne); }
  } else {
    const p = pos.get(e); if (!p) continue;
    const lt = liqTime.get(e); if (lt !== undefined && ev.at !== lt) continue; // the original close is replaced by the liquidation
    const isLiq = lt !== undefined; if (isLiq) liquidated.add(e);
    const px = isLiq ? p.liq : e.exitPrice!, gross = isLiq ? -p.o.margin : (px - p.o.entry) * p.o.qty, exitFee = isLiq ? 0 : px * p.o.qty * TAKER;
    const closeAt = isLiq ? lt! : (e.exitAt ?? END);
    const fund = funding.get(sym)!.filter((f) => f.t > e.fillAt! && f.t <= closeAt).reduce((a, f) => a + f.r * p.o.qty * px, 0);
    const net = Math.max(gross - p.entryFee - exitFee - fund, -state.realizedBalance), bal = state.realizedBalance + net; // a cross wallet cannot lose more than it holds
    state = { ...state, realizedBalance: bal, peakBalance: Math.max(state.peakBalance, bal), open: state.open.filter((x) => x.id !== p.o.id) };
    maxDd = Math.max(maxDd, (state.peakBalance - bal) / state.peakBalance); pos.delete(e);
    rows.push({ slot: p.o.slot, symbol: sym, signal_time_utc: iso(e.s.signalAt), direction: "LONG", indicator_entry: e.s.entry, stop_loss: e.s.stop, take_profit: p8(e.s.target),
      execution_time_utc: isoMs(e.fillAt), execution_entry: p8(e.fill), sl_activation_utc: iso(e.slActiveAt), qty: p.o.qty, notional: p.notional.toFixed(2), leverage: `${p.lev}x`, margin: p.o.margin.toFixed(4),
      risk_at_stop_usd: p.o.riskAmount.toFixed(4), liquidation_price: p8(p.liq), exit_time_utc: isLiq ? isoMs(lt!) : e.exitAt ? isoMs(e.exitAt) : "open at data end", exit_price: p8(px),
      result: isLiq ? "LIQUIDATED" : e.result, gross_pnl: gross.toFixed(4), fees: (p.entryFee + exitFee).toFixed(4), slippage_usd: ((e.fill! - e.fillRaw!) * p.o.qty + (e.exitRaw !== null && !isLiq ? (e.exitRaw - e.exitPrice!) * p.o.qty : 0)).toFixed(4),
      funding: fund.toFixed(4), net_pnl: net.toFixed(4), balance_after: bal.toFixed(4), note: isLiq ? "Liquidated while the SL was not active yet" : e.note });
  }
}
const sum = (r: Record<string, unknown>[], f: string) => r.reduce((a, x) => a + Number(x[f]), 0);
const cnt = (r: Record<string, unknown>[], v: string) => r.filter((x) => x["result"] === v).length;
const grp = (r: Record<string, unknown>[]) => ({ trades: r.length, tp_wait: cnt(r, "TP_WAIT"), tp_after: cnt(r, "TP_AFTER"), sl_after: cnt(r, "SL_AFTER"), sl_crossed: cnt(r, "SL_CROSSED"), liquidated: cnt(r, "LIQUIDATED"), open: cnt(r, "OPEN"),
  net_usd: sum(r, "net_pnl"), fees_usd: sum(r, "fees"), slippage_usd: sum(r, "slippage_usd"), funding_usd: sum(r, "funding") });
const sigGrp = (x: Exec[]) => { const f = x.filter((e) => e.fill !== null);
  return { signals: x.length, entry_reached: f.length, expired: x.filter((e) => e.result === "EXPIRED").length, tp_wait: f.filter((e) => e.result === "TP_WAIT").length, tp_after: f.filter((e) => e.result === "TP_AFTER").length,
    sl_after: f.filter((e) => e.result === "SL_AFTER").length, sl_crossed: f.filter((e) => e.result === "SL_CROSSED").length, open: f.filter((e) => e.result === "OPEN").length,
    filled_below_sl: f.filter((e) => e.fillRaw! <= e.s.stop).length, dipped_below_sl_during_wait_but_recovered: f.filter((e) => e.dippedBelowSlDuringWait && e.result !== "SL_CROSSED").length,
    indicator_tp: x.filter((e) => e.s.result === "TP").length, indicator_sl: x.filter((e) => e.s.result === "SL").length }; };
const months = ["2026-06", "2026-07"], mOf = (t: number) => iso(t).slice(0, 7);
const withAct = filled.filter((e) => e.result !== "TP_WAIT" && e.slActiveAt !== null && (e.exitAt === null || e.exitAt >= e.slActiveAt));
const verification = {
  signals: execs.length, direction: "LONG only (the indicator has BUY signals only)",
  signal_time: "close of candle 2 (the candle after the setup candle); Entry = candle 1 LinReg close, SL = candle 2 LinReg low",
  exact_price_match_futures: execs.filter((e) => e.s.entry === e.futAtSignal).length,
  gap_vs_futures_abs_pct: mean(execs.map((e) => Math.abs(e.s.entry - e.futAtSignal) / e.futAtSignal * 100)),
  entry_below_market: execs.filter((e) => e.s.entry < e.futAtSignal).length, avg_stop_pct: mean(execs.map((e) => (e.s.entry - e.s.stop) / e.s.entry * 100)),
  avg_signal_to_entry_sec: mean(filled.map((e) => (e.fillAt! - e.s.signalAt) / 1000)),
  avg_entry_to_sl_activation_sec: mean(filled.map((e) => (e.slActiveAt! - e.fillAt!) / 1000)),
  avg_fill_minus_indicator_pct: mean(filled.map((e) => (e.fill! - e.s.entry) / e.s.entry * 100)),
  expired_avg_miss_pct: mean(execs.filter((e) => e.result === "EXPIRED" && Number.isFinite(e.windowLow)).map((e) => (e.windowLow - e.s.entry) / e.s.entry * 100)),
  sl_crossed_avg_loss_vs_sl_pct: mean(filled.filter((e) => e.result === "SL_CROSSED").map((e) => (e.exitRaw! - e.s.stop) / e.s.stop * 100)),
  sl_crossed_avg_loss_in_R: mean(filled.filter((e) => e.result === "SL_CROSSED").map((e) => (e.exitPrice! - e.fill!) / (e.s.entry - e.s.stop))),
  trades_reaching_activation: withAct.length, tick_minutes_read: tickMinutes, repaint,
};
const executedRows = rows;
const rOf = (e: Exec) => { const risk = e.s.entry - e.s.stop; const px = e.result === "OPEN" ? e.exitPrice! : e.exitPrice!; return ((px - e.fill!) - (e.fill! + px) * TAKER) / risk; };
const rStats = (x: Exec[]) => { const f = x.filter((e) => e.fill !== null); const r = f.map(rOf); return { trades: f.length, total_R: r.reduce((a, b) => a + b, 0), avg_R: mean(r),
  avg_R_tp_wait: mean(f.filter((e) => e.result === "TP_WAIT").map(rOf)), avg_R_tp_after: mean(f.filter((e) => e.result === "TP_AFTER").map(rOf)), avg_R_sl_after: mean(f.filter((e) => e.result === "SL_AFTER").map(rOf)), avg_R_sl_crossed: mean(f.filter((e) => e.result === "SL_CROSSED").map(rOf)), worst_R: Math.min(...r) }; };
const summary = {
  window: { signals_from: iso(FROM), signals_to: iso(SIGNAL_END - M5), follow_up_to: iso(END - M1) }, rules: { entry_window_candles: ENTRY_CANDLES, sl_delay_candles: SL_DELAY_CANDLES, rr: 3 },
  costs: { taker_fee_pct: TAKER * 100, slippage_pct: SLIP * 100 }, coins: checks.map((c) => ({ symbol: c.symbol, supported: c.supported, min_notional: c.min_notional })),
  signals: { total: sigGrp(execs), per_coin: COINS.map((c) => ({ symbol: c, ...sigGrp(execs.filter((e) => e.s.symbol === c)) })), months: months.map((m) => ({ month: m, ...sigGrp(execs.filter((e) => mOf(e.s.signalAt - M5) === m)) })) },
  verification,
  r_multiple: { note: "Every filled signal, 1R = indicator Entry − original SL, after fees and slippage, independent of the account", total: rStats(execs), per_coin: COINS.map((c) => ({ symbol: c, ...rStats(execs.filter((e) => e.s.symbol === c)) })) },
  account: { start: START, end: state.realizedBalance, max_drawdown_pct: maxDd * 100, ...grp(executedRows),
    win_rate: (() => { const c = executedRows.filter((x) => x["result"] !== "OPEN"); return c.length ? c.filter((x) => String(x["result"]).startsWith("TP")).length / c.length * 100 : 0; })(),
    max_slots_used: Math.max(0, ...executedRows.map((r) => Number(r["slot"]))), skipped_reasons: Object.entries([...acctSkip.values()].reduce<Record<string, number>>((a, r) => { a[r] = (a[r] ?? 0) + 1; return a; }, {})),
    balance_below_1_usd_at: executedRows.find((r) => Number(r["balance_after"]) < 1)?.["exit_time_utc"] ?? null,
    per_coin: COINS.map((s) => ({ symbol: s, ...grp(executedRows.filter((x) => x["symbol"] === s)) })), months: months.map((m) => ({ month: m, ...grp(executedRows.filter((x) => String(x["signal_time_utc"]).startsWith(m))) })) },
};
const firstTrade = rows[0] ?? null;
(summary.account as any).first_trade = firstTrade;
const label: Record<Res, string> = { EXPIRED: "Expired", TP_WAIT: "TP during SL wait", TP_AFTER: "TP after SL active", SL_AFTER: "SL after activation", SL_CROSSED: "Closed at activation (price beyond SL)", OPEN: "Open at data end" };
const rowOf = new Map(rows.map((r) => [`${r["symbol"]}|${r["signal_time_utc"]}`, r]));
writeFileSync(`${OUT}/reports/plan40-all-signals.csv`, csv(execs.map((e) => { const r = rowOf.get(`${e.s.symbol}|${iso(e.s.signalAt)}`);
  return { symbol: e.s.symbol, setup_candle_utc: iso(e.s.setupAt), signal_time_utc: iso(e.s.signalAt), direction: "LONG", indicator_entry: e.s.entry, original_sl: e.s.stop, original_tp: p8(e.s.target), futures_price_at_signal: e.futAtSignal,
    entry_window_end_utc: iso(e.s.signalAt + ENTRY_CANDLES * M5), status: e.fill === null ? "Expired signal" : "Executed trade", execution_time_utc: isoMs(e.fillAt), execution_entry: p8(e.fill),
    sl_activation_utc: iso(e.slActiveAt), price_at_sl_activation: e.activationPrice ?? "", exit_time_utc: isoMs(e.exitAt), exit_price: p8(e.exitPrice), result: label[e.result],
    in_account: r ? (r["result"] === "LIQUIDATED" ? "yes (liquidated)" : "yes") : e.fill !== null ? `no: ${acctSkip.get(e) ?? ""}` : "no", fees: r?.["fees"] ?? "", net_pnl: r?.["net_pnl"] ?? "", indicator_own_result: e.s.result, note: e.note }; })));
writeFileSync(`${OUT}/reports/plan40-executed-trades.csv`, csv(filled.map((e, n) => { const risk = e.s.entry - e.s.stop, qty1 = 1 / risk; // size that risks $1 at the original SL
  const fees = (e.fill! + e.exitPrice!) * TAKER * qty1, slip = ((e.fill! - e.fillRaw!) + (e.exitRaw !== null ? e.exitRaw - e.exitPrice! : 0)) * qty1;
  return { n: n + 1, symbol: e.s.symbol, signal_time_utc: iso(e.s.signalAt), direction: "LONG", indicator_entry: e.s.entry, original_sl: e.s.stop, original_tp: p8(e.s.target),
    execution_time_utc: isoMs(e.fillAt), execution_entry_raw: e.fillRaw, execution_entry_with_slippage: p8(e.fill), wait_signal_to_entry_sec: ((e.fillAt! - e.s.signalAt) / 1000).toFixed(1),
    sl_activation_utc: iso(e.slActiveAt), wait_entry_to_sl_activation_sec: ((e.slActiveAt! - e.fillAt!) / 1000).toFixed(1), price_at_sl_activation: e.activationPrice ?? "",
    exit_time_utc: isoMs(e.exitAt), exit_price_raw: e.exitRaw ?? "", exit_price_with_slippage: p8(e.exitPrice), result: label[e.result],
    fees_usd_per_1usd_risk: fees.toFixed(4), slippage_usd_per_1usd_risk: slip.toFixed(4), net_pnl_R: rOf(e).toFixed(4), note: e.note }; })));
writeFileSync(`${OUT}/reports/plan40-account-trades.csv`, csv(rows.map((r) => ({ ...r, result: r["result"] === "LIQUIDATED" ? "Liquidated" : label[r["result"] as Res] }))));
writeFileSync(`${OUT}/reports/plan40-expired-signals.csv`, csv(execs.filter((e) => e.result === "EXPIRED").map((e) => ({ symbol: e.s.symbol, signal_time_utc: iso(e.s.signalAt),
  entry_window_utc: `${iso(e.s.signalAt)} – ${iso(e.s.signalAt + ENTRY_CANDLES * M5)}`, indicator_entry: e.s.entry, lowest_price_in_window: Number.isFinite(e.windowLow) ? e.windowLow : "",
  missed_by_pct: Number.isFinite(e.windowLow) ? ((e.windowLow - e.s.entry) / e.s.entry * 100).toFixed(4) : "", indicator_own_result: e.s.result, reason: e.note }))));
writeFileSync(`${OUT}/reports/plan40-summary.json`, JSON.stringify(summary, null, 2));
console.log(JSON.stringify(summary, null, 2));
