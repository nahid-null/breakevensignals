// Runs ONLY the user's latest CRT + HTF Zones indicator on 15m chart bars, with exact
// UTC-aligned 1h/4h candles for request.security (via createPineMarketDataProvider).
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { Indicator, PineTS, type ISymbolInfo } from "pinets";
import { createPineMarketDataProvider } from "../../src/lib/parity/pine-market-data";

export const SOURCE_PATH = fileURLToPath(new URL("../../research/latest-indicator/CRT_HTF_Zones_Latest_Version.pine", import.meta.url));
export const SOURCE_SHA256 = "6e7abc71f4f75e79bb962c3a989e6c206180e239a57c25231343a67c02319b59";
const TF = 15 * 60_000;

export interface Bar15 { openTime: number; open: number; high: number; low: number; close: number; volume: number }
export interface LatestSignal { id: string; symbol: string; side: "LONG" | "SHORT"; barOpen: number; confirmedAt: number; entry: number; stop: number; target: number }

export function loadSource(): string {
  const src = readFileSync(SOURCE_PATH, "utf8");
  const hash = createHash("sha256").update(src).digest("hex");
  if (hash !== SOURCE_SHA256) throw new Error("Latest indicator source changed or missing — refusing to trade (no fallback)");
  // Only change: remove the chart-timeframe guard PineTS re-evaluates inside nested security calls,
  // then add read-only output plots. Trading conditions are untouched.
  const guard = /var bool tfCheck = false\s*if not tfCheck[\s\S]*?tfCheck := true\s*/;
  if (!guard.test(src)) throw new Error("Timeframe guard block not found");
  return `${src.replace(guard, "")}
plot(buyAlertTick ? 1 : sellAlertTick ? -1 : na, title="BOT Side")
plot(buyAlertTick or sellAlertTick ? lastCRT.entryPrice : na, title="BOT Entry")
plot(buyAlertTick or sellAlertTick ? lastCRT.slTarget : na, title="BOT Stop")
plot(buyAlertTick or sellAlertTick ? lastCRT.tpTarget : na, title="BOT Target")
`;
}

function series(ctx: unknown, title: string) {
  const plots = (ctx as { plots?: Record<string, { title?: string; data?: { value: unknown }[] }> }).plots ?? {};
  const s = Object.values(plots).find((p) => p.title === title);
  if (!s) throw new Error(`Missing output ${title}`);
  return s.data ?? [];
}

/** Bars must be CLOSED 15m candles only. Returns every confirmed signal in the window. */
export async function runLatestIndicator(symbol: string, tickSize: number, bars: Bar15[], source = loadSource()): Promise<LatestSignal[]> {
  for (let i = 1; i < bars.length; i++) if (bars[i]!.openTime - bars[i - 1]!.openTime !== TF) throw new Error(`${symbol}: 15m bar gap at ${new Date(bars[i]!.openTime).toISOString()}`);
  const chartBars = bars.map((b) => ({ ...b, closeTime: b.openTime + TF, quoteAssetVolume: 0, numberOfTrades: 0, takerBuyBaseAssetVolume: 0, takerBuyQuoteAssetVolume: 0 }));
  const symbolInfo = { ticker: symbol, tickerid: `BINANCE:${symbol}`, mintick: tickSize, pricescale: Math.round(1 / tickSize), type: "crypto", timezone: "Etc/UTC", session: "24x7", currency: "USDT" } as unknown as ISymbolInfo;
  const provider = createPineMarketDataProvider({ symbolInfo, chartTimeframe: "15", chartBars });
  const rt = new PineTS(provider, symbol, "15", chartBars.length, chartBars[0]?.openTime, chartBars.at(-1)?.closeTime);
  rt.setAlertMode("all");
  const ctx = await rt.run(new Indicator(source, {}));
  const side = series(ctx, "BOT Side"), en = series(ctx, "BOT Entry"), sl = series(ctx, "BOT Stop"), tp = series(ctx, "BOT Target");
  const out: LatestSignal[] = [];
  side.forEach((v, i) => {
    const s = Number(v?.value); if (!Number.isFinite(s) || s === 0) return;
    const bar = bars[i]!; const d = s > 0 ? "LONG" : "SHORT";
    const entry = Number(en[i]?.value), stop = Number(sl[i]?.value), target = Number(tp[i]?.value);
    if (!(entry > 0 && stop > 0 && target > 0)) throw new Error(`${symbol}: incomplete signal levels`);
    out.push({ id: `${symbol}-${bar.openTime}-${d}`, symbol, side: d, barOpen: bar.openTime, confirmedAt: bar.openTime + TF, entry, stop, target });
  });
  return out;
}
