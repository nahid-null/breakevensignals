// Plan-35 offline study: same as research/plan-34/backtest.ts but with the indicator's "Signal Timeframe" input set to 15 (minutes)
// on the 5m chart, as the owner asked. The live bot keeps the default 720. Also measures repaint (history view vs live view).
// Based on Plan-34: "Sniper Signal (Hold Until Next Signal)" exactly as the live bot runs it (src/lib/engine/sniper-hold.ts)
// on Binance SPOT 5m for BCHUSDT (slot 1), NEARUSDT (slot 2), LINKUSDT (slot 3). Signals 1 Jun – 31 Jul 2026; the trade still running
// at the end of July is followed to its coin's next signal (or marked at the last candle). Account: $100 practice wallet shared by
// the three slots, each trade 30% of the current main balance as margin, 2x isolated, taker fees and funding, fills on Binance
// USD-M Futures at the open of the candle after the signal. Research only: never imported by the live bot, no database, no Telegram.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { holdTrades, runSniperHold, type Bar5, type HoldMode, type HoldSignal } from "../../src/lib/engine/sniper-hold";
import { HOLD_SLOTS, HOLD_SYMBOLS, verifySymbols, type ExchangeSymbol } from "../../src/lib/futures-bot/symbols";
import { liquidationPrice, sizeHoldTrade, bracketFor, type Bracket, type SymbolFilters } from "../../src/lib/futures-bot/risk";

const M5 = 300_000, OUT = "/tmp/plan35", SIGNAL_TF = 15 * 60_000;
const FROM = Date.UTC(2026, 5, 1), SIGNAL_END = Date.UTC(2026, 7, 1), WARM = FROM - 2 * 86_400_000, END = Date.UTC(2026, 8, 1);
const START = 100, TAKER = 0.0005, MARGIN_PCT = 0.3, LEV = 2;
mkdirSync(`${OUT}/bars`, { recursive: true }); mkdirSync(`${OUT}/reports`, { recursive: true });

