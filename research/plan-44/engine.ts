// Plan-44 — RESEARCH ONLY, SIGNALS ONLY. Market Profile "PBD / P-Setup" breakout model as objective, candle-by-candle rules.
// Weekly + daily volume profiles give the context; 1-minute candles give the micro-balance breakout. One coin per engine.
// Every decision uses only completed weeks, completed days and closed 1-minute candles (no look-ahead, no repaint). Entry/SL/TP are fixed at signal creation.
// It never places orders and knows nothing about the futures bot.
import { DAY, M1, type Candle } from "./data";

export const RULES = {
  binPct: 0.001,       // profile price bin ≈ 0.1% of price (fixed per coin, a whole number of ticks)
  valueArea: 0.7,      // value area = 70% of volume around the VPOC
  balanceBars: 20,     // micro-balance = 20 one-minute candles …
  balanceAtr: 4,       // … whose whole range is at most 4 × the average 1-minute true range of the last 4 hours
  atrBars: 240,
  shapeBars: 60,       // P / D / b shape is read from the last 60 minutes' volume profile
  bodyMin: 0.5,        // decisive breakout candle: body ≥ 50% of its range, range ≥ 1 × average true range, closes in the trade direction
  takerMin: 0.55,      // aggressive participation: ≥ 55% of the breakout candle's volume is taker buying (LONG) / selling (SHORT) …
  volMult: 1.5,        // … and its volume is ≥ 1.5 × the micro-balance average
  spikeAtr: 5,         // a breakout candle larger than 5 × average true range is treated as a volatility spike (possible news) and skipped
  lowVolRatio: 0.5,    // last hour's volume below 50% of the 24h average = low-volume period
  bufferPct: 0.0002,   // Stop Loss buffer beyond the micro-balance: 0.02% of price, at least one tick
  minRiskPct: 0.001,   // structures with a stop closer than 0.10% are skipped (costs would dominate)
  minRR: 1, maxRR: 4, objectiveRR: 2, // Take Profit = nearest profile level between 1R and 4R, otherwise a 2R expansion objective
  gapR: 0.25,          // entry is the next candle's open; if it opens more than 0.25R beyond the signal price it is a MISSED ENTRY
  taker: 0.0005, maker: 0.0002, slip: 0.0002, // Binance USD-M default fees; slippage on every market order
} as const;
/** Plan-45 (owner's only change to Plan-44): Take Profit is always exactly 3 × the risk from the signal's own Entry and Stop Loss; no profile level is used as a target. */
export const PLAN45_FIXED_RR = 3;
/** LONG: Entry + (Entry − Stop) × rr. SHORT: Entry − (Stop − Entry) × rr. One formula covers both because the sign of Entry − Stop is the trade direction. */
export const fixedTarget = (entry: number, stop: number, rr: number) => +(entry + (entry - stop) * rr).toPrecision(12);
export const SYMBOLS = ["NEARUSDT", "LINKUSDT", "PENGUUSDT"] as const;
export type Status = "ACTIVE" | "TP HIT" | "SL HIT" | "MISSED ENTRY" | "INVALIDATED" | "AMBIGUOUS";
export type Profile = { start: number; poc: number; vah: number; val: number; high: number; low: number; open: number; close: number; volume: number; candles: number };
export type Sig = {
  id: string; sym: string; dir: "LONG" | "SHORT"; s: 1 | -1; t: number; weekly: string; bias: string; vpocDir: string; levels: Record<string, number>; setup: Record<string, number | string>;
  entry: number; stop: number; target: number; rr: number; targetBasis: string; why: string; balancePoc: number; status: Status;
  fill?: number; filledAt?: number; exitT?: number; exitMinute?: number; exitPrice?: number; exitReason?: string; grossR?: number; netR?: number; netPct?: number; costR?: number;
};
export type Skip = { sym: string; t: number; dir: "LONG" | "SHORT"; reason: string; detail: string };
export type Session = { sym: string; day: number; weekly: string; bias: string; vpocDir: string; regime: "BALANCE" | "IMBALANCE"; direction: "LONG" | "SHORT" | null; reason: string; levels: Record<string, number>; signals: number; skips: number; breakoutsInsideValue: number };
export type Ev = { type: "signal" | "result"; sig: Sig } | { type: "skip"; skip: Skip } | { type: "session"; session: Session };

