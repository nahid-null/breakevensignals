// Plan-53 — rules the owner fixed: daily bias from closed candles, accumulation on the wick side of the Daily Open, sweep → structure break → Extreme Order Block with inducement, objective stop and liquidity target.
import { describe, expect, it } from "bun:test";
import type { Candle } from "../plan-44/data";
import { dailyBias, EtmEngine, M1, resultR, type Sig, type Skip } from "./engine";

const D0 = Date.UTC(2026, 5, 1), DAY = 86_400_000, TICK = 0.01;
type B = [number, number, number, number];
const day = (t: number, o: number, h: number, l: number, c: number) => ({ t, o, h, l, c, n: 1440 });
/** One 5-minute candle (open, high, low, close) expanded to five 1-minute candles: the low is traded before the high. */
function feed(eng: EtmEngine, t: number, bars: B[]) {
  for (const [o, h, l, c] of bars) { const m = (x: Partial<Candle>, j: number): Candle => ({ t: t + j * M1, o, h: o, l: o, c: o, q: 1, tb: 0.5, ...x });
    for (const k of [m({}, 0), m({ l: Math.min(o, l) }, 1), m({ h: Math.max(o, h) }, 2), m({}, 3), m({ h: Math.max(o, c), l: Math.min(o, c), c }, 4)]) eng.onCandle(k); t += 5 * M1; }
  return t;
}
/** A quiet day of 288 five-minute candles around `base`, with one candle reaching `high` and one reaching `low`, closing at `close`. */
function quiet(base: number, high: number, low: number, close: number): B[] {
  const bars: B[] = Array.from({ length: 288 }, (_, i) => (i % 2 ? [base + 0.05, base + 0.08, base - 0.02, base] : [base, base + 0.08, base - 0.02, base + 0.05]) as B);
  bars[100] = [base, high, base - 0.02, base + 0.05]; bars[150] = [base, base + 0.08, low, base + 0.05]; bars[287] = [base + 0.05, Math.max(base + 0.08, close), Math.min(base - 0.02, close), close];
  return bars;
}
function run(today: B[], minutes?: B[]) {
  const signals: Sig[] = [], skips: Skip[] = [];
  const eng = new EtmEngine("NEARUSDT", TICK, D0 + 2 * DAY, D0 + 10 * DAY, (e) => { if (e.type === "signal") signals.push(e.sig); else if (e.type === "skip") skips.push(e.skip); }, () => null, minutes !== undefined);
  let t = feed(eng, D0, quiet(100, 101, 99, 100));           // day 1: range 99–101
  t = feed(eng, t, quiet(102, 103.5, 100.5, 102));           // day 2: closes at 102, above day 1's High → bullish
  t = feed(eng, t, today);
  for (const [o, h, l, c] of minutes ?? []) { eng.onCandle({ t, o, h, l, c, q: 1, tb: 0.5 }); t += M1; } // Plan-54: explicit 1-minute candles after the 5m setup
  return { signals, skips, eng, end: t };
}
/** A tight range with one clear swing high in the middle (the structure level). */
const flat = (lo: number, n: number): B[] => Array.from({ length: n }, (_, i) => (i === 6 ? [lo + 0.06, lo + 0.2, lo + 0.02, lo + 0.1] : i % 2 ? [lo + 0.1, lo + 0.14, lo + 0.04, lo + 0.06] : [lo + 0.06, lo + 0.12, lo + 0.02, lo + 0.1]) as B);
// Daily Open 102. Accumulation 101.72–101.9 underneath it, then sweep to 101.3, break above the last swing high, weak Order Block left in the leg.
const setup: B[] = [[102, 102, 101.75, 101.8], ...flat(101.7, 12), [101.8, 101.82, 101.5, 101.55], [101.55, 101.6, 101.3, 101.35], [101.35, 101.75, 101.35, 101.7], [101.7, 101.72, 101.62, 101.64], [101.64, 102.3, 101.63, 102.25]];

