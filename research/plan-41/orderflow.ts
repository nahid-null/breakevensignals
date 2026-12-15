// Plan-41 — OFFLINE RESEARCH ONLY. Never import this from the worker, the website, SQL or Telegram code.
// Order-flow / footprint decision engine written for this study (no Pine script, no earlier indicator).
// Everything here is causal: a decision made at the close of a 5-minute candle sees only trades that happened before that close,
// and 15m / 1h / 4h candles, swing points and daily volume profiles are used only after they have closed / been confirmed.
export const M5 = 300_000, H1 = 3_600_000, DAY = 86_400_000;
export type Lv = [number, number]; // [aggressive sell volume (hit the bid), aggressive buy volume (lifted the ask)]
export type Bar = {
  t: number; o: number; h: number; l: number; c: number; v: number; buy: number; sell: number; delta: number; n: number;
  lv: Map<number, Lv>; poc: number; buyImb: number; sellImb: number; stackBuy: [number, number][]; stackSell: [number, number][]; cvd: number;
};
export type HBar = { t: number; o: number; h: number; l: number; c: number; v: number; delta: number };
export type Piv = { t: number; ct: number; p: number; kind: 1 | -1; tf: string; sweptAt?: number; cvd: number };
export type Profile = { day: number; poc: number; vah: number; val: number; high: number; low: number; sweptHi?: number; sweptLo?: number };
export type Level = { p: number; name: string; htf: boolean; key: string; cvd?: number };
export type Zone = { lo: number; hi: number; side: 1 | -1; t: number };
export type Plan = {
  s: 1 | -1; setup: string; level: Level; ext: number; score: number; need: number; evidence: string[]; regime: string;
  ref: number; stop: number; tp1: number; tp: number; tpName: string; rr: number; riskPct: number;
};
export type NoTrade = { t: number; s: 1 | -1; setup: string; level: string; score: number; need: number; reason: string; regime: string };

export const IMB_RATIO = 3; // diagonal imbalance: 300%
export const STACK = 3; // consecutive imbalanced price levels
const f = (x: number) => (x >= 100 ? x.toFixed(2) : x >= 1 ? x.toFixed(4) : x.toFixed(6));
export const iso = (t: number) => new Date(t).toISOString().slice(0, 16).replace("T", " ");

export function newBar(t: number, p: number): Bar {
  return { t, o: p, h: p, l: p, c: p, v: 0, buy: 0, sell: 0, delta: 0, n: 0, lv: new Map(), poc: p, buyImb: 0, sellImb: 0, stackBuy: [], stackSell: [], cvd: 0 };
}
export function addTrade(b: Bar, p: number, q: number, sellAggr: boolean, bin: number) {
  if (p > b.h) b.h = p; if (p < b.l) b.l = p; b.c = p; b.v += q; b.n++;
  const k = Math.floor(p / bin + 1e-9); let e = b.lv.get(k); if (!e) b.lv.set(k, (e = [0, 0]));
  if (sellAggr) { b.sell += q; e[0] += q; } else { b.buy += q; e[1] += q; }
}
/** Footprint of one closed candle: point of control, diagonal imbalances (>= 300%) and stacked imbalances. */
export function finalizeBar(b: Bar, bin: number, minVol: number) {
  b.delta = b.buy - b.sell;
  let lo = Infinity, hi = -Infinity; for (const k of b.lv.keys()) { if (k < lo) lo = k; if (k > hi) hi = k; }
  let pocV = -1, runB = 0, runS = 0;
  const z = [0, 0] as Lv;
  for (let k = lo; k <= hi + 1; k++) {
    const cur = b.lv.get(k) ?? z, below = b.lv.get(k - 1) ?? z, above = b.lv.get(k + 1) ?? z;
    if (k <= hi && cur[0] + cur[1] > pocV) { pocV = cur[0] + cur[1]; b.poc = (k + 0.5) * bin; }
    const bi = k <= hi && k > lo && cur[1] >= minVol && cur[1] >= IMB_RATIO * below[0];
    const si = k <= hi && k < hi && cur[0] >= minVol && cur[0] >= IMB_RATIO * above[1];
    if (bi) { b.buyImb++; runB++; } else { if (runB >= STACK) b.stackBuy.push([(k - runB) * bin, k * bin]); runB = 0; }
    if (si) { b.sellImb++; runS++; } else { if (runS >= STACK) b.stackSell.push([(k - runS) * bin, k * bin]); runS = 0; }
  }
}

