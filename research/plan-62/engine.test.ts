import { describe, expect, test } from "bun:test";
import { cisd, windowDir, runMonth, track, RULES, H1, M1, type Candle } from "./engine";

const T0 = Date.UTC(2026, 5, 1);
const k = (t: number, o: number, h: number, l: number, c: number): Candle => ({ t, o, h, l, c });
/** Hourly candles from [open, close] pairs with tiny wicks. */
const hours = (oc: [number, number][], start = T0 - RULES.preMs) => oc.map(([o, c], i) => k(start + i * H1, o, Math.max(o, c) + 0.01, Math.min(o, c) - 0.01, c));
// 8 bearish candles 110 → 102, then X bullish closing above the open of the last bearish candle (103)
const down: [number, number][] = [[110, 109], [109, 108], [108, 107], [107, 106], [106, 105], [105, 104], [104, 103], [103, 102]];
const longH = (x: [number, number] = [102, 103.5]) => hours([...down, x]);
const flip = (cs: Candle[]) => cs.map((c) => k(c.t, 200 - c.o, 200 - c.l, 200 - c.h, 200 - c.c));
/** Flat 1m candles (body 0.02) from `start`, with overrides by index. */
const mins = (n: number, price: number, over: Record<number, Candle> = {}, start = T0 - RULES.preMs) => Array.from({ length: n }, (_, i) => over[i] ?? k(start + i * M1, price, price + 0.02, price - 0.01, price + 0.02));

describe("1H window and CISD candle", () => {
  test("LONG: 8 bearish candles then a bullish close above the last bearish open", () => {
    expect(cisd(longH(), 8)).toEqual({ dir: "LONG", level: 103, zone: 103.5, openBeyond: true, trend16: 8 });
  });
  test("SHORT is the exact mirror", () => {
    expect(cisd(flip(longH()), 8)).toMatchObject({ dir: "SHORT", level: 97, zone: 96.5, openBeyond: true, trend16: 8 });
  });
  test("a close that only equals the CISD level, or a wick above it, is not a CISD candle", () => {
    expect(cisd(longH([102, 103]), 8)).toBeNull();
    const h = longH([102, 102.9]); h[8].h = 104;
    expect(cisd(h, 8)).toBeNull();
  });
  test("needs at least 5 trend candles and at most 3 pullback candles", () => {
    const w = [...down]; w[1] = [109, 109.1]; w[2] = [109.1, 109.2]; w[3] = [109.2, 109.3]; // 3 weak bullish: still passes
    expect(windowDir(hours([...w, [102, 103.5]]), 8)).toBe("LONG");
    w[4] = [109.3, 109.4]; // 4 bullish
    expect(windowDir(hours([...w, [102, 103.5]]), 8)).toBeNull();
  });
  test("a pullback candle with a body above 60% of the average trend body fails", () => {
    const w = [...down]; w[3] = [107, 107.7];
    expect(windowDir(hours([...w, [102, 103.5]]), 8)).toBeNull();
    w[3] = [107, 107.6];
    expect(windowDir(hours([...w, [102, 103.5]]), 8)).toBe("LONG");
  });
  test("a pullback candle with a range above 80% of the average trend range fails", () => {
    const w = [...down]; w[3] = [107, 107.3];
    const h = hours([...w, [102, 103.5]]);
    h[3].h = 107.9; // range 0.91 > 0.8 x 1.02
    expect(windowDir(h, 8)).toBeNull();
  });
  test("the last window candle must be a trend candle and close beyond the first open", () => {
    const w = [...down]; w[7] = [103, 103.1];
    expect(windowDir(hours([...w, [103.1, 104]]), 8)).toBeNull();
    const up: [number, number][] = [[100, 99], [99, 98], [98, 97], [97, 99.5], [99.5, 101.5], [101.5, 101], [101, 100.5], [100.5, 100.2]];
    expect(windowDir(hours([...up, [100.2, 101]]), 8)).toBeNull();
  });
  test("a doji is neither bullish nor bearish", () => {
    const w = [...down]; w[2] = [108, 108]; w[3] = [108, 107];
    expect(windowDir(hours([...w, [102, 103.5]]), 8)).toBe("LONG");
  });
});

