// Plan-44 — RESEARCH ONLY. Builds the frozen report (summary.json), the Markdown reports and CSV files from a finished backtest folder.
//   bun research/plan-44/report.ts            (PLAN44_OUT = backtest folder, PLAN44_REPORT = where the files go)
import { mkdirSync } from "node:fs";
import { DAY } from "./data";
import { RULES, SYMBOLS, type Session, type Sig, type Skip } from "./engine";
const OUT = process.env["PLAN44_OUT"] ?? "/tmp/plan44/out", REP = process.env["PLAN44_REPORT"] ?? "/tmp/plan44/report"; mkdirSync(REP, { recursive: true });
const signals = (await Bun.file(`${OUT}/signals.json`).json()) as Sig[], skips = (await Bun.file(`${OUT}/skips.json`).json()) as Skip[], sessions = (await Bun.file(`${OUT}/sessions.json`).json()) as Session[], meta = await Bun.file(`${OUT}/meta.json`).json();
const iso = (t?: number) => (t ? new Date(t).toISOString().slice(0, 16).replace("T", " ") : ""), ym = (t: number) => new Date(t).toISOString().slice(0, 7);
const MONTH: Record<string, string> = { "01": "January", "02": "February", "03": "March", "04": "April", "05": "May", "06": "June", "07": "July", "08": "August", "09": "September", "10": "October", "11": "November", "12": "December" };
const FIXED: number | null = meta.fixed_rr ?? null, PLAN = FIXED ? "Plan-45" : "Plan-44", PFX = FIXED ? "plan45" : "plan44", TITLE = `${PLAN} — Market Profile PBD / P-Setup backtest${FIXED ? ` (Take Profit fixed 1:${FIXED})` : ""}`;
const monthName = (m: string) => `${MONTH[m.slice(5)]} ${m.slice(0, 4)}`;
export function stats(x: Sig[]) {
  const n = (st: string) => x.filter((s) => s.status === st).length, closed = x.filter((s) => s.netR !== undefined).sort((a, b) => a.exitT! - b.exitT!);
  let run = 0, maxRun = 0, eq = 0, peak = 0, dd = 0;
  for (const s of closed) { if (s.netR! < 0) { run++; if (run > maxRun) maxRun = run; } else run = 0; eq += s.netR!; if (eq > peak) peak = eq; if (peak - eq > dd) dd = peak - eq; }
  const tp = n("TP HIT"), sl = n("SL HIT"), r2 = (v: number) => +v.toFixed(2);
  return { total: x.length, long: x.filter((s) => s.dir === "LONG").length, short: x.filter((s) => s.dir === "SHORT").length, filled: x.filter((s) => s.fill !== undefined).length, tp, sl, active: n("ACTIVE"), invalidated: n("INVALIDATED"), missed: n("MISSED ENTRY"), ambiguous: n("AMBIGUOUS"),
    win_rate: tp + sl ? r2((tp / (tp + sl)) * 100) : null, closed: closed.length, closed_profitable: closed.filter((s) => s.netR! > 0).length, closed_win_rate: closed.length ? r2((closed.filter((s) => s.netR! > 0).length / closed.length) * 100) : null,
    avg_rr: x.length ? r2(x.reduce((a, s) => a + s.rr, 0) / x.length) : null, gross_r: r2(closed.reduce((a, s) => a + s.grossR!, 0)), net_r: r2(closed.reduce((a, s) => a + s.netR!, 0)), net_pct: r2(closed.reduce((a, s) => a + s.netPct!, 0)), cost_r: r2(closed.reduce((a, s) => a + s.costR!, 0)),
    avg_duration_min: closed.length ? r2(closed.reduce((a, s) => a + (s.exitT! - s.filledAt!), 0) / closed.length / 60_000) : null, max_consecutive_losses: maxRun, max_drawdown_r: r2(dd) };
}
type S = ReturnType<typeof stats>;
const months = [...new Set(sessions.map((s) => ym(s.day)))].sort();
const count = <T,>(rows: T[], key: (r: T) => string) => { const m: Record<string, number> = {}; for (const r of rows) m[key(r)] = (m[key(r)] ?? 0) + 1; return Object.entries(m).sort((a, b) => b[1] - a[1]).map(([reason, n]) => ({ reason, n })); };
function regime(ss: Session[], sg: Sig[], sk: Skip[]) {
  const imb = ss.filter((s) => s.regime === "IMBALANCE").length;
  return { sessions: ss.length, imbalance: imb, balance: ss.length - imb, imbalance_pct: ss.length ? +((imb / ss.length) * 100).toFixed(1) : 0, weekly: count(ss, (s) => s.weekly), bias: count(ss, (s) => s.bias), valid_setups: sg.length, skipped_setups: sk.length,
    failed_breakouts: sg.filter((s) => s.status === "INVALIDATED" || s.status === "SL HIT").length, breakouts_inside_value: ss.reduce((a, s) => a + s.breakoutsInsideValue, 0),
    no_trade_reasons: count(ss.filter((s) => !s.signals), (s) => s.reason), skip_reasons: count(sk, (k) => k.reason) };
}
const inMonth = (m: string) => ({ sg: signals.filter((s) => ym(s.t - 60_000) === m), ss: sessions.filter((s) => ym(s.day) === m), sk: skips.filter((k) => ym(k.t - 60_000) === m) });
const summary = {
  study: meta.study ?? "plan-44", fixed_rr: FIXED, rr_check: meta.rr_check ?? null,
  id: `MP${FIXED ? `-1to${FIXED}` : ""}-${new Date(meta.from).toISOString().slice(0, 10)}_${new Date(meta.to - DAY).toISOString().slice(0, 10)}`, from: meta.from, to: meta.to, generated_at: meta.generated_at, rules: meta.rules, coins: meta.coins,
  ambiguous_candles: meta.ambiguous_candles, ambiguous_resolved_from_trades: meta.ambiguous_resolved_from_trades,
  combined: stats(signals), regime: regime(sessions, signals, skips),
  months: months.map((m) => { const x = inMonth(m); return { month: m, name: monthName(m), stats: stats(x.sg), regime: regime(x.ss, x.sg, x.sk), coins: SYMBOLS.map((c) => ({ symbol: c, stats: stats(x.sg.filter((s) => s.sym === c)) })) }; }),
  per_coin: SYMBOLS.map((c) => ({ symbol: c, stats: stats(signals.filter((s) => s.sym === c)), regime: regime(sessions.filter((s) => s.sym === c), signals.filter((s) => s.sym === c), skips.filter((k) => k.sym === c)) })),
};
await Bun.write(`${OUT}/summary.json`, JSON.stringify(summary, null, 1));

