import { describe, expect, it } from "vitest";
import { SignalEngine, type Sig } from "../../research/plan-41/signals/engine";
import { researchRequest } from "@/lib/research-signals.server";

const sig = (over: Partial<Sig> = {}): Sig => ({ id: "L-NEAR-202612150000", source: "LIVE", sym: "NEARUSDT", dir: "LONG", s: 1, t: 1000, marketPrice: 2, entry: 2, stop: 1.98, target: 2.06, rr: 3, riskPct: 0.01,
  setup: "x", quality: "B", score: 7, need: 6.5, level: "level 1.99", levelP: 1.99, regime: "r", evidence: [], status: "ACTIVE", bars: 0, ...over });
const row = (entry: number, stop: number, target: number, direction: "LONG" | "SHORT") => ({ action: "signals", data: [{ id: "L-NEAR-202612150000", source: "LIVE", symbol: "NEARUSDT", direction, generated_at: 1, market_price: entry, entry, stop, target,
  quality: "B", score: 7, score_needed: 6.5, setup: "x", level: "l", htf_context: "h", evidence: [], status: "ACTIVE", exit_at: null, exit_price: null, exit_reason: null, result_r: null, later_outcome: null, latency: null }] });

describe("Plan-42 signal tracking", () => {
  it("marks TP HIT when the take profit trades before the stop loss, and never changes the levels", () => {
    const out: Sig[] = []; const e = new SignalEngine("NEARUSDT", "LIVE", (ev) => { if (ev.type === "update") out.push(ev.sig); });
    e.active = sig(); e.track(2000, 2.01); e.track(3000, 1.985); expect(e.active?.status).toBe("ACTIVE");
    e.track(4000, 2.06);
    expect(out[0]).toMatchObject({ status: "TP HIT", entry: 2, stop: 1.98, target: 2.06, exitPrice: 2.06, exitT: 4000 });
    expect(out[0]?.resultR).toBeCloseTo(3);
  });
  it("marks SL HIT when the stop loss trades first, for a SHORT signal too", () => {
    const out: Sig[] = []; const e = new SignalEngine("NEARUSDT", "LIVE", (ev) => { if (ev.type === "update") out.push(ev.sig); });
    e.active = sig({ dir: "SHORT", s: -1, stop: 2.02, target: 1.94 }); e.track(2000, 2.02);
    expect(out[0]).toMatchObject({ status: "SL HIT", exitPrice: 2.02 }); expect(out[0]?.resultR).toBeCloseTo(-1);
  });
  it("only accepts signals that are exactly 1:3 on the correct side of the entry", () => {
    expect(researchRequest.safeParse(row(2, 1.98, 2.06, "LONG")).success).toBe(true);
    expect(researchRequest.safeParse(row(2, 2.02, 1.94, "SHORT")).success).toBe(true);
    expect(researchRequest.safeParse(row(2, 1.98, 2.05, "LONG")).success).toBe(false);
    expect(researchRequest.safeParse(row(2, 1.98, 2.06, "SHORT")).success).toBe(false);
  });
});
