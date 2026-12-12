// Plan-33 offline study: "Sniper Signal + Entry/TP/SL% (Indicator)" default inputs on Binance SPOT 5m,
// NEAR/LINK/UNI/DOT/QNT, signals 1 Jun – 31 Jul 2026. Research only: never imported by the live bot.
// Mirrors the Pine: every signal opens its own trade (no wait), TP 5%, SL 10%, trades checked from the bar
// after entry, SL counted when TP and SL are inside the same candle (hitSl is checked first).
import { mkdirSync, writeFileSync, existsSync, readFileSync } from "node:fs";

const SYMBOLS = ["NEARUSDT", "LINKUSDT", "UNIUSDT", "DOTUSDT", "QNTUSDT"];
const FROM = Date.UTC(2026, 5, 1), SIGNAL_END = Date.UTC(2026, 7, 1), WARM = Date.UTC(2026, 4, 30);
const TF = 720 * 60_000, M5 = 300_000, OUT = "/tmp/plan33";
const TP_PCT = 5, SL_PCT = 10;
mkdirSync(`${OUT}/bars`, { recursive: true });

async function get(url: string): Promise<any> {
  for (let i = 0; i < 6; i++) {
    try { const r = await fetch(url, { signal: AbortSignal.timeout(30_000) }); if (r.ok) return r.json(); if ([418, 451].includes(r.status)) throw new Error(`HTTP ${r.status}`); } catch (e) { if (i === 5) throw e; }
    await new Promise((s) => setTimeout(s, 2000 * (i + 1)));
  }
  throw new Error("request failed");
}
type Bar = { t: number; o: number; h: number; l: number; c: number };
async function bars(symbol: string): Promise<Bar[]> {
  const file = `${OUT}/bars/${symbol}.json`;
  if (existsSync(file)) return JSON.parse(readFileSync(file, "utf8"));
  const out: Bar[] = []; let start = WARM;
  for (;;) {
    const rows = await get(`https://api.binance.com/api/v3/klines?symbol=${symbol}&interval=5m&limit=1000&startTime=${start}`) as any[][];
    for (const r of rows) if (r[6] < Date.now()) out.push({ t: r[0], o: +r[1], h: +r[2], l: +r[3], c: +r[4] });
    if (rows.length < 1000) break; start = rows[rows.length - 1][0] + M5;
  }
  writeFileSync(file, JSON.stringify(out)); return out;
}
const iso = (t: number) => new Date(t).toISOString().replace("T", " ").slice(0, 16);

// mode HISTORY = what TradingView draws on past bars (lookahead ON sees the 12h candle's final close);
// mode LIVE = what the same script would fire bar by bar in real time (12h close = latest 5m close).
function run(symbol: string, b: Bar[], mode: "HISTORY" | "LIVE") {
  const bOpen = new Map<number, number>(), bClose = new Map<number, number>();
  for (const x of b) { const k = Math.floor(x.t / TF); if (!bOpen.has(k)) bOpen.set(k, x.o); bClose.set(k, x.c); }
  const ch2 = (i: number) => mode === "HISTORY" ? bClose.get(Math.floor(b[i].t / TF))! : b[i].c;
  const ch1 = (i: number) => bOpen.get(Math.floor(b[i].t / TF))!;
  const signals: any[] = [], open: any[] = [];
  for (let i = 0; i < b.length; i++) {
    const x = b[i];
    for (let k = open.length - 1; k >= 0; k--) {
      const p = open[k], long = p.side === "BUY";
      const hitTp = long ? x.h >= p.take_profit : x.l <= p.take_profit, hitSl = long ? x.l <= p.stop_loss : x.h >= p.stop_loss;
      if (!hitTp && !hitSl) continue;
      const price = hitSl ? p.stop_loss : p.take_profit;
      Object.assign(p, { result: hitSl ? "STOP LOSS" : "TAKE PROFIT", exit_time_utc: iso(x.t), exit_price: price,
        pnl_pct: +((long ? price / p.entry - 1 : 1 - price / p.entry) * 100).toFixed(3) });
      open.splice(k, 1);
    }
    if (i === 0 || x.t < FROM || x.t >= SIGNAL_END) continue;
    const buy = ch2(i) > ch1(i) && ch2(i - 1) <= ch1(i - 1), sell = ch2(i) < ch1(i) && ch2(i - 1) >= ch1(i - 1);
    if (!buy && !sell) continue;
    const e = x.c, side = buy ? "BUY" : "SELL";
    const rec: any = { symbol, side, signal_bar_open_utc: iso(x.t), entry: e,
      take_profit: buy ? e * (1 + TP_PCT / 100) : e * (1 - TP_PCT / 100), stop_loss: buy ? e * (1 - SL_PCT / 100) : e * (1 + SL_PCT / 100),
      result: "OPEN", exit_time_utc: "", exit_price: "", pnl_pct: "" };
    signals.push(rec); open.push(rec);
  }
  return signals;
}