export class Ctx {
  b5: Bar[] = []; b15: HBar[] = []; h1: HBar[] = []; h4: HBar[] = [];
  piv5: Piv[] = []; piv15: Piv[] = []; piv1: Piv[] = [];
  ema20_1 = NaN; ema50_1 = NaN; ema20_4 = NaN; atr5 = NaN; atr1 = NaN;
  dayVol = new Map<number, number>(); dayNo = -1; dayHi = -Infinity; dayLo = Infinity;
  prev?: Profile; hist: Map<number, number>[] = []; compPoc = NaN;
  zones: Zone[] = []; cvd = 0; used = new Set<string>();
  private lvlVol: number[] = []; private lvlCnt: number[] = []; private sV = 0; private sC = 0;
  /** fixedRR (Plan-42 signal tracker): when set, the take profit is exactly fixedRR × the stop distance instead of a structural level. */
  constructor(public sym: string, public bin: number, public fixedRR?: number) {}

  /** Minimum volume for a price level to count as an imbalance: the average per-level volume of the last 24 hours. */
  minVol() { return this.sC ? this.sV / this.sC : Infinity; }

  push(b: Bar) {
    finalizeBar(b, this.bin, this.minVol());
    this.cvd += b.delta; b.cvd = this.cvd;
    this.lvlVol.push(b.v); this.lvlCnt.push(b.lv.size); this.sV += b.v; this.sC += b.lv.size;
    if (this.lvlVol.length > 288) { this.sV -= this.lvlVol.shift()!; this.sC -= this.lvlCnt.shift()!; }
    // daily volume profile (UTC day); the finished day becomes "previous day" only after it has closed
    const d = Math.floor(b.t / DAY);
    if (d !== this.dayNo) {
      if (this.dayNo >= 0 && this.dayVol.size) {
        this.prev = { day: this.dayNo, ...valueArea(this.dayVol, this.bin), high: this.dayHi, low: this.dayLo };
        this.hist.push(this.dayVol); if (this.hist.length > 5) this.hist.shift();
        const comp = new Map<number, number>(); for (const m of this.hist) for (const [k, v] of m) comp.set(k, (comp.get(k) ?? 0) + v);
        this.compPoc = valueArea(comp, this.bin).poc;
      }
      this.dayNo = d; this.dayVol = new Map(); this.dayHi = -Infinity; this.dayLo = Infinity;
    }
    for (const [k, e] of b.lv) this.dayVol.set(k, (this.dayVol.get(k) ?? 0) + e[0] + e[1]);
    if (b.h > this.dayHi) this.dayHi = b.h; if (b.l < this.dayLo) this.dayLo = b.l;
    // ATR(14) on 5m
    const p = this.b5[this.b5.length - 1];
    const tr = p ? Math.max(b.h - b.l, Math.abs(b.h - p.c), Math.abs(b.l - p.c)) : b.h - b.l;
    this.atr5 = Number.isNaN(this.atr5) ? tr : (this.atr5 * 13 + tr) / 14;
    this.b5.push(b);
    pivot(this.b5, this.piv5, "5m", M5);
    // liquidity that has been taken
    for (const q of this.piv15) if (q.sweptAt === undefined && (q.kind > 0 ? b.h > q.p : b.l < q.p)) q.sweptAt = b.t;
    for (const q of this.piv1) if (q.sweptAt === undefined && (q.kind > 0 ? b.h > q.p : b.l < q.p)) q.sweptAt = b.t;
    if (this.prev) { if (this.prev.sweptHi === undefined && b.h > this.prev.high) this.prev.sweptHi = b.t; if (this.prev.sweptLo === undefined && b.l < this.prev.low) this.prev.sweptLo = b.t; }
    // stacked-imbalance zones stay active for 24h or until price closes through them
    for (const [lo, hi] of b.stackBuy) this.zones.push({ lo, hi, side: 1, t: b.t });
    for (const [lo, hi] of b.stackSell) this.zones.push({ lo, hi, side: -1, t: b.t });
    this.zones = this.zones.filter((z) => b.t - z.t < DAY && (z.t === b.t || (z.side > 0 ? b.c >= z.lo : b.c <= z.hi))).slice(-60);
    // higher timeframes, built only from closed 5m candles
    const end = b.t + M5;
    if (end % (3 * M5) === 0) { agg(this.b5, this.b15, end - 3 * M5); pivot(this.b15, this.piv15, "15m", 3 * M5, this.b5); }
    if (end % H1 === 0) {
      agg(this.b5, this.h1, end - H1); pivot(this.h1, this.piv1, "1h", H1, this.b5);
      const n = this.h1.length, c = this.h1[n - 1].c;
      this.ema20_1 = Number.isNaN(this.ema20_1) ? c : this.ema20_1 + (2 / 21) * (c - this.ema20_1);
      this.ema50_1 = Number.isNaN(this.ema50_1) ? c : this.ema50_1 + (2 / 51) * (c - this.ema50_1);
      const hb = this.h1[n - 1], hp = this.h1[n - 2];
      const htr = hp ? Math.max(hb.h - hb.l, Math.abs(hb.h - hp.c), Math.abs(hb.l - hp.c)) : hb.h - hb.l;
      this.atr1 = Number.isNaN(this.atr1) ? htr : (this.atr1 * 13 + htr) / 14;
    }
    if (end % (4 * H1) === 0) { agg(this.b5, this.h4, end - 4 * H1); const c = this.h4[this.h4.length - 1].c; this.ema20_4 = Number.isNaN(this.ema20_4) ? c : this.ema20_4 + (2 / 21) * (c - this.ema20_4); }
    if (this.piv5.length > 400) this.piv5.splice(0, 200);
  }

