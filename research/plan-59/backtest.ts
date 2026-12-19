// Plan-59 — runs the two variants (16 candles, >= 12 red) of CISD LONG Only v2 over validated Binance SPOT candles for the 75-coin list
// and writes the numbers-only report plus signals.json for charts.py.
// Usage: python3 fetch.py /tmp/plan59/data && bun backtest.ts /tmp/plan59/data && python3 charts.py /tmp/plan59/data
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { runMonth, VARIANTS, LABEL, type Candle, type MonthResult, type Signal, type Variant } from "./engine";
import { runMonth as plan57 } from "../plan-57/engine";

const DATA = process.argv[2] ?? "/tmp/plan59/data", OUT = join(import.meta.dir, "results");
const MONTHS = [6, 7, 11] as const, NAME: Record<number, string> = { 6: "June", 7: "July", 11: "November" };
type Audit = { coin: string; month: number; ok: boolean; reason?: string; h1?: number; m1?: number; warmup?: number };
const audit: Audit[] = JSON.parse(readFileSync(join(DATA, "data-audit.json"), "utf8"));
const COINS = [...new Set(audit.map((a) => a.coin))];
const load = (f: string): Candle[] => readFileSync(join(DATA, f), "utf8").trim().split("\n").map((l) => { const [t, o, h, lo, c] = l.split(",").map(Number); return { t, o, h, l: lo, c }; });
const mm = (m: number) => String(m).padStart(2, "0");
const ts = (t: number | null) => (t == null ? "" : new Date(t).toISOString().slice(0, 16).replace("T", " "));
const f2 = (x: number) => (x >= 0 ? "+" : "") + x.toFixed(2);
const pct = (x: number | null, d = 2) => (x == null ? "–" : x.toFixed(d) + "%");
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

