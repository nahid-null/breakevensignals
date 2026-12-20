// Plan-63 backtest: bun backtest.ts <data dir>. Baseline = the unchanged Plan-62 engine; BTC filters F1/F2/F3 only remove baseline signals.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { runMonth, track, RULES, H1, M1, type Candle, type Dir } from "../plan-62/engine";
import { btcReader, allowF1, allowF2, FILTER, H4, ema } from "./filters";

const DATA = process.argv[2] ?? "/tmp/plan63/data", OUT = join(import.meta.dir, "results");
mkdirSync(OUT, { recursive: true });
const audit = JSON.parse(readFileSync(join(DATA, "data-audit.json"), "utf8")) as { dataEnd: number; dataEndUtc: string; rows: { coin: string; month: number; ok: boolean; reason?: string; h1_gaps_after_month?: number }[] };
const DATA_END = audit.dataEnd;
const MONTHS = [6, 7, 11], MNAME: Record<number, string> = { 6: "June", 7: "July", 11: "November" };
const ms = (m: number) => Date.UTC(2026, m - 1, 1);
const load = (f: string): Candle[] => readFileSync(join(DATA, f), "utf8").trim().split("\n").map((l) => { const p = l.split(","); return { t: +p[0], o: +p[1], h: +p[2], l: +p[3], c: +p[4] }; });
const ts = (t: number | null) => (t === null ? "" : new Date(t).toISOString().slice(0, 16).replace("T", " "));
const f2 = (x: number | null, d = 2) => (x === null ? "" : x.toFixed(d));
const sg = (x: number, d = 2) => (x >= 0 ? "+" : "") + x.toFixed(d);
const name = (c: string) => c.replace(/USDT$/, "");
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

// ---------- BTC filter data ----------
const btcH1 = load("BTCUSDT-filter-1h.csv"), btcH4 = load("BTCUSDT-filter-4h.csv");
const btcAt = btcReader(btcH1, btcH4);
// cross-check: every exchange 4H candle equals the four 1H candles it covers (aligned 00:00, 04:00, ... UTC)
{
  const pos = new Map(btcH1.map((c, i) => [c.t, i]));
  for (const c of btcH4) {
    if (c.t % H4 !== 0) throw new Error("4H candle not aligned to 00:00 UTC");
    const i = pos.get(c.t); if (i === undefined) throw new Error("4H candle without 1H candles");
    const q = btcH1.slice(i, i + 4);
    if (q.length !== 4 || q[0].o !== c.o || q[3].c !== c.c || Math.max(...q.map((x) => x.h)) !== c.h || Math.min(...q.map((x) => x.l)) !== c.l) throw new Error(`4H candle ${ts(c.t)} differs from its 1H candles`);
  }
}

type Row = { coin: string; month: number; dir: Dir; xTime: number; level: number; zone: number; entryTime: number; entryIdx: number; entry: number; tp: number; status: "TP HIT" | "STILL OPEN"; hitTime: number | null; hitRes: string | null; hours: number | null; mae: number; mfe: number; floating: number | null; lastClose: number; trend16: number; result: number; resultFee: number; h4Time: number; h4Close: number; ema50: number; chg24: number; f1: boolean; f2: boolean; f3: boolean };
const rows: Row[] = [];
type Acc = { expired: number; failed: number; ignored: number; monthEnd: number; signals: number };
const acc = new Map<string, Acc>();
const sanity = { tested: 0, windows: { LONG: 0, SHORT: 0 }, valid: { LONG: 0, SHORT: 0 }, coinMonths: 0, m1: 0 };