  ready() { return this.h1.length >= 120 && this.h4.length >= 30 && !!this.prev && this.hist.length >= 3; }

  /** Higher-timeframe context from closed 1h / 4h candles and confirmed 1h swings. */
  regime() {
    const c1 = this.h1[this.h1.length - 1].c, c4 = this.h4[this.h4.length - 1].c;
    const hs = this.piv1.filter((x) => x.kind > 0).slice(-2), ls = this.piv1.filter((x) => x.kind < 0).slice(-2);
    const st = hs.length === 2 && ls.length === 2 ? (hs[1].p > hs[0].p && ls[1].p > ls[0].p ? 1 : hs[1].p < hs[0].p && ls[1].p < ls[0].p ? -1 : 0) : 0;
    const score = (c1 > this.ema50_1 ? 1 : -1) + (this.ema20_1 > this.ema50_1 ? 1 : -1) + (c4 > this.ema20_4 ? 1 : -1) + st;
    const dir = score >= 3 ? 1 : score <= -3 ? -1 : 0;
    const d24 = this.h1.slice(-24); const dv = d24.reduce((a, x) => a + x.delta, 0) / Math.max(1e-9, d24.reduce((a, x) => a + x.v, 0));
    const phase = dir === 0 ? (dv > 0.03 ? "accumulating" : dv < -0.03 ? "distributing" : "balanced") : "";
    const desc = `${dir > 0 ? "uptrend" : dir < 0 ? "downtrend" : `range (${phase})`}: 1h close ${c1 > this.ema50_1 ? "above" : "below"} 1h EMA50, 1h EMA20 ${this.ema20_1 > this.ema50_1 ? "above" : "below"} EMA50, 4h close ${c4 > this.ema20_4 ? "above" : "below"} 4h EMA20, 1h swings ${st > 0 ? "rising" : st < 0 ? "falling" : "mixed"}, 24h net delta ${(dv * 100).toFixed(1)}% of volume`;
    return { dir, score, phase, dv, desc };
  }

  /** Resting-liquidity / auction levels on one side: s = +1 gives levels below price that longs defend (lows), s = -1 highs. */
  levels(s: 1 | -1, from: number, includeSwept: boolean): Level[] {
    const out: Level[] = []; const now = this.b5[this.b5.length - 1].t; const pv = this.prev!;
    const ok = (sw?: number) => sw === undefined || (includeSwept && sw >= from);
    for (const q of this.piv15) if (q.kind === -s && now - q.t < 3 * DAY && ok(q.sweptAt)) out.push({ p: q.p, name: `15m swing ${s > 0 ? "low" : "high"} of ${iso(q.t)}`, htf: false, key: `15:${q.t}:${q.kind}`, cvd: q.cvd });
    for (const q of this.piv1) if (q.kind === -s && now - q.t < 7 * DAY && ok(q.sweptAt)) out.push({ p: q.p, name: `1h swing ${s > 0 ? "low" : "high"} of ${iso(q.t)}`, htf: true, key: `1h:${q.t}:${q.kind}`, cvd: q.cvd });
    if (s > 0) { if (ok(pv.sweptLo)) out.push({ p: pv.low, name: "previous-day low", htf: true, key: `pdl:${pv.day}` }); out.push({ p: pv.val, name: "previous-day value-area low (VAL)", htf: true, key: `val:${pv.day}` }); }
    else { if (ok(pv.sweptHi)) out.push({ p: pv.high, name: "previous-day high", htf: true, key: `pdh:${pv.day}` }); out.push({ p: pv.vah, name: "previous-day value-area high (VAH)", htf: true, key: `vah:${pv.day}` }); }
    return out.filter((l) => !this.used.has(l.key));
  }

