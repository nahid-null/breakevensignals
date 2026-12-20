import { expect, test } from "bun:test";
import { type C, M15, netR, resolve, shift, fvg, inSession, RULES } from "./engine";
const k = (i: number, o: number, h: number, l: number, c: number): C => ({ t: i * M15, o, h, l, c, v: 1 });
const flat = (n: number, p = 100): C[] => Array.from({ length: n }, (_, i) => k(i, p, p + 0.2, p - 0.2, i % 2 ? p + 0.1 : p - 0.1));

test("bearish CISD: strong candle closes below the open of the first candle of the bullish leg", () => {
  const c = flat(13);
  c.push(k(13, 100, 101.1, 99.9, 101), k(14, 101, 102.1, 100.9, 102), k(15, 102, 102.2, 99.4, 99.5));
  const s = shift(c, 15, "SHORT")!;
  expect(s.level).toBe(100); expect(s.extreme).toBe(102.2); expect(s.s).toBe(13);
  expect(shift(c, 15, "LONG")).toBeNull();
  c[15] = k(15, 102, 102.2, 100.4, 100.5); // closes above the origin open: no shift
  expect(shift(c, 15, "SHORT")).toBeNull();
});
test("fair value gap gives the pullback entry at its near edge", () => {
  const c = flat(13);
  c.push(k(13, 100, 101.1, 99.9, 101), k(14, 101, 102.1, 100.9, 102), k(15, 102, 102.2, 99.4, 99.5), k(16, 99.5, 99.8, 99, 99.2));
  expect(fvg(c, shift(c, 15, "SHORT")!, 15)).toEqual({ m: 15, near: 99.8, far: 100.9 });
});
test("Stop Loss and Take Profit in the same candle is a loss; no pullback is skipped", () => {
  const c = [k(0, 99, 99.5, 98.9, 99), k(1, 99, 100, 98.9, 99.5), k(2, 99.5, 101.5, 96.5, 97)];
  expect(resolve(c, 0, "SHORT", 100, 101, 98).status).toBe("LOSS");
  expect(resolve([k(0, 99, 99.5, 97.9, 98)], 0, "SHORT", 100, 101, 98).status).toBe("NO_RETRACE");
  expect(resolve([k(0, 99, 100, 98.9, 99.5), k(1, 99.5, 99.6, 97.9, 98)], 0, "SHORT", 100, 101, 98).status).toBe("WIN");
  expect(resolve([k(0, 99, 101, 98.9, 99.5)], 0, "SHORT", 100, 101, 98).reason).toBe("Stop Loss hit in the entry candle");
});
test("costs: maker 0.02% both sides on a win, maker + taker 0.05% + slippage 0.03% on a stop-out", () => {
  expect(netR(100, 101, 98, true)).toBeCloseTo(2 - (0.02 + 0.0196) / 1, 10);
  expect(netR(100, 101, 98, false)).toBeCloseTo(-1 - (0.02 + 0.0808) / 1, 10);
  expect(RULES.rr).toBe(2);
});
test("session = London / New York overlap only", () => {
  expect(inSession(Date.UTC(2026, 9, 1, 12))).toBe(true); expect(inSession(Date.UTC(2026, 9, 1, 16))).toBe(false);
  expect(inSession(Date.UTC(2026, 11, 1, 12))).toBe(false); expect(inSession(Date.UTC(2026, 11, 1, 16, 45))).toBe(true);
});
