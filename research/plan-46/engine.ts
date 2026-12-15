// Plan-46 — RESEARCH ONLY, SIGNALS ONLY. Smart Money Concepts + volume confirmation (Smart Risk), as fixed objective rules.
// 1h = trend and Points of Interest (POI); 15m = CHoCH + volume confirmation and the entry zone; 1m = entry and outcome tracking.
// Everything is decided on closed candles only; nothing here can place an order, read an account or send a message.
import type { Candle } from "../plan-44/data";
export const M1 = 60_000, M15 = 900_000, H1 = 3_600_000;
export const SYMBOLS = ["NEARUSDT", "LINKUSDT", "PENGUUSDT"] as const;
/** Written once before the June–July run; change only as a new documented study. */
export const RULES = {
  pivot1h: 3, pivot15: 2,            // candles each side that confirm a swing high / low
  chopBars: 48, chopFlips: 3,        // 3 or more 1h CHoCH in 48 hours = choppy, no trade
  poiMaxAgeH: 240, fvgMinAtr: 0.25, atrLen: 14,
  watchBars: 32,                     // 15m candles (8h) allowed between the POI touch and the CHoCH
  divMinCandles: 6, divMaxRatio: 0.9,// retracement volume: second half / first half must be <= 0.9
  spikeLen: 20, spikeMin: 1.5,       // CHoCH volume vs average of the 20 previous completed 15m candles
  bufferPct: 0.0005, minRiskPct: 0.002, maxRiskPct: 0.04, minRR: 1.5,
  pendingBars: 24,                   // 15m candles (6h) a limit entry stays valid
  equalPct: 0.001, maker: 0.0002, taker: 0.0005, slip: 0.0002,
} as const;
/** Plan-47 (owner's only change): Take Profit fixed at exactly 1:3 of the signal's own risk. Plan-46 (liquidity target) stays reproducible without it. */
export const PLAN47_FIXED_RR = 3;
/** TP = Entry + rr × (Entry − Stop Loss); the same formula gives Entry − rr × (Stop Loss − Entry) for a SHORT. Rounded to the nearest valid price tick. */
export function fixedTarget(entry: number, stop: number, rr: number, tick: number) { return +(Math.round((entry + (entry - stop) * rr) / tick) * tick).toPrecision(12); }
export type Bar = Candle;
export type Piv = { i: number; t: number; price: number; label: string; swept?: number };
export type Ev = { dir: 1 | -1; kind: "BOS" | "CHoCH"; t: number; level: number; i: number; legIdx: number };

