// Plan-72 backtest: bun backtest.ts <dataDir>. Writes results/*.csv and prints the report (markdown) to stdout.
import { readFileSync, writeFileSync, mkdirSync } from "fs";
import { R, atr, zonesByBar, signalCandles, findEntry, follow, type C, type Setup, type Signal1H, type Outcome } from "./engine";

const DIR = process.argv[2]; const audit = JSON.parse(readFileSync(`${DIR}/data-audit.json`, "utf8"));
const PAIRS = ["NEARUSDT", "LINKUSDT", "PENGUUSDT"];
const MONTHS: [string, number, number][] = [["June", Date.UTC(2026, 5, 1), Date.UTC(2026, 6, 1)], ["July", Date.UTC(2026, 6, 1), Date.UTC(2026, 7, 1)], ["November", Date.UTC(2026, 10, 1), Date.UTC(2026, 11, 1)]];
const WINDOWS: [string, number, number][] = [["MAIN 4h + 4h", 48, 48], ["1h + 1h", 12, 12], ["12h + 12h", 144, 144]];
const FEE = { taker: 0.0005, maker: 0.0002, slip: 0.0002 };
const load = (p: string, tf: string): C[] => readFileSync(`${DIR}/${p}-${tf}.csv`, "utf8").trim().split("\n").map((l) => { const a = l.split(","); return { t: +a[0], o: +a[1], h: +a[2], l: +a[3], c: +a[4] }; });
const iso = (t: number | null | undefined) => (t == null ? "" : new Date(t).toISOString().slice(0, 16).replace("T", " "));
const dec = (p: string) => (audit.tick[p].replace(/0+$/, "").split(".")[1] ?? "").length;

type Row = { pair: string; month: string; s: Signal1H; setup: Setup; out?: Outcome; rGross?: number; rNet?: number; win: string };
const rows: Row[] = []; const counts: Record<string, any> = {};
for (const p of PAIRS) {
  const h1 = load(p, "1h"), m5 = load(p, "5m"), m1 = load(p, "1m"), a14 = atr(m5, 14), tick = +audit.tick[p];
  const zones = zonesByBar(h1), sigs = signalCandles(h1, zones);
  // how often a closed 1H candle closes inside a shown zone (information for the funnel)
  for (const [mn, a, b] of MONTHS) {
    let inZone = 0, candles = 0, zoneSum = 0;
    for (let i = 0; i < h1.length; i++) { const t = h1[i].t + R.H1; if (t <= a || t > b) continue; candles++; zoneSum += zones[i].length; if (zones[i].some((z) => h1[i].c >= z.bottom && h1[i].c <= z.top)) inZone++; }
    counts[`${p}|${mn}`] = { candles, inZone, avgZones: zoneSum / candles };
  }
  for (const s of sigs) {
    const mon = MONTHS.find(([, a, b]) => s.closeT > a && s.closeT <= b); if (!mon) continue;
    for (const [win, fw, rw] of WINDOWS) {
      const setup = findEntry(s, m5, a14, h1, tick, { fvg: fw, retest: rw });
      const row: Row = { pair: p, month: mon[0], s, setup, win };
      if (setup.status === "ENTERED") {
        const out = follow(s.side, setup.entryT!, setup.sl!, setup.tp!, m1); row.out = out;
        const risk = Math.abs(setup.entry! - setup.sl!);
        if (out.result === "TP") { row.rGross = Math.abs(setup.tp! - setup.entry!) / risk; row.rNet = row.rGross - (FEE.taker * setup.entry! + FEE.maker * setup.tp!) / risk; }
        if (out.result === "SL") { row.rGross = -1; row.rNet = -1 - (FEE.taker * setup.entry! + (FEE.taker + FEE.slip) * setup.sl!) / risk; }
      }
      rows.push(row);
    }
  }
}
const main = rows.filter((r) => r.win === WINDOWS[0][0]);
const f2 = (x: number) => (x >= 0 ? "+" : "") + x.toFixed(2) + "R";
function stat(rs: Row[]) {
  const e = rs.filter((r) => r.setup.status === "ENTERED"), tp = e.filter((r) => r.out!.result === "TP"), sl = e.filter((r) => r.out!.result === "SL"), open = e.length - tp.length - sl.length;
  const closed = tp.length + sl.length, g = [...tp, ...sl].reduce((x, r) => x + r.rGross!, 0), n = [...tp, ...sl].reduce((x, r) => x + r.rNet!, 0);
  const gp = tp.reduce((x, r) => x + r.rNet!, 0), gl = -sl.reduce((x, r) => x + r.rNet!, 0);
  return `${rs.length} | ${e.length} | ${tp.length} | ${sl.length} | ${open} | ${closed ? ((tp.length / closed) * 100).toFixed(1) + "%" : "-"} | ${f2(g)} | ${f2(n)} | ${gl > 0 ? (gp / gl).toFixed(2) : "-"}`;
}
const HEAD = "1H signal candles | Signals (entries) | TP | SL | Still open | Win rate | R before costs | R after costs | Profit factor after costs";
const table = (label: string, groups: [string, Row[]][]) => [`| ${label} | ${HEAD} |`, `|${"---|".repeat(10)}`, ...groups.map(([k, rs]) => `| ${k} | ${stat(rs)} |`)].join("\n");
const cnt = (rs: Row[], st: string) => rs.filter((r) => r.setup.status === st).length;
const rejSum = (rs: Row[], k: "thin" | "thick" | "weak" | "outside") => rs.reduce((x, r) => x + r.setup.rejected[k], 0);

