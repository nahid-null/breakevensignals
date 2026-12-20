// Plan-64 — CISD (Smart Risk method) on 15m with a 4H / Daily / Weekly context filter. Offline study, signals only.
// The owner's brief gives the rules in words; every number below is the fixed, written-down reading of those words. Nothing is tuned to results.
import { strong, type Dir } from "../plan-56/engine";
export type { Dir };
export type C = { t: number; o: number; h: number; l: number; c: number; v: number };
export const M15 = 900_000, H4 = 14_400_000, D1 = 86_400_000;
export const RULES = {
  minLeg: 2, // the leg before the shift: at least 2 consecutive candles of one colour
  maxMove: 4, // the shift candle is at most the 4th candle of the move against the leg
  pivL: 2, pivR: 2, // 15m swing points for equal highs / lows
  eqLookback: 96, // equal highs / lows searched in the 24 hours before the leg
  eqTol: 0.25, // "equal" = within 0.25 x ATR14
  h4PivL: 3, h4PivR: 3, zoneMaxAgeMs: 30 * D1, // 4H supply / demand = wick-to-body of a 4H swing candle
  volMult: 1.2, volLen: 20, // volume expansion (preferred, recorded, not required)
  chopLen: 32, chopAtr: 4, // "choppy range": last 8 hours span less than 4 x ATR14
  orderLife: 16, // limit order lives 16 candles (4 hours)
  slBuffer: 0.0005, // Stop Loss 0.05% beyond the sweep extreme
  rr: 2, maker: 0.0002, taker: 0.0005, slip: 0.0003,
} as const;

