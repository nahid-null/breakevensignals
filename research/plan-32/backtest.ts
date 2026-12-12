// Plan-32 offline study: Sniper RR Strategy exactly as the live bot runs it (src/lib/engine/sniper.ts, LIVE mode on Binance
// SPOT 5m), for the 40 selected coins, signals 1 Jun – 31 Jul 2026. Account: $100 practice, 5 slots, 20% of the balance as
// margin per trade, dynamic leverage through the live sizeTrade rules. Fills on Binance USD-M Futures 5m candles.
// Research only: never imported by the live bot, never writes to the hosted database or Telegram.
import { mkdirSync, writeFileSync, existsSync, readFileSync } from "node:fs";
import { exitInBar, runSniper, type Bar5, type SniperSignal } from "../../src/lib/engine/sniper";
import { SNIPER_SYMBOLS, verifySymbols, type ExchangeSymbol } from "../../src/lib/futures-bot/symbols";
import { DEFAULT_SETTINGS, applyClose, sizeTrade, type AccountState, type Bracket, type BotSettings, type SymbolFilters } from "../../src/lib/futures-bot/risk";

const M5 = 300_000, OUT = "/tmp/plan32";
const FROM = Date.UTC(2026, 5, 1), SIGNAL_END = Date.UTC(2026, 7, 1), WARM = FROM - 30 * 86_400_000, END = Date.UTC(2026, 8, 1);
const START_BALANCE = 100, TAKER = 0.0005;
const CFG: BotSettings = { ...DEFAULT_SETTINGS, sizing: "MARGIN", riskPct: 0.2, maxSlots: 5, leverage: 5 };
mkdirSync(`${OUT}/bars`, { recursive: true }); mkdirSync(`${OUT}/reports`, { recursive: true });

async function get(url: string, init?: RequestInit): Promise<any> {
  for (let i = 0; i < 6; i++) {
    try { const r = await fetch(url, { ...init, signal: AbortSignal.timeout(30_000) }); if (r.ok) return r.json(); if ([418, 451].includes(r.status)) throw new Error(`HTTP ${r.status}`); } catch (e) { if (i === 5) throw e; }
    await new Promise((s) => setTimeout(s, 2000 * (i + 1)));
  }
  throw new Error("request failed");
}
async function klines(base: string, path: string, symbol: string, tag: string): Promise<Bar5[]> {
  const file = `${OUT}/bars/${tag}-${symbol}.json`;
  if (existsSync(file)) return JSON.parse(readFileSync(file, "utf8"));
  const out: Bar5[] = []; let start = WARM;
  while (start < END) {
    const rows = await get(`${base}${path}?symbol=${symbol}&interval=5m&limit=1000&startTime=${start}&endTime=${END - 1}`) as any[][];
    if (!rows.length) break;
    for (const r of rows) if (r[0] + M5 <= END) out.push({ openTime: r[0], open: +r[1], high: +r[2], low: +r[3], close: +r[4], volume: +r[5] });
    start = rows[rows.length - 1]![0] + M5; if (rows.length < 1000) break;
  }
  writeFileSync(file, JSON.stringify(out)); return out;
}
/** Contiguous runs only: the strategy port refuses gaps (exchange maintenance), so each run is evaluated on its own. */
function runs(bars: Bar5[]): Bar5[][] {
  const out: Bar5[][] = []; let cur: Bar5[] = [];
  for (const b of bars) { if (cur.length && b.openTime - cur.at(-1)!.openTime !== M5) { out.push(cur); cur = []; } cur.push(b); }
  if (cur.length) out.push(cur); return out;
}
const iso = (t: number | null) => (t === null ? "" : new Date(t).toISOString().replace("T", " ").slice(0, 16));
const csv = (rows: Record<string, unknown>[]) => { const cols = Object.keys(rows[0] ?? { none: "" }); return [cols.join(","), ...rows.map((r) => cols.map((c) => String(r[c] ?? "")).join(","))].join("\n") + "\n"; };

