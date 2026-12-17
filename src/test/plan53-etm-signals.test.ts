import { describe, expect, it } from "vitest";
import { confirmedEtmEntry, etmRequest, etmStudy, validEtmSignal } from "@/lib/etm-signals.server";

const T = 1780279200000;
// LONG: Daily Open 102, accumulation 101.72–101.9 underneath it, sweep to 101.3, Extreme OB 101.3–101.6, inducement 101.62–101.72, stop 101.26, target 103.5.
const levels = { direction: "LONG" as const, daily_open: 102, acc_low: 101.72, acc_high: 101.9, sweep_price: 101.3, ind_low: 101.62, ind_high: 101.72, ob_low: 101.3, ob_high: 101.6, entry: 101.6, stop: 101.26, target: 103.5, rr: (103.5 - 101.6) / (101.6 - 101.26), acc_to: T, sweep_at: T + 300_000, ob_at: T + 300_000, generated_at: T + 1_200_000 };
const base = { ...levels, id: "ETM-NEAR-202606030130-L", symbol: "NEARUSDT", day_high: 102, day_low: 101.3, prev_high: 103.5, prev_low: 100.5, bias: "Bullish", thesis: "Bullish expansion", acc_from: T - 3_600_000, manipulation: "Lower wick", structure_level: 101.9, inducement: "Weak OB", ob_validation: "Valid", target_basis: "previous day's High",
  details: {}, explanation: "x", status: "ACTIVE", reached: false, after_signal: null, fill_price: null, filled_at: null, exit_at: null, exit_price: null, exit_reason: null, gross_r: null, net_r: null, net_pct: null, cost_r: null, peak_r: null };
const send = (s: object) => etmRequest.safeParse({ action: "signals", run: "ETM-test", data: [{ ...base, ...s }] }).success;

describe("Plan-53 saved ETM FX signals", () => {
  it("accepts a LONG only with the accumulation, sweep and entry underneath the Daily Open and the stop beyond the Order Block and the sweep", () => {
    expect(validEtmSignal(levels)).toBe(true);
    expect(validEtmSignal({ ...levels, acc_low: 102.1, acc_high: 102.3 })).toBe(false); // accumulation above the Daily Open: violates the lower-wick thesis
    expect(validEtmSignal({ ...levels, sweep_price: 101.75 })).toBe(false);            // the accumulation low was never swept
    expect(validEtmSignal({ ...levels, daily_open: 101.5 })).toBe(false);              // entry above the Daily Open
    expect(validEtmSignal({ ...levels, stop: 101.4, rr: (103.5 - 101.6) / 0.2 })).toBe(false); // stop tightened inside the Order Block
    expect(validEtmSignal({ ...levels, ind_low: 101.5 })).toBe(false);                 // no inducement in front of the entry
    expect(validEtmSignal({ ...levels, sweep_at: T - 1 })).toBe(false);                // sweep before the accumulation finished
    expect(send({})).toBe(true);
    expect(send({ acc_low: 102.1, acc_high: 102.3 })).toBe(false);
  });
  it("accepts the mirrored SHORT and refuses an inflated Risk-to-Reward", () => {
    const short = { direction: "SHORT" as const, daily_open: 100, acc_low: 100.1, acc_high: 100.3, sweep_price: 100.7, ind_low: 100.3, ind_high: 100.38, ob_low: 100.4, ob_high: 100.7, entry: 100.4, stop: 100.74, target: 98.5, rr: 1.9 / 0.34, acc_to: T, sweep_at: T + 1, ob_at: T + 1, generated_at: T + 2 };
    expect(validEtmSignal(short)).toBe(true);
    expect(validEtmSignal({ ...short, acc_low: 99.6, acc_high: 99.8 })).toBe(false);   // accumulation below the Daily Open on a bearish day
    expect(validEtmSignal({ ...levels, rr: 20 })).toBe(false);                         // stated R:R is not the real distance
    expect(send({ rr: 20 })).toBe(false);
  });
  it("rejects a result on a signal that was never filled, a TP/SL outcome without one, and other coins", () => {
    expect(send({ status: "MISSED ENTRY", net_r: 2 })).toBe(false);
    expect(send({ status: "TP HIT" })).toBe(false);
    expect(send({ status: "TP HIT", fill_price: 101.6, net_r: 5.5, gross_r: 5.59, cost_r: 0.09, net_pct: 1.8, peak_r: 5.59, exit_price: 103.5, filled_at: T + 1_260_000, exit_at: T + 3_000_000 })).toBe(true);
    for (const symbol of ["LINKUSDT", "PENGUUSDT", "ENAUSDT", "INJUSDT"]) expect(send({ symbol })).toBe(true);
    expect(send({ symbol: "BTCUSDT" })).toBe(false);
    expect(send({ symbol: "SOLUSDT" })).toBe(false);
  });
});

// Plan-54: the same setup, entered only after a closed 1-minute confirmation. Order Block edge 101.6, reached at +21 min, 1m close 101.74 above the 1m swing 101.68, entry 101.75 at the next open.
const E = T + 1_800_000;
const m1 = { setup_time: T + 1_200_000, ob_edge: 101.6, ob_touch_time: T + 1_260_000, m1_level: 101.68, m1_confirm_close: 101.74, m1_confirm_close_time: E };
const confirmed = { ...base, id: "ETM1-NEAR-202606030130-L", entry: 101.75, rr: (103.5 - 101.75) / (101.75 - 101.26), generated_at: E, fill_price: 101.75, filled_at: E, reached: true, details: m1 };
const send54 = (s: object) => etmRequest.safeParse({ action: "signals", run: "ETM1-test", data: [{ ...confirmed, ...s }] }).success;
describe("Plan-54 saved ETM FX signals (1-minute entry confirmation)", () => {
  it("stores a signal only with a closed 1-minute confirmation and its actual entry price and time", () => {
    expect(etmStudy(confirmed.id)).toBe("plan-54"); expect(etmStudy(base.id)).toBe("plan-53");
    expect(confirmedEtmEntry(confirmed)).toBe(true); expect(send54({})).toBe(true);
    expect(send54({ details: {} })).toBe(false);                                              // no 1-minute confirmation recorded
    expect(send54({ fill_price: null, filled_at: null })).toBe(false);                        // a setup that was never entered is not a signal
    expect(send54({ status: "MISSED ENTRY" })).toBe(false);
    expect(send54({ fill_price: 101.6 })).toBe(false);                                        // entry backdated to the Order Block edge
    expect(send54({ generated_at: E - 60_000, filled_at: E - 60_000 })).toBe(false);          // entered before the confirmation candle closed
    expect(send54({ details: { ...m1, m1_confirm_close: 101.66 } })).toBe(false);             // the 1-minute candle did not close beyond the 1-minute swing
    expect(send54({ details: { ...m1, m1_confirm_close: 101.69, m1_level: 101.5, ob_edge: 101.6 }, ob_high: 101.7 })).toBe(false); // close still inside the Order Block
    expect(send54({ stop: 101.4, rr: (103.5 - 101.75) / 0.35 })).toBe(false);                 // stop tightened inside the Order Block
    expect(send54({ rr: 20 })).toBe(false);                                                   // planned R:R must be the real distance from the actual entry
  });
});