export const fmt = (n: number) => Number(n.toPrecision(8)).toString();
const hm = (t: number) => new Date(t).toISOString().slice(11, 16);
const clean = (n: number) => +n.toPrecision(12);
/** Monday 00:00 UTC of the week containing t (1970-01-05 was a Monday). */
export const weekStart = (t: number) => Math.floor((t - 4 * DAY) / (7 * DAY)) * 7 * DAY + 4 * DAY;

/** VPOC and value area (expanding from the VPOC towards the larger neighbouring bin until `frac` of the volume is inside). */
export function valueArea(v: Map<number, number>, frac: number) {
  let poc = NaN, best = -1, total = 0, min = Infinity, max = -Infinity;
  for (const [i, x] of [...v.entries()].sort((a, b) => a[0] - b[0])) { total += x; if (x > best) { best = x; poc = i; } if (i < min) min = i; if (i > max) max = i; }
  let lo = poc, hi = poc, acc = best;
  while (acc < frac * total) {
    const up = hi < max ? (v.get(hi + 1) ?? 0) : -1, dn = lo > min ? (v.get(lo - 1) ?? 0) : -1;
    if (up < 0 && dn < 0) break;
    if (up >= dn) { hi++; acc += up; } else { lo--; acc += dn; }
  }
  return { poc, lo, hi };
}
/** Volume profile from 1-minute candles: each candle's quote volume is spread evenly over the price bins its high–low range covers (an approximation of the true traded-at-price profile). */
export class Builder {
  private v = new Map<number, number>(); high = -Infinity; low = Infinity; open = NaN; close = NaN; volume = 0; candles = 0;
  constructor(readonly bin: number, readonly start: number) {}
  add(k: Candle) {
    if (!this.candles) this.open = k.o; this.candles++; this.close = k.c; this.volume += k.q; if (k.h > this.high) this.high = k.h; if (k.l < this.low) this.low = k.l;
    const a = Math.floor(k.l / this.bin + 1e-9), b = Math.floor(k.h / this.bin + 1e-9), share = k.q / (b - a + 1);
    for (let i = a; i <= b; i++) this.v.set(i, (this.v.get(i) ?? 0) + share);
  }
  profile(): Profile { const a = valueArea(this.v, RULES.valueArea); return { start: this.start, poc: clean((a.poc + 0.5) * this.bin), vah: clean((a.hi + 1) * this.bin), val: clean(a.lo * this.bin), high: this.high, low: this.low, open: this.open, close: this.close, volume: this.volume, candles: this.candles }; }
}
export function weeklyRegime(y: Profile, ref: Profile) {
  if (y.poc > ref.vah && y.close > ref.vah) return "Bullish Imbalance";
  if (y.poc < ref.val && y.close < ref.val) return "Bearish Imbalance";
  if (y.poc >= ref.val && y.poc <= ref.vah && y.close >= ref.val && y.close <= ref.vah) return "Balanced";
  return "Transition / Unconfirmed";
}
export function dailyBias(p3: Profile, p2: Profile, p1: Profile) {
  if (p1.poc > p2.poc && p2.poc > p3.poc && p1.vah > p2.vah && p1.val > p2.val) return { bias: "Bullish", vpoc: "Rising", s: 1 as const };
  if (p1.poc < p2.poc && p2.poc < p3.poc && p1.vah < p2.vah && p1.val < p2.val) return { bias: "Bearish", vpoc: "Falling", s: -1 as const };
  return { bias: "Balanced / Uncertain", vpoc: "Flat or overlapping", s: 0 as const };
}
/** Result in R after modelled costs. Entry is a market order (taker fee + slippage + one tick of spread); a target is a resting limit (maker fee); every other exit is a market order. */
export function resultR(fill: number, stop: number, exit: number, s: 1 | -1, limitExit: boolean, tick: number) {
  const risk = Math.abs(fill - stop), gross = (s * (exit - fill)) / risk;
  const cost = (fill * (RULES.taker + RULES.slip) + tick + (limitExit ? exit * RULES.maker : exit * (RULES.taker + RULES.slip) + tick)) / risk;
  return { gross, cost, net: gross - cost, pct: ((gross - cost) * risk) / fill * 100 };
}