const info = await get("https://fapi.binance.com/fapi/v1/exchangeInfo") as { symbols: ExchangeSymbol[] };
const checks = verifySymbols(SNIPER_SYMBOLS, info.symbols).filter((c) => c.supported);
const bracketList = (await get("https://www.binance.com/bapi/futures/v1/friendly/future/common/brackets", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" }))?.data?.brackets as { symbol: string; riskBrackets: any[] }[];
const brackets = new Map<string, Bracket[]>(bracketList.map((b) => [b.symbol, b.riskBrackets.map((r) => ({ notionalCap: +r.bracketNotionalCap, mmr: +r.bracketMaintenanceMarginRate, maxLeverage: +r.maxOpenPosLeverage }))]));

type Sig = SniperSignal & { indicator: string; indicatorExitAt: number | null };
const signals: Sig[] = []; const fut = new Map<string, Bar5[]>(); const funding = new Map<string, { t: number; r: number }[]>();
let historySignals = 0, historyTp = 0, historySl = 0; const failed: string[] = []; let n = 0;
const queue = [...checks];
await Promise.all(Array.from({ length: 4 }, async () => { for (let c; (c = queue.shift());) {
  try {
    const spot = await klines("https://api.binance.com", "/api/v3/klines", c.symbol, "spot");
    fut.set(c.symbol, await klines("https://fapi.binance.com", "/fapi/v1/klines", c.symbol, "fut"));
    funding.set(c.symbol, ((await get(`https://fapi.binance.com/fapi/v1/fundingRate?symbol=${c.symbol}&startTime=${FROM}&endTime=${END}&limit=1000`)) as any[]).map((f) => ({ t: +f.fundingTime, r: +f.fundingRate })));
    for (const run of runs(spot)) {
      for (const t of runSniper(c.symbol, run, "LIVE")) if (t.signal.barOpen >= FROM && t.signal.barOpen < SIGNAL_END) signals.push({ ...t.signal, indicator: t.result, indicatorExitAt: t.exitAt });
      for (const t of runSniper(c.symbol, run, "HISTORY")) if (t.signal.barOpen >= FROM && t.signal.barOpen < SIGNAL_END) { historySignals++; if (t.result === "TAKE PROFIT") historyTp++; if (t.result === "STOP LOSS") historySl++; }
    }
  } catch (e) { failed.push(`${c.symbol}: ${e instanceof Error ? e.message : e}`); }
  console.log(JSON.stringify({ progress: ++n, total: checks.length, symbol: c.symbol }));
} }));
signals.sort((a, b) => a.confirmedAt - b.confirmedAt || a.symbol.localeCompare(b.symbol));

// ---- Account replay: futures fill at the next 5m open, exits on futures candles at the indicator's stop/target. ----
const filters = (c: (typeof checks)[number]): SymbolFilters => ({ stepSize: c.step!, tickSize: c.tick!, minQty: c.min_qty ?? c.step!, maxQty: c.max_qty ?? Number.MAX_SAFE_INTEGER, minNotional: c.min_notional ?? 5 });
let acct: AccountState = { realizedBalance: START_BALANCE, peakBalance: START_BALANCE, dayStartBalance: START_BALANCE, consecutiveLosses: 0, pausedUntil: null, open: [] };
type Open = { id: string; exitAt: number; net: number; row: Record<string, unknown> };
let open: Open[] = []; const trades: Record<string, unknown>[] = []; const signalRows: Record<string, unknown>[] = [];
let maxDd = 0; let minBalance = START_BALANCE;
const settle = (until: number) => {
  for (const o of [...open].sort((a, b) => a.exitAt - b.exitAt)) if (o.exitAt <= until) {
    acct = applyClose(acct, o.id, o.net, o.exitAt, CFG); open = open.filter((x) => x !== o);
    o.row["balance_after"] = acct.realizedBalance.toFixed(4); trades.push(o.row);
    maxDd = Math.max(maxDd, (acct.peakBalance - acct.realizedBalance) / acct.peakBalance); minBalance = Math.min(minBalance, acct.realizedBalance);
  }
};
for (const s of signals) {
  settle(s.confirmedAt);
  const base = { symbol: s.symbol, side: s.side, signal_bar_open_utc: iso(s.barOpen), signal_close_utc: iso(s.confirmedAt), entry: s.entry, stop_loss: s.stop, take_profit: s.target,
    indicator_result: s.indicator, indicator_exit_utc: iso(s.indicatorExitAt) };
  const c = checks.find((x) => x.symbol === s.symbol)!, bars = fut.get(s.symbol)!;
  const k = bars.findIndex((b) => b.openTime === s.confirmedAt);
  if (k < 0) { signalRows.push({ ...base, bot: "SKIPPED", reason: "No futures candle at entry time" }); continue; }
  const fill = bars[k]!.open;
  if (s.side === "LONG" ? fill <= s.stop || fill >= s.target : fill >= s.stop || fill <= s.target) { signalRows.push({ ...base, bot: "SKIPPED", reason: "Price already beyond the stop or target" }); continue; }
  if (acct.open.some((t) => t.symbol === s.symbol)) { signalRows.push({ ...base, bot: "SKIPPED", reason: "Position already open on symbol" }); continue; }
  const sz = sizeTrade(acct, CFG, { symbol: s.symbol, side: s.side, entry: fill, stop: s.stop, filters: filters(c), brackets: brackets.get(s.symbol) }, s.confirmedAt);
  if (!sz.ok) { signalRows.push({ ...base, bot: "SKIPPED", reason: sz.reason }); continue; }
  let exit: { result: string; price: number; at: number } | null = null;
  for (let i = k; i < bars.length && !exit; i++) {
    const b = i === k ? bars[i]! : bars[i]!; const hit = exitInBar(s.side, b, s.stop, s.target);
    if (hit) exit = { result: hit.result, price: hit.price, at: b.openTime + M5 };
  }
  const margin = (sz.qty * fill) / sz.leverage;
  acct = { ...acct, open: [...acct.open, { id: s.id, slot: sz.slot, symbol: s.symbol, side: s.side, entry: fill, stop: s.stop, qty: sz.qty, margin, riskAmount: sz.riskAmount }] };
  signalRows.push({ ...base, bot: "TAKEN", reason: "" });
  const exitAt = exit?.at ?? END, exitPx = exit?.price ?? bars.at(-1)!.close;
  const gross = (s.side === "LONG" ? exitPx - fill : fill - exitPx) * sz.qty;
  const fees = (fill + exitPx) * sz.qty * TAKER;
  // Funding: longs pay positive rates, shorts receive them (notional at the entry price).
  const fund = (funding.get(s.symbol) ?? []).filter((f) => f.t > s.confirmedAt && f.t <= exitAt).reduce((a, f) => a + (s.side === "LONG" ? -1 : 1) * f.r * sz.qty * fill, 0);
  const net = gross - fees + fund;
  open.push({ id: s.id, exitAt, net, row: { symbol: s.symbol, side: s.side, slot: sz.slot, signal_close_utc: iso(s.confirmedAt), indicator_entry: s.entry, futures_fill: fill,
    stop_loss: s.stop, take_profit: s.target, leverage: sz.leverage, margin: margin.toFixed(4), notional: (sz.qty * fill).toFixed(4), qty: sz.qty,
    result: exit ? exit.result : "OPEN", exit_utc: exit ? iso(exit.at) : "", exit_price: exitPx, gross_pnl: gross.toFixed(4), fees: fees.toFixed(4), funding: fund.toFixed(4),
    net_pnl: net.toFixed(4), notes: sz.notes.join("; "), balance_after: "" } });
}
settle(Number.MAX_SAFE_INTEGER);
trades.sort((a, b) => String(a["signal_close_utc"]).localeCompare(String(b["signal_close_utc"])) || String(a["symbol"]).localeCompare(String(b["symbol"])));
writeFileSync(`${OUT}/reports/plan32-signals.csv`, csv(signalRows));
writeFileSync(`${OUT}/reports/plan32-trades.csv`, csv(trades));
const summary = {
  coins: checks.length - failed.length, failed, signals: signals.length,
  signal_tp: signals.filter((s) => s.indicator === "TAKE PROFIT").length, signal_sl: signals.filter((s) => s.indicator === "STOP LOSS").length, signal_open: signals.filter((s) => s.indicator === "OPEN").length,
  trades: trades.length, trade_tp: trades.filter((t) => t["result"] === "TAKE PROFIT").length, trade_sl: trades.filter((t) => t["result"] === "STOP LOSS").length, trade_open: trades.filter((t) => t["result"] === "OPEN").length,
  skipped: signalRows.filter((r) => r["bot"] === "SKIPPED").reduce<Record<string, number>>((a, r) => { const k = String(r["reason"]); a[k] = (a[k] ?? 0) + 1; return a; }, {}),
  start: START_BALANCE, end: acct.realizedBalance, max_drawdown_pct: maxDd * 100, min_balance: minBalance,
  leverage: trades.reduce<Record<string, number>>((a, t) => { const k = `${t["leverage"]}x`; a[k] = (a[k] ?? 0) + 1; return a; }, {}),
  history_mode: { signals: historySignals, tp: historyTp, sl: historySl },
  months: ["2026-06", "2026-07"].map((m) => { const ss = signals.filter((s) => iso(s.barOpen).startsWith(m)), ts = trades.filter((t) => String(t["signal_close_utc"]).startsWith(m) || (m === "2026-07" && String(t["signal_close_utc"]).startsWith("2026-08")));
    return { month: m, signals: ss.length, signal_tp: ss.filter((s) => s.indicator === "TAKE PROFIT").length, signal_sl: ss.filter((s) => s.indicator === "STOP LOSS").length, signal_open: ss.filter((s) => s.indicator === "OPEN").length,
      trades: ts.length, trade_tp: ts.filter((t) => t["result"] === "TAKE PROFIT").length, trade_sl: ts.filter((t) => t["result"] === "STOP LOSS").length, trade_open: ts.filter((t) => t["result"] === "OPEN").length,
      net: ts.reduce((a, t) => a + Number(t["net_pnl"]), 0) }; }),
};
writeFileSync(`${OUT}/reports/plan32-summary.json`, JSON.stringify(summary, null, 2));
console.log(JSON.stringify(summary));
