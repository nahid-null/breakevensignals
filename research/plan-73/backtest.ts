// Plan-73 backtest: bun backtest.ts <dataDir>. Writes results/*.csv and prints the report (markdown) to stdout.
import { readFileSync, writeFileSync, mkdirSync } from "fs";
import { R, zonesByBar, candidates, follow, type C, type Candidate } from "./engine";

const DIR = process.argv[2]; const audit = JSON.parse(readFileSync(`${DIR}/data-audit.json`, "utf8"));
const PAIRS = ["NEARUSDT", "LINKUSDT", "PENGUUSDT"];
const MONTHS: [string, number, number][] = [["June", Date.UTC(2026, 5, 1), Date.UTC(2026, 6, 1)], ["July", Date.UTC(2026, 6, 1), Date.UTC(2026, 7, 1)], ["November", Date.UTC(2026, 10, 1), Date.UTC(2026, 11, 1)]];
// stop buffer beyond the previous wick: MAIN = the guide's example ratio (0.025% of the price); others are information only
const RUNS: [string, number][] = [["MAIN: buffer 0.025% of price (guide example)", 0], ["Buffer = 1 price step", 1], ["Buffer = 10 price steps", 10]];
const FEE = { taker: 0.0005, maker: 0.0002, slip: 0.0002 };
const load = (p: string, tf: string): C[] => readFileSync(`${DIR}/${p}-${tf}.csv`, "utf8").trim().split("\n").map((l) => { const a = l.split(","); return { t: +a[0], o: +a[1], h: +a[2], l: +a[3], c: +a[4] }; });
const iso = (t: number | null | undefined) => (t == null ? "" : new Date(t).toISOString().slice(0, 16).replace("T", " "));
const dec = (p: string) => (audit.tick[p].replace(/0+$/, "").split(".")[1] ?? "").length;

type Row = { run: string; pair: string; month: string; c: Candidate; result?: string; exitT?: number | null; minutes?: number | null; rGross?: number; rNet?: number };
const rows: Row[] = []; const counts: Record<string, number> = {};
for (const p of PAIRS) {
  const h4 = load(p, "4h"), m1 = load(p, "1m"), tick = +audit.tick[p], zones = zonesByBar(h4);
  for (const [mn, a, b] of MONTHS) counts[`${p}|${mn}`] = h4.filter((c) => c.t + R.H4 > a && c.t + R.H4 <= b).length;
  for (const [run, bt] of RUNS) for (const c of candidates(h4, zones, tick, bt)) {
    const mon = MONTHS.find(([, a, b]) => c.closeT > a && c.closeT <= b); if (!mon) continue;   // month of the entry = the 4H close
    const row: Row = { run, pair: p, month: mon[0], c };
    if (c.status === "SIGNAL") {
      const o = follow(c.side, c.closeT, c.sl, c.tp, m1); row.result = o.result; row.exitT = o.exitT; row.minutes = o.minutes;
      if (o.result === "TP") { row.rGross = Math.abs(c.tp - c.entry) / c.risk; row.rNet = row.rGross - (FEE.taker * c.entry + FEE.maker * c.tp) / c.risk; }
      if (o.result === "SL") { row.rGross = -1; row.rNet = -1 - (FEE.taker * c.entry + (FEE.taker + FEE.slip) * c.sl) / c.risk; }
    }
    rows.push(row);
  }
}
const main = rows.filter((r) => r.run === RUNS[0][0]);
const f2 = (x: number) => (x >= 0 ? "+" : "") + x.toFixed(2) + "R";
function stat(rs: Row[]) {
  const e = rs.filter((r) => r.c.status === "SIGNAL"), tp = e.filter((r) => r.result === "TP"), sl = e.filter((r) => r.result === "SL"), open = e.length - tp.length - sl.length;
  const closed = tp.length + sl.length, g = [...tp, ...sl].reduce((x, r) => x + r.rGross!, 0), n = [...tp, ...sl].reduce((x, r) => x + r.rNet!, 0);
  const gp = tp.reduce((x, r) => x + r.rNet!, 0), gl = -sl.reduce((x, r) => x + r.rNet!, 0);
  return `${e.length} | ${tp.length} | ${sl.length} | ${open} | ${closed ? ((tp.length / closed) * 100).toFixed(1) + "%" : "-"} | ${f2(g)} | ${f2(n)} | ${gl > 0 ? (gp / gl).toFixed(2) : "-"}`;
}
const HEAD = "Signals | TP | SL | Still open | Win rate | R before costs | R after costs | Profit factor after costs";
const table = (label: string, groups: [string, Row[]][]) => [`| ${label} | ${HEAD} |`, `|${"---|".repeat(9)}`, ...groups.map(([k, rs]) => `| ${k} | ${stat(rs)} |`)].join("\n");
const cnt = (rs: Row[], st: string) => rs.filter((r) => r.c.status === st).length;
const sig = main.filter((r) => r.c.status === "SIGNAL").sort((a, b) => a.c.closeT - b.c.closeT);

