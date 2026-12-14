# Plan-38 report builder: reads /tmp/plan38/reports (from backtest.ts) and writes plan38-full-report.md.
import json, csv
R = "/tmp/plan38/reports"
d = json.load(open(f"{R}/plan38-summary.json"))
rows = list(csv.DictReader(open(f"{R}/plan38-all-signals.csv")))
trades = list(csv.DictReader(open(f"{R}/plan38-account-trades.csv")))
usd = lambda v: ("+" if v >= 0 else "−") + f"${abs(v):,.2f}"
v, S, A = d["verification"], d["signals"], d["account"]
wr = lambda tp, sl: f"{tp/(tp+sl)*100:.2f}%" if tp + sl else "—"
L = ["# Plan-38 — LinReg Candles + Kalman Buy with next-candle entry rule, NEARUSDT / LINKUSDT / PENGUUSDT, June and July 2026", "",
 f"Indicator: `linreg_kalman_buy.pine` (Working_Latest_Version-2.pine, SHA-256 7217ee69…), default inputs, Binance 5-minute chart. **This upload is byte-for-byte the same file as the Plan-36 indicator** (it is the closed-candle version, not the Plan-37 instant version). Signals {d['window']['signals_from']} → {d['window']['signals_to']} UTC; open trades followed to {d['window']['follow_up_to']} UTC.", "",
 f"Execution: Binance USD-M futures. Next-candle entry checked trade by trade with Binance's official futures trade archive (aggTrades). Taker fee {d['costs']['taker_fee_pct']}% per fill, slippage {d['costs']['slippage_pct']}% per fill, real funding rates. The owner wrote LINUSDT; that contract does not exist, so LINKUSDT was used (as in Plan-36/37).", "",
 "## 1. Were the previous problems fixed?", "",
 "| Problem | Status | Evidence |", "|---|---|---|",
 f"| Entry calculated from LinReg candles instead of real Binance prices | **Still present** | Entry = LinReg close, stop = LinReg low (default Candle Source \"LinReg candle\"). Exact match with the real price at the signal moment: {v['exact_price_match_futures']} of {v['signals']} (futures), {v['exact_price_match_spot']} of {v['signals']} (spot chart). |",
 f"| ~0.25% average entry price difference | **Still present** | Average gap {v['gap_vs_futures_abs_pct']:.3f}% vs futures and {v['gap_vs_spot_abs_pct']:.3f}% vs the spot chart close. Entry is below the real price on {v['entry_below_market']} of {v['signals']} signals (average {v['gap_vs_futures_signed_pct']:+.3f}%). The average stop is only {v['avg_stop_pct']:.3f}% away, so the gap is about as large as the whole stop. At {v['market_at_or_below_stop_at_signal']} signals the real price was already at or below the stop. |",
 "| Waits for the 5-minute candle to close | **Yes, still waits** | This file has `barstate.isconfirmed` again (Plan-36 version). Every signal appears exactly when its candle closes, never inside the candle. |",
 f"| Entry timing delay | **Present by design** | Signal = candle close (up to 5 minutes after the conditions start). With the next-candle rule the trade fills on average {v['avg_wait_to_fill_sec']:.0f} seconds after the signal, when it fills at all. |", "",
 "Conclusion: none of the price problems are fixed. This file is the Plan-36 version; the Plan-37 change (removing `barstate.isconfirmed`) is not in it, and that change would not have fixed the price anyway.", "",
 "## 2. Repainting", "",
 "**No, this version does not repaint.** It only signals on closed candles and uses no other timeframe.", "",
 "| Coin | Chart from 25 May | From 15 May | From 1 May | Identical | Real-time moments checked | Differences |", "|---|---:|---:|---:|---:|---:|---:|"]
for r in v["repaint"]:
    L.append(f"| {r['symbol']} | {r['from_25_may']} | {r['from_15_may']} | {r['from_1_may']} | {r['identical_1_may']} / {r['identical_15_may']} | {r['realtime_samples']} | {r['realtime_mismatches']} |")
L += ["", "Real-time check: the chart was rebuilt as it looked at 457 past moments per coin (every 4 hours, only candles closed by then) and compared with today's reloaded chart — no signal appeared, moved or disappeared. Intrabar: no signal can appear inside a candle, so none can vanish after a reload.", "",
 "## 3. Next-candle entry rule", "",
 "For each signal the bot waits for the next 5-minute candle and buys only if a real Binance futures trade reaches the indicator's entry price (for a BUY: price at or below the entry). Otherwise the signal expires for good. SL and TP never move. The indicator has **BUY (LONG) signals only**, so no SHORT rule was needed.", "",
 f"Tick data check: for all {v['tick_low_matches_1m_low']} next candles, the lowest trade in the tick archive equals the lowest price of the official 1-minute candles. Minutes that touched both SL and TP: {v['ambiguous_minutes_resolved_by_ticks']}.", "",
 "## 4. Signal results (every signal, independent of the account)", "",
 "| | Signals | Expired | Other (not entered) | Entry reached | TP | SL | Win rate | Indicator's own TP / SL |", "|---|---:|---:|---:|---:|---:|---:|---:|---:|"]
