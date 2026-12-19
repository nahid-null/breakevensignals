import { expect, test } from "bun:test";
import { check, findEntry, outcome, runCoin, stop, strong, type Candle } from "./engine";

const H = 3_600_000, M = 60_000;
const k = (o: number, c: number, h = Math.max(o, c), l = Math.min(o, c)): Candle => ({ t: 0, o, h, l, c });
const stamp = (cs: Candle[], step: number, t0 = 0) => cs.map((c, i) => ({ ...c, t: t0 + i * step }));
/** 16-candle downtrend: bearish body 2, bullish body 1 at the given positions; then the trigger candle. */
function down(bulls: number[], trigger: (p: number) => Candle, bullBody = 1) {
  const cs: Candle[] = []; let p = 200;
  for (let i = 0; i < 16; i++) { const up = bulls.includes(i); const c = up ? p + bullBody : p - 2; cs.push(k(p, c)); p = c; }
  cs.push(trigger(p)); return stamp(cs, H);
}
const flip = (cs: Candle[]) => cs.map((c) => ({ t: c.t, o: -c.o, c: -c.c, h: -c.l, l: -c.h }));
const bulls = [3, 7, 11, 14];

test("LONG setup: >= 12 bearish of 16, small bullish bodies, CISD level = open of the last bullish candle", () => {
  const h1 = down(bulls, (p) => k(p, p + 4));
  expect(check(h1, 16, "LONG")).toEqual({ ok: true, level: h1[14].o, trend: 12, counter: 4 });
});
test("fewer than 12 bearish candles is rejected", () => {
  expect(check(down([3, 7, 9, 11, 14], (p) => k(p, p + 4)), 16, "LONG")).toEqual({ ok: false, reason: "fewer than 12 trend candles" });
});
test("a bullish candle with a body as big as the average bearish body is rejected; a long wick is fine", () => {
  expect(check(down(bulls, (p) => k(p, p + 4), 2), 16, "LONG")).toMatchObject({ ok: false, reason: "counter-trend candle with a big body" });
  const h1 = down(bulls, (p) => k(p, p + 4)); h1[7].h += 9; h1[7].l -= 9;
  expect(check(h1, 16, "LONG").ok).toBe(true);
});
test("the candle before the trigger must be bearish", () => {
  expect(check(down([3, 7, 11, 15], (p) => k(p, p + 4)), 16, "LONG")).toMatchObject({ ok: false, reason: "candle before the trigger is not the trend colour" });
});
test("the trigger must close above the CISD level, a wick is not enough", () => {
  expect(check(down(bulls, (p) => k(p, p + 0.5, p + 9)), 16, "LONG")).toMatchObject({ ok: false, reason: "trigger candle did not close beyond the CISD level" });
  expect(check(down(bulls, (p) => k(p, p - 1)), 16, "LONG")).toMatchObject({ ok: false, reason: "no trigger candle (trend colour or doji)" });
});
test("16 bearish candles give no CISD level", () => {
  expect(check(down([], (p) => k(p, p + 4)), 16, "LONG")).toMatchObject({ ok: false, reason: "no counter-trend candle in the window (no CISD level)" });
});
test("SHORT is the exact mirror", () => {
  const h1 = flip(down(bulls, (p) => k(p, p + 4)));
  expect(check(h1, 16, "SHORT")).toEqual({ ok: true, level: h1[14].o, trend: 12, counter: 4 });
  expect(check(h1, 16, "LONG").ok).toBe(false);
});
test("1m entry candle: bigger than the previous, closes beyond the zone, >= 80% beyond the zone", () => {
  const prev = k(100, 100.2, 100.3, 99.9); // range 0.4
  expect(strong(k(99.9, 100.9, 101, 99.8), prev, "LONG", 100)).toBe(true); // 1.0 of 1.2 above the zone = 83%
  expect(strong(k(99.7, 100.9, 101, 99.7), prev, "LONG", 100)).toBe(false); // 1.0 of 1.3 = 77%
  expect(strong(k(99.8, 100.8, 100.8, 99.8), prev, "LONG", 100)).toBe(true); // 0.8 of 1.0 = 80%
  expect(strong(k(100.1, 100.3, 100.4, 100.1), prev, "LONG", 100)).toBe(false); // not bigger than previous
  expect(strong(k(100.5, 99.9, 100.6, 99.6), prev, "LONG", 100)).toBe(false); // closes below the zone
  expect(strong(k(100.2, 99.2, 100.2, 99.2), prev, "SHORT", 100)).toBe(true);
});
test("SL = entry candle wick, else the previous candle's wick", () => {
  expect(stop(k(100, 101, 101.2, 99.7), k(99, 100, 100, 98.5), "LONG")).toBe(99.7);
  expect(stop(k(100, 101, 101.2, 100), k(99, 100, 100, 98.5), "LONG")).toBe(98.5);
  expect(stop(k(100, 99, 100, 98.5), k(101, 100, 101.4, 100), "SHORT")).toBe(101.4);
});
const flat = (n: number, p = 100.5) => Array.from({ length: n }, () => k(p, p, p + 0.05, p - 0.05));
test("entry = close of the first strong candle, TP = entry + 10 x risk", () => {
  const m1 = stamp([...flat(3), k(100.5, 101, 101.1, 100.4), ...flat(3, 101)], M);
  const w = findEntry(m1, 1, "LONG", 100, 99);
  expect(w).toMatchObject({ kind: "ENTRY", k: 3, entry: 101, sl: 100.4 });
  expect((w as { tp: number }).tp).toBeCloseTo(107, 9);
});
test("setup is cancelled when price breaks the trigger candle's low before an entry", () => {
  const m1 = stamp([...flat(2), k(100.5, 99.5, 100.5, 98.9), k(99.5, 101, 101.1, 99.4)], M);
  expect(findEntry(m1, 1, "LONG", 100, 99)).toEqual({ kind: "CANCELLED", time: 3 * M });
});
test("setup expires after 24 hours without an entry", () => {
  const m1 = stamp([...flat(1442), k(100.5, 101, 101.1, 100.4)], M);
  expect(findEntry(m1, 1, "LONG", 100, 99)).toEqual({ kind: "EXPIRED", time: M + 86_400_000 });
});
test("SL and TP inside one 1m candle counts as SL; outcome starts on the next candle", () => {
  const m1 = stamp([k(100, 101, 108, 99), k(101, 101, 108, 100.3), k(101, 101, 108, 101)], M);
  expect(outcome(m1, 0, "LONG", 100.4, 107)).toEqual({ result: "SL", exit: 2 * M });
  expect(outcome(m1, 1, "LONG", 100.4, 107)).toEqual({ result: "TP", exit: 3 * M });
  expect(outcome(m1, 2, "LONG", 100.4, 107)).toEqual({ result: "OPEN", exit: null });
});
test("runCoin: one trade per setup; a later setup whose entry comes while a trade is open on the coin is skipped", () => {
  const a = down(bulls, (p) => k(p, p + 4)), p = a[16].c;
  const second = down(bulls, (q) => k(q, q + 4)).map((c) => ({ ...c, o: c.o - 200 + p, c: c.c - 200 + p, h: c.h - 200 + p, l: c.l - 200 + p }));
  const h1 = stamp([...a, ...second], H); // triggers at index 16 and 33
  const zone = h1[16].c, big = k(zone + 1, zone + 1.2, zone + 1.25, zone + 0.95);
  const m1 = stamp([k(zone, zone, zone + 0.05, zone - 0.05), k(zone, zone + 1, zone + 1.1, zone - 0.1), ...flat(17 * 60 + 5, zone + 1), big, ...flat(5, zone + 1)], M, 17 * H - M);
  const res = runCoin(h1, m1, [[0, 100 * H]]);
  expect(res.setups.map((s) => [s.trigger, s.status])).toEqual([[16 * H, "TRADE"], [33 * H, "SKIPPED: another trade open on this coin"]]);
  expect(res.setups[0]).toMatchObject({ dir: "LONG", entry: zone + 1, sl: zone - 0.1, result: "OPEN", entryTime: 17 * H + M });
  expect(res.setups[1].entry).toBeUndefined();
});
