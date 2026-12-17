import { describe, expect, it } from "vitest";
import { crtRequest, validCrtSequence, validCrtSignal } from "@/lib/crt-signals.server";

const T = 1780279200000;
const base = { id: "CRT-NEAR-202606010215-S", symbol: "NEARUSDT", direction: "SHORT", generated_at: T + 360_000, crt_high: 101, crt_low: 99, sweep_side: "HIGH", sweep_price: 101.4, sweep_at: T, reference: "Red candle", cisd_level: 100.1, cisd_price: 99.5, cisd_at: T + 180_000,
  displacement: "Confirmed", pd_array: "FVG", validation: "Clean FVG", alignment: "Not aligned", priority_window: "PRIORITY", news: "No", details: {}, entry: 100, stop: 101.5, target: 95.5, explanation: "x", status: "ACTIVE", reached: false,
  fill_price: null, filled_at: null, exit_at: null, exit_price: null, exit_reason: null, gross_r: null, net_r: null, net_pct: null, cost_r: null };
const send = (s: object) => crtRequest.safeParse({ action: "signals", run: "CRT-test", data: [{ ...base, ...s }] }).success;

describe("Plan-51 saved CRT + CISD signals", () => {
  it("accepts a Take Profit only when it is exactly 1:3 of the entry and Safe Stop Loss", () => {
    expect(validCrtSignal({ direction: "LONG", entry: 100, stop: 99, target: 103 })).toBe(true);   // TP = Entry + 3 × (Entry − SL)
    expect(validCrtSignal({ direction: "SHORT", entry: 100, stop: 101, target: 97 })).toBe(true);  // TP = Entry − 3 × (SL − Entry)
    expect(validCrtSignal({ direction: "LONG", entry: 100, stop: 99, target: 102 })).toBe(false);
    expect(validCrtSignal({ direction: "LONG", entry: 100, stop: 99, target: 103.01 })).toBe(false);
    expect(validCrtSignal({ direction: "SHORT", entry: 100, stop: 99, target: 103 })).toBe(false); // stop on the wrong side
    expect(send({})).toBe(true);
    expect(send({ target: 96 })).toBe(false);
  });
  it("requires a SHORT to follow a CRT High sweep with a body close below the reference, and a LONG the mirror", () => {
    const s = { direction: "SHORT" as const, sweep_side: "HIGH" as const, crt_high: 101, crt_low: 99, sweep_price: 101.4, cisd_level: 100.1, cisd_price: 99.5, stop: 101.5, sweep_at: T, cisd_at: T + 1, generated_at: T + 1 };
    expect(validCrtSequence(s)).toBe(true);
    expect(validCrtSequence({ ...s, sweep_price: 100.9 })).toBe(false);          // never traded beyond the CRT High
    expect(validCrtSequence({ ...s, cisd_price: 100.2 })).toBe(false);           // no close below the reference body close
    expect(validCrtSequence({ ...s, stop: 101.3 })).toBe(false);                 // stop inside the sweep
    expect(validCrtSequence({ ...s, cisd_at: T - 1 })).toBe(false);              // CISD before the sweep
    expect(validCrtSequence({ ...s, sweep_side: "LOW" })).toBe(false);
    expect(validCrtSequence({ direction: "LONG", sweep_side: "LOW", crt_high: 101, crt_low: 99, sweep_price: 98.6, cisd_level: 99.9, cisd_price: 100.4, stop: 98.5, sweep_at: T, cisd_at: T + 1, generated_at: T + 2 })).toBe(true);
    expect(send({ sweep_price: 100.9 })).toBe(false);
  });
  it("rejects a result on a signal that was never filled, a TP/SL outcome without one, and other coins", () => {
    expect(send({ status: "MISSED ENTRY", net_r: 2 })).toBe(false);
    expect(send({ status: "TP HIT" })).toBe(false);
    expect(send({ status: "TP HIT", fill_price: 100, net_r: 2.9, gross_r: 3, cost_r: 0.1, net_pct: 4.4, exit_price: 95.5, filled_at: T + 420_000, exit_at: T + 900_000 })).toBe(true);
    expect(send({ symbol: "PENGUUSDT" })).toBe(false);
    expect(send({ symbol: "BTCUSDT" })).toBe(false);
  });
});
