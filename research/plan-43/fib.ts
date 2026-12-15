// Plan-43 — RESEARCH ONLY, SIGNALS ONLY. "1-Minute Fibonacci Scalping Strategy" as objective, candle-by-candle rules.
// One coin per engine; the June backtest and the live monitor share this file. It never places orders and knows nothing about the futures bot.
// Every decision uses only candles that have already closed (no look-ahead, no repaint); Entry/SL/TP are fixed when the signal is created.
export const RULES = {
  pivot: 3,            // swing high/low = a candle whose high/low is strictly beyond the 3 candles on each side (known 3 candles later)
  entryFib: 0.618,     // limit entry at the 0.618 retracement (prioritised level of the 0.50–0.618 zone)
  zoneFib: 0.5,
  bufferPct: 0.0002,   // Stop Loss buffer beyond the 1.0 level: 0.02% of price, at least one tick
  minRangePct: 0.002,  // chop filter: impulse smaller than 0.20% of price …
  minRangeAtr: 2,      // … or smaller than 2 × ATR(14, 1m) is skipped
  atrLen: 14,
  volShort: 30, volLong: 1440, volMinRatio: 0.5, // low-volume filter: last 30 min average quote volume below 50% of the 24h average
  pendingBars: 60,     // an entry not filled within 60 one-minute candles is a MISSED ENTRY
  maker: 0.0002, taker: 0.0005, slip: 0.0002,    // Binance USD-M default fees; slippage on the stop-market exit
} as const;
export const M1 = 60_000;
export const SYMBOLS = ["NEARUSDT", "LINKUSDT", "PENGUUSDT"] as const;
export type Candle = { t: number; o: number; h: number; l: number; c: number; q: number };
export type Status = "ACTIVE" | "TP HIT" | "SL HIT" | "MISSED ENTRY" | "INVALIDATED" | "AMBIGUOUS";
export type Source = "LIVE" | "BACKTEST";
export type Sig = {
  id: string; source: Source; sym: string; dir: "LONG" | "SHORT"; s: 1 | -1; t: number; marketPrice: number; entry: number; stop: number; target: number; rr: number;
  fib: Record<string, number>; bos: Record<string, number | string>; anchors: Record<string, number | string>; reasoning: string; afterSlFlip: boolean;
  status: Status; zone50: number; age: number; touched: boolean; zone: boolean; filledAt?: number; exitT?: number; exitPrice?: number; exitReason?: string; grossR?: number; netR?: number;
  latency?: Record<string, number | string>;
};
export type Skip = { source: Source; sym: string; t: number; dir: "LONG" | "SHORT"; reason: string; detail: string };
export type Ev = { type: "signal" | "filled" | "result"; sig: Sig } | { type: "skip"; skip: Skip };
type Piv = { i: number; t: number; p: number; broken: boolean };
type Setup = { s: 1 | -1; bosI: number; bosT: number; bosClose: number; pv: Piv; prev: Piv; ai: number; at: number; av: number; xv: number; xt: number };

export const fmt = (n: number) => Number(n.toPrecision(8)).toString();
const hm = (t: number) => new Date(t).toISOString().slice(11, 16);
const stampId = (t: number) => new Date(t).toISOString().replace(/[-:T]/g, "").slice(0, 12);

/** Theoretical result in R after costs: limit entry and limit target pay the maker fee; the stop exits at market (taker fee + slippage + one tick of spread). */
export function resultR(sig: Pick<Sig, "entry" | "stop" | "target">, win: boolean, tick: number) {
  const risk = Math.abs(sig.entry - sig.stop);
  const gross = win ? Math.abs(sig.target - sig.entry) / risk : -1;
  const cost = win ? (sig.entry * RULES.maker + sig.target * RULES.maker) / risk : (sig.entry * RULES.maker + sig.stop * (RULES.taker + RULES.slip) + tick) / risk;
  return { gross, net: gross - cost };
}

export class FibEngine {
  /** false = market data stale/disconnected: setups are recorded as skipped, no signal is created. */
  armed = true;
  /** true while replaying history before going live: structure is built, nothing is recorded. */
  silent = false;
  /** true after the end of a backtest range: open signals are still tracked, no new setups. */
  closed = false;
  active: Sig | null = null; lastT = 0; lastC = 0; candles = 0; gaps = 0; wickOnly = 0;
  private h: number[] = []; private l: number[] = []; private c: number[] = []; private q: number[] = []; private ts: number[] = []; private base = 0; private n = -1;
  private atr = NaN; private trSum = 0; private sum30 = 0; private sumDay = 0;
  private highs: Piv[] = []; private lows: Piv[] = []; private setup: Setup | null = null; private lastSl: 0 | 1 | -1 = 0;
  constructor(readonly sym: string, readonly source: Source, readonly tick: number, private emit: (e: Ev) => void) {}

