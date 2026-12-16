// Plan-51 — RESEARCH ONLY, SIGNALS ONLY. ICT Candle Range Theory (CRT) + CISD, as fixed objective rules (owner's brief: Plan-51.txt).
// Custom 4h anchor candle 21:00–01:00 UTC = CRT range; 3m = sweep, CISD and entry array; 5m = alignment; 1m = entry and outcome tracking.
// Everything is decided on closed candles only; nothing here can place an order, read an account or send a message.
import type { Candle } from "../plan-44/data";
export const M1 = 60_000, M3 = 180_000, M5 = 300_000, H1 = 3_600_000, DAY = 86_400_000;
export const SYMBOLS = ["NEARUSDT", "LINKUSDT"] as const;
/** Written once before the June–July run; change only as a new documented study. */
export const RULES = {
  anchorStartH: 21, anchorHours: 4,   // CRT anchor candle 21:00–01:00 UTC, built from 240 one-minute candles
  windowHours: 4,                     // priority window 01:00–05:00 UTC
  refLookback: 60,                    // 3m candles searched backwards for the last opposite-colour candle before the sweep
  cisdBars: 40,                       // 3m candles (2h) allowed between the latest sweep extreme and the CISD close
  dispLen: 20, dispMult: 1.5, dispShare: 0.5, // displacement: CISD candle body >= 1.5 x the average body of the 20 candles before it and >= 50% of its own range, or a Fair Value Gap in the leg
  bprLookback: 40,                    // 3m candles searched for an opposing FVG that balances (BPR) a leg FVG
  ote: 0.71,
  bufferPct: 0.0003,                  // Safe Stop Loss: 0.03% (at least one tick) beyond the sweep extreme
  minRiskPct: 0.001, maxRiskPct: 0.03,// execution guard: a stop closer than 0.1% is inside the trading costs
  rr: 3,
  maker: 0.0002, taker: 0.0005, slip: 0.0002,
} as const;
/** High-impact US releases inside the study period, from the published BLS schedule and the Fed's FOMC calendar (times in UTC). Nothing else is assumed. */
export const NEWS = [
  { t: Date.UTC(2026, 5, 5, 12, 30), name: "US Employment Situation (NFP)", before: 30, after: 30 }, { t: Date.UTC(2026, 5, 10, 12, 30), name: "US CPI", before: 30, after: 30 }, { t: Date.UTC(2026, 5, 17, 18, 0), name: "FOMC decision and press conference", before: 30, after: 90 },
  { t: Date.UTC(2026, 6, 2, 12, 30), name: "US Employment Situation (NFP)", before: 30, after: 30 }, { t: Date.UTC(2026, 6, 14, 12, 30), name: "US CPI", before: 30, after: 30 }, { t: Date.UTC(2026, 6, 29, 18, 0), name: "FOMC decision and press conference", before: 30, after: 90 },
] as const;
export const NEWS_FROM = Date.UTC(2026, 5, 1), NEWS_TO = Date.UTC(2026, 7, 1);
const iso = (t: number) => new Date(t).toISOString().slice(0, 16).replace("T", " ");
export function newsAt(t: number) {
  const e = NEWS.find((n) => t >= n.t - n.before * M1 && t <= n.t + n.after * M1);
  if (e) return `YES: ${e.name} at ${iso(e.t)} UTC`;
  return t >= NEWS_FROM && t < NEWS_TO ? "No (checked against US CPI, NFP and FOMC times)" : "Not checked (no verified calendar for this date)";
}
/** TP = Entry + rr × (Entry − Stop Loss); the same formula gives Entry − rr × (Stop Loss − Entry) for a SHORT. Rounded to the nearest valid price tick. */
export function fixedTarget(entry: number, stop: number, rr: number, tick: number) { return +(Math.round((entry + (entry - stop) * rr) / tick) * tick).toPrecision(12); }
export type Bar = Candle;
export type Status = "TP HIT" | "SL HIT" | "ACTIVE" | "MISSED ENTRY" | "INVALIDATED" | "AMBIGUOUS";
export type Win = "PRIORITY" | "OUTSIDE";
export type Sig = { id: string; sym: string; dir: "LONG" | "SHORT"; s: 1 | -1; t: number; crtDay: number; crtHigh: number; crtLow: number; sweepSide: "HIGH" | "LOW"; sweepPrice: number; sweepT: number; ref: string; cisdLevel: number; cisdPrice: number; cisdT: number;
  displacement: string; pd: string; validation: string; alignment: string; window: Win; news: string; details: Record<string, number | string>; entry: number; stop: number; target: number; rr: number; why: string; status: Status; reached: boolean; silent: boolean; expires: number;
  fill?: number; filledAt?: number; exitT?: number; exitPrice?: number; exitReason?: string; grossR?: number; netR?: number; netPct?: number; costR?: number };