describe("Plan-53 ETM FX engine", () => {
  it("forms a daily bias only from closed candles and does not force one on an inside or outside day", () => {
    expect(dailyBias(day(0, 100, 103, 99.5, 102), day(0, 100, 101, 99, 100)).bias).toBe(1);    // closed above the prior High
    expect(dailyBias(day(0, 100, 100.5, 97, 98), day(0, 100, 101, 99, 100)).bias).toBe(-1);    // closed below the prior Low
    expect(dailyBias(day(0, 100, 100.5, 98.5, 100), day(0, 100, 101, 99, 100)).bias).toBe(1);  // took the Low, closed back inside
    expect(dailyBias(day(0, 100, 101.5, 99.5, 100), day(0, 100, 101, 99, 100)).bias).toBe(-1); // took the High, closed back inside
    expect(dailyBias(day(0, 100, 100.8, 99.2, 100), day(0, 100, 101, 99, 100)).bias).toBe(0);  // inside day
    expect(dailyBias(day(0, 100, 101.5, 98.5, 100), day(0, 100, 101, 99, 100)).bias).toBe(0);  // took both sides
  });
  it("creates a LONG only after accumulation under the Daily Open, a sweep, a structure break and an Extreme Order Block with inducement", () => {
    const { signals, skips } = run(setup), s = signals[0]!;
    expect(signals.length).toBe(1); expect(skips.length).toBe(0);
    expect(s.dir).toBe("LONG"); expect(s.dailyOpen).toBe(102); expect(s.sweepPrice).toBe(101.3);
    expect(s.accHigh).toBeLessThan(102);                        // accumulation underneath the Daily Open
    expect(s.entry).toBe(101.6); expect(s.obLow).toBe(101.3);   // Extreme OB = the down-close candle that made the low
    expect(s.stop).toBeLessThan(101.3); expect(s.stop).toBe(101.26);
    expect(s.indLow).toBe(101.62);                              // weak Order Block in front of the Extreme OB
    expect(s.target).toBe(103.5);                               // previous day's High, not an invented level
    expect(s.rr).toBeCloseTo((103.5 - 101.6) / (101.6 - 101.26), 3);
    expect(s.accTo <= s.sweepT && s.sweepT < s.bosT && s.bosT === s.t).toBe(true);
  });
  it("fills only on a trade through the entry and reports Take Profit or Stop Loss from the candles that follow", () => {
    const win = run([...setup, [102.25, 102.3, 101.59, 102], [102, 103.6, 102, 103.5]]).signals[0]!;
    expect(win.status).toBe("TP HIT"); expect(win.fill).toBe(101.6); expect(win.grossR!).toBeCloseTo(win.rr, 3); expect(win.netR!).toBeLessThan(win.grossR!);
    const touch = run([...setup, [102.25, 102.3, 101.6, 102], [102, 103.6, 102, 103.5]]).signals[0]!;
    expect(touch.status).toBe("MISSED ENTRY"); expect(touch.reached).toBe(true); expect(touch.netR).toBeUndefined();
    const loss = run([...setup, [102.25, 102.3, 101.59, 101.7], [101.7, 101.7, 101.2, 101.3]]).signals[0]!;
    expect(loss.status).toBe("SL HIT"); expect(loss.grossR!).toBeCloseTo(-1, 6); expect(loss.netR!).toBeLessThan(-1);
  });
  it("rejects an accumulation above the Daily Open on a bullish day instead of accepting it", () => {
    const above: B[] = [[102, 102.3, 102, 102.26], ...flat(102.2, 12), [102.3, 102.32, 102, 102.05], [102.05, 102.1, 101.8, 101.85], [101.85, 102.25, 101.85, 102.2], [102.2, 102.22, 102.12, 102.14], [102.14, 102.8, 102.13, 102.75]];
    const { signals, skips } = run(above);
    expect(signals.length).toBe(0); expect(skips[0]!.reason).toBe("Accumulation on the wrong side of the Daily Open");
  });
  it("rejects a setup with no inducement in front of the Extreme Order Block", () => {
    const direct: B[] = [...setup.slice(0, 16), [101.7, 102.3, 101.69, 102.25]];
    const { signals, skips } = run(direct);
    expect(signals.length).toBe(0); expect(skips[0]!.reason).toBe("No inducement in front of the Extreme Order Block");
  });
  it("charges modelled costs on both outcomes", () => {
    const tp = resultR(100, 99, 105, 1, true, 0.01), sl = resultR(100, 99, 99, 1, false, 0.01);
    expect(tp.gross).toBeCloseTo(5, 9); expect(tp.cost).toBeCloseTo(0.04, 9); expect(sl.gross).toBeCloseTo(-1, 9); expect(sl.net).toBeLessThan(-1.09);
  });
});

