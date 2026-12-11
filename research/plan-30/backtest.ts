// Plan-30 offline study: Sniper RR Strategy on Binance SPOT 5m only, default inputs, TradingView historical (lookahead ON) behaviour.
// Research only: never imported by the live bot.
import { mkdirSync, writeFileSync, existsSync, readFileSync } from "node:fs";
import { REQUESTED_SYMBOLS, verifySymbols, type ExchangeSymbol } from "../../src/lib/futures-bot/symbols";

const FROM = Date.UTC(2026, 9, 1), SIGNAL_END = Date.UTC(2026, 11, 1), WARM = Date.UTC(2026, 8, 20);
const TF = 720 * 60_000, M5 = 300_000, OUT = "/tmp/plan30";
const RR = 3, SL_PCT = 10, ATR_LEN = 14, ATR_MULT = 1.5;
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

function run(symbol: string, b: Bar[]) {
  // HTF open/close with lookahead ON on history: each 5m bar sees its 12h bucket's open and final close.
  const bucketOpen = new Map<number, number>(), bucketClose = new Map<number, number>();
  for (const x of b) { const k = Math.floor(x.t / TF); if (!bucketOpen.has(k)) bucketOpen.set(k, x.o); bucketClose.set(k, x.c); }
  const signals: any[] = []; let atr = NaN, trSum = 0, pos: any = null;
  for (let i = 0; i < b.length; i++) {
    const x = b[i];
    const tr = i === 0 ? x.h - x.l : Math.max(x.h - x.l, Math.abs(x.h - b[i - 1].c), Math.abs(x.l - b[i - 1].c));
    if (i < ATR_LEN) { trSum += tr; if (i === ATR_LEN - 1) atr = trSum / ATR_LEN; } else atr = (atr * (ATR_LEN - 1) + tr) / ATR_LEN;
    if (pos && i > pos.i) {
      const long = pos.side === "BUY", upFirst = Math.abs(x.h - x.o) < Math.abs(x.o - x.l);
      const path = upFirst ? [x.o, x.h, x.l] : [x.o, x.l, x.h];
      for (let p = 0; p < 3 && pos; p++) {
        const v = path[p], hitTp = long ? v >= pos.tp : v <= pos.tp, hitSl = long ? v <= pos.sl : v >= pos.sl;
        if (hitSl || hitTp) {
          const price = p === 0 ? v : hitSl ? pos.sl : pos.tp;
          Object.assign(pos.rec, { result: hitSl ? "STOP LOSS" : "TAKE PROFIT", exit_time_utc: iso(x.t), exit_price: price,
            pnl_pct: +((long ? price / pos.rec.entry - 1 : 1 - price / pos.rec.entry) * 100).toFixed(3) });
          pos = null;
        }
      }
    }
    if (i === 0 || isNaN(atr)) continue;
    const k = Math.floor(x.t / TF), kp = Math.floor(b[i - 1].t / TF);
    const c1 = bucketOpen.get(k)!, c2 = bucketClose.get(k)!, p1 = bucketOpen.get(kp)!, p2 = bucketClose.get(kp)!;
    const buy = c2 > c1 && p2 <= p1, sell = c2 < c1 && p2 >= p1;
    if (!(buy || sell) || pos || x.t < FROM || x.t >= SIGNAL_END) continue;
    const e = x.c, side = buy ? "BUY" : "SELL", d = atr * ATR_MULT;
    const sl = buy ? e * (1 - SL_PCT / 100) : e * (1 + SL_PCT / 100), tp = buy ? e + RR * d : e - RR * d;
    const rec: any = { symbol, side, signal_bar_open_utc: iso(x.t), entry_time_utc: iso(x.t + M5), entry: e, take_profit: tp, stop_loss: sl,
      result: "OPEN", exit_time_utc: "", exit_price: "", pnl_pct: "" };
    signals.push(rec); pos = { i, side, tp, sl, rec };
  }
  return signals;
}

