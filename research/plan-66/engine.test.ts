import { expect, test } from "bun:test";
import { type C, M15, P, atr14, pivots, shift, sweep, resolve, netR, rollingCorr, simulate, blocks, inOverlap, inAsia, type Cand } from "./engine";
import { pearson } from "../plan-65/engine";
const k = (i: number, o: number, h: number, l: number, c: number, v = 1): C => ({ t: i * M15, o, h, l, c, v });
const flat = (n: number, p = 100): C[] => Array.from({ length: n }, (_, i) => k(i, p, p + 0.2, p - 0.2, i % 2 ? p + 0.1 : p - 0.1));
const setup = () => { const c = flat(22); c.push(k(22, 100, 101, 99.9, 100.5), k(23, 100.5, 100.6, 100, 100.2), k(24, 100.2, 101.05, 100.1, 100.4), k(25, 100.4, 100.5, 99.9, 100), k(26, 100, 100.3, 99.7, 99.8), k(27, 99.8, 100.5, 99.7, 100.4), k(28, 100.4, 101.3, 100.3, 100.9), k(29, 100.9, 101, 99.4, 99.5), k(30, 99.5, 99.6, 99, 99.1)); return c; };

test("sweep: equal highs taken by a wick 1 to 4 candles before the shift candle; relaxed tolerance accepts wider levels", () => {
  const c = setup(), s = shift(c, 29, "SHORT")!, a = atr14(c), p = pivots(c, true);
  expect(s.origin).toBe(26); expect(s.level).toBe(99.8);
  expect(sweep(c, p, a, s, 29, P.eqTol, P.eqLookback)).toBe(101.05);
  const none = setup(); none[28] = k(28, 100.4, 101, 100.3, 100.9); // never beyond the equal highs
  expect(sweep(none, pivots(none, true), atr14(none), shift(none, 29, "SHORT")!, 29, P.eqTol, P.eqLookback)).toBeNull();
  const wide = setup(); wide[22] = k(22, 100, 100.9, 99.9, 100.5); // highs 100.9 / 101.05: 0.15 apart
  const aw = atr14(wide), sw = shift(wide, 29, "SHORT")!, tolNeeded = 0.15 / aw[24];
  expect(tolNeeded).toBeGreaterThan(P.eqTol); expect(tolNeeded).toBeLessThan(P.relTol);
  expect(sweep(wide, pivots(wide, true), aw, sw, 29, P.eqTol, P.eqLookback)).toBeNull();
  expect(sweep(wide, pivots(wide, true), aw, sw, 29, P.relTol, P.relLookback)).toBe(101.05);
});
test("exits: exactly 1:3, no partial; same-candle SL+TP is a loss; time exit after 288 candles at the close", () => {
  const a = [100, 101, 97] as const, fill = k(0, 99, 100, 98.9, 99.5);
  expect(resolve([fill, k(1, 99.5, 99.6, 96.9, 97.5)], 0, "SHORT", ...a).status).toBe("TP");
  expect(resolve([fill, k(1, 99.5, 99.6, 97.1, 97.5), k(2, 97.5, 101, 97.4, 100)], 0, "SHORT", ...a).status).toBe("SL"); // 2.9R reached, no partial, no breakeven
  expect(resolve([fill, k(1, 99.5, 101.5, 96.5, 98)], 0, "SHORT", ...a).reason).toContain("same candle");
  const long = [fill, ...Array.from({ length: 300 }, (_, i) => k(i + 1, 99.5, 99.8, 99.2, 99.4))], o = resolve(long, 0, "SHORT", ...a);
  expect(o.status).toBe("TIME"); expect(o.exit).toBe(288); expect(o.exitPrice).toBe(99.4); expect(o.mfe).toBeCloseTo(0.8, 10);
  expect(resolve(Array.from({ length: 13 }, (_, i) => k(i, 99, 99.5, 98.9, 99)), 0, "SHORT", ...a).status).toBe("NO_FILL");
});
test("R after costs: maker entry + maker TP; taker + slippage on SL; taker on time exit", () => {
  expect(netR("TP", "SHORT", 100, 101, 97)).toBeCloseTo(3 - 0.0002 * 100 - 0.0002 * 97, 10);
  expect(netR("SL", "SHORT", 100, 101, 101)).toBeCloseTo(-1 - 0.0002 * 100 - 0.0008 * 101, 10);
  expect(netR("TIME", "LONG", 100, 99, 100.5)).toBeCloseTo(0.5 - 0.0002 * 100 - 0.0005 * 100.5, 10);
});
test("30-day correlation: rolling value equals a direct Pearson calculation and the 0.6 rule blocks", () => {
  const n = 200, N = 500; let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647 - 0.5) * 0.01;
  const b: C[] = [], p: C[] = [], q: C[] = []; let pb = 100, pp = 50, pq = 20;
  for (let i = 0; i < N; i++) { const r = rnd(), e = rnd(); pb *= Math.exp(r); pp *= Math.exp(0.9 * r + 0.3 * e); pq *= Math.exp(rnd()); b.push(k(i, pb, pb, pb, pb)); p.push(k(i, pp, pp, pp, pp)); q.push(k(i, pq, pq, pq, pq)); }
  const rc = rollingCorr(p, b, n), i = 400, ra: number[] = [], rb: number[] = [];
  for (let j = i - n + 1; j <= i; j++) { ra.push(Math.log(p[j].c / p[j - 1].c)); rb.push(Math.log(b[j].c / b[j - 1].c)); }
  expect(rc[i]).toBeCloseTo(pearson(ra, rb), 9); expect(rc[i]).toBeGreaterThan(0.9); expect(Number.isNaN(rc[n - 1])).toBe(true);
  const low = rollingCorr(q, b, n)[i]; expect(Math.abs(low)).toBeLessThan(0.3);
  expect(rollingCorr(p.slice(50), b, n)[300]).toBeCloseTo(rollingCorr(p, b, n)[350], 9); // pair history starting later stays aligned by time
  const cand = (corr: number): Cand => ({ pair: "X", i: 30, time: 0, dir: "LONG", level: 1, tap: "4H zone", sweep: true, fvg: true, volExp: true, chop: false, bias: "NEUTRAL", spike: false, corr, entry: null, sl: 1, tp: 1, start: 31 });
  const all = { bias: true, spike: true, corr: true };
  expect(blocks(cand(low), all).corr).toBe(true); expect(blocks(cand(0.59), all).corr).toBe(true); expect(blocks(cand(0.6), all).corr).toBe(false);
  expect(blocks(cand(low), { bias: true, spike: true, corr: false }).corr).toBe(false);
  expect(simulate([cand(low)], flat(40), all).outcomes[0]).toBe("BLOCKED correlation");
  expect(P.corrMin).toBe(0.6);
});
test("sessions: London / New York overlap by season; Asia 00:00–08:00 UTC", () => {
  expect(inOverlap(Date.UTC(2026, 6, 1, 12))).toBe(true); expect(inOverlap(Date.UTC(2026, 6, 1, 16))).toBe(false);
  expect(inOverlap(Date.UTC(2026, 0, 15, 12, 45))).toBe(false); expect(inOverlap(Date.UTC(2026, 0, 15, 16, 45))).toBe(true);
  expect(inOverlap(Date.UTC(2025, 11, 22, 13))).toBe(true); expect(inOverlap(Date.UTC(2026, 2, 16, 12))).toBe(true); expect(inOverlap(Date.UTC(2026, 2, 16, 16, 30))).toBe(true);
  expect(inAsia(Date.UTC(2026, 6, 1, 7, 45))).toBe(true); expect(inAsia(Date.UTC(2026, 6, 1, 8))).toBe(false);
});
