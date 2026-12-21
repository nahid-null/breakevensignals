import { test, expect } from "bun:test";
import { R, zonesByBar, judge, candidates, buffer, follow, type C } from "./engine";
import { zonesByBar as zones72 } from "../plan-72/engine";
const H4 = R.H4, mk = (t: number, o: number, h: number, l: number, c: number): C => ({ t, o, h, l, c });

/** 29 quiet candles, then a zone candle and 4 strong green candles (demand) */
function series(tf: number): C[] {
  const b: C[] = [];
  for (let i = 0; i < 29; i++) b.push(mk(i * tf, 2000, 2001, 1999, i % 2 ? 2000.4 : 1999.6));
  b.push(mk(29 * tf, 2000, 2004, 1998, 2001));                       // first momentum candle; the code takes the zone from candle 28 (1999 - 2001)
  let p = 2001;
  for (let i = 30; i < 35; i++) { b.push(mk(i * tf, p, p + 11, p - 0.5, p + 10)); p += 10; }
  for (let i = 35; i < 50; i++) b.push(mk(i * tf, p, p + 1, p - 1, p + (i % 2 ? 0.3 : -0.3)));
  return b;
}
test("zones: the copied indicator code gives the same zones as the Plan-72 port on the same candles", () => {
  const b = series(3600000);
  expect(JSON.stringify(zonesByBar(b, 3600000))).toBe(JSON.stringify(zones72(b)));
});
test("zones on 4H: demand zone from the indicator's zone candle, shown only from its 10th candle, gone after a body close below it", () => {
  const b = series(H4), z = zonesByBar(b);
  const first = z.findIndex((x) => x.some((q) => q.type === "Demand"));
  expect(first).toBeGreaterThanOrEqual(0);
  const zone = z[first].find((q) => q.type === "Demand")!;
  expect(b[first].t - zone.start).toBeGreaterThanOrEqual(10 * H4);
  expect([zone.bottom, zone.top]).toEqual([1999, 2001]);
  const b2 = [...b, mk(50 * H4, 2040, 2041, 1990, 1995), mk(51 * H4, 1995, 1996, 1994, 1995)];
  const z2 = zonesByBar(b2);
  expect(z2[49].some((q) => q.type === "Demand")).toBe(true);
  expect(z2[50].some((q) => q.type === "Demand")).toBe(false);
});
test("BUY example of the guide: entry 2002.5, SL 1999.5, TP 2017.5", () => {
  const p = mk(0, 2014, 2016, 2000, 2001), c = mk(H4, 2001, 2003, 1994, 2002.5);
  const j = judge("BUY", c, p, 0.1);
  expect(j.status).toBe("SIGNAL"); expect(j.body).toBe(1.5); expect(j.prevBody).toBe(13); expect(j.wick).toBe(7);
  expect([j.entry, j.sl, j.tp, j.risk]).toEqual([2002.5, 1999.5, 2017.5, 3]);
});
test("SELL example of the guide: entry 2045.5, SL 2048.5, TP 2030.5", () => {
  const p = mk(0, 2034, 2048, 2032, 2047), c = mk(H4, 2047, 2054, 2044.5, 2045.5);
  const j = judge("SELL", c, p, 0.1);
  expect(j.status).toBe("SIGNAL");
  expect([j.entry, j.sl, j.tp]).toEqual([2045.5, 2048.5, 2030.5]);
});
test("each rule of the checklist rejects on its own, in the guide's order", () => {
  const p = mk(0, 2014, 2016, 2000, 2001);
  expect(judge("BUY", mk(H4, 2001, 2009, 1994, 2008), p, 0.1).status).toBe("BODY_TOO_BIG");       // body 7 > 6.5
  expect(judge("BUY", mk(H4, 2001, 2003, 1999, 2002.5), p, 0.1).status).toBe("WICK_TOO_SHORT");   // wick 2 < 3
  expect(judge("BUY", mk(H4, 2004, 2006, 2000, 2005.5), mk(0, 2014, 2016, 2000, 2001), 0.1).status).toBe("NO_LIQUIDITY"); // low 2000 not below 2000
  expect(judge("BUY", mk(H4, 1999, 1999.6, 1994, 1999.5), p, 0.1).status).toBe("CLOSE_WRONG_SIDE"); // close = SL
});
test("spread rule: one price step may be at most 10% of the risk", () => {
  const p = mk(0, 2014, 2016, 2000, 2001);
  expect(judge("BUY", mk(H4, 2000.5, 2003, 1994, 2001), p, 0.5).status).toBe("SPREAD_TOO_LARGE");  // risk 1.5, step 0.5 = 33%
  expect(buffer(2000, 0.5)).toBe(0.5); expect(buffer(2, 0.001)).toBe(0.001); expect(buffer(20, 0.001)).toBe(0.005);
});
test("candidates: only a close inside an unbroken zone is judged, and only with closed candles", () => {
  const b = series(H4), n = b.length, last = b[n - 1].c;
  // price returns to the zone (1999 - 2001): a big red candle, then the signal candle
  b.push(mk(n * H4, last, last + 1, 2000.2, 2000.9), mk((n + 1) * H4, 2000.9, 2001, 1998, 2000.7));
  const z = zonesByBar(b), c = candidates(b, z, 0.01);
  const s = c.filter((x) => x.status === "SIGNAL");
  expect(s.length).toBe(1); expect(s[0].i).toBe(n + 1); expect(s[0].closeT).toBe((n + 2) * H4);
  expect(s[0].sl).toBeCloseTo(1999.7, 6); expect(s[0].tp).toBeCloseTo(2005.7, 6);
  // the same candles cut before the signal candle closes give no signal
  expect(candidates(b.slice(0, n + 1), zonesByBar(b.slice(0, n + 1)), 0.01).filter((x) => x.status === "SIGNAL").length).toBe(0);
});
test("follow: stop and target in the same minute counts as the stop", () => {
  expect(follow("BUY", 0, 99, 105, [mk(0, 100, 106, 98, 100)]).result).toBe("SL");
  expect(follow("BUY", 0, 99, 105, [mk(0, 100, 101, 99.5, 100), mk(60000, 100, 105, 100, 105)]).result).toBe("TP");
});
