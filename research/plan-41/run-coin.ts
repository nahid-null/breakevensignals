// Plan-41 — OFFLINE RESEARCH ONLY. Replays one coin's Binance USD-M futures trades in time order (trade by trade),
// builds the footprint, asks the decision engine at every 5m close, and manages the open idea on every single trade.
// Usage: bun research/plan-41/run-coin.ts NEARUSDT
import { Ctx, M5, newBar, addTrade, iso, type Bar, type Plan, type NoTrade } from "./orderflow";
const sym = process.argv[2], ROOT = process.env.PLAN41_DIR ?? "/tmp/plan41", ZIPS = `${ROOT}/zips`;
const FROM = process.env.PLAN41_FROM ?? "2026-05-15", START = Date.parse(process.env.PLAN41_START ?? "2026-06-01T00:00:00Z"), END = Date.parse(process.env.PLAN41_END ?? "2026-07-01T00:00:00Z");
const SLIP = 0.0002; // 0.02% on every market fill (entry, stop, early exit); limit take-profits fill at their price
const f = (x: number) => (x >= 100 ? x.toFixed(2) : x >= 1 ? x.toFixed(4) : x.toFixed(6));
type Fill = { t: number; ref: number; px: number; frac: number; type: string; reason: string };
type Pos = { id: string; plan: Plan; s: 1 | -1; decisionT: number; entryT: number; entryRef: number; entry: number; stop: number; stop0: number; R0: number; tp1: number; tp: number;
  partial: boolean; rem: number; fills: Fill[]; notes: { t: number; text: string }[]; bars: number; mfe: number; holds: number; stopKind: string };
let ctx: Ctx | undefined, cur: Bar | undefined, pos: Pos | undefined, pendingPlan: Plan | undefined, pendingT = 0;
let pendingExit: { frac: number; type: string; reason: string } | undefined;
let coolUntil = 0, seq = 0, lastP = 0, lastT = 0, nTrades = 0;
const ideas: any[] = [], noTrades: NoTrade[] = [], csv: string[] = ["time,open,high,low,close,volume,buy_volume,sell_volume,delta,cum_delta,trades,poc,buy_imbalances,sell_imbalances,stacked_buy_zones,stacked_sell_zones,levels(bin_price:sell:buy)"];
const ntSeen = new Map<string, number>(); let evalCount = 0;

function exit(t: number, ref: number, frac: number, type: string, reason: string, market: boolean) {
  const p = pos!; const px = market ? ref * (1 - p.s * SLIP) : ref;
  p.fills.push({ t, ref, px, frac, type, reason }); p.rem -= frac;
  if (p.rem > 1e-9) { p.partial = true; const be = p.entry * (1 + p.s * 0.0015); if (p.s * (ref - be) > 0 && p.s * (be - p.stop) > 0) { p.stop = be; p.stopKind = "breakeven"; p.notes.push({ t, text: `Stop moved to breakeven + costs (${f(be)}) after the partial exit` }); } return; }
  const gross = p.fills.reduce((a, x) => a + x.frac * p.s * (x.px - p.entry), 0), fee = 0.0005 * (p.entry + p.fills.reduce((a, x) => a + x.frac * x.px, 0));
  const r = (gross - fee) / p.R0;
  ideas.push({ id: p.id, sym, dir: p.s > 0 ? "LONG" : "SHORT", setup: p.plan.setup, decisionT: p.decisionT, entryT: p.entryT, entryRef: p.entryRef, entry: p.entry, stop0: p.stop0, tp1: p.tp1, tp: p.tp, tpName: p.plan.tpName,
    rr: Math.abs(p.tp - p.entry) / p.R0, riskPct: p.R0 / p.entry, level: `${p.plan.level.name} ${f(p.plan.level.p)}`, score: p.plan.score, need: p.plan.need, regime: p.plan.regime, evidence: p.plan.evidence,
    fills: p.fills, notes: p.notes, holds: p.holds, mfeR: p.mfe, netR: r, netPct: (gross - fee) / p.entry, exitT: t });
  if (r < 0) coolUntil = t + 6 * M5;
  pos = undefined;
}

