// Plan-38 offline study: "LinReg Candles + Kalman Buy (SL/TP + Stats)" (byte-identical to the Plan-36 source, SHA 7217ee69…, so the
// Plan-36 port research/plan-36/linreg-kalman.ts is reused unchanged) on Binance SPOT 5m charts for NEARUSDT, LINKUSDT, PENGUUSDT.
// Signals 1 Jun – 31 Jul 2026. NEXT-CANDLE ENTRY RULE (owner): after a signal, watch the next 5-minute candle on Binance USD-M futures
// trade-by-trade (aggTrades archive); buy only when a real trade reaches the indicator's entry price during that candle, otherwise the
// signal expires for good. Original SL/TP never move. Exits are resolved on futures 1m candles, and trade-by-trade wherever a minute
// touches both levels (and inside the entry candle). $10, 10 slots, 10% of the current balance at the stop, dynamic leverage, cross,
// taker fees, slippage, funding. Research only: never imported by the live bot.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { runLinRegKalman, type Bar, type LkTrade } from "../plan-36/linreg-kalman";
import { verifySymbols, type ExchangeSymbol } from "../../src/lib/futures-bot/symbols";
import { sizeTrade, DEFAULT_SETTINGS, type BotSettings, type Bracket, type SymbolFilters, type AccountState, type OpenTrade } from "../../src/lib/futures-bot/risk";