type Ctx = { dir: 0 | 1 | -1; weekly: string; bias: string; vpocDir: string; reason: string; boundary: number; levels: Record<string, number>; targets: { p: number; name: string }[] };
export class PbdEngine {
  active: Sig | null = null; gaps = 0; candles = 0; lastT = 0;
  private h: number[] = []; private l: number[] = []; private o: number[] = []; private c: number[] = []; private q: number[] = []; private tb: number[] = []; private tr: number[] = []; private ts: number[] = []; private base = 0; private n = -1;
  private sumTr = 0; private sumQ60 = 0; private sumQDay = 0; private gapAt = -1; private lastSigT = 0;
  private day: Builder | null = null; private week: Builder | null = null; private days: (Profile & { complete: boolean })[] = []; private weeks = new Map<number, Profile & { complete: boolean }>();
  private ctx: Ctx = { dir: 0, weekly: "", bias: "", vpocDir: "", reason: "", boundary: NaN, levels: {}, targets: [] }; private sess = { signals: 0, skips: 0, inside: 0 };
  private tpo = new Map<number, { n: number; last: number }>();
  constructor(readonly sym: string, readonly tick: number, readonly bin: number, readonly from: number, readonly to: number, private emit: (e: Ev) => void, readonly fixedRR?: number) {}

  private at<T>(a: T[], i: number) { return a[i - this.base]!; }
  private round(p: number, mode: "near" | "down" | "up") { const x = p / this.tick, r = mode === "near" ? Math.round(x) : mode === "down" ? Math.floor(x + 1e-9) : Math.ceil(x - 1e-9); return clean(r * this.tick); }
  private skip(t: number, s: 1 | -1, reason: string, detail: string) { this.sess.skips++; this.emit({ type: "skip", skip: { sym: this.sym, t, dir: s > 0 ? "LONG" : "SHORT", reason, detail } }); }

  onCandle(k: Candle) {
    if (k.t <= this.lastT) return;
    const gap = this.lastT > 0 && k.t !== this.lastT + M1;
    const d0 = Math.floor(k.t / DAY) * DAY;
    if (!this.day || this.day.start !== d0) this.rollDay(d0);
    const pc = this.n >= 0 ? this.at(this.c, this.n) : k.o, tr = Math.max(k.h - k.l, Math.abs(k.h - pc), Math.abs(k.l - pc));
    this.h.push(k.h); this.l.push(k.l); this.o.push(k.o); this.c.push(k.c); this.q.push(k.q); this.tb.push(k.tb); this.tr.push(tr); this.ts.push(k.t); this.n++; this.candles++; this.lastT = k.t;
    const n = this.n, old = (a: number[], back: number) => (n - back >= this.base ? this.at(a, n - back) : 0);
    this.sumTr += tr - old(this.tr, RULES.atrBars); this.sumQ60 += k.q - old(this.q, 60); this.sumQDay += k.q - old(this.q, 1440);
    if (gap) { this.gaps++; this.gapAt = n; }
    this.day!.add(k); this.week!.add(k);
    const br = Math.floor((k.t - d0) / (30 * M1));
    for (let i = Math.floor(k.l / this.bin + 1e-9), b = Math.floor(k.h / this.bin + 1e-9); i <= b; i++) { const x = this.tpo.get(i); if (!x) this.tpo.set(i, { n: 1, last: br }); else if (x.last !== br) { x.n++; x.last = br; } }
    if (this.active) this.track(k, gap);
    if (this.ctx.dir && k.t >= this.from && k.t < this.to) this.intraday(k, br);
    if (this.h.length > 8000) { for (const a of [this.h, this.l, this.o, this.c, this.q, this.tb, this.tr, this.ts]) a.splice(0, 4000); this.base += 4000; }
  }
  /** Call once after the last candle so the final session is reported. */
  flush() { this.endSession(); this.day = null; }

