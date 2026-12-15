// Plan-46 — bun test research/plan-46/engine.test.ts
import { expect, test } from "bun:test";
import { fixedTarget, M1, M15, PLAN47_FIXED_RR, resultR, RULES, SmcEngine, Tf, type Bar, type Sig } from "./engine";

const bar = (t: number, o: number, h: number, l: number, c: number, q = 100): Bar => ({ t, o, h, l, c, q, tb: q / 2 });
test("structure: swings confirm only after the candles to their right close, and breaks need a close", () => {
  const tf = new Tf(M15, 2), ev = [] as string[];
  // rise to 110 (swing high), pull back to 104 (swing low), wick above 110 without a close, then close above
  const rows: [number, number, number, number][] = [[100, 102, 99, 101], [101, 105, 100, 104], [104, 110, 103, 108], [108, 109, 105, 106], [106, 107, 104, 105], [105, 108, 104.5, 107], [107, 111, 106, 109], [109, 112, 108, 111.5]];
  rows.forEach(([o, h, l, c], i) => { const e = tf.add(bar(i * M15, o, h, l, c)); if (e) ev.push(`${i}:${e.kind}:${e.dir}:${e.level}`); });
  expect(tf.highs.map((p) => p.price)).toEqual([110]); // confirmed at candle 4, two candles after it formed
  expect(ev).toEqual(["7:BOS:1:110"]); // candle 6 only wicked above 110 (close 109): not a break
  expect(tf.trend).toBe(1);
  expect(tf.dn?.price).toBe(104); // protected low = lowest low of the leg that broke the high
  expect(tf.highs[0]!.swept).toBe(6 * M15); // the wick is recorded as a liquidity sweep, not as a BOS
});
test("structure: a close below the protected low in an uptrend is a CHoCH", () => {
  const tf = new Tf(M15, 2); const rows: [number, number, number, number][] = [[100, 102, 99, 101], [101, 105, 100, 104], [104, 110, 103, 108], [108, 109, 105, 106], [106, 107, 104, 105], [105, 108, 104.5, 107], [107, 112, 106, 111.5], [111, 111.5, 103, 103.5]];
  let last; rows.forEach(([o, h, l, c], i) => { last = tf.add(bar(i * M15, o, h, l, c)) ?? last; });
  expect(last).toMatchObject({ kind: "CHoCH", dir: -1, level: 104 }); expect(tf.trend).toBe(-1);
});
test("costs: a target pays two maker fees, a stop pays maker + taker + slippage + one tick", () => {
  const tp = resultR(100, 99, 102, 1, true, 0.01), sl = resultR(100, 99, 99, 1, false, 0.01);
  expect(tp.gross).toBeCloseTo(2); expect(tp.cost).toBeCloseTo(0.04); expect(tp.net).toBeCloseTo(1.96);
  expect(sl.gross).toBeCloseTo(-1); expect(sl.cost).toBeCloseTo((RULES.maker + RULES.taker + RULES.slip + 0.01 / 99) * 100); expect(sl.net).toBeLessThan(-1);
});
const sig = (over: Partial<Sig> = {}): Sig => ({ id: "SMC-TEST-L", sym: "NEARUSDT", dir: "LONG", s: 1, t: 0, htf: "", confirm: "", poi: "", liquidity: "", divergence: "", spike: 2, details: {}, entry: 100, stop: 99, target: 102, rr: 2, targetBasis: "", why: "", status: "ACTIVE", reached: false, silent: false, ...over });
const k = (i: number, h: number, l: number) => ({ t: i * M1, o: (h + l) / 2, h, l, c: (h + l) / 2, q: 1, tb: 0.5 });
function run(candles: ReturnType<typeof k>[], trades: number[] | null = null, g = sig()) { const e = new SmcEngine("NEARUSDT", 0.01, 0, 1e15, () => {}, () => trades); e.sig = g; for (const c of candles) e.onCandle(c); return g; }
test("outcomes: a touch without a trade-through is not a fill, and a run to the target is a missed entry", () => {
  const g = run([k(0, 101, 100), k(1, 102, 100.5)]);
  expect(g.reached).toBe(true); expect(g.fill).toBeUndefined(); expect(g.status).toBe("MISSED ENTRY");
});
test("outcomes: fill then target, fill then stop, and expiry", () => {
  expect(run([k(0, 101, 99.9), k(1, 102, 100.2)]).status).toBe("TP HIT");
  const sl = run([k(0, 101, 99.9), k(1, 100.5, 98.9)]); expect(sl.status).toBe("SL HIT"); expect(sl.netR!).toBeLessThan(-1);
  expect(run(Array.from({ length: RULES.pendingBars * 15 + 1 }, (_, i) => k(i, 101.5, 100.5))).status).toBe("MISSED ENTRY");
});
test("outcomes: target and stop inside one minute are AMBIGUOUS unless the trade sequence resolves them", () => {
  expect(run([k(0, 101, 99.9), k(1, 102.5, 98.5)]).status).toBe("AMBIGUOUS");
  expect(run([k(0, 101, 99.9), k(1, 102.5, 98.5)], [100.5, 98.9, 102.2]).status).toBe("SL HIT");
  expect(run([k(0, 101, 99.9), k(1, 102.5, 98.5)], [100.5, 102, 98.9]).status).toBe("TP HIT");
  expect(run([k(0, 102.5, 99.5)], [101, 102, 99.9]).status).toBe("MISSED ENTRY"); // target traded before the entry
});
test("Plan-47: Take Profit is exactly 1:3 of the signal's own Entry and Stop Loss, LONG and SHORT", () => {
  expect(PLAN47_FIXED_RR).toBe(3);
  expect(fixedTarget(100, 99, 3, 0.01)).toBe(103);  // owner's LONG example: entry 100, stop 99 -> TP 103
  expect(fixedTarget(100, 101, 3, 0.01)).toBe(97);  // owner's SHORT example: entry 100, stop 101 -> TP 97
  expect(fixedTarget(2.345, 2.31, 3, 0.001)).toBe(2.45); // stays on the price tick, no rounding drift
  expect(fixedTarget(0.012345, 0.012789, 3, 0.000001)).toBe(0.011013);
});
