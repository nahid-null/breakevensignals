// Plan-60 — runs the CISD Reversal Strategy (LONG + SHORT) over validated Binance SPOT candles and writes the report and CSV files.
// Usage: python3 fetch.py /tmp/plan60/data && bun backtest.ts /tmp/plan60/data
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { runCoin, RULES, type Candle, type Dir, type Setup } from "./engine";

const DATA = process.argv[2] ?? "/tmp/plan60/data", OUT = join(import.meta.dir, "results");
const H = 3_600_000, M = 60_000;
const MONTHS = [6, 7, 11] as const, NAME: Record<number, string> = { 6: "June", 7: "July", 11: "November" };
const PERIODS = MONTHS.map((m) => [Date.UTC(2026, m - 1, 1), Date.UTC(2026, m, 1)] as [number, number]);
type Audit = { coin: string; ok: boolean; reason?: string; h1?: number; m1?: number; m1_last_december_day?: number };
const audit: Audit[] = JSON.parse(readFileSync(join(DATA, "data-audit.json"), "utf8"));
const load = (f: string): Candle[] => readFileSync(join(DATA, f), "utf8").trim().split("\n").map((l) => { const [t, o, h, lo, c] = l.split(",").map(Number); return { t, o, h, l: lo, c }; });
const ts = (t?: number | null) => (t == null ? "" : new Date(t).toISOString().slice(0, 16).replace("T", " "));
const f2 = (x: number) => (x >= 0 ? "+" : "") + x.toFixed(2);

type Row = Setup & { coin: string; month: number };
const rows: Row[] = [], rejects: Record<string, number> = {}, windows = { LONG: 0, SHORT: 0 };
let tested = 0, checked = 0, dataEnd = 0;
for (const a of audit) {
  if (!a.ok) continue;
  const h1 = load(`${a.coin}-1h.csv`), m1 = load(`${a.coin}-1m.csv`);
  if (h1.some((c, i) => c.t !== h1[0].t + i * H) || m1.some((c, i) => c.t !== m1[0].t + i * M) || m1[0].t !== PERIODS[0][0] || h1[0].t !== Date.UTC(2026, 4, 1)) throw new Error("Data mismatch " + a.coin);
  dataEnd = m1[m1.length - 1].t + M;
  const res = runCoin(h1, m1, PERIODS);
  tested += res.tested; windows.LONG += res.windows.LONG; windows.SHORT += res.windows.SHORT;
  for (const [k, v] of Object.entries(res.rejects)) rejects[k] = (rejects[k] ?? 0) + v;
  for (const s of res.setups) rows.push({ ...s, coin: a.coin, month: new Date(s.trigger).getUTCMonth() + 1 });
  // Independent re-check of every setup and trade against the raw candles (written separately from the engine's functions).
  const mi = (t: number) => (t - m1[0].t) / M;
  let lastExit = -Infinity;
  for (const s of [...res.setups].sort((x, y) => x.statusTime - y.statusTime)) {
    const id = `${a.coin} ${s.dir} ${ts(s.trigger)}`, up = s.dir === "LONG", xi = h1.findIndex((c) => c.t === s.trigger), x = h1[xi], w = h1.slice(xi - 16, xi);
    const isTrend = (c: Candle) => (up ? c.c < c.o : c.c > c.o), isCounter = (c: Candle) => (up ? c.c > c.o : c.c < c.o);
    const tr = w.filter(isTrend), co = w.filter(isCounter), avg = tr.reduce((q, c) => q + Math.abs(c.o - c.c), 0) / tr.length;
    if (w.length !== 16 || tr.length < 12 || !co.length || co.some((c) => Math.abs(c.o - c.c) >= avg) || !isTrend(w[15]) || !isCounter(x) || co[co.length - 1].o !== s.level || !(up ? x.c > s.level : x.c < s.level) || s.zone !== x.c) throw new Error("audit: 1H setup " + id);
    const k0 = mi(x.t + H), qualifies = (k: number) => { const c = m1[k], p = m1[k - 1], rg = c.h - c.l; if (!(rg > p.h - p.l)) return null;
      const share = up ? (c.h - Math.max(c.l, x.c)) / rg : (Math.min(c.h, x.c) - c.l) / rg; if (!(up ? c.c > x.c : c.c < x.c) || share < 0.8 - 1e-12) return null;
      const sl = up ? (c.l < Math.min(c.o, c.c) ? c.l : p.l) : (c.h > Math.max(c.o, c.c) ? c.h : p.h); return (up ? c.c > sl : c.c < sl) ? sl : null; };
    const broke = (k: number) => (up ? m1[k].l < x.l : m1[k].h > x.h);
    const endK = s.status === "TRADE" || s.status.startsWith("SKIPPED") ? mi(s.statusTime) - 1 : s.status.startsWith("CANCELLED") ? mi(s.statusTime) - 1 : Math.min(k0 + 1440, m1.length);
    for (let k = k0; k < endK; k++) if (broke(k) || qualifies(k) != null) throw new Error("audit: earlier event " + id);
    if (s.status.startsWith("CANCELLED") && !broke(endK)) throw new Error("audit: cancel " + id);
    if (s.status.startsWith("EXPIRED") && s.statusTime !== x.t + H + 86_400_000) throw new Error("audit: expiry " + id);
    if (s.status === "TRADE" || s.status.startsWith("SKIPPED")) { if (broke(endK) || qualifies(endK) == null || endK - k0 >= 1440) throw new Error("audit: entry candle " + id); }
    if (s.status.startsWith("SKIPPED") && !(s.statusTime <= lastExit)) throw new Error("audit: skip " + id);
    if (s.status === "TRADE") {
      const e = m1[endK], sl = qualifies(endK)!;
      if (s.entry !== e.c || s.sl !== sl || Math.abs(s.tp! - (e.c + 10 * (e.c - sl))) > 1e-9 * e.c || !(s.entryTime! > lastExit)) throw new Error("audit: levels/overlap " + id);
      let r = "OPEN", exit: number | null = null;
      for (let k = endK + 1; k < m1.length; k++) { const c = m1[k]; if (up ? c.l <= sl : c.h >= sl) { r = "SL"; exit = c.t + M; break; } if (up ? c.h >= s.tp! : c.l <= s.tp!) { r = "TP"; exit = c.t + M; break; } }
      if (r !== s.result || exit !== s.exitTime) throw new Error("audit: outcome " + id);
      lastExit = exit ?? Infinity;
    }
    checked++;
  }
}
const trades = rows.filter((r) => r.status === "TRADE").sort((a, b) => a.entryTime! - b.entryTime! || a.coin.localeCompare(b.coin));