const md: string[] = [];
md.push(`# Plan-72 — Supply & Demand (1H zone) + 5M FVG, RR 1:5: signal report for June, July and November 2026`);
md.push(`Data: ${audit.source}; 1H candles from 1 March 2026, 5M and 1M candles from 25 May 2026, to ${iso(audit.dataEnd)} UTC. Backtest only: nothing was traded or sent, the live bot was not touched, and no result is invented.`);
md.push(`Processed the way a live bot would: only closed candles are used, the 5M search starts after the 1H signal candle has closed, and every trade is followed minute by minute until its Take Profit or Stop Loss (both inside one minute = Stop Loss).`);
md.push(`## 1. Data\n\n| Pair | 1H candles | 5M candles | 1M candles | Missing candles | Price step |\n|---|---|---|---|---|---|\n${PAIRS.map((p) => `| ${p} | ${audit.files[`${p}-1h`].candles} | ${audit.files[`${p}-5m`].candles} | ${audit.files[`${p}-1m`].candles} | ${audit.files[`${p}-1h`].missingCandles + audit.files[`${p}-5m`].missingCandles + audit.files[`${p}-1m`].missingCandles} | ${audit.tick[p]} |`).join("\n")}`);
md.push(`## 2. Result (main run)\n\nA "signal" is a completed setup: all seven steps of the guide passed and the entry was taken at the close of the 5M retest candle.\n\n${table("", [["All pairs, 3 months", main]])}`);
md.push(`## 3. Where the setups stopped (main run)\n\n| Step | Count |\n|---|---|\n| Closed 1H candles in the three months (all pairs) | ${Object.values(counts).reduce((x: number, c: any) => x + c.candles, 0)} |\n| ...that closed inside an unbroken 1H zone | ${Object.values(counts).reduce((x: number, c: any) => x + c.inZone, 0)} |\n| ...that were a valid signal candle (small body, long wick, liquidity taken) | ${main.length} |\n| No perfect 5M FVG within 4 hours | ${cnt(main, "NO_FVG")} |\n| 1H zone broken before the entry | ${cnt(main, "ZONE_BROKEN")} |\n| Perfect FVG found, cancelled: extreme candle against the trade | ${cnt(main, "EXTREME_CANDLE")} |\n| Perfect FVG found, cancelled: a 5M candle closed through the FVG | ${cnt(main, "CLOSED_THROUGH_FVG")} |\n| Perfect FVG found, no retest within 4 hours | ${cnt(main, "NO_RETEST")} |\n| **Entered = signals** | **${cnt(main, "ENTERED")}** |\n\n5M gaps looked at and rejected on the way: outside the marked area ${rejSum(main, "outside")}, too thin ${rejSum(main, "thin")}, too thick ${rejSum(main, "thick")}, weak middle candle ${rejSum(main, "weak")}.`);
md.push(`## 4. By month\n\n${table("Month", MONTHS.map(([m]) => [m, main.filter((r) => r.month === m)]))}`);
md.push(`## 5. By pair\n\n${table("Pair", PAIRS.map((p) => [p, main.filter((r) => r.pair === p)]))}`);
md.push(`## 6. By pair and month\n\n${table("Pair / month", PAIRS.flatMap((p) => MONTHS.map(([m]) => [`${p} ${m}`, main.filter((r) => r.pair === p && r.month === m)] as [string, Row[]])))}`);
md.push(`## 7. By direction\n\n${table("Direction", [["BUY (demand zone)", main.filter((r) => r.s.side === "BUY")], ["SELL (supply zone)", main.filter((r) => r.s.side === "SELL")]])}`);
md.push(`## 8. How long the setup may wait (the guide gives no time limit)\n\nThe main run allows 4 hours to find the FVG and 4 more hours for the retest. The other two rows are information only.\n\n${table("FVG wait + retest wait", WINDOWS.map(([w]) => [w, rows.filter((r) => r.win === w)]))}`);
const ent = main.filter((r) => r.setup.status === "ENTERED").sort((a, b) => a.setup.entryT! - b.setup.entryT!);
md.push(`## 9. Every signal (main run)\n\n| # | Pair | Side | 1H signal candle (UTC) | 1H zone | Marked low - high | 5M FVG | FVG / ATR | Entry time (UTC) | Entry | SL | TP | Result | Exit (UTC) | R after costs |\n|${"---|".repeat(15)}\n${ent.map((r, i) => { const d = dec(r.pair), s = r.setup; return `| ${i + 1} | ${r.pair} | ${r.s.side} | ${iso(r.s.t)} | ${r.s.zone.bottom.toFixed(d)} - ${r.s.zone.top.toFixed(d)} | ${r.s.markLow.toFixed(d)} - ${r.s.markHigh.toFixed(d)} | ${s.fvg!.bottom.toFixed(d)} - ${s.fvg!.top.toFixed(d)} | ${s.fvg!.sizeAtr.toFixed(2)} | ${iso(s.entryT)} | ${s.entry!.toFixed(d)} | ${s.sl!.toFixed(d)} | ${s.tp!.toFixed(d)} | ${r.out!.result} | ${iso(r.out!.exitT)} | ${r.rNet == null ? "" : f2(r.rNet)} |`; }).join("\n")}`);
md.push(`## 10. Rules used\n\nFrom the guide, unchanged: 1H zones from the Flux Charts code (4 momentum candles, body >= 0.5 x the 20-candle average body; zone trimmed to 1.5 x ATR(20); broken by a body close through the far side; overlapping zones of the same kind merged; a zone is shown from its 10th candle and for 500 candles, as in the code); 4H zones off. Signal candle: closes inside the zone, body <= half of the previous body, wick >= 2 x its own body, wick beyond the previous candle's low (BUY) / high (SELL). Marked area = previous candle's high and low. 5M FVG: candle 3 beyond candle 1, middle candle in the trade direction, gap 0.3 to 1.0 x 5M ATR(14), middle body >= 60% of its range and >= 1.5 x the average of the previous 20 bodies, whole gap inside the marked area, first one that passes. Retest: first 5M candle that touches the gap and does not close beyond it; entry at its close. Cancel: body against the trade >= 2 x the average of the previous 20 bodies, or a close through the far side of the gap. SL = far side of the gap -/+ 0.1 x 5M ATR(14); TP = 5 x the SL distance.\n\nPoints the guide leaves open, fixed here before the run:\n- The 5M FVG must form after the 1H signal candle has closed (all three candles), because the guide says to do nothing until that close.\n- Time limits: 4 hours to find the FVG, 4 hours for the retest (section 8 shows 1 hour and 12 hours).\n- A setup is also cancelled when a 1H candle body closes through the zone before the entry ("no trades on a broken zone").\n- The code takes the zone from the candle 5 candles before the 4th momentum candle (one candle earlier than "the candle before the move"); the code was followed.\n- Every signal is counted on its own, even when another trade on the same pair is still open.\n- Costs: entry at market 0.05%, Take Profit as a limit order 0.02%, Stop Loss 0.05% + 0.02% slippage. Funding is not included.\n- Zones are calculated on Binance futures candles; a TradingView chart of another exchange or of the spot market can show slightly different zones.`);
console.log(md.join("\n\n"));

