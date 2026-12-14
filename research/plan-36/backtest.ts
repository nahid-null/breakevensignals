// Plan-36 offline study: "LinReg Candles + Kalman Buy" on Binance SPOT 5m for NEARUSDT, LINKUSDT, PENGUUSDT.
// Signals 1 Jun – 31 Jul 2026 (trades still open on 31 Jul are followed into August). Account: $10 practice wallet, 10 slots,
// 10% of the current balance lost at the stop, dynamic leverage from the bot's sizeTrade (liquidation >= 3x stop distance,
// Binance filters/brackets). Research only: never imported by the live bot, no database, no Telegram.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { runLinRegKalman, type Bar, type LkTrade } from "./linreg-kalman";
import { verifySymbols, type ExchangeSymbol } from "../../src/lib/futures-bot/symbols";
import { sizeTrade, DEFAULT_SETTINGS, type BotSettings, type Bracket, type SymbolFilters, type AccountState, type OpenTrade } from "../../src/lib/futures-bot/risk";

const M5 = 300_000, OUT = "/tmp/plan36";
const COINS = ["NEARUSDT", "LINKUSDT", "PENGUUSDT"];
const FETCH_FROM = Date.UTC(2026, 4, 1), WARM = Date.UTC(2026, 4, 25), FROM = Date.UTC(2026, 5, 1), SIGNAL_END = Date.UTC(2026, 7, 1), END = Date.UTC(2026, 7, 16);
const START = 10, TAKER = 0.0005;
// Owner's Plan-36 rules: 10 slots, 10% of balance lost at the stop on EVERY trade (drawdown halving switched off), preferred 5x, dynamic leverage.
const CFG: BotSettings = { ...DEFAULT_SETTINGS, sizing: "RISK", riskPct: 0.10, leverage: 5, maxSlots: 10, minQtyMaxRiskPct: 0.10, drawdownReducePct: Infinity, drawdownHaltPct: Infinity };
mkdirSync(`${OUT}/bars`, { recursive: true }); mkdirSync(`${OUT}/reports`, { recursive: true });

async function get(url: string, init?: RequestInit): Promise<any> {
  for (let i = 0; i < 6; i++) {
    try { const r = await fetch(url, { ...init, signal: AbortSignal.timeout(30_000) }); if (r.ok) return r.json(); if ([418, 451].includes(r.status)) throw new Error(`HTTP ${r.status}`); } catch (e) { if (i === 5) throw e; }
    await new Promise((s) => setTimeout(s, 2000 * (i + 1)));
  }
  throw new Error("request failed");
}
async function klines(base: string, path: string, symbol: string, tag: string): Promise<Bar[]> {
  const file = `${OUT}/bars/${tag}-${symbol}.json`;
  if (existsSync(file)) return JSON.parse(readFileSync(file, "utf8"));
  const out: Bar[] = []; let start = FETCH_FROM;
  while (start < END) {
    const rows = await get(`${base}${path}?symbol=${symbol}&interval=5m&limit=1000&startTime=${start}&endTime=${END - 1}`) as any[][];
    if (!rows.length) break;
    for (const r of rows) if (r[0] + M5 <= END) out.push({ openTime: r[0], open: +r[1], high: +r[2], low: +r[3], close: +r[4], volume: +r[5] });
    start = rows[rows.length - 1]![0] + M5; if (rows.length < 1000) break;
  }
  writeFileSync(file, JSON.stringify(out)); return out;
}
const iso = (t: number | null) => (t === null ? "" : new Date(t).toISOString().replace("T", " ").slice(0, 16));
const csv = (rows: Record<string, unknown>[]) => { const cols = Object.keys(rows[0] ?? { none: "" }); return [cols.join(","), ...rows.map((r) => cols.map((c) => String(r[c] ?? "")).join(","))].join("\n") + "\n"; };

