// Plan-50 — OFFLINE RESEARCH ONLY: "Final Optimized BUY Indicator v6" (LinReg Candles + Kalman Buy, strict EMA filter; extra ADX / 15m / volume filters OFF by default) on Binance USDT-M futures 5m candles,
// NEARUSDT / LINKUSDT / PENGUUSDT, signals 1 Jun – 31 Aug 2026 (open trades followed to 30 Sep). $10 shared wallet, 10 slots, 10% of the
// current balance risked at the stop, 1x (the value of all open positions never exceeds the balance), taker fees, slippage, real funding.
// Run: bun research/plan-50/backtest.ts   (candles from Binance's public archive are cached in /tmp/plan50). No database, no Telegram, no live bot.
import { existsSync, mkdirSync } from "node:fs";
import { Indicator, P, type Bar, type Check, type Trade } from "./indicator";

const ROOT = "/tmp/plan50", REP = `${ROOT}/reports`; mkdirSync(`${ROOT}/zips`, { recursive: true }); mkdirSync(REP, { recursive: true });
const COINS = ["NEARUSDT", "LINKUSDT", "PENGUUSDT"] as const, M1 = 60_000, M5 = P.barMs;
const CHART_FROM = Date.UTC(2026, 3, 1), FROM = Date.UTC(2026, 5, 1), SIGNAL_END = Date.UTC(2026, 8, 1), END = Date.UTC(2026, 9, 1);
const MONTHS = [["2026-06", "June 2026"], ["2026-07", "July 2026"], ["2026-08", "August 2026"]] as const;
const START = 10, RISK = 0.1, FEE = 0.0005, SLIP = 0.0002, SLOTS = 10;
// Binance USD-M filters (exchangeInfo read on 16 Dec 2026)
const FILTER: Record<string, { step: number; minQty: number; minNotional: number; tick: number; dp: number }> = {
  NEARUSDT: { step: 1, minQty: 1, minNotional: 5, tick: 0.001, dp: 5 }, LINKUSDT: { step: 0.01, minQty: 0.01, minNotional: 20, tick: 0.001, dp: 5 }, PENGUUSDT: { step: 1, minQty: 1, minNotional: 5, tick: 0.000001, dp: 8 } };
const iso = (t: number) => new Date(t).toISOString().slice(0, 16).replace("T", " "), ym = (t: number) => new Date(t).toISOString().slice(0, 7);
const px = (s: string, x: number) => x.toFixed(FILTER[s]!.dp), usd = (x: number, d = 4) => (x < 0 ? "−$" : "$") + Math.abs(x).toFixed(d), pc = (x: number, d = 2) => (x * 100).toFixed(d) + "%";
const sum = <T>(a: T[], g: (x: T) => number) => a.reduce((x, y) => x + g(y), 0);

// ---------- data: Binance public archive (data.binance.vision), monthly files, nothing filled in ----------
async function load(sym: string, tf: "1m" | "5m", from: number, to: number): Promise<Bar[]> {
  const out: Bar[] = [];
  for (let m = new Date(from); m.getTime() < to; m = new Date(Date.UTC(m.getUTCFullYear(), m.getUTCMonth() + 1, 1))) {
    const tag = `${sym}-${tf}-${m.toISOString().slice(0, 7)}`, file = `${ROOT}/zips/${tag}.zip`;
    if (!existsSync(file)) { const r = await fetch(`https://data.binance.vision/data/futures/um/monthly/klines/${sym}/${tf}/${tag}.zip`); if (!r.ok) throw new Error(`Archive HTTP ${r.status} ${tag}`); await Bun.write(file, await r.arrayBuffer()); }
    const text = new TextDecoder().decode(Bun.spawnSync(["unzip", "-p", file], { stdout: "pipe", maxBuffer: 2 ** 31 - 1 } as never).stdout);
    for (const line of text.split("\n")) { const k = line.split(","); if (k.length < 6 || !(+k[0]! > 0)) continue; out.push({ t: +k[0]!, o: +k[1]!, h: +k[2]!, l: +k[3]!, c: +k[4]!, v: +k[5]! }); }
  }
  return out.filter((b) => b.t >= from && b.t < to).sort((a, b) => a.t - b.t);
}
async function fundingRates(sym: string) {
  const f = Bun.file(`${ROOT}/funding-${sym}.json`); if (await f.exists()) return (await f.json()) as { t: number; rate: number; mark: number }[];
  const out: { t: number; rate: number; mark: number }[] = []; let s = FROM;
  for (;;) { const r = (await (await fetch(`https://fapi.binance.com/fapi/v1/fundingRate?symbol=${sym}&startTime=${s}&endTime=${END}&limit=1000`)).json()) as any[]; if (!Array.isArray(r)) throw new Error(`Funding ${sym}: ${JSON.stringify(r)}`);
    for (const x of r) out.push({ t: x.fundingTime, rate: +x.fundingRate, mark: +x.markPrice }); if (r.length < 1000) break; s = r[r.length - 1].fundingTime + 1; }
  await Bun.write(f, JSON.stringify(out)); return out;
}

