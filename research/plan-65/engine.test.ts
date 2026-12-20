import { expect, test } from "bun:test";
import { type C, M15, H4, P, atr14, pivots, shift, sweep, fvg, entryPrice, resolve, netR, grossR, btcBias, makeBtc, btcCheck, pearson, inSession } from "./engine";
const k = (i: number, o: number, h: number, l: number, c: number, v = 1): C => ({ t: i * M15, o, h, l, c, v });
const flat = (n: number, p = 100): C[] => Array.from({ length: n }, (_, i) => k(i, p, p + 0.2, p - 0.2, i % 2 ? p + 0.1 : p - 0.1));
const setup = () => { const c = flat(22); c.push(k(22, 100, 101, 99.9, 100.5), k(23, 100.5, 100.6, 100, 100.2), k(24, 100.2, 101.05, 100.1, 100.4), k(25, 100.4, 100.5, 99.9, 100), k(26, 100, 100.3, 99.7, 99.8), k(27, 99.8, 100.5, 99.7, 100.4), k(28, 100.4, 101.3, 100.3, 100.9), k(29, 100.9, 101, 99.4, 99.5), k(30, 99.5, 99.6, 99, 99.1)); return c; };

test("bearish CISD: strong candle closes below the body of the origin candle; equal highs swept by a wick", () => {
  const c = setup(), s = shift(c, 29, "SHORT")!;
  expect(s.origin).toBe(26); expect(s.level).toBe(99.8); expect(s.extreme).toBe(101.3);
  expect(shift(c, 29, "LONG")).toBeNull();
  expect(sweep(c, pivots(c, true), atr14(c), s, 29)).toBe(101.05);
  const weak = setup(); weak[29] = k(29, 100.9, 101, 99.85, 99.9); // closes inside the origin body
  expect(shift(weak, 29, "SHORT")).toBeNull();
  const none = setup(); none[28] = k(28, 100.4, 101, 100.3, 100.9); // leg never goes beyond the equal highs
  expect(sweep(none, pivots(none, true), atr14(none), shift(none, 29, "SHORT")!, 29)).toBeNull();
});
test("entry = 50% of the origin body or of the FVG, whichever the pullback reaches first", () => {
  const c = setup(), s = shift(c, 29, "SHORT")!, g = fvg(c, s, 29)!;
  expect(g).toEqual({ m: 29, lo: 99.6, hi: 100.3 });
  expect(entryPrice(c, s, g, 99.1)).toBeCloseTo(99.9, 10); // origin body mid 99.9 is nearer than FVG mid 99.95
  expect(entryPrice(c, s, g, 99.92)).toBeCloseTo(99.95, 10);
  expect(entryPrice(c, s, g, 100)).toBeNull();
});
test("exits: partial at 1:1.5 then breakeven; SL with target in one candle is a loss; unfilled order is skipped", () => {
  const a = [100, 101, 98.5, 98] as const; // short: entry, SL, 1:1.5, 1:2
  expect(resolve([k(0, 99, 100, 98.9, 99.5), k(1, 99.5, 99.6, 97.9, 98)], 0, "SHORT", ...a).status).toBe("TP");
  expect(resolve([k(0, 99, 100, 98.9, 99.5), k(1, 99.5, 99.6, 98.4, 98.6), k(2, 98.6, 100.1, 97.5, 99)], 0, "SHORT", ...a).status).toBe("PARTIAL_BE");
  expect(resolve([k(0, 99, 100, 98.9, 99.5), k(1, 99.5, 101.5, 97.5, 98)], 0, "SHORT", ...a).status).toBe("SL");
  expect(resolve([k(0, 99, 101, 98.9, 99.5)], 0, "SHORT", ...a).reason).toBe("Stop Loss hit in the entry candle");
  expect(resolve(Array.from({ length: 13 }, (_, i) => k(i, 99, 99.5, 98.9, 99)), 0, "SHORT", ...a).status).toBe("NO_FILL");
  expect(P.orderLife).toBe(12);
});
test("costs: maker 0.02% on entry and targets, taker 0.05% + slippage 0.03% on stops", () => {
  expect(grossR("TP")).toBe(1.75); expect(grossR("PARTIAL_BE")).toBe(0.75);
  expect(netR("TP", 100, 101, 98.5, 98)).toBeCloseTo(1.75 - 0.0002 * (100 + 49.25 + 49), 10);
  expect(netR("PARTIAL_BE", 100, 101, 98.5, 98)).toBeCloseTo(0.75 - 0.0002 * (100 + 49.25) - 0.5 * 0.0008 * 100, 10);
  expect(netR("SL", 100, 101, 98.5, 98)).toBeCloseTo(-1 - 0.0002 * 100 - 0.0008 * 101, 10);
});
test("BTC filter: bias from EMA50 + last two swings; longs blocked when bearish, shorts when bullish", () => {
  const up: C[] = [], dn: C[] = [];
  for (let j = 0; j < 80; j++) { const z = j % 4 < 2 ? 1 : -0.5, p = 100 + j * 0.5 + z; up.push({ t: j * H4, o: p - 0.2, h: p + 0.3, l: p - 0.4, c: p, v: 1 }); const q = 200 - j * 0.5 - z; dn.push({ t: j * H4, o: q + 0.2, h: q + 0.4, l: q - 0.3, c: q, v: 1 }); }
  expect(btcBias(up)[79]).toBe("BULLISH"); expect(btcBias(dn)[79]).toBe("BEARISH"); expect(btcBias(up)[10]).toBe("NEUTRAL");
  const m = Array.from({ length: 80 * 16 }, (_, i) => k(i, 100, 100.2, 99.8, 100 + (i % 3) * 0.05));
  const b = makeBtc(m, up), i = m.length - 1;
  expect(btcCheck(b, m, i, "SHORT").block).toBe("BTC bias"); expect(btcCheck(b, m, i, "LONG").block).toBe(""); // under 30 days of history: correlation not available, not blocked
  expect(pearson([1, 2, 3, 4], [2, 4, 6, 9])).toBeGreaterThan(0.9); expect(pearson([1, 2, 3, 4], [4, 3, 2, 1])).toBeCloseTo(-1, 10); expect(P.corrMin).toBe(0.3);
  const spiky = m.slice(); spiky[i - 2] = k(i - 2, 100, 103, 99.8, 102);
  expect(btcCheck(makeBtc(spiky, dn), m, i, "SHORT").spike).toBe(true);
});
test("session = London / New York overlap only", () => {
  expect(inSession(Date.UTC(2026, 6, 1, 12))).toBe(true); expect(inSession(Date.UTC(2026, 6, 1, 16))).toBe(false);
  expect(inSession(Date.UTC(2026, 11, 1, 12))).toBe(false); expect(inSession(Date.UTC(2026, 11, 1, 16, 45))).toBe(true);
});
