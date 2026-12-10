// @vitest-environment node
import { describe, expect, it } from "vitest";
import { includesSignal, studyFingerprint } from "../../research/plan-22/study-window";
import { ANALYSIS_BARS, END, FROM, MONTHS, SIGNAL_END, SPOT_BARS } from "../../research/plan-28/protocol";

describe("Plan-28 requested months", () => {
  it.each([6, 7, 8, 9, 11])("counts month %i from day 1 at midnight UTC", (month) => {
    expect(includesSignal(Date.UTC(2026, month - 1, 1), FROM, SIGNAL_END, MONTHS)).toBe(true);
  });
  it("does not count October signals", () => {
    expect(includesSignal(Date.UTC(2026, 9, 1), FROM, SIGNAL_END, MONTHS)).toBe(false);
    expect(includesSignal(Date.UTC(2026, 9, 31, 23, 45), FROM, SIGNAL_END, MONTHS)).toBe(false);
  });
  it("includes the last November confirmation but not December or May", () => {
    expect(includesSignal(Date.UTC(2026, 10, 30, 23, 45), FROM, SIGNAL_END, MONTHS)).toBe(true);
    expect(includesSignal(Date.UTC(2026, 11, 1), FROM, SIGNAL_END, MONTHS)).toBe(false);
    expect(includesSignal(FROM - 1, FROM, SIGNAL_END, MONTHS)).toBe(false);
  });
  it("keeps June day 1 within the supported analysis range", () => {
    expect(ANALYSIS_BARS).toBe(20_000);
    expect((END - FROM) / 900_000).toBeLessThan(ANALYSIS_BARS);
    expect(SPOT_BARS).toBeGreaterThan(ANALYSIS_BARS);
  });
  it("does not resume another indicator, window, input or month selection", () => {
    const key = studyFingerprint("new", FROM, END, SIGNAL_END, SPOT_BARS, ANALYSIS_BARS, MONTHS);
    expect(key).not.toBe(studyFingerprint("old", FROM, END, SIGNAL_END, SPOT_BARS, ANALYSIS_BARS, MONTHS));
    expect(key).not.toBe(studyFingerprint("new", FROM + 900_000, END, SIGNAL_END, SPOT_BARS, ANALYSIS_BARS, MONTHS));
    expect(key).not.toBe(studyFingerprint("new", FROM, END, SIGNAL_END, SPOT_BARS, 10_000, MONTHS));
    expect(key).not.toBe(studyFingerprint("new", FROM, END, SIGNAL_END, SPOT_BARS, ANALYSIS_BARS, [6, 7, 8, 9, 10, 11]));
  });
});