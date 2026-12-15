import { describe, expect, it } from "vitest";
import { validFibSignal } from "@/lib/fib-signals.server";

// Impulse 100 → 110 (LONG): 0.618 retracement = 103.82, target = impulse high 110, stop below the impulse low 100.
const fib = { "0": 110, "1": 100 };
describe("Plan-43 saved Fibonacci signals", () => {
  it("accepts only an entry inside the 0.50–0.618 retracement zone with the target at the impulse extreme and the stop beyond the 1.0 level", () => {
    expect(validFibSignal({ direction: "LONG", entry: 103.82, stop: 99.98, target: 110, fib })).toBe(true);
    expect(validFibSignal({ direction: "SHORT", entry: 106.18, stop: 110.02, target: 100, fib: { "0": 100, "1": 110 } })).toBe(true);
    expect(validFibSignal({ direction: "LONG", entry: 105, stop: 99.98, target: 110, fib })).toBe(true); // 0.50 edge of the zone (tick rounding)
    expect(validFibSignal({ direction: "LONG", entry: 106, stop: 99.98, target: 110, fib })).toBe(false); // 0.40: chasing above the zone
    expect(validFibSignal({ direction: "LONG", entry: 102.5, stop: 99.98, target: 110, fib })).toBe(false); // 0.75: below the zone
    expect(validFibSignal({ direction: "LONG", entry: 103.82, stop: 99.98, target: 112, fib })).toBe(false); // target must not be raised
    expect(validFibSignal({ direction: "LONG", entry: 103.82, stop: 100.5, target: 110, fib })).toBe(false); // stop inside the impulse
    expect(validFibSignal({ direction: "SHORT", entry: 103.82, stop: 99.98, target: 110, fib })).toBe(false); // wrong side
  });
});