  private endSession() {
    const d = this.day; if (!d || d.start < this.from || d.start >= this.to) return;
    const c = this.ctx, traded = c.dir !== 0;
    this.emit({ type: "session", session: { sym: this.sym, day: d.start, weekly: c.weekly, bias: c.bias, vpocDir: c.vpocDir, regime: traded ? "IMBALANCE" : "BALANCE", direction: c.dir > 0 ? "LONG" : c.dir < 0 ? "SHORT" : null,
      reason: !traded ? c.reason : this.sess.signals ? "Signal(s) generated" : this.sess.skips ? "Setups appeared but failed confirmation (see skipped setups)" : this.sess.inside ? "No valid PBD / P-Setup beyond the value boundary (breakouts stayed inside value)" : "No valid PBD / P-Setup appeared",
      levels: c.levels, signals: this.sess.signals, skips: this.sess.skips, breakoutsInsideValue: this.sess.inside } });
  }
  private rollDay(d0: number) {
    this.endSession();
    if (this.day) { this.days.push({ ...this.day.profile(), complete: this.day.candles === 1440 }); if (this.days.length > 8) this.days.shift(); }
    const w0 = weekStart(d0);
    if (!this.week || this.week.start !== w0) { if (this.week) this.weeks.set(this.week.start, { ...this.week.profile(), complete: this.week.candles === 10_080 }); this.week = new Builder(this.bin, w0); }
    this.day = new Builder(this.bin, d0); this.tpo.clear(); this.sess = { signals: 0, skips: 0, inside: 0 };
    this.ctx = this.context(d0);
  }
  /** Context for the new day, from completed sessions only: yesterday against the weekly value that preceded it, and the last three daily VPOCs / value areas. */
  private context(d0: number): Ctx {
    const none = (reason: string): Ctx => ({ dir: 0, weekly: "Unavailable", bias: "Unavailable", vpocDir: "Unavailable", reason, boundary: NaN, levels: {}, targets: [] });
    const [p3, p2, p1] = this.days.slice(-3);
    if (!p1 || !p2 || !p3 || p1.start !== d0 - DAY || p2.start !== d0 - 2 * DAY || p3.start !== d0 - 3 * DAY) return none("Data missing: three consecutive completed daily profiles are not available");
    if (!p1.complete || !p2.complete || !p3.complete) return none("Data incomplete: a daily session of the last three has missing 1-minute candles");
    const ref = this.weeks.get(weekStart(p1.start) - 7 * DAY), last = this.weeks.get(weekStart(d0) - 7 * DAY);
    if (!ref || !ref.complete) return none("Data missing or incomplete: the previous weekly profile is not available");
    const weekly = weeklyRegime(p1, ref), b = dailyBias(p3, p2, p1);
    const levels = { weekly_vpoc: ref.poc, weekly_vah: ref.vah, weekly_val: ref.val, weekly_high: ref.high, weekly_low: ref.low, day_vpoc: p1.poc, day_vah: p1.vah, day_val: p1.val, day_high: p1.high, day_low: p1.low, day_close: p1.close, vpoc_2_days_ago: p2.poc, vpoc_3_days_ago: p3.poc };
    let reason = "";
    if (b.s === 0) reason = weekly === "Balanced" ? "Pure balance: yesterday stayed inside the previous weekly value and daily VPOCs are flat or overlapping" : "Daily VPOC progression does not support a direction (flat or overlapping)";
    else if (weekly === "Balanced") reason = "Weekly context balanced: yesterday's VPOC and close stayed inside the previous weekly value";
    else if ((weekly === "Bullish Imbalance" && b.s < 0) || (weekly === "Bearish Imbalance" && b.s > 0)) reason = "Weekly imbalance and daily VPOC direction conflict";
    const up = b.s > 0, t: { p: number; name: string }[] = [];
    if (up) { t.push({ p: p1.high, name: "previous day high" }, { p: p2.high, name: "high two days ago" }, { p: p3.high, name: "high three days ago" }, { p: ref.high, name: "weekly reference high" }, { p: ref.vah, name: "weekly reference VAH" }); if (last) t.push({ p: last.high, name: "previous week high" }, { p: last.vah, name: "previous week VAH" }, { p: last.poc, name: "previous week VPOC" }); }
    else { t.push({ p: p1.low, name: "previous day low" }, { p: p2.low, name: "low two days ago" }, { p: p3.low, name: "low three days ago" }, { p: ref.low, name: "weekly reference low" }, { p: ref.val, name: "weekly reference VAL" }); if (last) t.push({ p: last.low, name: "previous week low" }, { p: last.val, name: "previous week VAL" }, { p: last.poc, name: "previous week VPOC" }); }
    return { dir: reason ? 0 : b.s, weekly, bias: b.bias, vpocDir: `${b.vpoc} (${fmt(p3.poc)} → ${fmt(p2.poc)} → ${fmt(p1.poc)})`, reason, boundary: up ? p1.vah : p1.val, levels, targets: t };
  }