const coins = [...new Set(audit.rows.map((r) => r.coin))];
for (const coin of coins) {
  const okMonths = audit.rows.filter((r) => r.coin === coin && r.ok).map((r) => r.month);
  if (!okMonths.length) continue;
  const h1 = load(`${coin}-1h.csv`);
  if (h1[h1.length - 1].t + H1 !== DATA_END) throw new Error(`${coin}: 1H history does not end at DATA_END`);
  for (const month of okMonths) {
    const start = ms(month), end = ms(month + 1), m1 = load(`${coin}-${String(month).padStart(2, "0")}-1m.csv`);
    if (m1[0].t !== start - RULES.preMs || m1.length !== (end - start + RULES.preMs) / M1) throw new Error(`${coin} ${month}: unexpected 1m file`);
    const run = runMonth(h1, m1, start, end);
    sanity.coinMonths++; sanity.tested += run.tested; sanity.m1 += m1.length;
    for (const d of ["LONG", "SHORT"] as const) { sanity.windows[d] += run.windows[d]; sanity.valid[d] += run.valid[d]; }
    const a: Acc = { expired: 0, failed: 0, ignored: 0, monthEnd: 0, signals: 0 };
    acc.set(`${coin}|${month}`, a);
    for (const s of run.setups) {
      const inMonthSetup = s.t0 >= start, entryIn = s.outcome === "SIGNAL" && s.entryTime! >= start && s.entryTime! < end;
      if (inMonthSetup) {
        if (s.outcome === "EXPIRED") a.expired++; else if (s.outcome === "FAILED") a.failed++; else if (s.outcome === "IGNORED") a.ignored++; else if (!entryIn) a.monthEnd++;
      }
      if (!entryIn) continue;
      a.signals++;
      const t = track(s.dir, s.entry!, s.entryIdx!, m1, h1), b = btcAt(s.entryTime!);
      if (b.h4Time + H4 > s.entryTime! || b.h1Time + H1 > s.entryTime!) throw new Error("look-ahead in BTC values");
      const res = t.status === "TP HIT" ? RULES.tpPct : t.floating!, a1 = allowF1(s.dir, b), a2 = allowF2(s.dir, b);
      rows.push({ coin, month, dir: s.dir, xTime: s.xTime, level: s.level, zone: s.zone, entryTime: s.entryTime!, entryIdx: s.entryIdx!, entry: s.entry!, tp: t.tp, status: t.status, hitTime: t.hitTime, hitRes: t.hitRes, hours: t.hours, mae: t.mae, mfe: t.mfe, floating: t.floating, lastClose: t.lastClose, trend16: s.trend16, result: res, resultFee: res - RULES.feePct, h4Time: b.h4Time, h4Close: b.h4Close, ema50: b.ema50, chg24: b.chg24, f1: a1, f2: a2, f3: a1 && a2 });
    }
  }
}
rows.sort((a, b) => a.entryTime - b.entryTime || a.coin.localeCompare(b.coin));

