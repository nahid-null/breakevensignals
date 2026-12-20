// Plan-65 — CISD (Smart Risk method) on 15m with a 4H / Daily / Weekly context and a BTC market-bias filter. Offline study, signals only.
// The numbers in the owner's "FIXED DEFINITIONS" are used exactly; the few points the brief leaves open are fixed in P below and listed in the report. Nothing is tuned to results.
export type Dir = "LONG" | "SHORT";
export type Bias = "BULLISH" | "BEARISH" | "NEUTRAL";
export type C = { t: number; o: number; h: number; l: number; c: number; v: number };
export const M15 = 900_000, H4 = 14_400_000, D1 = 86_400_000;
export const P = {
  eqTol: 0.25, // equal highs / lows: two 15m swing points within 0.25 x ATR14
  eqLookback: 96, // (reading) equal levels searched in the 24 hours before the leg
  minLeg: 2, maxMove: 4, // (reading) leg = at least 2 same-colour candles; shift candle at most the 4th candle against it
  bodyMult: 1.2, bodyLen: 20, // strong shift candle
  volMult: 1.3, volLen: 20, // volume expansion (required)
  h4BodyMult: 1.5, h4BodyLen: 20, // strong 4H move
  tapWindow: 12 * 16, // zone touched within the last 12 x 4H candles (192 x 15m)
  zoneMaxAgeMs: 30 * D1, // (reading) a 4H zone lives until a 4H close through it, at most 30 days
  orderLife: 12, // limit order valid 12 candles
  slAtr: 0.1, // Stop Loss buffer
  tp1: 1.5, tp2: 2, // partial 50% at 1:1.5 then breakeven stop; final target exactly 1:2
  chopLen: 50, chopMult: 0.7, // choppy: ATR below 0.7 x its 50-candle average
  maker: 0.0002, taker: 0.0005, slip: 0.0003,
  emaLen: 50, spikeMult: 2.5, spikeCandles: 4, corrCandles: 30 * 96, corrMin: 0.3, // BTC filter
} as const;

export function atr14(c: C[]): number[] {
  const out = new Array<number>(c.length).fill(NaN); let a = 0;
  for (let i = 1; i < c.length; i++) {
    const tr = Math.max(c[i].h - c[i].l, Math.abs(c[i].h - c[i - 1].c), Math.abs(c[i].l - c[i - 1].c));
    if (i <= 14) { a += tr / 14; if (i === 14) out[i] = a; } else { a = (a * 13 + tr) / 14; out[i] = a; }
  }
  return out;
}
/** 3-candle pivot: strictly higher high (lower low) than the candle on each side. */
export const pivots = (c: C[], high: boolean): boolean[] => c.map((x, i) => i >= 1 && i + 1 < c.length && (high ? x.h > c[i - 1].h && x.h > c[i + 1].h : x.l < c[i - 1].l && x.l < c[i + 1].l));
const body = (x: C) => Math.abs(x.c - x.o);
const avgBody = (c: C[], i: number, n: number) => { let s = 0; for (let k = i - n; k < i; k++) s += body(c[k]) / n; return s; };

