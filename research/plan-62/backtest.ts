// Plan-62 backtest: bun backtest.ts <data dir>. Reads the candle files written by fetch.py, writes results/ (report, CSVs, signals.json).
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { runMonth, track, strong, RULES, H1, M1, type Candle, type Dir } from "./engine";

const DATA = process.argv[2] ?? "/tmp/plan62/data", OUT = join(import.meta.dir, "results");
mkdirSync(OUT, { recursive: true });
const audit = JSON.parse(readFileSync(join(DATA, "data-audit.json"), "utf8")) as { dataEnd: number; dataEndUtc: string; rows: { coin: string; month: number; ok: boolean; reason?: string; h1_gaps_after_month?: number; m1?: number; h1_month?: number }[] };
const DATA_END = audit.dataEnd;
const MONTHS = [6, 7, 11], MNAME: Record<number, string> = { 6: "June", 7: "July", 11: "November" };
const ms = (m: number) => Date.UTC(2026, m - 1, 1);
const load = (f: string): Candle[] => readFileSync(join(DATA, f), "utf8").trim().split("\n").map((l) => { const p = l.split(","); return { t: +p[0], o: +p[1], h: +p[2], l: +p[3], c: +p[4] }; });
const ts = (t: number | null) => (t === null ? "" : new Date(t).toISOString().slice(0, 16).replace("T", " "));
const f2 = (x: number | null, d = 2) => (x === null ? "" : x.toFixed(d));
const sg = (x: number, d = 2) => (x >= 0 ? "+" : "") + x.toFixed(d);
const name = (c: string) => c.replace(/USDT$/, "");

type Row = { coin: string; month: number; dir: Dir; xTime: number; level: number; zone: number; entryTime: number; entryIdx: number; entry: number; tp: number; status: "TP HIT" | "STILL OPEN"; hitTime: number | null; hitRes: string | null; hours: number | null; mae: number; mfe: number; floating: number | null; lastClose: number; other: boolean; openBeyond: boolean; trend16: number; result: number; resultFee: number; preMonthSetup: boolean };
const rows: Row[] = [];
type Acc = { expired: number; failed: number; ignored: number; monthEnd: number; signals: number };
const acc = new Map<string, Acc>(); // coin|month
const sanity = { tested: 0, windows: { LONG: 0, SHORT: 0 }, valid: { LONG: 0, SHORT: 0 }, coinMonths: 0, m1: 0 };
let rechecked = 0;

const coins = [...new Set(audit.rows.map((r) => r.coin))];
for (const coin of coins) {
  const okMonths = audit.rows.filter((r) => r.coin === coin && r.ok).map((r) => r.month);
  if (!okMonths.length) continue;
  const h1 = load(`${coin}-1h.csv`);
  if (h1[h1.length - 1].t + H1 !== DATA_END) throw new Error(`${coin}: 1H history does not end at DATA_END`);
  const hIdx = new Map(h1.map((c, i) => [c.t, i]));
  for (const month of okMonths) {
    const start = ms(month), end = ms(month + 1), m1 = load(`${coin}-${String(month).padStart(2, "0")}-1m.csv`);
    if (m1[0].t !== start - RULES.preMs || m1.length !== (end - start + RULES.preMs) / M1) throw new Error(`${coin} ${month}: unexpected 1m file`);
    const run = runMonth(h1, m1, start, end);
    sanity.coinMonths++; sanity.tested += run.tested; sanity.m1 += m1.length;
    for (const d of ["LONG", "SHORT"] as const) { sanity.windows[d] += run.windows[d]; sanity.valid[d] += run.valid[d]; }
    const a: Acc = { expired: 0, failed: 0, ignored: 0, monthEnd: 0, signals: 0 };
    acc.set(`${coin}|${month}`, a);
    for (const s of run.setups) {
      const inMonthSetup = s.t0 >= start;
      const entryIn = s.outcome === "SIGNAL" && s.entryTime! >= start && s.entryTime! < end;
      if (inMonthSetup) {
        if (s.outcome === "EXPIRED") a.expired++; else if (s.outcome === "FAILED") a.failed++; else if (s.outcome === "IGNORED") a.ignored++;
        else if (!entryIn) a.monthEnd++;
      }
      if (!entryIn) continue;
      a.signals++;
      const t = track(s.dir, s.entry!, s.entryIdx!, m1, h1);
      recheck(coin, h1, hIdx, m1, s.dir, s.xTime, s.entryIdx!, s.level, s.zone, t.status === "TP HIT");
      rows.push({ coin, month, dir: s.dir, xTime: s.xTime, level: s.level, zone: s.zone, entryTime: s.entryTime!, entryIdx: s.entryIdx!, entry: s.entry!, tp: t.tp, status: t.status, hitTime: t.hitTime, hitRes: t.hitRes, hours: t.hours, mae: t.mae, mfe: t.mfe, floating: t.floating, lastClose: t.lastClose, other: false, openBeyond: s.openBeyond, trend16: s.trend16, result: t.status === "TP HIT" ? RULES.tpPct : t.floating!, resultFee: (t.status === "TP HIT" ? RULES.tpPct : t.floating!) - RULES.feePct, preMonthSetup: !inMonthSetup });
    }
  }
}

