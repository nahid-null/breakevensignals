// Plan-56 — runs the CISD 1H / 1m rules over the validated Binance SPOT candles and writes the signals-only report.
// Usage: python3 fetch.py /tmp/plan56/data && bun backtest.ts /tmp/plan56/data
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { runMonth, RULES, type Candle, type MonthResult, type Signal } from "./engine";

const DATA = process.argv[2] ?? "/tmp/plan56/data", OUT = join(import.meta.dir, "results");
const COINS = ["NEARUSDT", "LINKUSDT", "ENAUSDT", "PENGUUSDT"], MONTHS = [6, 7, 11] as const;
const NAME: Record<number, string> = { 6: "June", 7: "July", 11: "November" };
const MIN_B = 0.15;
const load = (f: string): Candle[] => readFileSync(join(DATA, f), "utf8").trim().split("\n").map((l) => { const [t, o, h, lo, c] = l.split(",").map(Number); return { t, o, h, l: lo, c }; });
const mm = (m: number) => String(m).padStart(2, "0");
const ts = (t: number | null) => (t == null ? "" : new Date(t).toISOString().slice(0, 16).replace("T", " "));
const f2 = (x: number) => (x >= 0 ? "+" : "") + x.toFixed(2);

type Row = Signal & { coin: string; month: number };
type Cell = { coin: string; month: number; res: MonthResult };
function run(minRisk: number): Cell[] {
  const cells: Cell[] = [];
  for (const coin of COINS) for (const month of MONTHS) {
    const start = Date.UTC(2026, month - 1, 1), end = Date.UTC(2026, month, 1);
    const h1 = [...load(`${coin}-${mm(month)}-1h-warmup.csv`), ...load(`${coin}-${mm(month)}-1h.csv`)], m1 = load(`${coin}-${mm(month)}-1m.csv`);
    if (h1[48].t !== start || m1[0].t !== start || m1.length !== (end - start) / 60000) throw new Error(`Data mismatch ${coin} ${month}`);
    cells.push({ coin, month, res: runMonth(h1, m1, start, end, minRisk) });
  }
  return cells;
}
const rows = (cells: Cell[]): Row[] => cells.flatMap((c) => c.res.signals.map((s) => ({ ...s, coin: c.coin, month: c.month }))).sort((a, b) => a.entryTime - b.entryTime || a.coin.localeCompare(b.coin));

