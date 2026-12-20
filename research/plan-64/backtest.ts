// Plan-64 report builder. Usage: bun backtest.ts <dataDir>. Reads the candles saved by fetch.py; writes results/.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { run, RULES, type C, type Trade, type Row } from "./engine";
const DIR = process.argv[2] ?? "/tmp/plan64/data", OUT = `${import.meta.dir}/results`;
mkdirSync(OUT, { recursive: true });
const audit = JSON.parse(readFileSync(`${DIR}/data-audit.json`, "utf8"));
const load = (p: string, tf: string): C[] => readFileSync(`${DIR}/${p}-${tf}.csv`, "utf8").trim().split("\n").map((l) => { const [t, o, h, lo, c, v] = l.split(",").map(Number); return { t, o, h, l: lo, c, v }; });
const ts = (t: number) => new Date(t).toISOString().slice(0, 16).replace("T", " ");
const px = (x: number) => Number(x.toPrecision(6)).toString();
const f2 = (x: number) => (Number.isFinite(x) ? x.toFixed(2) : "n/a");
const sg = (x: number) => (x >= 0 ? "+" : "") + x.toFixed(2);

const pairs: string[] = Object.keys(audit.pairs), all: Trade[] = [], allRows: Row[] = [];
for (const p of pairs) if (audit.pairs[p].status === "OK") { const r = run(p, load(p, "15m"), load(p, "4h"), load(p, "1d"), audit.evalStart); all.push(...r.trades); allRows.push(...r.rows); }

function stats(tr: Trade[], rows: Row[]) {
  const cl = tr.filter((t) => t.status !== "OPEN").sort((a, b) => a.exitTime - b.exitTime), w = cl.filter((t) => t.status === "WIN"), l = cl.filter((t) => t.status === "LOSS");
  const sum = (xs: Trade[]) => xs.reduce((a, t) => a + t.netR, 0);
  let eq = 1, peak = 1, dd = 0, rEq = 0, rPeak = 0, rDd = 0;
  for (const t of cl) { eq *= 1 + 0.01 * t.netR; peak = Math.max(peak, eq); dd = Math.max(dd, (peak - eq) / peak); rEq += t.netR; rPeak = Math.max(rPeak, rEq); rDd = Math.max(rDd, rPeak - rEq); }
  const side = (d: string) => { const x = cl.filter((t) => t.dir === d), ww = x.filter((t) => t.status === "WIN").length; return `${x.length} trades, ${x.length ? ((ww / x.length) * 100).toFixed(1) + "%" : "n/a"}`; };
  const fc = rows.filter((r) => r.outcome === "FALSE CISD");
  return {
    shifts: rows.length, signals: rows.length - fc.length, trades: cl.length, open: tr.length - cl.length, wins: w.length, losses: l.length,
    wr: cl.length ? (w.length / cl.length) * 100 : NaN, pf: l.length ? sum(w) / -sum(l) : NaN, pfGross: l.length ? (w.length * RULES.rr) / l.length : NaN,
    exp: cl.length ? sum(cl) / cl.length : NaN, expGross: cl.length ? cl.reduce((a, t) => a + t.grossR, 0) / cl.length : NaN, total: sum(cl), dd: dd * 100, rDd,
    rr: w.length && l.length ? sum(w) / w.length / (-sum(l) / l.length) : NaN, long: side("LONG"), short: side("SHORT"),
    fc: fc.length, noTap: fc.filter((r) => !r.tap).length, noSweep: fc.filter((r) => !r.sweep).length, noFvg: fc.filter((r) => !r.fvg).length,
    noRetrace: rows.filter((r) => r.outcome.startsWith("SKIPPED") && (r.outcome.includes("pullback") || r.outcome.includes("pulling back"))).length,
    chop: rows.filter((r) => r.outcome.includes("choppy")).length, busy: rows.filter((r) => r.outcome.includes("already")).length,
    volTr: cl.filter((t) => t.volExp).length, volW: cl.filter((t) => t.volExp && t.status === "WIN").length,
  };
}
type S = ReturnType<typeof stats>;
const table = (s: S) => [
  "| Metric | Value |", "|---|---|",
  `| 1. Signals (all entry rules met) / trades filled | ${s.signals} / ${s.trades}${s.open ? ` (+${s.open} still open, not counted)` : ""} |`,
  `| Signals skipped: no pullback / choppy range / pair busy | ${s.noRetrace} / ${s.chop} / ${s.busy} |`,
  `| 2. Wins / Losses / Win rate | ${s.wins} / ${s.losses} / ${Number.isFinite(s.wr) ? s.wr.toFixed(1) + "%" : "n/a"} |`,
  `| 3. Profit factor (after costs; before costs) | ${f2(s.pf)}; ${f2(s.pfGross)} |`,
  `| 4. Expectancy per trade (after costs; before costs) | ${Number.isFinite(s.exp) ? sg(s.exp) + "R; " + sg(s.expGross) + "R" : "n/a"} |`,
  `| Total result after costs | ${sg(s.total)}R |`,
  `| 5. Max drawdown (1% of balance risked per trade) | ${s.dd.toFixed(2)}% (${s.rDd.toFixed(2)}R) |`,
  `| 6. Average R:R (planned; realised after costs) | 1:2.00; ${Number.isFinite(s.rr) ? "1:" + s.rr.toFixed(2) : "n/a"} |`,
  `| 7. Long (trades, win rate) | ${s.long} |`, `| 7. Short (trades, win rate) | ${s.short} |`,
  `| Trades with volume expansion (trades, wins) | ${s.volTr}, ${s.volW} |`,
  `| 8. False CISD signals (of ${s.shifts} CISD shifts in session) | ${s.fc} — no HTF tap ${s.noTap} / no sweep ${s.noSweep} / no FVG ${s.noFvg} |`,
].join("\n");
const worst = (tr: Trade[]) => { const l = tr.filter((t) => t.status === "LOSS").sort((a, b) => a.netR - b.netR || a.fillTime - b.fillTime).slice(0, 5); return l.length ? ["| Pair | Entry time (UTC) | Side | Entry | SL | Exit | Exit time (UTC) | Result | Reason |", "|---|---|---|---|---|---|---|---|---|", ...l.map((t) => `| ${t.pair} | ${ts(t.fillTime)} | ${t.dir} | ${px(t.entry)} | ${px(t.sl)} | ${px(t.sl)} | ${ts(t.exitTime)} | ${sg(t.netR)}R | ${t.reason} |`)].join("\n") : "No losing trades."; };