type Row = Signal & { variant: string; coin: string; month: number; reds: number; greens: number; bodyPct: number };
type Cell = { variant: string; coin: string; month: number; res: MonthResult };
const cells: Cell[] = [], sig: Row[] = [];
let checked = 0;
for (const a of audit) {
  if (!a.ok) continue;
  const { coin, month } = a, start = Date.UTC(2026, month - 1, 1), end = Date.UTC(2026, month, 1);
  const h1 = [...load(`${coin}-${mm(month)}-1h-warmup.csv`), ...load(`${coin}-${mm(month)}-1h.csv`)], m1 = load(`${coin}-${mm(month)}-1m.csv`);
  if (h1[48].t !== start || h1.some((c, i) => c.t !== h1[0].t + i * 3_600_000) || m1.some((c, i) => c.t !== start + i * 60_000) || m1.length !== (end - start) / 60000) throw new Error(`Data mismatch ${coin} ${month}`);
  for (const v of VARIANTS) {
    const res = runMonth(h1, m1, start, end, v);
    cells.push({ variant: v.id, coin, month, res });
    if (v.id === "V1" && JSON.stringify(res.signals) !== JSON.stringify(plan57(h1, m1, start, end).signals)) throw new Error(`V1 differs from Plan-57 on ${coin} ${month}`);
    for (const s of res.signals) {
      // independent re-check of this signal against the raw candles (not the engine's state machine)
      const id = `${v.id} ${coin} ${ts(s.entryTime)}`, xi = h1.findIndex((c) => c.t === s.cisdTime), x = h1[xi], w = h1.slice(xi - v.n, xi), last = w[w.length - 1], ei = (s.entryTime - start) / 60000 - 1, e = m1[ei];
      const reds = w.filter((c) => c.c < c.o), greens = w.filter((c) => c.c > c.o), ab = mean(reds.map((c) => c.o - c.c)), ar = mean(reds.map((c) => c.h - c.l));
      sig.push({ ...s, variant: v.id, coin, month, reds: reds.length, greens: greens.length, bodyPct: (100 * (x.c - x.o)) / (x.h - x.l) });
      if (x.t < start || w.length !== v.n || reds.length < v.rMin || greens.length > v.gMax || greens.some((g) => g.c - g.o > v.wb * ab || g.h - g.l > v.wr * ar) || !(last.c < last.o) || !(last.c < w[0].o) || Math.min(last.l, w[w.length - 2].l) > Math.min(...w.map((c) => c.l))) throw new Error("audit: window " + id);
      if (!(x.c > x.o && x.o <= last.o && x.c > last.o) || s.zone !== x.c || s.level !== last.o) throw new Error("audit: CISD candle " + id);
      const xClose = x.t + 3_600_000, isStrong = (k: number) => { const c = m1[k], b = c.c - c.o; return b > 0 && b >= 0.6 * (c.h - c.l) && b >= 1.2 * mean(m1.slice(k - 10, k).map((q) => Math.abs(q.c - q.o))); };
      if (e.t < xClose || s.entryTime > xClose + 4 * 3_600_000 || !isStrong(ei) || !(e.c > s.zone) || e.c !== s.entry) throw new Error("audit: entry candle " + id);
      for (let k = (xClose - start) / 60000; k < ei; k++) if (isStrong(k) && m1[k].c > s.zone && m1[k].c - (m1[k].l === m1[k].o ? m1[k - 1].l : m1[k].l) > 0) throw new Error("audit: not the first entry candle " + id);
      if (h1.some((c) => c.t > x.t && c.t + 3_600_000 < s.entryTime && c.c < s.level)) throw new Error("audit: setup had failed " + id);
      if (s.sl !== (e.l === e.o ? m1[ei - 1].l : e.l) || !(s.entry > s.sl) || Math.abs(s.tp - s.entry - 10 * (s.entry - s.sl)) > 1e-9 * s.entry) throw new Error("audit: SL/TP " + id);
      let r = "OPEN", exit: number | null = null;
      for (let k = ei + 1; k < m1.length; k++) { const c = m1[k]; if (c.l <= s.sl) { r = "SL"; exit = c.t; break; } if (c.h >= s.tp) { r = "TP"; exit = c.t; break; } }
      if (r !== s.result || exit !== s.exitTime) throw new Error("audit: outcome " + id);
      checked++;
    }
    const ss = res.signals; for (let i = 1; i < ss.length; i++) if (ss[i].cisdTime < (ss[i - 1].exitTime ?? Infinity)) throw new Error(`audit: overlapping trades ${v.id} ${coin} ${month}`);
  }
}
sig.sort((a, b) => a.entryTime - b.entryTime || a.coin.localeCompare(b.coin));

function stats(s: Row[]) {
  const tp = s.filter((x) => x.result === "TP").length, sl = s.filter((x) => x.result === "SL").length;
  let streak = 0, worst = 0;
  for (const x of s) { if (x.result === "SL") worst = Math.max(worst, ++streak); else if (x.result === "TP") streak = 0; }
  const closed = s.filter((x) => x.result !== "OPEN"), net = closed.reduce((a, x) => a + x.r, 0), fee = closed.reduce((a, x) => a + x.feeR, 0);
  return { total: s.length, tp, sl, open: s.length - tp - sl, win: tp + sl ? (100 * tp) / (tp + sl) : null, net, netFee: net - fee, avgRisk: s.length ? mean(s.map((x) => x.riskPct)) : null, streak: worst };
}
const cols = (s: Row[]) => { const t = stats(s); return [t.total, t.tp, t.sl, t.open, pct(t.win), f2(t.net), f2(t.netFee), pct(t.avgRisk, 3), t.streak]; };
const COLS = ["Total signals", "TP", "SL", "OPEN", "Win rate TP/(TP+SL)", "Net R (no fees)", "Net R (fee 0.05% per side)", "Average risk %", "Longest losing streak"];
const of = (v: Variant) => sig.filter((s) => s.variant === v.id);
const rule = (v: Variant) => `"${LABEL[v.id]}": ${v.n} candles, >= ${v.rMin} red, <= ${v.gMax} green, WB ${v.wb} / WR ${v.wr.toFixed(1)}`;
type T = { head: string[]; body: (string | number)[][] };
const t1: T = { head: ["Variant", "Rule", ...COLS], body: VARIANTS.map((v) => [v.id, rule(v), ...cols(of(v))]) };
const t2a: T = { head: ["Variant", "Month", ...COLS], body: VARIANTS.flatMap((v) => [...MONTHS.map((m) => [v.id, NAME[m], ...cols(of(v).filter((s) => s.month === m))]), [v.id, "TOTAL", ...cols(of(v))]]) };
const t3: T = { head: ["Coin", ...VARIANTS.map((v) => v.id)], body: [...COINS.map((c) => [c, ...VARIANTS.map((v) => of(v).filter((s) => s.coin === c).length)]), ["Coins with at least 1 signal", ...VARIANTS.map((v) => new Set(of(v).map((s) => s.coin)).size)], ["TOTAL", ...VARIANTS.map((v) => of(v).length)]] };
const sum = (v: Variant, f: (r: MonthResult) => number) => cells.filter((c) => c.variant === v.id).reduce((a, c) => a + f(c.res), 0);
const t5: T = { head: ["Variant", "Valid setups started", "Became a signal", "Cancelled: no entry in 4 hours", "Cancelled: 1H close below CISD level", "Cancelled: month ended while waiting", "Cancelled total", "Ignored setups (another setup/trade active)"],
  body: VARIANTS.map((v) => [v.id, sum(v, (r) => r.detected), sum(v, (r) => r.signals.length), sum(v, (r) => r.expired), sum(v, (r) => r.failed), sum(v, (r) => r.monthEnd), sum(v, (r) => r.expired + r.failed + r.monthEnd), sum(v, (r) => r.ignored)]) };
