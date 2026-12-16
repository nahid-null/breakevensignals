// Plan-50 port checks: bun test research/plan-50/indicator.test.ts
import { expect, test } from "bun:test";
import { Indicator, P, dmi, mtfTrend, rma, type Bar } from "./indicator";
// Deterministic random walk with a slight upward drift (seed 1: 11 original setups, 4 after the strict EMA filter).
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
    expect(r.e9 > r.e21 && r.e21 > r.e200 && b.c > r.e200).toBe(true);
  }
});
test("the extra filters are OFF by default: the final signal is the strict-EMA signal and ignores volume", () => {
  const real = new Indicator(sample());
  expect([real.trades("X", (c) => c.orig).length, real.trades("X").length, real.trades("X", (c) => c.vol).length]).toEqual([11, 4, 1]);
  const quiet = new Indicator(sample().map((b) => ({ ...b, v: 100 }))); // volume never above its own average
  expect(quiet.trades("X").length).toBe(4); expect(quiet.trades("X", (c) => c.vol).length).toBe(0);
  for (const k of ["adx", "mtf", "vol", "all"] as const) for (let i = 0; i < real.bars.length; i++) { const c = real.check(i); if (c[k]) expect(c.final).toBe(true); } // an extra filter can only remove signals
});
test("ADX + DI and the 15m trend follow Pine's definitions", () => {
  expect(rma([NaN, 1, 2, 3, 4], 2)).toEqual([NaN, NaN, 1.5, 2.25, 3.125]);
  const up: Bar[] = Array.from({ length: 200 }, (_, i) => ({ t: i * P.barMs, o: 100 + i, h: 101.5 + i, l: 99.5 + i, c: 101 + i, v: 1 }));
  const d = dmi(up, 14, 14); expect(d.plus[199]!).toBeGreaterThan(d.minus[199]!); expect(d.minus[199]).toBe(0); expect(d.adx[199]!).toBeCloseTo(100, 6); expect(Number.isNaN(d.adx[20]!)).toBe(true);
  const tr = mtfTrend(up, P.mtfMs, 9, 21);
  expect(tr.slice(0, 63).every((x) => !x)).toBe(true); // 21 closed 15m candles are needed first (fail-closed)
  expect(tr[63]).toBe(true); expect(tr[64]).toBe(tr[63]); // same value on the three 5m candles of one 15m candle: only the last CLOSED 15m candle is used
  const cut = mtfTrend(up.slice(0, 100), P.mtfMs, 9, 21); expect(cut).toEqual(tr.slice(0, 100)); // later candles never change it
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
