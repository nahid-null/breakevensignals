// Plan-42 — RESEARCH ONLY, SIGNALS ONLY. No orders, no account, no private Binance keys anywhere in this folder.
// One coin's signal generator + tracker, shared by the June backtest and the live runner so both use the same calculation.
// It is fed real Binance USD-M futures trades in time order. A signal is created at a 5-minute candle close from trades
// before that close; Entry, Stop Loss and Take Profit (exactly 1:3) never change afterwards.
import { Ctx, M5, newBar, addTrade, iso, type Bar, type NoTrade, type Plan } from "../orderflow";
export const RR = 3;
export const SYMBOLS = ["NEARUSDT", "LINKUSDT", "PENGUUSDT"] as const;
export const TICK: Record<string, number> = { NEARUSDT: 0.001, LINKUSDT: 0.001, PENGUUSDT: 0.000001 };
export type Status = "ACTIVE" | "TP HIT" | "SL HIT" | "INVALIDATED" | "AMBIGUOUS";
export type Sig = {
  id: string; source: "LIVE" | "BACKTEST"; sym: string; dir: "LONG" | "SHORT"; s: 1 | -1; t: number; marketPrice: number; entry: number; stop: number; target: number; rr: number; riskPct: number;
  setup: string; quality: string; score: number; need: number; level: string; levelP: number; regime: string; evidence: string[];
  status: Status; exitT?: number; exitPrice?: number; exitTrade?: number; exitReason?: string; resultR?: number; laterOutcome?: string; bars: number; latency?: Record<string, number | string>;
};
export type EngineEvent = { type: "signal" | "update"; sig: Sig } | { type: "notrade"; nt: NoTrade & { sym: string } } | { type: "bar"; sym: string; bar: Bar };
export const fmt = (x: number) => (x >= 100 ? x.toFixed(2) : x >= 1 ? x.toFixed(4) : x.toFixed(6));
const round = (x: number, tick: number) => +(Math.round(x / tick) * tick).toFixed(8);

export class SignalEngine {
  ctx?: Ctx; cur?: Bar; active?: Sig; shadow: Sig[] = []; armed = false; coolUntil = 0; lastP = 0; lastT = 0; evals = 0; seq = 0;
  private ntSeen = new Map<string, number>();
  constructor(public sym: string, public source: "LIVE" | "BACKTEST", private emit: (e: EngineEvent) => void) {}

  /** One real trade (t = Binance trade time, sellAggr = the seller was the aggressor). */
  onTrade(t: number, p: number, q: number, sellAggr: boolean) {
    const bt = Math.floor(t / M5) * M5;
    if (this.cur && bt > this.cur.t) this.closeBar();
    if (!this.ctx) { const tk = TICK[this.sym]!; this.ctx = new Ctx(this.sym, Math.max(1, Math.round((p * 0.0005) / tk)) * tk, RR); }
    this.track(t, p);
    if (!this.cur) this.cur = newBar(bt, p);
    addTrade(this.cur, p, q, sellAggr, this.ctx.bin); this.lastP = p; this.lastT = t;
  }

  /** Which original level did the market reach first? Checked on every single trade, so the order is known. */
  track(t: number, p: number) {
    const a = this.active;
    if (a && t >= a.t) {
      if (a.s * (p - a.stop) <= 0) this.end(a, "SL HIT", t, a.stop, p, `Price traded at ${fmt(p)}, through the Stop Loss ${fmt(a.stop)}, before the Take Profit ${fmt(a.target)} was reached`);
      else if (a.s * (p - a.target) >= 0) this.end(a, "TP HIT", t, a.target, p, `Price traded at ${fmt(p)}, reaching the Take Profit ${fmt(a.target)}, before the Stop Loss ${fmt(a.stop)} was touched`);
    }
    if (this.shadow.length) this.shadow = this.shadow.filter((x) => {
      const out = x.s * (p - x.stop) <= 0 ? "Stop Loss level" : x.s * (p - x.target) >= 0 ? "Take Profit level" : "";
      if (!out) return true;
      x.laterOutcome = `${out} was reached first afterwards (${iso(t)} UTC)`; this.emit({ type: "update", sig: x }); return false;
    });
  }

