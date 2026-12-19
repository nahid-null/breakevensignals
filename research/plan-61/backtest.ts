// Plan-61 — CISD Reversal Strategy, five variants, 20 spot coins, 1 Jan - 18 Dec 2026. Reuses the Plan-60 rules (../plan-60/engine.ts) unchanged.
// Usage: python3 fetch.py /tmp/plan61/data && bun backtest.ts /tmp/plan61/data
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { runCoin, RULES, type Candle, type Dir, type Setup } from "../plan-60/engine";
import { COSTS, costR, VARIANTS, verdict, wilson } from "./variants";

const DATA = process.argv[2] ?? "/tmp/plan61/data", OUT = join(import.meta.dir, "results");
const H = 3_600_000, M = 60_000, START = Date.UTC(2026, 0, 1), END = Date.UTC(2026, 11, 19);
const MN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"], HL = [6, 7, 11];
type Audit = { coin: string; ok: boolean; reason?: string; group: string; spare?: boolean };
const audit: Audit[] = JSON.parse(readFileSync(join(DATA, "data-audit.json"), "utf8"));
function load(f: string): Candle[] {
  const out: Candle[] = [];
  for (const l of readFileSync(join(DATA, f), "utf8").split("\n")) { if (!l) continue; const p = l.split(","); out.push({ t: +p[0], o: +p[1], h: +p[2], l: +p[3], c: +p[4] }); }
  return out;
}
const ts = (t?: number | null) => (t == null ? "" : new Date(t).toISOString().slice(0, 16).replace("T", " "));
const f2 = (x: number) => (x >= 0 ? "+" : "") + x.toFixed(2);

