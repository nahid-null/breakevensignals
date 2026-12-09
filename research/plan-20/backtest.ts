// Plan-20 offline backtest: latest CRT_HTF_Zones indicator, all bot coins, last ~2 months of Binance USD-M 15m candles,
// sized with the bot's own rules (src/lib/futures-bot/risk.ts). No orders, no database, no Telegram.
import { writeFileSync } from "node:fs";
import { runLatestIndicator, type Bar15, type LatestSignal } from "../../engine-worker/futures-bot/latest-indicator";
import { REQUESTED_SYMBOLS, verifySymbols, type ExchangeSymbol } from "../../src/lib/futures-bot/symbols";
import { DEFAULT_SETTINGS, sizeTrade, applyClose, type AccountState } from "../../src/lib/futures-bot/risk";
const TF = 900_000, START_BAL = Number(process.env.START ?? 100), FEE = 0.0005;
const END = Math.floor(Date.now() / TF) * TF, FROM = Date.UTC(2026, 9, 1), WARM = 20 * 86_400_000;
async function klines(sym: string): Promise<Bar15[]> {
  const out: Bar15[] = []; let start = FROM - WARM;
  while (start < END) {
    const r = await fetch(`https://fapi.binance.com/fapi/v1/klines?symbol=${sym}&interval=15m&startTime=${start}&limit=1500`);
    const rows = (await r.json()) as any[]; if (!Array.isArray(rows) || !rows.length) break;
    for (const k of rows) if (k[0] + TF <= END) out.push({ openTime: k[0], open: +k[1], high: +k[2], low: +k[3], close: +k[4], volume: +k[5] });
    start = rows.at(-1)[0] + TF; if (rows.length < 1500) break;
  }
  // keep only the trailing gap-free run
  let i = out.length - 1; while (i > 0 && out[i]!.openTime - out[i - 1]!.openTime === TF) i--; return out.slice(i);
}
const info = (await (await fetch("https://fapi.binance.com/fapi/v1/exchangeInfo")).json()) as { symbols: ExchangeSymbol[] };
const coins = verifySymbols(REQUESTED_SYMBOLS, info.symbols).filter((c) => c.supported);
const bars = new Map<string, Bar15[]>(); const sigs: LatestSignal[] = []; const filt = new Map<string, any>(); let fail = 0;
for (const c of coins) {
  try {
    const b = await klines(c.symbol); bars.set(c.symbol, b); filt.set(c.symbol, c);
    const tick = c.tick ?? 0.0001;
    for (const s of await runLatestIndicator(c.symbol, tick, b)) if (s.confirmedAt >= FROM) sigs.push(s);
  } catch (e) { fail++; console.error(c.symbol, String(e).slice(0, 120)); }
}
sigs.sort((a, b) => a.confirmedAt - b.confirmedAt || a.symbol.localeCompare(b.symbol));
// Outcome of every signal on its own 15m candles (same candle touching both = stop, conservative).
function outcome(s: LatestSignal) {
  const b = bars.get(s.symbol)!; let i = b.findIndex((x) => x.openTime >= s.confirmedAt);
  for (; i >= 0 && i < b.length; i++) { const k = b[i]!;
    const hitS = s.side === "LONG" ? k.low <= s.stop : k.high >= s.stop, hitT = s.side === "LONG" ? k.high >= s.target : k.low <= s.target;
    if (hitS) return { res: "STOP" as const, at: k.openTime + TF, px: s.stop }; if (hitT) return { res: "TARGET" as const, at: k.openTime + TF, px: s.target }; }
  return { res: "OPEN" as const, at: Infinity, px: b.at(-1)!.close };
}
const out = sigs.map((s) => ({ s, o: outcome(s) }));
// Bot account replay with its real sizing rules.
let st: AccountState = { realizedBalance: START_BAL, peakBalance: START_BAL, dayStartBalance: START_BAL, consecutiveLosses: 0, pausedUntil: null, open: [] };
const cfg = DEFAULT_SETTINGS; const live: any[] = []; const trades: any[] = []; const skips: Record<string, number> = {};
const settle = (until: number) => { live.sort((a, b) => a.o.at - b.o.at); while (live.length && live[0].o.at <= until) { const t = live.shift();
  const gross = (t.s.side === "LONG" ? 1 : -1) * (t.o.px - t.s.entry) * t.qty, fees = FEE * t.qty * (t.s.entry + t.o.px), net = gross - fees;
  st = applyClose(st, t.id, net, t.o.at, cfg); Object.assign(t.rec, { result: t.o.res, exitPrice: t.o.px, closedAt: new Date(t.o.at).toISOString(), netPnl: +net.toFixed(4), balanceAfter: +st.realizedBalance.toFixed(4) }); } };
for (const { s, o } of out) {
  settle(s.confirmedAt);
  const f = filt.get(s.symbol);
  const r = sizeTrade(st, cfg, { symbol: s.symbol, side: s.side, entry: s.entry, stop: s.stop, filters: { stepSize: f.step, minQty: f.min_qty ?? 0, maxQty: f.max_qty ?? Infinity, tickSize: f.tick, minNotional: f.min_notional ?? 5 } }, s.confirmedAt);
  if (!r.ok) { skips[r.reason] = (skips[r.reason] ?? 0) + 1; continue; }
  const id = s.id; st = { ...st, open: [...st.open, { id, slot: r.slot, symbol: s.symbol, side: s.side, entry: s.entry, stop: s.stop, qty: r.qty, margin: r.margin, riskAmount: r.riskAmount }] };
  const rec: any = { symbol: s.symbol, side: s.side, openedAt: new Date(s.confirmedAt).toISOString(), slot: r.slot, entry: s.entry, stop: s.stop, target: s.target, qty: r.qty, notional: +r.notional.toFixed(2), margin: +r.margin.toFixed(4), leverage: r.leverage, riskUsd: +r.riskAmount.toFixed(4), result: "OPEN" };
  trades.push(rec); live.push({ id, s, o, qty: r.qty, rec });
}
settle(END);
const month = (t: number | string) => new Date(t).toISOString().slice(0, 7);
const months: Record<string, any> = {};
for (const { s, o } of out) { const m = (months[month(s.confirmedAt)] ??= { signals: 0, stops: 0, wins: 0, open: 0, botTrades: 0, botStops: 0, botWins: 0, net: 0 }); m.signals++; o.res === "STOP" ? m.stops++ : o.res === "TARGET" ? m.wins++ : m.open++; }
for (const t of trades) { const m = months[month(t.openedAt)]; m.botTrades++; if (t.result === "STOP") m.botStops++; if (t.result === "TARGET") m.botWins++; m.net += t.netPnl ?? 0; }
const res = { coins: coins.length, failed: fail, from: new Date(FROM).toISOString(), to: new Date(END).toISOString(), startBalance: START_BAL, endBalance: st.realizedBalance, months, skips, latest: out.slice(-2).map(({ s, o }) => ({ ...s, confirmed: new Date(s.confirmedAt).toISOString(), outcome: o.res })), trades };
writeFileSync("/tmp/plan20.json", JSON.stringify(res, null, 1));
console.log(JSON.stringify({ ...res, trades: trades.length }, null, 1));
