// Offline check: run the session indicator on recent SPOT 15m candles; confirm signals and no repainting
// (signals on a shorter history must equal the same-time signals on a longer history).
import { runLatestIndicator, type Bar15 } from "./latest-indicator";
const sym = process.argv[2] ?? "BTCUSDT";
async function klines(end: number, n: number): Promise<Bar15[]> {
  const out: Bar15[] = []; let start = end - n * 900_000;
  while (out.length < n) {
    const r = await fetch(`https://api.binance.com/api/v3/klines?symbol=${sym}&interval=15m&startTime=${start}&limit=1000`);
    const rows = (await r.json()) as any[]; if (!rows.length) break;
    for (const k of rows) if (k[6] < Date.now()) out.push({ openTime: k[0], open: +k[1], high: +k[2], low: +k[3], close: +k[4], volume: +k[5] });
    start = rows.at(-1)[0] + 900_000; if (rows.length < 1500) break;
  }
  return out.slice(-n);
}
const all = await klines(Date.now(), 4000);
const tick = 0.1;
const full = await runLatestIndicator(sym, tick, all);
const cut = all.slice(0, all.length - 200);
const part = await runLatestIndicator(sym, tick, cut);
const lastCut = cut.at(-1)?.openTime;
if (lastCut === undefined) throw new Error("No closed spot candles for parity check");
const fullUpTo = full.filter((s) => s.barOpen <= lastCut).map((s) => s.id);
console.log(JSON.stringify({ sym, bars: all.length, signals: full.length, last: full.slice(-3), repaintCheck: JSON.stringify(fullUpTo) === JSON.stringify(part.map((s) => s.id)) }, null, 1));