// ---------- helpers ----------
const table = (head: string[], body: (string | number)[][]) => `| ${head.join(" | ")} |\n|${head.map(() => "---").join("|")}|\n${body.map((r) => `| ${r.join(" | ")} |`).join("\n")}\n`;
const csv = (file: string, head: string[], body: (string | number)[][]) => writeFileSync(join(OUT, file), [head, ...body].map((r) => r.map((x) => (/[",\n]/.test(String(x)) ? `"${String(x).replace(/"/g, '""')}"` : x)).join(",")).join("\n") + "\n");
const VARIANTS = [["BASE", (_: Row) => true], ["F1", (r: Row) => r.f1], ["F2", (r: Row) => r.f2], ["F3", (r: Row) => r.f3]] as const;
const isHit = (r: Row) => r.status === "TP HIT";
/** Largest number of signals open at one moment; a signal is open from its entry time until its TP hit time (or DATA_END). */
const maxOpen = (rs: Row[]) => {
  const ev: [number, number][] = [];
  for (const r of rs) { ev.push([r.entryTime, 1]); if (r.hitTime !== null) ev.push([r.hitTime, -1]); }
  ev.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  let n = 0, best = 0; for (const [, d] of ev) { n += d; if (n > best) best = n; }
  return best;
};
const busiestDay = (rs: Row[]) => {
  const m = new Map<string, number>(); for (const r of rs) { const d = ts(r.entryTime).slice(0, 10); m.set(d, (m.get(d) ?? 0) + 1); }
  let best = ""; let n = 0; for (const [d, c] of [...m].sort()) if (c > n) { best = d; n = c; }
  return n ? `${best} (${n})` : "n/a";
};
const CMP_HEAD = ["Variant", "Signals", "LONG", "SHORT", "TP HIT", "STILL OPEN", "TP hit rate", "Sum TP HIT %", "Sum STILL OPEN %", "Total mark-to-market % (no fees)", "Total with fees %", "Average per signal % (no fees)", "Worst max adverse move %", "Average max adverse move %", "Max signals open at the same time", "Day with most new signals (count)"];
const cline = (label: string, rs: Row[]) => {
  const h = rs.filter(isHit), o = rs.filter((r) => !isHit(r));
  return [label, rs.length, rs.filter((r) => r.dir === "LONG").length, rs.filter((r) => r.dir === "SHORT").length, h.length, o.length, rs.length ? ((h.length / rs.length) * 100).toFixed(2) + "%" : "n/a", sg(sum(h.map((r) => r.result))), sg(sum(o.map((r) => r.result))), sg(sum(rs.map((r) => r.result))), sg(sum(rs.map((r) => r.resultFee))), rs.length ? sg(sum(rs.map((r) => r.result)) / rs.length, 3) : "n/a", rs.length ? f2(Math.max(...rs.map((r) => r.mae))) : "n/a", rs.length ? f2(sum(rs.map((r) => r.mae)) / rs.length) : "n/a", maxOpen(rs), busiestDay(rs)];
};
const cmp = (pick: (r: Row) => boolean) => VARIANTS.map(([v, ok]) => cline(v, rows.filter((r) => pick(r) && ok(r))));
const groups: [string, (r: Row) => boolean][] = [["All", () => true], ...MONTHS.map((m) => [MNAME[m], (r: Row) => r.month === m] as [string, (r: Row) => boolean]), ["June + July", (r) => r.month !== 11], ["November alone", (r) => r.month === 11], ["LONG", (r) => r.dir === "LONG"], ["SHORT", (r) => r.dir === "SHORT"]];
const cmpAll: (string | number)[][] = []; for (const [g, pick] of groups) for (const l of cmp(pick)) cmpAll.push([g, ...l]);
csv("plan63-variant-comparison.csv", ["Group", ...CMP_HEAD], cmpAll);
const section = (g: string) => table(CMP_HEAD, cmpAll.filter((l) => l[0] === g).map((l) => l.slice(1)));

// 4. what each filter removed
const open = rows.filter((r) => !isHit(r)), hit = rows.filter(isHit);
const REM_HEAD = ["Filter", "Baseline signals removed", "Removed that were TP HIT", "Removed that were STILL OPEN", "Sum of their results % (no fees)", "Average per removed signal %", "Share of baseline STILL OPEN removed"];
const remBody = VARIANTS.slice(1).map(([v, ok]) => { const x = rows.filter((r) => !ok(r)), xo = x.filter((r) => !isHit(r)); return [v, x.length, x.length - xo.length, xo.length, sg(sum(x.map((r) => r.result))), x.length ? sg(sum(x.map((r) => r.result)) / x.length, 3) : "n/a", open.length ? `${xo.length} of ${open.length} (${((xo.length / open.length) * 100).toFixed(1)}%)` : "n/a"]; });
csv("plan63-removed-by-filter.csv", REM_HEAD, remBody);
// 5. still open
const yn = (b: boolean) => (b ? "Y" : "N"), side = (r: Row) => (r.h4Close > r.ema50 ? "above" : r.h4Close < r.ema50 ? "below" : "equal");
const openSorted = [...open].sort((a, b) => a.floating! - b.floating!);
const OPEN_HEAD = ["Coin", "Direction", "Entry time UTC", "Entry", "Last close", "Floating %", "BTC 4H close vs EMA50 at entry", "BTC_chg24 at entry %", "Blocked by F1", "Blocked by F2", "Blocked by F3"];
const openBody = openSorted.map((r) => [name(r.coin), r.dir, ts(r.entryTime), r.entry, r.lastClose, sg(r.floating!), side(r), sg(r.chg24), yn(!r.f1), yn(!r.f2), yn(!r.f3)]);
csv("plan63-still-open.csv", OPEN_HEAD, openBody);
// 6. time to TP
const TIME_HEAD = ["Variant", "TP HIT signals", "Median hours", "Average hours", "Within 1 hour", "Within 4 hours (cumulative)", "Within 24 hours (cumulative)", "Within 7 days (cumulative)", "Later than 7 days"];
const timeBody = VARIANTS.map(([v, ok]) => { const hrs = rows.filter((r) => ok(r) && isHit(r)).map((r) => r.hours!).sort((a, b) => a - b), n = hrs.length, w = (h: number) => hrs.filter((x) => x <= h).length; return [v, n, n ? f2(n % 2 ? hrs[(n - 1) / 2] : (hrs[n / 2 - 1] + hrs[n / 2]) / 2) : "n/a", n ? f2(sum(hrs) / n) : "n/a", w(1), w(4), w(24), w(168), n - w(168)]; });
csv("plan63-time-to-tp.csv", TIME_HEAD, timeBody);
// 7. adverse-move risk
const RISK_HEAD = ["Variant", "Status", "Signals", "Adverse >= 2%", "Adverse >= 5%", "Adverse >= 10%", "Adverse >= 20%"];
const riskBody: (string | number)[][] = [];
for (const [v, ok] of VARIANTS) for (const st of ["TP HIT", "STILL OPEN"] as const) { const rs = rows.filter((r) => ok(r) && r.status === st); riskBody.push([v, st, rs.length, ...[2, 5, 10, 20].map((x) => rs.filter((r) => r.mae >= x).length)]); }
csv("plan63-adverse-risk.csv", RISK_HEAD, riskBody);
// 8. baseline signals
const SIG_HEAD = ["#", "Coin", "Direction", "1H CISD candle time UTC", "Entry time UTC", "Entry", "TP", "Status", "TP hit time UTC", "Hours to TP", "Max adverse move %", "Max favorable move %", "Floating % at DATA_END", "BTC 4H close vs EMA50", "BTC_chg24 %", "Allowed by F1", "Allowed by F2", "Allowed by F3", "Trend-direction candles in the 16 before X", "BTC 4H close", "BTC EMA50", "BTC 4H candle open time UTC", "CISD level", "Zone line", "Last close at DATA_END", "Result % (no fees)", "Result % (with fees)", "Entry month"];
csv("plan63-baseline-signals.csv", SIG_HEAD, rows.map((r, i) => [i + 1, name(r.coin), r.dir, ts(r.xTime), ts(r.entryTime), r.entry, r.tp, r.status, ts(r.hitTime), f2(r.hours), f2(r.mae), f2(r.mfe), r.floating === null ? "" : sg(r.floating), side(r), sg(r.chg24, 3), yn(r.f1), yn(r.f2), yn(r.f3), r.trend16, r.h4Close, r.ema50.toFixed(2), ts(r.h4Time), r.level, r.zone, r.lastClose, f2(r.result, 4), f2(r.resultFee, 4), MNAME[r.month]]));
// 9. cancelled / ignored
const CAN_HEAD = ["Coin", "Month", "Signals (entry in month)", "Cancelled: expired after 4 hours", "Cancelled: 1H close beyond CISD level", "Ignored (earlier same-direction setup still waiting)", "Setup still waiting when the month ended"];
const canBody: (string | number)[][] = [];
for (const c of coins) for (const m of MONTHS) { const a = acc.get(`${c}|${m}`); if (a) canBody.push([name(c), MNAME[m], a.signals, a.expired, a.failed, a.ignored, a.monthEnd]); }
csv("plan63-cancelled-ignored.csv", CAN_HEAD, canBody);
const canMonth = MONTHS.map((m) => { const xs = [...acc].filter(([k]) => k.endsWith(`|${m}`)).map(([, a]) => a); return [MNAME[m], sum(xs.map((a) => a.signals)), sum(xs.map((a) => a.expired)), sum(xs.map((a) => a.failed)), sum(xs.map((a) => a.ignored)), sum(xs.map((a) => a.monthEnd))]; });
const canTotal = ["All three months", ...[1, 2, 3, 4, 5].map((i) => sum(canMonth.map((r) => r[i] as number)))];
// 11. sanity against Plan-62
const P62 = join(import.meta.dir, "..", "plan-62", "results", "signals.json");
type Old = { coin: string; dir: Dir; xTime: number; entryTime: number; entry: number; status: string };
const old: Old[] = existsSync(P62) ? JSON.parse(readFileSync(P62, "utf8")) : [];
const key = (r: { coin: string; dir: string; xTime: number; entryTime: number; entry: number }) => `${r.coin}|${r.dir}|${r.xTime}|${r.entryTime}|${r.entry}`;
const oldMap = new Map(old.map((o) => [key(o), o])), newKeys = new Set(rows.map(key));
const onlyNew = rows.filter((r) => !oldMap.has(key(r))), onlyOld = old.filter((o) => !newKeys.has(key(o)));
const changed = rows.filter((r) => oldMap.has(key(r)) && oldMap.get(key(r))!.status !== r.status);
const oldHit = old.filter((o) => o.status === "TP HIT").length;
const sanBody: (string | number)[][] = [["Coin-months tested", sanity.coinMonths], ["1H candles tested as candidate CISD candle (closing inside the months)", sanity.tested], ["Windows that passed the 8-candle trend rule — LONG (bearish trend)", sanity.windows.LONG], ["Windows that passed the 8-candle trend rule — SHORT (bullish trend)", sanity.windows.SHORT], ["Of those, with a valid CISD candle — LONG", sanity.valid.LONG], ["Of those, with a valid CISD candle — SHORT", sanity.valid.SHORT], ["1m candles loaded (months + 48 hours before each)", sanity.m1],
  ["Plan-62 signals / TP HIT / STILL OPEN (DATA_END 2026-12-19 13:00 UTC)", `${old.length} / ${oldHit} / ${old.length - oldHit}`], ["Plan-63 baseline signals / TP HIT / STILL OPEN", `${rows.length} / ${hit.length} / ${open.length}`], ["Signals identical in both (coin, direction, CISD candle, entry time, entry price)", rows.length - onlyNew.length], ["Signals only in Plan-63", onlyNew.length], ["Signals only in Plan-62", onlyOld.length], ["Signals whose status changed since Plan-62", changed.length],
  ["BTC 4H candles (all equal to their four 1H candles)", btcH4.length], ["BTC 1H candles for the filter", btcH1.length]];
csv("plan63-sanity.csv", ["Check", "Value"], sanBody);
const skipped = audit.rows.filter((r) => !r.ok);
csv("plan63-data-skipped.csv", ["Coin", "Month", "Reason"], skipped.map((r) => [name(r.coin), MNAME[r.month], r.reason ?? ""]));
writeFileSync(join(OUT, "signals.json"), JSON.stringify(rows));

// ---------- report ----------
const V = (v: string) => rows.filter(VARIANTS.find((x) => x[0] === v)![1]);
const tot = (rs: Row[]) => sum(rs.map((r) => r.result));
const base = tot(rows), worstOpen = openSorted[0], avgOpen = open.length ? sum(open.map((r) => r.floating!)) / open.length : 0;
const simple = [
  `- The baseline (no filter) gave ${rows.length} signals in June, July and November 2026 on ${sanity.coinMonths} coin-months.`,
  `- ${hit.length} of them reached the 1.5% target (${((hit.length / rows.length) * 100).toFixed(2)}%). Each of those counts +1.5%.`,
  `- ${open.length} never reached the target and are still open at ${audit.dataEndUtc} UTC. ${open.length ? `They are all losing: from ${sg(openSorted[openSorted.length - 1].floating!)}% to ${sg(worstOpen.floating!)}%, on average ${sg(avgOpen)}% each (${sg(tot(open))}% together).` : ""}`,
  `- Adding everything up (targets hit plus the open losers), the baseline total is ${sg(base)}% (${sg(sum(rows.map((r) => r.resultFee)))}% after fees).`,
  ...VARIANTS.slice(1).map(([v, ok]) => { const kept = rows.filter(ok), x = rows.filter((r) => !ok(r)), xo = x.filter((r) => !isHit(r)).length, t = tot(kept); return `- ${v} removed ${x.length} signals (${x.length - xo} that hit the target, ${xo} that are still open) and kept ${kept.length}. Total ${sg(t)}%, which is ${t > base ? "higher" : t < base ? "lower" : "the same"} than the baseline by ${Math.abs(t - base).toFixed(2)} points; open losing signals left: ${kept.filter((r) => !isHit(r)).length}.`; }),
  `- No Stop Loss was used anywhere, so every open signal keeps its full floating loss.`,
];
const gapsAfter = sum(audit.rows.filter((r) => r.ok).map((r) => r.h1_gaps_after_month ?? 0)), res1h = hit.filter((r) => r.hitRes === "1H").length;
const skipByCoin = new Map<string, string[]>(); for (const r of skipped) skipByCoin.set(r.coin, [...(skipByCoin.get(r.coin) ?? []), `${MNAME[r.month]} (${r.reason})`]);
const eq = rows.filter((r) => r.h4Close === r.ema50).length;
const emaAll = ema(btcH4.map((c) => c.c), FILTER.emaLen), firstEma = btcH4[FILTER.emaLen - 1].t + H4;
void emaAll;
const md = `# Plan-63 — TEST 1 "BTC market filter" on the CISD 1H / 1m baseline (no Stop Loss, Take Profit 1.5%) — offline study, signals only

Binance spot USDT pairs · entries in June, July and November 2026 (UTC) · every signal followed to DATA_END = ${audit.dataEndUtc} UTC · variants BASE, F1, F2, F3 only · numbers and charts only.

## 0. Plain summary

${simple.join("\n")}

## 1. Variant comparison (all three months)

${section("All")}
F1 = BTC trend (LONG only when the last closed BTC 4H close is above its EMA50, SHORT only when below). F2 = BTC 24h shock pause (LONG blocked when BTC_chg24 <= −3.0%, SHORT blocked when >= +3.0%). F3 = allowed by both.

## 2. By month

${MONTHS.map((m) => `### ${MNAME[m]}\n\n${section(MNAME[m])}`).join("\n")}
### June + July combined

${section("June + July")}
### November alone

${section("November alone")}
## 3. By direction

### LONG

${section("LONG")}
### SHORT

${section("SHORT")}
## 4. What each filter removed

${table(REM_HEAD, remBody)}
## 5. All baseline STILL OPEN signals, worst floating result first

${open.length ? table(OPEN_HEAD, openBody) : "None.\n"}
## 6. Time to Take Profit (TP HIT signals of each variant)

${table(TIME_HEAD, timeBody)}
## 7. Adverse-move risk (number of signals whose largest move against the entry reached the level)

${table(RISK_HEAD, riskBody)}
## 8. Baseline full signal table

${rows.length} rows — plan63-baseline-signals.csv (all requested columns plus BTC 4H close, EMA50 value, CISD level, zone line, last close and results).

## 9. Cancelled and ignored setups (baseline)

Setups are counted in the month where their CISD candle closes.

${table(["Month", ...CAN_HEAD.slice(2)], [...canMonth, canTotal])}
Per coin per month (also in plan63-cancelled-ignored.csv):

${table(CAN_HEAD, canBody)}
## 10. Charts

${Math.min(open.length, 60)} PNG charts, one for every baseline STILL OPEN signal (worst floating result first): Files/plan63/charts/. Contact sheet with 4 charts per page: Files/plan63/plan63-contact-sheet.pdf (${Math.ceil(Math.min(open.length, 60) / 4)} pages). Left panel: the 16 hourly candles before X plus X, yellow CISD LEVEL line, purple zone line. Right panel: BTCUSDT 4H candles of the 10 days before the entry with the EMA50 line and the entry marker.

## 11. Sanity check against Plan-62

${table(["Check", "Value"], sanBody)}
${onlyNew.length || onlyOld.length ? `Signal list differs from Plan-62: ${onlyNew.length} only here, ${onlyOld.length} only in Plan-62.\n${[...onlyNew.map((r) => `- only in Plan-63: ${name(r.coin)} ${r.dir} entry ${ts(r.entryTime)}`), ...onlyOld.map((r) => `- only in Plan-62: ${name(r.coin)} ${r.dir} entry ${ts(r.entryTime)}`)].join("\n")}\n` : `The signal list is identical to Plan-62: all ${rows.length} signals have the same coin, direction, CISD candle, entry time and entry price.\n`}
${changed.length ? `Status changes since Plan-62, all caused only by the later DATA_END (price reached the 1.5% target between 2026-12-19 13:00 UTC and ${audit.dataEndUtc} UTC):\n\n${table(["Coin", "Direction", "Entry time UTC", "Plan-62 status", "Plan-63 status", "TP hit time UTC"], changed.map((r) => [name(r.coin), r.dir, ts(r.entryTime), oldMap.get(key(r))!.status, r.status, ts(r.hitTime)]))}` : `No signal changed status between the Plan-62 DATA_END (2026-12-19 13:00 UTC) and this DATA_END (${audit.dataEndUtc} UTC); only the floating results of the open signals moved with the later last close.\n`}
## 12. Assumptions and data notes

- DATA_END = ${audit.dataEndUtc} UTC (close of the latest fully closed 1H candle when the data was downloaded). "Last close" and floating results use that candle's close.
- Data: ${sanity.coinMonths} of ${audit.rows.length} coin-months loaded and complete (${coins.length} coins requested). Skipped: ${skipped.length ? [...skipByCoin].map(([c, v]) => `${name(c)} — ${v.join("; ")}`).join(" · ") : "none"}.
- The Plan-62 candle files were no longer on disk, so everything was downloaded again from Binance with the unchanged Plan-62 downloader (1H and the 48 hours of 1m before each month from api.binance.com; the monthly 1m files from data.binance.vision). Every file was checked for gaps and valid prices.${gapsAfter ? ` ${gapsAfter} hourly candles are missing on Binance after the entry months (tracking skips those hours).` : " No hourly candle is missing between the entry months and DATA_END."}
- Baseline = the unchanged Plan-62 code (research/plan-62/engine.ts): 8-candle window, >= 5 trend / <= 3 weak pullbacks (body <= 60%, range <= 80% of the trend averages), CISD level = open of the last window candle, zone = X close, first strong 1m candle beyond the zone within 4 hours, TP = entry x 1.015 / x 0.985 (not rounded to tick size), no Stop Loss, no other exit.
- Tracking: 1m candles from the candle after the entry candle to the end of the entry's month, then 1H highs/lows to DATA_END. ${res1h} of the ${hit.length} TP hits were seen on a 1H candle; their hit time is that candle's close, so "Hours to TP" for them can be up to one hour too long.
- Max adverse and favorable moves include the candle that touched the TP (the order inside one candle is unknown).
- BTC filter data: BTCUSDT 1H and exchange 4H candles from ${ts(btcH4[0].t)} UTC (45 days before 1 June 2026) to DATA_END, no gaps. Every 4H candle was checked against its four 1H candles. EMA50 = standard EMA of 4H closes, alpha 2/51, seeded with the average of the first 50 4H closes; first value at ${ts(firstEma)} UTC, so it has ${Math.round((ms(6) - firstEma) / H4)} more 4H candles of warm-up before 1 June.
- BTC values at entry time T use only candles that closed at or before T (a candle closing exactly at T counts). BTC_chg24 = last closed 1H close / the 1H close 24 hours earlier − 1.
- F1 uses strict comparisons; a 4H close exactly equal to the EMA50 would block both directions (${eq} such case${eq === 1 ? "" : "s"}). F2 blocks at exactly −3.0% / +3.0%. The same BTC values are used for BTCUSDT's own signals.
- Filters only remove baseline signals; the kept signals are unchanged (same entry, TP, status and tracking).
- "Max signals open at the same time": a signal is open from its entry time to its TP hit time, or to DATA_END when STILL OPEN; within a split table only that group's signals are counted. "Day with most new signals" = UTC day of the entry time; ties show the earliest day.
- Sums are percentages added over signals (one equal unit per signal), not an account balance. Fees = 0.05% per side, 0.10% per signal.
- Offline study only: no orders, no live bot, Telegram, settings, website, database or package change.
`;
writeFileSync(join(OUT, "plan63-report.md"), md);
console.log(`DATA_END ${audit.dataEndUtc}; coin-months ${sanity.coinMonths}/${audit.rows.length}; ` + VARIANTS.map(([v]) => `${v} ${V(v).length} (${V(v).filter(isHit).length} TP, ${sg(tot(V(v)))}%)`).join("; ") + `; vs Plan-62: +${onlyNew.length} / -${onlyOld.length}, status changes ${changed.length}`);
