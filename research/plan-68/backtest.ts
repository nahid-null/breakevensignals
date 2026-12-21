// Plan-68 backtest: bun backtest.ts <data dir>. Signals of June, July and November 2026 (UTC), each followed on 1m candles to its end.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { detect, follow, zones1h, RULES, M1, M15, type C, type Signal, type Outcome } from "./engine";
const dir = process.argv[2] ?? "/tmp/plan68/data";
const audit = JSON.parse(readFileSync(`${dir}/data-audit.json`, "utf8"));
const load = (f: string): C[] => readFileSync(`${dir}/${f}.csv`, "utf8").trim().split("\n").map((r) => { const a = r.split(","); return { t: +a[0], o: +a[1], h: +a[2], l: +a[3], c: +a[4] }; });
const COINS = ["NEARUSDT", "LINKUSDT", "PENGUUSDT"];
const MONTHS = [["June", Date.UTC(2026, 5, 1), Date.UTC(2026, 6, 1)], ["July", Date.UTC(2026, 6, 1), Date.UTC(2026, 7, 1)], ["November", Date.UTC(2026, 10, 1), Date.UTC(2026, 11, 1)]] as const;
const ts = (t: number) => (t ? new Date(t).toISOString().slice(0, 16).replace("T", " ") : "");
type Row = Signal & Outcome & { coin: string; month: string; id: string; bot: string };
const rows: Row[] = [], funnel: Record<string, any> = {};
for (const coin of COINS) {
  const c15 = load(`${coin}-15m`), h1 = load(`${coin}-1h`), m1 = load(`${coin}-1m`), tick = +audit.tick[coin];
  const d = detect(c15, zones1h(h1), tick);
  funnel[coin] = { bos: d.bos, ...d.rejects, signalsAllData: d.signals.length };
  for (const s of d.signals) {
    const mo = MONTHS.find((m) => s.sigT >= m[1] && s.sigT < m[2]); if (!mo) continue;
    const i0 = (s.sigT - m1[0].t) / M1;
    rows.push({ ...s, ...follow(s, m1, i0), coin, month: mo[0], id: "", bot: "" });
  }
}
rows.sort((a, b) => a.sigT - b.sigT || a.coin.localeCompare(b.coin));
rows.forEach((r, i) => (r.id = `BOS68-${String(i + 1).padStart(3, "0")}`));

// Live-bot account view (PDF section 6): one order/trade per symbol, stop for the UTC day after 2 losses (all three coins share one account).
type Ev = { t: number; k: number; r: Row };
const ev: Ev[] = [];
for (const r of rows) { ev.push({ t: r.sigT, k: 2, r }); if (r.fillT) ev.push({ t: r.fillT, k: 1, r }); ev.push({ t: r.endT, k: 0, r }); }
ev.sort((a, b) => a.t - b.t || a.k - b.k);
const busy: Record<string, Row | null> = {}, losses: Record<string, number> = {}, filled = new Set<Row>();
const day = (t: number) => new Date(t).toISOString().slice(0, 10);
for (const e of ev) {
  const r = e.r, dd = day(e.t);
  if (e.k === 2) {
    if (busy[r.coin]) r.bot = "SKIPPED: order or trade already open on this coin";
    else if ((losses[dd] ?? 0) >= 2) r.bot = "SKIPPED: 2 losses already today";
    else { busy[r.coin] = r; r.bot = "TAKEN"; }
  } else if (r.bot === "TAKEN" && e.k === 1) filled.add(r);
  else if (r.bot === "TAKEN" && e.k === 0) {
    busy[r.coin] = null;
    if (r.status === "SL HIT") {
      losses[dd] = (losses[dd] ?? 0) + 1;
      if (losses[dd] === 2) for (const c of COINS) { const p = busy[c]; if (p && !filled.has(p)) { p.bot = "CANCELLED: 2 losses today, order removed"; busy[c] = null; } }
    }
  }
}