type Row = Setup & { variant: string; coin: string; month: number; reason: string; slipR: number };
const rows: Row[] = [], rejects: Record<string, Record<string, number>> = {}, windows: Record<string, { LONG: number; SHORT: number }> = {};
let tested = 0, checked = 0, h1Total = 0, m1Total = 0;
for (const a of audit) {
  if (!a.ok) continue;
  const h1 = load(`${a.coin}-1h.csv`), m1 = load(`${a.coin}-1m.csv`);
  if (h1.some((c, i) => c.t !== h1[0].t + i * H) || m1.some((c, i) => c.t !== START + i * M) || h1[0].t !== Date.UTC(2025, 11, 1) || h1[h1.length - 1].t + H !== END || m1[m1.length - 1].t + M !== END) throw new Error("Data mismatch " + a.coin);
  h1Total += h1.length - 744; m1Total += m1.length;
  const mi = (t: number) => (t - START) / M;
  for (const v of VARIANTS) {
    const res = runCoin(h1, m1, [[START, END]], { bodyMult: v.bodyMult, minRiskPct: v.minRiskPct });
    if (v.id === "A") tested += res.tested;
    windows[v.id] ??= { LONG: 0, SHORT: 0 }; windows[v.id].LONG += res.windows.LONG; windows[v.id].SHORT += res.windows.SHORT;
    rejects[v.id] ??= {}; for (const [k, n] of Object.entries(res.rejects)) rejects[v.id][k] = (rejects[v.id][k] ?? 0) + n;
    // Independent re-check of every setup against the raw candles (written separately from the engine's functions).
    let lastExit = -Infinity;
    for (const s of [...res.setups].sort((x, y) => x.statusTime - y.statusTime || x.trigger - y.trigger)) {
      const id = `${v.id} ${a.coin} ${s.dir} ${ts(s.trigger)}`, up = s.dir === "LONG", xi = h1.findIndex((c) => c.t === s.trigger), x = h1[xi], w = h1.slice(xi - 16, xi);
      const isTrend = (c: Candle) => (up ? c.c < c.o : c.c > c.o), isCounter = (c: Candle) => (up ? c.c > c.o : c.c < c.o);
      const tr = w.filter(isTrend), co = w.filter(isCounter), avg = tr.reduce((q, c) => q + Math.abs(c.o - c.c), 0) / tr.length;
      if (x.t < START || w.length !== 16 || tr.length < 12 || !co.length || co.some((c) => Math.abs(c.o - c.c) >= v.bodyMult * avg) || !isTrend(w[15]) || !isCounter(x) || co[co.length - 1].o !== s.level || !(up ? x.c > s.level : x.c < s.level) || s.zone !== x.c) throw new Error("audit: 1H setup " + id);
      const k0 = mi(x.t + H), qualifies = (k: number) => { const c = m1[k], p = m1[k - 1], rg = c.h - c.l; if (!(rg > p.h - p.l)) return null;
        const share = up ? (c.h - Math.max(c.l, x.c)) / rg : (Math.min(c.h, x.c) - c.l) / rg; if (!(up ? c.c > x.c : c.c < x.c) || share < 0.8 - 1e-12) return null;
        const sl = up ? (c.l < Math.min(c.o, c.c) ? c.l : p.l) : (c.h > Math.max(c.o, c.c) ? c.h : p.h); return (up ? c.c > sl : c.c < sl) ? sl : null; };
      const broke = (k: number) => (up ? m1[k].l < x.l : m1[k].h > x.h);
      const hasEntry = s.status === "TRADE" || s.status.startsWith("SKIPPED"), endK = hasEntry || s.status.startsWith("CANCELLED") ? mi(s.statusTime) - 1 : Math.min(k0 + 1440, m1.length);
      for (let k = k0; k < endK; k++) if (broke(k) || qualifies(k) != null) throw new Error("audit: earlier event " + id);
      if (s.status.startsWith("CANCELLED") && !broke(endK)) throw new Error("audit: cancel " + id);
      if (s.status.startsWith("EXPIRED") && s.statusTime !== x.t + H + 86_400_000) throw new Error("audit: expiry " + id);
      if (s.status.startsWith("DATA END") && !(k0 + 1440 > m1.length)) throw new Error("audit: data end " + id);
      let reason: string = s.status, slipR = 0;
      if (hasEntry) {
        if (broke(endK) || qualifies(endK) == null || endK - k0 >= 1440) throw new Error("audit: entry candle " + id);
        const e = m1[endK], sl = qualifies(endK)!, riskPct = (100 * Math.abs(e.c - sl)) / e.c;
        if (s.status === "SKIPPED: SL distance below the minimum") { if (!(riskPct < v.minRiskPct) || s.entry !== e.c || s.sl !== sl) throw new Error("audit: filter " + id); reason = `SKIPPED: SL distance below ${v.minRiskPct.toFixed(2)}%`; }
        else if (riskPct < v.minRiskPct) throw new Error("audit: filter missed " + id);
        else if (s.status.startsWith("SKIPPED")) { if (!(s.statusTime <= lastExit)) throw new Error("audit: overlap skip " + id); }
        else {
          if (s.entry !== e.c || s.sl !== sl || Math.abs(s.tp! - (e.c + 10 * (e.c - sl))) > 1e-9 * e.c || !(s.entryTime! > lastExit)) throw new Error("audit: levels/overlap " + id);
          let r = "OPEN", exit: number | null = null;
          for (let k = endK + 1; k < m1.length; k++) { const c = m1[k]; if (up ? c.l <= sl : c.h >= sl) { r = "SL"; exit = c.t + M; break; } if (up ? c.h >= s.tp! : c.l <= s.tp!) { r = "TP"; exit = c.t + M; break; } }
          if (r !== s.result || exit !== s.exitTime) throw new Error("audit: outcome " + id);
          if (r !== "OPEN" && Math.abs(s.feeR! - costR(COSTS.feePerSide, e.c, sl)) > 1e-9) throw new Error("audit: fee " + id);
          slipR = r === "OPEN" ? 0 : costR(COSTS.slippagePerSide, e.c, sl);
          lastExit = exit ?? Infinity;
        }
      }
      rows.push({ ...s, variant: v.id, coin: a.coin, month: new Date(s.trigger).getUTCMonth() + 1, reason, slipR });
      checked++;
    }
  }
}

