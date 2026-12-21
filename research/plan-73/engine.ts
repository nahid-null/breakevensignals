// Plan-73: 4H Supply & Demand strategy, exactly as the owner's PDF (SD_4H_Strategy_EN.pdf): one timeframe only (4H),
// no lower timeframe, no FVG, no retest. Zone logic is the same line-by-line port of supply_demand_flux_1h_4h.pine used in
// Plan-72 (copied unchanged, only the candle length is a parameter), run on 4H candles = the indicator with 4H ON and 1H OFF.
// Pure functions on closed candles only: nothing here looks at a candle before it has closed.
import { atr, sma, follow, lowerBound, type C, type Zone } from "../plan-72/engine";
export { atr, sma, follow, lowerBound, type C, type Zone };

export const R = {
  // Pine constants / defaults
  momMult: 0.5, momCount: 4, momSpan: 4, minDist: 5, maxZones: 30, maxZoneAtr: 1.5, minZoneBars: 10, maxBars: 500,
  // PDF values
  bodyHalf: 0.5, wickMult: 2, rr: 5, spreadShare: 0.1,
  // PDF example: previous low 2000 -> SL 1999.5, previous high 2048 -> SL 2048.5 = 0.025% of the price beyond the mark
  slBuffer: 0.00025,
  H4: 14400000,
};
const body = (c: C) => Math.abs(c.c - c.o);

function clamp(z: Zone, a: number) {
  const size = z.top - z.bottom;
  if (size > a * R.maxZoneAtr) { const d = size - a * R.maxZoneAtr; z.top -= d / 2; z.bottom += d / 2; }
}
function touch(a: Zone, b: Zone, now: number, at: number): boolean {
  const xa1 = a.start, xa2 = a.brk ?? now + 1, ya1 = a.top + at / 100, ya2 = a.bottom - at / 100;
  const xb1 = b.start, xb2 = b.brk ?? now + 1, yb1 = b.top + at / 100, yb2 = b.bottom - at / 100;
  const inter = Math.max(0, Math.min(xa2, xb2) - Math.max(xa1, xb1)) * Math.max(0, Math.min(ya1, yb1) - Math.max(ya2, yb2));
  const area = (z: Zone, x2: number) => Math.abs(x2 - z.start) * Math.abs(z.bottom - z.top);
  const union = area(a, xa2) + area(b, xb2) - inter;
  return (inter / union) * 100 > 0;
}
/** combineSDsFunc, literal port (Pine v5: loop bounds are fixed when each loop starts). */
function combine(all: Zone[], now: number, at: number) {
  if (!all.length) return;
  let last = 999;
  while (last > 0) {
    last = 0;
    const n1 = all.length;
    for (let i = 0; i < n1; i++) {
      const a = all[i]; const n2 = all.length;
      for (let j = 0; j < n2; j++) {
        const b = all[j];
        if (i === j) continue;
        if (a.disabled || b.disabled) continue;
        if (a.type !== b.type) continue;
        if (touch(a, b, now, at)) {
          a.disabled = true; b.disabled = true;
          const brk = Math.max(a.brk ?? 0, b.brk ?? 0);
          const z: Zone = { top: Math.max(a.top, b.top), bottom: Math.min(a.bottom, b.bottom), type: a.type, start: Math.min(a.start, b.start), brk: brk === 0 ? null : brk, disabled: false };
          clamp(z, at); all.unshift(z); last++;
        }
      }
    }
  }
}