export type Skip = { sym: string; t: number; dir: "LONG" | "SHORT" | "BOTH"; window: Win; reason: string; detail: string };
export type Out = { type: "signal"; sig: Sig } | { type: "skip"; skip: Skip } | { type: "crt"; day: number; high: number; low: number };
/** Trades of one minute in time order (prices), or null when no finer data exists. */
export type Resolver = (sym: string, minute: number) => number[] | null;
type Ref = { i: number; t: number; o: number; c: number };
type Side = { dir: 1 | -1; ext: number; extI: number; sweepT: number; first: number; firstT: number; updates: number; ref: Ref | null; wait?: { i: number; t: number; close: number; level: number; disp: string } };
type Crt = { day: number; high: number; low: number; exp: number };
export type Gap = { dir: 1 | -1; top: number; bottom: number; third: number };

/** Theoretical result in R after modelled costs: limit entry and limit target pay the maker fee; a stop is a market order (taker fee + slippage + one tick of spread). */
export function resultR(entry: number, stop: number, exit: number, s: 1 | -1, tp: boolean, tick: number) {
  const risk = Math.abs(entry - stop), move = s * (exit - entry), costPct = RULES.maker + (tp ? RULES.maker : RULES.taker + RULES.slip + tick / exit), cost = (costPct * entry) / risk, gross = move / risk;
  return { gross, cost, net: gross - cost, pct: (move / entry - costPct) * 100 };
}
/** Three-candle Fair Value Gaps of one direction whose middle candle is at or after `fromMid` and whose third candle is at or before `toThird`. */
export function fvgs(B: Bar[], dir: 1 | -1, fromMid: number, toThird: number): Gap[] {
  const out: Gap[] = [];
  for (let j = Math.max(2, fromMid + 1); j <= toThird; j++) {
    const a = B[j - 2]!, m = B[j - 1]!, c = B[j]!;
    if (dir === -1 && a.l > c.h && m.c < m.o) out.push({ dir, top: a.l, bottom: c.h, third: j });
    if (dir === 1 && a.h < c.l && m.c > m.o) out.push({ dir, top: c.l, bottom: a.h, third: j });
  }
  return out;
}
const nm = (d: 1 | -1) => (d === 1 ? "LONG" : "SHORT") as "LONG" | "SHORT";

export class CrtEngine {
  b3: Bar[] = []; b5: Bar[] = []; crt: Crt | null = null; sides = new Map<1 | -1, Side>(); done = new Map<1 | -1, number>(); sig: Sig | undefined;
  private a3: { b: Bar; n: number } | undefined; private a5: { b: Bar; n: number } | undefined; private anc: { start: number; n: number; h: number; l: number } | null = null; private last: Candle | undefined;
  constructor(readonly sym: string, readonly tick: number, readonly from: number, readonly to: number, readonly emit: (e: Out) => void, readonly resolver: Resolver = () => null) {}
  private px(x: number, up: boolean) { return +((up ? Math.ceil(x / this.tick - 1e-9) : Math.floor(x / this.tick + 1e-9)) * this.tick).toPrecision(12); }
  private near(x: number) { return +(Math.round(x / this.tick) * this.tick).toPrecision(12); }
  private armed(t: number) { return t >= this.from && t < this.to; }
  private win(t: number): Win { return this.crt && t <= this.crt.day + RULES.windowHours * H1 ? "PRIORITY" : "OUTSIDE"; }
  private skip(t: number, dir: 1 | -1 | 0, reason: string, detail: string) { if (this.armed(t)) this.emit({ type: "skip", skip: { sym: this.sym, t, dir: dir === 0 ? "BOTH" : nm(dir), window: this.win(t), reason, detail } }); }
  private rangeText() { const c = this.crt!; return `CRT range ${c.low}–${c.high} (21:00–01:00 UTC candle closed ${iso(c.day)})`; }
  private sweepText(st: Side) { return `${st.dir === -1 ? "CRT High" : "CRT Low"} sweep to ${st.ext} (3m candle ${iso(st.sweepT)}${st.updates ? `, ${st.updates} deeper sweep(s) after the first at ${iso(st.firstT)}` : ""})`; }

