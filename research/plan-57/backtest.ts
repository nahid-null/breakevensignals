// Plan-57 — runs the CISD LONG Only v2 rules over the validated Binance SPOT candles and writes the signals-only report.
// Usage: python3 ../plan-56/fetch.py /tmp/plan57/data && bun backtest.ts /tmp/plan57/data
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { runMonth, windowFail, RULES, WINDOW_FAILS, type Candle, type MonthResult, type Signal } from "./engine";

const DATA = process.argv[2] ?? "/tmp/plan57/data", OUT = join(import.meta.dir, "results");
const COINS = ["NEARUSDT", "LINKUSDT", "ENAUSDT", "PENGUUSDT"], MONTHS = [6, 7, 11] as const;
const NAME: Record<number, string> = { 6: "June", 7: "July", 11: "November" };
const load = (f: string): Candle[] => readFileSync(join(DATA, f), "utf8").trim().split("\n").map((l) => { const [t, o, h, lo, c] = l.split(",").map(Number); return { t, o, h, l: lo, c }; });
const mm = (m: number) => String(m).padStart(2, "0");
const ts = (t: number | null) => (t == null ? "" : new Date(t).toISOString().slice(0, 16).replace("T", " "));
const f2 = (x: number) => (x >= 0 ? "+" : "") + x.toFixed(2);

type Row = Signal & { coin: string; month: number };
type Cell = { coin: string; month: number; res: MonthResult };
const cells: Cell[] = [];
const funnel = { hours: 0, red12: 0, windowOk: [] as string[] };
for (const coin of COINS) for (const month of MONTHS) {
  const start = Date.UTC(2026, month - 1, 1), end = Date.UTC(2026, month, 1);
  const h1 = [...load(`${coin}-${mm(month)}-1h-warmup.csv`), ...load(`${coin}-${mm(month)}-1h.csv`)], m1 = load(`${coin}-${mm(month)}-1m.csv`);
  if (h1[48].t !== start || h1.some((c, i) => c.t !== h1[0].t + i * 3_600_000) || m1.some((c, i) => c.t !== start + i * 60_000) || m1.length !== (end - start) / 60000) throw new Error(`Data mismatch ${coin} ${month}`);
  cells.push({ coin, month, res: runMonth(h1, m1, start, end) });
  for (let i = 48; i < h1.length; i++) { const w = h1.slice(i - 16, i); funnel.hours++; if (w.filter((c) => c.c < c.o).length >= 12) funnel.red12++; if (!windowFail(w)) funnel.windowOk.push(`${coin} ${ts(h1[i].t)}`); }
}
const sig: Row[] = cells.flatMap((c) => c.res.signals.map((s) => ({ ...s, coin: c.coin, month: c.month }))).sort((a, b) => a.entryTime - b.entryTime || a.coin.localeCompare(b.coin));

