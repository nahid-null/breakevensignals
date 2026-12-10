// Offline study I/O only; no credentials, database, Telegram or order endpoints.
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { gzipSync, gunzipSync } from "node:zlib";
import type { Bar15 } from "../../engine-worker/futures-bot/latest-indicator";
import { includesSignal, studyFingerprint } from "./study-window";
import { SOURCE_SHA256 } from "../../engine-worker/futures-bot/latest-indicator";

export const END = Date.UTC(2026, 11, 10, 4, 30);
// PLAN22_FROM (ms) lets a later study widen the frozen window (Plan-24: two months); default stays one month.
export const FROM = process.env["PLAN22_FROM"] ? Number(process.env["PLAN22_FROM"]) : Date.UTC(2026, 10, 10, 4, 30);
// PLAN22_SIGNAL_END (ms) keeps signals before a month boundary while outcomes run to END (Plan-25).
export const SIGNAL_END = process.env["PLAN22_SIGNAL_END"] ? Number(process.env["PLAN22_SIGNAL_END"]) : END;
// PLAN22_SPOT_BARS widens the spot history so a long window keeps warm-up before FROM (Plan-25: six months).
export const SPOT_BARS = process.env["PLAN22_SPOT_BARS"] ? Number(process.env["PLAN22_SPOT_BARS"]) : undefined;
export const ANALYSIS_BARS = process.env["PLAN22_ANALYSIS_BARS"] ? Number(process.env["PLAN22_ANALYSIS_BARS"]) : undefined;
export const SIGNAL_MONTHS = process.env["PLAN22_SIGNAL_MONTHS"]?.split(",").map(Number) ?? [];
if (SIGNAL_MONTHS.some((month) => !Number.isInteger(month) || month < 1 || month > 12)) throw new Error("Invalid study month");
export const STUDY_FINGERPRINT = studyFingerprint(SOURCE_SHA256, FROM, END, SIGNAL_END, SPOT_BARS, ANALYSIS_BARS, SIGNAL_MONTHS);
export const acceptsSignal = (time: number) => includesSignal(time, FROM, SIGNAL_END, SIGNAL_MONTHS);
export const OUT = process.env["PLAN22_OUTPUT"] ?? "/tmp/plan22/study";
mkdirSync(OUT, { recursive: true });
export async function readMarket(path: string, base: string): Promise<unknown> {
  for (let attempt = 0; attempt < 4; attempt++) {
    const response = await fetch(base + path, { signal: AbortSignal.timeout(30_000) });
    if (response.ok) return response.json();
    if ([451, 418].includes(response.status)) throw new Error(`Provider restriction HTTP ${response.status}; study stopped without alternate routing`);
    if (response.status !== 429 && response.status < 500) throw new Error(`Market HTTP ${response.status}`);
    const wait = Math.max(1_000, Number(response.headers.get("retry-after") ?? 2) * 1000);
    await new Promise((resolve) => setTimeout(resolve, wait));
  }
  throw new Error("Market request failed after bounded retries");
}
export function saveData(name: string, data: unknown): string {
  const bytes = Buffer.from(JSON.stringify(data));
  writeFileSync(`${OUT}/${name}.json.gz`, gzipSync(bytes));
  return createHash("sha256").update(bytes).digest("hex");
}
export function readData<T>(name: string): T {
  return JSON.parse(gunzipSync(readFileSync(`${OUT}/${name}.json.gz`)).toString()) as T;
}
export async function futuresMinutes(symbol: string, start: number, mark = false): Promise<Bar15[]> {
  const out: Bar15[] = [];
  let next = start;
  while (next < END) {
    const query = new URLSearchParams({ symbol, interval: "1m", startTime: String(next), endTime: String(END - 1), limit: "1500" });
    const rows = await readMarket(`/fapi/v1/${mark ? "markPriceKlines" : "klines"}?${query}`, "https://fapi.binance.com");
    if (!Array.isArray(rows) || !rows.length) throw new Error(`${symbol}: missing futures ${mark ? "mark" : "last"} minutes`);
    for (const row of rows) {
      if (!Array.isArray(row)) throw new Error("Malformed futures minute");
      const bar = { openTime: Number(row[0]), open: Number(row[1]), high: Number(row[2]), low: Number(row[3]), close: Number(row[4]), volume: Number(row[5]) };
      if (bar.openTime >= next && bar.openTime + 60_000 <= END) out.push(bar);
    }
    const last = out.at(-1);
    if (!last || last.openTime + 60_000 <= next) throw new Error("Futures history made no progress");
    next = last.openTime + 60_000;
    if (rows.length < 1500) break;
  }
  if (out[0]?.openTime !== start || out.at(-1)?.openTime !== END - 60_000) throw new Error(`${symbol}: incomplete minute coverage`);
  for (let index = 1; index < out.length; index++) {
    const current = out[index], previous = out[index - 1];
    if (current && previous && current.openTime - previous.openTime !== 60_000) throw new Error(`${symbol}: minute gap`);
  }
  return out;
}
export interface Funding { time: number; rate: number; mark: number }
export async function fundingHistory(symbol: string, start: number): Promise<Funding[]> {
  const query = new URLSearchParams({ symbol, startTime: String(start), endTime: String(END - 1), limit: "1000" });
  const rows = await readMarket(`/fapi/v1/fundingRate?${query}`, "https://fapi.binance.com");
  if (!Array.isArray(rows)) throw new Error("Malformed funding history");
  return rows.map((row) => ({ time: Number(row.fundingTime), rate: Number(row.fundingRate), mark: Number(row.markPrice) }));
}