  private intraday(k: Candle, bracket: number) {
    const s = this.ctx.dir as 1 | -1, up = s > 0, n = this.n, w = RULES.balanceBars, B = this.ctx.boundary, t = k.t + M1;
    if (this.candles < 1440 + RULES.shapeBars || n - this.gapAt < RULES.atrBars) return;
    let hi = -Infinity, lo = Infinity, vol = 0;
    for (let i = n - w; i < n; i++) { const H = this.at(this.h, i), L = this.at(this.l, i); if (H > hi) hi = H; if (L < lo) lo = L; vol += this.at(this.q, i); }
    const atr = this.sumTr / RULES.atrBars;
    if (!(up ? k.c > hi : k.c < lo) || hi - lo > RULES.balanceAtr * atr) return; // not a close out of a micro-balance
    if (!(s * ((up ? lo : hi) - B) > 0)) { this.sess.inside++; return; } // the balance did not form beyond the daily value boundary: no acceptance, not monitored
    const what = `${hm(k.t)} candle closed ${fmt(k.c)} ${up ? "above" : "below"} the 20-minute micro-balance ${fmt(lo)}–${fmt(hi)}, which formed ${up ? "above yesterday's VAH" : "below yesterday's VAL"} ${fmt(B)}`;
    if (this.active) { this.skip(t, s, "Another signal is open", `${what}; ${this.active.id} is still open for this coin`); return; }
    if (this.at(this.ts, n - w) < this.lastSigT) { this.skip(t, s, "Micro-balance already used", `${what}; this balance overlaps the one behind the previous signal`); return; }
    const range = k.h - k.l, body = Math.abs(k.c - k.o);
    if (range > RULES.spikeAtr * atr) { this.skip(t, s, "Volatility spike (possible news)", `${what}; the candle's range is ${(range / atr).toFixed(1)} × the average 1-minute range`); return; }
    const shape = this.shape(n - RULES.shapeBars, n), micro = this.shape(n - w, n);
    if ((up && shape.letter === "b") || (!up && shape.letter === "P")) { this.skip(t, s, "Profile shape against the breakout", `${what}; the last 60 minutes form a ${shape.letter}-shape (volume ${up ? "low" : "high"} in the range)`); return; }
    if (body < RULES.bodyMin * range || range < atr || !(s * (k.c - k.o) > 0)) { this.skip(t, s, "Breakout candle not decisive", `${what}; body ${(range ? (body / range) * 100 : 0).toFixed(0)}% of its range, range ${(range / atr).toFixed(1)} × average`); return; }
    const share = k.q > 0 ? k.tb / k.q : 0.5, rel = k.q / (vol / w);
    if (!(up ? share >= RULES.takerMin : share <= 1 - RULES.takerMin) || rel < RULES.volMult) { this.skip(t, s, "No aggressive participation", `${what}; taker buying ${(share * 100).toFixed(0)}% of volume, volume ${rel.toFixed(1)} × the balance average`); return; }
    if (this.sumQ60 / 60 < RULES.lowVolRatio * (this.sumQDay / 1440)) { this.skip(t, s, "Low-volume period", `${what}; the last hour's volume is ${((this.sumQ60 / 60 / (this.sumQDay / 1440)) * 100).toFixed(0)}% of the 24h average`); return; }
    const edge = up ? lo : hi, stop = this.round(edge - s * Math.max(this.tick, edge * RULES.bufferPct), up ? "down" : "up"), entry = k.c, risk = Math.abs(entry - stop);
    if (risk / entry < RULES.minRiskPct) { this.skip(t, s, "Structure too small versus costs", `${what}; the stop would be only ${((risk / entry) * 100).toFixed(3)}% away`); return; }
    const pool = [...this.ctx.targets, { p: up ? this.day!.high : this.day!.low, name: up ? "today's high so far" : "today's low so far" }];
    let target = NaN, basis = "";
    if (this.fixedRR) { target = this.round(fixedTarget(entry, stop, this.fixedRR), "near"); basis = `exactly ${this.fixedRR} × the risk from the entry (fixed 1:${this.fixedRR})`; } // entry and stop are whole ticks, so this target is too
    else for (const c of pool) { const d = s * (c.p - entry); if (d >= RULES.minRR * risk && d <= RULES.maxRR * risk && (Number.isNaN(target) || d < s * (target - entry))) { target = this.round(c.p, "near"); basis = c.name; } }
    if (Number.isNaN(target)) { target = this.round(entry + s * RULES.objectiveRR * risk, "near"); basis = "2R expansion objective (no profile level between 1R and 4R)"; }
    let singles = 0; const bEdge = Math.floor(B / this.bin + 1e-9), mEdge = Math.floor(edge / this.bin + 1e-9);
    for (const [i, x] of this.tpo) if (x.n === 1 && x.last < bracket && i >= Math.min(bEdge, mEdge) && i <= Math.max(bEdge, mEdge)) singles++;
    const sig: Sig = {
      id: `PBD${this.fixedRR ?? ""}-${this.sym.replace("USDT", "")}-${up ? "L" : "S"}-${new Date(k.t).toISOString().replace(/[-:T]/g, "").slice(0, 12)}`, sym: this.sym, dir: up ? "LONG" : "SHORT", s, t, weekly: this.ctx.weekly, bias: this.ctx.bias, vpocDir: this.ctx.vpocDir, levels: this.ctx.levels,
      setup: { shape: shape.letter === "D" ? "D-formation" : `${shape.letter}-formation`, shape_poc_position_pct: +(shape.pos * 100).toFixed(0), balance_high: hi, balance_low: lo, balance_start: this.at(this.ts, n - w), balance_poc: micro.poc, accepted_boundary: B,
        breakout_candle_open_time: k.t, breakout_close: k.c, breakout_range_vs_average: +(range / atr).toFixed(2), breakout_body_pct: +((body / range) * 100).toFixed(0), taker_buy_share_pct: +(share * 100).toFixed(1), volume_vs_balance: +rel.toFixed(2), single_print_bins_behind: singles },
      entry, stop, target, rr: +(Math.abs(target - entry) / risk).toFixed(9), targetBasis: basis, balancePoc: micro.poc, status: "ACTIVE",
      why: `${this.ctx.weekly} weekly context with ${this.ctx.bias.toLowerCase()} daily bias (VPOCs ${this.ctx.vpocDir.toLowerCase()}). Price accepted ${up ? "above yesterday's VAH" : "below yesterday's VAL"} ${fmt(B)}: a 20-minute micro-balance ${fmt(lo)}–${fmt(hi)} formed entirely beyond it. `
        + `The last hour's profile is a ${shape.letter}-shape. The ${hm(k.t)} candle closed at ${fmt(k.c)}, out of the balance, with ${(share * 100).toFixed(0)}% taker buying and ${rel.toFixed(1)} × the balance's average volume. `
        + `Stop Loss beyond the micro-balance; Take Profit at ${basis}.${singles ? ` ${singles} single-print price bin(s) (approximated from 30-minute brackets) lie between the boundary and the balance.` : ""}`,
    };
    this.active = sig; this.lastSigT = t; this.sess.signals++; this.emit({ type: "signal", sig });
  }
  /** Volume profile of candles [from, to) in 12 equal price bins: where the VPOC sits in the range gives the P / D / b shape. */
  private shape(from: number, to: number) {
    let hi = -Infinity, lo = Infinity; for (let i = from; i < to; i++) { hi = Math.max(hi, this.at(this.h, i)); lo = Math.min(lo, this.at(this.l, i)); }
    const N = 12, step = (hi - lo) / N || this.tick, v = new Array<number>(N).fill(0);
    for (let i = from; i < to; i++) { const a = Math.min(N - 1, Math.floor((this.at(this.l, i) - lo) / step)), b = Math.min(N - 1, Math.floor((this.at(this.h, i) - lo) / step)), share = this.at(this.q, i) / (b - a + 1); for (let j = a; j <= b; j++) v[j]! += share; }
    let best = 0; for (let j = 1; j < N; j++) if (v[j]! > v[best]!) best = j;
    const pos = (best + 0.5) / N; return { letter: pos >= 2 / 3 ? "P" : pos <= 1 / 3 ? "b" : "D", pos, poc: clean(lo + (best + 0.5) * step) };
  }

