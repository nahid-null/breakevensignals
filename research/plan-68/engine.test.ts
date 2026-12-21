import { expect, test } from "bun:test";
import { detect, follow, zones1h, momentum, M15, M1, H1, type C, type Signal } from "./engine";
const k = (t: number, o: number, h: number, l: number, c: number): C => ({ t, o, h, l, c });
// Rising market: swing high 105 at index 2, green leg (candles 5-7) closes above it, then a bearish momentum candle closes below the origin candle's low.
const sell15 = (): C[] => [
  [100, 101, 99, 100.5], [100.5, 103, 100, 102.5], [102.5, 105, 102, 104], [104, 104.5, 102, 102.5], [102.5, 103, 101, 101.5],
  [101.5, 104, 101, 103.5], [103.5, 105, 103, 104.8], [104.8, 106.5, 104.5, 106], // BOS at 7, origin = candle 5: zone 101 (low) .. 101.5 (open)
  [106, 107, 105, 105.4], [105.4, 105.6, 100.2, 100.4], // candle 8 red, candle 9 = break candle (closes 100.4 < 101, body 5.0 of 5.4)
].map((r, i) => k(i * M15, r[0], r[1], r[2], r[3]));
const zone = (lo: number, hi: number, dir: "SELL" | "BUY" = "SELL") => [{ kind: "FVG" as const, dir, lo, hi, knownAt: -1, brokenAt: Infinity }];

test("SELL: entry at the lower edge of the origin zone, SL at 50% of the candle before the break + spread, TP exactly 1:3", () => {
  const { signals } = detect(sell15(), zone(106.8, 108), 0.1);
  expect(signals.length).toBe(1);
  const s = signals[0];
  expect([s.side, s.zoneLo, s.zoneHi, s.entry]).toEqual(["SELL", 101, 101.5, 101]);
  expect(s.sl).toBeCloseTo(106.1, 6); // (107 + 105) / 2 = 106, + 1 tick
  expect(s.tp).toBeCloseTo(101 - 3 * 5.1, 6);
  expect(s.sigT).toBe(10 * M15);
});
test("1H filter is required: no signal when price never reached an unbroken 1H bearish zone", () => {
  const r = detect(sell15(), zone(107.5, 108), 0.1);
  expect(r.signals.length).toBe(0); expect(r.rejects.filter1h).toBe(1);
  expect(detect(sell15(), [{ ...zone(106.8, 108)[0], brokenAt: 5 * M15 }], 0.1).signals.length).toBe(0);
});
test("a wick or a weak candle below the zone is not a break", () => {
  const c = sell15(); c[9] = k(9 * M15, 105.4, 105.6, 97, 100.4); // body 5.0 of 8.6 = 58%
  const r = detect(c, zone(106.8, 108), 0.1);
  expect(momentum(c[9])).toBe(false); expect(r.signals.length).toBe(0); expect(r.rejects.breakNotMomentum).toBe(1);
});
test("1H zones: bearish FVG = high of candle 3 below low of candle 1, broken by a 1H close above it", () => {
  const h = [k(0, 110, 111, 108, 108.5), k(H1, 108.5, 108.6, 104, 104.2), k(2 * H1, 104.2, 106, 103, 105), k(3 * H1, 105, 109, 104.9, 108.8)];
  const z = zones1h(h).find((q) => q.kind === "FVG" && q.dir === "SELL")!;
  expect([z.lo, z.hi, z.knownAt, z.brokenAt]).toEqual([106, 108, 3 * H1, 4 * H1]);
});
test("follow: retest fills the limit, then TP / SL; cancels follow the PDF list", () => {
  const s: Signal = { side: "SELL", bosT: 0, originT: 0, breakT: 0, sigT: 0, zoneLo: 100, zoneHi: 101, entry: 100, sl: 102, tp: 94, filter: "" };
  const m = (rows: number[][]) => rows.map((r, i) => k(i * M1, r[0], r[1], r[2], r[3]));
  expect(follow(s, m([[98, 99, 97, 98], [98, 100, 98, 99.5], [99.5, 99.8, 93.9, 94.5]]), 0)).toMatchObject({ status: "TP HIT", r: 3, fillT: M1 });
  expect(follow(s, m([[98, 100.5, 97, 100], [100, 102, 99, 101]]), 0)).toMatchObject({ status: "SL HIT", r: -1 });
  expect(follow(s, m([[98, 99, 93.5, 94], [94, 100.5, 94, 100]]), 0)).toMatchObject({ status: "NOT FILLED", reason: "take profit level reached before the retest" });
  expect(follow(s, m([[98, 102.5, 97, 98]]), 0)).toMatchObject({ status: "SL HIT", reason: "stop in the entry minute" });
  const quiet = Array.from({ length: 20 * 15 + 2 }, (_, i) => k(i * M1, 98, 99, 97, 98));
  expect(follow(s, quiet, 0)).toMatchObject({ status: "NOT FILLED", reason: "no retest within 20 candles" });
});
test("BUY is the exact mirror", () => {
  const c = sell15().map((x) => k(x.t, 200 - x.o, 200 - x.l, 200 - x.h, 200 - x.c));
  const { signals } = detect(c, zone(92, 93.2, "BUY"), 0.1);
  expect(signals.length).toBe(1);
  expect([signals[0].side, signals[0].entry]).toEqual(["BUY", 99]);
  expect(signals[0].sl).toBeCloseTo(93.9, 6); expect(signals[0].tp).toBeCloseTo(99 + 3 * 5.1, 6);
});
