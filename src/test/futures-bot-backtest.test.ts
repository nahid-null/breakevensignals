// @vitest-environment node
import { describe, expect, it } from "vitest";
import { replayAccount, type Paths } from "../../research/plan-22/replay";
import type { LatestSignal, Bar15 } from "../../engine-worker/futures-bot/latest-indicator";
import type { SymbolFilters } from "@/lib/futures-bot/risk";

const at = Date.UTC(2026, 10, 10, 8);
const signal: LatestSignal = { id: "X-spot-long", symbol: "X", side: "LONG", entry: 100, stop: 96, target: 108, barOpen: at - 900_000, confirmedAt: at, zones: 6, session: "London" };
const minute: Bar15 = { openTime: at, open: 99.8, high: 110, low: 99, close: 108, volume: 10 };
const filter: SymbolFilters = { stepSize: 0.001, minQty: 0.001, maxQty: 1000, tickSize: 0.01, minNotional: 5 };
const run = (path: Paths) => replayAccount([signal], new Map([["X", path]]), new Map([["X", filter]]), new Map([["X", [{ notionalCap: 50_000, mmr: 0.005, maxLeverage: 50 }]]]), at + 60_000);

describe("Plan-22 historical execution evidence", () => {
  it("keeps the spot signal price separate from the next futures minute fill", () => {
    const result = run({ minutes: [minute], marks: [minute], funding: [] });
    expect(result.records[0]?.signalPrice).toBe(100);
    expect(result.records[0]?.entry).toBe(99.8);
    expect(result.records[0]?.result).toBe("TARGET");
  });

  it("matches the live adapter's MARK_PRICE triggers, not a last-price-only target touch", () => {
    const result = run({ minutes: [minute], marks: [{ ...minute, high: 105, close: 104 }], funding: [] });
    expect(result.records[0]?.result).toBe("OPEN");
    expect(result.account.open).toHaveLength(1);
  });

  it("reconciles wallet cash exactly with entry/exit fees and real-time funding", () => {
    const result = run({ minutes: [minute], marks: [minute], funding: [{ time: at + 30_000, rate: 0.0001, mark: 100 }] });
    const trade = result.records[0];
    if (!trade) throw new Error("Trade not simulated");
    expect(trade.fees).toBeCloseTo(trade.quantity * (99.8 + 108) * 0.0005, 10);
    expect(trade.funding).toBeCloseTo(-trade.quantity * 100 * 0.0001, 10);
    expect(result.account.realizedBalance).toBeCloseTo(100 + trade.net, 10);
    expect(trade.balanceAfter).toBeCloseTo(100 + trade.net, 10);
  });
});