/** Second, separately written derivation of one signal straight from the raw candles; throws on any disagreement. */
function recheck(coin: string, h1: Candle[], hIdx: Map<number, number>, m1: Candle[], dir: Dir, xTime: number, entryIdx: number, level: number, zone: number, hit: boolean) {
  const bad = (why: string) => { throw new Error(`re-check failed: ${coin} ${dir} ${ts(xTime)}: ${why}`); };
  const xi = hIdx.get(xTime)!, L = dir === "LONG", x = h1[xi], w = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => h1[xi - 9 + n]);
  const tr = w.filter((c) => (L ? c.c < c.o : c.c > c.o)), pb = w.filter((c) => (L ? c.c > c.o : c.c < c.o));
  if (tr.length < 5 || pb.length > 3) bad("trend count");
  let sb = 0, sr = 0; for (const c of tr) { sb += Math.abs(c.o - c.c); sr += c.h - c.l; }
  for (const c of pb) if (Math.abs(c.o - c.c) > 0.6 * (sb / tr.length) || c.h - c.l > 0.8 * (sr / tr.length)) bad("weak pullback");
  if (L ? !(w[7].c < w[7].o && w[7].c < w[0].o) : !(w[7].c > w[7].o && w[7].c > w[0].o)) bad("last candle / net move");
  if (w[7].o !== level || x.c !== zone || (L ? !(x.c > x.o && x.c > level) : !(x.c < x.o && x.c < level))) bad("CISD candle");
  const first = (xTime + H1 - m1[0].t) / M1, e = m1[entryIdx];
  if (entryIdx < first || e.t + M1 > xTime + H1 + 4 * H1) bad("entry outside the 4 hours");
  for (let k = first; k <= entryIdx; k++) {
    const c = m1[k]; let s = 0; for (let j = k - 10; j < k; j++) s += Math.abs(m1[j].c - m1[j].o);
    const b = Math.abs(c.c - c.o), q = (L ? c.c > c.o : c.c < c.o) && c.h > c.l && b >= 0.6 * (c.h - c.l) && b >= 1.2 * (s / 10) && (L ? c.c > zone : c.c < zone);
    if (q !== (k === entryIdx)) bad("entry is not the first strong candle beyond the zone line");
    if (q !== (strong(m1, k, dir) && (L ? c.c > zone : c.c < zone))) bad("strong-candle rule");
  }
  for (let i = xi + 1; h1[i].t + H1 <= e.t; i++) if (L ? h1[i].c < level : h1[i].c > level) bad("1H close beyond the CISD level before entry");
  // TP: 1m for the rest of the entry hour, then hourly highs/lows only
  const tp = L ? e.c * 1.015 : e.c * 0.985, touch = (c: Candle) => (L ? c.h >= tp - 1e-9 * tp : c.l <= tp + 1e-9 * tp);
  const hourEnd = Math.floor(e.t / H1) * H1 + H1; let got = false;
  for (let k = entryIdx + 1; k < m1.length && m1[k].t < hourEnd; k++) if (touch(m1[k])) got = true;
  for (let i = hIdx.get(hourEnd) ?? h1.length; i < h1.length; i++) if (touch(h1[i])) got = true;
  if (got !== hit) bad("TP status");
  rechecked++;
}