const md: string[] = ["# Plan-64 — CISD (Smart Risk method), 15m entries, 4H / Daily / Weekly context — signal report", "",
  `Data: ${audit.source}, ${ts(audit.evalStart)} to ${ts(audit.dataEnd)} UTC (90 days; 60 more days before it used only as warm-up).`, ""];
for (const p of pairs) {
  md.push(`## ${p}`, "");
  if (audit.pairs[p].status !== "OK") { md.push("DATA NOT AVAILABLE (the exchange does not list this pair on futures or spot). Skipped.", ""); continue; }
  const tr = all.filter((t) => t.pair === p);
  md.push(table(stats(tr, allRows.filter((r) => r.pair === p))), "", "9. Worst 5 losing trades", "", worst(tr), "");
}
md.push("## COMBINED", "", table(stats(all, allRows)), "", "9. Worst 5 losing trades", "", worst(all), "");
const open = all.filter((t) => t.status === "OPEN");
if (open.length) md.push("Still open at data end (not counted): " + open.map((t) => `${t.pair} ${t.dir} entry ${px(t.entry)} at ${ts(t.fillTime)}`).join("; "), "");
md.push("## Rule readings used (fixed before the run, nothing tuned)", "",
  "- HTF tap: the swing touches a 4H supply / demand zone (wick-to-body of a confirmed 4H swing candle, 3 candles each side, live until a 4H close through it or 30 days); fallback: previous day's or previous week's high / low taken and closed back inside.",
  "- Sweep: two 15m swing highs (lows) within 0.25 x ATR14 in the 24 hours before the leg, untouched until the leg takes them out, with the shift candle closing back inside.",
  "- CISD shift: strong candle (body >= 60% of range and >= 1.2 x average body of the previous 10) that is the first close beyond the open of the first candle of the leg (>= 2 same-colour candles), at most 4 candles into the move, inside the London / New York overlap.",
  "- Confirmation: a Fair Value Gap inside the shift move is required; volume expansion (> 1.2 x 20-candle average) is recorded, not required.",
  "- Entry: limit at the near edge of the FVG, valid 16 candles (4 hours); skipped if price reaches the target first or never pulls back. Touch fills.",
  "- Stop Loss 0.05% beyond the sweep extreme; Take Profit exactly 1:2; no partial. Choppy range = last 8 hours span under 4 x ATR14.",
  "- Costs: maker 0.02% on entry and Take Profit; taker 0.05% + 0.03% slippage on Stop Loss. Stop Loss in the entry candle or together with Take Profit in one candle = loss.", "");
writeFileSync(`${OUT}/plan64-report.md`, md.join("\n"));
writeFileSync(`${OUT}/plan64-trades.csv`, ["pair,side,shift_time_utc,htf_tap,volume_expansion,entry,sl,tp,risk_pct,entry_time_utc,exit_time_utc,status,exit_price,gross_r,net_r,reason", ...all.map((t) => [t.pair, t.dir, ts(t.shiftTime), t.tap, t.volExp, px(t.entry), px(t.sl), px(t.tp), t.riskPct.toFixed(3), ts(t.fillTime), ts(t.exitTime), t.status, px(t.exitPrice), t.grossR, t.netR.toFixed(4), t.reason].join(","))].join("\n") + "\n");
writeFileSync(`${OUT}/plan64-cisd-shifts.csv`, ["pair,time_utc,side,cisd_level,htf_tap,sweep,fvg,volume_expansion,choppy,outcome", ...allRows.map((r) => [r.pair, ts(r.time), r.dir, px(r.level), r.tap || "none", r.sweep, r.fvg, r.volExp, r.chop, r.outcome].join(","))].join("\n") + "\n");
if (existsSync(`${DIR}/data-audit.json`)) writeFileSync(`${import.meta.dir}/data-audit.json`, JSON.stringify(audit, null, 1));
console.log(md.join("\n"));
