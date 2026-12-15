// Plan-43 — RESEARCH ONLY. Writes the backtest report (Markdown) and CSV files from the saved backtest output folders.
//   bun research/plan-43/report.ts /tmp/plan43/jun /tmp/plan43/may /tmp/plan43/jul      (first folder = main period)
import { mkdirSync } from "node:fs";
import { RULES, SYMBOLS, type Sig, type Skip } from "./fib";
const dirs = process.argv.slice(2), OUT = process.env["PLAN43_REPORT"] ?? "/tmp/plan43/report"; mkdirSync(OUT, { recursive: true });
const iso = (t?: number) => (t ? new Date(t).toISOString().slice(0, 16).replace("T", " ") : "");
const pct = (a: number, b: number) => (a + b ? `${((a / (a + b)) * 100).toFixed(1)}%` : "—");
type Run = { summary: any; signals: Sig[]; skips: Skip[] };
const runs: Run[] = [];
for (const d of dirs) runs.push({ summary: await Bun.file(`${d}/summary.json`).json(), signals: (await Bun.file(`${d}/signals.json`).json()) as Sig[], skips: (await Bun.file(`${d}/skips.json`).json()) as Skip[] });
function stats(x: Sig[]) {
  const n = (st: string) => x.filter((s) => s.status === st).length, closed = x.filter((s) => s.status === "TP HIT" || s.status === "SL HIT");
  return { total: x.length, long: x.filter((s) => s.dir === "LONG").length, short: x.filter((s) => s.dir === "SHORT").length, filled: x.filter((s) => s.filledAt !== undefined).length, tp: n("TP HIT"), sl: n("SL HIT"), active: n("ACTIVE"), missed: n("MISSED ENTRY"), inv: n("INVALIDATED"), amb: n("AMBIGUOUS"),
    dur: closed.length ? closed.reduce((a, s) => a + (s.exitT! - s.filledAt!), 0) / closed.length / 60_000 : 0, gross: closed.reduce((a, s) => a + s.grossR!, 0), net: closed.reduce((a, s) => a + s.netR!, 0), rr: x.length ? x.reduce((a, s) => a + s.rr, 0) / x.length : 0 };
}
const head = "| | Signals | Long | Short | Entries filled | TP hit | SL hit | Active | Missed entry | Invalidated | Ambiguous | Win rate | Avg duration | R before costs | Net R after costs |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|";
const line = (name: string, s: ReturnType<typeof stats>) => `| ${name} | ${s.total} | ${s.long} | ${s.short} | ${s.filled} | ${s.tp} | ${s.sl} | ${s.active} | ${s.missed} | ${s.inv} | ${s.amb} | ${pct(s.tp, s.sl)} | ${s.dur.toFixed(1)} min | ${s.gross.toFixed(1)}R | ${s.net.toFixed(1)}R |`;
const label = (r: Run) => `${new Date(r.summary.from).toISOString().slice(0, 10)} to ${new Date(r.summary.to - 86_400_000).toISOString().slice(0, 10)}`;
const main = runs[0]!, md: string[] = [];
md.push(`# Plan-43 — 1-Minute Fibonacci Scalping Strategy: signal backtest report`, ``, `Signals and reports only. No orders, no account, no leverage, no Telegram. Data: real Binance USDT-M futures 1-minute candles (public REST). Coins: ${SYMBOLS.join(", ")}.`, ``,
  `## 1. Main period: ${label(main)} (UTC)`, ``, head, ...SYMBOLS.map((c) => line(c, stats(main.signals.filter((s) => s.sym === c)))), line("**Combined**", stats(main.signals)), ``,
  `- "Signals" = every generated signal. "Entries filled" = only signals where price actually traded at least one tick through the 0.618 entry.`, `- Win rate = TP ÷ (TP + SL). Average reward-to-risk of a signal: 1:${stats(main.signals).rr.toFixed(2)}.`,
  `- Net R = theoretical R after costs: maker fee ${RULES.maker * 100}% on the limit entry and limit target; on a stop the taker fee ${RULES.taker * 100}%, ${RULES.slip * 100}% slippage and one tick of spread. Ambiguous signals are excluded from R.`, ``);