  private H(i: number) { return this.h[i - this.base]!; } private L(i: number) { return this.l[i - this.base]!; } private Q(i: number) { return this.q[i - this.base] ?? 0; } private T(i: number) { return this.ts[i - this.base]!; }
  private round(p: number, mode: "near" | "down" | "up") { const x = p / this.tick, r = mode === "near" ? Math.round(x) : mode === "down" ? Math.floor(x + 1e-9) : Math.ceil(x - 1e-9); return +(r * this.tick).toPrecision(12); }
  private skip(t: number, s: 1 | -1, reason: string, detail: string) { if (!this.silent) this.emit({ type: "skip", skip: { source: this.source, sym: this.sym, t, dir: s > 0 ? "LONG" : "SHORT", reason, detail } }); }

  onCandle(k: Candle) {
    if (k.t <= this.lastT) return;
    if (this.lastT && k.t !== this.lastT + M1) this.gap(k.t);
    const pc = this.n >= 0 ? this.lastC : k.o;
    this.h.push(k.h); this.l.push(k.l); this.c.push(k.c); this.q.push(k.q); this.ts.push(k.t); this.n++; this.candles++; this.lastT = k.t; this.lastC = k.c;
    const n = this.n, tr = Math.max(k.h - k.l, Math.abs(k.h - pc), Math.abs(k.l - pc));
    if (this.candles <= RULES.atrLen) { this.trSum += tr; if (this.candles === RULES.atrLen) this.atr = this.trSum / RULES.atrLen; } else this.atr = (this.atr * (RULES.atrLen - 1) + tr) / RULES.atrLen;
    this.sum30 += k.q - (n - RULES.volShort >= this.base ? this.Q(n - RULES.volShort) : 0); this.sumDay += k.q - (n - RULES.volLong >= this.base ? this.Q(n - RULES.volLong) : 0);
    if (this.active && k.t >= this.active.t) this.track(k);
    const i = n - RULES.pivot;
    if (i - RULES.pivot >= this.base) {
      let hi = true, lo = true;
      for (let j = 1; j <= RULES.pivot; j++) { if (!(this.H(i) > this.H(i - j) && this.H(i) > this.H(i + j))) hi = false; if (!(this.L(i) < this.L(i - j) && this.L(i) < this.L(i + j))) lo = false; }
      if (hi) { this.highs.push({ i, t: this.T(i), p: this.H(i), broken: false }); if (this.highs.length > 6) this.highs.shift(); }
      if (lo) { this.lows.push({ i, t: this.T(i), p: this.L(i), broken: false }); if (this.lows.length > 6) this.lows.shift(); }
    }
    if (!this.closed) {
      for (const s of [1, -1] as const) {
        const list = s > 0 ? this.highs : this.lows, pv = list[list.length - 1];
        if (!pv || pv.broken) continue;
        if (s * (k.c - pv.p) > 0) { pv.broken = true; this.onBos(s, pv, k); }
        else if (s * ((s > 0 ? k.h : k.l) - pv.p) > 0) this.wickOnly++; // wick-only break: ignored, the level stays unbroken
      }
      if (this.setup && this.setup.bosI < n) this.progress(k);
    } else this.setup = null;
    if (this.h.length > 6000) { this.h.splice(0, 3000); this.l.splice(0, 3000); this.c.splice(0, 3000); this.q.splice(0, 3000); this.ts.splice(0, 3000); this.base += 3000; }
  }

  /** Candles missing: structure across the hole cannot be trusted, so it is rebuilt from scratch. */
  private gap(t: number) {
    this.gaps++; this.highs = []; this.lows = [];
    if (this.setup) { this.skip(t, this.setup.s, "Data gap", "Candles were missing before the impulse ended; the setup was dropped"); this.setup = null; }
    const a = this.active; if (a && a.filledAt === undefined) this.end(a, "INVALIDATED", t, undefined, "Market data had a gap while the signal was waiting for its entry; a fill could not be verified");
  }