  onCandle(k: Candle) {
    if (this.last && k.t !== this.last.t + M1) this.gap(k.t);
    this.last = k;
    if (this.crt && k.t >= this.crt.exp) this.expire(k.t);
    if (this.sig) this.track(k);
    const start = Math.floor((k.t - RULES.anchorStartH * H1) / DAY) * DAY + RULES.anchorStartH * H1, close = start + RULES.anchorHours * H1;
    if (k.t < close) {
      if (this.anc?.start !== start) this.anc = { start, n: 0, h: -Infinity, l: Infinity };
      const a = this.anc; a.n++; if (k.h > a.h) a.h = k.h; if (k.l < a.l) a.l = k.l;
      if (k.t + M1 === close) {
        // The anchor candle has fully closed: only now do its High and Low exist.
        this.sides.clear(); this.done.clear();
        if (a.n === (RULES.anchorHours * H1) / M1) { this.crt = { day: close, high: a.h, low: a.l, exp: close + DAY - RULES.anchorHours * H1 }; if (this.armed(close)) this.emit({ type: "crt", day: close, high: a.h, low: a.l }); }
        else { this.crt = null; this.skip(close, 0, "Historical data incomplete", `The 21:00–01:00 UTC anchor candle closing ${iso(close)} has ${a.n} of 240 one-minute candles; no CRT range was recorded for this day`); }
        this.anc = null;
      }
    }
    const end = k.t + M1;
    for (const [ms, key] of [[M3, "a3"], [M5, "a5"]] as const) {
      const o = Math.floor(k.t / ms) * ms, cur = this[key];
      if (cur && cur.b.t === o) { const b = cur.b; if (k.h > b.h) b.h = k.h; if (k.l < b.l) b.l = k.l; b.c = k.c; b.q += k.q; b.tb += k.tb; cur.n++; } else this[key] = { b: { ...k, t: o }, n: 1 };
      if (end % ms === 0) { const d = this[key]!; this[key] = undefined; if (d.n === ms / M1) { if (ms === M3) this.close3(d.b, end); else this.b5.push(d.b); } }
    }
  }
  /** Candles are missing: nothing is filled in. Open setups are dropped and recorded; an open signal cannot be followed honestly. */
  private gap(t: number) {
    for (const [d, st] of this.sides) this.skip(t, d, "Historical data incomplete", `Candles missing before ${iso(t)}; the setup after the ${this.sweepText(st)} was dropped`);
    this.sides.clear(); this.done.clear(); this.crt = null; this.anc = null; this.a3 = this.a5 = undefined; this.b3 = []; this.b5 = [];
    const g = this.sig; if (g) this.finish(g, g.fill === undefined ? "INVALIDATED" : "AMBIGUOUS", t, undefined, `Candles are missing before ${iso(t)}; the ${g.fill === undefined ? "waiting order was cancelled" : "outcome cannot be established"}`);
  }
  /** 21:00 UTC: the next anchor candle starts forming, so this day's CRT range is no longer the active range. */
  private expire(t: number) {
    for (const [d, st] of this.sides) this.skip(t, d, "No CISD confirmation", `No 3m body close ${d === -1 ? "below" : "above"} the reference level ${st.ref?.c ?? "—"} after the ${this.sweepText(st)} before the day's range ended at ${iso(this.crt!.exp)}; ${this.rangeText()}`);
    this.sides.clear(); this.done.clear(); this.crt = null;
  }
  private findRef(dir: 1 | -1, before: number): Ref | null {
    const B = this.b3; // SHORT (high sweep): last down-close candle; LONG (low sweep): last up-close candle; strictly before the sweep candle
    for (let j = before - 1; j >= Math.max(0, before - RULES.refLookback); j--) { const c = B[j]!; if (dir * (c.c - c.o) < 0) return { i: j, t: c.t, o: c.o, c: c.c }; }
    return null;
  }
  private consume(st: Side) { this.done.set(st.dir, st.ext); this.sides.delete(st.dir); }