export type Zone = { kind: "SUPPLY" | "DEMAND"; lo: number; hi: number; from: number; to: number };
/** 4H zones: wick-to-body of a 4H swing candle, and the candle a strong 4H move started from. Known only after the 4H close that confirms them. */
export function htfZones(h4: C[]): Zone[] {
  const zs: Zone[] = [];
  const add = (kind: Zone["kind"], lo: number, hi: number, conf: number) => {
    const from = h4[conf].t + H4; let to = from + P.zoneMaxAgeMs;
    for (let k = conf + 1; k < h4.length; k++) if (kind === "SUPPLY" ? h4[k].c > hi : h4[k].c < lo) { to = Math.min(to, h4[k].t + H4); break; }
    zs.push({ kind, lo, hi, from, to });
  };
  const pH = pivots(h4, true), pL = pivots(h4, false);
  h4.forEach((x, i) => {
    if (pH[i]) add("SUPPLY", Math.max(x.o, x.c), x.h, i + 1);
    if (pL[i]) add("DEMAND", x.l, Math.min(x.o, x.c), i + 1);
    if (i > P.h4BodyLen && body(x) > P.h4BodyMult * avgBody(h4, i, P.h4BodyLen)) add(x.c > x.o ? "DEMAND" : "SUPPLY", h4[i - 1].l, h4[i - 1].h, i);
  });
  return zs;
}
/** Previous day's and previous week's (Monday 00:00 UTC) high and low, known at time t. */
export function keyLevels(d1: C[], t: number) {
  const day = Math.floor(t / D1) * D1, week = day - ((new Date(day).getUTCDay() + 6) % 7) * D1;
  const pd = d1.find((x) => x.t === day - D1), pw = d1.filter((x) => x.t >= week - 7 * D1 && x.t < week);
  if (!pd || pw.length < 7) return null;
  return { day, week, pdh: pd.h, pdl: pd.l, pwh: Math.max(...pw.map((x) => x.h)), pwl: Math.min(...pw.map((x) => x.l)) };
}
/** Which key zone price touched in the 192 candles up to and including candle i ("" = none). */
export function htfTap(m15: C[], i: number, dir: Dir, zones: Zone[], d1: C[]): string {
  const short = dir === "SHORT", T = m15[i].t + M15, a = Math.max(0, i - P.tapWindow + 1);
  for (const z of zones) {
    if (z.kind !== (short ? "SUPPLY" : "DEMAND") || z.from >= T || z.to < T) continue;
    for (let k = a; k <= i; k++) if (m15[k].t >= z.from && m15[k].h >= z.lo && m15[k].l <= z.hi) return "4H zone";
  }
  const kl = keyLevels(d1, m15[i].t); if (!kl) return "";
  for (let k = a; k <= i; k++) if (m15[k].t >= kl.day && (short ? m15[k].h >= kl.pdh : m15[k].l <= kl.pdl)) return "Daily level";
  for (let k = a; k <= i; k++) if (m15[k].t >= kl.week && (short ? m15[k].h >= kl.pwh : m15[k].l <= kl.pwl)) return "Weekly level";
  return "";
}
/** London / New York overlap in UTC for 2026 (summer time ends 25 Oct in London, 1 Nov in New York). */
export function inSession(t: number): boolean {
  const h = new Date(t).getUTCHours();
  if (t < Date.UTC(2026, 9, 25, 1)) return h >= 12 && h < 16;
  if (t < Date.UTC(2026, 10, 1, 6)) return h >= 12 && h < 17;
  return h >= 13 && h < 17;
}
export type Shift = { dir: Dir; s: number; d: number; origin: number; level: number; extreme: number };
/** Close-based CISD: strong candle i is the first close beyond the body of the origin candle (last opposite-colour candle before the leg). */
export function shift(c: C[], i: number, dir: Dir): Shift | null {
  const short = dir === "SHORT", x = c[i];
  if (i < P.bodyLen + 1 || !(short ? x.c < x.o : x.c > x.o) || body(x) < P.bodyMult * avgBody(c, i, P.bodyLen)) return null;
  const leg = (y: C) => (short ? y.c > y.o : y.c < y.o);
  let d = i;
  while (d - 1 >= 0 && !leg(c[d - 1])) { d--; if (i - d + 1 > P.maxMove) return null; }
  const e = d - 1; let s = e; while (s - 1 >= 0 && leg(c[s - 1])) s--;
  if (s < 1 || e - s + 1 < P.minLeg) return null;
  const og = c[s - 1], level = short ? Math.min(og.o, og.c) : Math.max(og.o, og.c), beyond = (y: C) => (short ? y.c < level : y.c > level);
  if (!beyond(x)) return null;
  for (let k = d; k < i; k++) if (beyond(c[k])) return null;
  let extreme = short ? -Infinity : Infinity;
  for (let k = s; k <= i; k++) extreme = short ? Math.max(extreme, c[k].h) : Math.min(extreme, c[k].l);
  return { dir, s, d, origin: s - 1, level, extreme };
}
/** Equal highs (shorts) / lows (longs) resting before the leg; a candle of the leg wicks beyond the level and closes back inside, and the shift candle closes inside too. */
export function sweep(c: C[], piv: boolean[], atr: number[], sh: Shift, i: number): number | null {
  const short = sh.dir === "SHORT", val = (k: number) => (short ? c[k].h : c[k].l), ps: number[] = [];
  for (let j = Math.max(1, sh.s - P.eqLookback); j <= sh.s - 2; j++) if (piv[j]) ps.push(j);
  for (let b = ps.length - 1; b >= 1; b--) for (let a = b - 1; a >= 0; a--) {
    if (!(Math.abs(val(ps[a]) - val(ps[b])) <= P.eqTol * atr[ps[b]])) continue;
    const L = short ? Math.max(val(ps[a]), val(ps[b])) : Math.min(val(ps[a]), val(ps[b]));
    let clean = true;
    for (let k = ps[a] + 1; k < sh.s && clean; k++) if (short ? c[k].h > L : c[k].l < L) clean = false;
    if (!clean || !(short ? c[i].c < L : c[i].c > L)) continue;
    for (let k = sh.s; k <= i; k++) if (short ? c[k].h > L && c[k].c < L : c[k].l < L && c[k].c > L) return L;
  }
  return null;
}
export type Fvg = { m: number; lo: number; hi: number };
/** Latest three-candle gap whose middle candle belongs to the shift move. */
export function fvg(c: C[], sh: Shift, i: number): Fvg | null {
  for (let m = i; m >= Math.max(sh.d, 1); m--) {
    if (m + 1 >= c.length) continue;
    if (sh.dir === "SHORT" ? c[m - 1].l > c[m + 1].h : c[m - 1].h < c[m + 1].l)
      return sh.dir === "SHORT" ? { m, lo: c[m + 1].h, hi: c[m - 1].l } : { m, lo: c[m - 1].h, hi: c[m + 1].l };
  }
  return null;
}
/** Limit price: 50% of the origin candle body or 50% of the FVG, whichever the pullback reaches first; must still be a pullback from `last`. */
export function entryPrice(c: C[], sh: Shift, g: Fvg, last: number): number | null {
  const og = c[sh.origin], cands = [(og.o + og.c) / 2, (g.lo + g.hi) / 2].filter((p) => (sh.dir === "SHORT" ? p > last : p < last));
  return cands.length ? (sh.dir === "SHORT" ? Math.min(...cands) : Math.max(...cands)) : null;
}
export type Status = "NO_FILL" | "PENDING" | "TP" | "PARTIAL_BE" | "SL" | "OPEN";
export type Outcome = { status: Status; fill: number; exit: number; reason: string };
/** Touch fills. Stop Loss in the fill candle, or together with the 1:1.5 level in one candle = loss; targets are not counted in the fill candle.
 *  After the partial the stop sits at entry; breakeven and the final target in one later candle = breakeven. */
