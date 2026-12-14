// Plan-37 offline study: "LinReg Candles + Kalman Buy (Instant Entry)" on Binance SPOT 5m charts (the chart the indicator is drawn on)
// for NEARUSDT, LINKUSDT, PENGUUSDT; signals 1 Jun – 31 Jul 2026, open trades followed to 15 Aug.
// Views: HISTORY (reloaded chart), REALTIME (instant signals replayed minute by minute), REAL EXECUTION (bot buys on Binance USD-M
// futures at the market at the signal minute, real stop/target orders at the indicator's levels, fees, slippage, funding).
// Account: $10, 10 slots, 10% of the current balance lost at the stop, dynamic leverage (bot's sizeTrade). Research only.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { run, type Bar, type Signal } from "./linreg-kalman-instant";
import { verifySymbols, type ExchangeSymbol } from "../../src/lib/futures-bot/symbols";
import { sizeTrade, DEFAULT_SETTINGS, type BotSettings, type Bracket, type SymbolFilters, type AccountState, type OpenTrade } from "../../src/lib/futures-bot/risk";

const M1 = 60_000, M5 = 300_000, OUT = "/tmp/plan37";
const COINS = ["NEARUSDT", "LINKUSDT", "PENGUUSDT"];
const FETCH_FROM = Date.UTC(2026, 4, 1), D15 = Date.UTC(2026, 4, 15), WARM = Date.UTC(2026, 4, 25), FROM = Date.UTC(2026, 5, 1), SIGNAL_END = Date.UTC(2026, 7, 1), END = Date.UTC(2026, 7, 16);
const START = 10, TAKER = 0.0005, SLIP = 0.0002; // 0.05% taker fee per fill, 0.02% adverse slippage per market fill
const CFG: BotSettings = { ...DEFAULT_SETTINGS, sizing: "RISK", riskPct: 0.10, leverage: 5, maxSlots: 10, minQtyMaxRiskPct: 0.10, drawdownReducePct: Infinity, drawdownHaltPct: Infinity };
mkdirSync(`${OUT}/bars`, { recursive: true }); mkdirSync(`${OUT}/reports`, { recursive: true });

async function get(url: string, init?: RequestInit): Promise<any> {
  for (let i = 0; i < 6; i++) {
    try { const r = await fetch(url, { ...init, signal: AbortSignal.timeout(30_000) }); if (r.ok) return r.json(); if ([418, 451].includes(r.status)) throw new Error(`HTTP ${r.status}`); } catch (e) { if (i === 5) throw e; }
    await new Promise((s) => setTimeout(s, 2000 * (i + 1)));
  }
  throw new Error("request failed");
}
async function klines1m(base: string, path: string, symbol: string, tag: string, limit: number): Promise<Bar[]> {
  const file = `${OUT}/bars/${tag}-${symbol}.json`;
  if (existsSync(file)) return JSON.parse(readFileSync(file, "utf8"));
  const out: Bar[] = []; let start = FETCH_FROM;
  while (start < END) {
    const rows = await get(`${base}${path}?symbol=${symbol}&interval=1m&limit=${limit}&startTime=${start}&endTime=${END - 1}`) as any[][];
    if (!rows.length) break;
    for (const r of rows) if (r[0] + M1 <= END) out.push({ openTime: r[0], open: +r[1], high: +r[2], low: +r[3], close: +r[4] });
    start = rows[rows.length - 1]![0] + M1; if (rows.length < limit) break;
  }
  writeFileSync(file, JSON.stringify(out)); return out;
}
/** 5m candles + forming-candle snapshots (cumulative OHLC after each 1-minute candle), built from the same 1m data. */
function build(m1: Bar[], from: number) {
  const groups = new Map<number, Bar[]>();
  for (const b of m1) { if (b.openTime < from) continue; const k = Math.floor(b.openTime / M5) * M5; (groups.get(k) ?? groups.set(k, []).get(k)!).push(b); }
  const bars: Bar[] = [], snaps: Bar[][] = [];
  for (const [t, g] of [...groups].sort((a, b) => a[0] - b[0])) {
    let hi = -Infinity, lo = Infinity; const s: Bar[] = [];
    for (const m of g) { hi = Math.max(hi, m.high); lo = Math.min(lo, m.low); s.push({ openTime: m.openTime, open: g[0]!.open, high: hi, low: lo, close: m.close }); }
    bars.push({ openTime: t, open: g[0]!.open, high: hi, low: lo, close: g.at(-1)!.close }); snaps.push(s);
  }
  return { bars, snaps };
}
const iso = (t: number | null) => (t === null ? "" : new Date(t).toISOString().replace("T", " ").slice(0, 16));
const csv = (rows: Record<string, unknown>[]) => { const cols = Object.keys(rows[0] ?? { none: "" }); return [cols.join(","), ...rows.map((r) => cols.map((c) => String(r[c] ?? "")).join(","))].join("\n") + "\n"; };
const inWin = (s: Signal) => s.barOpen >= FROM && s.barOpen < SIGNAL_END;
const key = (s: Signal) => `${s.symbol}|${s.barOpen}`;