function stats(sig: Row[]) {
  const tp = sig.filter((s) => s.result === "TP").length, sl = sig.filter((s) => s.result === "SL").length, open = sig.length - tp - sl;
  let streak = 0, worst = 0;
  for (const s of sig) { if (s.result === "SL") worst = Math.max(worst, ++streak); else if (s.result === "TP") streak = 0; }
  const closed = sig.filter((s) => s.result !== "OPEN");
  const net = closed.reduce((a, s) => a + s.r, 0), fee = closed.reduce((a, s) => a + s.feeR, 0);
  return { total: sig.length, long: sig.filter((s) => s.dir === "LONG").length, short: sig.filter((s) => s.dir === "SHORT").length, tp, sl, open,
    win: tp + sl ? (100 * tp) / (tp + sl) : null, net, netFee: net - fee, avgRisk: sig.length ? sig.reduce((a, s) => a + s.riskPct, 0) / sig.length : null, streak: worst };
}
type St = ReturnType<typeof stats>;
const HEAD = ["Coin", "Month", "Total signals", "LONG", "SHORT", "TP hits", "SL hits", "OPEN", "Win rate", "Net R", "Net R after fees", "Average risk %", "Longest losing streak"];
const line = (coin: string, month: string, s: St) => [coin, month, s.total, s.long, s.short, s.tp, s.sl, s.open, s.win == null ? "–" : s.win.toFixed(1) + "%", f2(s.net), f2(s.netFee), s.avgRisk == null ? "–" : s.avgRisk.toFixed(3) + "%", s.streak];
function summary(sig: Row[]) {
  const out: (string | number)[][] = [];
  for (const coin of COINS) { for (const m of MONTHS) out.push(line(coin, NAME[m], stats(sig.filter((s) => s.coin === coin && s.month === m)))); out.push(line(coin, "All 3 months", stats(sig.filter((s) => s.coin === coin)))); }
  for (const m of MONTHS) out.push(line("ALL COINS", NAME[m], stats(sig.filter((s) => s.month === m))));
  out.push(line("ALL COINS", "All 3 months", stats(sig)));
  return out;
}
const SIG_HEAD = ["Coin", "Direction", "1H CISD candle time (UTC)", "Entry time (UTC)", "Entry price", "SL price", "TP price", "Risk %", "Result", "Exit time (UTC)", "R result", "R result after fees"];
const sigRow = (s: Row) => [s.coin, s.dir, ts(s.cisdTime), ts(s.entryTime), s.entry, s.sl, s.tp, s.riskPct.toFixed(4), s.result, ts(s.exitTime), s.result === "OPEN" ? "0" : f2(s.r), s.result === "OPEN" ? "0" : f2(s.r - s.feeR)];
const md = (head: string[], body: (string | number)[][]) => [`| ${head.join(" | ")} |`, `|${head.map(() => "---").join("|")}|`, ...body.map((r) => `| ${r.join(" | ")} |`)].join("\n");
const csv = (head: string[], body: (string | number)[][]) => [head, ...body].map((r) => r.map((x) => (/[",]/.test(String(x)) ? `"${String(x).replace(/"/g, '""')}"` : x)).join(",")).join("\n") + "\n";

function setups(cells: Cell[], withFilter: boolean) {
  const head = ["Coin", "Month", "Setups detected", "Became a signal", "Cancelled: no entry in 4 hours", "Cancelled: 1H close back beyond CISD level", "Cancelled: month ended while waiting", "Cancelled total", ...(withFilter ? ["Skipped: SL distance under 0.15%"] : []), "Ignored setups (coin busy)"];
  const one = (coin: string, month: string, cs: Cell[]) => { const sum = (f: (r: MonthResult) => number) => cs.reduce((a, c) => a + f(c.res), 0);
    return [coin, month, sum((r) => r.detected), sum((r) => r.signals.length), sum((r) => r.expired), sum((r) => r.failed), sum((r) => r.monthEnd), sum((r) => r.expired + r.failed + r.monthEnd), ...(withFilter ? [sum((r) => r.minSlSkipped.length)] : []), sum((r) => r.ignored)]; };
  const body: (string | number)[][] = [];
  for (const coin of COINS) for (const m of MONTHS) body.push(one(coin, NAME[m], cells.filter((c) => c.coin === coin && c.month === m)));
  body.push(one("ALL COINS", "All 3 months", cells));
  return { head, body };
}

const A = run(0), B = run(MIN_B), sa = rows(A), sb = rows(B);
const key = (s: Row) => `${s.coin}|${s.entryTime}|${s.dir}`, setA = new Set(sa.map(key)), setB = new Set(sb.map(key));
const fHead = ["Coin", "Month", "Run A signals", "Run A signals removed (SL distance under 0.15%)", "Run A signals kept in Run B", "Extra Run B signals (coin was free because Run A's trade was skipped)", "Run A signals lost for other reasons (coin busy with an extra Run B setup/trade)", "Run B signals"];
const fOne = (coin: string, month: string, pick: (s: Row) => boolean) => { const a = sa.filter(pick), b = sb.filter(pick);
  const removed = a.filter((s) => s.riskPct < MIN_B).length, kept = a.filter((s) => setB.has(key(s))).length;
  return [coin, month, a.length, removed, kept, b.filter((s) => !setA.has(key(s))).length, a.length - removed - kept, b.length]; };
const fBody: (string | number)[][] = [];
for (const coin of COINS) for (const m of MONTHS) fBody.push(fOne(coin, NAME[m], (s) => s.coin === coin && s.month === m));
fBody.push(fOne("ALL COINS", "All 3 months", () => true));

const tA = stats(sa), tB = stats(sb);
const oHead = ["", "Run A (no minimum SL)", "Run B (SL distance >= 0.15%)"];
const oBody = [
  ["Total signals", tA.total, tB.total], ["LONG / SHORT", `${tA.long} / ${tA.short}`, `${tB.long} / ${tB.short}`], ["Total TP hits", tA.tp, tB.tp], ["Total SL hits", tA.sl, tB.sl], ["OPEN at month end", tA.open, tB.open],
  ["Overall win rate TP/(TP+SL)", tA.win == null ? "–" : tA.win.toFixed(2) + "%", tB.win == null ? "–" : tB.win.toFixed(2) + "%"], ["Break-even win rate for 1:10", "9.09%", "9.09%"],
  ["Total net R without fees", f2(tA.net), f2(tB.net)], ["Total net R with fees (0.05% per side)", f2(tA.netFee), f2(tB.netFee)],
  ["Average risk % (SL distance)", tA.avgRisk!.toFixed(3) + "%", tB.avgRisk!.toFixed(3) + "%"], ["Longest losing streak (all coins, by entry time)", tA.streak, tB.streak],
];
const zero = (cs: Cell[]) => cs.reduce((a, c) => a + c.res.zeroRisk, 0);
const prevSl = (s: Row[]) => s.filter((x) => x.slFromPrev).length;
const assumptions = [
  "Data: real Binance SPOT candles from data.binance.vision monthly archives (1H and 1m) plus 48 hourly warm-up candles per coin and month from the Binance API. 524,160 one-minute candles, 8,736 hourly candles, 576 warm-up candles; no gaps, every candle passes the OHLC check. All times are UTC.",
  "Each month is run on its own. A CISD candle must open inside the month (its 8-candle window may reach into the warm-up), so the setup, entry and outcome all lie in that month's data. Setups whose CISD candle closed before the month started are not known and not counted.",
  "Weak pullback (1H): body <= 60% of the average body AND range <= 75% of the average range of the trend-direction candles in the window (Plan-56 definition). A candle with close = open is neither bullish nor bearish and is not tested as a pullback.",
  "\"Price clearly lower/higher at the end\" is coded as written in the pseudo-code: last window close < first window open (LONG), > (SHORT).",
  "1m watching starts with the first 1m candle after the CISD candle closes and covers 240 one-minute candles (4 hours). A 1H close back beyond the CISD level cancels the setup. Expiry or failure is handled before a new CISD candle closing at the same moment is checked, so that candle can start a new setup.",
  "Entry time = the moment the entry candle closes. Exit time = the open time of the 1m candle that touched the level. Outcome checks start with the 1m candle after the entry candle.",
  "\"Touch\" = Low <= SL (LONG) / High >= SL (SHORT), and High >= TP / Low <= TP. SL and TP in the same 1m candle = SL.",
  "\"No wick\" on the entry candle = its Low equals its Open (LONG) or its High equals its Open (SHORT); then the previous 1m candle's Low/High is the SL. An entry candle with Risk <= 0 is not a valid entry candle and the setup keeps waiting (Run A: " + zero(A) + " cases, Run B: " + zero(B) + ").",
  `SL taken from the previous candle: Run A ${prevSl(sa)} of ${sa.length} signals, Run B ${prevSl(sb)} of ${sb.length}.`,
  "Run B is a separate run, not a filtered copy of Run A: when the first strong candle has an SL distance under 0.15% the setup ends without a trade (one trade per setup) and the coin is free again, so Run B can contain signals that Run A ignored.",
  "Fees: fee_R = 0.10% x Entry / R, subtracted from every closed trade (TP = 10 - fee_R, SL = -1 - fee_R). OPEN trades stay at 0. No slippage.",
  "Longest losing streak counts SL results in a row by entry time; an OPEN trade neither adds to nor ends a streak.",
  "A setup detected in the last hour of a month, or still waiting when the month's data ends, is listed as \"month ended while waiting\". Trades still running at month end are OPEN.",
  "TP prices are Entry +/- 10 x R exactly; they are not rounded to the exchange price step.",
  "Results are historical signal counts only. No orders, no account, nothing tuned.",
];
const sA = setups(A, false), sB = setups(B, true);
const part = (name: string, sig: Row[], st: { head: string[]; body: (string | number)[][] }) => `## ${name}\n\n### Summary per coin per month\n\n${md(HEAD, summary(sig))}\n\n### Setups detected, cancelled and ignored\n\n${md(st.head, st.body)}\n`;
const report = `# Plan-56 — CISD 1H + 1m strategy, signals-only backtest\n\nBinance spot · NEARUSDT, LINKUSDT, ENAUSDT, PENGUUSDT · June, July, November 2026 (UTC) · Take Profit 1:10\n\n## Overall summary\n\n${md(oHead, oBody)}\n\n${part("Run A — no minimum SL filter (main result)", sa, sA)}\n${part("Run B — SL distance at least 0.15% of entry", sb, sB)}\n### Effect of the 0.15% minimum SL filter\n\n${md(fHead, fBody)}\n\n## Assumptions and data notes\n\n${assumptions.map((a) => `- ${a}`).join("\n")}\n\n## Full signal table — Run A (${sa.length} signals)\n\n${md(SIG_HEAD, sa.map(sigRow))}\n\n## Full signal table — Run B (${sb.length} signals)\n\n${md(SIG_HEAD, sb.map(sigRow))}\n`;

mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, "plan56-report.md"), report);
writeFileSync(join(OUT, "plan56-signals-run-A.csv"), csv(SIG_HEAD, sa.map(sigRow)));
writeFileSync(join(OUT, "plan56-signals-run-B.csv"), csv(SIG_HEAD, sb.map(sigRow)));
writeFileSync(join(OUT, "plan56-summary-run-A.csv"), csv(HEAD, summary(sa)));
writeFileSync(join(OUT, "plan56-summary-run-B.csv"), csv(HEAD, summary(sb)));
writeFileSync(join(OUT, "plan56-setups-run-A.csv"), csv(sA.head, sA.body));
writeFileSync(join(OUT, "plan56-setups-run-B.csv"), csv(sB.head, sB.body));
writeFileSync(join(OUT, "plan56-min-sl-filter.csv"), csv(fHead, fBody));
writeFileSync(join(OUT, "plan56-overall.csv"), csv(oHead, oBody));
writeFileSync(join(OUT, "summary.json"), JSON.stringify({ rules: RULES, minRiskPctRunB: MIN_B, runA: tA, runB: tB }, null, 2));
// sequence audit: every stored signal re-checked against the raw 1m candles
for (const s of [...sa, ...sb]) {
  const m1 = load(`${s.coin}-${mm(s.month)}-1m.csv`), start = Date.UTC(2026, s.month - 1, 1), ei = (s.entryTime - start) / 60000 - 1, long = s.dir === "LONG";
  if (m1[ei].c !== s.entry || Math.abs(Math.abs(s.tp - s.entry) - 10 * Math.abs(s.entry - s.sl)) > 1e-9 * s.entry || s.entryTime <= s.cisdTime + 3_600_000 - 1 || s.entryTime > s.cisdTime + 5 * 3_600_000) throw new Error("audit: entry " + key(s));
  let res = "OPEN", exit: number | null = null;
  for (let k = ei + 1; k < m1.length; k++) { const c = m1[k]; if (long ? c.l <= s.sl : c.h >= s.sl) { res = "SL"; exit = c.t; break; } if (long ? c.h >= s.tp : c.l <= s.tp) { res = "TP"; exit = c.t; break; } }
  if (res !== s.result || exit !== s.exitTime) throw new Error("audit: outcome " + key(s));
}
console.log(md(oHead, oBody)); console.log(`\naudit OK: ${sa.length + sb.length} signals re-checked against raw 1m candles`);