async function get(url: string, init?: RequestInit): Promise<any> {
  for (let i = 0; i < 6; i++) {
    try { const r = await fetch(url, { ...init, signal: AbortSignal.timeout(30_000) }); if (r.ok) return r.json(); if ([418, 451].includes(r.status)) throw new Error(`HTTP ${r.status}`); } catch (e) { if (i === 5) throw e; }
    await new Promise((s) => setTimeout(s, 2000 * (i + 1)));
  }
  throw new Error("request failed");
}
async function klines(base: string, path: string, symbol: string, tag: string): Promise<Bar5[]> {
  const file = `${OUT}/bars/${tag}-${symbol}.json`;
  if (existsSync(file)) return JSON.parse(readFileSync(file, "utf8"));
  const out: Bar5[] = []; let start = WARM;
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
/** The port refuses gaps (exchange maintenance), so each contiguous run is evaluated on its own. */
function runs(bars: Bar5[]): Bar5[][] {
  const out: Bar5[][] = []; let cur: Bar5[] = [];
  for (const b of bars) { if (cur.length && b.openTime - cur.at(-1)!.openTime !== M5) { out.push(cur); cur = []; } cur.push(b); }
  if (cur.length) out.push(cur); return out;
}

const info = await get("https://fapi.binance.com/fapi/v1/exchangeInfo") as { symbols: ExchangeSymbol[] };
const checks = verifySymbols(HOLD_SYMBOLS, info.symbols);
const bracketList = (await get("https://www.binance.com/bapi/futures/v1/friendly/future/common/brackets", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" }))?.data?.brackets as { symbol: string; riskBrackets: any[] }[];
const brackets = new Map<string, Bracket[]>(bracketList.map((b) => [b.symbol, b.riskBrackets.map((r) => ({ notionalCap: +r.bracketNotionalCap, mmr: +r.bracketMaintenanceMarginRate, maxLeverage: +r.maxOpenPosLeverage }))]));
const spot = new Map<string, Bar5[]>(), fut = new Map<string, Bar5[]>(), funding = new Map<string, { t: number; r: number }[]>();
for (const sym of HOLD_SYMBOLS) {
  spot.set(sym, await klines("https://api.binance.com", "/api/v3/klines", sym, "spot"));
  fut.set(sym, await klines("https://fapi.binance.com", "/fapi/v1/klines", sym, "fut"));
  funding.set(sym, ((await get(`https://fapi.binance.com/fapi/v1/fundingRate?symbol=${sym}&startTime=${FROM}&endTime=${END}&limit=1000`)) as any[]).map((f) => ({ t: +f.fundingTime, r: +f.fundingRate })));
}
const filters = (sym: string): SymbolFilters => { const c = checks.find((x) => x.symbol === sym)!; return { stepSize: c.step!, tickSize: c.tick!, minQty: c.min_qty ?? c.step!, maxQty: c.max_qty ?? Number.MAX_SAFE_INTEGER, minNotional: c.min_notional ?? 5 }; };

function study(mode: HoldMode) {
  // ---- 1. The indicator's own dashboard numbers (spot prices, % movement, exactly as the script counts them). ----
  const perCoin = new Map<string, HoldSignal[]>();
  for (const sym of HOLD_SYMBOLS) {
    const all = runs(spot.get(sym)!).flatMap((r) => runSniperHold(sym, r, mode, SIGNAL_TF));
    // Trades opened in June/July; the one running at the end of July closes at the next signal (August allowed).
    const firstAfter = all.findIndex((s) => s.barOpen >= SIGNAL_END);
    const inWindow = all.filter((s) => s.barOpen >= FROM && s.barOpen < SIGNAL_END);
    perCoin.set(sym, firstAfter >= 0 ? [...inWindow, all[firstAfter]!] : inWindow);
  }
  const indicator = HOLD_SYMBOLS.map((sym) => {
    const sigs = perCoin.get(sym)!, inWin = sigs.filter((s) => s.barOpen < SIGNAL_END);
    const trades = holdTrades(sigs, spot.get(sym)!.at(-1)!.close).slice(0, inWin.length);
    const closed = trades.filter((t) => t.exitAt !== null), wins = closed.filter((t) => t.movePct! >= 0), losses = closed.filter((t) => t.movePct! < 0);
    const profit = wins.reduce((a, t) => a + t.movePct!, 0), loss = losses.reduce((a, t) => a - t.movePct!, 0);
    const running = trades.find((t) => t.exitAt === null);
    return { slot: HOLD_SLOTS[sym], symbol: sym, signals: inWin.length, buys: inWin.filter((s) => s.side === "LONG").length, sells: inWin.filter((s) => s.side === "SHORT").length,
      profit_trades: wins.length, loss_trades: losses.length, win_rate: closed.length ? (wins.length / closed.length) * 100 : 0,
      total_profit_movement_pct: profit, total_loss_movement_pct: -loss, net_movement_pct: profit - loss,
      running: running ? { side: running.signal.side, move_pct: running.movePct } : null, trades };
  });

  // ---- 2. Account replay on futures prices: shared $100 wallet, 30% margin per slot, 2x isolated. ----
  type Pos = { sym: string; side: "LONG" | "SHORT"; entry: number; qty: number; margin: number; liq: number; at: number; fees: number; sig: HoldSignal };
  let balance = START, peak = START, maxDd = 0; const open = new Map<string, Pos>(); const rows: Record<string, unknown>[] = []; const skipped: Record<string, unknown>[] = [];
  const fIdx = new Map(HOLD_SYMBOLS.map((s) => [s, new Map(fut.get(s)!.map((b, i) => [b.openTime, i]))]));
  const events = HOLD_SYMBOLS.flatMap((s) => perCoin.get(s)!.map((sig, i, arr) => ({ sig, isLastFollow: sig.barOpen >= SIGNAL_END, last: i === arr.length - 1 })))
    .sort((a, b) => a.sig.confirmedAt - b.sig.confirmedAt || HOLD_SLOTS[a.sig.symbol]! - HOLD_SLOTS[b.sig.symbol]!);
  const fundOf = (p: Pos, until: number) => (funding.get(p.sym) ?? []).filter((f) => f.t > p.at && f.t <= until).reduce((a, f) => a + (p.side === "LONG" ? -1 : 1) * f.r * p.qty * p.entry, 0);
  const closePos = (p: Pos, at: number, px: number, reason: string) => {
    const liquidated = reason === "Liquidation";
    const gross = liquidated ? -p.margin : (p.side === "LONG" ? px - p.entry : p.entry - px) * p.qty;
    const fees = p.fees + (liquidated ? 0 : px * p.qty * TAKER), fund = fundOf(p, at), net = gross - fees + fund;
    balance += net; peak = Math.max(peak, balance); maxDd = Math.max(maxDd, (peak - balance) / peak); open.delete(p.sym);
    rows.push({ slot: HOLD_SLOTS[p.sym], symbol: p.sym, side: p.side, signal_close_utc: iso(p.sig.confirmedAt), indicator_entry: p.sig.entry, futures_entry: p.entry, qty: p.qty,
      margin: p.margin.toFixed(4), notional: (p.qty * p.entry).toFixed(4), est_liquidation: p.liq.toPrecision(8), exit_utc: iso(at), futures_exit: px, close_reason: reason,
      move_pct: ((p.side === "LONG" ? 1 : -1) * (px - p.entry) / p.entry * 100).toFixed(4), gross_pnl: gross.toFixed(4), fees: fees.toFixed(4), funding: fund.toFixed(4), net_pnl: net.toFixed(4),
      balance_after: balance.toFixed(4) });
  };
  /** Isolated liquidation from futures candle extremes between two moments (conservative: last price instead of mark price). */
  const checkLiq = (until: number) => {
    for (const p of [...open.values()]) {
      const bars = fut.get(p.sym)!; let i = (fIdx.get(p.sym)!.get(p.at) ?? 0);
      for (; i < bars.length && bars[i]!.openTime < until; i++) {
        const b = bars[i]!; if (p.side === "LONG" ? b.low <= p.liq : b.high >= p.liq) { closePos(p, b.openTime + M5, p.liq, "Liquidation"); break; }
      }
    }
  };
  for (const e of events) {
    const s = e.sig; checkLiq(s.confirmedAt);
    const i = fIdx.get(s.symbol)!.get(s.confirmedAt); const bar = i === undefined ? undefined : fut.get(s.symbol)![i];
    const old = open.get(s.symbol);
    if (!bar) { skipped.push({ symbol: s.symbol, side: s.side, signal_close_utc: iso(s.confirmedAt), reason: "No futures candle at the signal time" }); continue; }
    if (old) closePos(old, s.confirmedAt, bar.open, "Opposite signal");
    if (e.isLastFollow) continue;   // the August signal only closes the July trade
    const locked = [...open.values()].reduce((a, p) => a + p.margin, 0);
    const sz = sizeHoldTrade({ balance, free: balance - locked, marginPct: MARGIN_PCT, leverage: LEV, maxNotional: 20_000, side: s.side, entry: bar.open, filters: filters(s.symbol), brackets: brackets.get(s.symbol) });
    if (!sz.ok) { skipped.push({ symbol: s.symbol, side: s.side, signal_close_utc: iso(s.confirmedAt), reason: sz.reason }); continue; }
    const mmr = bracketFor(brackets.get(s.symbol), sz.notional)?.mmr ?? 0.005;
    open.set(s.symbol, { sym: s.symbol, side: s.side, entry: bar.open, qty: sz.qty, margin: sz.margin, liq: liquidationPrice(s.side, bar.open, sz.qty, sz.margin, mmr), at: s.confirmedAt, fees: sz.notional * TAKER, sig: s });
  }
  checkLiq(END);
  for (const p of [...open.values()]) closePos(p, END, fut.get(p.sym)!.at(-1)!.close, "Still open (marked at last candle)");
  rows.sort((a, b) => String(a["signal_close_utc"]).localeCompare(String(b["signal_close_utc"])) || Number(a["slot"]) - Number(b["slot"]));
  const slots = HOLD_SYMBOLS.map((sym) => {
    const r = rows.filter((x) => x["symbol"] === sym), net = r.map((x) => Number(x["net_pnl"]));
    return { slot: HOLD_SLOTS[sym], symbol: sym, trades: r.length, profit_trades: net.filter((n) => n >= 0).length, loss_trades: net.filter((n) => n < 0).length,
      total_profit_usd: net.filter((n) => n >= 0).reduce((a, n) => a + n, 0), total_loss_usd: net.filter((n) => n < 0).reduce((a, n) => a + n, 0), net_usd: net.reduce((a, n) => a + n, 0),
      fees_usd: r.reduce((a, x) => a + Number(x["fees"]), 0), funding_usd: r.reduce((a, x) => a + Number(x["funding"]), 0), liquidations: r.filter((x) => x["close_reason"] === "Liquidation").length,
      months: ["2026-06", "2026-07"].map((m) => { const mm = r.filter((x) => String(x["signal_close_utc"]).startsWith(m)); return { month: m, trades: mm.length, net_usd: mm.reduce((a, x) => a + Number(x["net_pnl"]), 0) }; }) };
  });
  return { indicator, account: { start: START, end: balance, max_drawdown_pct: maxDd * 100, slots, skipped }, rows };
}

const key = (x: HoldSignal) => `${x.barOpen}-${x.side}`;
const repaint = HOLD_SYMBOLS.map((sym) => {
  const inWin = (m: HoldMode) => runs(spot.get(sym)!).flatMap((r) => runSniperHold(sym, r, m, SIGNAL_TF)).filter((x) => x.barOpen >= FROM && x.barOpen < SIGNAL_END);
  const live = inWin("LIVE"), hist = inWin("HISTORY"), L = new Set(live.map(key)), H = new Set(hist.map(key));
  const pos = (x: HoldSignal) => (x.barOpen % SIGNAL_TF) / M5 + 1; // which 5m candle inside its 15m candle (1, 2 or 3)
  const byPos = (arr: HoldSignal[]) => [1, 2, 3].map((p) => arr.filter((x) => pos(x) === p).length);
  return { symbol: sym, live_signals: live.length, history_signals: hist.length, same_in_both: live.filter((x) => H.has(key(x))).length,
    live_only_disappear_on_reload: live.filter((x) => !H.has(key(x))).length, history_only_never_seen_live: hist.filter((x) => !L.has(key(x))).length,
    history_by_5m_position: byPos(hist), live_by_5m_position: byPos(live) };
});
const result = { signal_timeframe_minutes: SIGNAL_TF / 60_000, repaint, window: { signals_from: iso(FROM), signals_to: iso(SIGNAL_END - M5), follow_up_to: iso(END) }, coins: checks.map((c) => ({ symbol: c.symbol, supported: c.supported, reason: c.reason })),
  live: study("LIVE"), history: study("HISTORY") };
for (const k of ["live", "history"] as const) {
  writeFileSync(`${OUT}/reports/plan35-${k}-trades.csv`, csv(result[k].rows));
  writeFileSync(`${OUT}/reports/plan35-${k}-indicator-trades.csv`, csv(result[k].indicator.flatMap((c) => c.trades.map((t) => ({ slot: c.slot, symbol: c.symbol, side: t.signal.side,
    signal_bar_open_utc: iso(t.signal.barOpen), entry: t.signal.entry, exit_utc: iso(t.exitAt), exit: t.exitPrice ?? "running", move_pct: t.movePct?.toFixed(4) ?? "" })))));
}
const strip = (x: typeof result.live) => ({ indicator: x.indicator.map(({ trades: _t, ...r }) => r), account: x.account });
writeFileSync(`${OUT}/reports/plan35-summary.json`, JSON.stringify({ ...result, live: strip(result.live), history: strip(result.history) }, null, 2));
console.log(JSON.stringify({ repaint, live: strip(result.live), history: strip(result.history) }));