  private flow(s: 1 | -1, b: Bar, prevBar: Bar) {
    const st = s > 0 ? b.stackBuy : b.stackSell, st1 = s > 0 ? prevBar.stackBuy : prevBar.stackSell, opp = s > 0 ? b.stackSell : b.stackBuy;
    return { stack: st.length > 0 || st1.length > 0, edge: s * (b.buyImb - b.sellImb), opp: opp.length > 0, n: st.length ? st.length : st1.length };
  }

  /** Setup A — liquidity sweep / failed auction that is rejected. Returns a trade plan, a recorded NO TRADE, or nothing. */
  sweep(s: 1 | -1): Plan | NoTrade | null {
    const n = this.b5.length, b = this.b5[n - 1], w = [this.b5[n - 3], this.b5[n - 2], b], pre = this.b5[n - 4];
    const ext = s > 0 ? Math.min(...w.map((x) => x.l)) : Math.max(...w.map((x) => x.h));
    const pools = this.levels(s, w[0].t, true).filter((L) => s * (b.c - L.p) > 0 && s * (ext - L.p) < 0 && s * (pre.c - L.p) > 0 && Math.abs(ext - L.p) <= 1.5 * this.atr5);
    if (!pools.length) return null;
    const L = pools.sort((a, c) => Number(c.htf) - Number(a.htf) || s * (a.p - c.p))[0];
    const rg = this.regime(), avgV = this.b5.slice(n - 23, n - 3).reduce((a, x) => a + x.v, 0) / 20;
    const sb = w.filter((x) => (s > 0 ? x.l < L.p : x.h > L.p)), sd = sb.reduce((a, x) => a + x.delta, 0);
    const xb = sb.reduce((a, x) => (s > 0 ? (x.l < a.l ? x : a) : x.h > a.h ? x : a), sb[0]);
    const ev: string[] = []; let score = 2;
    ev.push(`Liquidity: price swept the ${L.name} at ${f(L.p)} (extreme ${f(ext)}) and the 5m candle closed back ${s > 0 ? "above" : "below"} it at ${f(b.c)}${pools.length > 1 ? ` (${pools.length} resting levels taken)` : ""} — failed ${s > 0 ? "breakdown" : "breakout"}`);
    const absorb = s * sd < -0.25 * avgV;
    if (absorb) { score += 1; ev.push(`Absorption: the sweep candles carried net ${s > 0 ? "selling" : "buying"} delta of ${sd.toFixed(0)} (${(Math.abs(sd) / avgV * 100).toFixed(0)}% of an average candle's volume) yet price could not stay beyond the level — aggressive ${s > 0 ? "sellers" : "buyers"} trapped`); }
    const prior = pre.delta + w[0].delta + w[1].delta, deltaRev = s * b.delta > 0 && s * prior < 0;
    if (deltaRev) { score += 1; ev.push(`Delta reversal: previous three candles net delta ${prior.toFixed(0)}, entry candle delta ${b.delta.toFixed(0)}`); }
    const fl = this.flow(s, b, w[1]);
    if (fl.stack) { score += 1; ev.push(`Stacked ${s > 0 ? "buy" : "sell"} imbalance (>= ${STACK} consecutive levels at >= 300%) printed in the reversal`); }
    if (fl.edge >= 2) { score += 0.5; ev.push(`Diagonal imbalances in the entry candle: ${b.buyImb} buy vs ${b.sellImb} sell`); }
    if (fl.opp) { score -= 1; ev.push(`Against: opposing stacked imbalance also printed in the entry candle`); }
    const rngX = xb.h - xb.l, wick = rngX > 0 ? (s > 0 ? Math.min(xb.o, xb.c) - xb.l : xb.h - Math.max(xb.o, xb.c)) / rngX : 0;
    const engulf = s * (b.c - b.o) > 0 && s * (w[1].c - w[1].o) < 0 && s * (b.c - w[1].o) > 0;
    if (wick >= 0.5 || engulf) { score += 1; ev.push(`Price action: ${wick >= 0.5 ? `rejection wick is ${(wick * 100).toFixed(0)}% of the sweep candle` : ""}${wick >= 0.5 && engulf ? " and " : ""}${engulf ? "engulfing entry candle" : ""}`); }
    const p5 = [...this.piv5].reverse().find((q) => q.kind === s);
    if (p5 && s * (b.c - p5.p) > 0 && s * (pre.c - p5.p) <= 0) { score += 1; ev.push(`Structure: change of character — 5m close through the last minor swing ${s > 0 ? "high" : "low"} ${f(p5.p)}`); }
    if (L.cvd !== undefined && s * (b.cvd - L.cvd) > 0) { score += 1; ev.push(`Exhaustion: price made a ${s > 0 ? "lower low" : "higher high"} than the swing but cumulative delta did not (divergence)`); }
    if (rg.dir === s) { score += 2; ev.push(`Higher timeframe aligned — ${rg.desc}`); }
    else if (rg.dir === 0) { score += 1; if ((s > 0 && rg.phase === "accumulating") || (s < 0 && rg.phase === "distributing")) score += 0.5; ev.push(`Higher timeframe — ${rg.desc}`); }
    else ev.push(`Higher timeframe AGAINST the trade — ${rg.desc}`);
    if (L.htf) { score += 1; ev.push(`Location: the level is a higher-timeframe ${s > 0 ? "support" : "resistance"}`); }
    if (Number.isFinite(this.compPoc) && s * (this.prev!.poc - b.c) > 0) { score += 0.5; ev.push(`Location: price is at a ${s > 0 ? "discount below" : "premium above"} the previous-day POC ${f(this.prev!.poc)}`); }
    const need = rg.dir === s ? 6.5 : rg.dir === 0 ? 7 : 9;
    const nt = (reason: string): NoTrade => ({ t: b.t + M5, s, setup: "Liquidity sweep reversal", level: `${L.name} ${f(L.p)}`, score, need, reason, regime: rg.desc });
    if (!(absorb || deltaRev || fl.stack)) return score >= need - 1.5 ? nt("No order-flow confirmation (no absorption, delta reversal or stacked imbalance)") : null;
    if (score < need) return score >= need - 1.5 ? nt(`Evidence too thin: score ${score} of ${need} needed${rg.dir === -s ? " against the higher-timeframe trend" : ""}`) : null;
    return this.finish(s, "Liquidity sweep reversal", L, ext, score, need, ev, rg.desc, nt);
  }

