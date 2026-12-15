// Plan-44 — RESEARCH ONLY. Real Binance USD-M futures 1-minute candles from Binance's public data archive (no key), cached on disk.
// Each candle keeps Binance's own quote volume and taker-buy quote volume (measured aggressive buying).
import { existsSync, mkdirSync } from "node:fs";
export const M1 = 60_000, DAY = 86_400_000;
export type Candle = { t: number; o: number; h: number; l: number; c: number; q: number; tb: number };
const REST = "https://fapi.binance.com";
export async function tickSizes(symbols: readonly string[]) {
  const j = (await (await fetch(`${REST}/fapi/v1/exchangeInfo`)).json()) as { symbols: { symbol: string; filters: { filterType: string; tickSize?: string }[] }[] };
  const out: Record<string, number> = {};
  for (const s of symbols) { const f = j.symbols.find((x) => x.symbol === s)?.filters.find((x) => x.filterType === "PRICE_FILTER"); if (!f?.tickSize) throw new Error(`No tick size for ${s}`); out[s] = +f.tickSize; }
  return out;
}
/** Binance's public data archive (data.binance.vision): one zip per month (or per day), no rate limit. Same candles as fapi/v1/klines. */
const ARCHIVE = "https://data.binance.vision/data/futures/um";
async function zipCandles(url: string, file: string): Promise<Candle[] | null> {
  if (!existsSync(file)) { const r = await fetch(url); if (r.status === 404) return null; if (!r.ok) throw new Error(`Archive HTTP ${r.status} ${url}`); await Bun.write(file, await r.arrayBuffer()); }
  const text = new TextDecoder().decode(Bun.spawnSync(["unzip", "-p", file], { stdout: "pipe", maxBuffer: 2 ** 31 - 1 } as never).stdout), out: Candle[] = [];
  for (const line of text.split("\n")) { const k = line.split(","); if (k.length < 11 || !(+k[0]! > 0)) continue; out.push({ t: +k[0]!, o: +k[1]!, h: +k[2]!, l: +k[3]!, c: +k[4]!, q: +k[7]!, tb: +k[10]! }); }
  return out;
}
/** 1-minute candles for [from, to): monthly archives, daily archives for a month that is not published as a whole. Missing files are reported, never filled in. */
export async function candles(sym: string, from: number, to: number, dir: string): Promise<{ candles: Candle[]; missing: string[] }> {
  mkdirSync(dir, { recursive: true }); const out: Candle[] = [], missing: string[] = [];
  for (let m = new Date(Date.UTC(new Date(from).getUTCFullYear(), new Date(from).getUTCMonth(), 1)); m.getTime() < to; m = new Date(Date.UTC(m.getUTCFullYear(), m.getUTCMonth() + 1, 1))) {
    const ym = m.toISOString().slice(0, 7), next = Date.UTC(m.getUTCFullYear(), m.getUTCMonth() + 1, 1);
    const whole = from <= m.getTime() && to >= next ? await zipCandles(`${ARCHIVE}/monthly/klines/${sym}/1m/${sym}-1m-${ym}.zip`, `${dir}/${sym}-1m-${ym}.zip`) : null;
    if (whole) { out.push(...whole); continue; }
    for (let d = Math.max(m.getTime(), Math.floor(from / DAY) * DAY); d < Math.min(next, to); d += DAY) {
      const day = new Date(d).toISOString().slice(0, 10), c = await zipCandles(`${ARCHIVE}/daily/klines/${sym}/1m/${sym}-1m-${day}.zip`, `${dir}/${sym}-1m-${day}.zip`);
      if (c) out.push(...c); else missing.push(day);
    }
  }
  return { candles: out.filter((k) => k.t >= from && k.t < to).sort((a, b) => a.t - b.t), missing };
}