/** Market structure of one timeframe from closed candles: confirmed swings (HH/HL/LH/LL), BOS and CHoCH by candle close. */
export class Tf {
  bars: Bar[] = []; highs: Piv[] = []; lows: Piv[] = []; trend: 0 | 1 | -1 = 0; lastEvent: Ev | undefined;
  up: { price: number; i: number } | null = null; dn: { price: number; i: number } | null = null;
  constructor(readonly ms: number, readonly n: number) {}
  add(b: Bar): Ev | null {
    const B = this.bars; B.push(b); const i = B.length - 1, n = this.n;
    for (const p of this.highs) if (p.swept === undefined && b.h > p.price) p.swept = b.t;
    for (const p of this.lows) if (p.swept === undefined && b.l < p.price) p.swept = b.t;
    const p = i - n;
    if (p >= n) {
      const c = B[p]!; let hi = true, lo = true;
      for (let j = p - n; j <= i; j++) { if (j === p) continue; const x = B[j]!; if (j < p ? x.h > c.h : x.h >= c.h) hi = false; if (j < p ? x.l < c.l : x.l <= c.l) lo = false; }
      if (hi) { const prev = this.highs[this.highs.length - 1]; this.highs.push({ i: p, t: c.t, price: c.h, label: !prev ? "H" : c.h > prev.price ? "HH" : "LH" }); if (this.trend === 0 || (this.trend === 1 && (!this.up || c.h > this.up.price))) this.up = { price: c.h, i: p }; }
      if (lo) { const prev = this.lows[this.lows.length - 1]; this.lows.push({ i: p, t: c.t, price: c.l, label: !prev ? "L" : c.l > prev.price ? "HL" : "LL" }); if (this.trend === 0 || (this.trend === -1 && (!this.dn || c.l < this.dn.price))) this.dn = { price: c.l, i: p }; }
      if (this.highs.length > 120) this.highs.shift(); if (this.lows.length > 120) this.lows.shift();
    }
    let ev: Ev | null = null;
    if (this.up && b.c > this.up.price) {
      let lo = i; for (let j = this.up.i + 1; j <= i; j++) if (B[j]!.l < B[lo]!.l) lo = j;
      ev = { dir: 1, kind: this.trend === -1 ? "CHoCH" : "BOS", t: b.t + this.ms, level: this.up.price, i, legIdx: lo }; this.trend = 1; this.dn = { price: B[lo]!.l, i: lo }; this.up = null;
    } else if (this.dn && b.c < this.dn.price) {
      let hi = i; for (let j = this.dn.i + 1; j <= i; j++) if (B[j]!.h > B[hi]!.h) hi = j;
      ev = { dir: -1, kind: this.trend === 1 ? "CHoCH" : "BOS", t: b.t + this.ms, level: this.dn.price, i, legIdx: hi }; this.trend = -1; this.up = { price: B[hi]!.h, i: hi }; this.dn = null;
    }
    if (ev) this.lastEvent = ev;
    return ev;
  }
  atr(len: number) { const B = this.bars, i = B.length - 1; if (i < len) return NaN; let s = 0; for (let j = i - len + 1; j <= i; j++) { const b = B[j]!, pc = B[j - 1]!.c; s += Math.max(b.h - b.l, Math.abs(b.h - pc), Math.abs(b.l - pc)); } return s / len; }
}

export type Status = "TP HIT" | "SL HIT" | "ACTIVE" | "MISSED ENTRY" | "INVALIDATED" | "AMBIGUOUS";
export type Sig = { id: string; sym: string; dir: "LONG" | "SHORT"; s: 1 | -1; t: number; htf: string; confirm: string; poi: string; liquidity: string; divergence: string; spike: number; details: Record<string, number | string>;
  entry: number; stop: number; target: number; rr: number; targetBasis: string; why: string; status: Status; reached: boolean; silent: boolean;
  fill?: number; filledAt?: number; exitT?: number; exitPrice?: number; exitReason?: string; grossR?: number; netR?: number; netPct?: number; costR?: number };
export type Skip = { sym: string; t: number; dir: "LONG" | "SHORT"; reason: string; detail: string };
export type Out = { type: "signal"; sig: Sig } | { type: "skip"; skip: Skip } | { type: "poi"; t: number; dir: 1 | -1; kind: string };
type Poi = { id: string; dir: 1 | -1; kind: "Order Block" | "FVG"; top: number; bottom: number; created: number; origin: string; done?: boolean };
type Watch = { poi: Poi; tapT: number; tap15: number; H: number };
/** Trades of one minute in time order (prices), or null when no finer data exists. */
export type Resolver = (sym: string, minute: number) => number[] | null;