function stats(all: Row[]) {
  const s = all.filter((r) => r.status === "TRADE").sort((a, b) => a.entryTime! - b.entryTime!);
  const tp = s.filter((x) => x.result === "TP").length, sl = s.filter((x) => x.result === "SL").length, open = s.length - tp - sl;
  let streak = 0, worst = 0;
  for (const x of s) { if (x.result === "SL") worst = Math.max(worst, ++streak); else if (x.result === "TP") streak = 0; }
  const total = RULES.rr * tp - sl, fee = s.reduce((q, x) => q + x.feeR!, 0);
  return { setups: all.length, signals: s.length, tp, sl, open, win: tp + sl ? (100 * tp) / (tp + sl) : null, wonR: RULES.rr * tp, lostR: sl, total, net: total - fee,
    pf: sl ? (RULES.rr * tp) / sl : null, worst, risk: s.length ? s.reduce((q, x) => q + x.riskPct!, 0) / s.length : null };
}
const HEAD = ["Setups found", "Signals taken", "TP", "SL", "Unresolved", "Win rate TP/(TP+SL)", "R won", "R lost", "Total R (TP +10, SL -1)", `Net R after fees (${(RULES.feeRoundTrip * 50).toFixed(2)}% per side)`, "Profit factor", "Longest losing streak", "Average risk %"];
const cellsOf = (x: ReturnType<typeof stats>) => [x.setups, x.signals, x.tp, x.sl, x.open, x.win == null ? "–" : x.win.toFixed(2) + "%", "+" + x.wonR, "-" + x.lostR, f2(x.total), f2(x.net), x.pf == null ? "–" : x.pf.toFixed(2), x.worst, x.risk == null ? "–" : x.risk.toFixed(3) + "%"];
const table = (first: string, groups: [string, Row[]][]) => [`| ${[first, ...HEAD].join(" | ")} |`, `|${"---|".repeat(HEAD.length + 1)}`, ...groups.map(([n, g]) => `| ${[n, ...cellsOf(stats(g))].join(" | ")} |`)].join("\n");
const csvTable = (first: string, groups: [string, Row[]][]) => [[first, ...HEAD].join(","), ...groups.map(([n, g]) => [n, ...cellsOf(stats(g))].join(","))].join("\n") + "\n";