const M1 = 60_000, M5 = 300_000, OUT = "/tmp/plan38", ZIPS = `${OUT}/zips`, BARS = "/tmp/plan37/bars";
const COINS = ["NEARUSDT", "LINKUSDT", "PENGUUSDT"];
const FETCH_FROM = Date.UTC(2026, 4, 1), D15 = Date.UTC(2026, 4, 15), WARM = Date.UTC(2026, 4, 25), FROM = Date.UTC(2026, 5, 1), SIGNAL_END = Date.UTC(2026, 7, 1), END = Date.UTC(2026, 7, 16);
const START = 10, TAKER = 0.0005, SLIP = 0.0002;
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
const csv = (rows: Record<string, unknown>[]) => { const cols = Object.keys(rows[0] ?? { none: "" }); return [cols.join(","), ...rows.map((r) => cols.map((c) => String(r[c] ?? "")).join(","))].join("\n") + "\n"; };
const mean = (x: number[]) => (x.length ? x.reduce((a, b) => a + b, 0) / x.length : 0);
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
  if (dayCache.size > 6) dayCache.delete(dayCache.keys().next().value!);
  dayCache.set(k, out); return out;
}
/** Ticks with from <= time < to (window must stay inside one UTC day — true for 5m and 1m windows). */
function ticks(sym: string, from: number, to: number): { t: number; p: number }[] {
  const d = dayTicks(sym, Math.floor(from / 86_400_000) * 86_400_000); const out: { t: number; p: number }[] = [];
  let lo = 0, hi = d.t.length; while (lo < hi) { const m = (lo + hi) >> 1; if (d.t[m]! < from) lo = m + 1; else hi = m; }
  for (let i = lo; i < d.t.length && d.t[i]! < to; i++) out.push({ t: d.t[i]!, p: d.p[i]! });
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

// ---------- 1. Indicator signals + repaint checks ----------
const inWin = (t: LkTrade) => t.signalAt - M5 >= FROM && t.signalAt - M5 < SIGNAL_END;
const k = (t: LkTrade) => `${t.symbol}|${t.signalAt}|${t.entry}|${t.stop}`;
const signals: LkTrade[] = []; const repaint: Record<string, unknown>[] = [];
for (const sym of COINS) {
  const s1 = spot1.get(sym)!, chart = to5m(s1, WARM);
  const main = runLinRegKalman(sym, chart).filter(inWin); signals.push(...main);
  const a = new Set(main.map(k)), b15 = new Set(runLinRegKalman(sym, to5m(s1, D15)).filter(inWin).map(k)), b01 = new Set(runLinRegKalman(sym, to5m(s1, FETCH_FROM)).filter(inWin).map(k));
  // Real-time simulation: the chart as it looked at many past moments (only candles closed by then) vs the full chart today.
  let samples = 0, mismatches = 0; const full = runLinRegKalman(sym, chart);
  for (let n = 2000; n < chart.length; n += 48) {
    samples++; const cut = chart[n - 1]!.openTime + M5;
    const pk = runLinRegKalman(sym, chart.slice(0, n)).map((t) => `${k(t)}|${t.exitAt !== null && t.exitAt <= cut ? t.result : "OPEN"}`).join();
    const fk = full.filter((t) => t.signalAt <= cut).map((t) => `${k(t)}|${t.exitAt !== null && t.exitAt <= cut ? t.result : "OPEN"}`).join();
    if (pk !== fk) mismatches++;
  }
  repaint.push({ symbol: sym, from_25_may: a.size, from_15_may: b15.size, from_1_may: b01.size, identical_15_may: [...b15].filter((x) => a.has(x)).length, identical_1_may: [...b01].filter((x) => a.has(x)).length, realtime_samples: samples, realtime_mismatches: mismatches });
}
signals.sort((x, y) => x.signalAt - y.signalAt);

// ---------- 2. Price check at the signal moment + next-candle entry rule ----------
type Res = "TP" | "SL" | "EXPIRED" | "OTHER" | "OPEN";
type Exec = { s: LkTrade; result: Res; note: string; fillAt: number | null; fillRaw: number | null; fill: number | null; exitAt: number | null; exitPrice: number | null; nextLow: number; futAtSignal: number; spotAtSignal: number; tickVsCandle: boolean };
function exitFrom(sym: string, stop: number, target: number, tk: { t: number; p: number }[], fromT: number): { at: number; px: number; res: "TP" | "SL"; note: string } | null {
  for (const x of tk) { if (x.t <= fromT) continue; if (x.p <= stop) return { at: x.t, px: x.p * (1 - SLIP), res: "SL", note: x.p < stop ? "Stop filled below level" : "" }; if (x.p >= target) return { at: x.t, px: x.p * (1 - SLIP), res: "TP", note: "" }; }
  return null;
}
let ambiguousMinutes = 0;
function simulate(s: LkTrade): Exec {
  const sym = s.symbol, bars = fut1.get(sym)!, idx = futIdx.get(sym)!;
  const fi = idx.get(s.signalAt - M1); const futAtSignal = fi === undefined ? NaN : bars[fi]!.close;
  const spotAtSignal = spot1.get(sym)!.find((b) => b.openTime === s.signalAt - M1)?.close ?? NaN; // spot 5m close = the real chart close
  const w = ticks(sym, s.signalAt, s.signalAt + M5);
  let candleLow = Infinity; for (let m = 0; m < 5; m++) { const i = idx.get(s.signalAt + m * M1); if (i !== undefined) candleLow = Math.min(candleLow, bars[i]!.low); }
  const nextLow = w.reduce((a, x) => Math.min(a, x.p), Infinity);
  const base = { s, futAtSignal, spotAtSignal, nextLow, tickVsCandle: Math.abs(nextLow - candleLow) < 1e-12 || !w.length };
  const touch = w.find((x) => x.p <= s.entry);
  if (!touch) return { ...base, result: "EXPIRED", note: w.length ? "Entry price not reached during the next 5-minute candle" : "No futures trades in the next candle", fillAt: null, fillRaw: null, fill: null, exitAt: null, exitPrice: null };
  const fill = touch.p * (1 + SLIP);
  if (touch.p <= s.stop) return { ...base, result: "OTHER", note: "First trade at the entry was already at/below the stop — not entered", fillAt: touch.t, fillRaw: touch.p, fill, exitAt: null, exitPrice: null };
  const e0 = exitFrom(sym, s.stop, s.target, w, touch.t);
  const mk = (x: { at: number; px: number; res: "TP" | "SL"; note: string }): Exec => ({ ...base, result: x.res, note: x.note, fillAt: touch.t, fillRaw: touch.p, fill, exitAt: x.at, exitPrice: x.px });
  if (e0) return mk(e0);
  for (let i = (idx.get(s.signalAt + M5) ?? bars.length); i < bars.length; i++) {
    const b = bars[i]!, hitS = b.low <= s.stop, hitT = b.high >= s.target;
    if (hitS && hitT) { ambiguousMinutes++; const e = exitFrom(sym, s.stop, s.target, ticks(sym, b.openTime, b.openTime + M1), -1); if (e) return mk(e); }
    if (hitS) return mk({ at: b.openTime + M1, px: Math.min(s.stop, b.open) * (1 - SLIP), res: "SL", note: b.open < s.stop ? "Gap below stop" : "" });
    if (hitT) return mk({ at: b.openTime + M1, px: Math.max(s.target, b.open) * (1 - SLIP), res: "TP", note: "" });
  }
  return { ...base, result: "OPEN", note: "Still open at data end", fillAt: touch.t, fillRaw: touch.p, fill, exitAt: null, exitPrice: bars.at(-1)!.close };
}
const execs = signals.map(simulate);

// ---------- 3. $10 account (slots/margin used only by executed trades) ----------
let state: AccountState = { realizedBalance: START, peakBalance: START, dayStartBalance: START, consecutiveLosses: 0, pausedUntil: null, open: [] };
let maxDd = 0; const rows: Record<string, unknown>[] = []; const acctSkip = new Map<Exec, string>();
const pos = new Map<Exec, { o: OpenTrade; lev: number; notional: number; entryFee: number }>();
const evs = execs.filter((e) => e.fill !== null && e.result !== "OTHER").flatMap((e) => [{ at: e.fillAt!, kind: 1, e }, { at: e.exitAt ?? END, kind: 0, e }]).sort((a, b) => a.at - b.at || a.kind - b.kind);
for (const ev of evs) {
  const e = ev.e, sym = e.s.symbol;
  if (ev.kind === 1) {
    if (state.open.some((x) => x.symbol === sym)) { acctSkip.set(e, "Position already open on this coin"); continue; }
    const sz = sizeTrade(state, CFG, { symbol: sym, side: "LONG", entry: e.fill!, stop: e.s.stop, filters: filters(sym), brackets: brackets.get(sym) }, ev.at);
    if (!sz.ok) { acctSkip.set(e, sz.reason); continue; }
    const o: OpenTrade = { id: k(e.s), slot: sz.slot, symbol: sym, side: "LONG", entry: e.fill!, stop: e.s.stop, qty: sz.qty, margin: sz.margin, riskAmount: sz.riskAmount };
    state = { ...state, open: [...state.open, o] }; pos.set(e, { o, lev: sz.leverage, notional: sz.notional, entryFee: sz.notional * TAKER });
  } else {
    const p = pos.get(e); if (!p) continue;
    const px = e.exitPrice!, gross = (px - p.o.entry) * p.o.qty, exitFee = px * p.o.qty * TAKER;
    const fund = funding.get(sym)!.filter((f) => f.t > e.fillAt! && f.t <= (e.exitAt ?? END)).reduce((a, f) => a + f.r * p.o.qty * px, 0);
    const net = gross - p.entryFee - exitFee - fund, bal = state.realizedBalance + net;
    state = { ...state, realizedBalance: bal, peakBalance: Math.max(state.peakBalance, bal), open: state.open.filter((x) => x.id !== p.o.id) };
    maxDd = Math.max(maxDd, (state.peakBalance - bal) / state.peakBalance); pos.delete(e);
    rows.push({ slot: p.o.slot, symbol: sym, signal_time_utc: iso(e.s.signalAt), direction: "LONG", indicator_entry: e.s.entry, execution_entry: +e.fill!.toPrecision(8), stop_loss: e.s.stop, take_profit: e.s.target,
      qty: p.o.qty, notional: p.notional.toFixed(2), leverage: `${p.lev}x`, margin: p.o.margin.toFixed(4), risk_usd: p.o.riskAmount.toFixed(4), execution_time_utc: iso(e.fillAt), exit_time_utc: e.exitAt ? iso(e.exitAt) : "open at data end",
      exit_price: +px.toPrecision(8), result: e.result, gross_pnl: gross.toFixed(4), fees: (p.entryFee + exitFee).toFixed(4), funding: fund.toFixed(4), net_pnl: net.toFixed(4), balance_after: bal.toFixed(4), note: e.note });
  }
}
const sum = (r: Record<string, unknown>[], f: string) => r.reduce((a, x) => a + Number(x[f]), 0);
const grp = (r: Record<string, unknown>[]) => ({ trades: r.length, tp: r.filter((x) => x["result"] === "TP").length, sl: r.filter((x) => x["result"] === "SL").length, open: r.filter((x) => x["result"] === "OPEN").length, net_usd: sum(r, "net_pnl"), fees_usd: sum(r, "fees"), funding_usd: sum(r, "funding") });
const sigGrp = (x: Exec[]) => ({ signals: x.length, expired: x.filter((e) => e.result === "EXPIRED").length, other_not_entered: x.filter((e) => e.result === "OTHER").length,
  entry_reached: x.filter((e) => e.fill !== null && e.result !== "OTHER").length, tp: x.filter((e) => e.result === "TP").length, sl: x.filter((e) => e.result === "SL").length, open: x.filter((e) => e.result === "OPEN").length,
  indicator_tp: x.filter((e) => e.s.result === "TP").length, indicator_sl: x.filter((e) => e.s.result === "SL").length });
const months = ["2026-06", "2026-07"], mOf = (t: number) => iso(t).slice(0, 7);
const executed = execs.filter((e) => e.fill !== null && e.result !== "OTHER"), closed = executed.filter((e) => e.result === "TP" || e.result === "SL");
const verification = {
  signals: execs.length, direction: "LONG only (the indicator has BUY signals only; no SHORT signals exist)",
  signal_time: "candle close (barstate.isconfirmed): every signal appears exactly when its 5-minute candle closes",
  exact_price_match_futures: execs.filter((e) => e.s.entry === e.futAtSignal).length, exact_price_match_spot: execs.filter((e) => e.s.entry === e.spotAtSignal).length,
  gap_vs_futures_abs_pct: mean(execs.map((e) => Math.abs(e.s.entry - e.futAtSignal) / e.futAtSignal * 100)), gap_vs_futures_signed_pct: mean(execs.map((e) => (e.s.entry - e.futAtSignal) / e.futAtSignal * 100)),
  gap_vs_spot_abs_pct: mean(execs.map((e) => Math.abs(e.s.entry - e.spotAtSignal) / e.spotAtSignal * 100)),
  entry_below_market: execs.filter((e) => e.s.entry < e.futAtSignal).length, entry_above_market: execs.filter((e) => e.s.entry > e.futAtSignal).length,
  avg_stop_pct: mean(execs.map((e) => (e.s.entry - e.s.stop) / e.s.entry * 100)),
  market_at_or_below_stop_at_signal: execs.filter((e) => e.futAtSignal <= e.s.stop).length,
  avg_wait_to_fill_sec: mean(executed.map((e) => (e.fillAt! - e.s.signalAt) / 1000)),
  avg_fill_minus_indicator_pct: mean(executed.map((e) => (e.fill! - e.s.entry) / e.s.entry * 100)),
  avg_reward_to_risk_at_fill: mean(closed.map((e) => (e.s.target - e.fill!) / (e.fill! - e.s.stop))),
  expired_avg_miss_pct: mean(execs.filter((e) => e.result === "EXPIRED" && Number.isFinite(e.nextLow)).map((e) => (e.nextLow - e.s.entry) / e.s.entry * 100)),
  tick_low_matches_1m_low: execs.filter((e) => e.tickVsCandle).length, ambiguous_minutes_resolved_by_ticks: ambiguousMinutes,
  repaint,
};
const summary = {
  window: { signals_from: iso(FROM), signals_to: iso(SIGNAL_END - M5), follow_up_to: iso(END - M1) }, costs: { taker_fee_pct: TAKER * 100, slippage_pct: SLIP * 100 },
  coins: checks.map((c) => ({ symbol: c.symbol, supported: c.supported, min_notional: c.min_notional })),
  signals: { total: sigGrp(execs), per_coin: COINS.map((c) => ({ symbol: c, ...sigGrp(execs.filter((e) => e.s.symbol === c)) })), months: months.map((m) => ({ month: m, ...sigGrp(execs.filter((e) => mOf(e.s.signalAt - M5) === m)) })) },
  verification,
  account: { start: START, end: state.realizedBalance, max_drawdown_pct: maxDd * 100, ...grp(rows), win_rate: (() => { const c = rows.filter((x) => x["result"] !== "OPEN"); return c.length ? c.filter((x) => x["result"] === "TP").length / c.length * 100 : 0; })(),
    max_slots_used: Math.max(0, ...rows.map((r) => Number(r["slot"]))), skipped_reasons: Object.entries([...acctSkip.values()].reduce<Record<string, number>>((a, r) => { a[r] = (a[r] ?? 0) + 1; return a; }, {})),
    balance_below_1_usd_at: rows.find((r) => Number(r["balance_after"]) < 1)?.["exit_time_utc"] ?? null,
    per_coin: COINS.map((s) => ({ symbol: s, ...grp(rows.filter((x) => x["symbol"] === s)) })), months: months.map((m) => ({ month: m, ...grp(rows.filter((x) => String(x["signal_time_utc"]).startsWith(m))) })) },
};
const rowOf = new Map(rows.map((r) => [`${r["symbol"]}|${r["signal_time_utc"]}`, r]));
writeFileSync(`${OUT}/reports/plan38-all-signals.csv`, csv(execs.map((e) => { const r = rowOf.get(`${e.s.symbol}|${iso(e.s.signalAt)}`);
  return { symbol: e.s.symbol, signal_time_utc: iso(e.s.signalAt), direction: "LONG", indicator_entry: e.s.entry, futures_price_at_signal: e.futAtSignal, original_sl: e.s.stop, original_tp: +e.s.target.toPrecision(8),
    lowest_price_next_candle: Number.isFinite(e.nextLow) ? e.nextLow : "", execution_entry: e.fill === null ? "" : +e.fill.toPrecision(8), execution_time_utc: iso(e.fillAt), leverage: r?.["leverage"] ?? "",
    exit_time_utc: iso(e.exitAt), exit_price: e.exitPrice === null ? "" : +e.exitPrice.toPrecision(8), fees: r?.["fees"] ?? "", net_pnl: r?.["net_pnl"] ?? "",
    result: e.result === "EXPIRED" ? "Expired" : e.result === "OTHER" ? "Other" : e.result, in_account: r ? "yes" : e.fill !== null && e.result !== "OTHER" ? `no: ${acctSkip.get(e) ?? ""}` : "no", indicator_own_result: e.s.result, note: e.note }; })));
writeFileSync(`${OUT}/reports/plan38-account-trades.csv`, csv(rows));
writeFileSync(`${OUT}/reports/plan38-expired-signals.csv`, csv(execs.filter((e) => e.result === "EXPIRED" || e.result === "OTHER").map((e) => ({ symbol: e.s.symbol, signal_time_utc: iso(e.s.signalAt),
  next_candle_utc: `${iso(e.s.signalAt)} – ${iso(e.s.signalAt + M5)}`, indicator_entry: e.s.entry, lowest_price_next_candle: Number.isFinite(e.nextLow) ? e.nextLow : "",
  missed_by_pct: Number.isFinite(e.nextLow) ? ((e.nextLow - e.s.entry) / e.s.entry * 100).toFixed(4) : "", status: e.result === "EXPIRED" ? "Expired" : "Other", indicator_own_result: e.s.result, reason: e.note }))));
writeFileSync(`${OUT}/reports/plan38-summary.json`, JSON.stringify(summary, null, 2));
console.log(JSON.stringify(summary, null, 2));