mkdirSync("results", { recursive: true });
const q = (x: any) => (x == null ? "" : String(x));
writeFileSync("results/plan72-signals.csv", ["run,pair,month,side,signal_candle_utc,signal_close_utc,zone_bottom,zone_top,zone_start_utc,marked_low,marked_high,signal_body,previous_body,wick,status,gaps_outside,gaps_thin,gaps_thick,gaps_weak,fvg_first_candle_utc,fvg_bottom,fvg_top,fvg_atr,fvg_size_atr,entry_time_utc,entry,sl,tp,result,exit_utc,minutes,r_before_costs,r_after_costs,signal_close_ms,entry_ms",
  ...rows.map((r) => [r.win, r.pair, r.month, r.s.side, iso(r.s.t), iso(r.s.closeT), r.s.zone.bottom, r.s.zone.top, iso(r.s.zone.start), r.s.markLow, r.s.markHigh, r.s.body, r.s.prevBody, r.s.wick, r.setup.status, r.setup.rejected.outside, r.setup.rejected.thin, r.setup.rejected.thick, r.setup.rejected.weak, iso(r.setup.fvg?.t1), r.setup.fvg?.bottom, r.setup.fvg?.top, r.setup.fvg?.atr, r.setup.fvg?.sizeAtr, iso(r.setup.entryT), r.setup.entry, r.setup.sl, r.setup.tp, r.out?.result, iso(r.out?.exitT), r.out?.minutes, r.rGross, r.rNet, r.s.closeT, r.setup.entryT].map(q).join(","))].join("\n") + "\n");
