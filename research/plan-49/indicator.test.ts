// Plan-49 port checks: bun test research/plan-49/indicator.test.ts
import { expect, test } from "bun:test";
import { Indicator, P, type Bar } from "./indicator";
// Deterministic random walk with a slight upward drift (seed 1: 11 original setups, 4 after the EMA filter, 1 after EMA + volume).
function sample(): Bar[] {
  let s = 1, px = 100; const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32;
  return Array.from({ length: 3000 }, (_, i) => { const o = px; px = +(px * (1 + 0.0002 + (rnd() - 0.5) * 0.004)).toFixed(4); const w = rnd() * 0.05;
    return { t: i * P.barMs, o, c: px, h: Math.max(o, px) + w, l: Math.min(o, px) - w, v: 50 + rnd() * 100 }; });
}
test("every signal is BUY at the real candle close with SL at the LinReg close and TP exactly 1:3", () => {
  const ind = new Indicator(sample()), ts = ind.trades("X");
  expect(ts.length).toBeGreaterThan(0);
  for (const t of ts) {
    const b = ind.bars[t.bar]!, r = ind.rows[t.bar]!;
    expect(t.entry).toBe(b.c); expect(t.stop).toBe(r.lrC); expect(t.entry).toBeGreaterThan(t.stop);
    expect(t.target - t.entry).toBeCloseTo(3 * (t.entry - t.stop), 12);
    expect(r.e9 > r.e21 && r.e21 > r.e200 && b.c > r.e200).toBe(true); expect(b.v).toBeGreaterThan(r.vSma);
  }
});
test("the volume filter blocks a signal the EMA-only version accepts", () => {
  const quiet = sample().map((b) => ({ ...b, v: 100 })); // volume never above its own average
  const ind = new Indicator(quiet);
  expect(ind.trades("X", (c) => c.emaOnly).length).toBe(4); expect(ind.trades("X").length).toBe(0);
  const real = new Indicator(sample());
  expect([real.trades("X", (c) => c.orig).length, real.trades("X", (c) => c.emaOnly).length, real.trades("X").length]).toEqual([11, 4, 1]);
});
test("stop loss wins when one candle touches both levels, and exits start on the candle after entry", () => {
  const src = sample(), ind0 = new Indicator(src), t0 = ind0.trades("X")[0]!;
  const next = t0.bar + 1, wide = src.map((b, i) => (i === next ? { ...b, l: t0.stop - 1, h: t0.target + 1 } : b));
  const t = new Indicator(wide).trades("X")[0]!;
  expect(t.result).toBe("SL"); expect(t.exitBar).toBe(next);
});
test("adding later candles never changes an earlier signal (no repaint)", () => {
  const src = sample(), full = new Indicator(src).trades("X"), cut = full[0]!.bar + 1;
  const part = new Indicator(src.slice(0, cut)).trades("X");
  expect(part.map((t) => [t.bar, t.entry, t.stop])).toEqual(full.filter((t) => t.bar < cut).map((t) => [t.bar, t.entry, t.stop]));
});
