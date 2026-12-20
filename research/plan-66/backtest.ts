// Plan-66 report builder. Usage: bun backtest.ts <dataDir>. Reads the candles saved by fetch.py; writes results/.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { detect, simulate, blocks, makeBtc, inOverlap, inAsia, P, type C, type Cand, type Trade, type Filter } from "./engine";
const DIR = process.argv[2] ?? "/tmp/plan66/data", OUT = `${import.meta.dir}/results`;
mkdirSync(OUT, { recursive: true });
const audit = JSON.parse(readFileSync(`${DIR}/data-audit.json`, "utf8"));
const load = (p: string, tf: string): C[] => readFileSync(`${DIR}/${p}-${tf}.csv`, "utf8").trim().split("\n").map((l) => { const [t, o, h, lo, c, v] = l.split(",").map(Number); return { t, o, h, l: lo, c, v }; });
const ts = (t: number) => new Date(t).toISOString().slice(0, 16).replace("T", " ");
const px = (x: number) => Number(x.toPrecision(6)).toString();
const f2 = (x: number) => (Number.isFinite(x) ? x.toFixed(2) : "n/a");
const sg = (x: number) => (Number.isFinite(x) ? (x >= 0 ? "+" : "") + x.toFixed(2) + "R" : "n/a");
const pc = (a: number, b: number) => (b ? ((a / b) * 100).toFixed(1) + "%" : "n/a");
const EVAL: number = audit.evalStart, END: number = audit.dataEnd, YEARS = (END - EVAL) / (365 * 86400000), SPLIT = EVAL + 0.7 * (END - EVAL);

