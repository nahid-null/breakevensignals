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
function run(today: B[]) {
  const signals: Sig[] = [], skips: Skip[] = [];
  const eng = new EtmEngine("NEARUSDT", TICK, D0 + 2 * DAY, D0 + 10 * DAY, (e) => { if (e.type === "signal") signals.push(e.sig); else if (e.type === "skip") skips.push(e.skip); });
  let t = feed(eng, D0, quiet(100, 101, 99, 100));           // day 1: range 99–101
  t = feed(eng, t, quiet(102, 103.5, 100.5, 102));           // day 2: closes at 102, above day 1's High → bullish
  feed(eng, t, today);
  return { signals, skips, eng };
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
