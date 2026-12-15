import { describe, expect, it } from "vitest";
import { researchRequest } from "@/lib/research-signals.server";

const row = (entry: number, stop: number, target: number, direction: "LONG" | "SHORT") => ({ action: "signals", data: [{ id: "L-NEAR-202612150000", source: "LIVE", symbol: "NEARUSDT", direction, generated_at: 1, market_price: entry, entry, stop, target,
  quality: "B", score: 7, score_needed: 6.5, setup: "x", level: "l", htf_context: "h", evidence: [], status: "ACTIVE", exit_at: null, exit_price: null, exit_reason: null, result_r: null, later_outcome: null, latency: null }] });

describe("Plan-42 saved signals", () => {
  it("only accepts signals that are exactly 1:3 on the correct side of the entry", () => {
    expect(researchRequest.safeParse(row(2, 1.98, 2.06, "LONG")).success).toBe(true);
    expect(researchRequest.safeParse(row(2, 2.02, 1.94, "SHORT")).success).toBe(true);
    expect(researchRequest.safeParse(row(2, 1.98, 2.05, "LONG")).success).toBe(false);
    expect(researchRequest.safeParse(row(2, 1.98, 2.06, "SHORT")).success).toBe(false);
  });
});