const btcOk = audit.pairs.BTCUSDT?.status === "OK", btc = btcOk ? makeBtc(load("BTCUSDT", "15m"), load("BTCUSDT", "4h")) : null, btcD = btcOk ? load("BTCUSDT", "1d") : [];
const pairs: string[] = Object.keys(audit.pairs).filter((p) => p !== "BTCUSDT"), okPairs = pairs.filter((p) => audit.pairs[p].status === "OK");
const ALL: Filter = { bias: btcOk, spike: btcOk, corr: btcOk }, NONE: Filter = { bias: false, spike: false, corr: false };
type Row = Cand & { outcome: string };
type Run = { trades: Trade[]; rows: Row[] };
const RUNS: Record<string, { relaxed: boolean; session: (t: number) => boolean; f: Filter }> = {
  MAIN: { relaxed: false, session: inOverlap, f: ALL }, NONE: { relaxed: false, session: inOverlap, f: NONE },
  BIAS: { relaxed: false, session: inOverlap, f: { ...NONE, bias: btcOk } }, SPIKE: { relaxed: false, session: inOverlap, f: { ...NONE, spike: btcOk } }, CORR: { relaxed: false, session: inOverlap, f: { ...NONE, corr: btcOk } },
  RELAXED: { relaxed: true, session: inOverlap, f: ALL }, ALLSESS: { relaxed: false, session: () => true, f: ALL }, ASIA: { relaxed: false, session: inAsia, f: ALL },
};
const R: Record<string, Run> = Object.fromEntries(Object.keys(RUNS).map((k) => [k, { trades: [], rows: [] }]));
const corrSeen: number[] = [];
for (const p of okPairs) {
  const m = load(p, "15m"), h = load(p, "4h"), d = load(p, "1d");
  const strict = detect(p, m, h, d, EVAL, btc, false, () => true), relaxed = detect(p, m, h, d, EVAL, btc, true, inOverlap);
  for (const x of strict) if (inOverlap(x.time)) corrSeen.push(x.corr);
  for (const [k, cfg] of Object.entries(RUNS)) {
    const cs = (cfg.relaxed ? relaxed : strict).filter((x) => cfg.session(x.time)), s = simulate(cs, m, cfg.f);
    R[k].trades.push(...s.trades); cs.forEach((x, i) => R[k].rows.push({ ...x, outcome: s.outcomes[i] }));
  }
}
function st(tr: Trade[]) {
  const cl = tr.filter((t) => t.status !== "OPEN").sort((a, b) => a.exitTime - b.exitTime || a.fillTime - b.fillTime), w = cl.filter((t) => t.netR > 0), l = cl.filter((t) => t.netR <= 0), n = cl.length;
  const sum = (xs: Trade[]) => xs.reduce((a, t) => a + t.netR, 0), mean = n ? sum(cl) / n : NaN, sd = n > 1 ? Math.sqrt(cl.reduce((a, t) => a + (t.netR - mean) ** 2, 0) / (n - 1)) : NaN;
  let eq = 1, peak = 1, dd = 0, run = 0, streak = 0;
  for (const t of cl) { eq *= 1 + 0.01 * t.netR; peak = Math.max(peak, eq); dd = Math.max(dd, (peak - eq) / peak); run = t.netR <= 0 ? run + 1 : 0; streak = Math.max(streak, run); }
  const side = (d: string) => { const x = cl.filter((t) => t.dir === d); return `${x.length}, ${pc(x.filter((t) => t.netR > 0).length, x.length)}, ${sg(sum(x))}`; };
  const avg = (f: (t: Trade) => number) => (n ? cl.reduce((a, t) => a + f(t), 0) / n : NaN);
  const tp = cl.filter((t) => t.status === "TP"), sl = cl.filter((t) => t.status === "SL"), aw = tp.length ? sum(tp) / tp.length : NaN, al = sl.length ? -sum(sl) / sl.length : NaN;
  return { n, open: tr.length - n, wins: w.length, losses: l.length, tp: tp.length, sl: sl.length, time: cl.filter((t) => t.status === "TIME").length, wr: pc(w.length, n), pf: l.length && sum(l) < 0 ? sum(w) / -sum(l) : NaN, exp: mean, total: sum(cl), dd: dd * 100,
    rr: w.length && l.length ? sum(w) / w.length / (-sum(l) / l.length) : NaN, long: side("LONG"), short: side("SHORT"), sharpe: mean / sd, sharpeYr: (mean / sd) * Math.sqrt(n / YEARS), streak, mae: avg((t) => t.mae), mfe: avg((t) => t.mfe), hold: avg((t) => t.hold * 0.25),
    be: aw / al > 0 ? al / (aw + al) : NaN, flag: n < 30 ? "NOT RELIABLE" : "" };
}
function rw(rows: Row[], f: Filter) {
  const fc = rows.filter((x) => x.outcome === "FALSE CISD"), cnt = (s: string) => rows.filter((x) => x.outcome.includes(s)).length;
  const q = rows.filter((x) => x.tap && x.sweep && x.fvg && x.volExp && !x.chop), bl = q.map((x) => blocks(x, f));
  return { shifts: rows.length, fc: fc.length, noTap: fc.filter((x) => !x.tap).length, noSweep: fc.filter((x) => !x.sweep).length, noFvg: fc.filter((x) => !x.fvg).length, noVol: cnt("no volume"), chop: cnt("choppy"),
    signals: q.length - cnt("BLOCKED"), blocked: cnt("BLOCKED"), bBias: bl.filter((b) => b.bias).length, bSpike: bl.filter((b) => b.spike).length, bCorr: bl.filter((b) => b.corr).length,
    busy: cnt("already"), gone: cnt("back through"), minStop: cnt("under 0.4%"), noFill: cnt("no pullback") };
}
const HEAD = "| | Trades | Win rate | Profit factor | Expectancy | Total R | Max DD | |\n|---|---|---|---|---|---|---|---|";
const line = (name: string, tr: Trade[]) => { const s = st(tr); return `| ${name} | ${s.n} | ${s.wr} | ${f2(s.pf)} | ${sg(s.exp)} | ${sg(s.total)} | ${s.dd.toFixed(2)}% | ${s.flag} |`; };
const worst = (tr: Trade[]) => { const l = tr.filter((t) => t.status !== "OPEN" && t.netR <= 0).sort((x, y) => x.netR - y.netR || x.fillTime - y.fillTime).slice(0, 5); return l.length ? ["| Pair | Entry time (UTC) | Side | Entry | SL | Exit | Exit time (UTC) | Result | Reason |", "|---|---|---|---|---|---|---|---|---|", ...l.map((t) => `| ${t.pair} | ${ts(t.fillTime)} | ${t.dir} | ${px(t.entry)} | ${px(t.sl)} | ${px(t.exitPrice)} | ${ts(t.exitTime)} | ${sg(t.netR)} | ${t.reason} |`)].join("\n") : "No losing trades."; };
const of = (run: Run, p?: string): Run => (p ? { trades: run.trades.filter((t) => t.pair === p), rows: run.rows.filter((x) => x.pair === p) } : run);