const missed = main.signals.filter((s) => s.status === "MISSED ENTRY");
md.push(`### Missed entries (${missed.length})`, ``, `- Price ran past the target without filling the entry: ${missed.filter((s) => s.exitReason!.startsWith("Price went beyond")).length}`, `- No fill within ${RULES.pendingBars} minutes: ${missed.filter((s) => s.exitReason!.startsWith("No fill")).length}`,
  `- Of all missed: touched the entry exactly without trading through (fill not assured): ${missed.filter((s) => s.touched).length}; entered the 0.50–0.618 zone but not 0.618: ${missed.filter((s) => !s.touched && s.zone).length}; never entered the zone: ${missed.filter((s) => !s.zone && !s.touched).length}`, ``);
const amb = main.signals.filter((s) => s.status === "AMBIGUOUS");
md.push(`### Ambiguous signals (${amb.length})`, ``, `- Entry and target inside the same 1-minute candle: ${amb.filter((s) => s.filledAt === undefined).length}`, `- Target and stop inside the same 1-minute candle after the fill: ${amb.filter((s) => s.filledAt !== undefined).length}`, `- None is counted as a win. If every ambiguous signal were a stop, net R would be about ${(stats(main.signals).net - amb.length * 1.3).toFixed(0)}R.`, ``);
const reasons: Record<string, number> = {}; for (const k of main.skips) reasons[k.reason] = (reasons[k.reason] ?? 0) + 1;
md.push(`### Setups that did not become signals (${main.skips.length}, each recorded with its reason)`, ``, `| Reason | Count |`, `|---|---|`, ...Object.entries(reasons).sort((a, b) => b[1] - a[1]).map(([r, n]) => `| ${r} | ${n} |`), ``,
  `Wick-only breaks (a wick beyond the swing but no close beyond it) were ignored and are not setups: ${Object.entries(main.summary.coins).map(([c, v]: [string, any]) => `${c} ${v.wick_only_breaks_ignored}`).join(", ")}.`, ``);
const days = new Map<string, Sig[]>(); for (const s of main.signals) { const d = iso(s.t).slice(0, 10); days.set(d, [...(days.get(d) ?? []), s]); }
md.push(`### Daily signal report`, ``, `| Day | Signals | Long | Short | Filled | TP | SL | Missed | Invalidated | Ambiguous | Win rate | Net R |`, `|---|---|---|---|---|---|---|---|---|---|---|---|`,
  ...[...days.entries()].sort().map(([d, x]) => { const s = stats(x); return `| ${d} | ${s.total} | ${s.long} | ${s.short} | ${s.filled} | ${s.tp} | ${s.sl} | ${s.missed} | ${s.inv} | ${s.amb} | ${pct(s.tp, s.sl)} | ${s.net.toFixed(1)}R |`; }), ``);