// Plan-54: same 5m setup (Extreme Order Block edge 101.6, invalidation 101.26, target 103.5, Daily Open 102). The entry needs a CLOSED 1-minute confirmation after price reached the block.
// 1m path: back into the block (101.6), a 1m swing high at 101.68, reaction low 101.45, then a decisive 1m close at 101.74 above that swing high.
const back: B[] = [[102.25, 102.25, 101.62, 101.62], [101.62, 101.63, 101.6, 101.61], [101.61, 101.64, 101.6, 101.63], [101.63, 101.68, 101.62, 101.66], [101.66, 101.66, 101.55, 101.56], [101.56, 101.57, 101.45, 101.47]];
const confirmCandle: B = [101.47, 101.75, 101.46, 101.74];
describe("Plan-54 ETM FX 1-minute entry confirmation", () => {
  it("does not count a 5m setup as a signal before the 1m confirmation candle has closed and the entry exists", () => {
    expect(run(setup, back).signals.length).toBe(0);                       // price is inside the Extreme Order Block: still no signal
    expect(run(setup, [...back, confirmCandle]).signals.length).toBe(0);   // confirmation candle closed, entry candle not yet opened
    const { signals, end } = run(setup, [...back, confirmCandle, [101.75, 101.8, 101.7, 101.78]]), s = signals[0]!;
    expect(signals.length).toBe(1); expect(s.id.startsWith("ETM1-")).toBe(true);
    expect(s.entry).toBe(101.75); expect(s.fill).toBe(101.75);             // the next 1m open after the confirmation, not the Order Block edge
    expect(s.t).toBe(end - M1); expect(s.filledAt).toBe(s.t);
    expect(Number(s.details["m1_confirm_close_time"])).toBe(s.t);          // entered only after the confirmation candle closed
    expect(s.details["m1_level"]).toBe(101.68); expect(s.details["m1_extreme"]).toBe(101.45); expect(s.details["ob_edge"]).toBe(101.6);
    expect(s.stop).toBe(101.26); expect(s.target).toBe(103.5);             // stop and target are the setup's own levels, not moved by the later entry
    expect(s.rr).toBeCloseTo((103.5 - 101.75) / (101.75 - 101.26), 3);     // planned R:R from the actual entry
    expect(s.status).toBe("ACTIVE");
  });
  it("reports Take Profit or Stop Loss from the candles after the confirmed entry and charges a market entry", () => {
    const entry: B = [101.75, 101.8, 101.7, 101.78];
    const win = run(setup, [...back, confirmCandle, entry, [101.78, 103.6, 101.78, 103.5]]).signals[0]!;
    expect(win.status).toBe("TP HIT"); expect(win.grossR!).toBeCloseTo(win.rr, 3); expect(win.costR!).toBeGreaterThan(resultR(101.75, 101.26, 103.5, 1, true, TICK).cost);
    const loss = run(setup, [...back, confirmCandle, entry, [101.78, 101.78, 101.2, 101.3]]).signals[0]!;
    expect(loss.status).toBe("SL HIT"); expect(loss.grossR!).toBeCloseTo(-1, 6); expect(loss.netR!).toBeLessThan(-1);
  });
  it("records a setup whose Order Block fails, or that never confirms, as a rejected setup and never as a signal", () => {
    const failed = run(setup, [...back, [101.47, 101.48, 101.2, 101.22]]);
    expect(failed.signals.length).toBe(0); expect(failed.skips[0]!.reason).toBe("Extreme Order Block failed before 1M confirmation");
    const weak = run(setup, [...back, [101.47, 101.6, 101.46, 101.58], [101.58, 101.66, 101.5, 101.52]]); // bounce that never closes above the 1m swing high
    expect(weak.signals.length).toBe(0); expect(weak.skips.length).toBe(0); expect(weak.eng.setups.length).toBe(1);
    const far = run(setup, [...back, [101.47, 102.2, 101.46, 102.15], [102.15, 102.2, 102.1, 102.18]]);   // confirmation closes above the Daily Open: not a lower-wick entry
    expect(far.signals.length).toBe(0); expect(far.skips[0]!.reason).toBe("1M entry on the wrong side of the Daily Open");
    const late = run(setup, [...back, [101.47, 101.95, 101.46, 101.94], [101.94, 101.96, 101.9, 101.95]]); // entry 101.94: target only 2.3R away
    expect(late.signals.length).toBe(0); expect(late.skips[0]!.reason).toBe("Liquidity target too close after 1M confirmation");
  });
});