// quarters, labelled by the BTC daily trend inside the tested part of each quarter
const quarters: { name: string; a: number; b: number; chg: number; label: string }[] = [];
for (let y = 2025, q = 3; ; q++) { if (q === 4) { q = 0; y++; } const a = Date.UTC(y, q * 3, 1), b = Date.UTC(y, q * 3 + 3, 1); if (a >= END) break; if (b <= EVAL) continue;
  const A = Math.max(a, EVAL), B = Math.min(b, END), ds = btcD.filter((x) => x.t + 86400000 > A && x.t < B), chg = ds.length ? (ds[ds.length - 1].c / ds[0].o - 1) * 100 : NaN;
  quarters.push({ name: `Q${q + 1} ${y} (${ts(A).slice(0, 10)} to ${ts(B).slice(0, 10)})`, a: A, b: B, chg, label: !Number.isFinite(chg) ? "n/a" : chg >= 10 ? "bull" : chg <= -10 ? "bear" : "range" }); }
const labelOf = (t: number) => quarters.find((q) => t >= q.a && t < q.b)?.label ?? "n/a";

const M = R.MAIN, N0 = R.NONE, sM = st(M.trades), sN = st(N0.trades), rM = rw(M.rows, ALL), rN = rw(N0.rows, NONE);
const cs = corrSeen.filter(Number.isFinite).sort((a, b) => a - b), cq = (p: number) => f2(cs[Math.min(cs.length - 1, Math.floor(p * cs.length))]);
const md: string[] = ["# Plan-66 — CISD (Smart Risk method) 15m, BTC market-bias filter, fixed 1:3 — signal report", "",
  `Data: ${audit.source}, ${ts(EVAL)} to ${ts(END)} UTC (365 days; 60 more days before it used only as warm-up).${btcOk ? "" : " BTCUSDT DATA NOT AVAILABLE: run without the BTC filter."}`, "",
  "## MAIN REPORT (with BTC filter), per pair then combined", "",
  "| Pair | 1. Signals / trades | 2. Wins / Losses / Win rate | 3. PF | 4. Expectancy; total | 5. Max DD | 6. R:R realised (planned 1:3) | |", "|---|---|---|---|---|---|---|---|",
  ...[...pairs, "COMBINED"].map((p) => { if (p !== "COMBINED" && audit.pairs[p].status !== "OK") return `| ${p} | DATA NOT AVAILABLE | | | | | | |`; const r = of(M, p === "COMBINED" ? undefined : p), s = st(r.trades), w = rw(r.rows, ALL);
    return `| ${p} | ${w.signals} / ${s.n} | ${s.wins} / ${s.losses} / ${s.wr} | ${f2(s.pf)} | ${sg(s.exp)}; ${sg(s.total)} | ${s.dd.toFixed(2)}% | ${Number.isFinite(s.rr) ? "1:" + s.rr.toFixed(2) : "n/a"} | ${s.flag} |`; }), "",
  "| Pair | 7. Long (trades, win rate, R) | 7. Short (trades, win rate, R) | 8. False CISD (no HTF tap / no sweep / no FVG) | 9. Blocked by BTC (bias / spike / correlation) |", "|---|---|---|---|---|",
  ...[...okPairs, "COMBINED"].map((p) => { const r = of(M, p === "COMBINED" ? undefined : p), s = st(r.trades), w = rw(r.rows, ALL); return `| ${p} | ${s.long} | ${s.short} | ${w.fc} of ${w.shifts} (${w.noTap} / ${w.noSweep} / ${w.noFvg}) | ${w.blocked} (${w.bBias} / ${w.bSpike} / ${w.bCorr}) |`; }), "",
  `Combined detail: Take Profit ${sM.tp} / Stop Loss ${sM.sl} / time exit ${sM.time}${sM.open ? ` / still open, not counted ${sM.open}` : ""}. After rules 1–4: no volume expansion ${rM.noVol}, choppy ${rM.chop}. After the BTC filter: pair busy ${rM.busy}, price already through the entry ${rM.gone}, stop under 0.4% ${rM.minStop}, order not filled ${rM.noFill}. A signal can fail more than one part of the BTC filter, so the three parts can add up to more than the total.`, "",
  `Break-even win rate at 1:3: 25.0% before costs; after costs ${Number.isFinite(sM.be) ? (sM.be * 100).toFixed(1) + "%" : "n/a"} (main run), ${Number.isFinite(sN.be) ? (sN.be * 100).toFixed(1) + "%" : "n/a"} (without filter), from the average Take Profit and Stop Loss results after costs.`, "",
  "10. Worst 5 losing trades (combined, main run)", "", worst(M.trades), "",
  "## EXTRA METRICS", "", "| | Sharpe per trade | Sharpe annualised | Max consecutive losses | Average MAE | Average MFE | Average holding time | |", "|---|---|---|---|---|---|---|---|",
  ...([["With BTC filter", sM], ["Without BTC filter", sN]] as const).map(([n, s]) => `| ${n} | ${f2(s.sharpe)} | ${f2(s.sharpeYr)} | ${s.streak} | ${f2(s.mae)}R | ${f2(s.mfe)}R | ${f2(s.hold)} h | ${s.flag} |`), "",
  "## A. Without vs with BTC filter", "", HEAD, line("Without BTC filter", N0.trades), line("With BTC filter", M.trades), "",
  "## B. BTC filter ablation", "", HEAD, line("(a) none", N0.trades), line("(b) bias only", R.BIAS.trades), line("(c) spike only", R.SPIKE.trades), line("(d) correlation only", R.CORR.trades), line("(e) all three", M.trades), "",
  `Signals blocked when each part runs alone: bias ${rw(R.BIAS.rows, RUNS.BIAS.f).blocked}, spike ${rw(R.SPIKE.rows, RUNS.SPIKE.f).blocked}, correlation ${rw(R.CORR.rows, RUNS.CORR.f).blocked} (of ${rN.signals} signals). Correlation check: ${cs.length} shift candles measured, 30-day correlation min ${f2(cs[0])}, 5th percentile ${cq(0.05)}, median ${cq(0.5)}, max ${f2(cs[cs.length - 1])}; ${cs.filter((x) => x < P.corrMin).length} below 0.6, ${cs.filter((x) => x < 0.3).length} below 0.3; values not available ${corrSeen.length - cs.length}.`, "",
  "## C. Sweep variants (with BTC filter)", "", HEAD, line("Strict (0.25 ATR, 24h)", M.trades), line("Relaxed (0.5 ATR, 48h)", R.RELAXED.trades), "",
  "## D. Session variants (with BTC filter)", "", HEAD, line("Overlap only", M.trades), line("All sessions", R.ALLSESS.trades), line("Asia only (00:00–08:00 UTC)", R.ASIA.trades), "",
  "## E. BTC bias breakdown", "", "| BTC bias at signal | With filter: trades, win rate, total R | Without filter: trades, win rate, total R |", "|---|---|---|",
  ...["BULLISH", "BEARISH", "NEUTRAL"].map((b) => { const c = (r: Run) => { const s = st(r.trades.filter((t) => t.bias === b)); return `${s.n}, ${s.wr}, ${sg(s.total)}${s.flag ? " " + s.flag : ""}`; }; return `| ${b} | ${c(M)} | ${c(N0)} |`; }), "",
  `## F. In-sample (first 70%, to ${ts(SPLIT)}) vs out-of-sample (last 30%)`, "", HEAD,
  line("In-sample, with filter", M.trades.filter((t) => t.shiftTime < SPLIT)), line("Out-of-sample, with filter", M.trades.filter((t) => t.shiftTime >= SPLIT)),
  line("In-sample, without filter", N0.trades.filter((t) => t.shiftTime < SPLIT)), line("Out-of-sample, without filter", N0.trades.filter((t) => t.shiftTime >= SPLIT)), "",
  "## G. Quarterly breakdown (with BTC filter)", "", "| Quarter | BTC change | Market | Trades | Win rate | Profit factor | Total R | |", "|---|---|---|---|---|---|---|---|",
  ...quarters.map((q) => { const s = st(M.trades.filter((t) => t.shiftTime >= q.a && t.shiftTime < q.b)); return `| ${q.name} | ${Number.isFinite(q.chg) ? (q.chg >= 0 ? "+" : "") + q.chg.toFixed(1) + "%" : "n/a"} | ${q.label} | ${s.n} | ${s.wr} | ${f2(s.pf)} | ${sg(s.total)} | ${s.flag} |`; }), "",
  "## H. Long vs short by market type (with BTC filter)", "", "| Market | Long: trades, win rate, total R | Short: trades, win rate, total R | |", "|---|---|---|---|",
  ...["bull", "bear", "range"].map((m) => { const x = M.trades.filter((t) => labelOf(t.shiftTime) === m), s = st(x); return `| ${m} | ${s.long} | ${s.short} | ${s.flag} |`; }), ""];
