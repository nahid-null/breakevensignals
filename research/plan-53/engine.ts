// Plan-53 — RESEARCH ONLY, SIGNALS ONLY. ETM FX "Daily Candle Delivery + AMD/PO3 + FTB Inducement + Extreme Order Block", as fixed objective rules (owner's brief: Plan-53.txt).
// 1D (UTC) = bias and Daily Open; 5m = accumulation, liquidity sweep, structure break, Order Blocks; 1m = entry and outcome tracking.
// Everything is decided on closed candles only; nothing here can place an order, read an account or send a message.
import type { Candle } from "../plan-44/data";
export const M1 = 60_000, M5 = 300_000, DAY = 86_400_000;
export const SYMBOLS = ["LINKUSDT", "NEARUSDT", "PENGUUSDT", "ENAUSDT", "INJUSDT"] as const;
/** Written once before the June–August run; change only as a new documented study. */
export const RULES = {
  accBars: 12, accMult: 3, trLen: 288,      // accumulation: 12 closed 5m candles (1h) after the Daily Open whose whole range is <= 3 x the average 5m true range of the last 24h
  swing: 2, swingLookback: 48, bosBars: 36, // structure level: last confirmed 5m swing (2 candles each side) before the sweep extreme; the break must come within 36 candles (3h) of it
  dispLen: 20, dispMult: 1.5, dispShare: 0.5, // decisive move: break candle body >= 1.5 x the average body of the 20 candles before it and >= 50% of its range, or a Fair Value Gap in the leg
  obLookback: 6,                            // Extreme Order Block: last opposite-colour 5m candle at or before the sweep extreme, at most 6 candles back
  bufferPct: 0.0003,                        // Stop Loss: 0.03% (at least one tick) beyond the Extreme Order Block / sweep extreme
  minRiskPct: 0.001,                        // execution guard: a stop closer than 0.1% is inside the trading costs
  liqDays: 20, minRR: 3,                    // target: previous day's High/Low, or the next untaken daily High/Low of the last 20 days; a target closer than 3R is not a high-RR setup
  maker: 0.0002, taker: 0.0005, slip: 0.0002,
} as const;
/** Plan-54 only (written before its run): the 1-minute entry confirmation at the Extreme Order Block. Plan-53 never reads these. */
export const M1_RULES = { swing: 2, swingLookback: 30, dispLen: 20, dispMult: 1.5, dispShare: 0.5 } as const; // 1m structure level = last confirmed 1m swing (2 candles each side) before the reaction extreme, at most 30 candles back; the confirmation candle must be decisive by the same measure as the 5m break
export type Bar = Candle;
export type DayBar = { t: number; o: number; h: number; l: number; c: number; n: number };
export type Status = "TP HIT" | "SL HIT" | "ACTIVE" | "MISSED ENTRY" | "INVALIDATED" | "AMBIGUOUS";
export type Sig = { id: string; sym: string; dir: "LONG" | "SHORT"; s: 1 | -1; t: number; day: number; dailyOpen: number; dayHigh: number; dayLow: number; prevHigh: number; prevLow: number; bias: string; thesis: string;
  accLow: number; accHigh: number; accFrom: number; accTo: number; manipulation: string; sweepPrice: number; sweepT: number; bosLevel: number; bosT: number; indLow: number; indHigh: number; inducement: string;
  obLow: number; obHigh: number; obT: number; obValidation: string; targetBasis: string; details: Record<string, number | string>; entry: number; stop: number; target: number; rr: number; why: string; status: Status; reached: boolean; expires: number;
  ftb?: string; indTouched?: number; fill?: number; filledAt?: number; exitT?: number; exitPrice?: number; exitReason?: string; grossR?: number; netR?: number; netPct?: number; costR?: number; peakR?: number };
/** `day` = the UTC day the setup belongs to (a rejection recorded when a daily candle closes carries the next day's first instant in `t`). */
export type Skip = { sym: string; t: number; dir: "LONG" | "SHORT" | "NONE"; reason: string; detail: string; day?: number };
export type Out = { type: "signal"; sig: Sig } | { type: "skip"; skip: Skip } | { type: "day"; day: number; open: number; bias: 1 | -1 | 0 };
/** Trades of one minute in time order (prices), or null when no finer data exists. */
export type Resolver = (sym: string, minute: number) => number[] | null;
const iso = (t: number) => new Date(t).toISOString().slice(0, 16).replace("T", " ");
const nm = (d: 1 | -1) => (d === 1 ? "LONG" : "SHORT") as "LONG" | "SHORT";

