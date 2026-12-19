// Plan-56 — the PDF's rules, one test per rule.
import { describe, expect, it } from "bun:test";
import { cisd, runMonth, strong, H1, M1, type Candle } from "./engine";

const START = 48 * H1;
const k = (t: number, o: number, h: number, l: number, c: number): Candle => ({ t, o, h, l, c });
/** Eight-candle downtrend window: bearish bodies of 2, one weak bullish pullback, ending at open 90. */
function downWindow(pull = { body: 1, range: 1.5 }): Candle[] {
  const w: Candle[] = []; let p = 104;
  for (let i = 0; i < 8; i++) {
    if (i === 3) { w.push(k(0, p, p + pull.body + (pull.range - pull.body) / 2, p - (pull.range - pull.body) / 2, p + pull.body)); p += pull.body; }
    else { w.push(k(0, p, p + 0.5, p - 2.5, p - 2)); p -= 2; }
  }
  return w;
}
/** 40 filler hours + the window (ends just before START), then `after` candles inside the "month". */
function hours(win: Candle[], after: [number, number, number, number][]): Candle[] {
  const pre = Array.from({ length: 40 }, () => k(0, 100, 100, 100, 100));
  return [...pre, ...win, ...after.map(([o, h, l, c]) => k(0, o, h, l, c))].map((c, i) => ({ ...c, t: i * H1 }));
}
/** Flat 1m candles (body 0.01) at `px`, with overrides by minute index. */
function minutes(n: number, px: number, over: Record<number, [number, number, number, number]> = {}, later?: { from: number; px: number }): Candle[] {
  return Array.from({ length: n }, (_, i) => { const p = later && i >= later.from ? later.px : px; const [o, h, l, c] = over[i] ?? [p, p + 0.01, p - 0.005, p + 0.01]; return k(START + i * M1, o, h, l, c); });
}
const lastOpen = () => downWindow()[7].o; // CISD level

describe("1H CISD candle", () => {
  it("accepts a bullish close above the open of the last bearish candle after an exhausted downtrend", () => {
    const h = hours(downWindow(), [[91, 95, 90.5, 94]]);
    expect(cisd(h, 48)).toEqual({ dir: "LONG", level: lastOpen(), zone: 94 });
  });
  it("rejects a wick above the CISD level with a close below it", () => {
    const h = hours(downWindow(), [[91, 95, 90.5, lastOpen() - 0.1]]);
    expect(cisd(h, 48)).toBeNull();
  });
  it("rejects a pullback with a big body (over 60% of the average trend body)", () => {
    expect(cisd(hours(downWindow({ body: 1.3, range: 1.4 }), [[93, 99, 92, 98]]), 48)).toBeNull();
  });
  it("rejects a pullback with a big range (over 75% of the average trend range)", () => {
    expect(cisd(hours(downWindow({ body: 1, range: 2.4 }), [[93, 99, 92, 98]]), 48)).toBeNull();
  });
  it("mirrors for SHORT", () => {
    const up = downWindow().map((c) => k(0, 200 - c.o, 200 - c.l, 200 - c.h, 200 - c.c));
    const h = hours(up, [[109, 109.5, 105, 106]]);
    expect(cisd(h, 48)).toEqual({ dir: "SHORT", level: 200 - lastOpen(), zone: 106 });
  });
});