  private track(k: Candle, gap: boolean) {
    const a = this.active!, s = a.s, up = s > 0, t = k.t + M1, eps = this.tick * 1e-6;
    if (a.fill === undefined) {
      const risk = Math.abs(a.entry - a.stop);
      if (gap || k.t !== a.t) { this.end(a, "MISSED ENTRY", t, undefined, "The 1-minute candle after the signal is missing from the data, so an entry price is not available"); return; }
      if (s * (k.o - a.entry) > RULES.gapR * risk) { this.end(a, "MISSED ENTRY", t, undefined, `The next candle opened at ${fmt(k.o)}, more than 0.25R beyond the signal price; not chased`); return; }
      if (s * (k.o - a.stop) <= eps) { this.end(a, "MISSED ENTRY", t, undefined, `The next candle opened at ${fmt(k.o)}, already beyond the Stop Loss`); return; }
      a.fill = k.o; a.filledAt = k.t;
    }
    const tp = s * ((up ? k.h : k.l) - a.target) >= -eps, sl = s * ((up ? k.l : k.h) - a.stop) <= eps;
    if (tp && sl) { a.exitMinute = k.t; this.end(a, "AMBIGUOUS", t, undefined, "Take Profit and Stop Loss were both touched inside the same 1-minute candle"); }
    else if (sl) this.end(a, "SL HIT", t, a.stop, "Stop Loss reached");
    else if (tp) this.end(a, "TP HIT", t, a.target, "Take Profit reached");
    else if (s * (k.c - a.balancePoc) < 0) this.end(a, "INVALIDATED", t, k.c, `Failed breakout: the ${hm(k.t)} candle closed at ${fmt(k.c)}, back inside the micro-balance beyond its point of control ${fmt(a.balancePoc)}; closed at that price`);
  }
  end(a: Sig, status: Status, t: number, price: number | undefined, reason: string) {
    a.status = status; a.exitT = t; a.exitReason = reason;
    if (price !== undefined && a.fill !== undefined) { a.exitPrice = price; const r = resultR(a.fill, a.stop, price, a.s, status === "TP HIT", this.tick); a.grossR = r.gross; a.netR = r.net; a.netPct = r.pct; a.costR = r.cost; }
    if (this.active === a) this.active = null;
    this.emit({ type: "result", sig: a });
  }
}