export function resolve(c: C[], start: number, dir: Dir, entry: number, sl: number, tp1: number, tp2: number): Outcome {
  const short = dir === "SHORT", at = (x: C, p: number, up: boolean) => (up ? x.h >= p : x.l <= p);
  let f = -1;
  for (let k = start; k < start + P.orderLife; k++) {
    if (k >= c.length) return { status: "PENDING", fill: -1, exit: c.length - 1, reason: "order still waiting at data end" };
    if (at(c[k], entry, short)) { f = k; break; }
  }
  if (f < 0) return { status: "NO_FILL", fill: -1, exit: start + P.orderLife - 1, reason: "no pullback within 12 candles" };
  if (at(c[f], sl, short)) return { status: "SL", fill: f, exit: f, reason: "Stop Loss hit in the entry candle" };
  let part = false;
  for (let k = f + 1; k < c.length; k++) {
    const x = c[k];
    if (!part) {
      if (at(x, sl, short)) return { status: "SL", fill: f, exit: k, reason: at(x, tp1, !short) ? "Stop Loss and target in the same candle (counted as loss)" : "Stop Loss hit before the 1:1.5 partial" };
      if (at(x, tp1, !short)) { part = true; if (at(x, tp2, !short)) return { status: "TP", fill: f, exit: k, reason: "partial at 1:1.5 and final target 1:2 hit" }; }
    } else {
      if (at(x, entry, short)) return { status: "PARTIAL_BE", fill: f, exit: k, reason: "partial at 1:1.5, rest stopped at breakeven" };
      if (at(x, tp2, !short)) return { status: "TP", fill: f, exit: k, reason: "partial at 1:1.5 and final target 1:2 hit" };
    }
  }
  return { status: "OPEN", fill: f, exit: c.length - 1, reason: "still open at data end" };
}
export const grossR = (s: Status) => (s === "TP" ? 0.5 * P.tp1 + 0.5 * P.tp2 : s === "PARTIAL_BE" ? 0.5 * P.tp1 : s === "SL" ? -1 : 0);
/** Result in R after costs: maker on entry and on targets; taker + slippage on any stop (Stop Loss or breakeven). */
export function netR(s: Status, entry: number, sl: number, tp1: number, tp2: number): number {
  const risk = Math.abs(sl - entry), stop = P.taker + P.slip;
  const cost = s === "TP" ? P.maker * (entry + 0.5 * tp1 + 0.5 * tp2) : s === "PARTIAL_BE" ? P.maker * (entry + 0.5 * tp1) + 0.5 * stop * entry : s === "SL" ? P.maker * entry + stop * sl : 0;
  return grossR(s) - cost / risk;
}