describe("1m entry and outcome", () => {
  const h = (after: [number, number, number, number][] = []) => hours(downWindow(), [[91, 95, 90.5, 94], ...after]);
  const hold: [number, number, number, number] = [94, 94.5, 93.5, 94]; // an hour that neither fails nor triggers
  it("strong candle needs body >= 60% of range and >= 1.2x the average of the previous ten", () => {
    expect(strong(minutes(20, 94, { 15: [94, 94.11, 93.99, 94.1] }), 15, "LONG")).toBe(true);
    expect(strong(minutes(20, 94, { 15: [94, 94.3, 93.9, 94.1] }), 15, "LONG")).toBe(false); // long wicks
    expect(strong(minutes(20, 94, { 15: [94, 94.011, 94, 94.011] }), 15, "LONG")).toBe(false); // 1.1x average only
  });
  it("enters at the close of the first strong candle above the zone, SL at its low, TP at exactly 10R", () => {
    const m = minutes(600, 93.9, { 70: [94, 94.21, 93.98, 94.2], 75: [94.2, 96.3, 94.1, 96.25] }, { from: 71, px: 94.3 });
    const r = runMonth(h([hold, hold, hold, hold, hold, hold, hold, hold, hold]), m, START, START + 10 * H1);
    expect(r.signals).toHaveLength(1);
    const s = r.signals[0];
    expect([s.entry, s.sl, s.tp, s.result, s.r]).toEqual([94.2, 93.98, 96.4, "OPEN", 0]);
    expect(s.entryTime).toBe(START + 71 * M1);
  });
  it("uses the previous candle's low when the entry candle has no lower wick; TP hit = +10R", () => {
    const m = minutes(600, 93.9, { 70: [94, 94.21, 94, 94.2], 80: [94.2, 97.3, 94.1, 97.2] }, { from: 71, px: 94.3 });
    const s = runMonth(h([hold, hold, hold, hold, hold, hold, hold, hold, hold]), m, START, START + 10 * H1).signals[0];
    expect(s.sl).toBeCloseTo(93.895, 9); // low of the candle before the entry candle
    expect([s.slFromPrev, s.tp, s.result, s.r]).toEqual([true, 97.25, "TP", 10]);
  });
  it("counts SL when SL and TP are touched in the same 1m candle", () => {
    const m = minutes(600, 93.9, { 70: [94, 94.21, 93.98, 94.2], 80: [94.2, 97, 93.9, 96] }, { from: 71, px: 94.3 });
    const s = runMonth(h([hold, hold, hold, hold, hold, hold, hold, hold, hold]), m, START, START + 10 * H1).signals[0];
    expect([s.result, s.r, s.exitTime]).toEqual(["SL", -1, START + 80 * M1]);
  });
  it("cancels the setup after 4 hours without an entry", () => {
    const m = minutes(600, 93.9, { 301: [94, 94.21, 93.98, 94.2] }); // strong candle one minute too late
    const r = runMonth(h([hold, hold, hold, hold, hold, hold, hold, hold, hold]), m, START, START + 10 * H1);
    expect([r.signals.length, r.expired, r.failed]).toEqual([0, 1, 0]);
  });
  it("still enters on the last minute inside the 4 hours", () => {
    const m = minutes(600, 93.9, { 299: [94, 94.21, 93.98, 94.2] });
    expect(runMonth(h([hold, hold, hold, hold, hold, hold, hold, hold, hold]), m, START, START + 10 * H1).signals).toHaveLength(1);
  });
  it("cancels the setup when a 1H candle closes back below the CISD level", () => {
    const m = minutes(600, 93.9, { 130: [94, 94.21, 93.98, 94.2] });
    const r = runMonth(h([[94, 94.5, 89, 89.5], hold, hold, hold, hold, hold, hold, hold, hold]), m, START, START + 10 * H1);
    expect([r.signals.length, r.failed]).toEqual([0, 1]);
  });
  it("Run B skips an entry whose SL distance is under 0.15% of the entry price", () => {
    const m = minutes(600, 93.9, { 70: [94, 94.21, 94.1, 94.2] }); // risk 0.1 = 0.106%
    const hs = h([hold, hold, hold, hold, hold, hold, hold, hold, hold]);
    expect(runMonth(hs, m, START, START + 10 * H1, 0).signals).toHaveLength(1);
    const b = runMonth(hs, m, START, START + 10 * H1, 0.15);
    expect([b.signals.length, b.minSlSkipped.length]).toEqual([0, 1]);
  });
  it("ignores a new CISD candle while a trade is open on the same coin, and counts it as a new setup when the coin is free", () => {
    const next = downWindow().map((c) => [c.o, c.h, c.l, c.c] as [number, number, number, number]);
    const hs = h([...next, [91, 95, 90.5, 94]]); // a second full downtrend window and CISD candle inside the month
    const busy = runMonth(hs, minutes(600, 93.9, { 70: [94, 94.21, 93.98, 94.2] }, { from: 71, px: 94.3 }), START, START + 10 * H1);
    expect([busy.signals.length, busy.detected, busy.ignored]).toEqual([1, 1, 1]);
    const free = runMonth(hs, minutes(600, 93.9), START, START + 10 * H1);
    expect([free.signals.length, free.detected, free.ignored, free.expired]).toEqual([0, 2, 0, 1]);
  });
});