  end(a: Sig, status: Status, t: number, price: number, trade: number, reason: string) {
    a.status = status; a.exitT = t; a.exitPrice = price; a.exitTrade = trade; a.exitReason = reason;
    a.resultR = (a.s * (price - a.entry)) / Math.abs(a.entry - a.stop);
    if (status !== "TP HIT") this.coolUntil = t + 6 * M5;
    if (status === "INVALIDATED") this.shadow.push(a);
    this.active = undefined; this.emit({ type: "update", sig: a });
  }

  /** Close the current 5m candle: re-check the open signal's thesis, then look for a new signal. Returns the new signal, if any. */
  closeBar(): Sig | undefined {
    const b = this.cur; if (!b || !this.ctx) return; this.cur = undefined; const c = this.ctx; c.push(b);
    this.emit({ type: "bar", sym: this.sym, bar: b });
    const t = b.t + M5, a = this.active;
    if (a && t > a.t) {
      a.bars++;
      if (a.bars >= 2 && a.s * (b.c - a.levelP) < 0 && a.s * b.delta < 0)
        this.end(a, "INVALIDATED", t, b.c, b.c, `Thesis invalidated: the 5m candle closed at ${fmt(b.c)}, back beyond the ${a.level} with delta ${b.delta.toFixed(0)} against the signal — the rejection that justified it failed before TP or SL was reached`);
    }
    if (!this.armed || !c.ready() || t < this.coolUntil) return;
    this.evals++;
    let best: Plan | undefined;
    for (const r of [c.sweep(1), c.sweep(-1), c.pullback(1), c.pullback(-1)]) {
      if (!r) continue;
      if ("stop" in r) { if (!best || r.score - r.need > best.score - best.need) best = r; }
      else { const k = `${r.s}|${r.level}|${r.reason.slice(0, 12)}`; if ((this.ntSeen.get(k) ?? 0) < t - 6 * M5) this.emit({ type: "notrade", nt: { ...r, sym: this.sym } }); this.ntSeen.set(k, t); }
    }
    if (!best) return;
    const cur = this.active;
    if (cur) {
      if (cur.s === best.s) return; // same idea already being tracked — never counted twice
      this.end(cur, "INVALIDATED", t, b.c, b.c, `Thesis invalidated: an opposite ${best.s > 0 ? "LONG" : "SHORT"} signal formed at ${fmt(b.c)} (${best.setup}) before TP or SL was reached`);
    }
    c.used.add(best.level.key);
    const tk = TICK[this.sym]!, E = b.c, stop = round(best.stop, tk), D = Math.abs(E - stop), target = E + best.s * RR * D, m = best.score - best.need;
    const sig: Sig = {
      id: `${this.source === "LIVE" ? "L" : "B"}-${this.sym.replace("USDT", "")}-${new Date(t).toISOString().slice(0, 16).replace(/[-:T]/g, "")}`,
      source: this.source, sym: this.sym, dir: best.s > 0 ? "LONG" : "SHORT", s: best.s, t, marketPrice: E, entry: E, stop, target, rr: Math.abs(target - E) / D, riskPct: D / E,
      setup: best.setup, quality: m >= 2 ? "A — strong evidence" : m >= 1 ? "B — good evidence" : "C — minimum evidence", score: best.score, need: best.need,
      level: `${best.level.name} ${fmt(best.level.p)}`, levelP: best.level.p, regime: best.regime, evidence: best.evidence, status: "ACTIVE", bars: 0,
    };
    this.active = sig; this.seq++; this.emit({ type: "signal", sig });
    return sig;
  }
}

/** Reads one Binance aggTrades daily archive (zip) and calls fn for every trade in order. Returns the last aggregate trade id. */
export function readArchive(file: string, fn: (t: number, p: number, q: number, sellAggr: boolean, id: number) => void): number {
  const text = new TextDecoder().decode(Bun.spawnSync(["unzip", "-p", file], { stdout: "pipe", maxBuffer: 2 ** 31 - 1 } as never).stdout);
  if (!text.length) throw new Error(`missing or unreadable archive ${file}`);
  let i = text.charCodeAt(0) > 57 ? text.indexOf("\n") + 1 : 0, last = 0;
  while (i < text.length) {
    let j = text.indexOf("\n", i); if (j < 0) j = text.length;
    const a = text.slice(i, j).split(","); i = j + 1; if (a.length < 7) continue;
    last = +a[0]!; fn(+a[5]!, +a[1]!, +a[2]!, a[6]!.trim().toLowerCase() === "true", last);
  }
  return last;
}