def srow(n, x): return f"| {n} | {x['signals']} | {x['expired']} | {x['other_not_entered']} | {x['entry_reached']} | {x['tp']} | {x['sl']} | {wr(x['tp'], x['sl'])} | {x['indicator_tp']} / {x['indicator_sl']} |"
L.append(srow("**Total**", S["total"]))
for x in S["per_coin"]: L.append(srow(x["symbol"], x))
for x in S["months"]: L.append(srow({"2026-06": "June", "2026-07": "July"}[x["month"]], x))
L += ["", f"\"Other\" = the first trade that reached the entry was already at or below the stop, so a buy would be stopped at once; not entered.", "",
 f"Why the win rate falls from 56.75% to {wr(S['total']['tp'], S['total']['sl'])}: the indicator's entry is usually below the real price, so the rule only fills when the price falls back after the signal. The signals where the price kept rising (the winners on the indicator's chart) mostly expire; the ones that fill are the ones already moving toward the stop. Average real reward:risk at the fill: 1:{v['avg_reward_to_risk_at_fill']:.2f} (1:3 kept — the rule fills at the entry price). Expired signals missed the entry by {v['expired_avg_miss_pct']:.3f}% on average.", "",
 "## 5. Account ($10, 10 slots, 10% risk, dynamic leverage, cross)", "",
 "| Item | Value |", "|---|---|",
 f"| Starting balance | ${A['start']:.2f} |", f"| Ending balance | ${A['end']:.2f} |", f"| Overall P&L | {usd(A['net_usd'])} |",
 f"| Total signals | {S['total']['signals']} |", f"| Eligible signals (entry reached) | {S['total']['entry_reached']} |",
 f"| Expired / missed (entry not reached in the next candle) | {S['total']['expired']} |",
 f"| Executed trades in the account | {A['trades']} |", f"| Take profit | {A['tp']} |", f"| Stop loss | {A['sl']} |", f"| Win rate | {A['win_rate']:.2f}% |",
 f"| Total fees | ${A['fees_usd']:.2f} |", f"| Funding | ${A['funding_usd']:.2f} |", f"| Maximum drawdown | {A['max_drawdown_pct']:.2f}% |",
 f"| Balance first below $1 | {A['balance_below_1_usd_at']} UTC |", f"| Most slots used at once | {A['max_slots_used']} |"]
for reason, n in A["skipped_reasons"]: L.append(f"| Entry reached but not opened: {reason} | {n} |")
L += ["", "| Coin / month | Trades | TP | SL | Net P&L | Fees |", "|---|---:|---:|---:|---:|---:|"]
for x in A["per_coin"]: L.append(f"| {x['symbol']} | {x['trades']} | {x['tp']} | {x['sl']} | {usd(x['net_usd'])} | ${x['fees_usd']:.2f} |")
for x in A["months"]: L.append(f"| {x['month']} | {x['trades']} | {x['tp']} | {x['sl']} | {usd(x['net_usd'])} | ${x['fees_usd']:.2f} |")
L += ["", "After 12 June the balance was too small for Binance's minimum order sizes (LINK needs $20 notional), so later entries could not be opened (\"Below exchange minimum\"). Fees: each round trip costs about 0.10% of the position, about a third of the 0.27% average stop, so every trade starts around −0.37R.", "",
 "## 6. Live bot compatibility", "",
 "| Question | Answer |", "|---|---|",
 "| Can the bot receive instant signals? | No — signals come only at candle close (this is the closed-candle version). |",
 f"| Does the real Binance entry match the indicator entry? | No — 0 exact matches; average gap {v['gap_vs_futures_abs_pct']:.2f}%, almost the full stop distance. |",
 "| Can the next-candle confirmation be implemented reliably? | Yes technically: a limit buy at the entry price placed at the next candle's open and cancelled at its close. |",
 "| Can SL and TP be executed? | Yes, as Binance stop/take-profit orders at the original levels. |",
 "| Can 1:3 be kept? | Yes on paper, because the fill is at the entry price — but only 20.6% of the filled signals reach the target. |",
 "| Can the bot expire signals after the next candle? | Yes (cancel the unfilled order at the candle close). |",
 "| Could price mismatch, delay or repaint cause wrong trades? | No repaint. The price mismatch is the cause of the losses: the rule turns it into adverse selection. |", "",
 f"**Recommendation: NO.** The next-candle rule can be built, but on real Binance prices it lost the $10 account (→ ${A['end']:.2f}) by 12 June. The underlying problem — entry, stop and target come from the LinReg line, not from the real price — is still in the indicator.", "",
 "## 7. Every trade in the account", "",
 "| # | Coin | Signal (UTC) | Ind. entry | Exec. entry | SL | TP | Lev. | Executed (UTC) | Exit (UTC) | Exit price | Fees | Net P&L | Result |", "|---:|---|---|---:|---:|---:|---:|---:|---|---|---:|---:|---:|---|"]
for i, t in enumerate(trades, 1):
    L.append(f"| {i} | {t['symbol']} | {t['signal_time_utc']} | {t['indicator_entry']} | {t['execution_entry']} | {t['stop_loss']} | {float(t['take_profit']):.6g} | {t['leverage']} | {t['execution_time_utc']} | {t['exit_time_utc']} | {t['exit_price']} | {t['fees']} | {t['net_pnl']} | {t['result']} |")
L += ["", "## 8. Files", "", "- `plan38-all-signals.csv` — every one of the 504 signals: signal time, direction, original entry/SL/TP, real execution entry and time, leverage, exit time/price, fees, P&L, result (TP / SL / Expired / Other).",
 "- `plan38-expired-signals.csv` — separate list of the signals rejected because the entry price was never reached in the next 5-minute candle (plus the Other cases).",
 "- `plan38-account-trades.csv` — every trade in the $10 account.", "- `plan38-summary.json` — all numbers.", "",
 "Research only: the live bot, website, database and Telegram were not changed; Live Trading stays OFF."]
open(f"{R}/plan38-full-report.md", "w").write("\n".join(L) + "\n")
print("ok", len(L))