const t6: T = { head: ["Variant", "1H candles tested", "Windows that passed the downtrend rule", "Of those: followed by a valid one-candle CISD", "Of those: started a setup", "Of those: ignored (coin busy)"],
  body: VARIANTS.map((v) => [v.id, sum(v, (r) => r.tested), sum(v, (r) => r.windowsOk), sum(v, (r) => r.valid), sum(v, (r) => r.detected), sum(v, (r) => r.ignored)]) };
const SIG_HEAD = ["Variant", "Coin", "1H CISD candle time (UTC)", "Entry time (UTC)", "Entry", "SL", "TP", "Risk %", "Result", "Exit time (UTC)", "R result", "Red count in W", "Green count in W", "CISD candle body % of range"];
const order = new Map(VARIANTS.map((v, i) => [v.id, i]));
const sorted = [...sig].sort((a, b) => order.get(a.variant)! - order.get(b.variant)! || a.entryTime - b.entryTime || a.coin.localeCompare(b.coin));
const sigBody = sorted.map((s) => [s.variant, s.coin, ts(s.cisdTime), ts(s.entryTime), s.entry, s.sl, s.tp, s.riskPct.toFixed(4), s.result, ts(s.exitTime), s.result === "OPEN" ? "0" : f2(s.r), s.reds, s.greens, s.bodyPct.toFixed(1)]);

// Comparison with the saved Plan-58 results (A-s / A-r, 24 coins, 10R)
const p58 = JSON.parse(readFileSync(join(import.meta.dir, "../plan-58/results/summary.json"), "utf8")).variants as { id: string; total: number; tp: number; sl: number; open: number; win: number | null; net: number; netFee: number }[];
const p58rows = readFileSync(join(import.meta.dir, "../plan-58/results/plan58-signals.csv"), "utf8").trim().split("\n").slice(1).map((l) => l.split(","));
const PAIR = [["A-s", "V1"], ["A-r", "V2"]] as const;
const t8: T = { head: ["Study", "Variant", "Coins", "Total signals", "TP", "SL", "OPEN", "Win rate TP/(TP+SL)", "Net R (no fees)", "Net R (fee 0.05% per side)"], body: PAIR.flatMap(([a, b]) => {
  const p = p58.find((x) => x.id === a)!, v = VARIANTS.find((x) => x.id === b)!, t = stats(of(v));
  return [["Plan-58", a, 24, p.total, p.tp, p.sl, p.open, pct(p.win), f2(p.net), f2(p.netFee)], ["Plan-59", b, COINS.length, t.total, t.tp, t.sl, t.open, pct(t.win), f2(t.net), f2(t.netFee)]];
}) };
const t8b: T = { head: ["Plan-58 variant", "Coin", "1H CISD candle time (UTC)", "Entry time (UTC)", "Plan-58 result", "Reappears in Plan-59 as", "Same entry / SL / TP / result"], body: PAIR.flatMap(([a, b]) => p58rows.filter((r) => r[0] === a).map((r) => {
  const m = sig.find((s) => s.variant === b && s.coin === r[1] && ts(s.cisdTime) === r[2] && ts(s.entryTime) === r[3]);
  return [a, r[1], r[2], r[3], r[8], m ? b : "NOT FOUND", m ? (String(m.entry) === r[4] && String(m.sl) === r[5] && String(m.tp) === r[6] && m.result === r[8] ? "yes" : "NO") : "–"];
})) };

