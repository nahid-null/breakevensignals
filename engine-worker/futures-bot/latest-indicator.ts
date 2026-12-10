// Runs ONLY the user's session-filter CRT + HTF Zones indicator on SPOT 15m chart bars, with exact
// UTC-aligned 1h/4h candles for request.security (via createPineMarketDataProvider).
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { Indicator, PineTS, type ISymbolInfo } from "pinets";
import { createPineMarketDataProvider } from "../../src/lib/parity/pine-market-data";

export const SOURCE_PATH = fileURLToPath(new URL("../../research/plan-28/CRT_HTF_Zones_ZoneSL_RR2.pine", import.meta.url));
export const SOURCE_SHA256 = "62911df9a320e080c4fce3e213b2a0dadb888a7bdad83cf5740ac844dbd01bfd";
const TF = 15 * 60_000;
/** Plan-28: uploaded source fixes reward = 2 x risk, with Zone Based stops by default. */
export const REWARD_RISK = 2;

export interface Bar15 { openTime: number; open: number; high: number; low: number; close: number; volume: number }
export interface LatestSignal { id: string; symbol: string; side: "LONG" | "SHORT"; barOpen: number; confirmedAt: number; entry: number; stop: number; target: number; zones: number; session: string }
export interface IndicatorExit { barOpen: number; price: number; result: "STOP" | "TARGET" }

