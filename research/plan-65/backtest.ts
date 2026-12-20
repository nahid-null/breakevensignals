// Plan-65 report builder. Usage: bun backtest.ts <dataDir>. Reads the candles saved by fetch.py; writes results/.
// Run A = without the BTC filter, run B = with it. Same candles, same rules, same code.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { run, makeBtc, P, type C, type Trade, type Row, type Bias } from "./engine";
const DIR = process.argv[2] ?? "/tmp/plan65/data", OUT = `${import.meta.dir}/results`;
mkdirSync(OUT, { recursive: true });
const audit = JSON.parse(readFileSync(`${DIR}/data-audit.json`, "utf8"));
const load = (p: string, tf: string): C[] => readFileSync(`${DIR}/${p}-${tf}.csv`, "utf8").trim().split("\n").map((l) => { const [t, o, h, lo, c, v] = l.split(",").map(Number); return { t, o, h, l: lo, c, v }; });
const ts = (t: number) => new Date(t).toISOString().slice(0, 16).replace("T", " ");
const px = (x: number) => Number(x.toPrecision(6)).toString();
const f2 = (x: number) => (Number.isFinite(x) ? x.toFixed(2) : "n/a");
const sg = (x: number) => (Number.isFinite(x) ? (x >= 0 ? "+" : "") + x.toFixed(2) + "R" : "n/a");
const pc = (a: number, b: number) => (b ? ((a / b) * 100).toFixed(1) + "%" : "n/a");

const btcOk = audit.pairs.BTCUSDT?.status === "OK", btc = btcOk ? makeBtc(load("BTCUSDT", "15m"), load("BTCUSDT", "4h")) : null;
const pairs: string[] = Object.keys(audit.pairs).filter((p) => p !== "BTCUSDT");
type Run = { trades: Trade[]; rows: Row[] };
const A: Run = { trades: [], rows: [] }, B: Run = { trades: [], rows: [] };
for (const p of pairs) if (audit.pairs[p].status === "OK") {
  const m = load(p, "15m"), h = load(p, "4h"), d = load(p, "1d");
  const a = run(p, m, h, d, audit.evalStart, btc, false), b = run(p, m, h, d, audit.evalStart, btc, btcOk);
  A.trades.push(...a.trades); A.rows.push(...a.rows); B.trades.push(...b.trades); B.rows.push(...b.rows);
}
function stats(r: Run, pair?: string) {
  const tr = r.trades.filter((t) => !pair || t.pair === pair), rows = r.rows.filter((x) => !pair || x.pair === pair);
  const cl = tr.filter((t) => t.status !== "OPEN").sort((a, b) => a.exitTime - b.exitTime), w = cl.filter((t) => t.netR > 0), l = cl.filter((t) => t.netR <= 0);
  const sum = (xs: Trade[]) => xs.reduce((a, t) => a + t.netR, 0);
  let eq = 1, peak = 1, dd = 0;
  for (const t of cl) { eq *= 1 + 0.01 * t.netR; peak = Math.max(peak, eq); dd = Math.max(dd, (peak - eq) / peak); }
  const side = (d: string) => { const x = cl.filter((t) => t.dir === d); return `${x.length}, ${pc(x.filter((t) => t.netR > 0).length, x.length)}`; };
  const fc = rows.filter((x) => x.outcome === "FALSE CISD"), bl = rows.filter((x) => x.outcome.startsWith("BLOCKED")), cnt = (s: string) => rows.filter((x) => x.outcome.includes(s)).length;
  const signals = rows.filter((x) => !["FALSE CISD", "SKIPPED no volume expansion", "SKIPPED choppy range"].includes(x.outcome) && !x.outcome.startsWith("BLOCKED")).length;
  return { shifts: rows.length, signals, trades: cl.length, open: tr.length - cl.length, wins: w.length, losses: l.length, tp: cl.filter((t) => t.status === "TP").length, pbe: cl.filter((t) => t.status === "PARTIAL_BE").length, sl: cl.filter((t) => t.status === "SL").length,
    wr: pc(w.length, cl.length), pf: l.length && sum(l) < 0 ? sum(w) / -sum(l) : NaN, exp: cl.length ? sum(cl) / cl.length : NaN, total: sum(cl), dd: dd * 100,
    rr: w.length && l.length ? sum(w) / w.length / (-sum(l) / l.length) : NaN, long: side("LONG"), short: side("SHORT"),
    fc: fc.length, noTap: fc.filter((x) => !x.tap).length, noSweep: fc.filter((x) => !x.sweep).length, noFvg: fc.filter((x) => !x.fvg).length, noVol: cnt("no volume"), chop: cnt("choppy"), noFill: cnt("no pullback") + cnt("back through"), busy: cnt("already"),
    blocked: bl.length, bBias: cnt("BTC bias"), bSpike: cnt("spike"), bCorr: cnt("correlation") };
}
type S = ReturnType<typeof stats>;
const pairTable = (a: S, b: S) => [
  "| Metric | A: without BTC filter | B: with BTC filter |", "|---|---|---|",
  ...([
    ["1. Signals / trades filled", (s: S) => `${s.signals} / ${s.trades}${s.open ? ` (+${s.open} open, not counted)` : ""}`],
    ["2. Wins / Losses / Win rate", (s: S) => `${s.wins} / ${s.losses} / ${s.wr}`],
    ["   Full target / partial + breakeven / Stop Loss", (s: S) => `${s.tp} / ${s.pbe} / ${s.sl}`],
    ["3. Profit factor (after costs)", (s: S) => f2(s.pf)],
    ["4. Expectancy (after costs); total", (s: S) => `${sg(s.exp)}; ${sg(s.total)}`],
    ["5. Max drawdown (1% risk per trade)", (s: S) => s.dd.toFixed(2) + "%"],
    ["6. Average R:R planned; realised", (s: S) => `1:2 final (1:1.75 with the partial); ${Number.isFinite(s.rr) ? "1:" + s.rr.toFixed(2) : "n/a"}`],
    ["7. Long (trades, win rate)", (s: S) => s.long], ["7. Short (trades, win rate)", (s: S) => s.short],
    ["8. False CISD (no HTF tap / no sweep / no FVG)", (s: S) => `${s.fc} of ${s.shifts} shifts (${s.noTap} / ${s.noSweep} / ${s.noFvg})`],
    ["   Also skipped: no volume expansion / choppy / no pullback / pair busy", (s: S) => `${s.noVol} / ${s.chop} / ${s.noFill} / ${s.busy}`],
    ["9. Signals blocked by BTC filter (bias / spike / correlation)", (s: S) => (s === a ? "–" : `${s.blocked} (${s.bBias} / ${s.bSpike} / ${s.bCorr})`)],
  ] as [string, (s: S) => string][]).map(([n, f]) => `| ${n} | ${f(a)} | ${f(b)} |`),
].join("\n");
const worst = (tr: Trade[]) => { const l = tr.filter((t) => t.status === "SL").sort((x, y) => x.netR - y.netR || x.fillTime - y.fillTime).slice(0, 5); return l.length ? ["| Pair | Entry time (UTC) | Side | Entry | SL | Exit | Exit time (UTC) | Result | Reason |", "|---|---|---|---|---|---|---|---|---|", ...l.map((t) => `| ${t.pair} | ${ts(t.fillTime)} | ${t.dir} | ${px(t.entry)} | ${px(t.sl)} | ${px(t.exitPrice)} | ${ts(t.exitTime)} | ${sg(t.netR)} | ${t.reason} |`)].join("\n") : "No losing trades."; };
const biasTable = (r: Run) => (["BULLISH", "BEARISH", "NEUTRAL"] as Bias[]).map((b) => { const x = r.trades.filter((t) => t.status !== "OPEN" && t.bias === b), w = x.filter((t) => t.netR > 0).length; return `${x.length} trades, ${pc(w, x.length)}, ${sg(x.reduce((s, t) => s + t.netR, 0))}`; });