const md = (t: T) => [`| ${t.head.join(" | ")} |`, `|${t.head.map(() => "---").join("|")}|`, ...t.body.map((r) => `| ${r.join(" | ")} |`)].join("\n");
const csv = (t: T) => [t.head, ...t.body].map((r) => r.map((x) => (/[",]/.test(String(x)) ? `"${String(x).replace(/"/g, '""')}"` : x)).join(",")).join("\n") + "\n";
const ok = audit.filter((a) => a.ok), skipped = audit.filter((a) => !a.ok);
const n = (x: number) => x.toLocaleString("en-US");
const zero = VARIANTS.reduce((a, v) => a + sum(v, (r) => r.zeroRisk), 0), prevSl = sig.filter((s) => s.slFromPrev).length;
const assumptions = [
  `Data: real Binance SPOT candles from data.binance.vision monthly archives (1H and 1m) plus 48 hourly warm-up candles per coin and month from the Binance API. ${ok.length} of ${audit.length} coin-months loaded: ${n(ok.reduce((a, x) => a + x.m1!, 0))} one-minute candles, ${n(ok.reduce((a, x) => a + x.h1!, 0))} hourly candles, ${n(ok.reduce((a, x) => a + x.warmup!, 0))} warm-up candles; no gaps, every candle passes the OHLC check. All times are UTC.`,
  skipped.length ? `Skipped (no complete Binance data): ${skipped.map((s) => `${s.coin} ${NAME[s.month]} (${s.reason})`).join("; ")}.` : "No coin or month was skipped.",
  "Only V1 and V2 were run. V1 carries the same values as Plan-57 and Plan-58 A-s, V2 the same as Plan-58 A-r; V1 was checked to give exactly the Plan-57 engine's signals on every coin and month. Nothing was tuned.",
  "The two variants are not independent samples: every window that passes V1 also passes V2, so the same trade can appear in both.",
  "Each month is run on its own. A CISD candle X must open inside the month (its window may reach into the warm-up), so setup, entry and outcome all lie in that month's data.",
  "A candle with close = open is neither red nor green. \"Lowest low in the last 2 candles\" is true when one of the last 2 candles has the lowest low of the window, even if an earlier candle has an equal low.",
  "1m watching starts with the first 1m candle after X closes and covers 240 one-minute candles. A 1H close below the CISD level cancels the setup. Expiry or failure is handled before a new candidate closing at the same moment is checked.",
  "Entry time = the moment the entry candle closes. Exit time = the open time of the 1m candle that touched the level. \"Touch\" = Low <= SL, High >= TP; both in one 1m candle = SL.",
  `\"No lower wick\" = the entry candle's Low equals min(Open, Close), which for a bullish candle is its Open; then the previous 1m candle's Low is the SL (${prevSl} of ${sig.length} signal rows). A strong candle with R <= 0 is skipped and the setup keeps waiting: ${zero} cases.`,
  "Fees: fee_R = 0.10% x Entry / R, subtracted from every closed trade. OPEN trades stay at 0. No slippage. TP prices are Entry + 10 x R exactly, not rounded to the exchange price step.",
  "Longest losing streak counts SL results in a row by entry time across all coins; an OPEN trade neither adds to nor ends a streak.",
  "\"1H candles tested\" = every hourly candle that opens inside a loaded month. \"Cancelled: month ended while waiting\" = a setup found in the last hour of the month or still waiting when the month's data ends.",
  `Every one of the ${n(checked)} signal rows was re-derived from the raw candles by a separate check (window, CISD candle, first entry candle, SL/TP, outcome).`,
  "\"CISD candle body %\" = (Close - Open) / (High - Low) of X. Red / green counts are those of the 16 candles in W; candles with close = open are neither.",
  "Charts: one PNG per signal row (a trade found by both variants has one image per variant) and one PDF contact sheet, drawn by charts.py from the same candle files.",
  "Historical signal counts only. No orders, no account. No variant is ranked or recommended.",
];
const report = `# Plan-59 — CISD LONG Only v2, minimum 12 red candles, Take Profit 10R, 75-coin list (signals only)

Binance spot · ${COINS.length} coins requested · ${ok.length} of ${audit.length} coin-months with complete data · June, July, November 2026 (UTC) · LONG only · Take Profit 1:10 · break-even win rate for 1:10 = 9.09% before fees

## 1. Summary per variant

${md(t1)}

## 2. Each variant by month

${md(t2a)}

## 3. Signal counts per coin

Coins with no signal in either variant are left out of this printed table; the CSV lists all coins.

${md({ head: t3.head, body: t3.body.filter((r) => r.slice(1).some((x) => Number(x) > 0)) })}

## 4. Full signal table

${md({ head: SIG_HEAD, body: sigBody })}

## 5. Charts

One PNG per signal row in \`charts/\` and one contact sheet \`plan59-contact-sheet.pdf\` (4 charts per page), made by \`charts.py\`.

## 6. Cancelled and ignored setups

${md(t5)}

## 7. Sanity check

${md(t6)}

## 8. Comparison with Plan-58 (A-s and A-r, 24 coins, 10R)

${md(t8)}

Plan-58 signals and where they reappear:

${md(t8b)}

## 9. Assumptions and data notes

${assumptions.map((a) => `- ${a}`).join("\n")}
`;
mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, "plan59-report.md"), report);
writeFileSync(join(OUT, "plan59-signals.csv"), csv({ head: SIG_HEAD, body: sigBody }));
writeFileSync(join(OUT, "plan59-summary.csv"), csv(t1));
writeFileSync(join(OUT, "plan59-by-month.csv"), csv(t2a));
writeFileSync(join(OUT, "plan59-signals-per-coin.csv"), csv(t3));
writeFileSync(join(OUT, "plan59-cancelled-ignored.csv"), csv(t5));
writeFileSync(join(OUT, "plan59-sanity-check.csv"), csv(t6));
writeFileSync(join(OUT, "plan59-vs-plan58.csv"), csv(t8));
writeFileSync(join(OUT, "plan59-plan58-signals-reappearing.csv"), csv(t8b));
writeFileSync(join(OUT, "plan59-data-notes.csv"), csv({ head: ["Coin", "Month", "Loaded", "Reason if skipped"], body: audit.map((a) => [a.coin, NAME[a.month], a.ok ? "yes" : "no", a.reason ?? ""]) }));
writeFileSync(join(OUT, "signals.json"), JSON.stringify(sorted.map((s) => ({ variant: s.variant, label: LABEL[s.variant], coin: s.coin, month: s.month, cisdTime: s.cisdTime, level: s.level, zone: s.zone, entryTime: s.entryTime, entry: s.entry, sl: s.sl, tp: s.tp, result: s.result, exitTime: s.exitTime }))));
writeFileSync(join(OUT, "summary.json"), JSON.stringify({ variants: VARIANTS.map((v) => ({ ...v, ...stats(of(v)) })), coinMonths: ok.length, skipped }, null, 2));
console.log(report); console.log(`audit OK: ${checked} signal rows re-checked; V1 equals Plan-57 on every coin-month`);