type Exec = { t: Trade; ok: boolean; reason: string; fillRef: number; exitT: number | null; exitRef: number | null; result: "TP" | "SL" | "OPEN"; both: boolean; gap: boolean };
const data: Record<string, { b5: Bar[]; b1: Bar[]; i1: Map<number, number>; ind: Indicator; signals: Trade[]; execs: Exec[]; fund: { t: number; rate: number; mark: number }[] }> = {};
const dataCheck: any[] = [], verify: any[] = [], repaint: any[] = [], intrabar: any[] = [], compare: any[] = [];
const inWin = (t: Trade) => t.at - M5 >= FROM && t.at - M5 < SIGNAL_END;

for (const sym of COINS) {
  const b5 = await load(sym, "5m", CHART_FROM, END), b1 = await load(sym, "1m", FROM, END), i1 = new Map(b1.map((b, i) => [b.t, i]));
  // candle completeness + 1m rebuilt into 5m must equal Binance's own 5m candles
  const want5 = (END - CHART_FROM) / M5, want1 = (END - FROM) / M1; let diff = 0; const by5 = new Map(b5.map((b) => [b.t, b]));
  for (let t = FROM; t < END; t += M5) { const ms = [0, 1, 2, 3, 4].map((k) => b1[i1.get(t + k * M1) ?? -1]).filter(Boolean) as Bar[], b = by5.get(t); if (!b || ms.length < 5) { if (b || ms.length) diff++; continue; }
    if (ms[0]!.o !== b.o || ms[4]!.c !== b.c || Math.max(...ms.map((m) => m.h)) !== b.h || Math.min(...ms.map((m) => m.l)) !== b.l || Math.abs(sum(ms, (m) => m.v) - b.v) > 1e-6 * Math.max(1, b.v)) diff++; }
  dataCheck.push({ symbol: sym, candles_5m: b5.length, expected_5m: want5, missing_5m: want5 - b5.length, candles_5m_in_period: b5.filter((b) => b.t >= FROM && b.t < SIGNAL_END).length, candles_1m: b1.length, expected_1m: want1, missing_1m: want1 - b1.length, rebuilt_5m_differences: diff });

  const ind = new Indicator(b5), all = ind.trades(sym), signals = all.filter(inWin);
  compare.push({ symbol: sym, ...Object.fromEntries((["orig", "final", "adx", "mtf", "vol", "all"] as const).map((k) => { const ts = ind.trades(sym, (c: Check) => c[k]).filter(inWin), tp = ts.filter((t) => t.result === "TP").length, sl = ts.filter((t) => t.result === "SL").length; return [k, { signals: ts.length, tp, sl, win_rate: tp + sl ? tp / (tp + sl) : 0, net_r: tp * P.rr - sl }]; })) });

  // ---- execution on real 1-minute futures candles: buy at the first price after the signal candle closes ----
  const execs: Exec[] = signals.map((t) => {
    const i0 = i1.get(t.at), base = { t, fillRef: NaN, exitT: null, exitRef: null, result: "OPEN" as const, both: false, gap: false };
    if (i0 === undefined) return { ...base, ok: false, reason: "No 1-minute Binance candle right after the signal candle" };
    const fillRef = b1[i0]!.o;
    if (fillRef * (1 + SLIP) <= t.stop) return { ...base, fillRef, ok: false, reason: "Real price was already at or below the Stop Loss when the order could be placed" };
    if (fillRef >= t.target) return { ...base, fillRef, ok: false, reason: "Real price was already at or above the Take Profit when the order could be placed" };
    for (let j = i0; j < b1.length; j++) { const m = b1[j]!;
      if (m.l <= t.stop) return { ...base, ok: true, reason: "", fillRef, exitT: m.t, exitRef: j > i0 ? Math.min(t.stop, m.o) : t.stop, result: "SL" as const, both: m.h >= t.target, gap: j > i0 && m.o < t.stop };
      if (m.h >= t.target) return { ...base, ok: true, reason: "", fillRef, exitT: m.t, exitRef: j > i0 ? Math.max(t.target, m.o) : t.target, result: "TP" as const, both: false, gap: j > i0 && m.o > t.target }; }
    return { ...base, ok: true, reason: "", fillRef, exitRef: b1[b1.length - 1]!.c };
  });
  data[sym] = { b5, b1, i1, ind, signals, execs, fund: await fundingRates(sym) };

  // ---- price / timing verification ----
  const rows = ind.rows, win = b5.map((b, i) => ({ b, r: rows[i]! })).filter((x) => x.b.t >= FROM && x.b.t < SIGNAL_END);
  const okEx = execs.filter((e) => !Number.isNaN(e.fillRef));
  verify.push({ symbol: sym, linreg_close_vs_real_close_avg_abs_pct: sum(win, (x) => Math.abs(x.r.lrC - x.b.c) / x.b.c) / win.length * 100,
    linreg_close_vs_real_close_at_signals_avg_pct: signals.length ? sum(signals, (t) => (t.entry - t.stop) / t.entry) / signals.length * 100 : 0,
    entries_equal_to_real_futures_close: signals.filter((t) => t.entry === b5[t.bar]!.c).length, signals: signals.length,
    entry_vs_first_tradable_price_avg_abs_pct: okEx.length ? sum(okEx, (e) => Math.abs(e.fillRef - e.t.entry) / e.t.entry) / okEx.length * 100 : 0,
    entry_vs_first_tradable_price_max_abs_pct: okEx.length ? Math.max(...okEx.map((e) => Math.abs(e.fillRef - e.t.entry) / e.t.entry)) * 100 : 0,
    stop_distance_pct: { avg: signals.length ? sum(signals, (t) => (t.entry - t.stop) / t.entry) / signals.length * 100 : 0, min: signals.length ? Math.min(...signals.map((t) => (t.entry - t.stop) / t.entry)) * 100 : 0, max: signals.length ? Math.max(...signals.map((t) => (t.entry - t.stop) / t.entry)) * 100 : 0,
      median: signals.length ? [...signals.map((t) => (t.entry - t.stop) / t.entry * 100)].sort((a, b) => a - b)[Math.floor(signals.length / 2)]! : 0,
      below_round_trip_cost: signals.filter((t) => (t.entry - t.stop) / t.entry < 2 * (FEE + SLIP)).length },
    stops_off_tick: signals.filter((t) => Math.abs(t.stop / FILTER[sym]!.tick - Math.round(t.stop / FILTER[sym]!.tick)) > 1e-6).length });

  // ---- repaint: different chart start dates, and re-runs that only know the candles up to a moment ----
  const key = (t: Trade) => `${t.at}`, starts = [["1 May", Date.UTC(2026, 4, 1)], ["25 May", Date.UTC(2026, 4, 25)]] as const, mainK = new Map(signals.map((t) => [key(t), t]));
  const startRows = starts.map(([name, from]) => { const ts = new Indicator(b5.filter((b) => b.t >= from)).trades(sym).filter(inWin); let same = 0, maxRel = 0;
    for (const t of ts) { const m = mainK.get(key(t)); if (m) { same++; maxRel = Math.max(maxRel, Math.abs(m.stop - t.stop) / m.stop, Math.abs(m.entry - t.entry) / m.entry); } }
    return { chart_from: name, signals: ts.length, same_time: same, only_this_start: ts.length - same, missing_here: signals.length - same, max_level_difference_pct: maxRel * 100, results_identical: ts.filter((t) => mainK.get(key(t))?.result === t.result).length }; });
  let replays = 0, mismatches = 0; const fullKey = (ts: Trade[], cut: number) => ts.filter((t) => t.at <= cut).map((t) => `${t.at}|${t.entry}|${t.stop}|${t.exitAt !== null && t.exitAt <= cut ? t.result : "OPEN"}`).join();
  for (let n = b5.findIndex((b) => b.t >= FROM) + 500; n < b5.length; n += 1777) { replays++; const cut = b5[n - 1]!.t + M5; if (fullKey(new Indicator(b5.slice(0, n)).trades(sym), cut) !== fullKey(all, cut)) mismatches++; }
  repaint.push({ symbol: sym, signals_chart_from_1_apr: signals.length, starts: startRows, realtime_replays: replays, realtime_mismatches: mismatches });

  // ---- intrabar: would the conditions have been true while the candle was still forming (minutes 1-4)? ----
  let tempOnly = 0, confirmedEarly = 0, confirmedOnlyAtClose = 0, earlyMin = 0; const tempSamples: string[] = [];
  for (let i = 0; i < b5.length; i++) { const b = b5[i]!; if (b.t < FROM || b.t >= SIGNAL_END) continue;
    const ms = [0, 1, 2, 3, 4].map((k) => b1[i1.get(b.t + k * M1) ?? -1]); if (ms.some((m) => !m)) continue;
    let first = 0; for (let k = 1; k <= 4; k++) { const part = ms.slice(0, k) as Bar[], pb: Bar = { t: b.t, o: part[0]!.o, h: Math.max(...part.map((m) => m.h)), l: Math.min(...part.map((m) => m.l)), c: part[k - 1]!.c, v: sum(part, (m) => m.v) };
      if (ind.check(i, pb, ind.step(i, pb)).final) { first = k; break; } }
    const closed = ind.check(i).final;
    if (closed) { if (first) { confirmedEarly++; earlyMin += 5 - first; } else confirmedOnlyAtClose++; } else if (first) { tempOnly++; if (tempSamples.length < 5) tempSamples.push(`${iso(b.t)} (minute ${first})`); } }
  intrabar.push({ symbol: sym, closed_candle_setups: confirmedEarly + confirmedOnlyAtClose, already_true_before_close: confirmedEarly, avg_minutes_before_close: confirmedEarly ? earlyMin / confirmedEarly : 0, true_only_at_close: confirmedOnlyAtClose, temporary_intrabar_only: tempOnly, examples: tempSamples });
}