/** For every closed candle of the zone timeframe: the unbroken zones the indicator shows (and uses for retests) at that close. */
export function zonesByBar(b: C[], tf: number = R.H4): Zone[][] {
  const a20 = atr(b, 20), avgBody = sma(b.map(body), 20);
  const demand: Zone[] = [], supply: Zone[] = []; let lastD = 0, lastS = 0;
  const out: Zone[][] = [];
  for (let i = 0; i < b.length; i++) {
    if (i >= R.momSpan + 1 && !Number.isNaN(avgBody[i])) {
      let bull = 0, bear = 0;
      for (let k = 0; k < R.momSpan; k++) {
        const c = b[i - k];
        if (body(c) >= avgBody[i] * R.momMult) { if (c.c > c.o) bull++; else bear++; }
      }
      const src = b[i - R.momSpan - 1];
      if (bull >= R.momCount && i - lastD > R.minDist) {
        lastD = i; const z: Zone = { top: src.h, bottom: src.l, type: "Demand", start: src.t, brk: null, disabled: false };
        clamp(z, a20[i]); demand.unshift(z); if (demand.length > R.maxZones) demand.pop();
      }
      if (bear >= R.momCount && i - lastS > R.minDist) {
        lastS = i; const z: Zone = { top: src.h, bottom: src.l, type: "Supply", start: src.t, brk: null, disabled: false };
        clamp(z, a20[i]); supply.unshift(z); if (supply.length > R.maxZones) supply.pop();
      }
    }
    const c = b[i];
    for (const z of demand) if (z.brk === null && Math.min(c.o, c.c) < z.bottom) z.brk = c.t;   // "Close" invalidation
    for (const z of supply) if (z.brk === null && Math.max(c.o, c.c) > z.top) z.brk = c.t;
    // handleSDZonesFinal: rebuild the shown list from copies, then combine touching zones of the same kind
    const all: Zone[] = [];
    for (const z of demand) all.unshift({ ...z });
    for (const z of supply) all.unshift({ ...z });
    combine(all, c.t, a20[i]);
    out.push(all.filter((z) => !z.disabled && z.brk === null && c.t - z.start >= R.minZoneBars * tf && z.start >= c.t - R.maxBars * tf));
  }
  return out;
}

export type Status = "SIGNAL" | "BODY_TOO_BIG" | "WICK_TOO_SHORT" | "NO_LIQUIDITY" | "CLOSE_WRONG_SIDE" | "SPREAD_TOO_LARGE";
export type Judged = { side: "BUY" | "SELL"; status: Status; body: number; prevBody: number; wick: number; markHigh: number; markLow: number; entry: number; sl: number; tp: number; risk: number };
const roundTo = (x: number, tick: number) => Math.round(x / tick) * tick;
/** Stop buffer beyond the previous candle's wick: slBuffer of the price, to the nearest price step, never less than one step. bufferTicks > 0 forces a fixed number of steps. */
export function buffer(mark: number, tick: number, bufferTicks = 0): number {
  return bufferTicks > 0 ? bufferTicks * tick : Math.max(tick, roundTo(mark * R.slBuffer, tick));
}
/** PDF pages 3-6: one closed 4H candle c (previous candle p) that closed inside an unbroken zone of the matching kind. Checks in the order of the guide. */
export function judge(side: "BUY" | "SELL", c: C, p: C, tick: number, bufferTicks = 0): Judged {
  const buy = side === "BUY", bd = body(c), pb = body(p);
  const wick = buy ? Math.min(c.o, c.c) - c.l : c.h - Math.max(c.o, c.c);
  const entry = c.c;
  const sl = buy ? roundTo(p.l - buffer(p.l, tick, bufferTicks), tick) : roundTo(p.h + buffer(p.h, tick, bufferTicks), tick);
  const risk = Math.abs(entry - sl);
  const tp = buy ? roundTo(entry + R.rr * risk, tick) : roundTo(entry - R.rr * risk, tick);
  let status: Status = "SIGNAL";
  if (!(bd <= R.bodyHalf * pb)) status = "BODY_TOO_BIG";
  else if (!(wick > 0 && wick >= R.wickMult * bd)) status = "WICK_TOO_SHORT";
  else if (buy ? !(c.l < p.l) : !(c.h > p.h)) status = "NO_LIQUIDITY";
  else if (buy ? !(entry > sl) : !(entry < sl)) status = "CLOSE_WRONG_SIDE";
  else if (tick > R.spreadShare * risk * (1 + 1e-9)) status = "SPREAD_TOO_LARGE";   // spread taken as one price step
  return { side, status, body: bd, prevBody: pb, wick, markHigh: p.h, markLow: p.l, entry, sl, tp, risk };
}
export type Candidate = Judged & { i: number; t: number; closeT: number; zone: Zone };
/** Every closed 4H candle that closed inside an unbroken zone shown at that close, judged at its close. */
export function candidates(b: C[], zones: Zone[][], tick: number, bufferTicks = 0): Candidate[] {
  const out: Candidate[] = [];
  for (let i = 1; i < b.length; i++) for (const side of ["BUY", "SELL"] as const) {
    const c = b[i], z = zones[i].find((z) => z.type === (side === "BUY" ? "Demand" : "Supply") && c.c >= z.bottom && c.c <= z.top);
    if (z) out.push({ ...judge(side, c, b[i - 1], tick, bufferTicks), i, t: c.t, closeT: c.t + R.H4, zone: z });
  }
  return out;
}