const info = await get("https://fapi.binance.com/fapi/v1/exchangeInfo") as { symbols: ExchangeSymbol[] };
const checks = verifySymbols(COINS, info.symbols);
const bracketList = (await get("https://www.binance.com/bapi/futures/v1/friendly/future/common/brackets", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" }))?.data?.brackets as { symbol: string; riskBrackets: any[] }[];
const brackets = new Map<string, Bracket[]>(bracketList.map((b) => [b.symbol, b.riskBrackets.map((r) => ({ notionalCap: +r.bracketNotionalCap, mmr: +r.bracketMaintenanceMarginRate, maxLeverage: +r.maxOpenPosLeverage }))]));
const filters = (sym: string): SymbolFilters => { const c = checks.find((x) => x.symbol === sym)!; return { stepSize: c.step!, tickSize: c.tick!, minQty: c.min_qty ?? c.step!, maxQty: c.max_qty ?? Number.MAX_SAFE_INTEGER, minNotional: c.min_notional ?? 5 }; };
const spot = new Map<string, Bar[]>(), fut = new Map<string, Bar[]>();
for (const sym of COINS) { spot.set(sym, await klines("https://api.binance.com", "/api/v3/klines", sym, "spot")); fut.set(sym, await klines("https://fapi.binance.com", "/fapi/v1/klines", sym, "fut")); }

// ---------- 1. Indicator trades (chart from 25 May, as a chart already open before June) ----------
const key = (t: LkTrade) => `${t.symbol}|${t.signalAt}|${t.entry}|${t.stop}`;
const indicator = new Map<string, LkTrade[]>();
const startCheck: Record<string, unknown>[] = [];
for (const sym of COINS) {
  const bars = spot.get(sym)!;
  const main = runLinRegKalman(sym, bars.filter((b) => b.openTime >= WARM)).filter((t) => t.signalAt - M5 >= FROM && t.signalAt - M5 < SIGNAL_END);
  indicator.set(sym, main);
  // Repaint / chart-start check: (a) chart started 1 May instead of 25 May; (b) re-run with ONLY the data known at sample moments.
  const early = runLinRegKalman(sym, bars).filter((t) => t.signalAt - M5 >= FROM && t.signalAt - M5 < SIGNAL_END);
  const a = new Set(main.map(key)), b = new Set(early.map(key));
  let truncMismatch = 0, samples = 0;
  const warm = bars.filter((x) => x.openTime >= WARM);
  for (let n = 3000; n < warm.length; n += 1500) {
    samples++;
    const cut = warm[n - 1]!.openTime + M5;
    const partial = runLinRegKalman(sym, warm.slice(0, n));
    const full = runLinRegKalman(sym, warm).filter((t) => t.signalAt <= cut);
    const pk = partial.map((t) => `${key(t)}|${t.exitAt !== null && t.exitAt <= cut ? t.result : "OPEN"}`);
    const fk = full.map((t) => `${key(t)}|${t.exitAt !== null && t.exitAt <= cut ? t.result : "OPEN"}`);
    if (pk.join() !== fk.join()) truncMismatch++;
  }
  startCheck.push({ symbol: sym, signals_chart_from_25_may: main.length, signals_chart_from_1_may: early.length, same: [...a].filter((k) => b.has(k)).length,
    only_25_may: [...a].filter((k) => !b.has(k)).length, only_1_may: [...b].filter((k) => !a.has(k)).length, realtime_samples: samples, realtime_mismatches: truncMismatch });
}
const summarize = (ts: LkTrade[]) => {
  const tp = ts.filter((t) => t.result === "TP"), sl = ts.filter((t) => t.result === "SL"), closed = tp.length + sl.length;
  const prof = tp.reduce((a, t) => a + t.movePct!, 0), loss = sl.reduce((a, t) => a + t.movePct!, 0);
  return { signals: ts.length, tp: tp.length, sl: sl.length, open: ts.length - closed, win_rate: closed ? tp.length / closed * 100 : 0,
    profit_movement_pct: prof, loss_movement_pct: loss, net_movement_pct: prof + loss, net_r: tp.length * 3 - sl.length,
    avg_stop_pct: ts.length ? ts.reduce((a, t) => a + (t.entry - t.stop) / t.entry * 100, 0) / ts.length : 0 };
};
const months = ["2026-06", "2026-07"];
const indSummary = COINS.map((sym) => { const ts = indicator.get(sym)!; return { symbol: sym, ...summarize(ts), months: months.map((m) => ({ month: m, ...summarize(ts.filter((t) => iso(t.signalAt - M5).startsWith(m))) })) }; });
const allInd = [...indicator.values()].flat();

// ---------- 2. Real-price check: the bot can only buy at the market, so fill at the futures close of the signal candle; same stop/target levels judged on real futures candles ----------
type Exec = { t: LkTrade; entry: number; exitAt: number | null; exitPrice: number | null; result: "TP" | "SL" | "OPEN" | "SKIP"; note: string };
const fIdx = new Map(COINS.map((s) => [s, new Map(fut.get(s)!.map((b, i) => [b.openTime, i]))]));
function realFill(t: LkTrade): Exec {
  const bars = fut.get(t.symbol)!, i = fIdx.get(t.symbol)!.get(t.signalAt - M5);
  if (i === undefined) return { t, entry: NaN, exitAt: null, exitPrice: null, result: "SKIP", note: "No futures candle" };
  const entry = bars[i]!.close;
  if (entry <= t.stop) return { t, entry, exitAt: null, exitPrice: null, result: "SKIP", note: "Real price already at/below the indicator stop" };
  if (entry >= t.target) return { t, entry, exitAt: null, exitPrice: null, result: "SKIP", note: "Real price already at/above the indicator target" };
  for (let k = i + 1; k < bars.length; k++) {
    const b = bars[k]!;
    if (b.low <= t.stop) return { t, entry, exitAt: b.openTime + M5, exitPrice: Math.min(t.stop, b.open), result: "SL", note: b.open < t.stop ? "Gap below stop" : "" };
    if (b.high >= t.target) return { t, entry, exitAt: b.openTime + M5, exitPrice: t.target, result: "TP", note: "" };
  }
  return { t, entry, exitAt: null, exitPrice: bars.at(-1)!.close, result: "OPEN", note: "Still open at data end" };
}
const indExec = (t: LkTrade): Exec => ({ t, entry: t.entry, exitAt: t.exitAt, exitPrice: t.exitPrice ?? spot.get(t.symbol)!.at(-1)!.close, result: t.result, note: t.result === "OPEN" ? "Still open at data end" : "" });

// ---------- 3. $10 account, 10 slots, 10% risk at stop, dynamic leverage ----------
function account(execs: Exec[], fees: boolean) {
  let state: AccountState = { realizedBalance: START, peakBalance: START, dayStartBalance: START, consecutiveLosses: 0, pausedUntil: null, open: [] };
  let maxDd = 0; const rows: Record<string, unknown>[] = []; const skipped: Record<string, unknown>[] = [];
  const live = new Map<string, { e: Exec; o: OpenTrade; lev: number; notional: number; entryFee: number }>();
  const evs = execs.flatMap((e) => [{ at: e.t.signalAt, kind: 1, e }, ...(e.result !== "SKIP" ? [{ at: e.exitAt ?? END, kind: 0, e }] : [])]).sort((a, b) => a.at - b.at || a.kind - b.kind);
  for (const ev of evs) {
    const e = ev.e, id = key(e.t);
    if (ev.kind === 1) {
      if (e.result === "SKIP") { skipped.push({ symbol: e.t.symbol, signal_utc: iso(e.t.signalAt - M5), reason: e.note }); continue; }
      const sz = sizeTrade(state, CFG, { symbol: e.t.symbol, side: "LONG", entry: e.entry, stop: e.t.stop, filters: filters(e.t.symbol), brackets: brackets.get(e.t.symbol) }, ev.at);
      if (!sz.ok) { skipped.push({ symbol: e.t.symbol, signal_utc: iso(e.t.signalAt - M5), reason: sz.reason }); continue; }
      const o: OpenTrade = { id, slot: sz.slot, symbol: e.t.symbol, side: "LONG", entry: e.entry, stop: e.t.stop, qty: sz.qty, margin: sz.margin, riskAmount: sz.riskAmount };
      state = { ...state, open: [...state.open, o] };
      live.set(id, { e, o, lev: sz.leverage, notional: sz.notional, entryFee: fees ? sz.notional * TAKER : 0 });
    } else {
      const p = live.get(id); if (!p) continue;
      const px = e.exitPrice!, gross = (px - p.o.entry) * p.o.qty, exitFee = fees ? px * p.o.qty * TAKER : 0, net = gross - p.entryFee - exitFee;
      const bal = state.realizedBalance + net;
      state = { ...state, realizedBalance: bal, peakBalance: Math.max(state.peakBalance, bal), open: state.open.filter((x) => x.id !== id) };
      maxDd = Math.max(maxDd, (state.peakBalance - bal) / state.peakBalance); live.delete(id);
      rows.push({ slot: p.o.slot, symbol: e.t.symbol, signal_utc: iso(e.t.signalAt - M5), entry: p.o.entry, stop: e.t.stop, target: e.t.target, qty: p.o.qty,
        notional: p.notional.toFixed(2), leverage: `${p.lev}x`, margin: p.o.margin.toFixed(4), risk_usd: p.o.riskAmount.toFixed(4), exit_utc: e.exitAt ? iso(e.exitAt - M5) : "open at data end",
        exit: px, result: e.result, gross_pnl: gross.toFixed(4), fees: (p.entryFee + exitFee).toFixed(4), net_pnl: net.toFixed(4), balance_after: bal.toFixed(4), note: e.note });
    }
  }
  const net = rows.map((r) => Number(r["net_pnl"]));
  return { start: START, end: state.realizedBalance, max_drawdown_pct: maxDd * 100, trades: rows.length, tp: rows.filter((r) => r["result"] === "TP").length, sl: rows.filter((r) => r["result"] === "SL").length,
    open_at_end: rows.filter((r) => r["result"] === "OPEN").length, wins_usd: net.filter((n) => n > 0).reduce((a, n) => a + n, 0), losses_usd: net.filter((n) => n <= 0).reduce((a, n) => a + n, 0),
    fees_usd: rows.reduce((a, r) => a + Number(r["fees"]), 0), max_slots_used: Math.max(0, ...rows.map((r) => Number(r["slot"]))),
    per_coin: COINS.map((s) => { const r = rows.filter((x) => x["symbol"] === s); return { symbol: s, trades: r.length, tp: r.filter((x) => x["result"] === "TP").length, sl: r.filter((x) => x["result"] === "SL").length, net_usd: r.reduce((a, x) => a + Number(x["net_pnl"]), 0) }; }),
    months: months.map((m) => { const r = rows.filter((x) => String(x["signal_utc"]).startsWith(m)); return { month: m, trades: r.length, tp: r.filter((x) => x["result"] === "TP").length, sl: r.filter((x) => x["result"] === "SL").length, net_usd: r.reduce((a, x) => a + Number(x["net_pnl"]), 0) }; }),
    skipped, rows };
}
const sorted = allInd.sort((a, b) => a.signalAt - b.signalAt);
const A = account(sorted.map(indExec), false), B = account(sorted.map(indExec), true);
const realExecs = sorted.map(realFill), C = account(realExecs, true);
const realSummary = { trades: realExecs.filter((e) => e.result !== "SKIP").length, tp: realExecs.filter((e) => e.result === "TP").length, sl: realExecs.filter((e) => e.result === "SL").length,
  open: realExecs.filter((e) => e.result === "OPEN").length, skipped: realExecs.filter((e) => e.result === "SKIP").length,
  avg_entry_gap_pct: realExecs.filter((e) => e.result !== "SKIP").reduce((a, e, _i, arr) => a + (e.entry - e.t.entry) / e.t.entry * 100 / arr.length, 0) };

writeFileSync(`${OUT}/reports/plan36-signals.csv`, csv(sorted.map((t) => ({ symbol: t.symbol, signal_candle_utc: iso(t.signalAt - M5), entry: t.entry, stop: t.stop, target: t.target,
  stop_pct: ((t.entry - t.stop) / t.entry * 100).toFixed(4), result: t.result, exit_candle_utc: t.exitAt ? iso(t.exitAt - M5) : "", exit: t.exitPrice ?? "", move_pct: t.movePct?.toFixed(4) ?? "" }))));
writeFileSync(`${OUT}/reports/plan36-account-trades.csv`, csv(B.rows));
writeFileSync(`${OUT}/reports/plan36-account-trades-nofees.csv`, csv(A.rows));
writeFileSync(`${OUT}/reports/plan36-real-price-trades.csv`, csv(C.rows));
const strip = ({ rows: _r, ...x }: ReturnType<typeof account>) => x;
const summary = { window: { signals_from: iso(FROM), signals_to: iso(SIGNAL_END - M5), follow_up_to: iso(END - M5) }, coins: checks.map((c) => ({ symbol: c.symbol, supported: c.supported, reason: c.reason, min_notional: c.min_notional })),
  indicator: { total: summarize(sorted), per_coin: indSummary, months: months.map((m) => ({ month: m, ...summarize(sorted.filter((t) => iso(t.signalAt - M5).startsWith(m))) })) },
  repaint: startCheck, account_no_fees: strip(A), account_fees: strip(B), real_price: { summary: realSummary, account: strip(C) } };
writeFileSync(`${OUT}/reports/plan36-summary.json`, JSON.stringify(summary, null, 2));
console.log(JSON.stringify(summary, (k, v) => (k === "skipped" ? (v as unknown[]).length : v), 2));