const COINS = audit.filter((a) => a.ok).map((a) => a.coin);
const byMonth: [string, Row[]][] = MONTHS.map((m) => [NAME[m], rows.filter((r) => r.month === m)]);
const byCoin: [string, Row[]][] = COINS.map((c) => [c, rows.filter((r) => r.coin === c)]);
const byDir: [string, Row[]][] = (["LONG", "SHORT"] as Dir[]).map((d) => [d, rows.filter((r) => r.dir === d)]);
const byCoinMonth: [string, Row[]][] = COINS.flatMap((c) => MONTHS.map((m) => [`${c} ${NAME[m]}`, rows.filter((r) => r.coin === c && r.month === m)] as [string, Row[]]));
const byDirMonth: [string, Row[]][] = (["LONG", "SHORT"] as Dir[]).flatMap((d) => MONTHS.map((m) => [`${d} ${NAME[m]}`, rows.filter((r) => r.dir === d && r.month === m)] as [string, Row[]]));

const tradeHead = ["#", "Coin", "Direction", "1H trigger time (UTC)", "Entry time (UTC)", "Entry", "SL", "TP", "Risk %", "Result", "Exit time (UTC)", "R"];
const tradeCells = (t: Row, i: number) => [i + 1, t.coin, t.dir, ts(t.trigger), ts(t.entryTime), t.entry, t.sl, Number(t.tp!.toPrecision(10)), t.riskPct!.toFixed(4), t.result === "OPEN" ? "UNRESOLVED" : t.result, ts(t.exitTime), t.result === "OPEN" ? "" : f2(t.r!)];
const skipped = rows.filter((r) => r.status !== "TRADE"), reasons = [...new Set(skipped.map((r) => r.status))].sort();
const skipTable = ["| Reason | LONG | SHORT | Total |", "|---|---|---|---|", ...reasons.map((x) => { const g = skipped.filter((r) => r.status === x); return `| ${x} | ${g.filter((r) => r.dir === "LONG").length} | ${g.filter((r) => r.dir === "SHORT").length} | ${g.length} |`; }),
  `| **All setups not traded** | ${skipped.filter((r) => r.dir === "LONG").length} | ${skipped.filter((r) => r.dir === "SHORT").length} | ${skipped.length} |`].join("\n");
const rejTable = ["| 1H check that failed (windows with 12+ trend candles only) | Count |", "|---|---|", ...Object.entries(rejects).sort((a, b) => b[1] - a[1]).map(([k, v]) => `| ${k} | ${v} |`)].join("\n");
const bad = audit.filter((a) => !a.ok), lastDay = audit.find((a) => a.ok)?.m1_last_december_day;