/** Daily candle delivery from the two last CLOSED daily candles. 1 = bullish expansion expected, -1 = bearish, 0 = unclear (no trade). */
export function dailyBias(p: DayBar, pp: DayBar): { bias: 1 | -1 | 0; text: string } {
  if (p.c > pp.h) return { bias: 1, text: `Bullish: the previous daily candle closed at ${p.c}, above the prior day's High ${pp.h} (range break and continuation)` };
  if (p.c < pp.l) return { bias: -1, text: `Bearish: the previous daily candle closed at ${p.c}, below the prior day's Low ${pp.l} (range break and continuation)` };
  const lo = p.l < pp.l, hi = p.h > pp.h;
  if (lo && !hi) return { bias: 1, text: `Bullish: the previous daily candle took the prior day's Low ${pp.l} (to ${p.l}) and closed back inside the range at ${p.c} (range break and return)` };
  if (hi && !lo) return { bias: -1, text: `Bearish: the previous daily candle took the prior day's High ${pp.h} (to ${p.h}) and closed back inside the range at ${p.c} (range break and return)` };
  return { bias: 0, text: lo && hi ? `Unclear: the previous daily candle took both the prior High ${pp.h} and Low ${pp.l} and closed inside the range at ${p.c}` : `Range-bound: the previous daily candle stayed inside the prior day's range ${pp.l}–${pp.h} (inside day)` };
}
/** Result in R after modelled costs: limit entry and limit target pay the maker fee; a stop is a market order (taker fee + slippage + one tick of spread). Plan-54 enters at market after the 1m confirmation, so its entry pays the market cost too. */
export function resultR(entry: number, stop: number, exit: number, s: 1 | -1, tp: boolean, tick: number, marketEntry = false) {
  const risk = Math.abs(entry - stop), move = s * (exit - entry), costPct = (marketEntry ? RULES.taker + RULES.slip + tick / entry : RULES.maker) + (tp ? RULES.maker : RULES.taker + RULES.slip + tick / exit), cost = (costPct * entry) / risk, gross = move / risk;
  return { gross, cost, net: gross - cost, pct: (move / entry - costPct) * 100 };
}
/** Is there a three-candle Fair Value Gap of this direction completed inside [from, to]? */
export function hasFvg(B: Bar[], dir: 1 | -1, from: number, to: number) {
  for (let j = Math.max(2, from + 2); j <= to; j++) { const a = B[j - 2]!, c = B[j]!; if (dir === 1 ? a.h < c.l : a.l > c.h) return true; }
  return false;
}
type Acc = { lo: number; hi: number; from: number; to: number; i: number };
type St = { acc: Acc; ext: number; extI: number; sweepT: number; first: number; firstT: number; updates: number; lvl: number; lvlT: number };
/** Plan-54: a complete 5m setup waiting for price to reach the Extreme Order Block and for the 1-minute confirmation. Not a signal until the entry exists. */
type Setup = { g: Sig; base: string; touchT?: number; ext: number; extI: number; weak: number; pending?: { lvl: number; lvlT: number; closeT: number; close: number; bodyX: string; share: number; fvg: boolean; strong: boolean } };
type Ctx = { day: number; open: number; bias: 1 | -1 | 0; biasText: string; p: DayBar; startI: number; after: number; acc: Acc | null; st: St | null; done: boolean; seenAcc: boolean };

export class EtmEngine {
  b5: Bar[] = []; m1: Bar[] = []; days: DayBar[] = []; sigs: Sig[] = []; setups: Setup[] = [];
  private a5: { b: Bar; n: number } | undefined; private last: Candle | undefined; private cur: DayBar | undefined; private ctx: Ctx | null = null; private trs: number[] = []; private trSum = 0;
  constructor(readonly sym: string, readonly tick: number, readonly from: number, readonly to: number, readonly emit: (e: Out) => void, readonly resolver: Resolver = () => null, /** Plan-54: enter only after a closed 1-minute confirmation at the Extreme Order Block (false = Plan-53 limit entry). */ readonly m1Confirm = false) {}
  private px(x: number, up: boolean) { return +((up ? Math.ceil(x / this.tick - 1e-9) : Math.floor(x / this.tick + 1e-9)) * this.tick).toPrecision(12); }
  private armed(t: number) { return t >= this.from && t < this.to; }
  /** Plan-53 (frozen) records a rejection by its timestamp; Plan-54 records it by the day it belongs to, so the last day's close is kept and the day before the period is not. */
  private skip(t: number, dir: 1 | -1 | 0, reason: string, detail: string, day = this.ctx?.day ?? Math.floor(t / DAY) * DAY) { if (this.m1Confirm ? this.armed(day) : this.armed(t)) this.emit({ type: "skip", skip: { sym: this.sym, t, dir: dir === 0 ? "NONE" : nm(dir), reason, detail, day } }); }

