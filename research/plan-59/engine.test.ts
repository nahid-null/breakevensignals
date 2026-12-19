// Plan-59 — the two variants are exactly the owner's values and equal the Plan-57 / Plan-58 rules.
import { describe, expect, it } from "bun:test";
import { VARIANTS, windowOk, type Candle } from "./engine";
import { VARIANTS as P58 } from "../plan-58/engine";
import { windowFail } from "../plan-57/engine";

const k = (o: number, h: number, l: number, c: number): Candle => ({ t: 0, o, h, l, c });
/** 16-candle downtrend: red bodies of 2 (range 3), green candles at the given positions. */
function win(greens: number[], pull = { body: 1, range: 2 }): Candle[] {
  const w: Candle[] = []; let p = 140;
  for (let i = 0; i < 16; i++) {
    if (greens.includes(i)) { const x = (pull.range - pull.body) / 2; w.push(k(p, p + pull.body + x, p - x, p + pull.body)); p += pull.body; }
    else { w.push(k(p, p + 0.5, p - 2.5, p - 2)); p -= 2; }
  }
  return w;
}
const [V1, V2] = VARIANTS;

describe("Plan-59 variants", () => {
  it("are exactly V1 (0.6 / 0.8) and V2 (0.8 / 1.0), both 16 candles, >= 12 red, <= 4 green", () => {
    expect(VARIANTS.map((v) => [v.id, v.n, v.rMin, v.gMax, v.wb, v.wr])).toEqual([["V1", 16, 12, 4, 0.6, 0.8], ["V2", 16, 12, 4, 0.8, 1.0]]);
  });
  it("V1 / V2 carry the same parameters as Plan-58 A-s / A-r", () => {
    const strip = ({ id: _, ...r }: (typeof P58)[number]) => r;
    expect(strip(V1)).toEqual(strip(P58.find((v) => v.id === "A-s")!));
    expect(strip(V2)).toEqual(strip(P58.find((v) => v.id === "A-r")!));
  });
  it("V1 is the Plan-57 window rule", () => {
    for (const w of [win([2, 6, 9, 12]), win([2, 5, 8, 11, 13]), win([2, 6, 9, 15]), win([2, 6, 9, 12], { body: 1.3, range: 1.4 })]) expect(windowOk(w, V1)).toBe(windowFail(w) === null);
  });
  it("needs at least 12 red candles: 12 red passes, 11 red fails", () => {
    expect(windowOk(win([2, 6, 9, 12]), V1)).toBe(true);
    const w = win([2, 6, 9, 12]); w[4] = k(w[4].o, w[4].h, w[4].l, w[4].o); // one red becomes a doji: 11 red, 4 green
    expect(windowOk(w, V1)).toBe(false); expect(windowOk(w, V2)).toBe(false);
  });
  it("allows at most 4 green candles", () => {
    expect(windowOk(win([2, 5, 8, 11, 13], { body: 0.1, range: 0.2 }), V2)).toBe(false);
  });
  it("weak green: body 1.4 of red body 2 (0.7x) fails V1 (0.6) and passes V2 (0.8)", () => {
    const w = win([2, 6, 9, 12], { body: 1.4, range: 1.5 });
    expect(windowOk(w, V1)).toBe(false); expect(windowOk(w, V2)).toBe(true);
  });
  it("weak green: range 2.7 of red range 3 (0.9x) fails V1 (0.8) and passes V2 (1.0)", () => {
    const w = win([2, 6, 9, 12], { body: 1, range: 2.7 });
    expect(windowOk(w, V1)).toBe(false); expect(windowOk(w, V2)).toBe(true);
  });
});
