// Plan-43 — RESEARCH ONLY. Real Binance USD-M futures 1-minute candles (public REST, no key), cached on disk.
import { existsSync, mkdirSync } from "node:fs";
import { M1, type Candle } from "./fib";
const REST = "https://fapi.binance.com";
export async function tickSizes(symbols: readonly string[]) {
  const j = (await (await fetch(`${REST}/fapi/v1/exchangeInfo`)).json()) as { symbols: { symbol: string; filters: { filterType: string; tickSize?: string }[] }[] };
  const out: Record<string, number> = {};
  for (const s of symbols) { const f = j.symbols.find((x) => x.symbol === s)?.filters.find((x) => x.filterType === "PRICE_FILTER"); if (!f?.tickSize) throw new Error(`No tick size for ${s}`); out[s] = +f.tickSize; }
  return out;
}
export const toCandle = (k: (string | number)[]): Candle => ({ t: +k[0]!, o: +k[1]!, h: +k[2]!, l: +k[3]!, c: +k[4]!, q: +k[7]! });
export async function klines(sym: string, from: number, to: number): Promise<Candle[]> {
  const out: Candle[] = [];
  for (let start = from; start < to;) {
    let rows: (string | number)[][] | undefined;
    for (let attempt = 0; attempt < 6 && !rows; attempt++) {
      try { const r = await fetch(`${REST}/fapi/v1/klines?symbol=${sym}&interval=1m&startTime=${start}&endTime=${to - 1}&limit=1500`, { signal: AbortSignal.timeout(20_000) }); if (!r.ok) throw new Error(`HTTP ${r.status}`); rows = (await r.json()) as (string | number)[][]; }
      catch (e) { if (attempt === 5) throw e; await new Promise((r) => setTimeout(r, 1500 * (attempt + 1))); }
    }
    if (!rows!.length) break;
    for (const k of rows!) out.push(toCandle(k));
    start = out[out.length - 1]!.t + M1;
  }
  return out;
}
export async function cached(sym: string, from: number, to: number, dir: string): Promise<Candle[]> {
  mkdirSync(dir, { recursive: true }); const file = `${dir}/${sym}-${from}-${to}.json`;
  if (existsSync(file)) return (await Bun.file(file).json()) as Candle[];
  const c = await klines(sym, from, to); await Bun.write(file, JSON.stringify(c)); return c;
}
