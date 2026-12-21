// Plan-69: CISD Strategy, 15M entry, 4H filter (owner's PDF "BOS_Retest_Strategy_1.pdf"), read literally. Offline research only.
// Every number is in R. Points the PDF leaves open are listed in the report as assumptions. BUY is computed as the exact mirror of SELL.
export type C = { t: number; o: number; h: number; l: number; c: number; v: number };
export type Side = "SELL" | "BUY";
export const M1 = 60_000, M15 = 900_000, H4 = 14_400_000, D1 = 86_400_000;
export const R = {
  swingSide: 2, // swing: 2 candles on each side
  eqAtr: 0.25, eqLookback: 96, // equal highs / lows within 0.25 x ATR(14); searched in the last 96 candles (open in the PDF)
  sweepClose: 3, // tag: a candle closes back inside within 3 candles
  strongBody: 0.6, volMult: 1.5, volLen: 20,
  tapCandles: 32, // HTF tap valid for 32 candles of 15M
  slAtr: 0.1, rr: 3, minRR: 2, partialAt: 1.5,
  retest: 20, sessFrom: 7, sessTo: 20,
  maker: 0.0002, taker: 0.0005, slip: 0.0002, risk: 0.01,
};
const green = (x: C) => x.c > x.o, red = (x: C) => x.c < x.o;
export const strong = (x: C) => x.h > x.l && Math.abs(x.c - x.o) / (x.h - x.l) >= R.strongBody;
export const flip = (c: C[]): C[] => c.map((x) => ({ t: x.t, o: -x.o, h: -x.l, l: -x.h, c: -x.c, v: x.v }));
export const inSession = (t: number) => { const h = new Date(t).getUTCHours(); return h >= R.sessFrom && h < R.sessTo; };
const isSwing = (c: C[], i: number, hi: boolean) => {
  for (let d = 1; d <= R.swingSide; d++) for (const j of [i - d, i + d]) {
    if (j < 0 || j >= c.length) return false;
    if (hi ? c[j].h >= c[i].h : c[j].l <= c[i].l) return false;
  }
  return true;
};
export function atr14(c: C[]): number[] {
  const out = new Array<number>(c.length).fill(NaN); let a = 0;
  for (let i = 1; i < c.length; i++) {
    const tr = Math.max(c[i].h - c[i].l, Math.abs(c[i].h - c[i - 1].c), Math.abs(c[i].l - c[i - 1].c));
    if (i <= 14) { a += tr / 14; if (i === 14) out[i] = a; } else { a = (a * 13 + tr) / 14; out[i] = a; }
  }
  return out;
}

export type Zone = { kind: "FVG" | "order block" | "swing level"; lo: number; hi: number; knownAt: number; brokenAt: number };
/** 4H supply-side zones (for SELL): bearish FVG, order block / supply (last up candle before a strong 4H candle that closes below the latest 4H swing low), and the 4H swing high (body edge to wick).
 *  Each is known only after the 4H close that completes it, and is broken by a 4H close above it. Demand zones = the same on mirrored candles. */
export function supplyZones(h: C[]): Zone[] {
  const z: Zone[] = []; let low: { v: number; used: boolean } | null = null;
  for (let i = 2; i < h.length; i++) {
    const known = h[i].t + H4;
    if (h[i].h < h[i - 2].l) z.push({ kind: "FVG", lo: h[i].h, hi: h[i - 2].l, knownAt: known, brokenAt: Infinity });
    if (i >= 4 && isSwing(h, i - 2, true)) z.push({ kind: "swing level", lo: Math.max(h[i - 2].o, h[i - 2].c), hi: h[i - 2].h, knownAt: known, brokenAt: Infinity });
    if (i >= 4 && isSwing(h, i - 2, false)) low = { v: h[i - 2].l, used: false };
    if (low && !low.used && h[i].c < low.v) {
      low.used = true;
      if (red(h[i]) && strong(h[i])) for (let k = i - 1; k >= 0; k--) if (green(h[k])) { z.push({ kind: "order block", lo: h[k].l, hi: h[k].h, knownAt: known, brokenAt: Infinity }); break; }
    }
  }
  for (const q of z) for (const x of h) if (x.t + H4 > q.knownAt && x.c > q.hi) { q.brokenAt = x.t + H4; break; }
  return z;
}

/** One CISD candle, in SELL orientation. sweep = null: the leg did not take equal highs. */
export type Ev = {
  i: number; s: number; sweep: { k: number; level: number; closeBack: boolean } | null; tap: Zone | null;
  zoneLo: number; zoneHi: number; entry: number; extreme: number; atr: number; vol: boolean;
  fvg: { lo: number; hi: number; at: number } | null; liq: number | null;
};
/** Walks closed 15m candles in order (no look-ahead). Returns every CISD candle: a strong down candle that is the first close below the origin open of
 *  (a) the delivery leg that swept equal highs, or (b) the latest up leg when that leg swept nothing. `weak` = first closes below a swept leg's origin that were not strong candles. */