const v = (x: number | null, unit = "") => (x === null ? "—" : `${x}${unit}`);
const head = "| | Signals | Long | Short | Entries filled | TP hit | SL hit | Invalidated | Missed entry | Ambiguous | Active | Win rate (TP vs SL) | Profitable closed trades | Avg R:R | Net R after costs | Net % (unleveraged) | Avg duration | Max losses in a row | Max drawdown |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|";
const line = (name: string, s: S) => `| ${name} | ${s.total} | ${s.long} | ${s.short} | ${s.filled} | ${s.tp} | ${s.sl} | ${s.invalidated} | ${s.missed} | ${s.ambiguous} | ${s.active} | ${v(s.win_rate, "%")} | ${s.closed_profitable} of ${s.closed} (${v(s.closed_win_rate, "%")}) | ${s.avg_rr === null ? "—" : `1:${s.avg_rr}`} | ${s.net_r}R | ${s.net_pct}% | ${v(s.avg_duration_min, " min")} | ${s.max_consecutive_losses} | ${s.max_drawdown_r}R |`;
const regimeMd = (r: ReturnType<typeof regime>) => [`- Sessions (coin-days): ${r.sessions}. **Imbalance (trading allowed): ${r.imbalance} (${r.imbalance_pct}%)**, balance / no direction: ${r.balance} (${(100 - r.imbalance_pct).toFixed(1)}%).`,
  `- Weekly context: ${r.weekly.map((x) => `${x.reason} ${x.n}`).join(", ")}.`, `- Daily bias: ${r.bias.map((x) => `${x.reason} ${x.n}`).join(", ")}.`,
  `- Valid PBD / P-Setups (signals): ${r.valid_setups}. Skipped setups: ${r.skipped_setups}. Failed breakouts (invalidated or stopped): ${r.failed_breakouts}. Micro-balance breakouts that stayed inside value (not monitored): ${r.breakouts_inside_value}.`, ``,
  `NO TRADE sessions and their reasons:`, ``, `| Reason | Sessions |`, `|---|---|`, ...r.no_trade_reasons.map((x) => `| ${x.reason} | ${x.n} |`), ``, `Skipped setups and their reasons:`, ``, `| Reason | Setups |`, `|---|---|`, ...(r.skip_reasons.length ? r.skip_reasons.map((x) => `| ${x.reason} | ${x.n} |`) : ["| none | 0 |"]), ``];