const cA = stats(A), cB = stats(B), md: string[] = ["# Plan-65 — CISD (Smart Risk method) 15m with BTC market-bias filter — signal report", "",
  `Data: ${audit.source}, ${ts(audit.evalStart)} to ${ts(audit.dataEnd)} UTC (180 days; 60 more days before it used only as warm-up).${btcOk ? "" : " BTCUSDT DATA NOT AVAILABLE: run without the BTC filter."}`, "",
  "## Per pair (one line each)", "",
  "| Pair | Trades A | Win rate A | PF A | Total A | Trades B | Win rate B | PF B | Total B | Max DD B | Blocked by BTC |", "|---|---|---|---|---|---|---|---|---|---|---|",
  ...pairs.map((p) => { if (audit.pairs[p].status !== "OK") return `| ${p} | DATA NOT AVAILABLE | | | | | | | | | |`; const a = stats(A, p), b = stats(B, p); return `| ${p} | ${a.trades} | ${a.wr} | ${f2(a.pf)} | ${sg(a.total)} | ${b.trades} | ${b.wr} | ${f2(b.pf)} | ${sg(b.total)} | ${b.dd.toFixed(2)}% | ${b.blocked} |`; }),
  `| COMBINED | ${cA.trades} | ${cA.wr} | ${f2(cA.pf)} | ${sg(cA.total)} | ${cB.trades} | ${cB.wr} | ${f2(cB.pf)} | ${sg(cB.total)} | ${cB.dd.toFixed(2)}% | ${cB.blocked} |`, ""];