export function detectSell(c: C[], atr: number[], zones: Zone[]): { ev: Ev[]; weak: number } {
  const ev: Ev[] = [], sh: number[] = [], sl: number[] = []; let weak = 0;
  let A: { s: number; k: number; L: number } | null = null, runS = -1, runBroken = true;
  const mk = (i: number, s: number, sw: { k: number; L: number } | null): Ev => {
    const x = c[i]; let e = s; while (e + 1 < i && green(c[e + 1])) e++;
    let extreme = -Infinity; for (let q = s; q <= i; q++) extreme = Math.max(extreme, c[q].h);
    const zoneLo = c[s].l, zoneHi = c[s].o, entry = x.c < zoneLo ? zoneLo : zoneHi, sigT = x.t + M15;
    let closeBack = false; if (sw) for (let q = sw.k; q <= Math.min(i, sw.k + R.sweepClose); q++) if (c[q].c < sw.L) closeBack = true;
    let va = 0; for (let q = i - R.volLen; q < i; q++) va += (c[q]?.v ?? NaN) / R.volLen;
    let fvg: Ev["fvg"] = null;
    for (let m = i; m > e && m >= 1 && !fvg; m--) if (m + 1 < c.length && c[m - 1].l > c[m + 1].h) fvg = { lo: c[m + 1].h, hi: c[m - 1].l, at: m + 1 };
    let liq: number | null = null;
    for (let b = sl.length - 1; b >= 0 && sl[b] >= i - R.eqLookback; b--) {
      const v = c[sl[b]].l; if (!(v < entry) || (liq !== null && v <= liq)) continue;
      let ok = true; for (let q = sl[b] + 1; q <= i && ok; q++) if (c[q].l <= v) ok = false;
      if (ok) liq = v;
    }
    let tap: Zone | null = null;
    for (let m = Math.max(0, i - R.tapCandles + 1); m <= i && !tap; m++) for (const q of zones) if (q.knownAt <= c[m].t && q.brokenAt > sigT && c[m].h >= q.lo && c[m].l <= q.hi) { tap = q; break; }
    return { i, s, sweep: sw ? { k: sw.k, level: sw.L, closeBack } : null, tap, zoneLo, zoneHi, entry, extreme, atr: atr[i], vol: x.v >= R.volMult * va, fvg, liq };
  };
  for (let i = 4; i < c.length; i++) {
    const x = c[i]; let done = false;
    const tryA = () => {
      if (!A || done || i <= A.s || !(x.c < c[A.s].o)) return;
      const a = A; A = null;
      if (red(x) && strong(x)) { ev.push(mk(i, a.s, a)); done = true; } else weak++;
    };
    tryA();
    if (Number.isFinite(atr[i - 1])) { // candle i trades beyond equal highs that rested untouched until now; swings used were confirmed before candle i opened
      let L = -Infinity; const from = i - R.eqLookback;
      for (let b = sh.length - 1; b >= 1 && sh[b] >= from; b--) for (let a = b - 1; a >= 0 && sh[a] >= from; a--) {
        const lv = Math.max(c[sh[a]].h, c[sh[b]].h);
        if (Math.abs(c[sh[a]].h - c[sh[b]].h) > R.eqAtr * atr[i - 1] || !(x.h > lv) || lv <= L) continue;
        let ok = true; for (let q = sh[a] + 1; q < i && ok; q++) if (c[q].h > lv) ok = false;
        if (ok) L = lv;
      }
      if (L > -Infinity) {
        const e = green(x) ? i : green(c[i - 1]) ? i - 1 : -1; // delivery leg = the run of up candles that made the sweep
        if (e >= 0) { let s = e; while (s > 0 && green(c[s - 1])) s--; if (!A || A.s !== s) A = { s, k: i, L }; }
      }
    }
    tryA();
    if (green(x)) { if (!green(c[i - 1])) { runS = i; runBroken = false; } }
    else if (runS >= 0 && !runBroken && x.c < c[runS].o) { runBroken = true; if (!done && red(x) && strong(x)) ev.push(mk(i, runS, null)); }
    if (isSwing(c, i - 2, true)) sh.push(i - 2);
    if (isSwing(c, i - 2, false)) sl.push(i - 2);
  }
  return { ev, weak };
}