export function atr14(c: C[]): number[] {
  const out = new Array<number>(c.length).fill(NaN); let a = 0;
  for (let i = 1; i < c.length; i++) {
    const tr = Math.max(c[i].h - c[i].l, Math.abs(c[i].h - c[i - 1].c), Math.abs(c[i].l - c[i - 1].c));
    if (i <= 14) { a += tr / 14; if (i === 14) out[i] = a; } else { a = (a * 13 + tr) / 14; out[i] = a; }
  }
  return out;
}
export function pivots(c: C[], L: number, R: number, high: boolean): boolean[] {
  return c.map((x, i) => {
    if (i < L || i + R >= c.length) return false;
    for (let k = i - L; k <= i + R; k++) if (k !== i && (high ? c[k].h >= x.h : c[k].l <= x.l)) return false;
    return true;
  });
}
export type Zone = { kind: "SUPPLY" | "DEMAND"; lo: number; hi: number; from: number; to: number };
/** 4H zones from confirmed swing candles; live from the close that confirms the swing until a 4H close through the zone or 30 days. */
export function htfZones(h4: C[]): Zone[] {
  const zs: Zone[] = [];
  for (const high of [true, false]) {
    const p = pivots(h4, RULES.h4PivL, RULES.h4PivR, high);
    p.forEach((is, i) => {
      if (!is) return;
      const x = h4[i], lo = high ? Math.max(x.o, x.c) : x.l, hi = high ? x.h : Math.min(x.o, x.c);
      const from = h4[i + RULES.h4PivR].t + H4; let to = from + RULES.zoneMaxAgeMs;
      for (let k = i + RULES.h4PivR + 1; k < h4.length; k++) if (high ? h4[k].c > hi : h4[k].c < lo) { to = Math.min(to, h4[k].t + H4); break; }
      zs.push({ kind: high ? "SUPPLY" : "DEMAND", lo, hi, from, to });
    });
  }
  return zs;
}
/** Previous day's and previous week's (Monday 00:00 UTC) high and low, known at time t. */
export function keyLevels(d1: C[], t: number): { pdh: number; pdl: number; pwh: number; pwl: number } | null {
  const day = Math.floor(t / D1) * D1, week = day - ((new Date(day).getUTCDay() + 6) % 7) * D1;
  const pd = d1.find((x) => x.t === day - D1), pw = d1.filter((x) => x.t >= week - 7 * D1 && x.t < week);
  if (!pd || pw.length < 7) return null;
  return { pdh: pd.h, pdl: pd.l, pwh: Math.max(...pw.map((x) => x.h)), pwl: Math.min(...pw.map((x) => x.l)) };
}
/** London / New York overlap in UTC for 2026 (summer time ends 25 Oct in London, 1 Nov in New York). */
export function inSession(t: number): boolean {
  const h = new Date(t).getUTCHours();
  if (t < Date.UTC(2026, 9, 25, 1)) return h >= 12 && h < 16;
  if (t < Date.UTC(2026, 10, 1, 6)) return h >= 12 && h < 17;
  return h >= 13 && h < 17;
}
export type Shift = { dir: Dir; s: number; d: number; level: number; extreme: number };
/** Close-based CISD: strong candle i closes beyond the open of the first candle of the leg before it (first close beyond). */
export function shift(c: C[], i: number, dir: Dir): Shift | null {
  if (!strong(c, i, dir)) return null;
  const leg = (x: C) => (dir === "SHORT" ? x.c > x.o : x.c < x.o);
  let d = i;
  while (d - 1 >= 0 && !leg(c[d - 1])) { d--; if (i - d + 1 > RULES.maxMove) return null; }
  const e = d - 1; if (e < 0) return null;
  let s = e; while (s - 1 >= 0 && leg(c[s - 1])) s--;
  if (e - s + 1 < RULES.minLeg) return null;
  const level = c[s].o, beyond = (x: C) => (dir === "SHORT" ? x.c < level : x.c > level);
  if (!beyond(c[i])) return null;
  for (let k = d; k < i; k++) if (beyond(c[k])) return null;
  let extreme = dir === "SHORT" ? -Infinity : Infinity;
  for (let k = s; k <= i; k++) extreme = dir === "SHORT" ? Math.max(extreme, c[k].h) : Math.min(extreme, c[k].l);
  return { dir, s, d, level, extreme };
}
/** Equal highs (shorts) / equal lows (longs) resting before the leg, taken out during the leg, with the shift candle closing back inside. */
export function sweep(c: C[], piv: boolean[], atr: number[], sh: Shift, i: number): number | null {
  const short = sh.dir === "SHORT", val = (k: number) => (short ? c[k].h : c[k].l), ps: number[] = [];
  for (let j = Math.max(0, sh.s - RULES.eqLookback); j <= sh.s - 1 - RULES.pivR; j++) if (piv[j]) ps.push(j);
  for (let b = ps.length - 1; b >= 1; b--) for (let a = b - 1; a >= 0; a--) {
    if (!(Math.abs(val(ps[a]) - val(ps[b])) <= RULES.eqTol * atr[ps[b]])) continue;
    const L = short ? Math.max(val(ps[a]), val(ps[b])) : Math.min(val(ps[a]), val(ps[b]));
    let clean = true;
    for (let k = ps[a] + 1; k < sh.s && clean; k++) if (short ? c[k].h > L : c[k].l < L) clean = false;
    if (clean && (short ? sh.extreme > L && c[i].c < L : sh.extreme < L && c[i].c > L)) return L;
  }
  return null;
}
export type Fvg = { m: number; near: number; far: number };
/** Latest three-candle gap whose middle candle is part of the shift move. `near` is the edge price reaches first on the pullback. */
export function fvg(c: C[], sh: Shift, i: number): Fvg | null {
  for (let m = i; m >= Math.max(sh.d, 1); m--) {
    if (m + 1 >= c.length) continue;
    if (sh.dir === "SHORT" ? c[m - 1].l > c[m + 1].h : c[m - 1].h < c[m + 1].l)
      return sh.dir === "SHORT" ? { m, near: c[m + 1].h, far: c[m - 1].l } : { m, near: c[m + 1].l, far: c[m - 1].h };
  }
  return null;
}
export type Outcome = { status: "NO_RETRACE" | "WIN" | "LOSS" | "OPEN" | "PENDING"; fill: number; exit: number; reason: string };
/** Limit order from candle `start`; touch fills. SL in the fill candle or SL+TP in one candle = loss; TP is not counted in the fill candle. */
export function resolve(c: C[], start: number, dir: Dir, entry: number, sl: number, tp: number): Outcome {
  const short = dir === "SHORT", hitE = (x: C) => (short ? x.h >= entry : x.l <= entry), hitS = (x: C) => (short ? x.h >= sl : x.l <= sl), hitT = (x: C) => (short ? x.l <= tp : x.h >= tp);
  let f = -1;
  for (let k = start; k < start + RULES.orderLife; k++) {
    if (k >= c.length) return { status: "PENDING", fill: -1, exit: c.length - 1, reason: "order still waiting at data end" };
    if (hitE(c[k])) { f = k; break; }
    if (hitT(c[k])) return { status: "NO_RETRACE", fill: -1, exit: k, reason: "price reached the target without pulling back" };
  }
  if (f < 0) return { status: "NO_RETRACE", fill: -1, exit: start + RULES.orderLife - 1, reason: "no pullback within 4 hours" };
  if (hitS(c[f])) return { status: "LOSS", fill: f, exit: f, reason: "Stop Loss hit in the entry candle" };
  for (let k = f + 1; k < c.length; k++) {
    if (hitS(c[k])) return { status: "LOSS", fill: f, exit: k, reason: hitT(c[k]) ? "Stop Loss and Take Profit in the same candle (counted as loss)" : "Stop Loss hit before Take Profit" };
    if (hitT(c[k])) return { status: "WIN", fill: f, exit: k, reason: "Take Profit hit" };
  }
  return { status: "OPEN", fill: f, exit: c.length - 1, reason: "still open at data end" };
}
/** Result in R after costs: maker on entry and on Take Profit, taker + slippage on Stop Loss. */
export function netR(entry: number, sl: number, tp: number, win: boolean): number {
  const risk = Math.abs(sl - entry);
  return win ? RULES.rr - (RULES.maker * entry + RULES.maker * tp) / risk : -1 - (RULES.maker * entry + (RULES.taker + RULES.slip) * sl) / risk;
}
export type Trade = { pair: string; dir: Dir; shiftTime: number; tap: string; volExp: boolean; entry: number; sl: number; tp: number; riskPct: number; fillTime: number; exitTime: number; status: "WIN" | "LOSS" | "OPEN"; exitPrice: number; reason: string; grossR: number; netR: number };
export type Row = { pair: string; time: number; dir: Dir; level: number; tap: string; sweep: boolean; fvg: boolean; volExp: boolean; chop: boolean; outcome: string };
export type Result = { trades: Trade[]; rows: Row[] };