const hist: any[] = [], live: any[] = [], failed: string[] = [];
for (const s of SYMBOLS) {
  try { const b = await bars(s); hist.push(...run(s, b, "HISTORY")); live.push(...run(s, b, "LIVE")); } catch { failed.push(s); }
}
const sort = (a: any, b: any) => a.signal_bar_open_utc.localeCompare(b.signal_bar_open_utc) || a.symbol.localeCompare(b.symbol);
hist.sort(sort); live.sort(sort);
const cols = ["symbol", "side", "signal_bar_open_utc", "entry", "take_profit", "stop_loss", "result", "exit_time_utc", "exit_price", "pnl_pct"];
writeFileSync(`${OUT}/plan33-signals.csv`, [cols.join(","), ...hist.map((r) => cols.map((c) => r[c]).join(","))].join("\n") + "\n");
const n = (rs: any[], res: string) => rs.filter((r) => r.result === res).length;
const row = (rs: any[], label: string) => `| ${label} | ${rs.length} | ${n(rs, "TAKE PROFIT")} | ${n(rs, "STOP LOSS")} | ${n(rs, "OPEN")} |`;
const groups = (rs: any[], key: (r: any) => string, keys: [string, string][]) => keys.map(([k, l]) => row(rs.filter((r) => key(r) === k), l)).join("\n");
const months: [string, string][] = [["2026-06", "June"], ["2026-07", "July"]];
const head = "| | Total trades (signals) | Wins (TP hit) | Stop loss hit | Still open |\n|---|---:|---:|---:|---:|";
const md = `# Sniper RR (TP/SL %) — 5-minute signal report, June and July 2026

## Totals (what TradingView shows on the chart)
- **Total trades (signals):** ${hist.length}
- **Total wins (take profit hit):** ${n(hist, "TAKE PROFIT")}
- **Total stop loss hit:** ${n(hist, "STOP LOSS")}
- **Still open:** ${n(hist, "OPEN")}

${head}
${groups(hist, (r) => r.signal_bar_open_utc.slice(0, 7), months)}
${row(hist, "**Total**")}

## Per coin
${head}
${groups(hist, (r) => r.symbol, SYMBOLS.map((s) => [s, s]))}

## Live comparison (same script, signals as they would appear in real time)
With "Match original" ON, past bars on TradingView use the 12-hour candle's final close, which is not known while that candle is still forming. Run bar by bar in real time, the same script gives:

${head}
${groups(live, (r) => r.signal_bar_open_utc.slice(0, 7), months)}
${row(live, "**Total**")}

## Settings used
- Indicator: uploaded \`sniper_entry_sl_tp_1.pine\` with its default inputs, 5-minute chart, Binance spot candles${failed.length ? ` (failed: ${failed.join(", ")})` : ""}.
- Signal: 12-hour (720) candle close crosses its open. Entry at the signal candle's close.
- Take profit 5% ("Use Take Profit %" ON), stop loss 10%.
- Every signal is a trade, also while an earlier trade on the same coin is still open (the indicator does not wait).
- A trade is checked from the next candle. If TP and SL are both inside one candle, the indicator counts it as a stop loss.
- Signals from 1 June 00:00 to 31 July 23:55 UTC; open trades followed until ${iso(Date.now())} UTC. Times are UTC.
`;
writeFileSync(`${OUT}/plan33-signal-report.md`, md);
console.log(JSON.stringify({ hist: { signals: hist.length, tp: n(hist, "TAKE PROFIT"), sl: n(hist, "STOP LOSS"), open: n(hist, "OPEN") },
  live: { signals: live.length, tp: n(live, "TAKE PROFIT"), sl: n(live, "STOP LOSS"), open: n(live, "OPEN") }, failed }));