export function loadSource(): string {
  const src = readFileSync(SOURCE_PATH, "utf8");
  const hash = createHash("sha256").update(src).digest("hex");
  if (hash !== SOURCE_SHA256) throw new Error("Latest indicator source changed or missing — refusing to trade (no fallback)");
  // PineTS re-evaluates this chart-only guard inside nested security calls.
  const guard = /var bool tfCheck = false\s*if not tfCheck[\s\S]*?tfCheck := true\s*/;
  if (!guard.test(src)) throw new Error("Timeframe guard block not found");
  // With the exact uploaded default "Anywhere In Session", 1m session ranges are used
  // only for drawings, never sessPass. Do not synthesize 1m OHLC or reuse 15m bars as 1m.
  // Freeze this optimization to that default; edge-position mode needs exact 1m data.
  if (!src.includes('sessPosMode = input.string("Anywhere In Session"')) throw new Error("Session-edge mode needs an exact 1m provider");
  const sessionRanges = /\[londonH, londonL, londonActive, nyH, nyL, nyActive, overlapH, overlapL, overlapActive\] = request\.security\(syminfo\.tickerid, "1", f_allSessions\(\)\)/;
  if (!sessionRanges.test(src)) throw new Error("Session range expression missing");
  if (!/^rrRatio = 2\.0\b/m.test(src)) throw new Error("Fixed 1 : 2 Risk : Reward rule missing — refusing to guess the target");
  const adapted = src.replace(guard, "").replace(sessionRanges, "f_botVisualRanges() =>\n    [float(na), float(na), false, float(na), float(na), false, float(na), float(na), false]\n\n[londonH, londonL, londonActive, nyH, nyL, nyActive, overlapH, overlapL, overlapActive] = f_botVisualRanges()");
  return `${adapted}
plot(buyAlertTick ? 1 : sellAlertTick ? -1 : na, title="BOT Side")
plot(buyAlertTick or sellAlertTick ? lastCRT.entryPrice : na, title="BOT Entry")
plot(buyAlertTick or sellAlertTick ? lastCRT.slTarget : na, title="BOT Stop")
plot(buyAlertTick or sellAlertTick ? lastCRT.tpTarget : na, title="BOT Target")
plot(buyAlertTick or sellAlertTick ? lastCRT.confZones.size() : na, title="BOT Zones")
plot(buyAlertTick or sellAlertTick ? (lastCRT.sessTxt == "London + NY" ? 3 : lastCRT.sessTxt == "London" ? 1 : lastCRT.sessTxt == "NY" ? 2 : 0) : na, title="BOT Session")
plot(renderTopSL or renderBottomSL ? -1 : renderTopTP or renderBottomTP ? 1 : na, title="BOT Exit Side")
plot(renderTopSL or renderBottomSL or renderTopTP or renderBottomTP ? lastCRT.exitPrice : na, title="BOT Exit Price")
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
  return (await runIndicatorAudit(symbol, tickSize, bars, source)).signals;
}

export async function runIndicatorAudit(symbol: string, tickSize: number, bars: Bar15[], source = loadSource(), analysisBars?: number): Promise<{ signals: LatestSignal[]; exits: IndicatorExit[] }> {
  if (!bars.length) throw new Error(`${symbol}: no closed spot candles`);
  if (analysisBars !== undefined && (!Number.isInteger(analysisBars) || analysisBars < 300 || analysisBars > 20_000)) throw new Error("Analysis window outside the uploaded input's 300–20000 range");
  for (let i = 1; i < bars.length; i++) {
    const current = bars[i], previous = bars[i - 1];
    if (current && previous && current.openTime - previous.openTime !== TF) throw new Error(`${symbol}: 15m bar gap at ${new Date(current.openTime).toISOString()}`);
  }
  const chartBars = bars.map((b) => ({ ...b, closeTime: b.openTime + TF, quoteAssetVolume: 0, numberOfTrades: 0, takerBuyBaseAssetVolume: 0, takerBuyQuoteAssetVolume: 0, ignore: 0 }));
  const symbolInfo = { ticker: symbol, tickerid: `BINANCE:${symbol}`, mintick: tickSize, pricescale: Math.round(1 / tickSize), type: "crypto", timezone: "Etc/UTC", session: "24x7", currency: "USDT" } as unknown as ISymbolInfo;
  // The newest closed 15m bar usually sits inside an unfinished 1h/4h candle. Exposing that forming
  // candle lets `request.security(x[1], lookahead_on)` return the previous CLOSED candle (TradingView
  // behaviour) instead of na, so a live scan sees the same zones a later full replay sees.
  const provider = createPineMarketDataProvider({ symbolInfo, chartTimeframe: "15", chartBars, includeFormingCandle: true });
  const rt = new PineTS(provider, symbol, "15", chartBars.length, chartBars[0]?.openTime, chartBars.at(-1)?.closeTime);
  rt.setAlertMode("all");
  // Only offline long-window studies set this documented input; live calls keep every uploaded default.
  const ctx = await rt.run(new Indicator(source, analysisBars === undefined ? {} : { maxBarsToAnalyze: analysisBars }));
  const side = series(ctx, "BOT Side"), en = series(ctx, "BOT Entry"), sl = series(ctx, "BOT Stop"), tp = series(ctx, "BOT Target");
  const zones = series(ctx, "BOT Zones"), sessions = series(ctx, "BOT Session");
  const out: LatestSignal[] = [];
  side.forEach((v, i) => {
    const s = Number(v?.value); if (!Number.isFinite(s) || s === 0) return;
    const bar = bars[i]; if (!bar) throw new Error("Signal outside input candle range"); const d = s > 0 ? "LONG" : "SHORT";
    const entry = Number(en[i]?.value), stop = Number(sl[i]?.value), target = Number(tp[i]?.value);
    if (!(entry > 0 && stop > 0 && target > 0)) throw new Error(`${symbol}: incomplete signal levels`);
    out.push({ id: `${symbol}-${bar.openTime}-${d}`, symbol, side: d, barOpen: bar.openTime, confirmedAt: bar.openTime + TF, entry, stop, target,
      zones: Number(zones[i]?.value), session: ["", "London", "NY", "London + NY"][Number(sessions[i]?.value)] ?? "" });
  });
  const exits: IndicatorExit[] = [];
  const exitSide = series(ctx, "BOT Exit Side"), exitPrice = series(ctx, "BOT Exit Price");
  exitSide.forEach((point, index) => {
    const direction = Number(point.value), bar = bars[index], price = Number(exitPrice[index]?.value);
    if (bar && Number.isFinite(direction) && direction !== 0 && price > 0) exits.push({ barOpen: bar.openTime, price, result: direction < 0 ? "STOP" : "TARGET" });
  });
  return { signals: out, exits };
}
