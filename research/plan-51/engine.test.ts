// Plan-51 — rules the owner fixed: custom 21:00–01:00 UTC anchor, sweep → pre-sweep reference → body-close CISD → entry array, Safe Stop Loss, exact 1:3.
import { describe, expect, it } from "bun:test";
import type { Candle } from "../plan-44/data";
import { CrtEngine, fixedTarget, fvgs, M1, newsAt, type Out, type Sig, type Skip } from "./engine";

const T0 = Date.UTC(2026, 5, 1, 21, 0), TICK = 0.01;
/** One 3-minute candle given as open/high/low/close, expanded to three 1-minute candles. */
function feed(eng: CrtEngine, t: number, bars: [number, number, number, number][]) {
  for (const [o, h, l, c] of bars) { const ks: Candle[] = [{ t, o, h: Math.max(o, h), l: Math.min(o, l), c: o, q: 1, tb: 0.5 }, { t: t + M1, o, h, l, c: o, q: 1, tb: 0.5 }, { t: t + 2 * M1, o, h: Math.max(o, c), l: Math.min(o, c), c, q: 1, tb: 0.5 }]; for (const k of ks) eng.onCandle(k); t += 3 * M1; }
  return t;
}
function run(after: [number, number, number, number][]) {
  const signals: Sig[] = [], skips: Skip[] = [], days: Out[] = [];
  const eng = new CrtEngine("NEARUSDT", TICK, T0 - 86_400_000, T0 + 10 * 86_400_000, (e) => { if (e.type === "signal") signals.push(e.sig); else if (e.type === "skip") skips.push(e.skip); else days.push(e); });
  // anchor 21:00–01:00: range 99–101, small alternating candles (80 three-minute candles)
  const anchor: [number, number, number, number][] = Array.from({ length: 80 }, (_, i) => (i % 2 ? [100.1, 100.2, 99.9, 100] : [100, 100.2, 99.9, 100.1]) as [number, number, number, number]);
  anchor[10] = [100, 101, 100, 100.1]; anchor[20] = [100.1, 100.2, 99, 100];
  const t = feed(eng, T0, anchor); feed(eng, t, after);
  return { signals, skips, days, eng };
}

describe("Plan-51 CRT + CISD engine", () => {
  it("takes the Take Profit as exactly 1:3 of the entry and stop", () => {
    expect(fixedTarget(100, 99, 3, 0.01)).toBe(103);
    expect(fixedTarget(100, 101, 3, 0.01)).toBe(97);
  });
  it("records the CRT range only from the fully closed 21:00–01:00 UTC candle", () => {
    const { days } = run([]);
    expect(days).toEqual([{ type: "crt", day: T0 + 4 * 3_600_000, high: 101, low: 99 }]);
  });
  it("signals a SHORT after a CRT High sweep and a displaced body close below the pre-sweep red candle", () => {
    const { signals } = run([[100, 100.3, 99.95, 100.2], [100.2, 100.3, 100.05, 100.1] /* red reference, close 100.1 */, [100.1, 101.4, 100.1, 101.2] /* sweep */, [101.2, 101.25, 99.4, 99.5] /* CISD + displacement */, [99.5, 99.7, 99.3, 99.4]]);
    expect(signals).toHaveLength(1);
    const s = signals[0]!;
    expect(s.dir).toBe("SHORT"); expect(s.sweepSide).toBe("HIGH"); expect(s.sweepPrice).toBe(101.4); expect(s.cisdLevel).toBe(100.1); expect(s.window).toBe("PRIORITY");
    expect(s.stop).toBeGreaterThan(101.4); expect(s.entry).toBeGreaterThan(99.4); expect(s.entry).toBeLessThan(s.stop);
    expect(Math.abs(s.entry - s.target - 3 * (s.stop - s.entry))).toBeLessThan(1e-9);
  });
  it("does not count a wick through the reference level as CISD", () => {
    const { signals, eng } = run([[100, 100.3, 99.95, 100.2], [100.2, 100.3, 100.05, 100.1], [100.1, 101.4, 100.1, 101.2], [101.2, 101.25, 99.4, 100.9] /* wick below 100.1, close above */]);
    expect(signals).toHaveLength(0); expect(eng.sides.get(-1)?.ref?.c).toBe(100.1);
  });
  it("moves the reference candle when a deeper sweep comes before CISD", () => {
    const { eng } = run([[100, 100.3, 99.95, 100.2], [100.2, 100.3, 100.05, 100.1], [100.1, 101.4, 100.1, 101.2], [101.2, 101.3, 100.9, 101] /* red, after first sweep */, [101, 101.8, 101, 101.6] /* higher sweep */]);
    const st = eng.sides.get(-1)!;
    expect(st.ext).toBe(101.8); expect(st.updates).toBe(1); expect(st.ref?.c).toBe(101);
  });
  it("rejects a slow CISD without displacement and records why", () => {
    const { signals, skips } = run([[100, 100.3, 99.95, 100.2], [100.2, 100.3, 100.05, 100.1], [100.1, 101.4, 100.1, 100.12] /* sweep, closes just above */, [100.12, 100.5, 99.7, 100.09] /* tiny body below 100.1 */]);
    expect(signals).toHaveLength(0); expect(skips.map((k) => k.reason)).toContain("CISD without displacement");
  });
  it("finds Fair Value Gaps from three closed candles only", () => {
    const b = (h: number, l: number, o: number, c: number) => ({ t: 0, o, h, l, c, q: 1, tb: 0 });
    expect(fvgs([b(10, 9, 9.5, 9.2), b(9.2, 7, 9.2, 7.2), b(7.5, 6.8, 7.2, 7)], -1, 0, 2)).toEqual([{ dir: -1, top: 9, bottom: 7.5, third: 2 }]);
    expect(fvgs([b(10, 9, 9.5, 9.2), b(9.2, 7, 9.2, 7.2)], -1, 0, 1)).toEqual([]);
  });
  it("flags only verified news times", () => {
    expect(newsAt(Date.UTC(2026, 5, 10, 12, 40))).toContain("US CPI");
    expect(newsAt(Date.UTC(2026, 5, 10, 2, 0))).toStartWith("No");
    expect(newsAt(Date.UTC(2026, 4, 10, 12, 30))).toStartWith("Not checked");
  });
});