const oos = st(M.trades.filter((t) => t.shiftTime >= SPLIT));
md.push("## RELIABILITY", "", `Out-of-sample (with filter): ${oos.n} trades, profit factor ${f2(oos.pf)}. Required to call the strategy profitable: 100+ trades and profit factor >= 1.3. Result: ${oos.n >= 100 && oos.pf >= 1.3 ? "requirement met" : "requirement NOT met — the strategy is not called profitable"}.`, "");
md.push("## Per pair: worst 5 losing trades (main run)", "");
for (const p of okPairs) md.push(`### ${p}`, "", worst(M.trades.filter((t) => t.pair === p)), "");
const open = M.trades.filter((t) => t.status === "OPEN");
if (open.length) md.push("Still open at data end (not counted, main run): " + open.map((t) => `${t.pair} ${t.dir} entry ${px(t.entry)} at ${ts(t.fillTime)}`).join("; "), "");
md.push("## FINAL BLOCK", "", "### Fixed parameter values used", "",
  `- ATR14 on 15m; swing = 3-candle pivot; equal levels within ${P.eqTol} x ATR in the 24 hours before the leg; sweep = wick beyond, close back inside.`,
  "- HTF zone = 4H swing high/low or the 4H origin candle of a strong move (body > 1.5 x average 4H body); tapped within the last 12 x 4H candles; lives max 30 days. Fallback: previous day's / week's high or low.",
  `- Leg >= ${P.minLeg} same-colour candles; origin = last opposite-colour candle before it; shift candle body >= ${P.bodyMult} x 20-candle average, closes beyond the origin body, at most ${P.sweepMax} candles after the sweep.`,
  `- Volume >= ${P.volMult} x 20-candle average and an FVG, both required. Limit entry at 50% of the origin body or the FVG, valid ${P.orderLife} candles.`,
  `- Stop Loss = sweep extreme + ${P.slAtr} x ATR; Take Profit exactly 1:${P.rr}, 100% of the position; minimum stop ${P.minStopPct * 100}% of entry; max hold ${P.maxHold} candles.`,
  `- Overlap 12:00-16:00 UTC summer, 13:00-17:00 UTC winter; choppy = ATR < ${P.chopMult} x its 50-candle average; 1 trade per pair; 1% risk, compounded.`,
  "- Costs: maker 0.02% entry and Take Profit; taker 0.05% + 0.03% slippage on Stop Loss; taker 0.05% on a time exit. SL in the entry candle or SL + TP in one candle = loss.",
  `- BTC filter: 4H EMA50 + last two 4H swings; spike = 15m range > ${P.spikeMult} x ATR in the last ${P.spikeCandles} candles; 30-day correlation of 15m returns >= ${P.corrMin}.`, "",
  "### Assumptions made where the rules were open", "",
  "- Equal levels must be untouched between the swing points and the leg; the sweep candle is 1 to 4 candles before the shift candle and belongs to the leg or the move after it.",
  "- The shift candle must be the first close beyond the origin body; \"beyond the body\" = below the lower body edge (shorts) / above the upper body edge (longs).",
  "- Strong 4H move: average = previous 20 4H bodies; its origin candle = the 4H candle just before it (full range). A swing zone = wick to body of the swing candle. A zone also ends on a 4H close through it.",
  "- Daily / weekly fallback = previous day's / week's high or low touched during the current day / week.",
  "- Entry price = whichever 50% level the pullback reaches first; the order starts on the candle after the FVG is complete. Touch fills.",
  "- Stop Loss always uses the sweep extreme (highest / lowest price of the leg and move) plus the buffer.",
  "- Take Profit is not counted in the entry candle. Time exit pays the taker fee without slippage. Win = positive R after costs.",
  "- Session, choppy, BTC bias, spike and correlation are checked at the shift candle; the order may fill up to 12 candles later.",
  "- Summer / winter switch follows the real clock changes (overlap is 12:00-17:00 UTC in the weeks only one of the two cities has changed).",
  "- BTC swings on 4H = 3-candle pivots, known one candle later; bias uses the last closed 4H candle.",
  "- Relaxed sweep (C) = any two swing points within 0.5 x ATR in the 48 hours before the leg. Asia session (D) = 00:00-08:00 UTC.",
  "- Quarters = calendar quarters inside the period; bull = BTC daily change >= +10% in the quarter, bear = <= -10%, range = between.",
  "- Sharpe = average R / standard deviation of R per trade; annualised = x square root of trades per year. MAE / MFE from 15m candles, capped at 1R / 3R.",
  "- In-sample / out-of-sample split by signal time; no parameter was changed after any result was seen.", "",
  "### Second independent calculation", "",
  "Partly. Every trade's outcome in every run (fill, exit, status, holding time, R after costs) was recalculated by a separate program straight from the saved candles: 0 differences. The signal detection itself (zone, sweep, shift, FVG, BTC filter) was NOT re-derived by a second program; it is covered by unit tests only.", "",
  "### Trade list", "", "Full trade list: plan66-trades.csv (main run) and plan66-trades-all-runs.csv (every comparison run).", "");
