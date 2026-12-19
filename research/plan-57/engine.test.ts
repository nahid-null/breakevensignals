// Plan-57 — the PDF's LONG-only v2 rules, one test per rule.
import { describe, expect, it } from "bun:test";
import { check, runMonth, strong, windowFail, H1, M1, type Candle } from "./engine";

const START = 48 * H1;
const k = (t: number, o: number, h: number, l: number, c: number): Candle => ({ t, o, h, l, c });
type Pull = { body: number; range: number };
/** Sixteen-candle downtrend: red bodies of 2 (range 3), weak green candles at the given positions. */
function win(greens: number[] = [2, 6, 9, 12], pull: Pull = { body: 1, range: 2 }): Candle[] {
  const w: Candle[] = []; let p = 140;
  for (let i = 0; i < 16; i++) {
    if (greens.includes(i)) { const x = (pull.range - pull.body) / 2; w.push(k(0, p, p + pull.body + x, p - x, p + pull.body)); p += pull.body; }
    else { w.push(k(0, p, p + 0.5, p - 2.5, p - 2)); p -= 2; }
  }
  return w;
}
const level = (w = win()) => w[15].o;
/** 32 filler hours + the window (ends just before START), then `after` candles inside the "month". */
function hours(w: Candle[], after: [number, number, number, number][]): Candle[] {
  const pre = Array.from({ length: 32 }, () => k(0, 100, 100, 100, 100));
  return [...pre, ...w, ...after.map(([o, h, l, c]) => k(0, o, h, l, c))].map((c, i) => ({ ...c, t: i * H1 }));
}
function minutes(n: number, px: number, over: Record<number, [number, number, number, number]> = {}, later?: { from: number; px: number }): Candle[] {
  return Array.from({ length: n }, (_, i) => { const p = later && i >= later.from ? later.px : px; const [o, h, l, c] = over[i] ?? [p, p + 0.01, p - 0.005, p + 0.01]; return k(START + i * M1, o, h, l, c); });
}
const L = level(), X: [number, number, number, number] = [L - 2, L + 2.5, L - 2.5, L + 2]; // opens below the level, closes above it
const Z = L + 2;

describe("1H long downtrend window", () => {
  it("accepts 12 red + 4 weak green, last red, clear fall, low at the end", () => expect(windowFail(win())).toBeNull());
  it("rejects fewer than 12 red candles", () => expect(windowFail(win([2, 5, 8, 11, 13]))).toBe("fewer than 12 red candles"));
  it("counts a candle with close = open as neither red nor green (11 red + 4 green + 1 flat fails)", () => {
    const w = win([2, 6, 9, 12]); w[4] = k(0, w[4].o, w[4].h, w[4].l, w[4].o); // a doji is neither red nor green
    expect(windowFail(w)).toBe("fewer than 12 red candles");
  });
  it("rejects a green candle with a big body (over 60% of the average red body)", () => expect(windowFail(win([2, 6, 9, 12], { body: 1.3, range: 1.4 }))).toBe("a green candle is not weak"));
  it("rejects a green candle with a big range (over 80% of the average red range)", () => expect(windowFail(win([2, 6, 9, 12], { body: 1, range: 2.5 }))).toBe("a green candle is not weak"));
  it("rejects when the candle before X is green", () => expect(windowFail(win([2, 6, 9, 15]))).toBe("candle before X is not red"));
  it("rejects when the last close is not below the first open", () => {
    const w = win(); w[0] = k(0, w[15].c - 1, w[0].h, w[15].c - 4, w[15].c - 3);
    expect(windowFail(w)).toBe("last close not below first open");
  });
  it("rejects when the lowest low is not in the last 2 candles", () => {
    const w = win(); w[5] = k(0, w[5].o, w[5].h, 50, w[5].c);
    expect(windowFail(w)).toBe("lowest low not in the last 2 candles");
  });
});

describe("1H CISD candle", () => {
  it("accepts ONE green candle that opens at/below the level and closes above it; zone = its close", () => {
    expect(check(hours(win(), [X]), 48)).toEqual({ candidate: true, level: L, zone: Z, fail: null });
    expect(check(hours(win(), [[L, L + 3, L - 1, L + 2]]), 48)).toMatchObject({ candidate: true, fail: null }); // open exactly at the level
  });
  it("rejects a wick above the level with a close at or below it", () => {
    expect(check(hours(win(), [[L - 2, L + 3, L - 2.5, L]]), 48)).toEqual({ candidate: false });
  });
  it("rejects a candle that opens above the level (level crossed by several candles)", () => {
    expect(check(hours(win(), [[L + 0.1, L + 3, L - 1, L + 2]]), 48)).toEqual({ candidate: false });
  });
  it("never signals on a bearish candle (LONG only)", () => {
    expect(check(hours(win(), [[L + 2, L + 3, L - 3, L - 2]]), 48)).toEqual({ candidate: false });
  });
  it("counts a one-candle crossing after a short downtrend as a rejected candidate", () => {
    const w = win([1, 3, 5, 7, 9, 11]), l = level(w);
    expect(check(hours(w, [[l - 1, l + 2.5, l - 1.5, l + 2]]), 48)).toMatchObject({ candidate: true, fail: "fewer than 12 red candles" });
  });
});