function stats(all: Row[]) {
  const s = all.filter((r) => r.status === "TRADE").sort((a, b) => a.entryTime! - b.entryTime! || a.coin.localeCompare(b.coin));
  const tp = s.filter((x) => x.result === "TP").length, sl = s.filter((x) => x.result === "SL").length, open = s.length - tp - sl;
  let streak = 0, worst = 0;
  for (const x of s) { if (x.result === "SL") worst = Math.max(worst, ++streak); else if (x.result === "TP") streak = 0; }
  const total = RULES.rr * tp - sl, fee = s.reduce((q, x) => q + x.feeR!, 0), slip = s.reduce((q, x) => q + x.slipR, 0);
  return { setups: all.length, signals: s.length, tp, sl, open, win: tp + sl ? (100 * tp) / (tp + sl) : null, total, netFee: total - fee, netStress: total - fee - slip,
    pf: sl ? (RULES.rr * tp) / sl : null, worst, risk: s.length ? s.reduce((q, x) => q + x.riskPct!, 0) / s.length : null, trades: s };
}
const HEAD = ["Setups", "Signals", "TP", "SL", "Unresolved", "Win rate", "Total R (no fees)", "Net R (fees)", "Net R (stressed)", "Profit factor", "Longest losing streak", "Average risk %"];
const cellsOf = (x: ReturnType<typeof stats>) => [x.setups, x.signals, x.tp, x.sl, x.open, x.win == null ? "–" : x.win.toFixed(2) + "%", f2(x.total), f2(x.netFee), f2(x.netStress), x.pf == null ? "–" : x.pf.toFixed(2), x.worst, x.risk == null ? "–" : x.risk.toFixed(3) + "%"];
type G = [string, Row[]];
const table = (first: string, groups: G[]) => [`| ${[first, ...HEAD].join(" | ")} |`, `|${"---|".repeat(HEAD.length + 1)}`, ...groups.map(([n, g]) => `| ${[n, ...cellsOf(stats(g))].join(" | ")} |`)].join("\n");
const of = (v: string) => rows.filter((r) => r.variant === v);
const COINS = audit.filter((a) => a.ok).map((a) => a.coin);
const months = (rs: Row[]): G[] => MN.map((n, i) => [HL.includes(i + 1) ? `**${n}**` : n, rs.filter((r) => r.month === i + 1)]);
const coins = (rs: Row[]): G[] => COINS.map((c) => [c.replace("USDT", ""), rs.filter((r) => r.coin === c)] as G).filter(([, g]) => g.some((r) => r.status === "TRADE"));
const dirs = (rs: Row[]): G[] => (["LONG", "SHORT"] as Dir[]).map((d) => [d, rs.filter((r) => r.dir === d)]);
const halves = (rs: Row[]): G[] => [["January–June", rs.filter((r) => r.month <= 6)], ["July–December", rs.filter((r) => r.month > 6)]];
const highlighted = (rs: Row[]): G[] => [["June + July + November", rs.filter((r) => HL.includes(r.month))], ["The other nine months", rs.filter((r) => !HL.includes(r.month))]];

const tradeHead = ["#", "Coin", "Direction", "1H trigger time (UTC)", "Entry time (UTC)", "Entry", "SL", "TP", "SL distance %", "Result", "Exit time (UTC)", "R", "R after fees", "R stressed"];
const tradeCells = (t: Row, i: number) => [i + 1, t.coin, t.dir, ts(t.trigger), ts(t.entryTime), t.entry, t.sl, Number(t.tp!.toPrecision(10)), t.riskPct!.toFixed(4), t.result === "OPEN" ? "UNRESOLVED" : t.result, ts(t.exitTime),
  t.result === "OPEN" ? "" : f2(t.r!), t.result === "OPEN" ? "" : f2(t.r! - t.feeR!), t.result === "OPEN" ? "" : f2(t.r! - t.feeR! - t.slipR)];
const skipCounts = (rs: Row[]) => { const sk = rs.filter((r) => r.status !== "TRADE"), reasons = [...new Set(sk.map((r) => r.reason))].sort();
  return ["| Reason | LONG | SHORT | Total |", "|---|---|---|---|", ...reasons.map((x) => { const g = sk.filter((r) => r.reason === x); return `| ${x} | ${g.filter((r) => r.dir === "LONG").length} | ${g.filter((r) => r.dir === "SHORT").length} | ${g.length} |`; }),
    `| **All setups not traded** | ${sk.filter((r) => r.dir === "LONG").length} | ${sk.filter((r) => r.dir === "SHORT").length} | ${sk.length} |`].join("\n"); };
const rejTable = (v: string) => ["| 1H check that failed (windows with 12+ trend candles only) | Count |", "|---|---|", ...Object.entries(rejects[v]).sort((a, b) => b[1] - a[1]).map(([k, n]) => `| ${k} | ${n.toLocaleString("en-US")} |`)].join("\n");