  onCandle(k: Candle) {
    if (this.last && k.t !== this.last.t + M1) this.gap(k.t);
    this.last = k;
    const d = Math.floor(k.t / DAY) * DAY;
    if (!this.cur || this.cur.t !== d) this.newDay(k, d);
    for (const g of [...this.sigs]) this.track(g, k);
    if (this.m1Confirm) { this.m1.push(k); for (const u of [...this.setups]) this.confirm(u, k, this.m1.length - 1); }
    const c = this.cur!; c.n++; if (k.h > c.h) c.h = k.h; if (k.l < c.l) c.l = k.l; c.c = k.c;
    const o = Math.floor(k.t / M5) * M5, a = this.a5;
    if (a && a.b.t === o) { const b = a.b; if (k.h > b.h) b.h = k.h; if (k.l < b.l) b.l = k.l; b.c = k.c; b.q += k.q; b.tb += k.tb; a.n++; } else this.a5 = { b: { ...k, t: o }, n: 1 };
    if ((k.t + M1) % M5 === 0) { const x = this.a5!; this.a5 = undefined; if (x.n === 5) this.close5(x.b, k.t + M1); }
  }
  /** A new UTC day: the finished daily candle is only now usable; the Daily Open is the first trade price of the day. */
  private newDay(k: Candle, d: number) {
    if (this.cur) { this.endDay(k.t); this.days.push(this.cur); if (this.days.length > RULES.liqDays + 5) this.days.shift(); }
    this.cur = { t: d, o: k.o, h: -Infinity, l: Infinity, c: k.o, n: k.t === d ? 0 : -1e9 };
    const p = this.days[this.days.length - 1], pp = this.days[this.days.length - 2];
    if (k.t !== d || !p || !pp || p.t !== d - DAY || pp.t !== d - 2 * DAY || p.n !== 1440 || pp.n !== 1440) { this.ctx = null; this.skip(k.t, 0, "Historical data incomplete", `The day ${iso(d).slice(0, 10)} or one of the two daily candles before it is not complete; no bias was formed and no setup was evaluated`); return; }
    const b = dailyBias(p, pp);
    this.ctx = { day: d, open: k.o, bias: b.bias, biasText: b.text, p, startI: -1, after: -1, acc: null, st: null, done: false, seenAcc: false };
    if (this.armed(d)) this.emit({ type: "day", day: d, open: k.o, bias: b.bias });
    if (!b.bias) this.skip(d, 0, "Daily delivery unclear", `${b.text}; Daily Open ${k.o}. No direction was forced and no setup was evaluated this day`);
  }
  private sweepText(x: Ctx, st: St) { return `${x.bias === 1 ? "sell-side" : "buy-side"} liquidity sweep ${x.bias === 1 ? "below" : "above"} the accumulation ${st.acc.lo}–${st.acc.hi} to ${st.ext} (5m candle ${iso(st.sweepT)}${st.updates ? `, ${st.updates} further push(es) after the first at ${iso(st.firstT)}` : ""})`; }
  /** The daily candle has closed: whatever did not complete is recorded with the step it stopped at. */
  private endDay(t: number) {
    const x = this.ctx; if (!x || !x.bias || x.done) return;
    const side = x.bias === 1 ? "underneath" : "above";
    if (x.st) this.skip(t, x.bias, "No shift into expansion", `Failed expansion attempt: ${this.sweepText(x, x.st)}, but no 5m close ${x.bias === 1 ? "above" : "below"} the structure level ${x.st.lvl} before the daily candle closed`);
    else if (x.acc) this.skip(t, x.bias, "Accumulation never swept", `Accumulation ${x.acc.lo}–${x.acc.hi} (${iso(x.acc.from)}–${iso(x.acc.to)}) formed, but its ${x.bias === 1 ? "low" : "high"} was not swept before the daily candle closed; Daily Open ${x.open}`);
    else if (!x.seenAcc) this.skip(t, x.bias, "No accumulation after the Daily Open", `No ${RULES.accBars}-candle 5m range of at most ${RULES.accMult}× the average 5m true range formed ${side} the Daily Open ${x.open} this day; ${x.biasText}`);
  }
  /** Candles are missing: nothing is filled in. The day is dropped and an open signal cannot be followed honestly. */
  private gap(t: number) {
    if (this.ctx?.bias && !this.ctx.done) this.skip(t, this.ctx.bias, "Historical data incomplete", `Candles missing before ${iso(t)}; the day's setup was dropped`);
    this.ctx = null; this.a5 = undefined; this.b5 = []; this.m1 = []; this.trs = []; this.trSum = 0; if (this.cur) this.cur.n = -1e9;
    for (const u of [...this.setups]) this.drop(u, t, "Historical data incomplete", `Candles missing before ${iso(t)}; the setup waiting at the Extreme Order Block was dropped`);
    for (const g of [...this.sigs]) this.finish(g, g.fill === undefined ? "INVALIDATED" : "AMBIGUOUS", t, undefined, `Candles are missing before ${iso(t)}; the ${g.fill === undefined ? "waiting order was cancelled" : "outcome cannot be established"}`);
  }
  /** Last confirmed 5m swing high (LONG) / swing low (SHORT) strictly before the sweep extreme, known from closed candles at index i. */
  private findSwing(dir: 1 | -1, extI: number, i: number, B: Bar[] = this.b5, n: number = RULES.swing, look: number = RULES.swingLookback): { lvl: number; t: number } | null {
    for (let p = Math.min(extI - 1, i - n); p >= Math.max(n, extI - look); p--) {
      const v = dir === 1 ? B[p]!.h : -B[p]!.l; let ok = true;
      for (let j = 1; j <= n && ok; j++) { const a = B[p - j]!, c = B[p + j]!; if ((dir === 1 ? a.h : -a.l) >= v || (dir === 1 ? c.h : -c.l) >= v) ok = false; }
      if (ok) return { lvl: dir === 1 ? B[p]!.h : B[p]!.l, t: B[p]!.t };
    }
    return null;
  }
  private close5(b: Bar, now: number) {
    const B = this.b5, prev = B[B.length - 1]; B.push(b); const i = B.length - 1;
    const tr = prev ? Math.max(b.h - b.l, Math.abs(b.h - prev.c), Math.abs(b.l - prev.c)) : b.h - b.l; this.trs.push(tr); this.trSum += tr; if (this.trs.length > RULES.trLen) this.trSum -= this.trs.shift()!;
    const x = this.ctx; if (!x || b.t < x.day) return;
    if (x.startI < 0) x.startI = i;
    if (!x.bias || x.done || !this.armed(now) || this.trs.length < RULES.trLen) return;
    const dir = x.bias, ex = dir === 1 ? b.l : b.h, beyond = (p: number, lv: number) => (dir === 1 ? p < lv : p > lv), avgTr = this.trSum / RULES.trLen;
    if (x.st) {
      const st = x.st;
      if (beyond(ex, st.ext)) { st.ext = ex; st.extI = i; st.sweepT = b.t; st.updates++; const sw = this.findSwing(dir, i, i); if (sw) { st.lvl = sw.lvl; st.lvlT = sw.t; } }
      this.shift(x, st, i, b, now);
    } else if (x.acc && beyond(ex, dir === 1 ? x.acc.lo : x.acc.hi)) {
      const a = x.acc, mid = (a.lo + a.hi) / 2; x.acc = null; x.after = i;
      if (!(dir * (x.open - mid) > 0)) this.skip(now, dir, "Accumulation on the wrong side of the Daily Open", `Violates the ${dir === 1 ? "bullish lower-wick" : "bearish upper-wick"} entry thesis: the accumulation ${a.lo}–${a.hi} (${iso(a.from)}–${iso(a.to)}) formed ${dir === 1 ? "above" : "below"} the Daily Open ${x.open} instead of ${dir === 1 ? "underneath" : "above"} it; its ${dir === 1 ? "low" : "high"} was swept to ${ex} at ${iso(b.t)} and the setup was not accepted`);
      else { const sw = this.findSwing(dir, i, i);
        if (!sw) this.skip(now, dir, "No structure level to break", `No confirmed 5m swing ${dir === 1 ? "high" : "low"} in the ${RULES.swingLookback} candles before the sweep of the accumulation ${a.lo}–${a.hi} to ${ex} at ${iso(b.t)}`);
        else { x.st = { acc: a, ext: ex, extI: i, sweepT: b.t, first: ex, firstT: b.t, updates: 0, lvl: sw.lvl, lvlT: sw.t }; this.shift(x, x.st, i, b, now); } }
    }
    if (x.st || x.done) return;
    const from = i - RULES.accBars + 1;
    if (from >= Math.max(x.startI, x.after + 1)) {
      let hi = -Infinity, lo = Infinity; for (let j = from; j <= i; j++) { if (B[j]!.h > hi) hi = B[j]!.h; if (B[j]!.l < lo) lo = B[j]!.l; }
      if (hi - lo <= RULES.accMult * avgTr) { x.acc = { lo, hi, from: B[from]!.t, to: now, i }; x.seenAcc = true; }
    }
  }
  /** Transition from manipulation into expansion: a 5m close beyond the structure level. Then the Extreme Order Block is validated, or the setup is rejected with its reason. */
  private shift(x: Ctx, st: St, i: number, b: Bar, now: number) {
    const dir = x.bias as 1 | -1, B = this.b5;
    if (!(dir * (b.c - st.lvl) > 0)) {
      if (i - st.extI >= RULES.bosBars) { this.skip(now, dir, "No shift into expansion", `Failed expansion attempt: ${this.sweepText(x, st)}, but no 5m close ${dir === 1 ? "above" : "below"} the structure level ${st.lvl} within ${RULES.bosBars} candles`); x.st = null; x.after = i; }
      return;
    }
    x.st = null; x.after = i;
    const reject = (reason: string, detail: string) => this.skip(now, dir, reason, `${detail}; ${this.sweepText(x, st)}; structure break: 5m close ${b.c} ${dir === 1 ? "above" : "below"} ${st.lvl} at ${iso(now)}`);
    const body = Math.abs(b.c - b.o), range = b.h - b.l; let avg = NaN;
    if (i >= RULES.dispLen) { let s = 0; for (let j = i - RULES.dispLen; j < i; j++) s += Math.abs(B[j]!.c - B[j]!.o); avg = s / RULES.dispLen; }
    const strong = dir * (b.c - b.o) > 0 && range > 0 && body / range >= RULES.dispShare && body >= RULES.dispMult * avg, gapInLeg = hasFvg(B, dir, st.extI, i);
    const disp = `break candle body ${Number.isNaN(avg) ? "n/a" : (body / avg).toFixed(2)}× the 20-candle average, ${range > 0 ? ((body / range) * 100).toFixed(0) : 0}% of its range; Fair Value Gap in the leg: ${gapInLeg ? "yes" : "no"}`;
    if (!strong && !gapInLeg) return reject("Structure break without a decisive move", `The Order Block did not cause a strong directional move (${disp})`);
    let ob = -1; for (let j = st.extI; j >= Math.max(0, st.extI - RULES.obLookback + 1); j--) { const c = B[j]!; if (dir * (c.c - c.o) < 0) { ob = j; break; } }
    if (ob < 0) return reject("No valid Extreme Order Block", `No ${dir === 1 ? "down-close" : "up-close"} 5m candle at or within ${RULES.obLookback} candles before the sweep extreme`);
    const O = B[ob]!, near = dir === 1 ? O.h : O.l, far = dir === 1 ? Math.min(O.l, st.ext) : Math.max(O.h, st.ext), entry = near;
    let left = -1; for (let j = ob + 1; j <= i; j++) { const c = B[j]!; if (left < 0) { if (dir * (c.c - near) > 0) left = j; } else if (dir === 1 ? c.l <= near : c.h >= near) return reject("Extreme Order Block already mitigated", `Price left the Order Block ${Math.min(O.l, O.h)}–${Math.max(O.l, O.h)} (${iso(O.t)}) and traded back into it at ${iso(c.t)} before the structure break`); }
    if (!(dir * (b.c - entry) > 0)) return reject("Price has not left the Extreme Order Block", `The break candle closed at ${b.c}, not ${dir === 1 ? "above" : "below"} the Order Block edge ${entry}`);
    if (!(dir * (x.open - entry) > 0)) return reject("Entry on the wrong side of the Daily Open", `The Extreme Order Block edge ${entry} is ${dir === 1 ? "above" : "below"} the Daily Open ${x.open}: not a ${dir === 1 ? "lower-wick" : "upper-wick"} entry`);
    // Inducement: weak Order Blocks left inside the leg, between the Extreme OB and the current price. Price must run through them to reach the Extreme OB.
    const weak: Bar[] = []; for (let j = Math.max(ob, st.extI) + 1; j < i; j++) { const c = B[j]!; if (dir * (c.c - c.o) < 0 && (dir === 1 ? c.l > entry : c.h < entry)) weak.push(c); }
    if (!weak.length) return reject("No inducement in front of the Extreme Order Block", `No weak Order Block was left between the Extreme Order Block edge ${entry} and the price ${b.c}; an entry on the Extreme OB touch alone is not taken`);
    const ind = weak.reduce((a, c) => (dir === 1 ? (c.l < a.l ? c : a) : c.h > a.h ? c : a));
    const stop = dir === 1 ? this.px(far - Math.max(this.tick, far * RULES.bufferPct), false) : this.px(far + Math.max(this.tick, far * RULES.bufferPct), true), risk = dir * (entry - stop);
    if (!(risk > 0) || risk / entry < RULES.minRiskPct) return reject("Stop inside the trading costs", `Entry ${entry} is ${risk > 0 ? ((risk / entry) * 100).toFixed(3) : "0"}% from the Stop Loss ${stop} (minimum ${RULES.minRiskPct * 100}%); the stop was not widened or tightened to fit`);
    // Liquidity target: the previous day's High/Low if not yet taken today, else the nearest untaken daily High/Low of the last 20 days.
    const cur = this.cur!, taken = dir === 1 ? Math.max(cur.h, b.c) : Math.min(cur.l, b.c), p = x.p, pdx = dir === 1 ? p.h : p.l; let target = NaN, basis = "";
    if (dir * (pdx - taken) > 0) { target = pdx; basis = `previous day's ${dir === 1 ? "High" : "Low"} ${pdx} (${iso(p.t).slice(0, 10)}), not yet taken today`; }
    else { for (const d of this.days.slice(-RULES.liqDays)) { const v = dir === 1 ? d.h : d.l; if (d.n === 1440 && dir * (v - taken) > 0 && (Number.isNaN(target) || dir * (v - target) < 0)) { target = v; basis = `nearest untaken daily ${dir === 1 ? "High" : "Low"} ${v} (${iso(d.t).slice(0, 10)}); the previous day's ${dir === 1 ? "High" : "Low"} ${pdx} was already taken today`; } } }
    if (Number.isNaN(target)) return reject("No objective liquidity target", `Flagged for audit: no untaken daily ${dir === 1 ? "High" : "Low"} in the last ${RULES.liqDays} days ${dir === 1 ? "above" : "below"} today's ${dir === 1 ? "high" : "low"} ${taken}; no target was invented`);
    const rr = (dir * (target - entry)) / risk;
    if (rr < RULES.minRR) return reject("Liquidity target too close", `The ${basis} is only ${rr.toFixed(2)}R from the entry ${entry} (stop ${stop}); a farther target was not invented`);
    const t = new Date(now).toISOString(), side = dir === 1 ? "bullish" : "bearish", obZone = `${Math.min(near, far)}–${Math.max(near, far)}`;
    const manipulation = `${dir === 1 ? "Lower" : "Upper"}-wick manipulation: price left the accumulation ${st.acc.lo}–${st.acc.hi} ${dir === 1 ? "downward" : "upward"} to ${st.ext}, ${((Math.abs(x.open - st.ext) / x.open) * 100).toFixed(2)}% ${dir === 1 ? "below" : "above"} the Daily Open ${x.open}${st.updates ? ` (${st.updates} further push(es) after the first sweep at ${st.first})` : ""}`;
    const inducement = `Weak ${side} Order Block ${ind.l}–${ind.h} (5m candle ${iso(ind.t)})${weak.length > 1 ? `, nearest of ${weak.length}` : ""} between the price and the Extreme OB; liquidity ${dir === 1 ? "below" : "above"} it at ${dir === 1 ? ind.l : ind.h} must be swept before the Extreme OB entry`;
    const obValidation = `Last ${dir === 1 ? "down-close" : "up-close"} 5m candle ${ob === st.extI ? "that made" : "before"} the sweep extreme; it preceded the move that closed ${dir === 1 ? "above" : "below"} the structure level ${st.lvl} (swing of ${iso(st.lvlT)}); ${strong ? "strong break candle" : "Fair Value Gap left in the leg"} (${disp}); unmitigated since price left it`;
    const sig: Sig = { id: `ETM-${this.sym.replace("USDT", "")}-${t.slice(0, 10).replace(/-/g, "")}${t.slice(11, 16).replace(":", "")}-${dir === 1 ? "L" : "S"}`, sym: this.sym, dir: nm(dir), s: dir, t: now, day: x.day, dailyOpen: x.open, dayHigh: cur.h, dayLow: cur.l, prevHigh: p.h, prevLow: p.l, bias: x.biasText,
      thesis: dir === 1 ? "Bullish expansion: lower wick forms underneath the Daily Open, then price expands up" : "Bearish expansion: upper wick forms above the Daily Open, then price expands down",
      accLow: st.acc.lo, accHigh: st.acc.hi, accFrom: st.acc.from, accTo: st.acc.to, manipulation, sweepPrice: st.ext, sweepT: st.sweepT, bosLevel: st.lvl, bosT: now, indLow: ind.l, indHigh: ind.h, inducement, obLow: Math.min(near, far), obHigh: Math.max(near, far), obT: O.t, obValidation, targetBasis: basis,
      details: { first_sweep_price: st.first, first_sweep_time: st.firstT, sweep_updates: st.updates, structure_level_time: st.lvlT, break_close: b.c, weak_obs: weak.length, risk_pct: +((risk / entry) * 100).toFixed(3), order_expires: x.day + DAY, wick_pct: +((Math.abs(x.open - st.ext) / x.open) * 100).toFixed(3) },
      entry, stop, target, rr: +rr.toFixed(4), status: "ACTIVE", reached: false, expires: x.day + DAY,
      why: "" };
    const base = `${x.biasText}. Daily Open ${x.open}. Accumulation ${st.acc.lo}–${st.acc.hi} (${iso(st.acc.from)}–${iso(st.acc.to)}) ${dir === 1 ? "underneath" : "above"} the Daily Open. ${manipulation}. Shift into ${side} expansion: 5m close ${b.c} ${dir === 1 ? "above" : "below"} ${st.lvl} at ${iso(now)}. Extreme Order Block ${obZone} (${iso(O.t)}): ${obValidation}. Inducement: ${inducement}.`;
    x.done = true;
    if (this.m1Confirm) { this.setups.push({ g: sig, base, ext: NaN, extI: -1, weak: 0 }); return; }
    sig.why = `${base} Limit entry at the Extreme OB edge ${entry}; Stop Loss ${stop} just beyond the Order Block / sweep extreme ${far}; target = ${basis} (${rr.toFixed(2)}R).`;
    this.sigs.push(sig); this.emit({ type: "signal", sig });
  }
  /** Plan-54: a setup that never became an entry is recorded with the step it stopped at; it is never counted as a signal. */
  private drop(u: Setup, t: number, reason: string, detail: string) {
    const g = u.g, j = this.setups.indexOf(u); if (j >= 0) this.setups.splice(j, 1);
    this.skip(t, g.s, reason, `${detail}. 5m setup of ${iso(g.t)}: Extreme Order Block ${g.obLow}–${g.obHigh} (${iso(g.obT)}), edge ${g.entry}, invalidation ${g.stop}, target ${g.target}; inducement ${g.indLow}–${g.indHigh}${g.indTouched !== undefined ? ` reached ${iso(g.indTouched)}` : " not reached"}${u.touchT !== undefined ? `; Order Block reached ${iso(u.touchT)}, reaction extreme ${u.ext}` : ""}${u.weak ? `; ${u.weak} 1m close(s) beyond the 1m structure level without a decisive move` : ""}` , g.day);
  }
  /** Plan-54: follows a waiting 5m setup on closed 1-minute candles. Price must reach the Extreme Order Block, then a 1m candle must CLOSE beyond the last 1m swing with a decisive move; the entry is the next candle's open. */
  private confirm(u: Setup, k: Candle, i: number) {
    const g = u.g, s = g.s, M = this.m1, R = M1_RULES, edge = g.entry;
    if (k.t < g.t) return;
    if (u.pending) {
      const c = u.pending, entry = k.o, risk = s * (entry - g.stop), said = `1m confirmation candle closed at ${c.close} at ${iso(c.closeT)} (beyond the 1m structure level ${c.lvl}); the next open is ${entry}`;
      if (k.t >= g.expires) return this.drop(u, k.t, "No 1M confirmation at the Extreme Order Block", `The 1m confirmation candle closed together with the daily candle at ${iso(g.expires)} UTC; no entry is taken on the next day's candle`);
      if (!(risk > 0)) return this.drop(u, k.t, "Extreme Order Block failed before 1M confirmation", `${said}, already beyond the invalidation level ${g.stop}`);
      if (!(s * (g.dailyOpen - entry) > 0)) return this.drop(u, k.t, "1M entry on the wrong side of the Daily Open", `${said}, ${s === 1 ? "above" : "below"} the Daily Open ${g.dailyOpen}: not a ${s === 1 ? "lower-wick" : "upper-wick"} entry`);
      const rr = (s * (g.target - entry)) / risk;
      if (!(rr >= RULES.minRR)) return this.drop(u, k.t, "Liquidity target too close after 1M confirmation", `${said}; the target ${g.target} is only ${rr.toFixed(2)}R from that entry with the stop at ${g.stop} (minimum ${RULES.minRR}R). The stop was not tightened and no farther target was invented`);
      const t = new Date(k.t).toISOString(), cur = this.cur!, confirmation = `1M confirmation: price reached the Extreme Order Block at ${iso(u.touchT!)} and reacted from ${u.ext} (${iso(M[u.extI]!.t)}); the 1m candle closing at ${iso(c.closeT)} closed at ${c.close}, ${s === 1 ? "above" : "below"} the last 1m swing ${s === 1 ? "high" : "low"} ${c.lvl} (${iso(c.lvlT)}) and back outside the Order Block edge ${edge} — ${c.strong ? "decisive candle" : "Fair Value Gap left in the 1m leg"} (body ${c.bodyX}× the 20-candle average, ${c.share}% of its range; 1m Fair Value Gap: ${c.fvg ? "yes" : "no"})`;
      g.details = { ...g.details, setup_time: g.t, ob_edge: edge, setup_rr: g.rr, ob_touch_time: u.touchT!, m1_extreme: u.ext, m1_extreme_time: M[u.extI]!.t, m1_level: c.lvl, m1_level_time: c.lvlT, m1_confirm_close: c.close, m1_confirm_close_time: c.closeT, m1_confirm: confirmation, m1_weak_breaks: u.weak, risk_pct: +((risk / entry) * 100).toFixed(3) };
      g.id = `ETM1-${this.sym.replace("USDT", "")}-${t.slice(0, 10).replace(/-/g, "")}${t.slice(11, 16).replace(":", "")}-${s === 1 ? "L" : "S"}`; g.t = k.t; g.entry = entry; g.rr = +rr.toFixed(4); g.fill = entry; g.filledAt = k.t; g.reached = true; g.peakR = 0; g.dayHigh = cur.h; g.dayLow = cur.l;
      g.ftb = `Inducement swept${g.indTouched !== undefined ? ` (first reached ${iso(g.indTouched)})` : ""}, the Extreme Order Block was reached at ${iso(u.touchT!)}, and the 1m confirmation closed at ${iso(c.closeT)}`;
      g.why = `${u.base} ${confirmation}. Market entry at the next 1m open ${entry} (${iso(k.t)} UTC), after the confirmation candle had closed; Stop Loss ${g.stop} just beyond the Order Block / sweep extreme; target = ${g.targetBasis} (planned ${rr.toFixed(2)}R from the actual entry).`;
      this.setups.splice(this.setups.indexOf(u), 1); this.sigs.push(g); this.emit({ type: "signal", sig: g });
      return this.track(g, k);
    }
    if (k.t >= g.expires) return this.drop(u, k.t, u.touchT !== undefined ? "No 1M confirmation at the Extreme Order Block" : g.indTouched !== undefined ? "False inducement: price turned before the Extreme OB" : "Price never came back to the inducement level",
      u.touchT !== undefined ? `Price reached the Extreme Order Block, but no 1m candle closed beyond a 1m structure level with a decisive move before the daily candle closed at ${iso(g.expires)} UTC; no entry was taken` : `Price did not reach the Extreme Order Block before the daily candle closed at ${iso(g.expires)} UTC`);
    const tpHit = s === 1 ? k.h >= g.target : k.l <= g.target, slHit = s === 1 ? k.l <= g.stop : k.h >= g.stop, touched = s === 1 ? k.l <= edge : k.h >= edge, ex = s === 1 ? k.l : k.h;
    if (g.indTouched === undefined && (s === 1 ? k.l <= g.indHigh : k.h >= g.indLow)) g.indTouched = k.t;
    if (u.touchT === undefined) {
      if (tpHit && !touched) return this.drop(u, k.t + M1, "Target reached before an entry", `Price ran to the target ${g.target} at ${iso(k.t)} without returning to the Extreme Order Block`);
      if (!touched) return;
      u.touchT = k.t; u.ext = ex; u.extI = i; g.reached = true;
    } else if (s * (ex - u.ext) < 0) { u.ext = ex; u.extI = i; }
    if (slHit) return this.drop(u, k.t + M1, "Extreme Order Block failed before 1M confirmation", `Price traded through the invalidation level ${g.stop} at ${iso(k.t)} before any 1m confirmation; the setup is invalidated and no entry was taken`);
    if (tpHit) return this.drop(u, k.t + M1, "Target reached before an entry", `Price reached the target ${g.target} at ${iso(k.t)} before a 1m confirmation existed`);
    const sw = this.findSwing(s, u.extI, i, M, R.swing, R.swingLookback);
    if (!sw || !(s * (k.c - sw.lvl) > 0 && s * (k.c - edge) > 0 && s * (k.c - k.o) > 0)) return;
    const body = Math.abs(k.c - k.o), range = k.h - k.l; let avg = NaN;
    if (i >= R.dispLen) { let a = 0; for (let j = i - R.dispLen; j < i; j++) a += Math.abs(M[j]!.c - M[j]!.o); avg = a / R.dispLen; }
    const strong = range > 0 && body / range >= R.dispShare && body >= R.dispMult * avg, fvg = hasFvg(M, s, u.extI, i);
    if (!strong && !fvg) { u.weak++; return; }
    u.pending = { lvl: sw.lvl, lvlT: sw.t, closeT: k.t + M1, close: k.c, bodyX: Number.isNaN(avg) || !(avg > 0) ? "n/a" : (body / avg).toFixed(2), share: range > 0 ? Math.round((body / range) * 100) : 0, fvg, strong };
  }

