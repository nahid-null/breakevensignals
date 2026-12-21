import { expect, test } from "bun:test";
import { trend4h, trendAt, firstTap, fvgKnown, londonNy, follow, follow5m, manage, H4, M15, M1, type C, type Cols, type Fund, type Block, type Order } from "./engine";
const k = (t: number, o: number, h: number, l: number, c: number): C => ({ t, o, h, l, c, v: 1 });
const cols = (rows: number[][], t0 = Date.UTC(2024, 5, 3, 8)): Cols => ({ t: Float64Array.from(rows.map((_, i) => t0 + i * M1)), o: Float64Array.from(rows.map((r) => r[0])), h: Float64Array.from(rows.map((r) => r[1])), l: Float64Array.from(rows.map((r) => r[2])), c: Float64Array.from(rows.map((r) => r[3])) });
const noFund: Fund = { t: new Float64Array(0), r: new Float64Array(0) }, any = () => true, T0 = Date.UTC(2024, 5, 3, 8);
const sell = (x: Partial<Order> = {}): Order => ({ side: "SELL", startT: T0, armT: T0, entry: 100, sl: 102, tp: 94, far: 101, extreme: 101.8, ...x });

test("filter 1: trend is up only after two rising swing highs and two rising swing lows, and is known only at the confirming close", () => {
  const p = [10, 11, 13, 11, 9, 11, 14, 16, 14, 12, 14, 17, 15, 14, 16]; // highs at 2 (13.5), 7 (16.5), 11 (17.5); lows at 4 (8.5), 9 (11.5)
  const h = p.map((x, i) => k(i * H4, x, x + 0.5, x - 0.5, x)), tr = trend4h(h);
  expect(tr[10]).toBe(0); // second low (index 9) not confirmed until candle 11 closes
  expect(tr[11]).toBe(1);
  expect(trendAt(h, tr, 12 * H4)).toBe(1); expect(trendAt(h, tr, 11 * H4)).toBe(0);
});
test("filter 2: a block touched, left and touched again is not a first tap; one unbroken visit is", () => {
  const b: Block[] = [{ side: "SELL", lo: 10, hi: 11, candleT: 0, knownAt: 0, brokenAt: Infinity }];
  const mk = (hs: number[]) => hs.map((h, i) => k(i * M15, h - 1, h, h - 1.5, h - 1));
  expect(firstTap("SELL", 5 * M15, mk([9, 9, 10.2, 10.5]), 3, b)).toBe(true);
  expect(firstTap("SELL", 5 * M15, mk([10.2, 9, 9, 10.5]), 3, b)).toBe(false);
});
test("filter 3: gap inside the CISD move, known at the close of its third candle; no gap = 0", () => {
  const c = [k(0, 10, 11, 9.9, 11), k(M15, 11, 12, 10.9, 12), k(2 * M15, 12, 12.1, 9.5, 9.6), k(3 * M15, 9.6, 9.8, 9, 9.1)];
  expect(fvgKnown(c, 0, 2, "SELL")).toBe(4 * M15); // candle 1 low 10.9 > candle 3 high 9.8, known when candle 3 closes
  c[3] = k(3 * M15, 9.6, 11, 9, 9.1);
  expect(fvgKnown(c, 0, 2, "SELL")).toBe(0);
});
test("filter 5: London and New York hours follow daylight saving", () => {
  expect(londonNy(Date.UTC(2024, 0, 10, 7, 30))).toBe(false); // winter: London opens 08:00 UTC
  expect(londonNy(Date.UTC(2024, 6, 10, 7, 30))).toBe(true); // summer: 07:00 UTC
  expect(londonNy(Date.UTC(2024, 0, 10, 21, 30))).toBe(true); // New York winter until 22:00 UTC
  expect(londonNy(Date.UTC(2024, 6, 10, 21, 30))).toBe(false);
});
test("a touch does not fill a limit order; trading beyond it does; a touch of the target is not a take profit", () => {
  const touch = cols([[99, 100, 98.9, 99.5], [99.5, 99.6, 93.9, 95]]);
  expect(follow(sell(), touch, noFund, any).status).toBe("NOT FILLED");
  const fill = cols([[99, 100.1, 98.9, 99.5], [99.5, 99.6, 94, 95], [95, 95, 93.9, 94]]);
  const r = follow(sell(), fill, noFund, any);
  expect(r.status).toBe("TP HIT"); expect(r.endT).toBe(T0 + 3 * M1); expect(r.r).toBeCloseTo(3);
  expect(follow(sell(), cols([[99, 100.1, 98.9, 99.5], [99.5, 102, 93, 95]]), noFund, any).status).toBe("SL HIT"); // SL and TP in one candle = SL
});
test("funding: a long pays a positive rate, a short receives it, only for payments while the position is open", () => {
  const m = cols([[99, 100.1, 99, 100], [100, 100, 99.5, 100], [100, 102, 100, 102]]);
  const fund: Fund = { t: Float64Array.from([T0, T0 + M1, T0 + 10 * M1]), r: Float64Array.from([0.01, 0.01, 0.01]) };
  const s = follow(sell(), m, fund, any);
  expect(s.status).toBe("SL HIT"); expect(s.funding).toBeCloseTo((0.01 * 100) / 2); // only the payment at T0 + 1 minute
  const l = manage("BUY", T0, 100, 98, 106, false, 0, cols([[100, 100, 99.5, 100], [100, 100, 99.5, 100], [100, 100, 98, 98]]), fund);
  expect(l.funding).toBeCloseTo((-0.01 * 100) / 2);
});
test("filter 3 arming: a retest before the gap is confirmed cancels the order", () => {
  expect(follow(sell({ armT: T0 + 5 * M1 }), cols([[99, 100.1, 98.9, 99.5]]), noFund, any).reason).toBe("retest came before the FVG was confirmed");
});
test("entry 3: 5M run into the zone, then a strong 5M close below the run's open enters at market at that close", () => {
  const up = (a: number) => [a, a + 0.25, a, a + 0.2], rows: number[][] = [];
  for (let i = 0; i < 5; i++) rows.push(up(99 + i * 0.2)); // 5M green candle: open 99, high 100.05 (beyond the edge 100)
  rows.push([100, 100, 99.6, 99.6], [99.6, 99.6, 99.2, 99.2], [99.2, 99.2, 98.9, 98.9], [98.9, 98.9, 98.8, 98.8], [98.8, 98.8, 98.7, 98.7]); // strong red 5M candle closing 98.7 < 99
  rows.push([98.7, 98.7, 88, 88.5]);
  const r = follow5m(sell({ tp: 94 }), 100, (e) => e - 3 * (102 - e), cols(rows), noFund, any);
  expect(r.status).toBe("TP HIT"); expect(r.entry).toBeCloseTo(98.7); expect(r.tp).toBeCloseTo(98.7 - 3 * 3.3); expect(r.fillT).toBe(T0 + 10 * M1);
  const weak = rows.slice(0, 5).concat([[100, 100.2, 98.5, 99.9], [99.9, 100, 98.4, 98.9], [98.9, 99.5, 98.4, 98.9], [98.9, 99.4, 98.4, 98.9], [98.9, 99.4, 98.3, 98.95]]);
  expect(follow5m(sell(), 100, (e) => e - 3 * (102 - e), cols(weak), noFund, any).status).not.toBe("TP HIT");
});