export type Sig = {
  side: Side; sigT: number; originT: number; sweepT: number; sweepLevel: number; closeBack: boolean; sweep: boolean; tap: string;
  zoneLo: number; zoneHi: number; entry: number; extreme: number; atr: number; vol: boolean; fvg: boolean; fvgEntry: number; fvgT: number; liq: number;
};
/** Both sides in real prices, in time order. */
export function detect(c: C[], h4: C[]): { sigs: Sig[]; weak: number } {
  const out: Sig[] = []; let weak = 0;
  for (const side of ["SELL", "BUY"] as Side[]) {
    const sell = side === "SELL", cc = sell ? c : flip(c), k = sell ? 1 : -1, r = detectSell(cc, atr14(cc), supplyZones(sell ? h4 : flip(h4)));
    weak += r.weak;
    for (const e of r.ev) {
      const z = e.tap, zl = z ? (sell ? z.lo : -z.hi) : 0, zh = z ? (sell ? z.hi : -z.lo) : 0;
      out.push({ side, sigT: c[e.i].t + M15, originT: c[e.s].t, sweepT: e.sweep ? c[e.sweep.k].t : 0, sweepLevel: e.sweep ? k * e.sweep.level : NaN, closeBack: !!e.sweep?.closeBack, sweep: !!e.sweep,
        tap: z ? `4H ${sell ? "supply" : "demand"} ${z.kind} ${+zl.toPrecision(6)}-${+zh.toPrecision(6)}` : "",
        zoneLo: sell ? e.zoneLo : -e.zoneHi, zoneHi: sell ? e.zoneHi : -e.zoneLo, entry: k * e.entry, extreme: k * e.extreme, atr: e.atr, vol: e.vol,
        fvg: !!e.fvg, fvgEntry: e.fvg ? k * e.fvg.lo : NaN, fvgT: e.fvg ? c[e.fvg.at].t + M15 : 0, liq: e.liq === null ? NaN : k * e.liq });
    }
  }
  return { sigs: out.sort((a, b) => a.sigT - b.sigT), weak };
}

export type Order = { side: Side; startT: number; entry: number; sl: number; tp: number; tp1?: number; far: number; extreme: number };
export type Status = "TP HIT" | "SL HIT" | "PARTIAL TP + SL" | "NOT FILLED" | "OPEN" | "PENDING";
export type Outcome = { status: Status; reason: string; fillT: number; endT: number; exit: number; r: number; rNet: number };
/** Follows one limit order on 1m candles. Entry only 07:00-20:00 UTC; SL before TP inside one minute; no TP in the entry minute.
 *  Costs: maker on entry and targets, taker + slippage on the stop. With tp1, half the position leaves at tp1 and the stop stays where it is. */
export function follow(o: Order, m: C[]): Outcome {
  const sell = o.side === "SELL", risk = Math.abs(o.sl - o.entry), deadline = o.startT + R.retest * M15, pnl = (p: number) => (sell ? o.entry - p : p - o.entry) / risk;
  const up = (k: C, p: number) => (sell ? k.h >= p : k.l <= p), down = (k: C, p: number) => (sell ? k.l <= p : k.h >= p);
  let fillT = 0, half = false;
  const end = (status: Status, reason: string, endT: number, exit: number): Outcome => {
    let r = 0, fee = 0;
    if (status !== "NOT FILLED" && status !== "OPEN" && status !== "PENDING") {
      const stop = status !== "TP HIT", f = half ? 0.5 : 1;
      r = f * pnl(exit) + (half ? 0.5 * pnl(o.tp1!) : 0);
      fee = o.entry * R.maker + (half ? 0.5 * o.tp1! * R.maker : 0) + f * exit * (stop ? R.taker + R.slip : R.maker);
    }
    return { status, reason, fillT, endT, exit, r, rNet: r - fee / risk };
  };
  for (let i = Math.max(0, Math.round((o.startT - m[0].t) / M1)); i < m.length; i++) {
    const k = m[i];
    if (!fillT) {
      if (k.t >= deadline) return end("NOT FILLED", "no retest within 20 candles", deadline, 0);
      if (up(k, o.entry)) {
        if (!inSession(k.t)) return end("NOT FILLED", "retest came outside 07:00-20:00 UTC", k.t + M1, 0);
        fillT = k.t;
        if (up(k, o.sl)) return end("SL HIT", "stop loss hit in the entry minute", k.t + M1, o.sl);
        continue;
      }
      if (down(k, o.tp)) return end("NOT FILLED", "target reached before entry", k.t + M1, 0);
      if (sell ? k.h > o.extreme : k.l < o.extreme) return end("NOT FILLED", "sweep extreme broken before entry", k.t + M1, 0);
      if ((k.t + M1) % M15 === 0 && (sell ? k.c > o.far : k.c < o.far)) return end("NOT FILLED", "15M close beyond the far side of the zone", k.t + M1, 0);
    } else {
      if (up(k, o.sl)) return end(half ? "PARTIAL TP + SL" : "SL HIT", half ? "half closed at 1.5R then the rest stopped at the stop loss" : "stop loss beyond the sweep extreme hit", k.t + M1, o.sl);
      if (o.tp1 !== undefined && !half && down(k, o.tp1)) half = true;
      if (down(k, o.tp)) return end("TP HIT", "take profit hit", k.t + M1, o.tp);
    }
  }
  return end(fillT ? "OPEN" : "PENDING", "data ends", m.length ? m[m.length - 1].t + M1 : 0, 0);
}
