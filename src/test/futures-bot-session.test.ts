// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { runIndicatorAudit, SOURCE_PATH, SOURCE_SHA256 } from "../../engine-worker/futures-bot/latest-indicator";
import { createHash } from "node:crypto";
import { loadSpotBars } from "../../engine-worker/futures-bot/signal-data";
import type { Bar15 } from "../../engine-worker/futures-bot/latest-indicator";

describe("Plan-22 spot session indicator", () => {
  it("keeps the uploaded session-filter source byte-identical and shipped in the worker", () => {
    expect(createHash("sha256").update(readFileSync(SOURCE_PATH)).digest("hex")).toBe(SOURCE_SHA256);
    const docker = readFileSync(new URL("../../engine-worker/Dockerfile", import.meta.url), "utf8");
    expect(docker).toContain("COPY research/plan-22/CRT_HTF_Zones_Session_Filter.pine");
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

  it("uses the uploaded 2R target rather than silently changing it to the screenshot's 1.5R", async () => {
    const bars = JSON.parse(readFileSync(new URL("./fixtures/plan22-uni-spot-15m.json", import.meta.url), "utf8")) as Bar15[];
    const result = await runIndicatorAudit("UNIUSDT", 0.001, bars);
    const signal = result.signals.find((value) => value.barOpen === Date.UTC(2026, 11, 3, 18, 15));
    if (!signal) throw new Error("Screenshot entry was not detected");
    expect(signal.target).toBeCloseTo(3.535533600000001, 10);
    expect((signal.entry - signal.target) / (signal.stop - signal.entry)).toBeCloseTo(2, 10);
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