describe("1m entry and outcome", () => {
  const hold: [number, number, number, number] = [Z, Z + 0.5, Z - 0.5, Z]; // an hour that neither fails nor triggers
  const h = (after: [number, number, number, number][] = Array(9).fill(hold)) => hours(win(), [X, ...after]);
  const END = START + 10 * H1;
  it("strong candle needs body >= 60% of range and >= 1.2x the average of the previous ten", () => {
    expect(strong(minutes(20, 94, { 15: [94, 94.11, 93.99, 94.1] }), 15)).toBe(true);
    expect(strong(minutes(20, 94, { 15: [94, 94.3, 93.9, 94.1] }), 15)).toBe(false); // long wicks
    expect(strong(minutes(20, 94, { 15: [94, 94.011, 94, 94.011] }), 15)).toBe(false); // 1.1x average only
    expect(strong(minutes(20, 94, { 15: [94.1, 94.11, 93.99, 94] }), 15)).toBe(false); // bearish
  });
  it("enters at the close of the first strong candle above the zone, SL at its low, TP at exactly 10R (+10R)", () => {
    const m = minutes(600, Z - 0.1, { 70: [Z, Z + 0.21, Z - 0.02, Z + 0.2], 75: [Z + 0.2, Z + 2.5, Z + 0.1, Z + 2.45] }, { from: 71, px: Z + 0.3 });
    const r = runMonth(h(), m, START, END), s = r.signals[0];
    expect(r.signals).toHaveLength(1);
    expect([s.entry, s.sl, s.tp, s.slFromPrev, s.result, s.r, s.entryTime, s.exitTime]).toEqual([Z + 0.2, Z - 0.02, Number((Z + 0.2 + 10 * 0.22).toPrecision(12)), false, "TP", 10, START + 71 * M1, START + 75 * M1]);
  });
  it("ignores strong candles during the CISD hour itself and strong candles closing at or below the zone", () => {
    const m = minutes(600, Z - 1, { 30: [Z, Z + 0.21, Z - 0.02, Z + 0.2], 70: [Z - 0.2, Z + 0.01, Z - 0.22, Z] });
    expect(runMonth(h(), m, START, END).signals).toHaveLength(0);
  });
  it("uses the previous candle's low when the entry candle has no lower wick", () => {
    const m = minutes(600, Z - 0.1, { 69: [Z - 0.1, Z, Z - 0.3, Z - 0.09], 70: [Z, Z + 0.21, Z, Z + 0.2] }, { from: 71, px: Z + 0.3 });
    const s = runMonth(h(), m, START, END).signals[0];
    expect([s.sl, s.slFromPrev, s.result]).toEqual([Z - 0.3, true, "OPEN"]);
  });
  it("counts SL when SL and TP are touched in the same 1m candle (-1R)", () => {
    const m = minutes(600, Z - 0.1, { 70: [Z, Z + 0.21, Z - 0.02, Z + 0.2], 75: [Z + 0.2, Z + 3, Z - 0.5, Z + 0.2] }, { from: 71, px: Z + 0.3 });
    const s = runMonth(h(), m, START, END).signals[0];
    expect([s.result, s.r]).toEqual(["SL", -1]);
  });
  it("expires the setup when there is no entry within 4 hours after X closes", () => {
    const m = minutes(600, Z - 0.1, { 300: [Z, Z + 0.21, Z - 0.02, Z + 0.2] }); // minute 300 = exactly 4 hours after the close: too late
    const r = runMonth(h(), m, START, END);
    expect([r.signals.length, r.expired, r.failed]).toEqual([0, 1, 0]);
  });
  it("cancels the setup when a 1H candle closes below the CISD level", () => {
    const m = minutes(600, Z - 0.1, { 130: [Z, Z + 0.21, Z - 0.02, Z + 0.2] });
    const r = runMonth(h([[Z, Z + 0.5, L - 1, L - 0.5], ...Array(8).fill(hold)]), m, START, END);
    expect([r.signals.length, r.expired, r.failed]).toEqual([0, 0, 1]);
  });
  it("ignores a new valid CISD candle while a trade is open on the same coin", () => {
    // second, lower downtrend inside the month after the first entry; the first trade stays open (SL far below is impossible, so keep 1m prices flat above SL)
    const w2 = win().map((c) => [c.o - 60, c.h - 60, c.l - 60, c.c - 60] as [number, number, number, number]);
    const X2: [number, number, number, number] = [L - 62, L - 57.5, L - 62.5, L - 58];
    const m = minutes(60 * 20, Z - 0.1, { 70: [Z, Z + 0.21, Z - 0.02, Z + 0.2] }, { from: 71, px: Z + 0.3 });
    const r = runMonth(hours(win(), [X, hold, ...w2, X2, hold]), m, START, START + 20 * H1);
    expect([r.signals.length, r.detected, r.ignored]).toEqual([1, 1, 1]);
  });
});
