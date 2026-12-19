// Plan-58 — the variant grid changes only the downtrend window; one test per parameter.
import { describe, expect, it } from "bun:test";
import { VARIANTS, crosses, runMonth, windowOk, H1, M1, type Candle, type Variant } from "./engine";
import { runMonth as plan57, windowFail } from "../plan-57/engine";

const k = (t: number, o: number, h: number, l: number, c: number): Candle => ({ t, o, h, l, c });
const V = (id: string) => VARIANTS.find((v) => v.id === id) as Variant;
/** n-candle downtrend: red bodies of 2 (range 3), green candles at the given positions. */
function win(n: number, greens: number[], pull = { body: 1, range: 2 }): Candle[] {
  const w: Candle[] = []; let p = 140;
  for (let i = 0; i < n; i++) {
    if (greens.includes(i)) { const x = (pull.range - pull.body) / 2; w.push(k(0, p, p + pull.body + x, p - x, p + pull.body)); p += pull.body; }
    else { w.push(k(0, p, p + 0.5, p - 2.5, p - 2)); p -= 2; }
  }
  return w;
}

describe("variant grid", () => {
  it("has exactly the eight variants of the owner's grid", () => {
    expect(VARIANTS.map((v) => [v.id, v.n, v.rMin, v.gMax, v.wb, v.wr])).toEqual([
      ["A-s", 16, 12, 4, 0.6, 0.8], ["A-r", 16, 12, 4, 0.8, 1.0], ["B-s", 14, 10, 4, 0.6, 0.8], ["B-r", 14, 10, 4, 0.8, 1.0],
      ["C-s", 12, 8, 4, 0.6, 0.8], ["C-r", 12, 8, 4, 0.8, 1.0], ["D-s", 16, 10, 6, 0.6, 0.8], ["D-r", 16, 10, 6, 0.8, 1.0]]);
  });
  it("A-s is the Plan-57 window rule", () => {
    for (const w of [win(16, [2, 6, 9, 12]), win(16, [2, 5, 8, 11, 13]), win(16, [2, 6, 9, 15]), win(16, [2, 6, 9, 12], { body: 1.3, range: 1.4 })]) expect(windowOk(w, V("A-s"))).toBe(windowFail(w) === null);
  });
  it("window length and minimum red count follow the variant", () => {
    expect(windowOk(win(14, [2, 6, 9, 11]), V("B-s"))).toBe(true);   // 10 red of 14
    expect(windowOk(win(14, [2, 6, 9, 11]), V("A-s"))).toBe(false);  // wrong length for A
    expect(windowOk(win(12, [2, 5, 7, 9]), V("C-s"))).toBe(true);    // 8 red of 12
    expect(windowOk(win(12, [1, 3, 5, 7, 9]), V("C-s"))).toBe(false); // 7 red, 5 green
  });
  it("D allows up to 6 green candles, the others 4", () => {
    const w = win(16, [1, 3, 5, 7, 9, 11]);
    expect([windowOk(w, V("D-s")), windowOk(w, V("A-s"))]).toEqual([true, false]);
    expect(windowOk(win(16, [1, 3, 5, 7, 9, 11, 13]), V("D-s"))).toBe(false);
  });
  it("relaxed weak-green limits are 0.8 x body and 1.0 x range", () => {
    const body15 = win(16, [2, 6, 9, 12], { body: 1.5, range: 1.6 }), range29 = win(16, [2, 6, 9, 12], { body: 1, range: 2.9 });
    expect([windowOk(body15, V("A-s")), windowOk(body15, V("A-r"))]).toEqual([false, true]);
    expect([windowOk(range29, V("A-s")), windowOk(range29, V("A-r"))]).toEqual([false, true]);
    expect(windowOk(win(16, [2, 6, 9, 12], { body: 1.7, range: 1.8 }), V("A-r"))).toBe(false);
    expect(windowOk(win(16, [2, 6, 9, 12], { body: 1, range: 3.1 }), V("A-r"))).toBe(false);
  });
  it("the CISD candle rule is unchanged: one green candle, open <= level, close > level", () => {
    const prev = k(0, 100, 100.5, 97.5, 98);
    expect([crosses(prev, k(0, 98, 103, 97, 102)), crosses(prev, k(0, 100.1, 103, 99, 102)), crosses(prev, k(0, 98, 103, 97, 100)), crosses(prev, k(0, 102, 103, 97, 98))]).toEqual([true, false, false, false]);
  });
  it("A-s gives the same signals as the Plan-57 engine on the same candles", () => {
    const w = win(16, [2, 6, 9, 12]), L = w[15].o, Z = L + 2, START = 48 * H1;
    const hold = [Z, Z + 0.5, Z - 0.5, Z];
    const h1 = [...Array.from({ length: 32 }, () => k(0, 100, 100, 100, 100)), ...w, k(0, L - 2, L + 2.5, L - 2.5, Z), ...Array.from({ length: 9 }, () => k(0, hold[0], hold[1], hold[2], hold[3]))].map((c, i) => ({ ...c, t: i * H1 }));
    const m1 = Array.from({ length: 600 }, (_, i) => { const p = i >= 71 ? Z + 0.3 : Z - 0.1; const [o, h, l, c] = i === 70 ? [Z, Z + 0.21, Z - 0.02, Z + 0.2] : i === 75 ? [Z + 0.2, Z + 2.5, Z + 0.1, Z + 2.45] : [p, p + 0.01, p - 0.005, p + 0.01]; return k(START + i * M1, o, h, l, c); });
    const a = runMonth(h1, m1, START, START + 10 * H1, V("A-s")), b = plan57(h1, m1, START, START + 10 * H1);
    expect(a.signals).toEqual(b.signals);
    expect([a.signals.length, a.signals[0].result, a.windowsOk, a.valid, a.detected]).toEqual([1, "TP", 1, 1, 1]);
  });
});