const md: string[] = [];
md.push(`# Plan-73 — 4H Supply & Demand, entry at the signal candle close, RR 1:5: signal report for June, July and November 2026`);
md.push(`Data: ${audit.source}; 4H candles from 1 January 2025, 1M candles from 1 June 2026, to ${iso(audit.dataEnd)} UTC. Backtest only: nothing was traded or sent, the live bot was not touched, and no result is invented.`);
md.push(`Processed the way a live bot would: only closed 4H candles are used, the entry is the closing price of the signal candle, and every trade is followed minute by minute from that close until its Take Profit or Stop Loss (both inside one minute = Stop Loss).`);
md.push(`## 1. Data\n\n| Pair | 4H candles | 1M candles | Missing candles | Price step |\n|---|---|---|---|---|\n${PAIRS.map((p) => `| ${p} | ${audit.files[`${p}-4h`].candles} | ${audit.files[`${p}-1m`].candles} | ${audit.files[`${p}-4h`].missingCandles + audit.files[`${p}-1m`].missingCandles} | ${audit.tick[p]} |`).join("\n")}`);
md.push(`## 2. Result (main run)\n\nA "signal" is a closed 4H candle that passed every box of the guide's checklist; the trade is entered at once at that close.\n\n${table("", [["All pairs, 3 months", main]])}`);
md.push(`## 3. Where the candles stopped (main run)\n\n| Step | Count |\n|---|---|\n| Closed 4H candles in the three months (all pairs) | ${Object.values(counts).reduce((x, c) => x + c, 0)} |\n| ...that closed inside an unbroken 4H zone (demand or supply) | ${main.length} |\n| Rejected: body bigger than half of the previous body | ${cnt(main, "BODY_TOO_BIG")} |\n| Rejected: wick shorter than 2 x its own body | ${cnt(main, "WICK_TOO_SHORT")} |\n| Rejected: wick did not break the previous candle's low / high | ${cnt(main, "NO_LIQUIDITY")} |\n| Rejected: close on the wrong side of the Stop Loss | ${cnt(main, "CLOSE_WRONG_SIDE")} |\n| Rejected: Stop Loss so close that the spread is more than 10% of the risk | ${cnt(main, "SPREAD_TOO_LARGE")} |\n| **Signals** | **${cnt(main, "SIGNAL")}** |`);
md.push(`## 4. By month\n\n${table("Month", MONTHS.map(([m]) => [m, main.filter((r) => r.month === m)]))}`);
md.push(`## 5. By pair\n\n${table("Pair", PAIRS.map((p) => [p, main.filter((r) => r.pair === p)]))}`);
md.push(`## 6. By pair and month\n\n${table("Pair / month", PAIRS.flatMap((p) => MONTHS.map(([m]) => [`${p} ${m}`, main.filter((r) => r.pair === p && r.month === m)] as [string, Row[]])))}`);
md.push(`## 7. By direction\n\n${table("Direction", [["BUY (demand zone)", main.filter((r) => r.c.side === "BUY")], ["SELL (supply zone)", main.filter((r) => r.c.side === "SELL")]])}`);
md.push(`## 8. Size of the Stop Loss buffer (the guide marks it "proposed" and gives no size)\n\nThe main run uses the ratio of the guide's own examples (0.5 on a price of 2000 = 0.025% of the price). The other rows are information only.\n\n${table("Buffer beyond the previous wick", RUNS.map(([w]) => [w, rows.filter((r) => r.run === w)]))}`);
md.push(`## 9. Every signal (main run)\n\n| # | Pair | Side | 4H signal candle (UTC) | 4H zone | Previous low - high | Body / previous body | Wick | Entry time (UTC) | Entry | SL | TP | SL distance | Result | Exit (UTC) | Hours in trade | R after costs |\n|${"---|".repeat(17)}\n${sig.map((r, i) => { const d = dec(r.pair), c = r.c; return `| ${i + 1} | ${r.pair} | ${c.side} | ${iso(c.t)} | ${c.zone.bottom.toFixed(d)} - ${c.zone.top.toFixed(d)} | ${c.markLow.toFixed(d)} - ${c.markHigh.toFixed(d)} | ${c.body.toFixed(d)} / ${c.prevBody.toFixed(d)} | ${c.wick.toFixed(d)} | ${iso(c.closeT)} | ${c.entry.toFixed(d)} | ${c.sl.toFixed(d)} | ${c.tp.toFixed(d)} | ${((c.risk / c.entry) * 100).toFixed(2)}% | ${r.result} | ${iso(r.exitT)} | ${r.minutes == null ? "" : (r.minutes / 60).toFixed(1)} | ${r.rNet == null ? "" : f2(r.rNet)} |`; }).join("\n")}`);
md.push(`## 10. Rules used\n\nFrom the guide, unchanged: 4H zones from the Flux Charts code with 4H ON and 1H OFF (4 momentum candles, body >= 0.5 x the 20-candle average body; zone trimmed to 1.5 x ATR(20); broken by a body close through the far side; overlapping zones of the same kind merged; a zone is shown from its 10th candle and for 500 candles, as in the code). Signal candle, judged only at its 4H close: closes inside the zone, body <= half of the previous body, wick >= 2 x its own body, wick beyond the previous candle's low (BUY) / high (SELL). Demand zone = BUY only, supply zone = SELL only. Entry = the signal candle's closing price, at once. SL just beyond the previous candle's low (BUY) / high (SELL). TP = 5 x the SL distance. The close must be on the correct side of the SL. Skip when the spread is more than 10% of the risk.\n\nPoints the guide leaves open, fixed here before the run:\n- "Just beyond" the previous wick: 0.025% of the price, the ratio of both examples in the guide (2000 -> 1999.5, 2048 -> 2048.5), rounded to the price step and never less than one step. Section 8 shows other sizes.\n- Spread: Binance does not publish historical spreads, so the spread is taken as one price step of the pair.\n- The code takes the zone from the candle 5 candles before the 4th momentum candle (one candle earlier than "the candle before the move"); the code was followed.\n- A candle that itself breaks the zone with its body is not traded ("no trades on a broken zone").\n- Every signal is counted on its own, even when another trade on the same pair is still open.\n- Costs: entry at market 0.05%, Take Profit as a limit order 0.02%, Stop Loss 0.05% + 0.02% slippage. Funding is not included.\n- Zones are calculated on Binance futures 4H candles (UTC); a TradingView chart of another exchange or of the spot market can show slightly different zones.`);
console.log(md.join("\n\n"));

mkdirSync("results", { recursive: true });
const q = (x: any) => (x == null ? "" : String(x));
writeFileSync("results/plan73-signals.csv", ["run,pair,month,side,signal_candle_utc,signal_close_utc,zone_bottom,zone_top,zone_start_utc,previous_low,previous_high,signal_body,previous_body,wick,status,entry,sl,tp,risk,result,exit_utc,minutes,r_before_costs,r_after_costs,signal_candle_ms",
  ...rows.map((r) => [r.run.replace(/,/g, ""), r.pair, r.month, r.c.side, iso(r.c.t), iso(r.c.closeT), r.c.zone.bottom, r.c.zone.top, iso(r.c.zone.start), r.c.markLow, r.c.markHigh, r.c.body, r.c.prevBody, r.c.wick, r.c.status, r.c.entry, r.c.sl, r.c.tp, r.c.risk, r.result, iso(r.exitT), r.minutes, r.rGross, r.rNet, r.c.t].map(q).join(","))].join("\n") + "\n");
