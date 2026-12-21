// Plan-68: 15M BOS + Origin Break + Retest (1H filter) — owner's PDF, read literally. Offline research only.
// Every number the PDF leaves open is in RULES and listed in the report as an assumption.
export type C = { t: number; o: number; h: number; l: number; c: number };
export type Side = "SELL" | "BUY";
export const M1 = 60_000, M15 = 900_000, H1 = 3_600_000;
export const RULES = {
  swingSide: 2, // PDF [A]: 2 candles on each side
  momentumBody: 0.6, // PDF [A]: body >= 60% of range
  rr: 3, // PDF: 1:3
  retestCandles: 20, // PDF [A]: no retest within 20 candles of 15M
  spreadTicks: 1, // PDF "add the spread": one price tick (open in the PDF)
  makerFee: 0.0002, takerFee: 0.0005, // Binance USDT-M standard fees, used only for the after-fees column
};
const bull = (c: C) => c.c > c.o, bear = (c: C) => c.c < c.o;
export const momentum = (c: C) => c.h > c.l && Math.abs(c.c - c.o) / (c.h - c.l) >= RULES.momentumBody;
const isSwing = (cs: C[], i: number, hi: boolean) => {
  for (let d = 1; d <= RULES.swingSide; d++) for (const j of [i - d, i + d]) {
    if (j < 0 || j >= cs.length) return false;
    if (hi ? cs[j].h >= cs[i].h : cs[j].l <= cs[i].l) return false;
  }
  return true;
};

export type Zone = { kind: "FVG" | "OB"; dir: Side; lo: number; hi: number; knownAt: number; brokenAt: number };
/** 1H bearish (SELL) and bullish (BUY) FVGs and order blocks, each with the time it became known and the time a 1H close broke it. */
export function zones1h(h: C[]): Zone[] {
  const z: Zone[] = [];
  let sh: { v: number; used: boolean } | null = null, sl: { v: number; used: boolean } | null = null;
  for (let i = 2; i < h.length; i++) {
    const known = h[i].t + H1;
    if (h[i].h < h[i - 2].l) z.push({ kind: "FVG", dir: "SELL", lo: h[i].h, hi: h[i - 2].l, knownAt: known, brokenAt: Infinity });
    if (h[i].l > h[i - 2].h) z.push({ kind: "FVG", dir: "BUY", lo: h[i - 2].h, hi: h[i].l, knownAt: known, brokenAt: Infinity });
    if (i >= 4) {
      if (isSwing(h, i - 2, true)) sh = { v: h[i - 2].h, used: false };
      if (isSwing(h, i - 2, false)) sl = { v: h[i - 2].l, used: false };
    }
    const ob = (dir: Side) => {
      for (let k = i - 1; k >= 0; k--) if (dir === "SELL" ? bull(h[k]) : bear(h[k])) { z.push({ kind: "OB", dir, lo: h[k].l, hi: h[k].h, knownAt: known, brokenAt: Infinity }); return; }
    };
    if (sl && !sl.used && h[i].c < sl.v) { sl.used = true; if (bear(h[i]) && momentum(h[i])) ob("SELL"); }
    if (sh && !sh.used && h[i].c > sh.v) { sh.used = true; if (bull(h[i]) && momentum(h[i])) ob("BUY"); }
  }
  for (const q of z) for (const c of h) if (c.t + H1 > q.knownAt && (q.dir === "SELL" ? c.c > q.hi : c.c < q.lo)) { q.brokenAt = c.t + H1; break; }
  return z;
}

export type Signal = {
  side: Side; bosT: number; originT: number; breakT: number; sigT: number; zoneLo: number; zoneHi: number;
  entry: number; sl: number; tp: number; filter: string;
};
export type Rejects = { breakNotMomentum: number; filter1h: number; slWrongSide: number };
const up = (x: number, tick: number) => Math.ceil(x / tick - 1e-9) * tick, dn = (x: number, tick: number) => Math.floor(x / tick + 1e-9) * tick;
const fix = (x: number, tick: number) => +x.toFixed(Math.max(0, Math.ceil(-Math.log10(tick))) + 1);