/** Theoretical result in R after modelled costs: limit entry and limit target pay the maker fee; a stop is a market order (taker fee + slippage + one tick of spread). */
export function resultR(entry: number, stop: number, exit: number, s: 1 | -1, tp: boolean, tick: number) {
  const risk = Math.abs(entry - stop), move = s * (exit - entry), costPct = RULES.maker + (tp ? RULES.maker : RULES.taker + RULES.slip + tick / exit), cost = (costPct * entry) / risk, gross = move / risk;
  return { gross, cost, net: gross - cost, pct: (move / entry - costPct) * 100 };
}
const iso = (t: number) => new Date(t).toISOString().slice(0, 16).replace("T", " "), nm = (d: 1 | -1) => (d === 1 ? "LONG" : "SHORT") as "LONG" | "SHORT";
const mean = (B: Bar[], a: number, b: number) => { let s = 0; for (let j = a; j <= b; j++) s += B[j]!.q; return s / (b - a + 1); };
function merge(a: Bar | undefined, k: Candle, ms: number): Bar { return a ? { t: a.t, o: a.o, h: Math.max(a.h, k.h), l: Math.min(a.l, k.l), c: k.c, q: a.q + k.q, tb: a.tb + k.tb } : { ...k, t: Math.floor(k.t / ms) * ms }; }

export class SmcEngine {
  h1 = new Tf(H1, RULES.pivot1h); m15 = new Tf(M15, RULES.pivot15); pois: Poi[] = []; watch = new Map<1 | -1, Watch>(); sig: Sig | undefined; flips: number[] = [];
  private a15: Bar | undefined; private a1h: Bar | undefined; private last: Candle | undefined; private seq = 0;
  constructor(readonly sym: string, readonly tick: number, readonly from: number, readonly to: number, readonly emit: (e: Out) => void, readonly resolver: Resolver = () => null, readonly fixedRR?: number) {}
  private px(x: number, up: boolean) { return +((up ? Math.ceil(x / this.tick - 1e-9) : Math.floor(x / this.tick + 1e-9)) * this.tick).toPrecision(12); }
  private armed(t: number) { return t >= this.from && t < this.to; }
  private skip(t: number, dir: 1 | -1, reason: string, detail: string) { if (this.armed(t)) this.emit({ type: "skip", skip: { sym: this.sym, t, dir: nm(dir), reason, detail } }); }
  private poiText(p: Poi) { return `1h ${p.dir === 1 ? "bullish" : "bearish"} ${p.kind} ${p.bottom}–${p.top} (${p.origin}, formed ${iso(p.created)})`; }

  onCandle(k: Candle) {
    if (this.last && k.t !== this.last.t + M1) { for (const [d, w] of this.watch) this.skip(k.t, d, "Historical data incomplete", `Candles missing before ${iso(k.t)}; the setup at ${this.poiText(w.poi)} was dropped`); this.watch.clear(); this.a15 = this.a1h = undefined; }
    this.last = k;
    if (this.sig) this.track(k);
    for (const p of this.pois) { if (k.t < p.created) continue; if (p.dir === 1 ? k.l <= p.top : k.h >= p.bottom) { p.done = true; this.onTap(p, k.t + M1); } }
    if (this.pois.some((p) => p.done)) this.pois = this.pois.filter((p) => !p.done);
    this.a15 = merge(this.a15, k, M15); this.a1h = merge(this.a1h, k, H1);
    const end = k.t + M1;
    if (end % H1 === 0) { const b = this.a1h; this.a1h = undefined; if (b.t === end - H1) this.close1h(b, end); }
    if (end % M15 === 0) { const b = this.a15; this.a15 = undefined; if (b.t === end - M15) this.close15(b, end); }
  }

