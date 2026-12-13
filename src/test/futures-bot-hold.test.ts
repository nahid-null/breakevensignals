// @vitest-environment node
// Plan-34: Sniper Signal (Hold Until Next Signal) on 5m; BCH/NEAR/LINK one fixed slot each; 30% margin, 2x isolated; no stop/target.
import { describe, expect, it } from "vitest";
import { HOLD, holdTrades, runSniperHold, type Bar5 } from "@/lib/engine/sniper-hold";
import { sizeHoldTrade } from "@/lib/futures-bot/risk";
import { HOLD_SLOTS, HOLD_SYMBOLS } from "@/lib/futures-bot/symbols";
import { loadSniperSource } from "../../engine-worker/futures-bot/sniper-indicator";

const M5 = HOLD.chartMs, H12 = HOLD.signalTfMs, T0 = Date.UTC(2026, 5, 1);
const bar = (i: number, close: number, open = close): Bar5 => ({ openTime: T0 + i * M5, open, high: Math.max(open, close) + 0.5, low: Math.min(open, close) - 0.5, close, volume: 1 });

describe("Sniper Hold Until Next Signal port", () => {
  it("loads only the byte-identical uploaded source", () => {
    expect(loadSniperSource()).toContain('indicator("Sniper Signal (Hold Until Next Signal)"');
  });

  it("signals on every cross of the 5m close over the 12h open, with entry at the signal candle's close", () => {
    const closes = [99.5, 99, 101, 102, 98, 97, 103]; // 12h open = 100 (bar 0 open)
    const bars = closes.map((c, i) => bar(i, c, i === 0 ? 100 : c));
    const sigs = runSniperHold("TESTUSDT", bars, "LIVE");
    expect(sigs.map((s) => [s.side, s.entry])).toEqual([["LONG", 101], ["SHORT", 98], ["LONG", 103]]);
    expect(sigs[0]).toMatchObject({ barOpen: T0 + 2 * M5, confirmedAt: T0 + 3 * M5 });
  });

  it("each trade is held until the next signal and closed at that signal's close", () => {
    const bars = [99.5, 99, 101, 102, 98, 97, 103].map((c, i) => bar(i, c, i === 0 ? 100 : c));
    const trades = holdTrades(runSniperHold("TESTUSDT", bars, "LIVE"), 104);
    expect(trades[0]?.exitPrice).toBe(98);
    expect(trades[0]?.movePct).toBeCloseTo(((98 - 101) / 101) * 100, 12);
    expect(trades[1]?.movePct).toBeCloseTo(((98 - 103) / 98) * 100, 12);
    expect(trades[2]).toMatchObject({ exitAt: null, exitPrice: null });
    expect(trades[2]?.movePct).toBeCloseTo(((104 - 103) / 103) * 100, 12); // running trade marked at the last close
  });

  it("history mode uses each 12h candle's final close (TradingView reloaded chart), live mode does not", () => {
    const n = H12 / M5;
    const bars: Bar5[] = [];
    for (let i = 0; i < n; i++) bars.push(bar(i, i === n - 1 ? 99 : 100.5, i === 0 ? 100 : 100.5));
    for (let i = n; i < 2 * n; i++) bars.push(bar(i, i === 2 * n - 1 ? 102 : 98.5, i === n ? 99 : 98.5));
    expect(runSniperHold("TESTUSDT", bars, "HISTORY").map((s) => [s.side, s.barOpen])).toContainEqual(["LONG", T0 + n * M5]);
    expect(runSniperHold("TESTUSDT", bars, "LIVE").map((s) => [s.side, s.barOpen])).not.toContainEqual(["LONG", T0 + n * M5]);
  });
});

describe("Plan-34 slots and sizing", () => {
  const filters = { stepSize: 0.001, minQty: 0.001, maxQty: 1e9, tickSize: 0.01, minNotional: 5 };
  const base = { marginPct: 0.3, leverage: 2, maxNotional: 20_000, side: "LONG" as const, filters };

  it("slot 1 is BCHUSDT, slot 2 NEARUSDT, slot 3 LINKUSDT, and no other coin is scanned", () => {
    expect(HOLD_SLOTS).toEqual({ BCHUSDT: 1, NEARUSDT: 2, LINKUSDT: 3 });
    expect(HOLD_SYMBOLS).toEqual(["BCHUSDT", "NEARUSDT", "LINKUSDT"]);
  });

  it("uses 30% of the main balance as margin at 2x: $100 -> $30 margin, $60 position", () => {
    const r = sizeHoldTrade({ ...base, balance: 100, free: 100, entry: 10 });
    expect(r).toMatchObject({ ok: true, qty: 6, notional: 60, margin: 30 });
  });

  it("never commits more than the free margin", () => {
    const r = sizeHoldTrade({ ...base, balance: 100, free: 20, entry: 10 });
    expect(r).toMatchObject({ ok: true, qty: 4, margin: 20 });
    if (r.ok) expect(r.notes).toContain("Margin Limited");
  });

  it("skips an order below Binance's minimum instead of enlarging it", () => {
    expect(sizeHoldTrade({ ...base, balance: 5, free: 5, entry: 10, filters: { ...filters, minNotional: 20 } }).ok).toBe(false);
  });

  it("refuses 2x when Binance's bracket does not allow it", () => {
    const r = sizeHoldTrade({ ...base, balance: 100, free: 100, entry: 10, brackets: [{ notionalCap: 1e9, mmr: 0.01, maxLeverage: 1 }] });
    expect(r).toEqual({ ok: false, reason: "Leverage not allowed by Binance bracket" });
  });

  it("a 2x isolated long is liquidated only after roughly a 50% fall (no stop-loss)", () => {
    const r = sizeHoldTrade({ ...base, balance: 100, free: 100, entry: 10, brackets: [{ notionalCap: 1e9, mmr: 0.005, maxLeverage: 75 }] });
    expect(r.ok && r.liquidation).toBeCloseTo((30 - 60) / (6 * 0.005 - 6), 9);
  });
});
