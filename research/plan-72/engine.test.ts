import { test, expect } from "bun:test";
import { R, atr, zonesByBar, signalCandles, findEntry, follow, type C, type Signal1H } from "./engine";

const H = R.H1, M = R.M5;
const mk = (t: number, o: number, h: number, l: number, c: number): C => ({ t, o, h, l, c });
/** 1H series: 30 quiet candles around 2000, the PDF origin candle, 4 strong green candles, then a drift back. */
function h1Demand(): C[] {
  const b: C[] = [];
  for (let i = 0; i < 29; i++) b.push(mk(i * H, i % 2 ? 1999 : 2001, 2002, 1998, i % 2 ? 2001 : 1999));
  b.push(mk(29 * H, 2001, 2004, 1996, 1999));                 // the indicator's zone candle (5 candles before the 4th momentum candle): 1996-2004
  b.push(mk(30 * H, 1999, 2000, 1998.5, 1999));
  let p = 1999;
  for (let i = 31; i < 35; i++) { b.push(mk(i * H, p, p + 11, p - 0.5, p + 10)); p += 10; }
  for (let i = 35; i < 46; i++) { b.push(mk(i * H, p, p + 1, p - 3, p - 2)); p -= 2; }   // 2039 -> 2017, small bodies
  return b;
}

test("zone: 4 momentum candles make a demand zone from the indicator's zone candle, shown after 10 candles", () => {
  const b = h1Demand(), z = zonesByBar(b);
  expect(z[34].length).toBe(0);                               // created at candle 34 but younger than 10 candles
  const d = z[40].filter((x) => x.type === "Demand");
  expect(d.length).toBe(1);
  expect(d[0].start).toBe(29 * H);
  expect(d[0].top).toBeLessThanOrEqual(2004); expect(d[0].bottom).toBeGreaterThanOrEqual(1996);
});

test("zone: a body closing through the far side breaks it; a wick does not", () => {
  const b = h1Demand(); const n = b.length;
  b.push(mk(n * H, 2017, 2018, 1990, 2001));                  // wick below the zone, closes inside
  expect(zonesByBar(b)[n].some((x) => x.type === "Demand")).toBe(true);
  b.push(mk((n + 1) * H, 2001, 2002, 1985, 1990));            // body closes below 1996
  expect(zonesByBar(b)[n + 1].some((x) => x.type === "Demand")).toBe(false);
});

test("signal candle: PDF example (previous body 13, signal body 1.5, wick below the previous low)", () => {
  const b = h1Demand(); const n = b.length;
  b.push(mk(n * H, 2014, 2016, 2000, 2001));                  // previous candle: body 13
  b.push(mk((n + 1) * H, 2001, 2003, 1994, 2002.5));          // signal: body 1.5, lower wick 7, low 1994 < 2000
  const s = signalCandles(b, zonesByBar(b));
  expect(s.length).toBe(1);
  expect(s[0]).toMatchObject({ side: "BUY", markHigh: 2016, markLow: 2000, closeT: (n + 2) * H });
  // body more than half of the previous one: no signal
  b[n + 1] = mk((n + 1) * H, 2001, 2009, 1994, 2008);
  expect(signalCandles(b, zonesByBar(b)).length).toBe(0);
  // wick does not take the previous low: no signal
  b[n + 1] = mk((n + 1) * H, 2001.5, 2003, 2000.5, 2002.5);
  expect(signalCandles(b, zonesByBar(b)).length).toBe(0);
});

const sig = (closeT: number): Signal1H => ({ side: "BUY", i: 0, t: closeT - H, closeT, zone: { top: 2004, bottom: 1996, type: "Demand", start: 0, brk: null, disabled: false }, markHigh: 2016, markLow: 2000, body: 1.5, prevBody: 13, wick: 7 });
/** 5M series with ATR about 4: flat candles of range 4, then candle 1 / 2 / 3 of the PDF (gap 2003-2005). */
function m5Base(gapTop = 2005): { m5: C[]; t0: number } {
  const m5: C[] = []; const t0 = 40 * M;
  for (let i = 0; i < 40; i++) m5.push(mk(i * M, i % 2 ? 2000 : 2001, 2002.5, 1998.5, i % 2 ? 2001 : 2000));
  m5.push(mk(t0, 2001, 2003, 2000.5, 2002.5));                // candle 1: high 2003
  m5.push(mk(t0 + M, 2002.5, gapTop + 3.2, 2002.3, gapTop + 3)); // candle 2: strong green
  m5.push(mk(t0 + 2 * M, gapTop + 3, gapTop + 4, gapTop, gapTop + 3.5)); // candle 3: low = gap top
  return { m5, t0 };
}