rows.sort((a, b) => a.entryTime - b.entryTime || a.coin.localeCompare(b.coin));
for (const r of rows) r.other = rows.some((o) => o !== r && o.coin === r.coin && o.entryTime < r.entryTime && (o.hitTime === null || o.hitTime > r.entryTime));

// ---------- tables ----------
const table = (head: string[], body: (string | number)[][]) => `| ${head.join(" | ")} |\n|${head.map(() => "---").join("|")}|\n${body.map((r) => `| ${r.join(" | ")} |`).join("\n")}\n`;
const csv = (file: string, head: string[], body: (string | number)[][]) => writeFileSync(join(OUT, file), [head, ...body].map((r) => r.map((x) => (/[",\n]/.test(String(x)) ? `"${String(x).replace(/"/g, '""')}"` : x)).join(",")).join("\n") + "\n");
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const SUM_HEAD = ["Group", "Total signals", "LONG", "SHORT", "TP HIT", "STILL OPEN", "TP hit rate"];
const sline = (label: string, rs: Row[]) => { const tp = rs.filter((r) => r.status === "TP HIT").length; return [label, rs.length, rs.filter((r) => r.dir === "LONG").length, rs.filter((r) => r.dir === "SHORT").length, tp, rs.length - tp, rs.length ? ((tp / rs.length) * 100).toFixed(2) + "%" : "n/a"]; };
const summary = (rs: Row[]) => {
  const out: (string | number)[][] = [sline("Overall", rs)];
  for (const m of MONTHS) out.push(sline(MNAME[m], rs.filter((r) => r.month === m)));
  for (const d of ["LONG", "SHORT"]) out.push(sline(d, rs.filter((r) => r.dir === d)));
  return out;
};
const perCoin = (rs: Row[]) => coins.filter((c) => rs.some((r) => r.coin === c)).map((c) => sline(name(c), rs.filter((r) => r.coin === c)));
const MTM_HEAD = ["Group", "Signals", "Sum of results % (no fees)", "Average per signal %", "Sum with fees %", "Average per signal with fees %"];
const mline = (label: string, rs: Row[]) => [label, rs.length, sg(sum(rs.map((r) => r.result))), rs.length ? sg(sum(rs.map((r) => r.result)) / rs.length, 3) : "n/a", sg(sum(rs.map((r) => r.resultFee))), rs.length ? sg(sum(rs.map((r) => r.resultFee)) / rs.length, 3) : "n/a"];
const mtm = (rs: Row[]) => [mline("All signals", rs), mline("TP HIT", rs.filter((r) => r.status === "TP HIT")), mline("STILL OPEN", rs.filter((r) => r.status === "STILL OPEN")), ...MONTHS.map((m) => mline(MNAME[m], rs.filter((r) => r.month === m))), mline("LONG", rs.filter((r) => r.dir === "LONG")), mline("SHORT", rs.filter((r) => r.dir === "SHORT"))];

const hit = rows.filter((r) => r.status === "TP HIT"), open = rows.filter((r) => r.status === "STILL OPEN");
const strict = rows.filter((r) => r.openBeyond && r.trend16 >= 12);

// 1. signals
const SIG_HEAD = ["#", "Coin", "Direction", "1H CISD candle time UTC", "Entry time UTC", "Entry price", "TP price", "Status", "TP hit time UTC", "Hours to TP", "Max adverse move %", "Max favorable move %", "Floating result % at DATA_END", "Another signal on same coin open at entry", "CISD candle opened at or beyond the CISD level", "Trend candles in previous 16"];
const sigBody = rows.map((r, i) => [i + 1, name(r.coin), r.dir, ts(r.xTime), ts(r.entryTime), r.entry, r.tp, r.status, ts(r.hitTime), f2(r.hours), f2(r.mae), f2(r.mfe), r.floating === null ? "" : sg(r.floating), r.other ? "Y" : "N", r.openBeyond ? "Y" : "N", r.trend16]);
csv("plan62-signals.csv", [...SIG_HEAD, "CISD level", "Zone line", "Last close at DATA_END", "TP hit seen on", "Result % (no fees)", "Result % (with fees)", "Entry month", "Setup began before the month"], rows.map((r, i) => [...sigBody[i], r.level, r.zone, r.lastClose, r.hitRes ?? "", f2(r.result, 4), f2(r.resultFee, 4), MNAME[r.month], r.preMonthSetup ? "Y" : "N"]));
// 2. summary
csv("plan62-summary.csv", SUM_HEAD, [...summary(rows), ...perCoin(rows)]);
// 3. time to TP
const hrs = hit.map((r) => r.hours!).sort((a, b) => a - b);
const median = hrs.length ? (hrs.length % 2 ? hrs[(hrs.length - 1) / 2] : (hrs[hrs.length / 2 - 1] + hrs[hrs.length / 2]) / 2) : null;
const within = (h: number) => hrs.filter((x) => x <= h).length;
const timeBody: (string | number)[][] = [["TP HIT signals", hit.length], ["Median hours to TP", f2(median)], ["Average hours to TP", hrs.length ? f2(sum(hrs) / hrs.length) : ""], ["Hit within 1 hour", within(1)], ["Hit within 4 hours (cumulative)", within(4)], ["Hit within 24 hours (cumulative)", within(24)], ["Hit within 7 days (cumulative)", within(168)], ["Hit later than 7 days", hrs.length - within(168)],
  ["— separate bands: up to 1 hour", within(1)], ["— over 1 to 4 hours", within(4) - within(1)], ["— over 4 to 24 hours", within(24) - within(4)], ["— over 24 hours to 7 days", within(168) - within(24)], ["— later than 7 days", hrs.length - within(168)]];
csv("plan62-time-to-tp.csv", ["Measure", "Value"], timeBody);
// 4. risk
const RISK_HEAD = ["Group", "Signals", "Worst max adverse move %", "Average max adverse move %", "Adverse >= 2%", "Adverse >= 5%", "Adverse >= 10%", "Adverse >= 20%"];
const rline = (label: string, rs: Row[]) => [label, rs.length, rs.length ? f2(Math.max(...rs.map((r) => r.mae))) : "n/a", rs.length ? f2(sum(rs.map((r) => r.mae)) / rs.length) : "n/a", ...[2, 5, 10, 20].map((x) => rs.filter((r) => r.mae >= x).length)];
const riskBody = [rline("All signals", rows), rline("TP HIT", hit), rline("STILL OPEN", open)];
csv("plan62-risk.csv", RISK_HEAD, riskBody);
const worst = rows.length ? rows.reduce((a, b) => (b.mae > a.mae ? b : a)) : null;
// 5. mark to market
csv("plan62-mark-to-market.csv", MTM_HEAD, mtm(rows));
// 6. strict view
csv("plan62-strict-view.csv", [...SUM_HEAD, ...MTM_HEAD.slice(2)], [...summary(strict), ...perCoin(strict)].map((l) => { const lab = String(l[0]); const rs = lab === "Overall" ? strict : MONTHS.find((m) => MNAME[m] === lab) ? strict.filter((r) => MNAME[r.month] === lab) : lab === "LONG" || lab === "SHORT" ? strict.filter((r) => r.dir === lab) : strict.filter((r) => name(r.coin) === lab); return [...l, ...mline("", rs).slice(2)]; }));
// 7. open list
const openSorted = [...open].sort((a, b) => a.floating! - b.floating!);
const OPEN_HEAD = ["Coin", "Direction", "Entry time UTC", "Entry price", "Last close", "Floating %", "Max adverse move %"];
const openBody = openSorted.map((r) => [name(r.coin), r.dir, ts(r.entryTime), r.entry, r.lastClose, sg(r.floating!), f2(r.mae)]);
csv("plan62-still-open.csv", OPEN_HEAD, openBody);
// 8. cancelled / ignored
const CAN_HEAD = ["Coin", "Month", "Signals (entry in month)", "Cancelled: expired after 4 hours", "Cancelled: 1H close beyond CISD level", "Ignored (earlier same-direction setup still waiting)", "Setup still waiting when the month ended"];
const canBody: (string | number)[][] = [];
for (const c of coins) for (const m of MONTHS) { const a = acc.get(`${c}|${m}`); if (a) canBody.push([name(c), MNAME[m], a.signals, a.expired, a.failed, a.ignored, a.monthEnd]); }
csv("plan62-cancelled-ignored.csv", CAN_HEAD, canBody);
const canMonth = MONTHS.map((m) => { const xs = [...acc].filter(([k]) => k.endsWith(`|${m}`)).map(([, a]) => a); return [MNAME[m], sum(xs.map((a) => a.signals)), sum(xs.map((a) => a.expired)), sum(xs.map((a) => a.failed)), sum(xs.map((a) => a.ignored)), sum(xs.map((a) => a.monthEnd))]; });
const canTotal = ["All three months", ...[1, 2, 3, 4, 5].map((i) => sum(canMonth.map((r) => r[i] as number)))];
const canCoin = coins.filter((c) => MONTHS.some((m) => acc.has(`${c}|${m}`))).map((c) => { const xs = MONTHS.map((m) => acc.get(`${c}|${m}`)).filter(Boolean) as Acc[]; return [name(c), sum(xs.map((a) => a.signals)), sum(xs.map((a) => a.expired)), sum(xs.map((a) => a.failed)), sum(xs.map((a) => a.ignored)), sum(xs.map((a) => a.monthEnd))]; });
// 10. sanity
const sanBody: (string | number)[][] = [["Coin-months tested", sanity.coinMonths], ["1H candles tested as candidate CISD candle (closing inside the months)", sanity.tested], ["Windows that passed the 8-candle trend rule — LONG (bearish trend)", sanity.windows.LONG], ["Windows that passed the 8-candle trend rule — SHORT (bullish trend)", sanity.windows.SHORT], ["Of those, with a valid CISD candle — LONG", sanity.valid.LONG], ["Of those, with a valid CISD candle — SHORT", sanity.valid.SHORT], ["1m candles loaded (months + 48 hours before each)", sanity.m1], ["Signals re-derived separately from raw candles", rechecked]];
csv("plan62-sanity.csv", ["Check", "Count"], sanBody);
const skipped = audit.rows.filter((r) => !r.ok);
csv("plan62-data-skipped.csv", ["Coin", "Month", "Reason"], skipped.map((r) => [name(r.coin), MNAME[r.month], r.reason ?? ""]));
writeFileSync(join(OUT, "signals.json"), JSON.stringify(rows));

// ---------- report ----------
const preCount = rows.filter((r) => r.preMonthSetup).length, res1h = hit.filter((r) => r.hitRes === "1H").length, gapsAfter = sum(audit.rows.filter((r) => r.ok).map((r) => r.h1_gaps_after_month ?? 0));
const CHART_MAX = 200;
const skipByCoin = new Map<string, string[]>(); for (const r of skipped) skipByCoin.set(r.coin, [...(skipByCoin.get(r.coin) ?? []), `${MNAME[r.month]} (${r.reason})`]);
let md = `# Plan-62 — CISD 1H / 1m strategy (original PDF, LONG and SHORT), no Stop Loss, Take Profit 1.5% (offline study, signals only)

Binance spot USDT pairs · entries in June, July and November 2026 (UTC) · every signal followed to DATA_END = ${audit.dataEndUtc} UTC (close of the latest fully closed 1H candle when the data was downloaded) · numbers and charts only.

Data: ${sanity.coinMonths} of ${audit.rows.length} coin-months loaded and complete (${coins.length} coins requested). Skipped: ${skipped.length ? [...skipByCoin].map(([c, v]) => `${name(c)} — ${v.join("; ")}`).join(" · ") : "none"}.

## 1. Signal table

${rows.length < 300 ? table(SIG_HEAD, sigBody) : `${rows.length} signals — 300 rows or more, so the full table is in plan62-signals.csv only.\n`}
Full table with extra columns (CISD level, zone line, last close, results with and without fees): plan62-signals.csv

## 2. Summary

${table(SUM_HEAD, summary(rows))}
Per coin (coins with at least one signal):

${table(SUM_HEAD, perCoin(rows))}
## 3. Time to Take Profit (TP HIT signals only)

${table(["Measure", "Value"], timeBody)}
## 4. Risk picture of having no Stop Loss

${table(RISK_HEAD, riskBody)}
${worst ? `Worst single adverse move: ${name(worst.coin)} ${worst.dir}, entry ${ts(worst.entryTime)} UTC at ${worst.entry}, ${f2(worst.mae)}% against the entry (${worst.status}).` : ""}

## 5. Mark-to-market total (TP HIT = +1.5%, STILL OPEN = floating % at DATA_END; fees = 0.05% per side, 0.10% per signal)

${table(MTM_HEAD, mtm(rows))}
## 6. Second view (information only): signals where the CISD candle opened at or beyond the CISD level AND the previous 16 candles hold 12 or more trend candles

${strict.length} of ${rows.length} signals meet both conditions (${rows.filter((r) => r.openBeyond).length} meet the first, ${rows.filter((r) => r.trend16 >= 12).length} the second).

${table(SUM_HEAD, summary(strict))}
${strict.length ? "Per coin:\n\n" + table(SUM_HEAD, perCoin(strict)) : ""}
${table(MTM_HEAD, mtm(strict))}
## 7. STILL OPEN signals, worst floating result first

${open.length ? (open.length <= 300 ? table(OPEN_HEAD, openBody) : `${open.length} open signals — see plan62-still-open.csv.\n`) : "None.\n"}
## 8. Cancelled and ignored setups

Setups are counted in the month where their CISD candle closes.

${table(["Month", ...CAN_HEAD.slice(2)], [...canMonth, canTotal])}
Per coin (all three months together; per coin per month is in plan62-cancelled-ignored.csv):

${table(["Coin", ...CAN_HEAD.slice(2)], canCoin)}
## 9. Charts

CHARTS_PLACEHOLDER

## 10. Sanity check

${table(["Check", "Count"], sanBody)}
## 11. Assumptions and data notes

- DATA_END = ${audit.dataEndUtc} UTC. The last candle used is the 1H candle that closed at that time; "last close" and floating results use its close.
- Sources: 1H candles and the 1m candles of the 48 hours before each month from api.binance.com; the 1m candles of June, July and November from the official data.binance.vision monthly archives. Every file was checked for gaps and valid prices.${gapsAfter ? ` ${gapsAfter} hourly candles are missing on Binance after the entry months (tracking skips those hours).` : " No hourly candle is missing between the entry months and DATA_END."}
- Tracking: 1m candles from the candle after the entry candle to the end of the entry's month (already downloaded), then 1H highs/lows to DATA_END. ${res1h} of the ${hit.length} TP hits were seen on a 1H candle; their hit time is that candle's close, so "Hours to TP" for them can be up to one hour too long.
- Max adverse and max favorable moves include the candle that touched the TP (the order inside one candle is unknown), so the adverse move can be slightly overstated and the favorable move is at least 1.5% for TP HIT signals. An adverse move of 0 means price never went against the entry.
- Entry time = close time of the entry candle; a signal belongs to the month of that time. An entry candle closing exactly at 00:00 of the next month belongs to the next month.
- Setups whose CISD candle closed in the last hours before a month began can still enter inside the month: ${preCount} of the ${rows.length} signals are such setups. To find them, the rules were also run on the 48 hours before each month.
- "Setup still waiting when the month ended" = CISD candle inside the month, no entry and no cancellation before the month ended; June ones that entered in July are counted as July signals, others are not signals of this study.
- "Ignored" = a new valid CISD candle while an earlier setup of the same coin and direction was still waiting for its entry. An open signal never blocks a new setup.
- Weak pullback candle: body <= 60% of the average trend body AND range <= 80% of the average trend range, as written in Plan-62. Candles with close = open are neither bullish nor bearish. Closed candles only.
- Entry candle: first 1m candle after the 1H close with body >= 60% of its range, body >= 1.2 x the average body of the previous 10 closed 1m candles, closing in the signal direction and beyond the zone line; entry price = its close. The 4 hours end at the 1H close four hours after the CISD candle's close.
- TP price = entry x 1.015 (LONG) or x 0.985 (SHORT), not rounded to the coin's tick size. No Stop Loss, no other exit.
- Every signal was derived a second time by separately written code from the raw candles (${rechecked} of ${rows.length} agree), and again by the chart script.
- Offline study only: no orders, no live bot, Telegram, settings, website, database or package change.
`;
writeFileSync(join(OUT, "plan62-report.md"), md);
console.log(`DATA_END ${audit.dataEndUtc}; coin-months ${sanity.coinMonths}/${audit.rows.length}; signals ${rows.length} (LONG ${rows.filter((r) => r.dir === "LONG").length}, SHORT ${rows.filter((r) => r.dir === "SHORT").length}); TP HIT ${hit.length}; STILL OPEN ${open.length}; re-checked ${rechecked}; strict ${strict.length}`);