for (const p of pairs) {
  md.push(`## ${p}`, "");
  if (audit.pairs[p].status !== "OK") { md.push("DATA NOT AVAILABLE (the exchange does not list this pair). Skipped.", ""); continue; }
  md.push(pairTable(stats(A, p), stats(B, p)), "", "10. Worst 5 losing trades (run B)", "", worst(B.trades.filter((t) => t.pair === p)), "");
}
md.push("## COMBINED", "", pairTable(cA, cB), "", "10. Worst 5 losing trades (run B)", "", worst(B.trades), "",
  "## A vs B", "", "| | Total trades | Win rate | Profit factor | Expectancy (R) | Max drawdown |", "|---|---|---|---|---|---|",
  `| A: without BTC filter | ${cA.trades} | ${cA.wr} | ${f2(cA.pf)} | ${sg(cA.exp)} | ${cA.dd.toFixed(2)}% |`, `| B: with BTC filter | ${cB.trades} | ${cB.wr} | ${f2(cB.pf)} | ${sg(cB.exp)} | ${cB.dd.toFixed(2)}% |`, "",
  "## BTC bias breakdown (trades, win rate, total after costs)", "", "| BTC bias at signal | A: without filter | B: with filter |", "|---|---|---|",
  ...(() => { const a = biasTable(A), b = biasTable(B); return ["BULLISH", "BEARISH", "NEUTRAL"].map((n, i) => `| ${n} | ${a[i]} | ${b[i]} |`); })(), "");
const open = B.trades.filter((t) => t.status === "OPEN");
if (open.length) md.push("Still open at data end (not counted, run B): " + open.map((t) => `${t.pair} ${t.dir} entry ${px(t.entry)} at ${ts(t.fillTime)}`).join("; "), "");
md.push("## Fixed parameter values used", "",
  `- ATR14 (15m); swings = 3-candle pivots; equal highs/lows within ${P.eqTol} x ATR, searched in the 24 hours before the leg; sweep = a leg candle wicks beyond the level and closes back inside (shift candle also closes inside).`,
  `- HTF zone: 4H swing high/low (wick to body) or the 4H candle before a strong 4H candle (body > ${P.h4BodyMult} x 20-candle average); live until a 4H close through it (max 30 days); tapped = touched in the last 12 x 4H candles. Fallback: previous day's / week's high or low touched.`,
  `- Leg = at least ${P.minLeg} same-colour candles; origin = last opposite-colour candle before it; shift candle = body >= ${P.bodyMult} x 20-candle average, first close beyond the origin body, at most ${P.maxMove} candles after the leg, inside the London / New York overlap (12:00-16:00 UTC summer, 13:00-17:00 UTC winter).`,
  `- Required: volume >= ${P.volMult} x 20-candle average and an FVG in the shift move; choppy = ATR < ${P.chopMult} x its 50-candle average.`,
  `- Entry: limit at 50% of the origin body or 50% of the FVG (whichever the pullback reaches first), valid ${P.orderLife} candles, touch fills.`,
  `- Stop Loss: sweep extreme + ${P.slAtr} x ATR. Exit: 50% at 1:1.5, stop to breakeven, rest at exactly 1:2. Win = positive result after costs.`,
  "- Costs: maker 0.02% on entry and targets; taker 0.05% + 0.03% slippage on Stop Loss and breakeven stops. SL in the entry candle or with a target in one candle = loss; breakeven and final target in one candle = breakeven.",
  `- BTC filter (at the shift candle close): 4H close vs EMA${P.emaLen} + last two 3-candle 4H swings; spike = a BTC 15m candle range > ${P.spikeMult} x ATR in the last ${P.spikeCandles} candles; correlation = 15m returns over 30 days, minimum ${P.corrMin}.`,
  "- 1% risk per trade, compounded, for drawdown; max 1 trade or order per pair.", "");
writeFileSync(`${OUT}/plan65-report.md`, md.join("\n"));
const tcsv = (r: Run) => ["pair,side,shift_time_utc,htf_tap,btc_bias,btc_corr_30d,entry,sl,tp_1_5,tp_2,risk_pct,entry_time_utc,exit_time_utc,status,exit_price,gross_r,net_r,reason", ...r.trades.map((t) => [t.pair, t.dir, ts(t.shiftTime), t.tap, t.bias, f2(t.corr), px(t.entry), px(t.sl), px(t.tp1), px(t.tp2), t.riskPct.toFixed(3), ts(t.fillTime), ts(t.exitTime), t.status, px(t.exitPrice), t.grossR, t.netR.toFixed(4), t.reason].join(","))].join("\n") + "\n";
writeFileSync(`${OUT}/plan65-trades-A-no-filter.csv`, tcsv(A)); writeFileSync(`${OUT}/plan65-trades-B-btc-filter.csv`, tcsv(B));
writeFileSync(`${OUT}/plan65-cisd-shifts.csv`, ["pair,time_utc,side,cisd_level,htf_tap,sweep,fvg,volume_expansion,choppy,btc_bias,btc_spike,btc_corr_30d,outcome_A,outcome_B", ...B.rows.map((r, i) => [r.pair, ts(r.time), r.dir, px(r.level), r.tap || "none", r.sweep, r.fvg, r.volExp, r.chop, r.bias, r.spike, f2(r.corr), A.rows[i].outcome, r.outcome].join(","))].join("\n") + "\n");
writeFileSync(`${import.meta.dir}/data-audit.json`, JSON.stringify(audit, null, 1));
console.log(md.join("\n"));
