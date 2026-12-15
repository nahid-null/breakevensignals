import { describe, expect, it } from "vitest";
import { mpRequest, validMpSignal } from "@/lib/mp-signals.server";

describe("Plan-44 saved Market Profile signals", () => {
  it("accepts only a stop and target on the correct sides with the target between 1R and 4R", () => {
    expect(validMpSignal({ direction: "LONG", entry: 100, stop: 99, target: 102 })).toBe(true);
    expect(validMpSignal({ direction: "SHORT", entry: 100, stop: 101, target: 98 })).toBe(true);
    expect(validMpSignal({ direction: "LONG", entry: 100, stop: 99, target: 100.5 })).toBe(false); // under 1R
    expect(validMpSignal({ direction: "LONG", entry: 100, stop: 99, target: 105 })).toBe(false); // over 4R
    expect(validMpSignal({ direction: "LONG", entry: 100, stop: 101, target: 102 })).toBe(false); // stop on the wrong side
    expect(validMpSignal({ direction: "SHORT", entry: 100, stop: 99, target: 102 })).toBe(false); // wrong side
  });
  it("Plan-45: accepts only a Take Profit of exactly 3 × the risk (1:3)", () => {
    expect(validMpSignal({ direction: "LONG", entry: 100, stop: 99, target: 103 }, "plan-45")).toBe(true);
    expect(validMpSignal({ direction: "SHORT", entry: 100, stop: 101, target: 97 }, "plan-45")).toBe(true);
    expect(validMpSignal({ direction: "LONG", entry: 2.431, stop: 2.418, target: 2.47 }, "plan-45")).toBe(true); // real price steps, floating-point noise only
    for (const target of [101, 101.5, 102, 102.99, 103.01, 104]) expect(validMpSignal({ direction: "LONG", entry: 100, stop: 99, target }, "plan-45")).toBe(false);
    expect(validMpSignal({ direction: "SHORT", entry: 100, stop: 101, target: 98 }, "plan-45")).toBe(false); // 1:2
    expect(validMpSignal({ direction: "LONG", entry: 100, stop: 101, target: 103 }, "plan-45")).toBe(false); // stop on the wrong side
  });
  it("Plan-45: a signals request is rejected when any signal is not 1:3", () => {
    const base = { id: "PBD3-NEAR-L-202606010000", symbol: "NEARUSDT", direction: "LONG", generated_at: 1, weekly_regime: "x", daily_bias: "x", vpoc_direction: "x", levels: {}, setup: {}, entry: 100, stop: 99, target_basis: "x", explanation: "x", status: "TP HIT",
      fill_price: null, filled_at: null, exit_at: null, exit_price: null, exit_reason: null, gross_r: null, net_r: null, net_pct: null, cost_r: null };
    expect(mpRequest.safeParse({ action: "signals", study: "plan-45", data: [{ ...base, target: 103 }] }).success).toBe(true);
    expect(mpRequest.safeParse({ action: "signals", study: "plan-45", data: [{ ...base, target: 103 }, { ...base, target: 102 }] }).success).toBe(false);
  });
});