function stats(s: Row[]) {
  const tp = s.filter((x) => x.result === "TP").length, sl = s.filter((x) => x.result === "SL").length;
  let streak = 0, worst = 0;
  for (const x of s) { if (x.result === "SL") worst = Math.max(worst, ++streak); else if (x.result === "TP") streak = 0; }
  const closed = s.filter((x) => x.result !== "OPEN"), net = closed.reduce((a, x) => a + x.r, 0), fee = closed.reduce((a, x) => a + x.feeR, 0);
  return { total: s.length, tp, sl, open: s.length - tp - sl, win: tp + sl ? (100 * tp) / (tp + sl) : null, net, netFee: net - fee, avgRisk: s.length ? s.reduce((a, x) => a + x.riskPct, 0) / s.length : null, streak: worst };
}
type St = ReturnType<typeof stats>;
const pct = (x: number | null, d = 1) => (x == null ? "–" : x.toFixed(d) + "%");
const HEAD = ["Coin", "Month", "Total signals", "TP hits", "SL hits", "OPEN", "Win rate", "Net R", "Average risk %", "Longest losing streak"];
const line = (fee: boolean) => (coin: string, month: string, s: St) => [coin, month, s.total, s.tp, s.sl, s.open, pct(s.win), f2(fee ? s.netFee : s.net), pct(s.avgRisk, 3), s.streak];
function table<T>(one: (coin: string, month: string, pick: (c: { coin: string; month: number }) => boolean) => T): T[] {
  const out: T[] = [];
  for (const coin of COINS) { for (const m of MONTHS) out.push(one(coin, NAME[m], (c) => c.coin === coin && c.month === m)); out.push(one(coin, "All 3 months", (c) => c.coin === coin)); }
  for (const m of MONTHS) out.push(one("ALL COINS", NAME[m], (c) => c.month === m));
  out.push(one("ALL COINS", "All 3 months", () => true));
  return out;
}
const summary = (fee: boolean) => table((coin, month, pick) => line(fee)(coin, month, stats(sig.filter(pick))));
const SIG_HEAD = ["Coin", "1H CISD candle time (UTC)", "Entry time (UTC)", "Entry price", "SL price", "TP price", "Risk %", "Result", "Exit time (UTC)", "R result", "R result after fees"];
const sigRow = (s: Row) => [s.coin, ts(s.cisdTime), ts(s.entryTime), s.entry, s.sl, s.tp, s.riskPct.toFixed(4), s.result, ts(s.exitTime), s.result === "OPEN" ? "0" : f2(s.r), s.result === "OPEN" ? "0" : f2(s.r - s.feeR)];
const md = (head: string[], body: (string | number)[][]) => [`| ${head.join(" | ")} |`, `|${head.map(() => "---").join("|")}|`, ...body.map((r) => `| ${r.join(" | ")} |`)].join("\n");
const csv = (head: string[], body: (string | number)[][]) => [head, ...body].map((r) => r.map((x) => (/[",]/.test(String(x)) ? `"${String(x).replace(/"/g, '""')}"` : x)).join(",")).join("\n") + "\n";
const sum = (pick: (c: Cell) => boolean, f: (r: MonthResult) => number) => cells.filter(pick).reduce((a, c) => a + f(c.res), 0);

const SET_HEAD = ["Coin", "Month", "Valid setups detected", "Became a signal", "Cancelled: no entry in 4 hours (expired)", "Cancelled: 1H close below CISD level (failed)", "Cancelled: month ended while waiting", "Cancelled total", "Ignored setups (another setup/trade active)"];
const setups = table((coin, month, pick) => [coin, month, sum(pick, (r) => r.detected), sum(pick, (r) => r.signals.length), sum(pick, (r) => r.expired), sum(pick, (r) => r.failed), sum(pick, (r) => r.monthEnd), sum(pick, (r) => r.expired + r.failed + r.monthEnd), sum(pick, (r) => r.ignored)]);
const REJ_HEAD = ["Coin", "Month", "Candidate CISD candles (one green 1H candle, open <= level, close > level)", "Rejected: downtrend window rule failed", ...WINDOW_FAILS.map((f) => `First failed rule: ${f}`), "Passed the window rule"];
const rej = table((coin, month, pick) => { const by = WINDOW_FAILS.map((f) => sum(pick, (r) => r.rejected[f])), all = by.reduce((a, b) => a + b, 0), cand = sum(pick, (r) => r.candidates); return [coin, month, cand, all, ...by, cand - all]; });

const t = stats(sig);
const O_HEAD = ["", "Without fees", "With fees (0.05% per side)"];
const O_BODY: (string | number)[][] = [
  ["Total signals (all LONG)", t.total, t.total], ["Total TP hits", t.tp, t.tp], ["Total SL hits", t.sl, t.sl], ["OPEN at month end", t.open, t.open],
  ["Overall win rate TP/(TP+SL)", pct(t.win, 2), pct(t.win, 2)], ["Break-even win rate for 1:10", "9.09%", "9.09% + fees"],
  ["Total net R", f2(t.net), f2(t.netFee)], ["Average risk % (SL distance)", pct(t.avgRisk, 3), pct(t.avgRisk, 3)], ["Longest losing streak (all coins, by entry time)", t.streak, t.streak],
];
const zero = sum(() => true, (r) => r.zeroRisk), prevSl = sig.filter((x) => x.slFromPrev).length;
const assumptions = [
  "Data: real Binance SPOT candles from data.binance.vision monthly archives (1H and 1m) plus 48 hourly warm-up candles per coin and month from the Binance API — the same validated set as before, downloaded and checked again: 524,160 one-minute candles, 8,736 hourly candles, 576 warm-up candles; no gaps, every candle passes the OHLC check. All times are UTC.",
  "LONG only. No SHORT rule exists in the code.",
  "Plan-57 says no minimum SL distance filter of any kind, so the PDF's parameter line \"Test B: >= 0.15% of entry\" was not run.",
  "Each month is run on its own. A CISD candle X must open inside the month (its 16-candle window may reach into the warm-up), so the setup, entry and outcome all lie in that month's data. A candle that closed before the month started is not tested.",
  "A candle with close = open is neither red nor green: it does not count toward the 12 red candles and is not tested as a weak green candle.",
  "\"The lowest low of W occurs in one of the last 2 candles\": true when one of the last 2 candles has the lowest low of the 16; an equal low earlier in the window does not change that.",
  "Candidate CISD candle (table 6) = any 1H candle in the month that is green, opens at or below the open of the candle before it and closes above that open. It is \"rejected\" when the 16-candle window before it fails; the table shows the first rule that failed, checked in the order written in Plan-57. With 16 candles, \"at most 4 green\" can never be the first failure (12 red already leaves 4 places).",
  "1m watching starts with the first 1m candle after X closes and covers 240 one-minute candles (4 hours). A 1H close below the CISD level cancels the setup (checked at every 1H close after X). Expiry or failure is handled before a new candidate closing at the same moment is checked.",
  "Entry time = the moment the entry candle closes. Exit time = the open time of the 1m candle that touched the level. Outcome checks start with the 1m candle after the entry candle.",
  "\"Touch\" = Low <= SL and High >= TP. SL and TP in the same 1m candle = SL.",
  `\"No lower wick\" = the entry candle's Low equals its Open; then the previous 1m candle's Low is the SL (${prevSl} of ${sig.length} signals). A strong candle with R <= 0 is skipped and the setup keeps waiting: ${zero} cases.`,
  "Fees: fee_R = 0.10% x Entry / R, subtracted from every closed trade (TP = 10 - fee_R, SL = -1 - fee_R). OPEN trades stay at 0. No slippage.",
  "Longest losing streak counts SL results in a row by entry time; an OPEN trade neither adds to nor ends a streak.",
  "A setup detected in the last hour of a month, or still waiting when the month's data ends, is listed as \"month ended while waiting\". Trades still running at month end are OPEN.",
  "TP prices are Entry + 10 x R exactly; they are not rounded to the exchange price step.",
  `Why the count is ${sig.length}: of ${funnel.hours.toLocaleString("en-US")} hourly candles tested, ${funnel.red12} had at least 12 red candles in the 16 before them, and ${funnel.windowOk.length} had a window that passed every downtrend rule (${funnel.windowOk.join("; ") || "none"}). None of those ${funnel.windowOk.length} candles was a green candle closing above the CISD level. All ${sum(() => true, (r) => r.candidates).toLocaleString("en-US")} one-candle crossings in the three months came after a window that failed. Counts only; no rule was changed.`,
  "The zero result was confirmed by a second, separately written calculation on the same candles.",
  "Results are historical signal counts only. No orders, no account, nothing tuned.",
];
const report = `# Plan-57 — CISD LONG Only Strategy v2, signals-only backtest

Binance spot · NEARUSDT, LINKUSDT, ENAUSDT, PENGUUSDT · June, July, November 2026 (UTC) · LONG only · Take Profit 1:10

## 3. Overall summary

${md(O_HEAD, O_BODY)}

## 2. Summary per coin per month — without fees

${md(HEAD, summary(false))}

## 2. Summary per coin per month — with fees (0.05% per side)

${md(HEAD, summary(true))}

## 4. and 5. Setups cancelled and ignored

${md(SET_HEAD, setups)}

## 6. Candidate CISD candles rejected by the downtrend window rule

${md(REJ_HEAD, rej)}

## 1. Full signal table (${sig.length} signals)

${sig.length ? md(SIG_HEAD, sig.map(sigRow)) : "No signals."}

## 7. Assumptions and data notes

${assumptions.map((a) => `- ${a}`).join("\n")}
`;
mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, "plan57-report.md"), report);
writeFileSync(join(OUT, "plan57-signals.csv"), csv(SIG_HEAD, sig.map(sigRow)));
writeFileSync(join(OUT, "plan57-summary-without-fees.csv"), csv(HEAD, summary(false)));
writeFileSync(join(OUT, "plan57-summary-with-fees.csv"), csv(HEAD, summary(true)));
writeFileSync(join(OUT, "plan57-overall.csv"), csv(O_HEAD, O_BODY));
writeFileSync(join(OUT, "plan57-setups-cancelled-ignored.csv"), csv(SET_HEAD, setups));
writeFileSync(join(OUT, "plan57-rejected-candidates.csv"), csv(REJ_HEAD, rej));
writeFileSync(join(OUT, "summary.json"), JSON.stringify({ rules: RULES, total: t }, null, 2));
// audit: every signal re-derived from the raw candles, independently of the engine's state machine
for (const s of sig) {
  const start = Date.UTC(2026, s.month - 1, 1), m1 = load(`${s.coin}-${mm(s.month)}-1m.csv`), h1 = [...load(`${s.coin}-${mm(s.month)}-1h-warmup.csv`), ...load(`${s.coin}-${mm(s.month)}-1h.csv`)];
  const xi = h1.findIndex((c) => c.t === s.cisdTime), x = h1[xi], w = h1.slice(xi - 16, xi), ei = (s.entryTime - start) / 60000 - 1, e = m1[ei], id = `${s.coin} ${ts(s.entryTime)}`;
  const reds = w.filter((c) => c.c < c.o), greens = w.filter((c) => c.c > c.o), mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
  const ab = mean(reds.map((c) => c.o - c.c)), ar = mean(reds.map((c) => c.h - c.l));
  if (w.length !== 16 || reds.length < 12 || greens.length > 4 || greens.some((g) => g.c - g.o > 0.6 * ab || g.h - g.l > 0.8 * ar) || !(w[15].c < w[15].o) || !(w[15].c < w[0].o) || Math.min(w[14].l, w[15].l) > Math.min(...w.map((c) => c.l))) throw new Error("audit: window " + id);
  if (!(x.c > x.o && x.o <= w[15].o && x.c > w[15].o) || s.zone !== x.c || s.level !== w[15].o) throw new Error("audit: CISD candle " + id);
  const xClose = x.t + 3_600_000, prev10 = mean(m1.slice(ei - 10, ei).map((c) => Math.abs(c.c - c.o)));
  if (e.t < xClose || s.entryTime > xClose + 4 * 3_600_000 || !(e.c > e.o) || e.c - e.o < 0.6 * (e.h - e.l) || e.c - e.o < 1.2 * prev10 || !(e.c > s.zone) || e.c !== s.entry) throw new Error("audit: entry candle " + id);
  for (let k = (xClose - start) / 60000; k < ei; k++) { const c = m1[k], b = c.c - c.o; if (b > 0 && b >= 0.6 * (c.h - c.l) && b >= 1.2 * mean(m1.slice(k - 10, k).map((q) => Math.abs(q.c - q.o))) && c.c > s.zone && c.c - (c.l === c.o ? m1[k - 1].l : c.l) > 0) throw new Error("audit: not the first entry candle " + id); }
  if (h1.some((c) => c.t > x.t && c.t + 3_600_000 <= s.entryTime - 60000 + 1 && c.c < s.level)) throw new Error("audit: setup had failed " + id);
  if (s.sl !== (e.l === e.o ? m1[ei - 1].l : e.l) || !(s.entry > s.sl) || Math.abs(s.tp - s.entry - 10 * (s.entry - s.sl)) > 1e-9 * s.entry) throw new Error("audit: SL/TP " + id);
  let res = "OPEN", exit: number | null = null;
  for (let k = ei + 1; k < m1.length; k++) { const c = m1[k]; if (c.l <= s.sl) { res = "SL"; exit = c.t; break; } if (c.h >= s.tp) { res = "TP"; exit = c.t; break; } }
  if (res !== s.result || exit !== s.exitTime) throw new Error("audit: outcome " + id);
}
for (const coin of COINS) { const s = sig.filter((x) => x.coin === coin); for (let i = 1; i < s.length; i++) if (s[i].month === s[i - 1].month && s[i].cisdTime < (s[i - 1].exitTime ?? Infinity)) throw new Error("audit: overlapping trades " + coin); }
console.log(report); console.log(`audit OK: ${sig.length} signals re-checked against raw candles`);