function manage(c: Ctx) {
  const p = pos!, s = p.s, n = c.b5.length, b = c.b5[n - 1]; p.bars++;
  p.mfe = Math.max(p.mfe, (s * ((s > 0 ? b.h : b.l) - p.entry)) / p.R0);
  const r = (s * (b.c - p.entry)) / p.R0, avgV = c.b5.slice(n - 21, n - 1).reduce((a, x) => a + x.v, 0) / 20;
  const d3 = b.delta + c.b5[n - 2].delta + c.b5[n - 3].delta, oppStack = (s > 0 ? b.stackSell : b.stackBuy).length > 0, oppEdge = -s * (b.buyImb - b.sellImb);
  const oppFlow = (oppStack || oppEdge >= 3) && s * d3 < -0.5 * avgV && s * (b.c - b.o) < 0, t = b.t + M5, buf = Math.max(0.25 * c.atr5, 0.0008 * b.c);
  const side = s > 0 ? "sell" : "buy";
  if (p.bars >= 2 && !p.partial && s * (b.c - p.plan.level.p) < 0 && s * b.delta < 0)
    return (pendingExit = { frac: p.rem, type: "CLOSE EARLY – THESIS INVALIDATED", reason: `5m candle closed at ${f(b.c)}, back beyond the ${p.plan.level.name} (${f(p.plan.level.p)}) with delta ${b.delta.toFixed(0)} — the rejection that justified the trade failed (price accepted beyond the level)` });
  if (oppFlow) {
    const why = `${oppStack ? `stacked ${side} imbalance` : `${oppEdge} more ${side} than ${s > 0 ? "buy" : "sell"} diagonal imbalances`} with three-candle delta ${d3.toFixed(0)} (${((Math.abs(d3) / avgV) * 100).toFixed(0)}% of an average candle's volume) and a ${s > 0 ? "bearish" : "bullish"} close at ${f(b.c)}`;
    if (!p.partial && r < 0.5) return (pendingExit = { frac: p.rem, type: "CLOSE EARLY – OPPOSING ORDER FLOW", reason: `Aggressive ${side}ers took control before the trade progressed (${r.toFixed(2)}R): ${why}` });
    if (!p.partial) return (pendingExit = { frac: 0.5, type: "PARTIALLY CLOSE", reason: `Opposing order flow while in profit (${r.toFixed(2)}R): ${why} — half taken off, remainder protected` });
    const ns = (s > 0 ? b.l : b.h) - s * buf;
    if (s * (ns - p.stop) > 0 && s * (b.c - ns) > 0) { p.stop = ns; p.stopKind = "trailing"; p.notes.push({ t, text: `Opposing order flow (${why}) — stop tightened to ${f(ns)}` }); }
    return;
  }
  const loc = b.h > b.l ? (b.c - b.l) / (b.h - b.l) : 0.5;
  if (!p.partial && r >= 0.75 && s * b.delta > 0.5 * avgV && (s > 0 ? loc < 0.4 : loc > 0.6))
    return (pendingExit = { frac: 0.5, type: "PARTIALLY CLOSE", reason: `Absorption against the trade at ${r.toFixed(2)}R: candle delta ${b.delta.toFixed(0)} in the trade's direction but it closed in the ${s > 0 ? "lower" : "upper"} part of its range — aggressive ${s > 0 ? "buyers" : "sellers"} are being absorbed` });
  if (!p.partial && p.bars >= 18 && p.mfe < 0.5)
    return (pendingExit = { frac: p.rem, type: "CLOSE EARLY – THESIS INVALIDATED", reason: `Momentum exhaustion: 90 minutes after entry the best progress was ${p.mfe.toFixed(2)}R — no displacement followed the order-flow signal` });
  const rg = c.regime();
  if (!p.partial && rg.dir === -s && r < 1 && !p.plan.regime.startsWith(s > 0 ? "downtrend" : "uptrend"))
    return (pendingExit = { frac: p.rem, type: "CLOSE EARLY – THESIS INVALIDATED", reason: `Higher-timeframe context turned against the trade — ${rg.desc}` });
  if (p.partial) {
    const q = [...c.piv15].reverse().find((x) => x.kind === -s && x.t > p.entryT);
    if (q) { const ns = q.p - s * buf; if (s * (ns - p.stop) > 0 && s * (b.c - ns) > 0) { p.stop = ns; p.stopKind = "trailing"; p.notes.push({ t, text: `Stop trailed behind the new confirmed 15m swing ${s > 0 ? "low" : "high"} ${f(q.p)} → ${f(ns)}` }); } }
  }
  p.holds++;
}

function closeBar() {
  const b = cur!; cur = undefined; const c = ctx!; c.push(b);
  csv.push([iso(b.t), b.o, b.h, b.l, b.c, +b.v.toFixed(4), +b.buy.toFixed(4), +b.sell.toFixed(4), +b.delta.toFixed(4), +b.cvd.toFixed(4), b.n, +b.poc.toPrecision(8), b.buyImb, b.sellImb, b.stackBuy.length, b.stackSell.length,
    [...b.lv].sort((x, y) => x[0] - y[0]).map(([k, e]) => `${+(k * c.bin).toPrecision(8)}:${+e[0].toFixed(2)}:${+e[1].toFixed(2)}`).join("|")].join(","));
  const t = b.t + M5; if (t < START || t >= END || !c.ready()) return;
  if (pos) { if (!pendingExit) manage(c); return; }
  if (t < coolUntil) return;
  evalCount++;
  const res = [c.sweep(1), c.sweep(-1), c.pullback(1), c.pullback(-1)];
  let best: Plan | undefined;
  for (const r of res) {
    if (!r) continue;
    if ("stop" in r) { if (!best || r.score - r.need > best.score - best.need) best = r; }
    else { const k = `${r.s}|${r.level}|${r.reason.slice(0, 12)}`; if ((ntSeen.get(k) ?? 0) < t - 6 * M5) noTrades.push(r); ntSeen.set(k, t); }
  }
  if (best) { c.used.add(best.level.key); pendingPlan = best; pendingT = t; }
}