  /** Setup B — pullback into value / stacked-imbalance support inside an established higher-timeframe trend. */
  pullback(s: 1 | -1): Plan | NoTrade | null {
    const rg = this.regime(); if (rg.dir !== s) return null;
    const n = this.b5.length, b = this.b5[n - 1], w = this.b5.slice(n - 6), pre = this.b5[n - 7], pb = this.b5[n - 2], pv = this.prev!;
    const ext = s > 0 ? Math.min(...w.map((x) => x.l)) : Math.max(...w.map((x) => x.h));
    const cand: Level[] = [
      { p: pv.poc, name: "previous-day POC", htf: true, key: `poc:${pv.day}` },
      { p: s > 0 ? pv.vah : pv.val, name: s > 0 ? "previous-day VAH (acceptance above value)" : "previous-day VAL (acceptance below value)", htf: true, key: `va${s}:${pv.day}` },
      { p: this.ema20_1, name: "1h EMA20", htf: false, key: `ema:${Math.floor(b.t / (4 * H1))}` },
      ...this.zones.filter((z) => z.side === s && b.t - z.t > 6 * M5).map((z) => ({ p: s > 0 ? z.hi : z.lo, name: `stacked ${s > 0 ? "buy" : "sell"} imbalance zone of ${iso(z.t)}`, htf: false, key: `z:${z.t}:${z.lo}` })),
    ].filter((l) => !this.used.has(l.key));
    const hit = cand.filter((L) => s * (ext - L.p) <= 0.1 * this.atr5 && s * (b.c - L.p) > 0 && s * (pre.c - L.p) > 0 && Math.abs(ext - L.p) <= 1.5 * this.atr5);
    if (!hit.length) return null;
    if (!(s * b.delta > 0 && s * (b.c - (s > 0 ? pb.h : pb.l)) > 0)) return null; // needs a momentum shift candle
    const L = hit.sort((a, c) => Number(c.htf) - Number(a.htf))[0];
    const avgV = this.b5.slice(n - 26, n - 6).reduce((a, x) => a + x.v, 0) / 20;
    const ev: string[] = []; let score = 2 + (Math.abs(rg.score) === 4 ? 0.5 : 0) + 1;
    ev.push(`Higher timeframe aligned — ${rg.desc}`);
    ev.push(`Location: pullback into the ${L.name} at ${f(L.p)} (extreme ${f(ext)}), close back ${s > 0 ? "above" : "below"} at ${f(b.c)}${hit.length > 1 ? `; confluence of ${hit.length} supports` : ""}`);
    if (hit.length > 1) score += 1; if (L.htf) score += 0.5;
    const prior = this.b5[n - 3].delta + pb.delta, deltaRev = s * prior < 0;
    if (deltaRev) { score += 1; ev.push(`Delta reversal: pullback candles net delta ${prior.toFixed(0)}, entry candle delta ${b.delta.toFixed(0)}`); }
    const tb = w.filter((x) => (s > 0 ? x.l <= L.p + 0.1 * this.atr5 : x.h >= L.p - 0.1 * this.atr5)), td = tb.reduce((a, x) => a + x.delta, 0), absorb = s * td < -0.25 * avgV;
    if (absorb) { score += 1; ev.push(`Absorption: candles testing the level carried net delta ${td.toFixed(0)} against the trend but the level held`); }
    const fl = this.flow(s, b, pb);
    if (fl.stack) { score += 1; ev.push(`Stacked ${s > 0 ? "buy" : "sell"} imbalance printed on the turn`); }
    if (fl.edge >= 2) { score += 0.5; ev.push(`Diagonal imbalances in the entry candle: ${b.buyImb} buy vs ${b.sellImb} sell`); }
    if (fl.opp) { score -= 1; ev.push("Against: opposing stacked imbalance in the entry candle"); }
    ev.push(`Price action: momentum-shift candle closed beyond the prior candle's ${s > 0 ? "high" : "low"}`);
    score += 1;
    const need = 7;
    const nt = (reason: string): NoTrade => ({ t: b.t + M5, s, setup: "Trend pullback continuation", level: `${L.name} ${f(L.p)}`, score, need, reason, regime: rg.desc });
    if (!(absorb || deltaRev || fl.stack)) return null;
    if (score < need) return score >= need - 1 ? nt(`Evidence too thin: score ${score} of ${need} needed`) : null;
    return this.finish(s, "Trend pullback continuation", L, ext, score, need, ev, rg.desc, nt);
  }

