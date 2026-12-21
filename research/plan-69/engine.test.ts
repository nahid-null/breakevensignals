import { expect, test } from "bun:test";
import { detect, detectSell, atr14, supplyZones, follow, flip, strong, M15, M1, H4, type C, type Zone, type Order } from "./engine";
const k = (t: number, o: number, h: number, l: number, c: number, v = 100): C => ({ t, o, h, l, c, v });
const T0 = Date.UTC(2026, 5, 2, 8); // 08:00 UTC, inside the session
// 20 quiet candles, two equal swing highs at 105.0 and 105.1, then an up leg (origin candle 31) that trades above them, then a strong down candle closing below the origin open.
function sell15(): C[] {
  const rows: number[][] = [];
  for (let i = 0; i < 20; i++) rows.push(i % 2 ? [100.2, 101, 99.8, 100] : [100, 101, 99.8, 100.2]);
  rows.push([100.2, 103, 100, 102.5], [102.5, 105, 102, 104], [104, 104.2, 102, 102.5], [102.5, 103, 101.5, 102], // swing high 105.0 at 21
    [102, 104, 101.8, 103.6], [103.6, 105.1, 103.2, 104.5], [104.5, 104.6, 102.6, 103], [103, 103.4, 101.6, 102.2], // swing high 105.1 at 25
    [102.2, 102.6, 101, 101.4], [101.4, 102, 100.8, 101.2], [101.2, 101.6, 100.6, 101], // red candles
    [101, 103.2, 100.7, 103], [103, 104.9, 102.8, 104.7], [104.7, 106.2, 104.5, 105.9], // leg 31..33; origin 31: open 101, low 100.7; candle 33 sweeps 105.1
    [105.9, 106.4, 104.8, 105], [105, 105.2, 100.1, 100.3]); // 34 red, 35 = CISD candle: body 4.7 of 5.1, closes 100.3 < 100.7
  return rows.map((r, i) => k(T0 + i * M15, r[0], r[1], r[2], r[3], i === 35 ? 400 : 100));
}
const zone = (lo: number, hi: number): Zone[] => [{ kind: "FVG", lo, hi, knownAt: 0, brokenAt: Infinity }];

test("SELL: equal highs swept by the leg, strong close below the origin; entry at the first zone edge, extreme = sweep high", () => {
  const c = sell15(), { ev } = detectSell(c, atr14(c), zone(106, 107));
  const e = ev.find((x) => x.i === 35)!;
  expect(e.sweep).toMatchObject({ k: 33, level: 105.1, closeBack: true });
  expect([e.s, e.zoneLo, e.zoneHi, e.entry, e.extreme, e.vol]).toEqual([31, 100.7, 101, 100.7, 106.4, true]);
  expect(e.tap).not.toBeNull();
});
test("no HTF tap and no sweep are recorded, not hidden", () => {
  const c = sell15();
  expect(detectSell(c, atr14(c), zone(107, 108)).ev.find((x) => x.i === 35)!.tap).toBeNull();
  expect(detectSell(c, atr14(c), [{ ...zone(106, 107)[0], brokenAt: c[30].t }]).ev.find((x) => x.i === 35)!.tap).toBeNull(); // zone already broken
  const d = sell15(); d[33] = k(d[33].t, 104.7, 105.05, 104.5, 105); d[34] = k(d[34].t, 105, 105.08, 104.8, 104.9); // leg stops under the equal highs
  expect(detectSell(d, atr14(d), zone(104, 107)).ev.find((x) => x.i === 35)!.sweep).toBeNull();
});
test("a wick or a weak candle below the origin is not a CISD", () => {
  const c = sell15(); c[35] = k(c[35].t, 105, 105.2, 96, 100.3); // body 4.7 of 9.2
  const r = detectSell(c, atr14(c), zone(106, 107));
  expect(strong(c[35])).toBe(false); expect(r.ev.some((x) => x.i === 35)).toBe(false); expect(r.weak).toBe(1);
});
test("BUY is the exact mirror, in real prices", () => {
  const c = flip(sell15()).map((x) => ({ ...x, o: x.o + 200, h: x.h + 200, l: x.l + 200, c: x.c + 200 }));
  const s = detect(c, []).sigs.find((x) => x.side === "BUY" && x.sigT === c[35].t + M15)!;
  expect([s.sweep, s.zoneLo, s.zoneHi, s.entry, s.extreme]).toEqual([true, 99, 99.3, 99.3, 93.6]);
  expect(s.sweepLevel).toBeCloseTo(94.9, 9);
});
test("4H zones: bearish FVG is known after its third candle and broken by a 4H close above it", () => {
  const h = [k(0, 110, 111, 108, 108.5), k(H4, 108.5, 108.6, 104, 104.2), k(2 * H4, 104.2, 106, 103, 105), k(3 * H4, 105, 109, 104.9, 108.8)];
  const z = supplyZones(h).find((q) => q.kind === "FVG")!;
  expect([z.lo, z.hi, z.knownAt, z.brokenAt]).toEqual([106, 108, 3 * H4, 4 * H4]);
});
test("follow: limit fill, SL first, no TP in the entry minute, cancels, half off at 1.5R, costs", () => {
  const o: Order = { side: "SELL", startT: T0, entry: 100, sl: 102, tp: 94, far: 101, extreme: 101.8 };
  const m = (rows: number[][], t0 = T0) => rows.map((r, i) => k(t0 + i * M1, r[0], r[1], r[2], r[3]));
  const tp = follow(o, m([[98, 99, 97, 98], [98, 100, 93, 99.5], [99.5, 99.8, 93.9, 94.5]]));
  expect(tp).toMatchObject({ status: "TP HIT", r: 3, fillT: T0 + M1, endT: T0 + 3 * M1 });
  expect(tp.rNet).toBeCloseTo(3 - (100 * 0.0002 + 94 * 0.0002) / 2, 9);
  const sl = follow(o, m([[98, 100.5, 97, 100], [100, 102, 93, 101]]));
  expect(sl.status).toBe("SL HIT"); expect(sl.rNet).toBeCloseTo(-1 - (100 * 0.0002 + 102 * 0.0007) / 2, 9);
  expect(follow(o, m([[98, 99, 93.5, 94]]))).toMatchObject({ status: "NOT FILLED", reason: "target reached before entry" });
  const late = Date.UTC(2026, 5, 2, 21);
  expect(follow({ ...o, startT: late }, m([[98, 100.5, 97, 98]], late))).toMatchObject({ status: "NOT FILLED", reason: "retest came outside 07:00-20:00 UTC" });
  expect(follow(o, m(Array.from({ length: 302 }, () => [98, 99, 97, 98])))).toMatchObject({ status: "NOT FILLED", reason: "no retest within 20 candles" });
  const p = follow({ ...o, tp1: 97 }, m([[98, 100.2, 97.5, 99], [99, 99.5, 96.8, 97.2], [97.2, 102.1, 97, 102]]));
  expect(p).toMatchObject({ status: "PARTIAL TP + SL", r: 0.25 });
});