  private onBos(s: 1 | -1, pv: Piv, k: Candle) {
    const n = this.n, t = k.t + M1, up = s > 0, side = up ? "Bullish" : "Bearish";
    let ai = pv.i + 1, av = up ? this.L(ai) : this.H(ai);
    for (let j = pv.i + 2; j <= n; j++) { const v = up ? this.L(j) : this.H(j); if (up ? v < av : v > av) { av = v; ai = j; } }
    const anc = up ? this.lows : this.highs; let prev: Piv | undefined;
    for (let j = anc.length - 1; j >= 0; j--) if (anc[j]!.i < pv.i) { prev = anc[j]; break; }
    const what = `${side} break: ${hm(k.t)} candle closed ${fmt(k.c)} ${up ? "above swing high" : "below swing low"} ${fmt(pv.p)} (${hm(pv.t)})`;
    if (!prev) { this.skip(t, s, "Ambiguous structure", `${what}; no earlier swing ${up ? "low" : "high"} to confirm the structure`); return; }
    if (!(s * (av - prev.p) > 0)) { this.skip(t, s, up ? "No higher-low structure" : "No lower-high structure", `${what}; impulse ${up ? "low" : "high"} ${fmt(av)} is not ${up ? "above" : "below"} the previous swing ${up ? "low" : "high"} ${fmt(prev.p)} (${hm(prev.t)})`); return; }
    const a = this.active && k.t >= this.active.t ? this.active : null;
    if (a && a.filledAt !== undefined) { this.skip(t, s, "Another signal is open", `${what}; ${a.id} is still open for this coin`); return; }
    if (a && a.s === s) { this.skip(t, s, "Signal already waiting", `${what}; ${a.id} in the same direction is still waiting for its entry`); return; }
    if (a) this.end(a, "INVALIDATED", t, undefined, `Opposite break of structure confirmed before the entry was reached (${what})`);
    if (this.setup && this.setup.s !== s) this.skip(t, this.setup.s, "Structure flipped", `Opposite break of structure before the impulse ended (${what})`);
    let xv = up ? this.H(ai) : this.L(ai), xt = this.T(ai);
    for (let j = ai; j <= n; j++) { const v = up ? this.H(j) : this.L(j); if (up ? v >= xv : v <= xv) { xv = v; xt = this.T(j); } }
    this.setup = { s, bosI: n, bosT: k.t, bosClose: k.c, pv, prev, ai, at: this.T(ai), av, xv, xt };
  }

  /** After the break, the impulse runs until the first candle that makes no new extreme; that candle's close creates the signal. */
  private progress(k: Candle) {
    const st = this.setup!, s = st.s, up = s > 0, ext = up ? k.h : k.l, opp = up ? k.l : k.h, t = k.t + M1;
    if (s * (opp - st.av) < 0) { this.setup = null; this.skip(t, s, "Impulse anchor broken", `Price went beyond the impulse ${up ? "low" : "high"} ${fmt(st.av)} before the impulse ended`); return; }
    if (s * (ext - st.xv) > 0) { st.xv = ext; st.xt = k.t; return; }
    this.setup = null;
    const range = Math.abs(st.xv - st.av), lv = (f: number) => st.xv - s * f * range;
    const entry = this.round(lv(RULES.entryFib), "near"), zone50 = this.round(lv(RULES.zoneFib), "near"), buf = Math.max(this.tick, st.av * RULES.bufferPct);
    const stop = this.round(st.av - s * buf, up ? "down" : "up"), target = st.xv, risk = Math.abs(entry - stop), rr = Math.abs(target - entry) / risk;
    const shape = `${up ? "low" : "high"} ${fmt(st.av)} (${hm(st.at)}) → ${up ? "high" : "low"} ${fmt(st.xv)} (${hm(st.xt)}), ${((range / st.xv) * 100).toFixed(3)}%`;
    if (range / st.xv < RULES.minRangePct || !(range >= RULES.minRangeAtr * this.atr)) { this.skip(t, s, "Impulse too small (chop)", `Impulse ${shape} is below 0.20% of price or below 2 × ATR (${fmt(this.atr)})`); return; }
    if (this.candles >= RULES.volLong && this.sum30 / RULES.volShort < RULES.volMinRatio * (this.sumDay / RULES.volLong)) { this.skip(t, s, "Low-volume session", `Impulse ${shape}; last 30 min average volume is ${((this.sum30 / RULES.volShort / (this.sumDay / RULES.volLong)) * 100).toFixed(0)}% of the 24h average (minimum 50%)`); return; }
    if (s * (opp - entry) <= 0) { this.skip(t, s, "Retraced before the signal", `Impulse ${shape}; price already reached the 0.618 level ${fmt(entry)} in the candle that ended the impulse, so no order could be waiting there`); return; }
    if (!(risk > 0) || !(s * (target - entry) > 0)) { this.skip(t, s, "Ambiguous structure", `Impulse ${shape} gives no valid Entry/SL/TP on the price grid`); return; }
    if (this.silent) return;
    if (!this.armed) { this.skip(t, s, "Market data stale", `Impulse ${shape}; live data was stale, delayed or disconnected, so no signal was generated`); return; }
    const sig: Sig = {
      id: `F${this.source === "LIVE" ? "L" : "B"}-${this.sym.replace("USDT", "")}-${up ? "L" : "S"}-${stampId(k.t)}`, source: this.source, sym: this.sym, dir: up ? "LONG" : "SHORT", s, t, marketPrice: k.c, entry, stop, target, rr,
      fib: { "0": st.xv, "0.382": this.round(lv(0.382), "near"), "0.5": zone50, "0.618": entry, "0.786": this.round(lv(0.786), "near"), "1": st.av },
      bos: { broken_level: st.pv.p, broken_swing_time: st.pv.t, break_candle_open_time: st.bosT, break_candle_close: st.bosClose, confirmed_at: st.bosT + M1 },
      anchors: { impulse_start: st.av, impulse_start_time: st.at, impulse_end: st.xv, impulse_end_time: st.xt, previous_swing: st.prev.p, previous_swing_time: st.prev.t, impulse_pct: +((range / st.xv) * 100).toFixed(4), atr_1m: +this.atr.toPrecision(6) },
      reasoning: `${up ? "Bullish" : "Bearish"} break of structure: the ${hm(st.bosT)} candle closed at ${fmt(st.bosClose)}, ${up ? "above the swing high" : "below the swing low"} ${fmt(st.pv.p)} (${hm(st.pv.t)}). `
        + `${up ? "Higher low" : "Lower high"}: impulse ${up ? "low" : "high"} ${fmt(st.av)} (${hm(st.at)}) is ${up ? "above" : "below"} the previous swing ${up ? "low" : "high"} ${fmt(st.prev.p)} (${hm(st.prev.t)}). `
        + `Impulse ended at ${fmt(st.xv)} (${hm(st.xt)}); the ${hm(k.t)} candle was the first without a new ${up ? "high" : "low"}. `
        + `Limit entry at the 0.618 retracement, Stop Loss just beyond the 1.0 level, Take Profit at the impulse ${up ? "high" : "low"} (the previous swing ${up ? "high" : "low"}).${this.lastSl === -s ? " Opposite direction after a Stop Loss, on its own confirmed break of structure." : ""}`,
      afterSlFlip: this.lastSl === -s, status: "ACTIVE", zone50, age: 0, touched: false, zone: s * (opp - zone50) <= 0,
    };
    this.active = sig; this.emit({ type: "signal", sig });
  }