  private finish(s: 1 | -1, setup: string, L: Level, ext: number, score: number, need: number, ev: string[], regime: string, nt: (r: string) => NoTrade): Plan | NoTrade {
    const b = this.b5[this.b5.length - 1], ref = b.c;
    const stop = ext - s * Math.max(0.25 * this.atr5, 0.0008 * ref), R = Math.abs(ref - stop), riskPct = R / ref;
    if (riskPct < 0.0035) return nt(`Structural stop only ${(riskPct * 100).toFixed(2)}% away — fees and slippage would dominate the risk`);
    if (riskPct > 0.025) return nt(`Structural stop ${(riskPct * 100).toFixed(2)}% away — invalidation too far for the available reward`);
    const pv = this.prev!;
    const opp: Level[] = [...this.levels(-s as 1 | -1, 0, false),
      { p: pv.poc, name: "previous-day POC", htf: true, key: "" }, { p: s > 0 ? pv.vah : pv.val, name: s > 0 ? "previous-day VAH" : "previous-day VAL", htf: true, key: "" },
      { p: this.compPoc, name: "5-day composite POC", htf: true, key: "" },
      ...this.zones.filter((z) => z.side === -s).map((z) => ({ p: s > 0 ? z.lo : z.hi, name: `opposing stacked ${s > 0 ? "sell" : "buy"} imbalance zone`, htf: false, key: "" })),
    ].filter((l) => Number.isFinite(l.p) && s * (l.p - ref) > 0).sort((a, c) => s * (a.p - c.p));
    const blk = opp.find((l) => l.htf && Math.abs(l.p - ref) < R);
    if (blk) return nt(`No room: ${blk.name} ${f(blk.p)} is only ${(Math.abs(blk.p - ref) / R).toFixed(2)}R away from entry`);
    if (this.fixedRR) {
      const tp = ref + s * this.fixedRR * R, near = opp[0], inside = opp.filter((l) => Math.abs(l.p - ref) < this.fixedRR! * R);
      ev.push(near ? `Barriers: nearest opposing level is the ${near.name} ${f(near.p)} at ${(Math.abs(near.p - ref) / R).toFixed(2)}R; ${inside.length} opposing level${inside.length === 1 ? "" : "s"} (${inside.filter((l) => l.htf).length} higher-timeframe) sit before the ${this.fixedRR}R take profit` : `Barriers: no known opposing level before the ${this.fixedRR}R take profit`);
      return { s, setup, level: L, ext, score, need, evidence: ev, regime, ref, stop, tp1: ref + s * R, tp, tpName: `fixed 1:${this.fixedRR}`, rr: this.fixedRR, riskPct };
    }
    const fin = opp.find((l) => Math.abs(l.p - ref) >= 2 * R);
    const useM = !fin || Math.abs(fin.p - ref) > 5 * R;
    const tp = useM ? ref + s * 3 * R : fin!.p, tpName = useM ? "measured 3R objective (no structural level between 2R and 5R)" : fin!.name;
    const mid = opp.find((l) => Math.abs(l.p - ref) >= R && Math.abs(l.p - ref) < Math.abs(tp - ref) * 0.9);
    const tp1 = mid ? mid.p : ref + s * R;
    return { s, setup, level: L, ext, score, need, evidence: ev, regime, ref, stop, tp1, tp, tpName, rr: Math.abs(tp - ref) / R, riskPct };
  }
}

