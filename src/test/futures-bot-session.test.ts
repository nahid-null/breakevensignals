// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { REWARD_RISK, runIndicatorAudit, SOURCE_PATH, SOURCE_SHA256 } from "../../engine-worker/futures-bot/latest-indicator";
import { Indicator, PineTS, type ISymbolInfo } from "pinets";
import { createPineMarketDataProvider } from "../lib/parity/pine-market-data";
import { createHash } from "node:crypto";
import { loadSpotBars } from "../../engine-worker/futures-bot/signal-data";
import type { Bar15 } from "../../engine-worker/futures-bot/latest-indicator";

describe("Plan-22 spot session indicator", () => {
  it("keeps the uploaded session-filter source byte-identical and shipped in the worker", () => {
    expect(createHash("sha256").update(readFileSync(SOURCE_PATH)).digest("hex")).toBe(SOURCE_SHA256);
    const docker = readFileSync(new URL("../../engine-worker/Dockerfile", import.meta.url), "utf8");
    expect(docker).toContain("COPY research/plan-24/CRT_HTF_Zones_Session_Filter_Update.pine");
    expect(docker).not.toContain("COPY research/latest-indicator/");
  });

  it("reproduces the screenshot UNI 4.404 SHORT entry and 4.838 stop in NY on real spot candles", async () => {
    const bars = JSON.parse(readFileSync(new URL("./fixtures/plan22-uni-spot-15m.json", import.meta.url), "utf8")) as Bar15[];
    const result = await runIndicatorAudit("UNIUSDT", 0.001, bars);
    const signal = result.signals.find((value) => value.barOpen === Date.UTC(2026, 11, 3, 18, 15));
    expect(signal).toBeDefined();
    if (!signal) throw new Error("Screenshot entry was not detected");
    expect(signal.side).toBe("SHORT");
    expect(signal.entry).toBe(4.404);
    expect(signal.stop).toBeCloseTo(4.838, 3);
    expect(signal.session).toBe("NY");
    expect(signal.confirmedAt).toBe(Date.UTC(2026, 11, 3, 18, 30));
  }, 30_000);

  it("uses the owner's 1:1.5 reward setting, matching the TradingView UNI 3.753 target", async () => {
    const bars = JSON.parse(readFileSync(new URL("./fixtures/plan22-uni-spot-15m.json", import.meta.url), "utf8")) as Bar15[];
    const result = await runIndicatorAudit("UNIUSDT", 0.001, bars);
    const signal = result.signals.find((value) => value.barOpen === Date.UTC(2026, 11, 3, 18, 15));
    if (!signal) throw new Error("Screenshot entry was not detected");
    expect(REWARD_RISK).toBe(1.5);
    expect((signal.entry - signal.target) / (signal.stop - signal.entry)).toBeCloseTo(1.5, 10);
    expect(signal.target).toBeCloseTo(3.753, 3);
  }, 30_000);

  it("gives a live scan inside an unfinished 4h candle the previous closed 4h candle, like TradingView", async () => {
    const t0 = Date.UTC(2026, 11, 4, 0);
    const bars = Array.from({ length: 16 * 3 + 6 }, (_, i) => ({ openTime: t0 + i * 900_000, open: 1 + i, high: 2 + i, low: i, close: 1.5 + i, volume: 1 }));
    const chartBars = bars.map((b) => ({ ...b, closeTime: b.openTime + 900_000, quoteAssetVolume: 0, numberOfTrades: 0, takerBuyBaseAssetVolume: 0, takerBuyQuoteAssetVolume: 0, ignore: 0 }));
    const symbolInfo = { ticker: "TEST", tickerid: "BINANCE:TEST", mintick: 0.01, pricescale: 100, type: "crypto", timezone: "Etc/UTC", session: "24x7", currency: "USDT" } as unknown as ISymbolInfo;
    const script = '//@version=6\nindicator("t")\nprevOpen = request.security(syminfo.tickerid, "240", time[1], lookahead = barmerge.lookahead_on)\nplot(prevOpen, title="P")';
    const read = async (includeFormingCandle: boolean) => {
      const provider = createPineMarketDataProvider({ symbolInfo, chartTimeframe: "15", chartBars, includeFormingCandle });
      const ctx = await new PineTS(provider, "TEST", "15", chartBars.length, t0, chartBars.at(-1)?.closeTime).run(new Indicator(script, {}));
      const plot = Object.values((ctx as unknown as { plots: Record<string, { title?: string; data: { value: number }[] }> }).plots).find((p) => p.title === "P");
      return plot?.data.at(-1)?.value;
    };
    // Newest bar 12:00-13:30 sits in the unfinished 12:00 candle: previous closed candle opened 08:00.
    expect(await read(true)).toBe(t0 + 8 * 3_600_000);
    expect(Number.isNaN(await read(false))).toBe(true);
  }, 30_000);

  it("reads closed spot 15m bars, never the futures candle path", async () => {
    const end = Date.UTC(2026, 11, 10, 4, 30);
    const calls: string[] = [];
    const bars = await loadSpotBars("UNIUSDT", end, async (path, base) => {
      calls.push(base + path);
      return [[end - 900_000, "4", "5", "3", "4.5", "10"]];
    }, 1);
    expect(calls[0]).toContain("https://api.binance.com/api/v3/klines?");
    expect(calls[0]).toContain("interval=15m");
    expect(bars[0]?.close).toBe(4.5);
    expect(bars[0]?.openTime).toBe(end - 900_000);
  });

  it("rejects missing closed spot bars instead of inventing a signal from futures data", async () => {
    await expect(loadSpotBars("UNIUSDT", Date.UTC(2026, 11, 10), async () => [])).rejects.toThrow("latest closed spot candle unavailable");
  });
});