// Plan-60 consistency: variant A on the 10 old coins, June/July/November triggers, against the saved Plan-60 trade list.
const p60 = join(import.meta.dir, "../plan-60/results/plan60-trades.csv");
let p60Note = "Plan-60 trade list not found; consistency not checked.";
if (existsSync(p60)) {
  const old = readFileSync(p60, "utf8").trim().split("\n").slice(1).map((l) => l.split(",")).map((p) => [p[1], p[2], p[3], p[4], p[9]].join("|")).sort();
  const oldCoins = new Set(audit.filter((a) => a.group === "old").map((a) => a.coin));
  const now = of("A").filter((r) => r.status === "TRADE" && oldCoins.has(r.coin) && HL.includes(r.month)).map((r) => [r.coin, r.dir, ts(r.trigger), ts(r.entryTime), r.result].join("|")).sort();
  p60Note = JSON.stringify(old) === JSON.stringify(now) ? `Variant A reproduces all ${old.length} Plan-60 trades (same coin, direction, trigger, entry time and result) on the 10 old coins in June, July and November.`
    : `Variant A on the 10 old coins in June, July and November gives ${now.length} trades against Plan-60's ${old.length}; only in Plan-60: ${old.filter((x) => !now.includes(x)).join("; ") || "none"}; only here: ${now.filter((x) => !old.includes(x)).join("; ") || "none"}.`;
}
const bad = audit.filter((a) => !a.ok), spare = audit.filter((a) => a.ok && a.spare);
const st = Object.fromEntries(VARIANTS.map((v) => [v.id, stats(of(v.id))]));
const stat3 = ["| Variant | Trades (closed) | Break-even win rate 1:10 | Win rate | 95% Wilson interval | Verdict |", "|---|---|---|---|---|---|", ...VARIANTS.map((v) => { const s = st[v.id], n = s.tp + s.sl, ci = wilson(s.tp, n);
  return `| ${v.id} | ${s.signals} (${n}) | 9.09% | ${s.win == null ? "–" : s.win.toFixed(2) + "%"} | ${ci ? `${ci[0].toFixed(2)}% – ${ci[1].toFixed(2)}%` : "–"} | ${verdict(n, s.netFee, s.netStress, s.total)} |`; })].join("\n");

const md = `# Plan-61 — CISD Reversal Strategy, five variants, 20 coins, 1 January – 18 December 2026 (offline study)

Binance spot USDT pairs · ${COINS.length} coins (${COINS.map((c) => c.replace("USDT", "")).join(", ")}) · 1H triggers from 1 January to 18 December 2026 (UTC) · LONG and SHORT · Take Profit 1:10 · break-even win rate 9.09% before costs

Data tested: ${COINS.length} coins complete, no gaps (${h1Total.toLocaleString("en-US")} hourly and ${m1Total.toLocaleString("en-US")} one-minute candles; full 1m history was downloaded, not only 24 hours per trigger).${bad.length ? " Not tested: " + bad.map((b) => `${b.coin} (${b.reason})`).join("; ") + "." : " No coin or month is missing."}${spare.length ? " Swapped in: " + spare.map((s) => s.coin).join(", ") + "." : " No coin had to be swapped."}

Costs: "fees" = 0.05% per side; "stressed" = 0.05% fees + 0.03% slippage per side; each converted to R with the trade's own risk.

## 1. Variant comparison

${table("Variant", VARIANTS.map((v) => [`${v.id} — ${v.label}`, of(v.id)]))}

${VARIANTS.map((v) => `## 2${v.id}. Variant ${v.id} — ${v.label}

Per month (by 1H trigger time; June, July and November in bold):

${table("Month", months(of(v.id)))}

${table("Group", highlighted(of(v.id)))}

Per coin (coins with at least one signal):

${table("Coin", coins(of(v.id)))}

LONG vs SHORT:

${table("Direction", dirs(of(v.id)))}`).join("\n\n")}

## 3. Statistics

${stat3}

The verdict line uses closed trades (TP + SL): fewer than 30 = "sample too small to judge".

## 4. In-sample check: January–June vs July–December

${VARIANTS.map((v) => `Variant ${v.id}:\n\n${table("Half", halves(of(v.id)))}`).join("\n\n")}

## 5. Skipped setups and 1H failure reasons

${VARIANTS.map((v) => `Variant ${v.id} — setups found but not traded:\n\n${skipCounts(of(v.id))}`).join("\n\n")}

${["A", "C"].map((v) => `Variant ${v} — hourly candles that were not a setup: of ${(2 * tested).toLocaleString("en-US")} checks (${tested.toLocaleString("en-US")} hourly candles x 2 directions), ${(windows[v].LONG + windows[v].SHORT).toLocaleString("en-US")} had 12 or more trend candles in the 16 before them (${windows[v].LONG.toLocaleString("en-US")} downtrend, ${windows[v].SHORT.toLocaleString("en-US")} uptrend). ${of(v).length} became setups; the rest failed at the first check below:\n\n${rejTable(v)}`).join("\n\n")}

## 6. Trade lists

${VARIANTS.map((v) => { const t = st[v.id].trades; return `Variant ${v.id} — ${t.length} trades` + (t.length > 60 ? `: longer than 60, see plan61-trades-${v.id}.csv.` : `:\n\n| ${tradeHead.join(" | ")} |\n|${"---|".repeat(tradeHead.length)}\n${t.map((x, i) => `| ${tradeCells(x, i).join(" | ")} |`).join("\n")}`); }).join("\n\n")}

## 7. Assumptions

- Everything not listed here is exactly as in Plan-60 (same rule code, research/plan-60/engine.ts): window, candle colour, small-body definition, CISD level, trigger, 1m entry candle and 80% rule, SL / TP, SL-first on ties, cancel on a break of the trigger candle or after 24 hours, no overlapping trades per coin, fee handling.
- ${p60Note}
- The 10 extra coins are the ones suggested in the brief: TRX, DOT, POL (formerly MATIC), LTC, ATOM, UNI, APT, ARB, OP, SUI.
- Period: a 1H trigger candle may open from 1 January 00:00 to 18 December 23:00 UTC. December 2025 hourly candles are used only as the 16-candle warm-up. Data ends 19 December 00:00 UTC; a setup still waiting then is logged as "DATA END", a trade still open then is "UNRESOLVED" and counts 0R.
- A setup belongs to the month of its 1H trigger candle.
- Variants B, B2, D: the SL distance is |entry − SL| ÷ entry. A trade below the minimum is skipped at its entry candle, logged with that reason, and not retried; it does not block later setups on the coin. The filter is applied before the no-overlap rule.
- Variants C, D: a counter-trend candle passes when its body is strictly below 1.5 x the average trend-candle body of the same 16 candles. Because the 1H rules differ, C and D can find setups that A does not, and the no-overlap rule can then change which trades are taken.
- Costs per closed trade in R: fees = 0.10% of the entry price ÷ risk; stressed = 0.16% of the entry price ÷ risk. Both sides are priced at the entry price. Unresolved trades carry no cost.
- Profit factor = R won ÷ R lost, before costs. Longest losing streak = SL results in a row by entry time within the group shown.
- Wilson interval: 95%, on TP out of closed trades (TP + SL).
- Every one of the ${checked.toLocaleString("en-US")} setup rows (all variants, traded or not) was re-derived from the raw candles by a separate check.
- Historical counts only. No orders, no account, nothing connected to the live bot.
`;
mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, "plan61-report.md"), md);
const q = (x: unknown) => { const s = String(x); return /[",]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
for (const v of VARIANTS) writeFileSync(join(OUT, `plan61-trades-${v.id}.csv`), [tradeHead.join(","), ...st[v.id].trades.map((t, i) => tradeCells(t, i).join(","))].join("\n") + "\n");
const sorted = [...rows].sort((a, b) => a.variant.localeCompare(b.variant) || a.trigger - b.trigger || a.coin.localeCompare(b.coin));
writeFileSync(join(OUT, "plan61-setups.csv"), ["Variant,Coin,Direction,1H trigger time (UTC),Trend candles in 16,Counter-trend candles in 16,CISD level,Zone line,Status,Status time (UTC)", ...sorted.map((r) => [r.variant, r.coin, r.dir, ts(r.trigger), r.trend, r.counter, r.level, r.zone, q(r.reason), ts(r.statusTime)].join(","))].join("\n") + "\n");
writeFileSync(join(OUT, "plan61-skipped.csv"), ["Variant,Coin,Direction,1H trigger time (UTC),Reason,Time of the skip (UTC),Entry it would have had,SL,SL distance %", ...sorted.filter((r) => r.status !== "TRADE").map((r) => [r.variant, r.coin, r.dir, ts(r.trigger), q(r.reason), ts(r.statusTime), r.entry ?? "", r.sl ?? "", r.riskPct?.toFixed(4) ?? ""].join(","))].join("\n") + "\n");
const sum: string[] = [["Variant", "Group", ...HEAD].join(",")];
for (const v of VARIANTS) { const rs = of(v.id); for (const [n, g] of [["ALL", rs] as G, ...months(rs), ...highlighted(rs), ...halves(rs), ...dirs(rs), ...COINS.map((c) => [c, rs.filter((r) => r.coin === c)] as G)]) sum.push([v.id, n.replace(/\*/g, ""), ...cellsOf(stats(g))].join(",")); }
writeFileSync(join(OUT, "plan61-summary.csv"), sum.join("\n") + "\n");
writeFileSync(join(OUT, "plan61-1h-failures.csv"), ["Variant,1H check that failed,Count", ...["A", "C"].flatMap((v) => Object.entries(rejects[v]).map(([k, n]) => `${v},${q(k)},${n}`))].join("\n") + "\n");
console.log(`audit OK: ${checked} setup rows re-checked; ${p60Note}`);