const info = await get("https://fapi.binance.com/fapi/v1/exchangeInfo") as { symbols: ExchangeSymbol[] };
const checks = verifySymbols(COINS, info.symbols);
const bracketList = (await get("https://www.binance.com/bapi/futures/v1/friendly/future/common/brackets", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" }))?.data?.brackets as { symbol: string; riskBrackets: any[] }[];
const brackets = new Map<string, Bracket[]>(bracketList.map((b) => [b.symbol, b.riskBrackets.map((r) => ({ notionalCap: +r.bracketNotionalCap, mmr: +r.bracketMaintenanceMarginRate, maxLeverage: +r.maxOpenPosLeverage }))]));
const filters = (sym: string): SymbolFilters => { const c = checks.find((x) => x.symbol === sym)!; return { stepSize: c.step!, tickSize: c.tick!, minQty: c.min_qty ?? c.step!, maxQty: c.max_qty ?? Number.MAX_SAFE_INTEGER, minNotional: c.min_notional ?? 5 }; };
const spot1 = new Map<string, Bar[]>(), fut1 = new Map<string, Bar[]>(), funding = new Map<string, { t: number; r: number }[]>();
for (const sym of COINS) {
  spot1.set(sym, await klines1m("https://api.binance.com", "/api/v3/klines", sym, "spot1m", 1000));
  fut1.set(sym, await klines1m("https://fapi.binance.com", "/fapi/v1/klines", sym, "fut1m", 1500));
  const fr = await get(`https://fapi.binance.com/fapi/v1/fundingRate?symbol=${sym}&startTime=${FROM}&endTime=${END}&limit=1000`) as any[];
  funding.set(sym, fr.map((x) => ({ t: +x.fundingTime, r: +x.fundingRate })));
}

// ---------- 1. Indicator runs ----------
const hist = new Map<string, Signal[]>(), live = new Map<string, Signal[]>(), startRows: Record<string, unknown>[] = [];
const spotIdx = new Map<string, Map<number, Bar>>(), futIdx = new Map<string, Map<number, number>>();
for (const sym of COINS) {
  const m = build(spot1.get(sym)!, WARM);
  const h = run(sym, m.bars, null).filter(inWin), l = run(sym, m.bars, m.snaps).filter(inWin);
  hist.set(sym, h); live.set(sym, l);
  const s01 = run(sym, build(spot1.get(sym)!, FETCH_FROM).bars, null).filter(inWin), s15 = run(sym, build(spot1.get(sym)!, D15).bars, null).filter(inWin);
  const ent = (x: Signal[]) => new Set(x.map((s) => `${key(s)}|${s.entry}|${s.stop}`));
  const a = ent(h);
  startRows.push({ symbol: sym, from_25_may: h.length, from_15_may: s15.length, from_1_may: s01.length,
    identical_15: [...ent(s15)].filter((k) => a.has(k)).length, identical_1: [...ent(s01)].filter((k) => a.has(k)).length });
  spotIdx.set(sym, new Map(spot1.get(sym)!.map((b) => [b.openTime, b])));
  futIdx.set(sym, new Map(fut1.get(sym)!.map((b, i) => [b.openTime, i])));
}
const allHist = [...hist.values()].flat().sort((a, b) => a.triggerAt - b.triggerAt), allLive = [...live.values()].flat().sort((a, b) => a.triggerAt - b.triggerAt);

// ---------- 2. Price & timing verification ----------
const priceRows = allLive.map((s) => {
  const sp = spotIdx.get(s.symbol)!.get(s.triggerAt - M1)!, fi = futIdx.get(s.symbol)!.get(s.triggerAt - M1);
  const fp = fi === undefined ? NaN : fut1.get(s.symbol)![fi]!.close;
  return { s, spot: sp.close, fut: fp, gapSpot: (s.entry - sp.close) / sp.close * 100, gapFut: (s.entry - fp) / fp * 100, stopPct: (s.entry - s.stop) / s.entry * 100, belowStop: fp <= s.stop };
});
const histGap = allHist.map((s) => { const b = spotIdx.get(s.symbol)!.get(s.barOpen + 4 * M1); return b ? Math.abs(s.entry - b.close) / b.close * 100 : NaN; }).filter((x) => !Number.isNaN(x));
const mean = (x: number[]) => (x.length ? x.reduce((a, b) => a + b, 0) / x.length : 0);
const hk = new Map(allHist.map((s) => [key(s), s])), lk = new Map(allLive.map((s) => [key(s), s]));
const both = allLive.filter((s) => hk.has(key(s)));
const verification = {
  live_signals: allLive.length, history_signals: allHist.length,
  ticks: [1, 2, 3, 4, 5].map((k) => ({ minute: k, signals: allLive.filter((s) => s.tick === k).length })),
  avg_minutes_after_candle_open: mean(allLive.map((s) => (s.triggerAt - s.barOpen) / M1)),
  live_not_true_at_close: allLive.filter((s) => !s.stillTrueAtClose).length,
  live_only_disappear_on_reload: allLive.filter((s) => !hk.has(key(s))).length,
  history_only_never_live: allHist.filter((s) => !lk.has(key(s))).length,
  same_bar_both: both.length,
  same_bar_identical_levels: both.filter((s) => { const h = hk.get(key(s))!; return h.entry === s.entry && h.stop === s.stop; }).length,
  same_bar_avg_entry_change_pct: mean(both.map((s) => Math.abs(hk.get(key(s))!.entry - s.entry) / s.entry * 100)),
  same_bar_same_result: both.filter((s) => hk.get(key(s))!.result === s.result).length,
  gap_vs_spot_abs_pct: mean(priceRows.map((r) => Math.abs(r.gapSpot))), gap_vs_spot_signed_pct: mean(priceRows.map((r) => r.gapSpot)),
  gap_vs_futures_abs_pct: mean(priceRows.map((r) => Math.abs(r.gapFut))), gap_vs_futures_signed_pct: mean(priceRows.map((r) => r.gapFut)),
  history_gap_vs_spot_close_abs_pct: mean(histGap),
  exact_price_match: priceRows.filter((r) => Math.abs(r.gapFut) < 1e-9).length,
  gap_over_0_10_pct: priceRows.filter((r) => Math.abs(r.gapFut) > 0.1).length,
  avg_stop_pct: mean(priceRows.map((r) => r.stopPct)), gap_vs_stop_ratio: mean(priceRows.map((r) => Math.abs(r.gapFut) / r.stopPct)),
  real_price_at_or_below_stop: priceRows.filter((r) => r.belowStop).length,
  start_dates: startRows,
};

// ---------- 3. Accounts ----------
type Exec = { id: string; symbol: string; signalUtc: string; at: number; entry: number; stop: number; target: number; exitAt: number | null; exitPrice: number | null; result: "TP" | "SL" | "OPEN" | "SKIP"; note: string; slip: boolean; fund: boolean; indEntry: number };
const indExec = (s: Signal, tag: string): Exec => ({ id: `${tag}|${key(s)}`, symbol: s.symbol, signalUtc: iso(s.triggerAt), at: s.triggerAt, entry: s.entry, stop: s.stop, target: s.target, exitAt: s.exitAt,
  exitPrice: s.exitPrice ?? spot1.get(s.symbol)!.at(-1)!.close, result: s.result, note: s.result === "OPEN" ? "Still open at data end" : "", slip: false, fund: false, indEntry: s.entry });
function realExec(s: Signal): Exec {
  const bars = fut1.get(s.symbol)!, i = futIdx.get(s.symbol)!.get(s.triggerAt - M1);
  const base = { id: `R|${key(s)}`, symbol: s.symbol, signalUtc: iso(s.triggerAt), at: s.triggerAt, stop: s.stop, target: s.target, slip: true, fund: true, indEntry: s.entry };
  if (i === undefined) return { ...base, entry: NaN, exitAt: null, exitPrice: null, result: "SKIP", note: "No futures candle" };
  const entry = bars[i]!.close * (1 + SLIP);
  if (entry <= s.stop) return { ...base, entry, exitAt: null, exitPrice: null, result: "SKIP", note: "Real price already at/below the indicator stop" };
  if (entry >= s.target) return { ...base, entry, exitAt: null, exitPrice: null, result: "SKIP", note: "Real price already at/above the indicator target" };
  for (let k = i + 1; k < bars.length; k++) {
    const b = bars[k]!;
    if (b.low <= s.stop) return { ...base, entry, exitAt: b.openTime + M1, exitPrice: Math.min(s.stop, b.open) * (1 - SLIP), result: "SL", note: b.open < s.stop ? "Gap below stop" : "" };
    if (b.high >= s.target) return { ...base, entry, exitAt: b.openTime + M1, exitPrice: s.target * (1 - SLIP), result: "TP", note: "" };
  }
  return { ...base, entry, exitAt: null, exitPrice: bars.at(-1)!.close, result: "OPEN", note: "Still open at data end" };
}
function account(execs: Exec[], fees: boolean) {
  let state: AccountState = { realizedBalance: START, peakBalance: START, dayStartBalance: START, consecutiveLosses: 0, pausedUntil: null, open: [] };
  let maxDd = 0; const rows: Record<string, unknown>[] = []; const skipped: Record<string, unknown>[] = [];
  const pos = new Map<string, { e: Exec; o: OpenTrade; lev: number; notional: number; entryFee: number }>();
  const evs = execs.flatMap((e) => [{ at: e.at, kind: 1, e }, ...(e.result !== "SKIP" ? [{ at: e.exitAt ?? END, kind: 0, e }] : [])]).sort((a, b) => a.at - b.at || a.kind - b.kind);
  for (const ev of evs) {
    const e = ev.e;
    if (ev.kind === 1) {
      if (e.result === "SKIP") { skipped.push({ symbol: e.symbol, signal_utc: e.signalUtc, reason: e.note }); continue; }
      if (state.open.some((x) => x.symbol === e.symbol)) { skipped.push({ symbol: e.symbol, signal_utc: e.signalUtc, reason: "Position already open on this coin" }); e.result = "SKIP"; continue; }
      const sz = sizeTrade(state, CFG, { symbol: e.symbol, side: "LONG", entry: e.entry, stop: e.stop, filters: filters(e.symbol), brackets: brackets.get(e.symbol) }, ev.at);
      if (!sz.ok) { skipped.push({ symbol: e.symbol, signal_utc: e.signalUtc, reason: sz.reason }); e.result = "SKIP"; continue; }
      const o: OpenTrade = { id: e.id, slot: sz.slot, symbol: e.symbol, side: "LONG", entry: e.entry, stop: e.stop, qty: sz.qty, margin: sz.margin, riskAmount: sz.riskAmount };
      state = { ...state, open: [...state.open, o] };
      pos.set(e.id, { e, o, lev: sz.leverage, notional: sz.notional, entryFee: fees ? sz.notional * TAKER : 0 });
    } else {
      const p = pos.get(e.id); if (!p) continue;
      const px = e.exitPrice!, gross = (px - p.o.entry) * p.o.qty, exitFee = fees ? px * p.o.qty * TAKER : 0;
      const fund = e.fund ? funding.get(e.symbol)!.filter((f) => f.t > e.at && f.t <= (e.exitAt ?? END)).reduce((a, f) => a + f.r * p.o.qty * px, 0) : 0;
      const net = gross - p.entryFee - exitFee - fund, bal = state.realizedBalance + net;
      state = { ...state, realizedBalance: bal, peakBalance: Math.max(state.peakBalance, bal), open: state.open.filter((x) => x.id !== e.id) };
      maxDd = Math.max(maxDd, (state.peakBalance - bal) / state.peakBalance); pos.delete(e.id);
      rows.push({ slot: p.o.slot, symbol: e.symbol, signal_utc: e.signalUtc, direction: "LONG", indicator_entry: e.indEntry, fill_entry: +p.o.entry.toPrecision(8), stop: e.stop, target: e.target, qty: p.o.qty,
        notional: p.notional.toFixed(2), leverage: `${p.lev}x`, margin: p.o.margin.toFixed(4), risk_usd: p.o.riskAmount.toFixed(4), exit_utc: e.exitAt ? iso(e.exitAt) : "open at data end",
        exit: +px.toPrecision(8), result: e.result, gross_pnl: gross.toFixed(4), fees: (p.entryFee + exitFee).toFixed(4), funding: fund.toFixed(4), net_pnl: net.toFixed(4), balance_after: bal.toFixed(4), note: e.note });
    }
  }
  const sum = (r: Record<string, unknown>[], f: string) => r.reduce((a, x) => a + Number(x[f]), 0);
  const grp = (r: Record<string, unknown>[]) => ({ trades: r.length, tp: r.filter((x) => x["result"] === "TP").length, sl: r.filter((x) => x["result"] === "SL").length, open: r.filter((x) => x["result"] === "OPEN").length, net_usd: sum(r, "net_pnl"), fees_usd: sum(r, "fees") });
  return { start: START, end: state.realizedBalance, max_drawdown_pct: maxDd * 100, ...grp(rows), funding_usd: sum(rows, "funding"),
    win_rate: rows.length ? rows.filter((x) => x["result"] === "TP").length / Math.max(1, rows.filter((x) => x["result"] !== "OPEN").length) * 100 : 0,
    max_slots_used: Math.max(0, ...rows.map((r) => Number(r["slot"]))),
    per_coin: COINS.map((s) => ({ symbol: s, ...grp(rows.filter((x) => x["symbol"] === s)) })),
    months: ["2026-06", "2026-07"].map((m) => ({ month: m, ...grp(rows.filter((x) => String(x["signal_utc"]).startsWith(m))) })),
    skipped, rows };
}
const H = account(allHist.map((s) => indExec(s, "H")), true);
const L = account(allLive.map((s) => indExec(s, "L")), true);
const R = account(allLive.map(realExec), true);
const sigSum = (x: Signal[]) => { const tp = x.filter((s) => s.result === "TP").length, sl = x.filter((s) => s.result === "SL").length; return { signals: x.length, tp, sl, open: x.length - tp - sl, win_rate: tp + sl ? tp / (tp + sl) * 100 : 0 }; };
const sigTable = (x: Signal[]) => ({ total: sigSum(x), per_coin: COINS.map((c) => ({ symbol: c, ...sigSum(x.filter((s) => s.symbol === c)) })), months: ["2026-06", "2026-07"].map((m) => ({ month: m, ...sigSum(x.filter((s) => iso(s.barOpen).startsWith(m))) })) });

const sigRows = (x: Signal[]) => x.map((s) => ({ symbol: s.symbol, candle_utc: iso(s.barOpen), signal_time_utc: iso(s.triggerAt), minute_in_candle: s.tick, direction: "LONG", entry: s.entry, stop: s.stop, target: s.target,
  stop_pct: ((s.entry - s.stop) / s.entry * 100).toFixed(4), still_true_at_close: s.stillTrueAtClose, on_reloaded_chart: hk.has(key(s)), result: s.result, exit_candle_utc: s.exitAt ? iso(s.exitAt - M5) : "", exit: s.exitPrice ?? "" }));
writeFileSync(`${OUT}/reports/plan37-live-signals.csv`, csv(sigRows(allLive)));
writeFileSync(`${OUT}/reports/plan37-reloaded-chart-signals.csv`, csv(sigRows(allHist).map(({ minute_in_candle: _m, still_true_at_close: _s, on_reloaded_chart: _o, ...r }) => ({ ...r, appeared_live: lk.has(`${r.symbol}|${Date.parse(r.candle_utc.replace(" ", "T") + ":00Z")}`) }))));
writeFileSync(`${OUT}/reports/plan37-price-check.csv`, csv(priceRows.map((r) => ({ symbol: r.s.symbol, signal_time_utc: iso(r.s.triggerAt), indicator_entry: r.s.entry, spot_price: r.spot, futures_price: r.fut, gap_vs_spot_pct: r.gapSpot.toFixed(4), gap_vs_futures_pct: r.gapFut.toFixed(4), stop_pct: r.stopPct.toFixed(4) }))));
writeFileSync(`${OUT}/reports/plan37-real-execution-trades.csv`, csv(R.rows));
writeFileSync(`${OUT}/reports/plan37-indicator-price-trades.csv`, csv(L.rows));
writeFileSync(`${OUT}/reports/plan37-skipped.csv`, csv(R.skipped));
const strip = ({ rows: _r, ...x }: ReturnType<typeof account>) => x;
const summary = { window: { signals_from: iso(FROM), signals_to: iso(SIGNAL_END - M5), follow_up_to: iso(END - M1) }, costs: { taker_fee_pct: TAKER * 100, slippage_pct: SLIP * 100 },
  coins: checks.map((c) => ({ symbol: c.symbol, supported: c.supported, reason: c.reason, min_notional: c.min_notional })),
  signals_live: sigTable(allLive), signals_reloaded: sigTable(allHist), verification,
  account_reloaded_indicator_prices: strip(H), account_live_indicator_prices: strip(L), account_real_execution: strip(R) };
writeFileSync(`${OUT}/reports/plan37-summary.json`, JSON.stringify(summary, null, 2));
console.log(JSON.stringify(summary, (k, v) => (k === "skipped" ? (v as unknown[]).length : v), 2));
// ---------- 4. Real-price outcome of EVERY live signal (independent of the account) + effective reward/risk ----------
const allReal = allLive.map(realExec), done = allReal.filter((e) => e.result === "TP" || e.result === "SL");
const realSignals = { executable: allReal.filter((e) => e.result !== "SKIP").length, tp: allReal.filter((e) => e.result === "TP").length, sl: allReal.filter((e) => e.result === "SL").length,
  skipped_price_beyond_level: allReal.filter((e) => e.result === "SKIP").length,
  avg_effective_reward_to_risk: mean(done.map((e) => (e.target - e.entry) / (e.entry - e.stop))),
  avg_real_entry_minus_indicator_pct: mean(done.map((e) => (e.entry - e.indEntry) / e.indEntry * 100)),
  per_coin: COINS.map((c) => { const x = allReal.filter((e) => e.symbol === c); return { symbol: c, tp: x.filter((e) => e.result === "TP").length, sl: x.filter((e) => e.result === "SL").length, skip: x.filter((e) => e.result === "SKIP").length }; }),
  account_skip_reasons: Object.entries(R.skipped.reduce<Record<string, number>>((a, s) => { const r = String(s["reason"]); a[r] = (a[r] ?? 0) + 1; return a; }, {})),
  live_account_skip_reasons: Object.entries(L.skipped.reduce<Record<string, number>>((a, s) => { const r = String(s["reason"]); a[r] = (a[r] ?? 0) + 1; return a; }, {})),
  balance_below_1_usd_at: R.rows.find((r) => Number(r["balance_after"]) < 1)?.["exit_utc"] ?? null };
writeFileSync(`${OUT}/reports/plan37-real-price-all-signals.csv`, csv(allReal.map((e) => ({ symbol: e.symbol, signal_time_utc: e.signalUtc, indicator_entry: e.indEntry, real_fill: +e.entry.toPrecision(8), stop: e.stop, target: e.target,
  reward_to_risk_at_fill: e.result === "SKIP" ? "" : ((e.target - e.entry) / (e.entry - e.stop)).toFixed(3), exit_utc: e.exitAt ? iso(e.exitAt) : "", exit: e.exitPrice === null ? "" : +e.exitPrice.toPrecision(8), result: e.result, note: e.note }))));
writeFileSync(`${OUT}/reports/plan37-summary.json`, JSON.stringify({ ...summary, real_signals: realSignals }, null, 2));
console.log("REAL_SIGNALS", JSON.stringify(realSignals, null, 2));