  private addPoi(dir: 1 | -1, kind: Poi["kind"], top: number, bottom: number, now: number, origin: string, close: number) {
    if (!(top > bottom) || (dir === 1 ? close <= top : close >= bottom)) return; // price must have left the zone when it forms
    this.pois.push({ id: `${kind === "FVG" ? "F" : "O"}${++this.seq}`, dir, kind, top, bottom, created: now, origin });
    if (this.armed(now)) this.emit({ type: "poi", t: now, dir, kind });
  }
  private close1h(b: Bar, now: number) {
    const tf = this.h1, ev = tf.add(b), B = tf.bars, i = B.length - 1;
    this.pois = this.pois.filter((p) => now - p.created <= RULES.poiMaxAgeH * H1);
    if (ev) {
      if (ev.kind === "CHoCH") {
        this.flips.push(now); if (this.flips.length > 20) this.flips.shift();
        const against = (ev.dir === 1 ? -1 : 1) as 1 | -1, w = this.watch.get(against);
        if (w) { this.skip(now, against, "Higher-timeframe structure flipped", `1h ${ev.dir === 1 ? "bullish" : "bearish"} CHoCH (close beyond ${ev.level}) before the 15m confirmation at ${this.poiText(w.poi)}`); this.watch.delete(against); }
        const g = this.sig; if (g && g.fill === undefined && g.s === against) this.finish(g, "INVALIDATED", now, undefined, `1h ${ev.dir === 1 ? "bullish" : "bearish"} CHoCH (close beyond ${ev.level}) flipped the higher-timeframe structure before the entry was reached; the order was cancelled`);
      }
      // Order Block: the last opposite candle before the leg that broke structure (body edge to the leg extreme)
      const L = ev.legIdx; let j = L; for (let x = L; x >= Math.max(0, L - 4); x--) { const c = B[x]!; if (ev.dir * (c.c - c.o) < 0) { j = x; break; } }
      const c = B[j]!, e = B[L]!, origin = `1h ${ev.kind} ${iso(ev.t)}`;
      if (ev.dir === 1) this.addPoi(1, "Order Block", Math.max(c.o, c.c), Math.min(c.l, e.l), now, origin, b.c); else this.addPoi(-1, "Order Block", Math.max(c.h, e.h), Math.min(c.o, c.c), now, origin, b.c);
    }
    if (i >= 2) {
      const a = B[i - 2]!, m = B[i - 1]!, atr = tf.atr(RULES.atrLen);
      if (a.h < b.l && m.c > m.o && b.l - a.h >= RULES.fvgMinAtr * atr) this.addPoi(1, "FVG", b.l, a.h, now, "1h three-candle gap", b.c);
      if (a.l > b.h && m.c < m.o && a.l - b.h >= RULES.fvgMinAtr * atr) this.addPoi(-1, "FVG", a.l, b.h, now, "1h three-candle gap", b.c);
    }
  }
  private htfText() { const t = this.h1, e = t.lastEvent, h = t.highs[t.highs.length - 1], l = t.lows[t.lows.length - 1]; return `${t.trend === 1 ? "Bullish" : t.trend === -1 ? "Bearish" : "Unclear"}${e ? ` (last 1h ${e.kind} ${iso(e.t)} beyond ${e.level}` : " ("}${h && l ? `; last swings ${h.label} ${h.price} / ${l.label} ${l.price}` : ""})`; }

  private onTap(p: Poi, t: number) {
    const dir = p.dir, trend = this.h1.trend;
    if (trend !== dir) return this.skip(t, dir, trend === 0 ? "Higher-timeframe structure unclear" : "Higher-timeframe trend not aligned", `Price reached ${this.poiText(p)} while the 1h structure was ${this.htfText()}`);
    const flips = this.flips.filter((x) => t - x <= RULES.chopBars * H1).length;
    if (flips >= RULES.chopFlips) return this.skip(t, dir, "Choppy higher-timeframe structure", `${flips} 1h CHoCH in the last ${RULES.chopBars} hours when price reached ${this.poiText(p)}`);
    const w = this.watch.get(dir);
    if (w) {
      if (dir === 1 ? p.bottom < w.poi.bottom : p.top > w.poi.top) { this.skip(t, dir, "Price passed through into a deeper POI", `${this.poiText(w.poi)} gave no confirmation before price reached ${this.poiText(p)}; the deeper zone is watched instead`); w.poi = p; }
      else this.skip(t, dir, "Overlapping POI already watched", `${this.poiText(p)} lies inside the reaction already being watched at ${this.poiText(w.poi)}`);
      return;
    }
    const B = this.m15.bars; let H = B.length - 1;
    for (let j = B.length - 1; j >= Math.max(0, B.length - 192) && B[j]!.t >= p.created; j--) if (dir === 1 ? B[j]!.h > B[H]!.h : B[j]!.l < B[H]!.l) H = j;
    this.watch.set(dir, { poi: p, tapT: t, tap15: B.length, H: Math.max(H, 0) });
  }

  private close15(b: Bar, now: number) {
    const tf = this.m15; tf.add(b); const B = tf.bars, i = B.length - 1;
    for (const [dir, w] of [...this.watch]) {
      const p = w.poi;
      if (dir === 1 ? b.c < p.bottom * (1 - RULES.bufferPct) : b.c > p.top * (1 + RULES.bufferPct)) { this.skip(now, dir, "POI invalidated", `15m candle closed at ${b.c}, through ${this.poiText(p)}, before any CHoCH`); this.watch.delete(dir); continue; }
      if (i - w.tap15 >= RULES.watchBars) { this.skip(now, dir, "No CHoCH confirmation", `No 15m ${dir === 1 ? "bullish" : "bearish"} CHoCH within ${RULES.watchBars} candles of the touch of ${this.poiText(p)} at ${iso(w.tapT)}`); this.watch.delete(dir); continue; }
      if (i < w.tap15) continue;
      const pivs = dir === 1 ? tf.highs : tf.lows, lv = pivs[pivs.length - 1];
      if (!lv || lv.i <= w.H || !(dir * (b.c - lv.price) > 0)) continue;
      let broken = false; for (let j = lv.i + 1; j < i; j++) if (dir * (B[j]!.c - lv.price) > 0) { broken = true; break; }
      if (broken) continue;
      this.watch.delete(dir); this.confirm(w, lv, i, b, now);
    }
  }

  /** A 15m CHoCH closed after the POI touch: check volume spike, retracement volume, entry zone, risk and target; then the signal exists. */
  private confirm(w: Watch, lv: Piv, i: number, b: Bar, now: number) {
    const dir = w.poi.dir, B = this.m15.bars, ext = (x: Bar) => (dir === 1 ? x.l : x.h), side = dir === 1 ? "bullish" : "bearish", poi = this.poiText(w.poi);
    let L = Math.min(i, w.H + 1); for (let j = w.H + 1; j <= i; j++) if (dir * (ext(B[j]!) - ext(B[L]!)) < 0) L = j;
    const choch = `15m ${side} CHoCH: close ${b.c} beyond the swing ${dir === 1 ? "high" : "low"} ${lv.price} of ${iso(lv.t)}`;
    let spike = 0, sj = i;
    for (let j = L; j <= i; j++) { const c = B[j]!; if (dir * (c.c - c.o) <= 0 || j < RULES.spikeLen) continue; const r = c.q / mean(B, j - RULES.spikeLen, j - 1); if (r > spike) { spike = r; sj = j; } }
    if (spike < RULES.spikeMin) return this.skip(now, dir, "CHoCH without volume spike", `${choch}; strongest ${side} candle of the move had ${spike.toFixed(2)}× the 20-candle average volume (needs ${RULES.spikeMin}×) at ${poi}`);
    const n = L - w.H + 1, half = Math.floor(n / 2); let ratio = NaN, divergence = `Not applicable: the retracement lasted ${n} candle(s), fewer than ${RULES.divMinCandles}`;
    if (n >= RULES.divMinCandles) {
      ratio = mean(B, L - half + 1, L) / mean(B, w.H, w.H + half - 1);
      if (ratio > RULES.divMaxRatio) return this.skip(now, dir, "No volume divergence", `${choch}; volume in the second half of the ${n}-candle retracement was ${ratio.toFixed(2)}× the first half (needs ≤ ${RULES.divMaxRatio}×) at ${poi}`);
      divergence = `Detected: price kept moving ${dir === 1 ? "down" : "up"} for ${n} candles while volume fell to ${ratio.toFixed(2)}× (second half vs first half)`;
    }
    let ob = -1; for (let j = i - 1; j >= Math.max(L - 3, w.H + 1); j--) if (dir * (B[j]!.c - B[j]!.o) < 0) { ob = j; break; }
    const near = ob >= 0 ? (dir === 1 ? B[ob]!.h : B[ob]!.l) : lv.price, far = ob >= 0 ? (dir === 1 ? B[ob]!.l : B[ob]!.h) : ext(B[L]!);
    const zone = ob >= 0 ? `15m CHoCH Order Block (candle ${iso(B[ob]!.t)}, ${B[ob]!.l}–${B[ob]!.h})` : `Flip Zone (broken swing level ${lv.price}, low/high of the move ${far})`;
    const entry = this.px(near + dir * this.tick, dir === 1), stop = this.px(far - dir * Math.max(this.tick, far * RULES.bufferPct), dir !== 1), risk = dir * (entry - stop);
    if (!(dir * (b.c - entry) > 0) || !(risk > 0)) return this.skip(now, dir, "No room for a limit entry", `${choch}; the entry at ${zone} (${entry}) is not ${dir === 1 ? "below" : "above"} the confirming close`);
    const riskPct = risk / entry;
    if (riskPct < RULES.minRiskPct || riskPct > RULES.maxRiskPct) return this.skip(now, dir, riskPct < RULES.minRiskPct ? "Stop too close" : "Stop too far", `${choch}; entry ${entry}, stop ${stop} = ${(riskPct * 100).toFixed(2)}% (allowed ${RULES.minRiskPct * 100}%–${RULES.maxRiskPct * 100}%)`);
    // Opposing liquidity: untaken swing highs (LONG) / lows (SHORT) on 15m and 1h, plus the high/low the retracement started from
    const pools: { price: number; basis: string }[] = [];
    for (const [tf, name] of [[this.m15, "15m"], [this.h1, "1h"]] as const) for (const p of dir === 1 ? tf.highs : tf.lows) if (p.swept === undefined && dir * (p.price - entry) > 0) pools.push({ price: p.price, basis: `${name} swing ${dir === 1 ? "high" : "low"} of ${iso(p.t)}` });
    const o = B[w.H]!, op = dir === 1 ? o.h : o.l; let taken = false; for (let j = w.H + 1; j <= i; j++) if (dir === 1 ? B[j]!.h > op : B[j]!.l < op) taken = true;
    if (!taken && dir * (op - entry) > 0) pools.push({ price: op, basis: `${dir === 1 ? "high" : "low"} the retracement started from (${iso(o.t)})` });
    pools.sort((x, y) => dir * (x.price - y.price));
    const pick = pools.find((x) => (dir * (x.price - entry)) / risk >= RULES.minRR);
    if (!pick) return this.skip(now, dir, "Poor risk-to-reward", `${choch}; entry ${entry}, stop ${stop}: ${pools.length ? `the farthest untaken liquidity (${pools[pools.length - 1]!.price}) is only 1:${((dir * (pools[pools.length - 1]!.price - entry)) / risk).toFixed(2)}` : "no untaken opposing liquidity exists"} (needs 1:${RULES.minRR})`);
    if (this.sig) return this.skip(now, dir, "Signal already open on this coin", `${choch} at ${poi}; ${this.sig.id} is still ${this.sig.fill === undefined ? "waiting for its entry" : "open"}`);
    const eq = pools.filter((x) => Math.abs(x.price - pick.price) <= pick.price * RULES.equalPct).length, fx = this.fixedRR, target = fx ? fixedTarget(entry, stop, fx, this.tick) : pick.price, rr = (dir * (target - entry)) / risk, liqRR = (dir * (pick.price - entry)) / risk;
    // Liquidity taken on the way into the POI (pools on the stop side that were swept and then reclaimed by the CHoCH close)
    const swept: { price: number; text: string; ind: boolean }[] = [];
    for (const [tf, name] of [[this.m15, "15m"], [this.h1, "1h"]] as const) for (const p of dir === 1 ? tf.lows : tf.highs) if (p.swept !== undefined && p.swept >= o.t && p.swept < now && dir * (b.c - p.price) > 0)
      swept.push({ price: p.price, text: `${name} swing ${dir === 1 ? "low" : "high"} ${p.price} (${iso(p.t)}) swept ${iso(p.swept)}`, ind: p.t > w.poi.created && p.swept <= w.tapT && (dir === 1 ? p.price > w.poi.top : p.price < w.poi.bottom) });
    const equal = swept.some((x, a) => swept.some((y, c) => a < c && Math.abs(x.price - y.price) <= x.price * RULES.equalPct)), ind = swept.some((x) => x.ind);
    const liquidity = swept.length ? `${dir === 1 ? "Sell-side" : "Buy-side"} liquidity sweep: ${swept.slice(-3).map((x) => x.text).join("; ")}${equal ? "; equal " + (dir === 1 ? "lows" : "highs") + " taken" : ""}. Inducement before the POI: ${ind ? "yes" : "no"}` : `No ${dir === 1 ? "sell-side" : "buy-side"} sweep: price reached the POI without taking a confirmed swing ${dir === 1 ? "low" : "high"}`;
    const sc = B[sj]!, share = dir === 1 ? sc.tb / sc.q : 1 - sc.tb / sc.q, t = new Date(now).toISOString();
    const sig: Sig = { id: `${fx ? "SMC3" : "SMC"}-${this.sym.replace("USDT", "")}-${t.slice(0, 10).replace(/-/g, "")}${t.slice(11, 16).replace(":", "")}-${dir === 1 ? "L" : "S"}`, sym: this.sym, dir: nm(dir), s: dir, t: now, htf: this.htfText(), confirm: choch, poi, liquidity, divergence, spike: +spike.toFixed(2),
      details: { poi_kind: w.poi.kind, poi_top: w.poi.top, poi_bottom: w.poi.bottom, poi_formed: w.poi.created, poi_touched: w.tapT, choch_level: lv.price, choch_swing_time: lv.t, choch_close: b.c, retracement_candles: n, divergence_ratio: Number.isNaN(ratio) ? "n/a" : +ratio.toFixed(2), spike_candle: sc.t, spike_side_share_pct: +(share * 100).toFixed(1), entry_zone: zone, sweeps: swept.length, inducement: ind ? "yes" : "no", equal_levels: equal ? "yes" : "no", target_equal_pools: eq, ...(fx ? { fixed_rr: fx, nearest_liquidity: pick.price, nearest_liquidity_rr: +liqRR.toFixed(2), nearest_liquidity_basis: pick.basis } : {}) },
      entry, stop, target, rr: fx ? +rr.toFixed(9) : +rr.toFixed(2), targetBasis: fx ? `Fixed 1:${fx} = Entry ${dir === 1 ? "+" : "−"} ${fx} × risk. Nearest opposing liquidity (analysis only): ${pick.price}, ${pick.basis} (1:${liqRR.toFixed(2)})` : `${pick.basis}${eq > 1 ? ` (${eq} pools within 0.1%)` : ""}`, status: "ACTIVE", reached: false, silent: !this.armed(now),
      why: `1h trend ${dir === 1 ? "bullish" : "bearish"}; price retraced into the unmitigated ${poi}; ${liquidity.split(". Inducement")[0]}; volume divergence ${Number.isNaN(ratio) ? "not applicable" : `${ratio.toFixed(2)}×`}; ${choch}; volume spike ${spike.toFixed(2)}× (${(share * 100).toFixed(0)}% ${dir === 1 ? "buying" : "selling"}); limit entry at the ${zone}; stop beyond the zone; target = ${fx ? `fixed 1:${fx} (Entry ${dir === 1 ? "+" : "−"} ${fx} × risk)` : `${pick.basis} (1:${rr.toFixed(2)})`}.` };
    this.sig = sig; if (!sig.silent) this.emit({ type: "signal", sig });
  }

  private finish(g: Sig, status: Status, t: number, exit: number | undefined, reason: string) {
    g.status = status; g.exitT = t; g.exitReason = reason;
    if (exit !== undefined && g.fill !== undefined) { const r = resultR(g.fill, g.stop, exit, g.s, status === "TP HIT", this.tick); g.exitPrice = exit; g.grossR = r.gross; g.netR = r.net; g.netPct = r.pct; g.costR = r.cost; }
    if (this.sig === g) this.sig = undefined;
  }
  /** Follows the open signal on one 1-minute candle. A limit entry fills only when price trades one tick through it. */
  private track(k: Candle) {
    const g = this.sig!, s = g.s, end = k.t + M1, through = g.entry - s * this.tick;
    if (k.t < g.t) return;
    const tpHit = s === 1 ? k.h >= g.target : k.l <= g.target, slHit = s === 1 ? k.l <= g.stop : k.h >= g.stop;
    if (g.fill === undefined) {
      if (k.t >= g.t + RULES.pendingBars * M15) return this.finish(g, "MISSED ENTRY", k.t, undefined, `Entry ${g.reached ? "was touched but not traded through" : "was not reached"} within ${RULES.pendingBars} 15-minute candles; the order expired`);
      const touched = s === 1 ? k.l <= g.entry : k.h >= g.entry, filled = s === 1 ? k.l <= through : k.h >= through;
      if (touched) g.reached = true;
      if (tpHit && filled) return this.fine(g, k);
      if (tpHit) return this.finish(g, "MISSED ENTRY", end, undefined, `Price reached the Take Profit level ${g.target} without ${g.reached ? "trading through" : "returning to"} the entry`);
      if (!filled) return;
      g.fill = g.entry; g.filledAt = k.t;
      if (slHit) return this.finish(g, "SL HIT", end, g.stop, "Stop Loss reached in the same minute as the entry (price fell through the entry to the stop)".replace("fell", s === 1 ? "fell" : "rose"));
      return;
    }
    if (tpHit && slHit) return this.fine(g, k);
    if (tpHit) return this.finish(g, "TP HIT", end, g.target, "Take Profit reached");
    if (slHit) return this.finish(g, "SL HIT", end, g.stop, "Stop Loss reached");
  }
  /** One minute holds two levels: read the real trade sequence; without it the signal is AMBIGUOUS. */
  private fine(g: Sig, k: Candle) {
    const trades = this.resolver(this.sym, k.t), s = g.s, end = k.t + M1, through = g.entry - s * this.tick;
    if (!trades) return this.finish(g, "AMBIGUOUS", end, undefined, `${g.fill === undefined ? "Entry and Take Profit" : "Take Profit and Stop Loss"} were both inside the 1-minute candle of ${iso(k.t)} and no finer data could order them`);
    const note = " (order of the levels inside one minute taken from Binance's trade-by-trade archive)";
    for (const p of trades) {
      if (g.fill === undefined) { if (s * (p - g.target) >= 0) return this.finish(g, "MISSED ENTRY", end, undefined, `Price reached the Take Profit level ${g.target} before the entry${note}`); if (s * (p - through) <= 0) { g.fill = g.entry; g.filledAt = k.t; g.reached = true; } }
      if (g.fill !== undefined) { if (s * (p - g.stop) <= 0) return this.finish(g, "SL HIT", end, g.stop, `Stop Loss reached${note}`); if (s * (p - g.target) >= 0) return this.finish(g, "TP HIT", end, g.target, `Take Profit reached${note}`); }
    }
  }
}