test("entry: perfect FVG, retest candle closes inside it, SL 0.1 ATR below the gap, TP = 5 x risk", () => {
  const { m5, t0 } = m5Base();
  m5.push(mk(t0 + 3 * M, 2008.5, 2009, 2006, 2007));          // no touch yet
  m5.push(mk(t0 + 4 * M, 2006.5, 2006.7, 2003.5, 2004.5));      // retest: touches 2005, closes 2004.5
  const a = atr(m5, 14), r = findEntry(sig(t0), m5, a, [], 0.1);
  expect(r.status).toBe("ENTERED");
  expect(r.fvg).toMatchObject({ bottom: 2003, top: 2005 });
  expect(r.entry).toBe(2004.5); expect(r.entryT).toBe(t0 + 5 * M);
  expect(r.sl!).toBeLessThan(2003); expect(r.sl!).toBeGreaterThan(2002);
  expect(r.tp!).toBeCloseTo(2004.5 + 5 * (2004.5 - r.sl!), 6);
});

test("entry: too thin and too thick gaps are cancelled; an extreme candle or a close through the gap cancels", () => {
  let x = m5Base(2003.4); expect(findEntry(sig(x.t0), x.m5, atr(x.m5, 14), [], 0.1)).toMatchObject({ status: "NO_FVG", rejected: { thin: 1 } });
  x = m5Base(2010);       expect(findEntry(sig(x.t0), x.m5, atr(x.m5, 14), [], 0.1)).toMatchObject({ status: "NO_FVG", rejected: { thick: 1 } });
  x = m5Base(); x.m5.push(mk(x.t0 + 3 * M, 2008.5, 2008.6, 2005.5, 2005.6));   // red body 2.9 >= 2 x average: extreme
  expect(findEntry(sig(x.t0), x.m5, atr(x.m5, 14), [], 0.1).status).toBe("EXTREME_CANDLE");
  x = m5Base(); x.m5.push(mk(x.t0 + 3 * M, 2008.5, 2008.6, 2007.4, 2007.5)); x.m5.push(mk(x.t0 + 4 * M, 2007.5, 2007.6, 2006.4, 2006.5));
  x.m5.push(mk(x.t0 + 5 * M, 2006.5, 2006.6, 2005.4, 2005.5)); x.m5.push(mk(x.t0 + 6 * M, 2005.5, 2005.6, 2004.4, 2004.5));
  x.m5.push(mk(x.t0 + 7 * M, 2004.5, 2004.6, 2003.4, 2003.5)); // these touch; the first one enters
  expect(findEntry(sig(x.t0), x.m5, atr(x.m5, 14), [], 0.1).status).toBe("ENTERED");
  x = m5Base(); x.m5.push(mk(x.t0 + 3 * M, 2008.5, 2008.6, 2002.4, 2002.8));   // closes below the gap (also extreme)
  expect(["EXTREME_CANDLE", "CLOSED_THROUGH_FVG"]).toContain(findEntry(sig(x.t0), x.m5, atr(x.m5, 14), [], 0.1).status);
});

test("entry: nothing before the signal candle has closed is used, and a gap outside the marked area is ignored", () => {
  const { m5, t0 } = m5Base();
  expect(findEntry(sig(t0 + M), m5, atr(m5, 14), [], 0.1).status).toBe("NO_FVG");      // candle 1 opened before the close
  const s = sig(t0); s.markLow = 2004;
  expect(findEntry(s, m5, atr(m5, 14), [], 0.1)).toMatchObject({ status: "NO_FVG", rejected: { outside: 1 } });
});

test("follow: stop and target in the same minute counts as the stop", () => {
  const m1 = [mk(0, 100, 101, 99.6, 100.5), mk(60000, 100.5, 106, 98, 105)];
  expect(follow("BUY", 0, 99, 105, m1).result).toBe("SL");
  expect(follow("BUY", 0, 97, 105, m1)).toMatchObject({ result: "TP", exitT: 60000 });
  expect(follow("SELL", 0, 107, 90, m1).result).toBe("OPEN");
});
