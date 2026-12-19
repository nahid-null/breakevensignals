import { expect, test } from "bun:test";
import { check, runCoin, type Candle } from "../plan-60/engine";
import { costR, verdict, wilson } from "./variants";

const H = 3_600_000, M = 60_000;
const k = (o: number, c: number, h = Math.max(o, c), l = Math.min(o, c)): Candle => ({ t: 0, o, h, l, c });
const stamp = (cs: Candle[], step: number, t0 = 0) => cs.map((c, i) => ({ ...c, t: t0 + i * step }));
function down(bullBody: number) { // bearish body 2, bullish at 3, 7, 11, 14, then a bullish trigger
  const cs: Candle[] = []; let p = 200;
  for (let i = 0; i < 16; i++) { const c = [3, 7, 11, 14].includes(i) ? p + bullBody : p - 2; cs.push(k(p, c)); p = c; }
  cs.push(k(p, p + 6)); return stamp(cs, H);
}
test("variant C: a counter-trend body must be below 1.5 x the average trend body (baseline: below 1.0 x)", () => {
  expect(check(down(2.5), 16, "LONG").ok).toBe(false);
  expect(check(down(2.5), 16, "LONG", 1.5).ok).toBe(true);
  expect(check(down(3), 16, "LONG", 1.5)).toMatchObject({ ok: false, reason: "counter-trend candle with a big body" });
});
test("minimum SL filter: a trade with SL distance below the minimum is skipped and logged, at or above it is taken", () => {
  const h1 = down(1), zone = h1[16].c, flat = (n: number, p: number) => Array.from({ length: n }, () => k(p, p, p + 0.05, p - 0.05));
  const m1 = stamp([...flat(1, zone), k(zone, zone + 1, zone + 1.1, zone - 0.1), ...flat(50, zone + 1)], M, 17 * H - M); // risk 1.1 on ~189 = 0.58%
  const pct = (100 * (zone + 1 - (zone - 0.1))) / (zone + 1);
  expect(runCoin(h1, m1, [[0, 100 * H]], { minRiskPct: pct + 0.01 }).setups[0]).toMatchObject({ status: "SKIPPED: SL distance below the minimum", entry: zone + 1, sl: zone - 0.1 });
  expect(runCoin(h1, m1, [[0, 100 * H]], { minRiskPct: pct }).setups[0].status).toBe("TRADE");
  expect(runCoin(h1, m1, [[0, 100 * H]]).setups[0].status).toBe("TRADE");
});
test("costs in R use the trade's own risk: fees 0.05% per side, stressed adds 0.03% slippage per side", () => {
  expect(costR(0.0005, 100, 99.5)).toBeCloseTo(0.2, 12); // 0.10% of 100 = 0.10 on a 0.50 risk
  expect(costR(0.0008, 100, 99.5)).toBeCloseTo(0.32, 12);
});
test("Wilson 95% interval and the verdict line", () => {
  const [lo, hi] = wilson(1, 8)!;
  expect(lo).toBeCloseTo(2.24, 1); expect(hi).toBeCloseTo(47.09, 1);
  expect(wilson(0, 0)).toBeNull();
  expect(verdict(29, 50, 40, 60)).toBe("sample too small to judge");
  expect(verdict(30, 5, 1, 9)).toBe("edge still positive after fees and after stressed costs");
  expect(verdict(30, 5, -1, 9)).toBe("edge positive after fees only; negative after stressed costs");
  expect(verdict(30, -5, -9, 9)).toBe("edge positive before costs only; not positive after costs");
  expect(verdict(30, -5, -9, -1)).toBe("no edge: negative before and after costs");
});