function onTrade(t: number, p: number, q: number, sellAggr: boolean) {
  const bt = Math.floor(t / M5) * M5;
  if (cur && bt !== cur.t) closeBar();
  if (!ctx) ctx = new Ctx(sym, binFor(p));
  if (pendingPlan) {
    const pl = pendingPlan; pendingPlan = undefined;
    if (t - pendingT < M5) {
      const entry = p * (1 + pl.s * SLIP), R0 = Math.abs(entry - pl.stop);
      pos = { id: `${sym.replace("USDT", "")}-${String(++seq).padStart(3, "0")}`, plan: pl, s: pl.s, decisionT: pendingT, entryT: t, entryRef: p, entry, stop: pl.stop, stop0: pl.stop, R0, tp1: pl.tp1, tp: pl.tp,
        partial: false, rem: 1, fills: [], notes: [], bars: 0, mfe: 0, holds: 0, stopKind: "initial" };
    }
  } else if (pos && pendingExit) { const e = pendingExit; pendingExit = undefined; exit(t, p, Math.min(e.frac, pos.rem), e.type, e.reason, true); }
  if (pos) {
    const s = pos.s;
    if (s * (p - pos.stop) <= 0) exit(t, p, pos.rem, pos.stopKind === "initial" ? "STOP LOSS" : pos.stopKind === "breakeven" ? "BREAKEVEN STOP" : "TRAILING STOP", `Price traded through the ${pos.stopKind} stop ${f(pos.stop)} — ${pos.stopKind === "initial" ? "the structural invalidation level was broken" : "the protected remainder was stopped out"}`, true);
    else if (s * (p - pos.tp) >= 0) exit(t, pos.tp, pos.rem, "FULLY CLOSE – TAKE PROFIT", `Target reached: ${pos.plan.tpName} at ${f(pos.tp)}`, false);
    else if (!pos.partial && s * (p - pos.tp1) >= 0) exit(t, pos.tp1, 0.5, "PARTIALLY CLOSE", `First objective reached at ${f(pos.tp1)} (${(Math.abs(pos.tp1 - pos.entry) / pos.R0).toFixed(2)}R) — half taken off into the first opposing level`, false);
  }
  if (!cur) cur = newBar(bt, p);
  addTrade(cur, p, q, sellAggr, ctx.bin); lastP = p; lastT = t; nTrades++;
}
const TICK: Record<string, number> = { NEARUSDT: 0.001, LINKUSDT: 0.001, PENGUUSDT: 0.000001 };
/** Footprint price-level size: the tick multiple nearest to 0.05% of the first price seen (fixed before the study month starts). */
function binFor(p: number) { const tk = TICK[sym]; return Math.max(1, Math.round((p * 0.0005) / tk)) * tk; }

for (let d = Date.parse(FROM + "T00:00:00Z"); d < END; d += 86_400_000) {
  const day = new Date(d).toISOString().slice(0, 10), file = `${ZIPS}/${sym}-aggTrades-${day}.zip`;
  const text = new TextDecoder().decode(Bun.spawnSync(["unzip", "-p", file], { stdout: "pipe", maxBuffer: 2 ** 31 - 1 } as any).stdout);
  if (!text.length) throw new Error(`missing data ${file}`);
  let i = text.charCodeAt(0) > 57 ? text.indexOf("\n") + 1 : 0;
  while (i < text.length) {
    let j = text.indexOf("\n", i); if (j < 0) j = text.length;
    const a = text.slice(i, j).split(","); i = j + 1; if (a.length < 7) continue;
    onTrade(+a[5], +a[1], +a[2], a[6].trim().toLowerCase() === "true");
  }
}
if (cur) closeBar();
if (pos) exit(lastT, lastP, pos.rem, "FULLY CLOSE – END OF BACKTEST", "June ended with the position still open; closed at the last June trade price", true);
await Bun.write(`${ROOT}/out/${sym}.json`, JSON.stringify({ sym, bin: ctx!.bin, trades: nTrades, bars: csv.length - 1, evaluations: evalCount, ideas, noTrades }));
await Bun.write(`${ROOT}/out/${sym}-footprint-5m.csv.gz`, Bun.gzipSync(Buffer.from(csv.join("\n"))));
console.log(sym, "trades", nTrades, "bars", csv.length - 1, "bin", ctx!.bin, "ideas", ideas.length, "noTrades", noTrades.length, "netR", ideas.reduce((a, x) => a + x.netR, 0).toFixed(2));
