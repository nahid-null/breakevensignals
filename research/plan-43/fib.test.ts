// Plan-43 — bun test research/plan-43/fib.test.ts
import { expect, test } from "bun:test";
import { FibEngine, M1, resultR, type Candle, type Ev } from "./fib";

const T0 = Date.parse("2026-06-01T00:00:00Z");
/** Builds 1m candles from [high, low, close] rows (open = previous close). */
function run(rows: [number, number, number][], armed = true) {
  const out: Ev[] = [], eng = new FibEngine("NEARUSDT", "BACKTEST", 0.001, (e) => out.push(e)); eng.armed = armed;
  let prev = rows[0]![2];
  rows.forEach(([h, l, c], i) => { const k: Candle = { t: T0 + i * M1, o: prev, h, l, c, q: 1000 }; eng.onCandle(k); prev = c; });
  return { out, eng };
}
// previous swing low 1.990 → swing high 2.010 → higher low 1.996 → close above 2.010 → impulse high 2.020
const base: [number, number, number][] = [
  [2.000, 1.996, 1.998], [1.999, 1.994, 1.995], [1.997, 1.992, 1.993], [1.995, 1.990, 1.994], [1.999, 1.993, 1.998], [2.003, 1.997, 2.002], [2.006, 2.001, 2.005],
  [2.010, 2.004, 2.008], [2.008, 2.003, 2.004], [2.005, 2.000, 2.001], [2.002, 1.996, 1.999], [2.006, 1.998, 2.005], [2.015, 2.004, 2.014], [2.020, 2.012, 2.018],
  [2.019, 2.014, 2.016],
];
test("bullish break with a higher low creates one signal: entry 0.618, target impulse high, stop below the impulse low", () => {
  const { out } = run(base), sig = out.filter((e) => e.type === "signal");
  expect(sig.length).toBe(1);
  const s = sig[0]!.type === "signal" ? sig[0]!.sig : null;
  expect(s?.dir).toBe("LONG"); expect(s?.target).toBe(2.02); expect(s?.entry).toBe(2.005); // 2.020 − 0.618 × 0.024 = 2.00517
  expect(s?.stop).toBeLessThan(1.996); expect(s?.status).toBe("ACTIVE");
});
test("price that runs past the target without retracing is a MISSED ENTRY, never chased", () => {
  const { eng, out } = run([...base, [2.022, 2.015, 2.021]]);
  expect(eng.active).toBe(null);
  expect(out.some((e) => e.type === "result" && e.sig.status === "MISSED ENTRY")).toBe(true);
});
test("an exact touch of the entry is not counted as filled; trading through it is", () => {
  const touch = run([...base, [2.017, 2.005, 2.008]]); expect(touch.eng.active?.filledAt).toBeUndefined();
  const through = run([...base, [2.017, 2.004, 2.008]]); expect(through.eng.active?.filledAt).toBeDefined();
});
test("filled then target = TP HIT; target and stop in one candle = AMBIGUOUS, never assumed a win", () => {
  const win = run([...base, [2.017, 2.004, 2.008], [2.020, 2.007, 2.019]]);
  expect(win.out.some((e) => e.type === "result" && e.sig.status === "TP HIT")).toBe(true);
  const both = run([...base, [2.017, 2.004, 2.008], [2.021, 1.990, 2.000]]);
  expect(both.out.some((e) => e.type === "result" && e.sig.status === "AMBIGUOUS")).toBe(true);
  expect(both.out.some((e) => e.type === "result" && e.sig.status === "TP HIT")).toBe(false);
});
test("a wick above the swing high without a close above it is not a break", () => {
  const rows = base.slice(0, 12); rows.push([2.013, 2.004, 2.009], [2.011, 2.006, 2.008], [2.009, 2.005, 2.006]);
  expect(run(rows).out.filter((e) => e.type === "signal").length).toBe(0);
});
test("no signal is generated while market data is stale; the setup is recorded as skipped", () => {
  const { out } = run(base, false);
  expect(out.some((e) => e.type === "signal")).toBe(false);
  expect(out.some((e) => e.type === "skip" && e.skip.reason === "Market data stale")).toBe(true);
});
test("net R subtracts fees, stop slippage and spread", () => {
  const r = resultR({ entry: 2.005, stop: 1.995, target: 2.02 }, false, 0.001);
  expect(r.gross).toBe(-1); expect(r.net).toBeLessThan(-1.2);
});