export function run(pair: string, m15: C[], h4: C[], d1: C[], evalStart: number): Result {
  const atr = atr14(m15), pH = pivots(m15, RULES.pivL, RULES.pivR, true), pL = pivots(m15, RULES.pivL, RULES.pivR, false), zones = htfZones(h4);
  const res: Result = { trades: [], rows: [] }; let busy = -1;
  for (let i = RULES.eqLookback; i < m15.length; i++) {
    const x = m15[i]; if (x.t < evalStart || !inSession(x.t)) continue;
    for (const dir of ["LONG", "SHORT"] as const) {
      const sh = shift(m15, i, dir); if (!sh) continue;
      const short = dir === "SHORT", T = x.t + M15;
      let tap = "";
      if (zones.some((z) => z.kind === (short ? "SUPPLY" : "DEMAND") && z.from <= T && T < z.to && (short ? sh.extreme >= z.lo && x.c <= z.hi : sh.extreme <= z.hi && x.c >= z.lo))) tap = "4H zone";
      else { const k = keyLevels(d1, x.t); if (k) { if (short ? sh.extreme >= k.pdh && x.c < k.pdh : sh.extreme <= k.pdl && x.c > k.pdl) tap = "Daily level"; else if (short ? sh.extreme >= k.pwh && x.c < k.pwh : sh.extreme <= k.pwl && x.c > k.pwl) tap = "Weekly level"; } }
      const sw = sweep(m15, short ? pH : pL, atr, sh, i) !== null, g = fvg(m15, sh, i);
      let vs = 0; for (let k = i - RULES.volLen; k < i; k++) vs += m15[k].v / RULES.volLen;
      const volExp = x.v > RULES.volMult * vs;
      let hi = -Infinity, lo = Infinity; for (let k = i - RULES.chopLen; k < i; k++) { hi = Math.max(hi, m15[k].h); lo = Math.min(lo, m15[k].l); }
      const chop = hi - lo < RULES.chopAtr * atr[i];
      const row: Row = { pair, time: x.t, dir, level: sh.level, tap, sweep: sw, fvg: !!g, volExp, chop, outcome: "" };
      res.rows.push(row);
      if (!tap || !sw || !g) { row.outcome = "FALSE CISD"; continue; }
      if (chop) { row.outcome = "SKIPPED choppy range"; continue; }
      if (i <= busy) { row.outcome = "SKIPPED pair already has a trade or order"; continue; }
      const entry = g.near, sl = sh.extreme * (short ? 1 + RULES.slBuffer : 1 - RULES.slBuffer), risk = Math.abs(sl - entry), tp = short ? entry - RULES.rr * risk : entry + RULES.rr * risk;
      if (!(short ? sl > entry : sl < entry) || !(tp > 0)) { row.outcome = "SKIPPED invalid levels"; continue; }
      const o = resolve(m15, Math.max(i, g.m + 1) + 1, dir, entry, sl, tp);
      busy = o.status === "OPEN" || o.status === "PENDING" ? Infinity : o.exit;
      if (o.status === "NO_RETRACE" || o.status === "PENDING") { row.outcome = `SKIPPED ${o.reason}`; continue; }
      const win = o.status === "WIN";
      row.outcome = o.status;
      res.trades.push({ pair, dir, shiftTime: x.t, tap, volExp, entry, sl, tp, riskPct: (risk / entry) * 100, fillTime: m15[o.fill].t, exitTime: o.status === "OPEN" ? m15[o.exit].t + M15 : m15[o.exit].t, status: o.status as Trade["status"], exitPrice: o.status === "OPEN" ? m15[o.exit].c : win ? tp : sl, reason: o.reason, grossR: o.status === "OPEN" ? 0 : win ? RULES.rr : -1, netR: o.status === "OPEN" ? 0 : netR(entry, sl, tp, win) });
    }
  }
  return res;
}