const md = `# Plan-60 — CISD Reversal Strategy backtest (LONG and SHORT, 1H setup, 1m entry, TP 1:10)

Binance spot USDT pairs · ${COINS.length} coins (${COINS.map((c) => c.replace("USDT", "")).join(", ")}) · triggers from 1–30 June, 1–31 July and 1–30 November 2026 (UTC) · break-even win rate for 1:10 = 9.09% before fees

Data tested: ${COINS.length} of ${audit.length} coins complete (${tested.toLocaleString("en-US")} hourly candles checked as possible trigger candles, in both directions; 1m candles continuous from 1 June to ${lastDay} December 2026, no gaps).${bad.length ? " Not tested: " + bad.map((b) => `${b.coin} (${b.reason})`).join("; ") + "." : " No coin or month is missing."}

## 1. Overall summary

${table("Scope", [["All coins, all three months", rows]])}

## 2. Per month and per coin

${table("Month", byMonth)}

${table("Coin", byCoin)}

## 3. LONG vs SHORT

${table("Direction", byDir)}

${table("Direction and month", byDirMonth)}

## 4. Full trade list (${trades.length} trades, by entry time)

| ${tradeHead.join(" | ")} |
|${"---|".repeat(tradeHead.length)}
${trades.map((t, i) => `| ${tradeCells(t, i).join(" | ")} |`).join("\n")}

## 5. Skipped setups

Setups found (all 1H rules passed) but not traded:

${skipTable}

Hourly candles that were not a setup: of ${(2 * tested).toLocaleString("en-US")} checks (${tested.toLocaleString("en-US")} hourly candles x 2 directions), ${(windows.LONG + windows.SHORT).toLocaleString("en-US")} had 12 or more trend candles in the 16 before them (${windows.LONG.toLocaleString("en-US")} downtrend, ${windows.SHORT.toLocaleString("en-US")} uptrend). ${rows.length} of those became setups; the rest failed at the first check below:

${rejTable}

## 6. Assumptions

- Market: Binance SPOT candles (public archives). A SHORT is counted as a signal with the same prices; no borrowing or funding cost is modelled.
- Candle colour: bearish = close below open, bullish = close above open. A candle with close = open is neither: it does not count towards the 12 and is not a counter-trend candle.
- "The 16 candles right before the trigger candle" = the 16 closed 1H candles immediately before it; the trigger candle is not one of them. The CISD level is the open of the last counter-trend candle inside those 16. A window with 16 trend candles has no level and gives no setup.
- "Small body": every counter-trend candle in the 16 must have a body strictly smaller than the average body of the trend candles in the same 16. Wicks are ignored.
- Trigger candle: opposite colour to the trend and closes beyond the CISD level; the candle right before it is trend colour. It is decided when that 1H candle closes.
- A setup belongs to the month in which its 1H trigger candle opens. Entries and exits may fall after the month ends (1m data continues to ${lastDay} December 2026), so no trade is cut off at a month boundary.
- 1m entry candle, checked from the first 1m candle after the trigger close: "bigger than the previous candle" = larger high-to-low range than the 1m candle before it; closes beyond the zone line; at least 80% of its high-to-low range is beyond the line. Entry = its close.
- SL: the entry candle's low (LONG) / high (SHORT). "No wick" = the low (high) equals the candle body's edge; then the previous 1m candle's low (high) is used. If that still leaves no distance between entry and SL, the candle is not used and the setup keeps waiting.
- TP = entry ± 10 × (entry − SL) exactly, not rounded to the exchange price step.
- Outcome is checked from the 1m candle after the entry candle. SL is touched at low ≤ SL (LONG) / high ≥ SL (SHORT); TP at high ≥ TP / low ≤ TP. Both in one candle = SL.
- Cancel before entry: a 1m candle trades below the trigger candle's low (LONG) or above its high (SHORT) — checked before the entry test on the same candle — or 24 hours (1,440 one-minute candles) pass after the trigger close.
- No overlapping trades per coin, across both directions: a setup whose entry candle closes while another trade on that coin is still open is skipped and not retried.
- Total R: TP = +10R, SL = −1R. Net R = total R minus fees of 0.05% per side (0.10% of the entry price per closed trade, converted to R with that trade's risk). Profit factor = R won ÷ R lost, before fees. No slippage, no account, no position sizing.
- Longest losing streak = SL results in a row by entry time inside the group shown; an unresolved trade neither adds to nor ends a streak.
- Only the 10 required coins were tested; none was added.
- Every one of the ${checked} setups (traded or not) was re-derived from the raw candles by a separate check (window, CISD level, trigger, first entry candle or cancel/expiry, SL/TP, outcome, no overlap).
- Historical counts only. No orders were placed.
`;
mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, "plan60-report.md"), md);
writeFileSync(join(OUT, "plan60-trades.csv"), [tradeHead.join(","), ...trades.map((t, i) => tradeCells(t, i).join(","))].join("\n") + "\n");
writeFileSync(join(OUT, "plan60-setups.csv"), ["Coin,Direction,1H trigger time (UTC),Trend candles in 16,Counter-trend candles in 16,CISD level,Zone line,Status,Status time (UTC)", ...[...rows].sort((a, b) => a.trigger - b.trigger || a.coin.localeCompare(b.coin)).map((r) => [r.coin, r.dir, ts(r.trigger), r.trend, r.counter, r.level, r.zone, r.status, ts(r.statusTime)].join(","))].join("\n") + "\n");
writeFileSync(join(OUT, "plan60-summary.csv"), csvTable("Group", [["ALL", rows], ...byMonth, ...byCoin, ...byDir, ...byDirMonth, ...byCoinMonth]));
writeFileSync(join(OUT, "plan60-skipped.csv"), ["Group,Reason,Count", ...reasons.map((x) => `Setup not traded,${x},${skipped.filter((r) => r.status === x).length}`), ...Object.entries(rejects).map(([k, v]) => `1H check failed,${k},${v}`)].join("\n") + "\n");
console.log(md);
console.log(`audit OK: ${checked} setups re-checked; data end ${ts(dataEnd)}`);
