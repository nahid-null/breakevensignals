import { describe, expect, it } from "vitest";
import { validMpSignal } from "@/lib/mp-signals.server";

describe("Plan-44 saved Market Profile signals", () => {
  it("accepts only a stop and target on the correct sides with the target between 1R and 4R", () => {
    expect(validMpSignal({ direction: "LONG", entry: 100, stop: 99, target: 102 })).toBe(true);
    expect(validMpSignal({ direction: "SHORT", entry: 100, stop: 101, target: 98 })).toBe(true);
    expect(validMpSignal({ direction: "LONG", entry: 100, stop: 99, target: 100.5 })).toBe(false); // under 1R
    expect(validMpSignal({ direction: "LONG", entry: 100, stop: 99, target: 105 })).toBe(false); // over 4R
    expect(validMpSignal({ direction: "LONG", entry: 100, stop: 101, target: 102 })).toBe(false); // stop on the wrong side
    expect(validMpSignal({ direction: "SHORT", entry: 100, stop: 99, target: 102 })).toBe(false); // wrong side
  });
});
