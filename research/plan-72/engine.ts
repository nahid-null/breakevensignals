// Plan-72: Supply & Demand (Flux Charts, 1H zones) + 5M FVG strategy, exactly as the owner's PDF (SD_FVG_Strategy_EN.pdf).
// Zone logic is a line-by-line port of supply_demand_flux_1h_4h.pine with the chart on 1H and the 4H timeframe switched off (PDF page 2).
// Pure functions on closed candles only: nothing here looks at a candle before it has closed.
export type C = { t: number; o: number; h: number; l: number; c: number };
export type Zone = { top: number; bottom: number; type: "Demand" | "Supply"; start: number; brk: number | null; disabled: boolean };

export const R = {
  // Pine constants / defaults
  momMult: 0.5, momCount: 4, momSpan: 4, minDist: 5, maxZones: 30, maxZoneAtr: 1.5, minZoneBars: 10, maxBars: 500,
  // PDF values
  bodyHalf: 0.5, wickMult: 2, fvgMin: 0.3, fvgMax: 1.0, midBodyRange: 0.6, midBodyAvg: 1.5, extremeMult: 2, slAtr: 0.1, rr: 5,
  // not in the PDF: how long a setup stays alive (5m candles)
  fvgWindow: 48, retestWindow: 48,
  H1: 3600000, M5: 300000,
};

export function sma(v: number[], n: number): number[] {
  const out = new Array(v.length).fill(NaN); let s = 0;
  for (let i = 0; i < v.length; i++) { s += v[i]; if (i >= n) s -= v[i - n]; if (i >= n - 1) out[i] = s / n; }
  return out;
}
/** Pine ta.atr(n): Wilder RMA of the true range, seeded with the simple average of the first n. */
export function atr(b: C[], n: number): number[] {
  const out = new Array(b.length).fill(NaN); let s = 0, prev = NaN;
  for (let i = 0; i < b.length; i++) {
    const tr = i === 0 ? b[i].h - b[i].l : Math.max(b[i].h - b[i].l, Math.abs(b[i].h - b[i - 1].c), Math.abs(b[i].l - b[i - 1].c));
    if (i < n) { s += tr; if (i === n - 1) { prev = s / n; out[i] = prev; } }
    else { prev = (prev * (n - 1) + tr) / n; out[i] = prev; }
  }
  return out;
}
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

/** For every closed 1H candle: the unbroken zones the indicator shows (and uses for retests) at that close. */
export function zonesByBar(b: C[]): Zone[][] {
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
    out.push(all.filter((z) => !z.disabled && z.brk === null && c.t - z.start >= R.minZoneBars * R.H1 && z.start >= c.t - R.maxBars * R.H1));
  }
  return out;
}

export type Signal1H = { side: "BUY" | "SELL"; i: number; t: number; closeT: number; zone: Zone; markHigh: number; markLow: number; body: number; prevBody: number; wick: number };
/** PDF steps 2 + 3: the 1H signal candle, judged only at its close. */
export function signalCandles(b: C[], zones: Zone[][]): Signal1H[] {
  const out: Signal1H[] = [];
  for (let i = 1; i < b.length; i++) {
    const c = b[i], p = b[i - 1], bd = body(c), pb = body(p);
    if (!(bd <= R.bodyHalf * pb)) continue;
    for (const side of ["BUY", "SELL"] as const) {
      const z = zones[i].find((z) => z.type === (side === "BUY" ? "Demand" : "Supply") && c.c >= z.bottom && c.c <= z.top);
      if (!z) continue;
      const wick = side === "BUY" ? Math.min(c.o, c.c) - c.l : c.h - Math.max(c.o, c.c);
      if (!(wick > 0 && wick >= R.wickMult * bd)) continue;
      if (side === "BUY" ? !(c.l < p.l) : !(c.h > p.h)) continue;
      out.push({ side, i, t: c.t, closeT: c.t + R.H1, zone: z, markHigh: p.h, markLow: p.l, body: bd, prevBody: pb, wick });
    }
  }
  return out;
}

export type Setup = {
  status: "ENTERED" | "NO_FVG" | "ZONE_BROKEN" | "EXTREME_CANDLE" | "CLOSED_THROUGH_FVG" | "NO_RETEST" | "NO_DATA";
  rejected: { thin: number; thick: number; weak: number; outside: number };
  fvg?: { t1: number; top: number; bottom: number; atr: number; sizeAtr: number; knownT: number };
  entryT?: number; entry?: number; sl?: number; tp?: number; note?: string;
};
const floorTo = (x: number, tick: number) => Math.floor(x / tick + 1e-9) * tick;
const ceilTo = (x: number, tick: number) => Math.ceil(x / tick - 1e-9) * tick;