const info = await get("https://fapi.binance.com/fapi/v1/exchangeInfo") as { symbols: ExchangeSymbol[] };
const spot = await get("https://api.binance.com/api/v3/exchangeInfo") as { symbols: { symbol: string; status: string }[] };
const spotNames = new Set(spot.symbols.filter((s) => s.status === "TRADING").map((s) => s.symbol));
const coins = verifySymbols(REQUESTED_SYMBOLS, info.symbols).filter((c) => c.supported && spotNames.has(c.symbol)).map((c) => c.symbol);
const all: any[] = [], failed: string[] = [];
let n = 0;
const queue = [...coins];
await Promise.all(Array.from({ length: 4 }, async () => { for (let s; (s = queue.shift());) {
  try { all.push(...run(s, await bars(s))); } catch (e) { failed.push(s); }
  console.log(JSON.stringify({ progress: ++n, total: coins.length, symbol: s }));
} }));
all.sort((a, b) => a.signal_bar_open_utc.localeCompare(b.signal_bar_open_utc) || a.symbol.localeCompare(b.symbol));
const cols = Object.keys(all[0] ?? { symbol: 0 });
writeFileSync(`${OUT}/plan30-signals.csv`, [cols.join(","), ...all.map((r) => cols.map((c) => r[c]).join(","))].join("\n") + "\n");
const count = (f: (r: any) => boolean) => all.filter(f).length;
const months = ["2026-10", "2026-11"];
const row = (rs: any[], label: string) => `| ${label} | ${rs.length} | ${rs.filter((r) => r.side === "BUY").length} / ${rs.filter((r) => r.side === "SELL").length} | ${rs.filter((r) => r.result === "TAKE PROFIT").length} | ${rs.filter((r) => r.result === "STOP LOSS").length} | 0 | ${rs.filter((r) => r.result === "OPEN").length} |`;
const md = `# Sniper RR Strategy — 5-minute chart, signal report (1 Oct – 30 Nov 2026)

## Totals
- **Total signals:** ${all.length}
- **Total wins (take profit hit):** ${count((r) => r.result === "TAKE PROFIT")}
- **Total stop losses:** ${count((r) => r.result === "STOP LOSS")}
- **Liquidated:** 0
- **Still open (no TP or SL hit yet):** ${count((r) => r.result === "OPEN")}

| Month | Signals | Buy / Sell | Wins | Stop losses | Liquidated | Open |
|---|---:|---:|---:|---:|---:|---:|
${months.map((m) => row(all.filter((r) => r.signal_bar_open_utc.startsWith(m)), m)).join("\n")}
${row(all, "**Total**")}

## How the signals were made
- Indicator: uploaded \`sniper_strategy.pine\` with its default inputs, run only on the **5-minute** chart.
- Candles: Binance **spot** USDT pairs, ${coins.length - failed.length} coins checked${failed.length ? ` (failed: ${failed.join(", ")})` : ""}.
- Signal: the 12-hour (720) candle's close crosses its open, read with lookahead ON exactly as TradingView shows it on history (note: on live charts this setting repaints).
- Entry at the signal 5m candle's close. Stop loss 10%. Take profit = 3 × (ATR 14 × 1.5).
- New signals are skipped while that coin's trade is open, as the script does (so they get no label on TradingView either).
- When TP and SL fall inside the same candle, TradingView's rule is used (the nearer side of the open is reached first).
- Liquidated: none — the 10% stop is always reached first at leverage up to 9x.
- Open trades are followed until ${iso(Date.now())} UTC.
- Times are UTC. \`signal_bar_open_utc\` is the 5m candle that shows the label; the entry fills at its close (\`entry_time_utc\`).
`;
writeFileSync(`${OUT}/plan30-signal-report.md`, md);
console.log(JSON.stringify({ signals: all.length, tp: count((r) => r.result === "TAKE PROFIT"), sl: count((r) => r.result === "STOP LOSS"), open: count((r) => r.result === "OPEN"), failed }));