// ---------- $10 shared account, 10 slots, 10% risk, 1x ----------
type Tr = { e: Exec; sym: string; qty: number; fill: number; notional: number; want: number; capped: boolean; balBefore: number; fee: number; slip: number; fund: number; gross: number; net: number; balAfter: number; exitFill: number; serial: number; plannedRisk: number };
type Ev = { at: number; o: number; kind: "entry" | "exit" | "fund"; e?: Exec; sym?: string; rate?: number; mark?: number };
const evs: Ev[] = [];
for (const sym of COINS) { for (const e of data[sym]!.execs) { evs.push({ at: e.t.at, o: 1, kind: "entry", e }); if (e.ok) evs.push({ at: e.exitT !== null ? e.exitT + M1 - 1 : END, o: 0, kind: "exit", e }); }
  for (const f of data[sym]!.fund) evs.push({ at: f.t, o: 2, kind: "fund", sym, rate: f.rate, mark: f.mark }); }
evs.sort((a, b) => a.at - b.at || a.o - b.o);
let bal = START, peak = START, low = START, maxDD = 0, maxOpen = 0; const open = new Map<Exec, Tr>(), trades: Tr[] = [], skipped: { e: Exec; reason: string }[] = [];
const move = (x: number) => { bal += x; if (bal > peak) peak = bal; if (bal < low) low = bal; maxDD = Math.max(maxDD, (peak - bal) / peak); };
for (const ev of evs) {
  if (ev.kind === "entry") { const e = ev.e!, sym = e.t.symbol, F = FILTER[sym]!;
    if (!e.ok) { skipped.push({ e, reason: e.reason }); continue; }
    if (open.size >= SLOTS) { skipped.push({ e, reason: "All 10 slots in use" }); continue; }
    const fill = e.fillRef * (1 + SLIP), committed = sum([...open.values()], (x) => x.notional), free = bal - committed, want = RISK * bal / (fill - e.t.stop), cap = free / (1 + 2 * FEE) / fill;
    const qty = Math.floor(Math.min(want, cap) / F.step + 1e-9) * F.step;
    if (qty < F.minQty || qty * fill < F.minNotional) { skipped.push({ e, reason: bal < F.minNotional ? `Balance ${usd(bal, 2)} is below Binance's minimum order of $${F.minNotional} for ${sym} (impossible at 1x)` : want * fill < F.minNotional ? `10% risk gives an order of only ${usd(want * fill, 2)}, below Binance's minimum of $${F.minNotional}` : `Free balance ${usd(free, 2)} (the rest is in open positions at 1x) is below Binance's minimum order of $${F.minNotional}` }); continue; }
    const fee = qty * fill * FEE, tr: Tr = { e, sym, qty, fill, notional: qty * fill, want: want * fill, capped: want > cap, balBefore: bal, fee, slip: qty * (fill - e.t.entry), fund: 0, gross: 0, net: 0, balAfter: 0, exitFill: NaN, serial: 0, plannedRisk: qty * (fill - e.t.stop) };
    move(-fee); open.set(e, tr); trades.push(tr); maxOpen = Math.max(maxOpen, open.size);
  } else if (ev.kind === "exit") { const tr = open.get(ev.e!); if (!tr) continue; const e = tr.e;
    if (e.result === "OPEN") { tr.exitFill = e.exitRef!; tr.gross = tr.qty * (e.exitRef! - e.t.entry); tr.net = tr.gross - tr.fee - tr.slip - tr.fund; tr.balAfter = bal; continue; } // still open at data end: not realised
    const level = e.result === "SL" ? e.t.stop : e.t.target, exitFill = e.exitRef! * (1 - SLIP), fee = tr.qty * exitFill * FEE;
    tr.exitFill = exitFill; tr.gross = tr.qty * (level - e.t.entry); tr.slip += tr.qty * (level - exitFill); tr.fee += fee;
    move(tr.qty * (exitFill - tr.fill) - fee); tr.net = tr.gross - tr.fee - tr.slip - tr.fund; tr.balAfter = bal; open.delete(e);
  } else for (const tr of open.values()) if (tr.sym === ev.sym) { const c = ev.rate! * ev.mark! * tr.qty; tr.fund += c; move(-c); }
}
trades.sort((a, b) => a.e.t.at - b.e.t.at || COINS.indexOf(a.sym as never) - COINS.indexOf(b.sym as never)).forEach((t, k) => (t.serial = k + 1));
const res = (t: Tr) => (t.e.result === "TP" ? "WIN" : t.e.result === "SL" ? "LOSS" : "OPEN");
const stat = (ts: Tr[]) => { const w = ts.filter((t) => res(t) === "WIN"), l = ts.filter((t) => res(t) === "LOSS"), closed = [...w, ...l];
  return { trades: ts.length, wins: w.length, losses: l.length, open: ts.length - closed.length, win_rate: closed.length ? w.length / closed.length : 0, gross_profit: sum(w, (t) => t.gross), gross_loss: sum(l, (t) => t.gross),
    fees: sum(closed, (t) => t.fee), slippage: sum(closed, (t) => t.slip), funding: sum(closed, (t) => t.fund), net: sum(closed, (t) => t.net), wins_that_lost_money: w.filter((t) => t.net <= 0).length }; };