  private close3(b: Bar, now: number) {
    const B = this.b3; B.push(b); const i = B.length - 1, crt = this.crt;
    if (!crt || b.t < crt.day) return;
    for (const dir of [-1, 1] as const) {
      const ex = dir === -1 ? b.h : b.l, beyond = (x: number, lv: number) => (dir === -1 ? x > lv : x < lv);
      let st = this.sides.get(dir);
      if (st?.wait) {
        if (beyond(ex, st.ext)) { this.skip(now, dir, "Sweep extreme broken after CISD", `Price traded beyond the sweep extreme ${st.ext} one candle after the CISD close at ${iso(st.wait.t)}, before an entry array existed; ${this.rangeText()}`); this.consume(st); st = undefined; }
        else { this.arrays(st, i, b, now, true); continue; }
      }
      if (!st) {
        if (!beyond(ex, this.done.get(dir) ?? (dir === -1 ? crt.high : crt.low))) continue;
        st = { dir, ext: ex, extI: i, sweepT: b.t, first: ex, firstT: b.t, updates: 0, ref: this.findRef(dir, i) }; this.sides.set(dir, st);
      } else if (beyond(ex, st.ext)) { st.ext = ex; st.extI = i; st.sweepT = b.t; st.updates++; st.ref = this.findRef(dir, i); } // deeper sweep before CISD: the reference candle moves to the one before the latest sweep
      const ref = st.ref;
      if (!ref) { this.skip(now, dir, "No pre-sweep reference candle", `No ${dir === -1 ? "down-close (red)" : "up-close (green)"} 3m candle in the ${RULES.refLookback} candles before the ${this.sweepText(st)}`); this.consume(st); continue; }
      if (dir * (b.c - ref.c) > 0) {
        // CISD: a confirmed body close beyond the body close of the reference candle (a wick alone never counts)
        const body = Math.abs(b.c - b.o), range = b.h - b.l; let avg = NaN;
        if (i >= RULES.dispLen) { let s = 0; for (let j = i - RULES.dispLen; j < i; j++) s += Math.abs(B[j]!.c - B[j]!.o); avg = s / RULES.dispLen; }
        const strong = dir * (b.c - b.o) > 0 && range > 0 && body / range >= RULES.dispShare && body >= RULES.dispMult * avg, legGap = fvgs(B, dir, st.extI, i).length;
        const cisd = `3m candle ${iso(b.t)} closed at ${b.c}, ${dir === -1 ? "below" : "above"} the body close ${ref.c} of the ${dir === -1 ? "red" : "green"} candle of ${iso(ref.t)}`;
        const m = `CISD candle body ${Number.isNaN(avg) ? "n/a" : (body / avg).toFixed(2)}× the 20-candle average body, ${range > 0 ? ((body / range) * 100).toFixed(0) : 0}% of its range; ${legGap} Fair Value Gap(s) in the leg`;
        if (!strong && !legGap) { this.skip(now, dir, "CISD without displacement", `${cisd}, but the move was not impulsive: ${m} (needs a body ≥ ${RULES.dispMult}× the average and ≥ ${RULES.dispShare * 100}% of the range, or a Fair Value Gap in the leg); ${this.sweepText(st)}`); this.consume(st); continue; }
        st.wait = { i, t: b.t, close: b.c, level: ref.c, disp: `Confirmed: ${strong ? "strong CISD candle" : "Fair Value Gap left in the leg"} (${m})` };
        this.arrays(st, i, b, now, false);
      } else if (i - st.extI >= RULES.cisdBars) { this.skip(now, dir, "No CISD confirmation", `No 3m body close ${dir === -1 ? "below" : "above"} the reference level ${ref.c} within ${RULES.cisdBars} candles of the ${this.sweepText(st)}; wicks through the level do not count`); this.consume(st); }
    }
  }

