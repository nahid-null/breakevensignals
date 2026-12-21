import { expect, test } from "bun:test";
import { orderBlocks, blockFor, flip, H4, type C, type Sig } from "./engine";
const k = (rows: number[][]): C[] => rows.map(([o, h, l, c], i) => ({ t: i * H4, o, h, l, c, v: 1 }));
// index:        0                1                2 (swing low 95)  3                 4                5 green (block)     6 breaks 95        7                  8 closes above block
const H = k([[110, 112, 105, 106], [106, 107, 100, 101], [101, 102, 95, 99], [99, 104, 98, 103], [103, 106, 101, 105], [105, 108, 104, 107], [107, 107.5, 93, 94], [94, 100, 92, 99], [99, 109, 98, 108.5]]);
const sig = (side: "SELL" | "BUY", sigT: number): Sig => ({ side, sigT, sweep: true } as Sig);
const c15 = (t: number, h: number, l: number): C => ({ t, o: l, h, l, c: h, v: 1 });

test("bearish block = last bullish candle before the 4H close below a swing low; known at that close; invalid after a 4H close above its high", () => {
  const b = orderBlocks(H).filter((x) => x.side === "SELL");
  expect(b).toEqual([{ side: "SELL", lo: 104, hi: 108, candleT: 5 * H4, knownAt: 7 * H4, brokenAt: 9 * H4 }]);
});
test("no block without a close below the swing low (a wick is not enough)", () => {
  const h = H.slice(0, 6).concat(k([[107, 107.5, 93, 95.5]]).map((x) => ({ ...x, t: 6 * H4 })));
  expect(orderBlocks(h).filter((x) => x.side === "SELL")).toEqual([]);
});
test("bullish block is the exact mirror, in real prices", () => {
  const m = flip(H).map((x) => ({ ...x, o: x.o + 300, h: x.h + 300, l: x.l + 300, c: x.c + 300 }));
  expect(orderBlocks(m).filter((x) => x.side === "BUY")).toEqual([{ side: "BUY", lo: 192, hi: 196, candleT: 5 * H4, knownAt: 7 * H4, brokenAt: 9 * H4 }]);
});
test("sweep candle: inside or touching counts; outside, too early, wrong side or an invalid block do not", () => {
  const b = orderBlocks(H), t = 7 * H4 + 900_000;
  expect(blockFor(sig("SELL", t + 900_000), c15(t, 104, 103), b)?.lo).toBe(104); // touches the low edge
  expect(blockFor(sig("SELL", t + 900_000), c15(t, 106, 105), b)?.hi).toBe(108); // inside
  expect(blockFor(sig("SELL", t + 900_000), c15(t, 103.9, 103), b)).toBeNull(); // below it
  expect(blockFor(sig("SELL", t + 900_000), c15(t, 110, 108.1), b)).toBeNull(); // above it
  expect(blockFor(sig("SELL", 7 * H4), c15(7 * H4 - 900_000, 106, 105), b)).toBeNull(); // the breaking 4H candle had not closed yet
  expect(blockFor(sig("BUY", t + 900_000), c15(t, 106, 105), b)).toBeNull(); // a bearish block is not for BUY
  expect(blockFor(sig("SELL", 9 * H4 + 900_000), c15(t, 106, 105), b)).toBeNull(); // block invalid before the signal
  expect(blockFor({ ...sig("SELL", t + 900_000), sweep: false }, c15(t, 106, 105), b)).toBeNull(); // no sweep, no sweep candle
});