const sigTable = (x: Sig[]) => [`| Signal ID | Time (UTC) | Side | Weekly | Daily bias | Setup | Entry | Stop Loss | Take Profit | R:R | Fill | Outcome | Outcome time | Duration | Net R |`, `|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|`,
  ...x.map((s) => `| ${s.id} | ${iso(s.t)} | ${s.dir} | ${s.weekly} | ${s.bias} | ${s.setup["shape"]} | ${s.entry} | ${s.stop} | ${s.target} | 1:${s.rr.toFixed(2)} | ${s.fill ?? "—"} | ${s.status} | ${iso(s.exitT)} | ${s.exitT && s.filledAt ? `${Math.round((s.exitT - s.filledAt) / 60_000)} min` : "—"} | ${s.netR === undefined ? "—" : `${s.netR.toFixed(2)}R`} |`), ``];
const intro = `Historical signals and reports only. No orders, no account, no API key, no Telegram or email. Data: real Binance USDT-M futures 1-minute candles from Binance's public data archive. Coins: ${SYMBOLS.join(", ")}.`;
const slug: Record<string, string> = {};
for (const m of summary.months) {
  const x = inMonth(m.month), file = `${PFX}-${m.name.toLowerCase().replace(" ", "-")}-report.md`; slug[m.month] = file;
  await Bun.write(`${REP}/${file}`, [`# ${TITLE}: ${m.name}`, ``, intro, ``, `**TOTAL SIGNALS ${m.stats.total} | TOTAL TP HIT ${m.stats.tp} | TOTAL STOP LOSS HIT ${m.stats.sl}** | invalidated ${m.stats.invalidated} | missed ${m.stats.missed} | ambiguous ${m.stats.ambiguous} | active ${m.stats.active} | win rate ${v(m.stats.win_rate, "%")}`, ``,
    `## Results`, ``, head, ...m.coins.map((c) => line(c.symbol, c.stats)), line(`**${m.name}**`, m.stats), ``, `## Balance vs imbalance`, ``, ...regimeMd(m.regime), `## Every signal`, ``, ...sigTable(x.sg), `Definitions, rules and limitations: see the combined report.`, ``].join("\n"));
}
const c = summary.combined, claim = c.win_rate !== null && c.win_rate >= 80;
const md = [`# ${TITLE}: combined report, ${iso(meta.from).slice(0, 10)} to ${iso(meta.to - DAY).slice(0, 10)}`, ``, intro, ``,
  `**TOTAL SIGNALS ${c.total} | TOTAL TP HIT ${c.tp} | TOTAL STOP LOSS HIT ${c.sl}**`, ``, `Active ${c.active} · Invalidated ${c.invalidated} · Missed entries ${c.missed} · Ambiguous ${c.ambiguous} · Win rate (TP vs SL) ${v(c.win_rate, "%")}`, ``,
  `Generated signals: ${c.total}. Entry reached and theoretically filled (market order at the next 1-minute open): ${c.filled}. Under this entry model "reached" and "filled" are the same; a signal whose next candle opens more than 0.25R away, or is missing, is a MISSED ENTRY.`, ``,
  ...(FIXED ? [`**Take Profit rule (the only change from Plan-44):** LONG: TP = Entry + (Entry − Stop Loss) × ${FIXED}. SHORT: TP = Entry − (Stop Loss − Entry) × ${FIXED}. Checked on every signal: **${meta.rr_check.exact} of ${meta.rr_check.total} signals have exactly 1:${FIXED}**; none has any other ratio. Entry, Stop Loss, signal conditions, costs and outcome rules are unchanged.`, ``] : []),
  `## 1. Monthly and combined results`, ``, head, ...summary.months.map((m) => line(m.name, m.stats)), line("**Combined**", c), ``, `## 2. Per coin (June–August)`, ``, head, ...summary.per_coin.map((p) => line(p.symbol, p.stats)), ``,
  `## 3. Month by coin`, ``, head, ...summary.months.flatMap((m) => m.coins.map((x) => line(`${m.name} · ${x.symbol}`, x.stats))), ``,
  `- Win rate (TP vs SL) = TP ÷ (TP + SL). It leaves out INVALIDATED trades, which were closed early when the breakout failed; "Profitable closed trades" counts every closed trade (TP, SL and invalidated) after costs and is the honest success rate.`,
  `- Net R = result in units of the trade's own risk after modelled costs: market entry ${RULES.taker * 100}% fee + ${RULES.slip * 100}% slippage + one tick of spread; target as a limit order ${RULES.maker * 100}%; stop or early close as a market order ${RULES.taker * 100}% + ${RULES.slip * 100}% + one tick. Total costs: ${c.cost_r}R; before costs ${c.gross_r}R.`,
  `- Net % = sum of each trade's price return after costs, with no leverage and no compounding. Max drawdown and losses in a row are measured on closed trades in order of exit.`, ``,
  `## 4. Balance vs imbalance (calculated, not assumed)`, ``, ...regimeMd(summary.regime),
  `## 5. Verdict`, ``,
  `- **The "80–90% win rate" claim is ${claim ? "matched on the narrow TP-vs-SL count only" : "NOT supported"}.** TP vs SL: ${c.tp} vs ${c.sl} = ${v(c.win_rate, "%")}. Counting every closed trade, ${c.closed_profitable} of ${c.closed} made money after costs (${v(c.closed_win_rate, "%")}).`,
  `- Net result over three months and three coins: **${c.net_r}R after costs** (${c.gross_r}R before costs; costs alone ${c.cost_r}R), ${c.net_pct}% unleveraged. Worst run: ${c.max_consecutive_losses} losing trades in a row; maximum drawdown ${c.max_drawdown_r}R.`,
  `- ${c.invalidated} of ${c.filled} filled signals (${c.filled ? ((c.invalidated / c.filled) * 100).toFixed(0) : 0}%) were failed breakouts closed early: price closed back inside the micro-balance. Breakouts out of 1-minute balances fail often, and each failure pays the full trading cost.`,
  `- Only ${c.total} signals in ${summary.regime.sessions} coin-days: the sample is small, so the percentages are not statistically reliable in either direction.`, ``,
  `## 6. Rules used (written once, checked on May data, then June–August run once with nothing tuned${FIXED ? `; Plan-45 changes only the Take Profit, at the owner's request, and reruns the same months from scratch` : ""})`, ``,
  `- **Profiles (approximation):** volume profiles are built from 1-minute candles; each candle's volume is spread evenly over the ~0.1% price bins its range covers. Sessions are UTC days; weeks start Monday 00:00 UTC. VPOC = bin with the most volume; value area = 70% of volume around it.`,
  `- **Weekly context:** yesterday's completed session against the weekly profile that preceded it. Bullish (bearish) imbalance = yesterday's VPOC and close above its VAH (below its VAL); balanced = both inside its value; otherwise transition / unconfirmed.`,
  `- **Daily bias:** bullish when the last three completed days have rising VPOCs and yesterday's value area (VAH and VAL) is higher than the day before; bearish mirrored; otherwise flat / overlapping.`,
  `- **Trading allowed** only when the daily bias has a direction and the weekly context is the same-direction imbalance or a transition. Weekly balanced, daily flat or conflicting = NO TRADE for that day, recorded with the reason.`,
  `- **Acceptance:** a ${RULES.balanceBars}-minute micro-balance (range ≤ ${RULES.balanceAtr} × the 4-hour average 1-minute range) must form entirely beyond yesterday's VAH (long) or VAL (short).`,
  `- **PBD / P-Setup:** the last 60 minutes' profile must be a P- or D-shape for a long (b- or D-shape for a short). The breakout is a 1-minute close beyond the micro-balance with a body ≥ ${RULES.bodyMin * 100}% of its range, range ≥ the average, ≥ ${RULES.takerMin * 100}% of its volume from aggressive buyers (sellers) and ≥ ${RULES.volMult} × the balance's average volume. Signal at that candle's close.`,
  `- **Entry:** market order at the next 1-minute open. **Stop Loss:** ${RULES.bufferPct * 100}% beyond the micro-balance. **Take Profit:** ${FIXED ? `always exactly ${FIXED} × the risk from the signal's Entry and Stop Loss (fixed 1:${FIXED}); no profile level or other target is used.` : `nearest profile level between ${RULES.minRR}R and ${RULES.maxRR}R (previous day/week extremes, VAH/VAL/VPOC, today's extreme), otherwise a ${RULES.objectiveRR}R expansion objective.`} Fixed at signal creation.${FIXED ? ` The ratio is measured from the signal's Entry price; the theoretical fill is the next 1-minute open, so the result of a TP in R can differ slightly from 3.` : ""}`,
  `- **Failed breakout:** a 1-minute close back inside the micro-balance beyond its point of control closes the trade at that price = INVALIDATED.`,
  `- **Same-candle conflict:** TP and SL in one 1-minute candle is checked against Binance's trade-by-trade archive; if that cannot decide it, the signal is AMBIGUOUS. This happened ${meta.ambiguous_candles} time(s); ${meta.ambiguous_resolved_from_trades} resolved.`, ``,
  `## 7. Measured vs inferred — limitations`, ``,
  `- **Measured:** 1-minute open/high/low/close, volume and taker-buy volume from Binance (aggressive buying share is Binance's own figure).`,
  `- **Inferred / approximated:** volume-at-price inside a candle (spread evenly over its range); single prints (price bins touched by only one completed 30-minute bracket, from candle ranges — reported as supporting information, never required); P/D/b shapes (position of the VPOC in the last hour's range). No true TPO chart, footprint or order-book data was used, so absorption is not measured.`,
  `- The video's method is discretionary. These fixed rules are one objective reading of it, not Tom Vorwald's own trades; a different reading would give different results.`,
  `- No historical bid/ask is available: spread is modelled as one price tick and slippage as ${RULES.slip * 100}% per market order. News events are not identified from a calendar; only extreme candles (> ${RULES.spikeAtr} × average range) are skipped as possible news.`,
  `- Fees are Binance's default rates without discounts; funding is ignored. No account, position size or leverage is simulated.`, ``,
  `## 8. Data check`, ``, `| Coin | 1m candles in range | Missing | History used from | Tick | Profile bin | SHA-256 of candles |`, `|---|---|---|---|---|---|---|`,
  ...Object.entries(meta.coins).map(([k, x]: [string, any]) => `| ${k} | ${x.candles_in_range} of ${x.candles_expected} | ${x.missing_candles}${x.missing_periods.length ? ` (${x.missing_periods.join("; ")})` : ""} | ${x.history_from.slice(0, 10)} | ${x.tick_size} | ${x.profile_bin} | ${x.sha256.slice(0, 16)}… |`), ``,
  `## 9. Every signal`, ``, ...sigTable(signals)];