/** PDF steps 4-7 on closed 5M candles after the signal candle has closed. h1 = the 1H candles (to see a zone break). */
export function findEntry(s: Signal1H, m5: C[], atr14: number[], h1: C[], tick: number, win = { fvg: R.fvgWindow, retest: R.retestWindow }): Setup {
  const buy = s.side === "BUY", rej = { thin: 0, thick: 0, weak: 0, outside: 0 };
  let k = lowerBound(m5, s.closeT);
  if (k >= m5.length || m5[k].t !== s.closeT) return { status: "NO_DATA", rejected: rej };
  const zoneBroken = (untilT: number) => {
    for (let i = s.i + 1; i < h1.length && h1[i].t + R.H1 <= untilT; i++)
      if (buy ? Math.min(h1[i].o, h1[i].c) < s.zone.bottom : Math.max(h1[i].o, h1[i].c) > s.zone.top) return true;
    return false;
  };
  const avgBody = (j: number) => { let x = 0; for (let q = j - 20; q < j; q++) x += body(m5[q]); return x / 20; };
  const deadline = s.closeT + win.fvg * R.M5;
  for (; k + 2 < m5.length && m5[k + 2].t + R.M5 <= deadline; k++) {
    const c1 = m5[k], c2 = m5[k + 1], c3 = m5[k + 2];
    const bottom = buy ? c1.h : c3.h, top = buy ? c3.l : c1.l;
    if (!(top > bottom)) continue;                                   // no gap
    if (buy ? !(c2.c > c2.o) : !(c2.c < c2.o)) continue;             // direction of the middle candle
    const knownT = c3.t + R.M5;
    if (zoneBroken(knownT)) return { status: "ZONE_BROKEN", rejected: rej };
    const a = atr14[k + 2], size = (top - bottom) / a;
    if (!(bottom >= s.markLow && top <= s.markHigh)) { rej.outside++; continue; }
    if (size < R.fvgMin) { rej.thin++; continue; }
    if (size > R.fvgMax) { rej.thick++; continue; }
    const rng = c2.h - c2.l;
    if (!(rng > 0 && body(c2) / rng >= R.midBodyRange && body(c2) >= R.midBodyAvg * avgBody(k + 1))) { rej.weak++; continue; }
    const fvg = { t1: c1.t, top, bottom, atr: a, sizeAtr: size, knownT };
    // first FVG that passes every rule: wait for the retest
    for (let j = k + 3; j < m5.length && m5[j].t + R.M5 <= knownT + win.retest * R.M5; j++) {
      const c = m5[j];
      if (zoneBroken(c.t + R.M5)) return { status: "ZONE_BROKEN", rejected: rej, fvg };
      const against = buy ? c.c < c.o : c.c > c.o;
      if (against && body(c) >= R.extremeMult * avgBody(j)) return { status: "EXTREME_CANDLE", rejected: rej, fvg };
      if (buy ? c.c < bottom : c.c > top) return { status: "CLOSED_THROUGH_FVG", rejected: rej, fvg };
      if (buy ? c.l <= top : c.h >= bottom) {
        const entry = c.c;
        const sl = buy ? floorTo(bottom - R.slAtr * atr14[j], tick) : ceilTo(top + R.slAtr * atr14[j], tick);
        const risk = Math.abs(entry - sl);
        const tp = buy ? ceilTo(entry + R.rr * risk, tick) : floorTo(entry - R.rr * risk, tick);
        return { status: "ENTERED", rejected: rej, fvg, entryT: c.t + R.M5, entry, sl, tp };
      }
    }
    return { status: "NO_RETEST", rejected: rej, fvg };
  }
  return { status: zoneBroken(deadline) ? "ZONE_BROKEN" : "NO_FVG", rejected: rej };
}
export function lowerBound(a: C[], t: number): number { let lo = 0, hi = a.length; while (lo < hi) { const m = (lo + hi) >> 1; if (a[m].t < t) lo = m + 1; else hi = m; } return lo; }

export type Outcome = { result: "TP" | "SL" | "OPEN"; exitT: number | null; minutes: number | null };
/** Follow the trade on 1m candles from the entry time. Stop and target inside the same minute = stop. */
export function follow(side: "BUY" | "SELL", entryT: number, sl: number, tp: number, m1: C[]): Outcome {
  for (let i = lowerBound(m1, entryT); i < m1.length; i++) {
    const c = m1[i];
    const hitSl = side === "BUY" ? c.l <= sl : c.h >= sl, hitTp = side === "BUY" ? c.h >= tp : c.l <= tp;
    if (hitSl) return { result: "SL", exitT: c.t, minutes: (c.t - entryT) / 60000 + 1 };
    if (hitTp) return { result: "TP", exitT: c.t, minutes: (c.t - entryT) / 60000 + 1 };
  }
  return { result: "OPEN", exitT: null, minutes: null };
}