describe("1m entry, cancellation and tracking", () => {
  const X_CLOSE = T0 - RULES.preMs + 9 * H1; // 9 hourly candles, X is the ninth
  const strongAt = (i: number, o = 103.4, c = 103.8) => ({ [i]: k(T0 - RULES.preMs + i * M1, o, c + 0.01, o - 0.01, c) });
  const run = (h: Candle[], m: Candle[]) => runMonth(h, m, T0, T0 + 30 * 86_400_000);
  const later = (n: number, o = 103.5, c = 103.6) => hours(Array.from({ length: n }, () => [o, c] as [number, number]), X_CLOSE);

  test("entry = first strong 1m candle closing above the zone line, at its close", () => {
    const h = [...longH(), ...later(4)], m = mins(13 * 60, 103.3, { ...strongAt(9 * 60 + 5), ...strongAt(9 * 60 + 9, 103.4, 104) });
    const s = run(h, m).setups[0];
    expect(s).toMatchObject({ outcome: "SIGNAL", entryIdx: 545, entry: 103.8, entryTime: X_CLOSE + 6 * M1 });
  });
  test("a strong candle that closes at or below the zone line is not an entry", () => {
    const h = [...longH(), ...later(4)], m = mins(13 * 60, 103.0, strongAt(9 * 60 + 5, 103.1, 103.5));
    expect(run(h, m).setups[0].outcome).toBe("EXPIRED");
  });
  test("no entry within 4 hours: expired; an entry in the 5th hour does not count", () => {
    const h = [...longH(), ...later(5)], m = mins(14 * 60, 103.3, strongAt(13 * 60 + 1));
    expect(run(h, m).setups[0].outcome).toBe("EXPIRED");
  });
  test("a 1H close below the CISD level cancels the setup", () => {
    const h = [...longH(), ...later(1, 103.5, 102.9), ...later(3).map((c) => ({ ...c, t: c.t + H1 }))], m = mins(13 * 60, 103.3, strongAt(10 * 60 + 5));
    expect(run(h, m).setups[0].outcome).toBe("FAILED");
  });
  test("a second same-direction CISD candle while the first still waits is ignored; after an entry it is a new setup", () => {
    // seven bearish candles of 3, a small bearish one, X1 (small bullish), one small bearish candle, X2 (bullish again)
    const oc: [number, number][] = [[127, 124], [124, 121], [121, 118], [118, 115], [115, 112], [112, 109], [109, 106], [106, 105.5], [105.5, 106.2], [106.2, 106], [106, 106.5], [106.5, 106.6], [106.6, 106.7]];
    const h = hours(oc);
    expect(run(h, mins(13 * 60, 106.1)).setups.map((s) => [s.level, s.outcome])).toEqual([[106, "EXPIRED"], [106.2, "IGNORED"]]);
    const entered = run(h, mins(13 * 60, 106.1, strongAt(9 * 60 + 5, 106.1, 106.4)));
    expect(entered.setups.map((s) => s.outcome)).toEqual(["SIGNAL", "MONTH_END"]); // X2 is its own setup, still waiting when the candles end
    expect(entered.setups[0].entry).toBe(106.4);
  });
  test("Take Profit is 1.5% from entry, checked from the candle after entry; no stop loss", () => {
    const m = mins(200, 100, { 20: k(T0 - RULES.preMs + 20 * M1, 100, 100.5, 60, 100), 30: k(T0 - RULES.preMs + 30 * M1, 100, 101.5, 99, 101) });
    const h = hours([[100, 100]], T0 - RULES.preMs + 200 * M1);
    const t = track("LONG", 100, 10, m, h);
    expect(t).toMatchObject({ tp: 101.5, status: "TP HIT", hitTime: T0 - RULES.preMs + 31 * M1, hitRes: "1m" });
    expect(t.hours).toBeCloseTo(20 / 60, 9); expect(t.mae).toBeCloseTo(40, 9); expect(t.mfe).toBeCloseTo(1.5, 9);
    expect(track("SHORT", 100, 10, m.map((c) => k(c.t, 200 - c.o, 200 - c.l, 200 - c.h, 200 - c.c)), h).tp).toBe(98.5);
  });
  test("a signal that never reaches the TP stays open with its floating result at the last 1H close", () => {
    const m = mins(100, 100), h = hours([[100, 99], [99, 97]], T0 - RULES.preMs + 100 * M1);
    const t = track("LONG", 100, 10, m, h);
    expect(t.status).toBe("STILL OPEN"); expect(t.floating).toBeCloseTo(-3, 9); expect(t.hitTime).toBeNull();
    expect(t.mae).toBeCloseTo(3.01, 9);
  });
});