function agg(src: Bar[], dst: HBar[], from: number) {
  let i = src.length - 1; while (i > 0 && src[i - 1].t >= from) i--;
  const a = src.slice(i); const o: HBar = { t: from, o: a[0].o, h: -Infinity, l: Infinity, c: a[a.length - 1].c, v: 0, delta: 0 };
  for (const x of a) { if (x.h > o.h) o.h = x.h; if (x.l < o.l) o.l = x.l; o.v += x.v; o.delta += x.delta; }
  dst.push(o);
}
/** Swing point with two candles on each side; it exists only once the second candle to its right has closed (ct). */
function pivot(arr: { t: number; h: number; l: number }[], out: Piv[], tf: string, ms: number, b5?: Bar[]) {
  const n = arr.length; if (n < 5) return; const i = n - 3, x = arr[i], ct = arr[n - 1].t + ms;
  const cvdAt = () => { const src = b5 ?? (arr as Bar[]); for (let j = src.length - 1; j >= 0; j--) if (src[j].t < x.t + ms) return src[j].cvd; return 0; };
  if (x.h >= arr[i - 1].h && x.h >= arr[i - 2].h && x.h > arr[i + 1].h && x.h > arr[i + 2].h) out.push({ t: x.t, ct, p: x.h, kind: 1, tf, cvd: cvdAt() });
  if (x.l <= arr[i - 1].l && x.l <= arr[i - 2].l && x.l < arr[i + 1].l && x.l < arr[i + 2].l) out.push({ t: x.t, ct, p: x.l, kind: -1, tf, cvd: cvdAt() });
  if (out.length > 300) out.splice(0, 100);
}
/** Point of control and 70% value area of a volume-by-price map. */
export function valueArea(m: Map<number, number>, bin: number) {
  let lo = Infinity, hi = -Infinity, tot = 0, pk = 0, pv = -1;
  for (const [k, v] of m) { if (k < lo) lo = k; if (k > hi) hi = k; tot += v; if (v > pv) { pv = v; pk = k; } }
  let a = pk, b = pk, acc = pv;
  while (acc < 0.7 * tot && (a > lo || b < hi)) {
    const up = b < hi ? (m.get(b + 1) ?? 0) : -1, dn = a > lo ? (m.get(a - 1) ?? 0) : -1;
    if (up >= dn) { b++; acc += Math.max(0, up); } else { a--; acc += Math.max(0, dn); }
  }
  return { poc: (pk + 0.5) * bin, vah: (b + 1) * bin, val: a * bin };
}
