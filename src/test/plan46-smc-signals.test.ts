import { describe, expect, it } from "vitest";
import { smcRequest, validSmcSignal } from "@/lib/smc-signals.server";

const base = { id: "SMC-NEAR-202606010000-L", symbol: "NEARUSDT", direction: "LONG", generated_at: 1780272000000, htf_trend: "Bullish", confirmation: "15m bullish CHoCH", poi: "1h bullish Order Block", liquidity: "none", divergence: "Detected", spike_ratio: 2, details: {}, entry: 100, stop: 99, target: 102, target_basis: "15m swing high", explanation: "x", status: "ACTIVE", reached: false,
  fill_price: null, filled_at: null, exit_at: null, exit_price: null, exit_reason: null, gross_r: null, net_r: null, net_pct: null, cost_r: null };
const send = (s: object) => smcRequest.safeParse({ action: "signals", run: "SMC-test", data: [{ ...base, ...s }] }).success;

describe("Plan-46 saved SMC + Volume signals", () => {
  it("accepts only a stop and target on the correct sides with at least 1:1.5", () => {
    expect(validSmcSignal({ direction: "LONG", entry: 100, stop: 99, target: 101.5 })).toBe(true);
    expect(validSmcSignal({ direction: "SHORT", entry: 100, stop: 101, target: 97 })).toBe(true);
    expect(validSmcSignal({ direction: "LONG", entry: 100, stop: 99, target: 101.4 })).toBe(false); // under 1:1.5
    expect(validSmcSignal({ direction: "LONG", entry: 100, stop: 101, target: 103 })).toBe(false); // stop on the wrong side
    expect(validSmcSignal({ direction: "SHORT", entry: 100, stop: 99, target: 98 })).toBe(false);
  });
  it("rejects a result on a signal that was never filled, and a TP/SL outcome without one", () => {
    expect(send({})).toBe(true);
    expect(send({ status: "MISSED ENTRY", net_r: 2 })).toBe(false);
    expect(send({ status: "TP HIT" })).toBe(false);
    expect(send({ status: "TP HIT", fill_price: 100, net_r: 1.96, gross_r: 2, cost_r: 0.04, net_pct: 1.9, exit_price: 102, filled_at: 1780272060000, exit_at: 1780272120000 })).toBe(true);
    expect(send({ target: 101 })).toBe(false);
  });
  it("Plan-47: stores a fixed-study signal only when its Take Profit is exactly 1:3", () => {
    const fixed = { study: "plan-47", id: "SMC3-NEAR-202606010000-L" };
    expect(validSmcSignal({ direction: "LONG", entry: 100, stop: 99, target: 103 }, "plan-47")).toBe(true);   // owner's LONG example
    expect(validSmcSignal({ direction: "SHORT", entry: 100, stop: 101, target: 97 }, "plan-47")).toBe(true);  // owner's SHORT example
    expect(validSmcSignal({ direction: "LONG", entry: 100, stop: 99, target: 102 }, "plan-47")).toBe(false);
    expect(validSmcSignal({ direction: "LONG", entry: 100, stop: 99, target: 103.01 }, "plan-47")).toBe(false);
    expect(validSmcSignal({ direction: "SHORT", entry: 100, stop: 101, target: 96.5 }, "plan-47")).toBe(false);
    expect(send({ ...fixed, target: 103 })).toBe(true);
    expect(send({ ...fixed, target: 102 })).toBe(false);            // a liquidity-style target is refused
    expect(send({ ...fixed, id: base.id, target: 103 })).toBe(false); // cannot pose as the earlier study
    expect(send({ id: "SMC3-NEAR-202606010000-L" })).toBe(false);
  });
});