// ---- BTC filter ----
/** BTC 4H bias known at the close of each 4H candle: close vs EMA50 and the last two confirmed 3-candle swings. */
export function btcBias(h4: C[]): Bias[] {
  const out: Bias[] = [], hs: number[] = [], ls: number[] = [], a = 2 / (P.emaLen + 1); let ema = h4[0]?.c ?? 0;
  const pH = pivots(h4, true), pL = pivots(h4, false);
  h4.forEach((x, j) => {
    ema = j === 0 ? x.c : ema + a * (x.c - ema);
    if (j >= 2 && pH[j - 1]) hs.push(h4[j - 1].h);
    if (j >= 2 && pL[j - 1]) ls.push(h4[j - 1].l);
    const n = hs.length, m = ls.length;
    if (j < P.emaLen - 1 || n < 2 || m < 2) { out.push("NEUTRAL"); return; }
    const up = hs[n - 1] > hs[n - 2] && ls[m - 1] > ls[m - 2], dn = hs[n - 1] < hs[n - 2] && ls[m - 1] < ls[m - 2];
    out.push(x.c > ema && up ? "BULLISH" : x.c < ema && dn ? "BEARISH" : "NEUTRAL");
  });
  return out;
}
export type Btc = { m15: C[]; atr: number[]; h4: C[]; bias: Bias[] };
export const makeBtc = (m15: C[], h4: C[]): Btc => ({ m15, atr: atr14(m15), h4, bias: btcBias(h4) });
export type BtcCheck = { bias: Bias; spike: boolean; corr: number; block: string };
export function pearson(a: number[], b: number[]): number {
  const n = a.length, ma = a.reduce((s, x) => s + x, 0) / n, mb = b.reduce((s, x) => s + x, 0) / n; let sab = 0, saa = 0, sbb = 0;
  for (let k = 0; k < n; k++) { sab += (a[k] - ma) * (b[k] - mb); saa += (a[k] - ma) ** 2; sbb += (b[k] - mb) ** 2; }
  return sab / Math.sqrt(saa * sbb);
}
/** BTC conditions at the close (time T) of the pair's shift candle i. `block` = first failed rule, "" = pass. */
export function btcCheck(b: Btc, m15: C[], i: number, dir: Dir): BtcCheck {
  const T = m15[i].t + M15, j = Math.floor((T - b.h4[0].t) / H4) - 1, bias: Bias = j >= 0 && j < b.bias.length ? b.bias[j] : "NEUTRAL";
  const q = Math.round((m15[i].t - b.m15[0].t) / M15); let spike = false;
  for (let k = q - P.spikeCandles + 1; k <= q; k++) if (k >= 1 && k < b.m15.length && b.m15[k].h - b.m15[k].l > P.spikeMult * b.atr[k - 1]) spike = true;
  let corr = NaN;
  if (i - P.corrCandles >= 0 && q - P.corrCandles >= 0 && q < b.m15.length) {
    const ra: number[] = [], rb: number[] = [];
    for (let k = 0; k < P.corrCandles; k++) { ra.push(Math.log(m15[i - k].c / m15[i - k - 1].c)); rb.push(Math.log(b.m15[q - k].c / b.m15[q - k - 1].c)); }
    corr = pearson(ra, rb);
  }
  const block = (dir === "LONG" ? bias === "BEARISH" : bias === "BULLISH") ? "BTC bias" : spike ? "BTC volatility spike" : corr < P.corrMin ? "low BTC correlation" : "";
  return { bias, spike, corr, block };
}