const done = (r: Row) => r.status === "TP HIT" || r.status === "SL HIT";
const stat = (x: Row[]) => {
  const tp = x.filter((r) => r.status === "TP HIT").length, sl = x.filter((r) => r.status === "SL HIT").length;
  const nf = x.filter((r) => r.status === "NOT FILLED").length, open = x.filter((r) => r.status === "OPEN" || r.status === "PENDING").length;
  const R = x.filter(done).reduce((a, r) => a + r.r, 0), Rn = x.filter(done).reduce((a, r) => a + r.rNet, 0);
  return `${x.length} | ${tp + sl + x.filter((r) => r.status === "OPEN").length} | ${tp} | ${sl} | ${nf} | ${open} | ${tp + sl ? ((100 * tp) / (tp + sl)).toFixed(1) + "%" : "-"} | ${R >= 0 ? "+" : ""}${R.toFixed(2)}R | ${Rn >= 0 ? "+" : ""}${Rn.toFixed(2)}R`;
};
const HEAD = "| Signals | Entries filled | TP (win) | SL (loss) | Not filled | Still open | Win rate | Total R | Total R after fees |\n|---|---|---|---|---|---|---|---|---|---|";
let md = `# Plan-68 — 15M BOS + Origin Break + Retest (1H filter): signal report\n\n`;
md += `Data: ${audit.source}; 15m and 1h from 1 Apr 2026, 1m from 1 Jun 2026, to ${ts(audit.dataEnd)} UTC. Signals of June, July and November 2026 (UTC), each followed minute by minute until TP, SL or cancel. Backtest only: nothing was traded or sent.\n\n`;
md += `A signal = a valid break candle with the 1H filter passed and the stop on the correct side, i.e. the moment a live bot would place the limit order.\n\n`;
md += `## Total\n\n|  ${HEAD.replace("|---", "|---|---")}\n| **All coins, 3 months** | ${stat(rows)} |\n`;
for (const s of ["SELL", "BUY"]) md += `| ${s} | ${stat(rows.filter((r) => r.side === s))} |\n`;
md += `\n## By month\n\n| Month ${HEAD.replace("|---", "|---|---")}\n`;
for (const m of MONTHS) md += `| ${m[0]} | ${stat(rows.filter((r) => r.month === m[0]))} |\n`;
md += `\n## By coin\n\n| Coin ${HEAD.replace("|---", "|---|---")}\n`;
for (const c of COINS) md += `| ${c} | ${stat(rows.filter((r) => r.coin === c))} |\n`;
md += `\n## By coin and month\n\n| Coin | Month ${HEAD.replace("|---", "|---|---|---")}\n`;
for (const c of COINS) for (const m of MONTHS) md += `| ${c} | ${m[0]} | ${stat(rows.filter((r) => r.coin === c && r.month === m[0]))} |\n`;
const nf: Record<string, number> = {};
for (const r of rows) if (r.status === "NOT FILLED") nf[r.reason] = (nf[r.reason] ?? 0) + 1;
md += `\n## Signals whose order was never filled\n\n| Reason | Signals |\n|---|---|\n` + Object.entries(nf).map(([k, v]) => `| ${k} | ${v} |`).join("\n") + "\n";
const taken = rows.filter((r) => r.bot === "TAKEN");
md += `\n## As one live bot account (PDF section 6: one trade per coin, stop for the day after 2 losses)\n\n| ${HEAD.replace("|---", "|---|---").replace("Signals", "Orders placed")}\n| Orders the bot would have placed | ${stat(taken)} |\n\n`;
const sk: Record<string, number> = {};
for (const r of rows) if (r.bot !== "TAKEN") sk[r.bot] = (sk[r.bot] ?? 0) + 1;
md += `| Signals the bot would not have traded | Count |\n|---|---|\n` + (Object.entries(sk).map(([k, v]) => `| ${k} | ${v} |`).join("\n") || "| none | 0 |") + "\n";
md += `\n## Setups that did not become a signal (whole data range, 1 Apr 2026 to the end)\n\n| Coin | 15M BOS found | Break candle not a momentum candle | 1H filter not met | Stop on the wrong side of entry | Signals |\n|---|---|---|---|---|---|\n`;
for (const c of COINS) { const f = funnel[c]; md += `| ${c} | ${f.bos} | ${f.breakNotMomentum} | ${f.filter1h} | ${f.slWrongSide} | ${f.signalsAllData} |\n`; }
md += `\nA BOS with no row here was replaced by a newer BOS before any candle closed beyond its origin zone.\n`;
md += `\n## Rules used (PDF) and every open point I had to fix\n
- Swing: 2 candles each side. BOS: a closed 15M candle beyond the latest confirmed swing that has not been broken yet. Momentum candle: body >= 60% of range. All from the PDF.
- Delivery leg: the unbroken run of same-colour candles ending at the BOS candle; origin = its first candle. SELL zone = low..open of that candle, BUY zone = open..high (PDF).
- Break candle: the FIRST candle after the BOS that closes beyond the whole zone; it must itself be a momentum candle in the break direction, otherwise the setup is dropped (PDF says "momentum candles follow, and one candle closes"; which candle must be a momentum candle is open).
- A setup waits for its break candle until a newer BOS in the same direction replaces it (PDF gives no time limit).
- 1H filter: between the origin candle and the break candle, a 15M candle traded into a 1H zone of the trade's direction that was already complete and had no 1H close through it up to the signal (PDF "reached" and "unbroken" are marked [A]).
- 1H order block: last opposite candle before a 1H momentum candle that closes beyond the latest 1H swing; zone = that candle's high..low (PDF marks it [A]; "strong move" = momentum candle is my reading).
- Entry: limit at the near edge of the zone (SELL lower edge, BUY upper edge), filled when price touches it. SL: 50% of the candle before the break candle + 1 price tick as the spread (PDF does not give the spread). TP: exactly 3 x risk.
- Cancels: TP level reached first; no retest within 20 15M candles after the break candle; a 15M close beyond the far side of the zone. If the order fills and the stop is touched in the same minute it is counted as SL. If SL and TP are touched in the same minute it is counted as SL.
- NOT applied: the news and wide-spread cancels (no news or spread history in the data).
- "After fees" uses 0.02% on limit entry and TP, 0.05% on the stop; no slippage. Position size plays no part in a signal report.
`;
mkdirSync("results", { recursive: true });
writeFileSync("results/plan68-report.md", md);
const cols = ["id", "coin", "month", "side", "BOS candle (UTC)", "origin candle (UTC)", "break candle (UTC)", "signal time (UTC)", "zone low", "zone high", "1H filter", "entry", "stop loss", "take profit", "result", "note", "entry filled (UTC)", "closed (UTC)", "R", "R after fees", "live bot account"];
writeFileSync("results/plan68-signals.csv", [cols.join(","), ...rows.map((r) => [r.id, r.coin, r.month, r.side, ts(r.bosT), ts(r.originT), ts(r.breakT), ts(r.sigT), r.zoneLo, r.zoneHi, r.filter, r.entry, r.sl, r.tp, r.status, r.reason, ts(r.fillT), ts(r.endT), done(r) ? r.r.toFixed(3) : "", done(r) ? r.rNet.toFixed(3) : "", r.bot].join(","))].join("\n") + "\n");
console.log(md.split("## Rules used")[0]);
