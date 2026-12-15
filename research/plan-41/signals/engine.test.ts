// Run with: bun test research/plan-41/signals
import { describe, expect, it } from "bun:test";
import { SignalEngine, type Sig } from "./engine";

const sig = (over: Partial<Sig> = {}): Sig => ({ id: "L-NEAR-202612150000", source: "LIVE", sym: "NEARUSDT", dir: "LONG", s: 1, t: 1000, marketPrice: 2, entry: 2, stop: 1.98, target: 2.06, rr: 3, riskPct: 0.01,
  setup: "x", quality: "B", score: 7, need: 6.5, level: "level 1.99", levelP: 1.99, regime: "r", evidence: [], status: "ACTIVE", bars: 0, ...over });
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
});