await Bun.write(`${REP}/${PFX}-combined-june-august-2026-report.md`, md.join("\n"));
const q = (x: unknown) => `"${String(x ?? "").replace(/"/g, '""')}"`;
await Bun.write(`${REP}/${PFX}-signals.csv`, ["signal_id,coin,time_utc,direction,weekly_regime,daily_bias,vpoc_direction,weekly_vpoc,weekly_vah,weekly_val,day_vpoc,day_vah,day_val,setup_shape,balance_low,balance_high,breakout_close,taker_buy_share_pct,volume_vs_balance,single_print_bins,entry_signal_price,stop_loss,take_profit,risk_reward,take_profit_basis,fill_price,fill_time_utc,outcome,outcome_time_utc,exit_price,duration_min,gross_r,cost_r,net_r,net_pct,outcome_reason,explanation",
  ...signals.map((s) => [s.id, s.sym, iso(s.t), s.dir, s.weekly, s.bias, q(s.vpocDir), s.levels["weekly_vpoc"], s.levels["weekly_vah"], s.levels["weekly_val"], s.levels["day_vpoc"], s.levels["day_vah"], s.levels["day_val"], s.setup["shape"], s.setup["balance_low"], s.setup["balance_high"], s.setup["breakout_close"], s.setup["taker_buy_share_pct"], s.setup["volume_vs_balance"], s.setup["single_print_bins_behind"],
    s.entry, s.stop, s.target, s.rr.toFixed(3), q(s.targetBasis), s.fill ?? "", iso(s.filledAt), s.status, iso(s.exitT), s.exitPrice ?? "", s.exitT && s.filledAt ? Math.round((s.exitT - s.filledAt) / 60_000) : "", s.grossR?.toFixed(3) ?? "", s.costR?.toFixed(3) ?? "", s.netR?.toFixed(3) ?? "", s.netPct?.toFixed(4) ?? "", q(s.exitReason), q(s.why)].join(","))].join("\n"));
await Bun.write(`${REP}/${PFX}-skipped-setups.csv`, ["time_utc,coin,direction,reason,detail", ...skips.map((k) => [iso(k.t), k.sym, k.dir, q(k.reason), q(k.detail)].join(","))].join("\n"));
await Bun.write(`${REP}/${PFX}-daily-sessions.csv`, ["day,coin,weekly_regime,daily_bias,vpoc_direction,regime,direction,signals,skipped_setups,breakouts_inside_value,reason", ...sessions.map((s) => [iso(s.day).slice(0, 10), s.sym, s.weekly, s.bias, q(s.vpocDir), s.regime, s.direction ?? "", s.signals, s.skips, s.breakoutsInsideValue, q(s.reason)].join(","))].join("\n"));
console.log(md.slice(0, 40).join("\n"));