  private track(k: Candle) {
    const a = this.active!, s = a.s, up = s > 0, ext = up ? k.h : k.l, opp = up ? k.l : k.h, t = k.t + M1, eps = this.tick * 1e-6;
    const tp = s * (ext - a.target) >= -eps, sl = s * (opp - a.stop) <= eps;
    if (a.filledAt === undefined) {
      a.age++;
      if (s * (opp - a.zone50) <= eps) a.zone = true;
      const touch = s * (opp - a.entry) <= eps, through = s * (opp - a.entry) <= -(this.tick - eps);
      if (touch) a.touched = true;
      if (through) {
        if (tp) { this.end(a, "AMBIGUOUS", t, undefined, "The entry and the Take Profit level were both inside the same 1-minute candle; whether the entry filled before price reached the target cannot be verified"); return; }
        a.filledAt = t;
        if (sl) { this.end(a, "SL HIT", t, a.stop, "Entry filled and Stop Loss reached inside the same 1-minute candle (the entry lies between the earlier price and the stop, so the order is certain)"); return; }
        this.emit({ type: "filled", sig: a }); return;
      }
      const note = a.touched ? " Price touched the entry exactly but did not trade through it, so a limit fill is not assured." : a.zone ? " Price entered the 0.50–0.618 zone but did not reach 0.618." : " Price never entered the 0.50–0.618 zone.";
      if (s * (ext - a.target) > eps) this.end(a, "MISSED ENTRY", t, undefined, `Price went beyond the impulse ${up ? "high" : "low"} without filling the 0.618 entry; not chased.${note}`);
      else if (a.age >= RULES.pendingBars) this.end(a, "MISSED ENTRY", t, undefined, `No fill at the 0.618 entry within ${RULES.pendingBars} minutes.${note}`);
      return;
    }
    if (tp && sl) this.end(a, "AMBIGUOUS", t, undefined, "Take Profit and Stop Loss were both touched inside the same 1-minute candle; which came first cannot be verified from 1-minute data");
    else if (sl) this.end(a, "SL HIT", t, a.stop, "Stop Loss reached");
    else if (tp) this.end(a, "TP HIT", t, a.target, "Take Profit reached");
  }

  end(a: Sig, status: Status, t: number, price: number | undefined, reason: string) {
    a.status = status; a.exitT = t; a.exitReason = reason; if (price !== undefined) a.exitPrice = price;
    if (status === "TP HIT" || status === "SL HIT") { const r = resultR(a, status === "TP HIT", this.tick); a.grossR = r.gross; a.netR = r.net; }
    if (status === "SL HIT") this.lastSl = a.s;
    if (this.active === a) this.active = null;
    this.emit({ type: "result", sig: a });
  }
}