const sigStat = (ts: Trade[]) => { const tp = ts.filter((t) => t.result === "TP").length, sl = ts.filter((t) => t.result === "SL").length; return { signals: ts.length, wins: tp, losses: sl, open: ts.length - tp - sl, win_rate: tp + sl ? tp / (tp + sl) : 0, net_r: tp * P.rr - sl,
  net_r_after_costs: sum(ts.filter((t) => t.result !== "OPEN"), (t) => (t.result === "TP" ? P.rr : -1) - 2 * (FEE + SLIP) * t.entry / (t.entry - t.stop)) }; }; // costs: taker fee + slippage on both sides, in units of the stop distance
const allSignals = COINS.flatMap((s) => data[s]!.signals).sort((a, b) => a.at - b.at), allExecs = COINS.flatMap((s) => data[s]!.execs);
const skipOf = (f: (e: Exec) => boolean) => skipped.filter((s) => f(s.e)).length;
const summary = { window: { signals_from: iso(FROM), signals_to: iso(SIGNAL_END - M5), open_trades_followed_to: iso(END - M1), chart_history_from: iso(CHART_FROM) }, settings: { start: START, risk: RISK, slots: SLOTS, leverage: "1x", taker_fee: FEE, slippage: SLIP },
  data: dataCheck, signals: { total: sigStat(allSignals), months: MONTHS.map(([m, n]) => ({ month: n, ...sigStat(allSignals.filter((t) => ym(t.at - M5) === m)) })), coins: COINS.map((s) => ({ symbol: s, ...sigStat(data[s]!.signals) })) },
  execution_check: { same_candle_both_levels: allExecs.filter((e) => e.both).length, differs_from_indicator_rule: allExecs.filter((e) => e.ok && e.result !== e.t.result).length, gapped_exits: allExecs.filter((e) => e.gap).length },
  account: { start: START, end: bal, net: bal - START, return_pct: (bal - START) / START, max_drawdown: maxDD, lowest_balance: low, max_open_at_once: maxOpen, skipped: skipped.length, capped_by_1x: trades.filter((t) => t.capped).length,
    avg_planned_risk_pct: trades.length ? sum(trades, (t) => t.plannedRisk / t.balBefore) / trades.length : 0, ...stat(trades),
    months: MONTHS.map(([m, n]) => ({ month: n, signals: allSignals.filter((t) => ym(t.at - M5) === m).length, skipped: skipOf((e) => ym(e.t.at - M5) === m), ...stat(trades.filter((t) => ym(t.e.t.at - M5) === m)) })),
    coins: COINS.map((s) => ({ symbol: s, signals: data[s]!.signals.length, skipped: skipOf((e) => e.t.symbol === s), ...stat(trades.filter((t) => t.sym === s)) })) },
  filter_comparison: compare, verify, repaint, intrabar };