export type Trade = { pair: string; dir: Dir; shiftTime: number; tap: string; bias: Bias; corr: number; entry: number; sl: number; tp1: number; tp2: number; riskPct: number; fillTime: number; exitTime: number; status: Status; exitPrice: number; reason: string; grossR: number; netR: number };
export type Row = { pair: string; time: number; dir: Dir; level: number; tap: string; sweep: boolean; fvg: boolean; volExp: boolean; chop: boolean; bias: Bias; spike: boolean; corr: number; outcome: string };
export type Result = { trades: Trade[]; rows: Row[] };

/** One pair. `filter` = apply the BTC filter (run B); with false the BTC values are only recorded (run A). btc = null: no BTC data. */
export function run(pair: string, m15: C[], h4: C[], d1: C[], evalStart: number, btc: Btc | null, filter: boolean): Result {
  const atr = atr14(m15), pH = pivots(m15, true), pL = pivots(m15, false), zones = htfZones(h4);
  const res: Result = { trades: [], rows: [] }; let busy = -1;
  for (let i = P.eqLookback; i < m15.length; i++) {
    const x = m15[i]; if (x.t < evalStart || !inSession(x.t)) continue;
    for (const dir of ["LONG", "SHORT"] as const) {
      const sh = shift(m15, i, dir); if (!sh) continue;
      const short = dir === "SHORT";
      const tap = htfTap(m15, i, dir, zones, d1), sw = sweep(m15, short ? pH : pL, atr, sh, i) !== null, g = fvg(m15, sh, i);
      let vs = 0, as = 0; for (let k = i - P.volLen; k < i; k++) vs += m15[k].v / P.volLen;
      for (let k = i - P.chopLen + 1; k <= i; k++) as += atr[k] / P.chopLen;
      const volExp = x.v >= P.volMult * vs, chop = atr[i] < P.chopMult * as;
      const bc = btc ? btcCheck(btc, m15, i, dir) : { bias: "NEUTRAL" as Bias, spike: false, corr: NaN, block: "" };
      const row: Row = { pair, time: x.t, dir, level: sh.level, tap, sweep: sw, fvg: !!g, volExp, chop, bias: bc.bias, spike: bc.spike, corr: bc.corr, outcome: "" };
      res.rows.push(row);
      if (!tap || !sw || !g) { row.outcome = "FALSE CISD"; continue; }
      if (!volExp) { row.outcome = "SKIPPED no volume expansion"; continue; }
      if (chop) { row.outcome = "SKIPPED choppy range"; continue; }
      if (filter && bc.block) { row.outcome = `BLOCKED ${bc.block}`; continue; }
      if (i <= busy) { row.outcome = "SKIPPED pair already has a trade or order"; continue; }
      const start = Math.max(i, g.m + 1) + 1;
      if (start > m15.length) { row.outcome = "SKIPPED order still waiting at data end"; continue; }
      const entry = entryPrice(m15, sh, g, m15[start - 1].c);
      if (entry === null) { row.outcome = "SKIPPED price already back through the entry zone"; continue; }
      const sl = short ? sh.extreme + P.slAtr * atr[i] : sh.extreme - P.slAtr * atr[i], risk = Math.abs(sl - entry);
      const tp1 = short ? entry - P.tp1 * risk : entry + P.tp1 * risk, tp2 = short ? entry - P.tp2 * risk : entry + P.tp2 * risk;
      if (!(short ? sl > entry : sl < entry) || !(tp2 > 0)) { row.outcome = "SKIPPED invalid levels"; continue; }
      const o = resolve(m15, start, dir, entry, sl, tp1, tp2);
      busy = o.status === "OPEN" || o.status === "PENDING" ? Infinity : o.exit;
      if (o.status === "NO_FILL" || o.status === "PENDING") { row.outcome = `SKIPPED ${o.reason}`; continue; }
      row.outcome = o.status;
      res.trades.push({ pair, dir, shiftTime: x.t, tap, bias: bc.bias, corr: bc.corr, entry, sl, tp1, tp2, riskPct: (risk / entry) * 100, fillTime: m15[o.fill].t, exitTime: o.status === "OPEN" ? m15[o.exit].t + M15 : m15[o.exit].t,
        status: o.status, exitPrice: o.status === "TP" ? tp2 : o.status === "PARTIAL_BE" ? entry : o.status === "SL" ? sl : m15[o.exit].c, reason: o.reason, grossR: grossR(o.status), netR: netR(o.status, entry, sl, tp1, tp2) });
    }
  }
  return res;
}