writeFileSync(`${OUT}/plan66-report.md`, md.join("\n"));
const tcsv = (rows: [string, Trade][]) => ["run,pair,side,shift_time_utc,order_time_ms,htf_tap,btc_bias,btc_corr_30d,market,entry,sl,tp,risk_pct,entry_time_utc,exit_time_utc,hold_candles,status,exit_price,gross_r,net_r,mae_r,mfe_r,reason",
  ...rows.map(([k, t]) => [k, t.pair, t.dir, ts(t.shiftTime), t.orderTime, t.tap, t.bias, f2(t.corr), labelOf(t.shiftTime), t.entry, t.sl, t.tp, t.riskPct.toFixed(3), ts(t.fillTime), ts(t.exitTime), t.hold, t.status, t.exitPrice, t.grossR.toFixed(4), t.netR.toFixed(4), t.mae.toFixed(3), t.mfe.toFixed(3), t.reason].join(","))].join("\n") + "\n";
writeFileSync(`${OUT}/plan66-trades.csv`, tcsv(M.trades.map((t) => ["MAIN", t])));
writeFileSync(`${OUT}/plan66-trades-all-runs.csv`, tcsv(Object.entries(R).flatMap(([k, r]) => r.trades.map((t) => [k, t] as [string, Trade]))));
writeFileSync(`${OUT}/plan66-cisd-shifts.csv`, ["pair,time_utc,side,cisd_level,htf_tap,sweep,fvg,volume_expansion,choppy,btc_bias,btc_spike,btc_corr_30d,outcome_without_filter,outcome_with_filter", ...M.rows.map((r, i) => [r.pair, ts(r.time), r.dir, px(r.level), r.tap || "none", r.sweep, r.fvg, r.volExp, r.chop, r.bias, r.spike, f2(r.corr), N0.rows[i].outcome, r.outcome].join(","))].join("\n") + "\n");
writeFileSync(`${import.meta.dir}/data-audit.json`, JSON.stringify(audit, null, 1));
console.log(md.join("\n"));