await Bun.write(`${REP}/plan50-summary.json`, JSON.stringify(summary, null, 2));
const q = (s: unknown) => `"${String(s).replace(/"/g, '""')}"`;
await Bun.write(`${REP}/plan50-trades.csv`, ["serial,entry_time_utc,coin,direction,indicator_entry,stop_loss,take_profit,actual_fill_price,exit_time_utc,exit_price,result,qty,order_value_usd,leverage,planned_loss_usd,balance_before,gross_pnl_usd,fees_usd,slippage_usd,funding_usd,net_pnl_usd,balance_after,note",
  ...trades.map((t) => [t.serial, iso(t.e.t.at), t.sym, "BUY", t.e.t.entry, t.e.t.stop, t.e.t.target, t.fill, t.e.exitT !== null ? iso(t.e.exitT) : "open at data end", t.exitFill, res(t), t.qty, t.notional.toFixed(4), "1x", t.plannedRisk.toFixed(5), t.balBefore.toFixed(5), t.gross.toFixed(5), t.fee.toFixed(5), t.slip.toFixed(5), t.fund.toFixed(5), t.net.toFixed(5), t.balAfter.toFixed(5), q([t.capped ? "size cut to 1x" : "", t.e.both ? "SL and TP inside one minute: counted as SL" : "", t.e.gap ? "price jumped past the level" : ""].filter(Boolean).join("; "))].join(","))].join("\n") + "\n");
