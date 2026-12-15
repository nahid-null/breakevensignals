// Plan-44 — bun test research/plan-44/engine.test.ts
import { expect, test } from "bun:test";
import { Builder, dailyBias, fixedTarget, PLAN45_FIXED_RR, resultR, valueArea, weeklyRegime, weekStart, type Profile } from "./engine";

const prof = (poc: number, val: number, vah: number, close = poc): Profile => ({ start: 0, poc, vah, val, high: vah + 1, low: val - 1, open: poc, close, volume: 1, candles: 1440 });
test("VPOC is the bin with the most volume and the value area holds 70% of it", () => {
  const v = new Map([[1, 5], [2, 10], [3, 40], [4, 30], [5, 10], [6, 5]]), a = valueArea(v, 0.7);
  expect(a.poc).toBe(3); expect(a.lo).toBe(3); expect(a.hi).toBe(4); // 40 + 30 = 70 of 100
});
test("a candle's volume is spread evenly over the price bins its range covers", () => {
  const b = new Builder(1, 0); b.add({ t: 0, o: 10.5, h: 12.5, l: 10.5, c: 12.5, q: 300, tb: 150 }); b.add({ t: 60_000, o: 12.5, h: 12.9, l: 12.1, c: 12.2, q: 50, tb: 10 });
  const p = b.profile(); expect(p.poc).toBe(12.5); expect(p.high).toBe(12.9); expect(p.low).toBe(10.5); expect(p.volume).toBe(350);
});
test("weekly context: imbalance only when yesterday's VPOC and close are both outside the previous weekly value", () => {
  const ref = prof(100, 95, 105);
  expect(weeklyRegime(prof(108, 106, 110, 109), ref)).toBe("Bullish Imbalance");
  expect(weeklyRegime(prof(92, 90, 94, 91), ref)).toBe("Bearish Imbalance");
  expect(weeklyRegime(prof(101, 98, 103, 102), ref)).toBe("Balanced");
  expect(weeklyRegime(prof(104, 101, 107, 106), ref)).toBe("Transition / Unconfirmed");
});
test("daily bias needs three rising VPOCs and a higher value area; flat or overlapping VPOCs give no direction", () => {
  expect(dailyBias(prof(100, 98, 102), prof(103, 101, 105), prof(106, 104, 108)).s).toBe(1);
  expect(dailyBias(prof(106, 104, 108), prof(103, 101, 105), prof(100, 98, 102)).s).toBe(-1);
  expect(dailyBias(prof(100, 98, 102), prof(103, 101, 105), prof(103, 102, 106)).s).toBe(0); // VPOC flat
  expect(dailyBias(prof(100, 98, 102), prof(103, 101, 105), prof(104, 100, 106)).s).toBe(0); // value area did not shift up
});
test("weeks start on Monday 00:00 UTC", () => {
  expect(new Date(weekStart(Date.parse("2026-06-03T12:00:00Z"))).toISOString()).toBe("2026-06-01T00:00:00.000Z");
  expect(new Date(weekStart(Date.parse("2026-06-07T23:59:00Z"))).toISOString()).toBe("2026-06-01T00:00:00.000Z");
});
test("result in R subtracts fees, slippage and spread; a stop costs more than 1R", () => {
  const win = resultR(100, 99, 102, 1, true, 0.01), loss = resultR(100, 99, 99, 1, false, 0.01);
  expect(win.gross).toBe(2); expect(win.net).toBeLessThan(2); expect(win.net).toBeGreaterThan(1.8);
  expect(loss.gross).toBe(-1); expect(loss.net).toBeLessThan(-1.1);
});
test("Plan-45: Take Profit is exactly 3 × the risk from Entry and Stop Loss, for LONG and SHORT", () => {
  expect(PLAN45_FIXED_RR).toBe(3);
  expect(fixedTarget(100, 99, PLAN45_FIXED_RR)).toBe(103); // LONG: entry 100, stop 99, risk 1
  expect(fixedTarget(100, 101, PLAN45_FIXED_RR)).toBe(97); // SHORT: entry 100, stop 101, risk 1
  expect(fixedTarget(2.431, 2.418, PLAN45_FIXED_RR)).toBe(2.47);
});