  /** After a valid CISD: find the entry PD Array in the leg, apply the BPR filter, then the signal exists (or the setup is rejected with its reason). */
  private arrays(st: Side, i: number, b: Bar, now: number, second: boolean) {
    const dir = st.dir, B = this.b3, ref = st.ref!, w = st.wait!, crt = this.crt!, side = dir === -1 ? "bearish" : "bullish", notes: string[] = [];
    const stop = dir === -1 ? this.px(st.ext + Math.max(this.tick, st.ext * RULES.bufferPct), true) : this.px(st.ext - Math.max(this.tick, st.ext * RULES.bufferPct), false);
    const check = (entry: number, name: string) => {
      const risk = dir * (entry - stop);
      if (!(dir * (entry - b.c) < 0)) { notes.push(`${name}: entry ${entry} is not ${dir === -1 ? "above" : "below"} the current price ${b.c}`); return false; }
      if (!(risk > 0) || risk / entry < RULES.minRiskPct) { notes.push(`${name}: entry ${entry} is ${risk > 0 ? ((risk / entry) * 100).toFixed(3) : "0"}% from the Safe Stop Loss ${stop} (minimum ${RULES.minRiskPct * 100}%)`); return false; }
      if (risk / entry > RULES.maxRiskPct) { notes.push(`${name}: stop ${((risk / entry) * 100).toFixed(2)}% away (maximum ${RULES.maxRiskPct * 100}%)`); return false; }
      return true;
    };
    const opp = fvgs(B, dir === 1 ? -1 : 1, Math.max(0, i - RULES.bprLookback), i), lo = Math.min(ref.o, ref.c), hi = Math.max(ref.o, ref.c);
    type Pick = { type: string; entry: number; zone: string; valid: string; top?: number; bottom?: number };
    let pick: Pick | undefined; const clean: Gap[] = [], partial: Gap[] = [];
    for (const g of fvgs(B, dir, st.extI, i).reverse()) {
      const name = `3m ${side} FVG ${g.bottom}–${g.top} (completed ${iso(B[g.third]!.t + M3)})`, mid = (g.top + g.bottom) / 2;
      const bal = opp.find((o) => Math.min(o.top, g.top) > Math.max(o.bottom, g.bottom));
      if (bal) { notes.push(`${name}: disqualified, balanced by the opposing FVG ${bal.bottom}–${bal.top} (BPR)`); continue; }
      let reach = dir === -1 ? -Infinity : Infinity; for (let k = g.third + 1; k <= i; k++) reach = dir === -1 ? Math.max(reach, B[k]!.h) : Math.min(reach, B[k]!.l);
      const depth = dir === -1 ? reach : -reach, far = dir === -1 ? g.top : -g.bottom, nearE = dir === -1 ? g.bottom : -g.top, m = dir === -1 ? mid : -mid;
      if (depth >= far) { notes.push(`${name}: disqualified, already filled`); continue; }
      if (depth >= m) { notes.push(`${name}: disqualified, already mitigated past its midpoint`); continue; }
      (depth > nearE ? partial : clean).push(g);
    }
    for (const g of clean) { // Unicorn: a clean FVG that overlaps the breaker (the failed reference candle's body)
      const t = Math.min(g.top, hi), bt = Math.max(g.bottom, lo); if (!(t > bt)) continue;
      const entry = dir === -1 ? this.px(bt, true) : this.px(t, false);
      if (check(entry, "Unicorn")) { pick = { type: "Unicorn", entry, zone: `overlap ${bt}–${t} of the 3m ${side} FVG ${g.bottom}–${g.top} and the breaker body ${lo}–${hi}`, valid: `Clean FVG (untouched since it completed ${iso(B[g.third]!.t + M3)}), no opposing FVG overlaps it in ${RULES.bprLookback} candles (no BPR), and it overlaps the breaker`, top: g.top, bottom: g.bottom }; break; }
    }
    if (!pick) for (const g of clean) {
      const entry = dir === -1 ? this.px(g.bottom, true) : this.px(g.top, false);
      if (check(entry, "FVG")) { pick = { type: "FVG", entry, zone: `3m ${side} FVG ${g.bottom}–${g.top}, entry at its near edge`, valid: `Clean FVG: untouched since it completed ${iso(B[g.third]!.t + M3)}; no opposing FVG overlaps it in ${RULES.bprLookback} candles (no BPR)`, top: g.top, bottom: g.bottom }; break; }
    }
    if (!pick) for (const g of partial) {
      const entry = this.near((g.top + g.bottom) / 2);
      if (check(entry, "CE")) { pick = { type: "CE", entry, zone: `Consequent Encroachment (midpoint) of the 3m ${side} FVG ${g.bottom}–${g.top}`, valid: `FVG entered but not past its midpoint; no opposing FVG overlaps it in ${RULES.bprLookback} candles (no BPR)`, top: g.top, bottom: g.bottom }; break; }
    }
    // The displacement candle's own FVG needs one more candle to complete: wait exactly one candle for it before falling back.
    if (!pick && !second) return;
    const fresh = (entry: number, name: string) => { if (second && (dir === -1 ? b.h >= entry : b.l <= entry)) { notes.push(`${name}: ${entry} was already retested by the candle after the CISD`); return false; } return check(entry, name); };
    if (!pick) { const entry = this.near(ref.c); if (fresh(entry, "Breaker Block")) pick = { type: "Breaker Block", entry, zone: `body ${lo}–${hi} of the failed ${dir === -1 ? "red" : "green"} candle of ${iso(ref.t)}, entry at its body close`, valid: "No clean FVG in the leg; the breaker is unmitigated since the CISD close", top: hi, bottom: lo }; }
    if (!pick) for (let j = w.i - 1; j >= st.extI; j--) { const c = B[j]!; if (dir * (c.c - c.o) >= 0) continue;
      const entry = this.near(c.o); if (fresh(entry, "Hidden Order Block")) pick = { type: "Hidden Order Block", entry, zone: `last ${dir === -1 ? "green" : "red"} candle inside the leg (${iso(c.t)}, body ${Math.min(c.o, c.c)}–${Math.max(c.o, c.c)}), entry at its open`, valid: "No clean FVG and no usable breaker; the candle's body is unmitigated since the CISD close", top: Math.max(c.o, c.c), bottom: Math.min(c.o, c.c) }; break; }
    if (!pick) { let end = dir === -1 ? Infinity : -Infinity; for (let j = st.extI; j <= i; j++) end = dir === -1 ? Math.min(end, B[j]!.l) : Math.max(end, B[j]!.h);
      const entry = this.near(end + RULES.ote * (st.ext - end)); if (fresh(entry, "OTE")) pick = { type: "OTE 0.71", entry, zone: `${RULES.ote} retracement of the leg ${st.ext} → ${end}`, valid: "No clean FVG, breaker or hidden order block available; the retracement level is untouched" }; }
    this.consume(st);
    const cisdText = `3m candle ${iso(w.t)} closed at ${w.close}, ${dir === -1 ? "below" : "above"} ${w.level}`;
    if (!pick) return this.skip(now, dir, "No valid PD Array", `${this.sweepText(st)}; CISD ${cisdText}; ${notes.join("; ") || "no array in the leg"}`);
    if (this.sig) return this.skip(now, dir, "Signal already open on this coin", `${this.sweepText(st)}; CISD ${cisdText}; ${pick.type} entry ${pick.entry}; ${this.sig.id} is still ${this.sig.fill === undefined ? "waiting for its entry" : "open"}`);
    const entry = pick.entry, target = fixedTarget(entry, stop, RULES.rr, this.tick), risk = dir * (entry - stop);
    if (!(target > 0)) return this.skip(now, dir, "No valid PD Array", `${pick.type} entry ${entry} with stop ${stop} gives no positive 1:${RULES.rr} target`);
    // 5m alignment: a same-direction 5m FVG, completed by now inside the leg, that contains the entry or overlaps the entry zone
    const B5 = this.b5; let from5 = B5.length - 1; while (from5 > 0 && B5[from5]!.t >= B[st.extI]!.t - M5) from5--;
    const g5 = fvgs(B5, dir, Math.max(0, from5), B5.length - 1).find((g) => (pick!.top !== undefined ? Math.min(g.top, pick!.top) > Math.max(g.bottom, pick!.bottom!) : false) || (g.bottom <= entry && entry <= g.top));
    const alignment = g5 ? `Aligned: 5m ${side} FVG ${g5.bottom}–${g5.top} overlaps the 3m entry zone` : "Not aligned: no 5m FVG overlaps the 3m entry zone", window = this.win(now), t = new Date(now).toISOString();
    const refText = `${dir === -1 ? "Red (down-close)" : "Green (up-close)"} 3m candle ${iso(ref.t)}, open ${ref.o}, close ${ref.c}${st.updates ? ` (updated ${st.updates}× for deeper sweeps)` : ""}`;
    const sig: Sig = { id: `CRT-${this.sym.replace("USDT", "")}-${t.slice(0, 10).replace(/-/g, "")}${t.slice(11, 16).replace(":", "")}-${dir === 1 ? "L" : "S"}`, sym: this.sym, dir: nm(dir), s: dir, t: now, crtDay: crt.day, crtHigh: crt.high, crtLow: crt.low, sweepSide: dir === -1 ? "HIGH" : "LOW", sweepPrice: st.ext, sweepT: st.sweepT,
      ref: refText, cisdLevel: w.level, cisdPrice: w.close, cisdT: w.t + M3, displacement: w.disp, pd: pick.type, validation: `${pick.valid}.${notes.length ? ` Rejected first: ${notes.join("; ")}.` : ""}`.slice(0, 880), alignment, window, news: newsAt(now),
      details: { entry_zone: pick.zone, first_sweep_price: st.first, first_sweep_time: st.firstT, sweep_updates: st.updates, ref_time: ref.t, ref_open: ref.o, ref_close: ref.c, cisd_candle: w.t, signal_delay_candles: i - w.i, risk_pct: +((risk / entry) * 100).toFixed(3), order_expires: crt.exp, aligned_5m: g5 ? "yes" : "no" },
      entry, stop, target, rr: +((dir * (target - entry)) / risk).toFixed(9), status: "ACTIVE", reached: false, silent: !this.armed(now), expires: crt.exp,
      why: `${this.rangeText()}; ${this.sweepText(st)}; reference = ${refText}; CISD: ${cisdText}; displacement ${w.disp}; entry array = ${pick.type} (${pick.zone}); ${pick.valid}; ${alignment}; Safe Stop Loss ${stop} just beyond the sweep extreme ${st.ext}; Take Profit fixed 1:${RULES.rr}; ${window === "PRIORITY" ? "inside the 01:00–05:00 UTC priority window" : "OUTSIDE the 01:00–05:00 UTC priority window (lower priority)"}.` };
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
      if (k.t >= g.expires) return this.finish(g, "MISSED ENTRY", k.t, undefined, `Entry ${g.reached ? "was touched but not traded through" : "was not reached"} before the day's CRT range ended at ${iso(g.expires)} UTC; the order was cancelled`);
      const touched = s === 1 ? k.l <= g.entry : k.h >= g.entry, filled = s === 1 ? k.l <= through : k.h >= through;
      if (touched) g.reached = true;
      if (tpHit && filled) return this.fine(g, k);
      if (tpHit) return this.finish(g, "MISSED ENTRY", end, undefined, `Price reached the Take Profit level ${g.target} without ${g.reached ? "trading through" : "returning to"} the entry`);
      if (!filled) return;
      g.fill = g.entry; g.filledAt = k.t;
      if (slHit) return this.finish(g, "SL HIT", end, g.stop, "Stop Loss reached in the same minute as the entry");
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