/** Walks closed 15m candles in order, exactly as a live bot would see them. */
export function detect(c: C[], zones: Zone[], tick: number): { signals: Signal[]; rejects: Rejects; bos: number } {
  const signals: Signal[] = [], rejects: Rejects = { breakNotMomentum: 0, filter1h: 0, slWrongSide: 0 };
  let sh: { v: number; used: boolean } | null = null, sl: { v: number; used: boolean } | null = null, bos = 0;
  type Setup = { bos: number; origin: number; lo: number; hi: number };
  const setup: Record<Side, Setup | null> = { SELL: null, BUY: null };
  for (let i = 4; i < c.length; i++) {
    if (isSwing(c, i - 2, true)) sh = { v: c[i - 2].h, used: false };
    if (isSwing(c, i - 2, false)) sl = { v: c[i - 2].l, used: false };
    for (const side of ["SELL", "BUY"] as Side[]) {
      const s = setup[side]; if (!s) continue;
      const sell = side === "SELL";
      if (!(sell ? c[i].c < s.lo : c[i].c > s.hi)) continue;
      setup[side] = null; // first close beyond the whole origin zone is the break candle
      if (!((sell ? bear(c[i]) : bull(c[i])) && momentum(c[i]))) { rejects.breakNotMomentum++; continue; }
      const sigT = c[i].t + M15;
      let hit = "";
      for (let m = s.origin; m <= i && !hit; m++) for (const q of zones) {
        if (q.dir !== side || q.knownAt > c[m].t || q.brokenAt <= sigT) continue;
        if (sell ? c[m].h >= q.lo : c[m].l <= q.hi) { hit = `1H ${sell ? "bearish" : "bullish"} ${q.kind} ${fix(q.lo, tick)}-${fix(q.hi, tick)}`; break; }
      }
      if (!hit) { rejects.filter1h++; continue; }
      const mid = (c[i - 1].h + c[i - 1].l) / 2, sp = RULES.spreadTicks * tick;
      const entry = sell ? s.lo : s.hi, stop = fix(sell ? up(mid, tick) + sp : dn(mid, tick) - sp, tick);
      if (sell ? stop <= entry : stop >= entry) { rejects.slWrongSide++; continue; }
      const raw = entry - (sell ? 1 : -1) * RULES.rr * Math.abs(stop - entry);
      signals.push({ side, bosT: c[s.bos].t, originT: c[s.origin].t, breakT: c[i].t, sigT, zoneLo: s.lo, zoneHi: s.hi, entry, sl: stop, tp: fix(sell ? up(raw, tick) : dn(raw, tick), tick), filter: hit });
    }
    const leg = (side: Side) => { // delivery leg = unbroken run of same-colour candles ending at the BOS candle
      const col = side === "SELL" ? bull : bear; if (!col(c[i])) return;
      let j = i; while (j > 0 && col(c[j - 1])) j--;
      bos++;
      setup[side] = side === "SELL" ? { bos: i, origin: j, lo: c[j].l, hi: c[j].o } : { bos: i, origin: j, lo: c[j].o, hi: c[j].h };
    };
    if (sh && !sh.used && c[i].c > sh.v) { sh.used = true; leg("SELL"); }
    if (sl && !sl.used && c[i].c < sl.v) { sl.used = true; leg("BUY"); }
  }
  return { signals, rejects, bos };
}

export type Outcome = { status: "TP HIT" | "SL HIT" | "NOT FILLED" | "OPEN" | "PENDING"; reason: string; fillT: number; endT: number; exit: number; r: number; rNet: number };
/** Follows one signal on 1m candles: limit entry on the retest, then SL / TP. `i0` = index of the first 1m candle at/after sigT. */
export function follow(s: Signal, m: C[], i0: number): Outcome {
  const sell = s.side === "SELL", risk = Math.abs(s.sl - s.entry), deadline = s.sigT + RULES.retestCandles * M15;
  const out = (status: Outcome["status"], reason: string, fillT: number, endT: number, exit: number): Outcome => {
    let r = 0, rNet = 0;
    if (status === "TP HIT" || status === "SL HIT") {
      r = (sell ? s.entry - exit : exit - s.entry) / risk;
      rNet = r - (s.entry * RULES.makerFee + exit * (status === "TP HIT" ? RULES.makerFee : RULES.takerFee)) / risk;
    }
    return { status, reason, fillT, endT, exit, r, rNet };
  };
  let fillT = 0;
  for (let i = i0; i < m.length; i++) {
    const k = m[i];
    if (!fillT) {
      if (k.t >= deadline) return out("NOT FILLED", "no retest within 20 candles", 0, deadline, 0);
      if (sell ? k.h >= s.entry : k.l <= s.entry) {
        fillT = k.t;
        if (sell ? k.h >= s.sl : k.l <= s.sl) return out("SL HIT", "stop in the entry minute", fillT, k.t + M1, s.sl);
        continue; // TP is only checked from the next minute
      }
      if (sell ? k.l <= s.tp : k.h >= s.tp) return out("NOT FILLED", "take profit level reached before the retest", 0, k.t + M1, 0);
      if ((k.t + M1) % M15 === 0 && (sell ? k.c > s.zoneHi : k.c < s.zoneLo)) return out("NOT FILLED", "15M close beyond the far side of the zone", 0, k.t + M1, 0);
    } else {
      if (sell ? k.h >= s.sl : k.l <= s.sl) return out("SL HIT", "", fillT, k.t + M1, s.sl);
      if (sell ? k.l <= s.tp : k.h >= s.tp) return out("TP HIT", "", fillT, k.t + M1, s.tp);
    }
  }
  return out(fillT ? "OPEN" : "PENDING", "data ends", fillT, m.length ? m[m.length - 1].t + M1 : 0, 0);
}