const tradeOf = new Map(trades.map((t) => [t.e, t])), skipWhy = new Map(skipped.map((s) => [s.e, s.reason]));
await Bun.write(`${REP}/plan50-signals.csv`, ["signal_candle_close_utc,coin,direction,entry,stop_loss,take_profit,stop_distance_pct,indicator_result,indicator_exit_candle_close_utc,executed,serial,skip_reason",
  ...allExecs.sort((a, b) => a.t.at - b.t.at).map((e) => [iso(e.t.at), e.t.symbol, "BUY", e.t.entry, e.t.stop, e.t.target, ((e.t.entry - e.t.stop) / e.t.entry * 100).toFixed(4), e.t.result === "TP" ? "WIN" : e.t.result === "SL" ? "LOSS" : "OPEN", e.t.exitAt ? iso(e.t.exitAt) : "", tradeOf.has(e) ? "yes" : "no", tradeOf.get(e)?.serial ?? "", q(skipWhy.get(e) ?? "")].join(","))].join("\n") + "\n");
await Bun.write(`${REP}/plan50-skipped-signals.csv`, ["signal_candle_close_utc,coin,direction,entry,stop_loss,take_profit,indicator_result,reason", ...skipped.sort((a, b) => a.e.t.at - b.e.t.at).map((s) => [iso(s.e.t.at), s.e.t.symbol, "BUY", s.e.t.entry, s.e.t.stop, s.e.t.target, s.e.t.result === "TP" ? "WIN" : s.e.t.result === "SL" ? "LOSS" : "OPEN", q(s.reason)].join(","))].join("\n") + "\n");
await Bun.write(`${ROOT}/state.json`, JSON.stringify({ trades: trades.map((t) => ({ ...t, e: undefined, at: t.e.t.at, entry: t.e.t.entry, stop: t.e.t.stop, target: t.e.t.target, exitT: t.e.exitT, result: res(t), both: t.e.both, gap: t.e.gap })), skipped: skipped.map((s) => ({ at: s.e.t.at, sym: s.e.t.symbol, entry: s.e.t.entry, stop: s.e.t.stop, target: s.e.t.target, ind: s.e.t.result, reason: s.reason })) }));
console.log(JSON.stringify(summary, null, 1));