md.push(`### Data check`, ``, `| Coin | 1m candles | Missing | Gaps | Tick size | SHA-256 of candles used |`, `|---|---|---|---|---|---|`, ...Object.entries(main.summary.coins).map(([c, v]: [string, any]) => `| ${c} | ${v.candles_in_range} of ${v.candles_expected} | ${v.missing_candles} | ${v.data_gaps} | ${v.tick_size} | ${v.sha256.slice(0, 16)}… |`), ``);
if (runs.length > 1) md.push(`## 2. Additional date ranges (same fixed rules)`, ``, head, ...runs.slice(1).map((r) => line(label(r), stats(r.signals))), ``, `May contains the 20–31 May days on which the rule values were chosen, so it is not an independent test. July was run once, untouched.`, ``);
md.push(`## ${runs.length > 1 ? 3 : 2}. Rules used (fixed before June was run)`, ``,
  `- **Swing high/low:** a candle whose high/low is strictly beyond the ${RULES.pivot} candles on each side; only used ${RULES.pivot} candles later, when it is known.`,
  `- **Break of structure:** a 1-minute candle closes beyond the latest swing (wick-only breaks ignored). Bullish needs a higher low (the pullback low after the swing high is above the previous swing low); bearish needs a lower high.`,
  `- **Fibonacci anchors:** from the pullback low (high) to the impulse high (low). The impulse ends at the first candle that makes no new extreme; the signal is created at that candle's close.`,
  `- **Entry:** limit at the 0.618 retracement, rounded to the price tick (zone 0.50–0.618). **Stop Loss:** ${RULES.bufferPct * 100}% (at least one tick) beyond the 1.0 level. **Take Profit:** the impulse extreme = the previous swing high (LONG) / low (SHORT). Never changed after the signal.`,
  `- **Fill:** price must trade at least one tick through the entry. Not filled within ${RULES.pendingBars} minutes, or price runs past the target first → MISSED ENTRY. Opposite confirmed break before the fill → INVALIDATED.`,
  `- **Same-candle conflicts:** TP and SL (or entry and TP) inside one 1-minute candle → AMBIGUOUS. Entry and SL inside one candle → SL HIT (the entry lies between price and the stop, so the order is certain).`,
  `- **Filters:** impulse under ${RULES.minRangePct * 100}% of price or under ${RULES.minRangeAtr} × ATR(${RULES.atrLen}) = chop; last ${RULES.volShort} minutes' volume under ${RULES.volMinRatio * 100}% of the 24h average = low-volume session. One signal per coin at a time.`,
  `- **After a Stop Loss:** the opposite direction is only signalled on its own confirmed break of structure and retracement; nothing reverses automatically.`, ``,
  `## ${runs.length > 1 ? 4 : 3}. Limitations`, ``,
  `- The published strategy is discretionary; these are one objective, fixed reading of it, not the author's own trades.`, `- Results are theoretical R on last-price 1-minute candles. No order-book queue position is modelled; a limit fill needs a one-tick trade-through; the spread is assumed to be one tick.`,
  `- A TP is counted when price touches the target. A resting limit there might not fill on an exact touch.`, `- 1-minute candles cannot show the order of events inside a candle, hence the AMBIGUOUS class.`,
  `- On NEAR the price tick is coarse (0.001): on the smallest impulses the rounded entry can sit anywhere between the 0.50 and 0.618 levels.`, `- Fees are Binance's default rates, without discounts. Funding is ignored (average trade lasts minutes).`, `- No account, position sizing or leverage is simulated, as requested.`, ``);
await Bun.write(`${OUT}/plan43-full-report.md`, md.join("\n"));
const q = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
const all = runs.flatMap((r) => r.signals).sort((a, b) => a.t - b.t);
await Bun.write(`${OUT}/plan43-signals.csv`, ["signal_id,coin,direction,signal_time_utc,market_price,entry,stop_loss,take_profit,risk_reward,fib_0,fib_0.382,fib_0.5,fib_0.618,fib_0.786,fib_1,bos_level,bos_break_candle_utc,bos_close,impulse_start,impulse_start_utc,impulse_end,impulse_end_utc,previous_swing,entry_filled_utc,outcome,outcome_time_utc,exit_price,gross_r,net_r,outcome_reason,reasoning",
  ...all.map((s) => [s.id, s.sym, s.dir, iso(s.t), s.marketPrice, s.entry, s.stop, s.target, s.rr.toFixed(3), s.fib["0"], s.fib["0.382"], s.fib["0.5"], s.fib["0.618"], s.fib["0.786"], s.fib["1"], s.bos["broken_level"], iso(+s.bos["break_candle_open_time"]!), s.bos["break_candle_close"],
    s.anchors["impulse_start"], iso(+s.anchors["impulse_start_time"]!), s.anchors["impulse_end"], iso(+s.anchors["impulse_end_time"]!), s.anchors["previous_swing"], iso(s.filledAt), s.status, iso(s.exitT), s.exitPrice ?? "", s.grossR?.toFixed(3) ?? "", s.netR?.toFixed(3) ?? "", q(s.exitReason), q(s.reasoning)].join(","))].join("\n"));
await Bun.write(`${OUT}/plan43-skipped-setups.csv`, ["time_utc,coin,direction,reason,detail", ...runs.flatMap((r) => r.skips).sort((a, b) => a.t - b.t).map((k) => [iso(k.t), k.sym, k.dir, q(k.reason), q(k.detail)].join(","))].join("\n"));
console.log(md.slice(0, 22).join("\n"));