  private finish(g: Sig, status: Status, t: number, exit: number | undefined, reason: string) {
    g.status = status; g.exitT = t; g.exitReason = reason;
    if (exit !== undefined && g.fill !== undefined) { const r = resultR(g.fill, g.stop, exit, g.s, status === "TP HIT", this.tick, this.m1Confirm); g.exitPrice = exit; g.grossR = r.gross; g.netR = r.net; g.netPct = r.pct; g.costR = r.cost; if (status === "TP HIT") g.peakR = r.gross; }
    if (this.m1Confirm) { /* set at the entry */ } else if (g.fill === undefined) g.ftb = g.indTouched !== undefined ? `False inducement for this setup: price reached the weak Order Block at ${iso(g.indTouched)} and turned without ${g.reached ? "trading through" : "reaching"} the Extreme Order Block` : "Price never came back to the inducement level";
    else g.ftb = `Inducement swept${g.indTouched !== undefined ? ` (first reached ${iso(g.indTouched)})` : ""}, then the Extreme Order Block was reached at ${iso(g.filledAt!)}`;
    const j = this.sigs.indexOf(g); if (j >= 0) this.sigs.splice(j, 1);
  }
  /** Follows one open signal on one 1-minute candle. A limit entry fills only when price trades one tick through it. */
  private track(g: Sig, k: Candle) {
    const s = g.s, end = k.t + M1, through = +(g.entry - s * this.tick).toPrecision(12);
    if (k.t < g.t) return;
    const tpHit = s === 1 ? k.h >= g.target : k.l <= g.target, slHit = s === 1 ? k.l <= g.stop : k.h >= g.stop;
    if (g.fill === undefined) {
      if (k.t >= g.expires) return this.finish(g, "MISSED ENTRY", k.t, undefined, `Entry ${g.reached ? "was touched but not traded through" : "was not reached"} before the daily candle closed at ${iso(g.expires)} UTC; the order was cancelled`);
      if (g.indTouched === undefined && (s === 1 ? k.l <= g.indHigh : k.h >= g.indLow)) g.indTouched = k.t;
      const touched = s === 1 ? k.l <= g.entry : k.h >= g.entry, filled = s === 1 ? k.l <= through : k.h >= through;
      if (touched) g.reached = true;
      if (tpHit && filled) return this.fine(g, k);
      if (tpHit) return this.finish(g, "MISSED ENTRY", end, undefined, `Price reached the target ${g.target} without ${g.reached ? "trading through" : "returning to"} the Extreme Order Block entry`);
      if (!filled) return;
      g.fill = g.entry; g.filledAt = k.t; g.peakR = 0;
      if (slHit) return this.finish(g, "SL HIT", end, g.stop, "Stop Loss reached in the same minute as the entry");
      return;
    }
    if (tpHit && slHit) return this.fine(g, k);
    if (tpHit) return this.finish(g, "TP HIT", end, g.target, "Liquidity target reached");
    if (slHit) return this.finish(g, "SL HIT", end, g.stop, "Stop Loss reached");
    const fav = (s * ((s === 1 ? k.h : k.l) - g.fill)) / Math.abs(g.fill - g.stop); if (fav > (g.peakR ?? 0)) g.peakR = fav;
  }
  /** One minute holds two levels: read the real trade sequence; without it the signal is AMBIGUOUS. */
  private fine(g: Sig, k: Candle) {
    const trades = this.resolver(this.sym, k.t), s = g.s, end = k.t + M1, through = +(g.entry - s * this.tick).toPrecision(12);
    if (!trades) return this.finish(g, "AMBIGUOUS", end, undefined, `${g.fill === undefined ? "Entry and target" : "Target and Stop Loss"} were both inside the 1-minute candle of ${iso(k.t)} and no finer data could order them`);
    const note = " (order of the levels inside one minute taken from Binance's trade-by-trade archive)";
    for (const p of trades) {
      if (g.fill === undefined) { if (s * (p - g.target) >= 0) return this.finish(g, "MISSED ENTRY", end, undefined, `Price reached the target ${g.target} before the entry${note}`); if (s * (p - through) <= 0) { g.fill = g.entry; g.filledAt = k.t; g.reached = true; g.peakR = 0; } }
      if (g.fill !== undefined) { if (s * (p - g.stop) <= 0) return this.finish(g, "SL HIT", end, g.stop, `Stop Loss reached${note}`); if (s * (p - g.target) >= 0) return this.finish(g, "TP HIT", end, g.target, `Liquidity target reached${note}`); }
    }
  }
}
