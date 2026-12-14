# Plan-37 report builder: reads /tmp/plan37/reports (from backtest.ts) and writes plan37-full-report.md.
import json, csv, statistics
R = "/tmp/plan37/reports"
d = json.load(open(f"{R}/plan37-summary.json"))
rd = lambda f: list(csv.DictReader(open(f"{R}/{f}")))
usd = lambda v: ("+" if v >= 0 else "−") + f"${abs(v):,.2f}"
v, rs = d["verification"], d["real_signals"]
rr = [float(r["reward_to_risk_at_fill"]) for r in rd("plan37-real-price-all-signals.csv") if r["reward_to_risk_at_fill"]]
L = ["# Plan-37 — LinReg Candles + Kalman Buy (Instant Entry), NEARUSDT / LINKUSDT / PENGUUSDT, June and July 2026", "",
     f"Indicator: `linreg_kalman_buy_instant.pine` (SHA-256 7872cb26…), default inputs, Binance 5-minute candles. Signals {d['window']['signals_from']} → {d['window']['signals_to']} UTC; open trades followed to {d['window']['follow_up_to']} UTC. All coins long only (the indicator has BUY signals only). Costs: taker fee {d['costs']['taker_fee_pct']}% per fill, slippage {d['costs']['slippage_pct']}% per market fill, real funding rates.", "",
     "The owner wrote LINUSDT; there is no such Binance futures contract, so LINKUSDT was used (as in Plan-36).", "",
     "## 1. Were the previous problems fixed?", "",
     "| Problem | Status | Evidence |", "|---|---|---|",
     f"| Waits for the 5-minute candle to close | **Fixed** | `barstate.isconfirmed` removed. Replayed live, {v['ticks'][0]['signals']} of {v['live_signals']} signals appear in the 1st minute of the candle, average {v['avg_minutes_after_candle_open']:.2f} minutes after the candle opens instead of 5. |",
     f"| Entry calculated from LinReg candles instead of real Binance prices | **Still present** | Default Candle Source is still \"LinReg candle\": entry = `lrClose` (a regression line value), stop = `lrLow`. Only {v['exact_price_match']} of {v['live_signals']} entries equal the real price at the signal moment. |",
     f"| ~0.25% entry price difference | **Still present** | Average gap at the exact signal minute: {v['gap_vs_spot_abs_pct']:.3f}% vs the Binance spot price on the chart, {v['gap_vs_futures_abs_pct']:.3f}% vs the Binance futures price the bot buys at (on the reloaded chart: {v['history_gap_vs_spot_close_abs_pct']:.3f}%). The indicator's entry is usually BELOW the real price ({v['gap_vs_futures_signed_pct']:+.3f}% on average). {v['gap_over_0_10_pct']} signals differ by more than 0.10%. |",
     f"| Gap compared with the stop | **Still present** | The average stop is only {v['avg_stop_pct']:.3f}% below the entry; the price gap is {v['gap_vs_stop_ratio']*100:.0f}% of the stop distance on average. At {v['real_price_at_or_below_stop']} signals the real price was already at or below the stop. |",
     f"| Entry timing delay | **Mostly fixed** | No candle-close wait. The remaining delay is the time until the conditions become true inside the candle (minute 1: {v['ticks'][0]['signals']}, 2: {v['ticks'][1]['signals']}, 3: {v['ticks'][2]['signals']}, 4: {v['ticks'][3]['signals']}, 5: {v['ticks'][4]['signals']}). |", "",
     "Removing `barstate.isconfirmed` fixed the timing only. It did not fix the price: the entry still comes from the LinReg candle, not from Binance.", "",
     "## 2. Repainting", "",
     "**Yes, the instant version repaints.** The `varip` lock keeps a signal for the rest of its candle while the chart stays open, but TradingView does not store `varip` values: after a reload every candle is recalculated once, from its closed values.", "",
     "| Check | Result |", "|---|---|",
     f"| Signals while the chart is live (instant) | {v['live_signals']} |",
     f"| Signals on the reloaded chart | {v['history_signals']} |",
     f"| Live signals whose conditions were no longer true when their candle closed | {v['live_not_true_at_close']} |",
     f"| Live signals that disappear after a chart reload | {v['live_only_disappear_on_reload']} ({v['live_only_disappear_on_reload']/v['live_signals']*100:.1f}%) |",
     f"| Reloaded-chart signals that never appeared live (one-trade-at-a-time state differs) | {v['history_only_never_live']} |",
     f"| Same candle in both views | {v['same_bar_both']}; identical entry and stop only {v['same_bar_identical_levels']}; average entry change {v['same_bar_avg_entry_change_pct']:.3f}%; same TP/SL result {v['same_bar_same_result']} |", "",
     "Chart starting date (reloaded chart, starting 1 May, 15 May and 25 May):", "",
     "| Coin | From 25 May | From 15 May | From 1 May | Identical |", "|---|---:|---:|---:|---:|"]
for s in v["start_dates"]:
    L.append(f"| {s['symbol']} | {s['from_25_may']} | {s['from_15_may']} | {s['from_1_may']} | {s['identical_1']} |")
L += ["", "The starting date does not change the signals. The repaint comes only from instant (intrabar) signals.", "",
      "Live behaviour was replayed minute by minute from Binance 1-minute candles. Real TradingView ticks are more frequent, so live signals and disappearing signals are probably a little higher than shown.", "",
      "## 3. Signal results (indicator's own prices)", ""]
def sigtab(title, t):
    out = [f"**{title}: {t['total']['signals']} signals · TP {t['total']['tp']} · SL {t['total']['sl']} · win rate {t['total']['win_rate']:.2f}%**", "", "| | Signals | TP | SL | Win rate |", "|---|---:|---:|---:|---:|"]
    for c in t["per_coin"] + t["months"]:
        out.append(f"| {c.get('symbol', c.get('month'))} | {c['signals']} | {c['tp']} | {c['sl']} | {c['win_rate']:.2f}% |")
    return out + [""]
L += sigtab("Live (instant) signals — what the bot would receive", d["signals_live"])
L += sigtab("Reloaded chart — what TradingView shows afterwards", d["signals_reloaded"])
L += ["## 4. Real Binance Futures execution of every live signal (no account limits)", "",
      f"Market buy at the futures price of the signal minute (+slippage); stop and target orders at the indicator's exact levels, checked on futures 1-minute candles (stop first when both are touched in one minute).", "",
      f"**{rs['executable']} executable · TP {rs['tp']} · SL {rs['sl']} · win rate {rs['tp']/(rs['tp']+rs['sl'])*100:.2f}%** · {rs['skipped_price_beyond_level']} not executable (real price already past the stop or target). Real fill averages {rs['avg_real_entry_minus_indicator_pct']:+.3f}% above the indicator's entry, so the reward : risk at the real fill is median 1 : {statistics.median(rr):.2f} instead of 1 : 3.", "",
      "| Coin | TP | SL | Not executable |", "|---|---:|---:|---:|"]
for c in rs["per_coin"]:
    L.append(f"| {c['symbol']} | {c['tp']} | {c['sl']} | {c['skip']} |")
def acct(title, a, note):
    out = [f"### {title}", "", note, "",
           f"| Start | End | P&L | Trades | TP | SL | Win rate | Fees | Funding | Max drawdown | Max slots used |", "|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|",
           f"| $10.00 | ${a['end']:,.2f} | {usd(a['end']-a['start'])} | {a['trades']} | {a['tp']} | {a['sl']} | {a['win_rate']:.2f}% | ${a['fees_usd']:,.2f} | ${a['funding_usd']:,.2f} | {a['max_drawdown_pct']:.1f}% | {a['max_slots_used']} |", "",
           "| | Trades | TP | SL | Net P&L | Fees |", "|---|---:|---:|---:|---:|---:|"]
    for c in a["per_coin"] + a["months"]:
        out.append(f"| {c.get('symbol', c.get('month'))} | {c['trades']} | {c['tp']} | {c['sl']} | {usd(c['net_usd'])} | ${c['fees_usd']:,.2f} |")
    return out + [""]
L += ["", "## 5. $10 account, 10 slots, 10% risk per trade, dynamic leverage, cross margin", ""]
L += acct("A. Realistic: live signals executed on Binance Futures (main result)", d["account_real_execution"],
          f"Fees, slippage and funding included. The balance fell below $1 on {rs['balance_below_1_usd_at']} UTC; after that the minimum Binance order would risk far more than 10%, so later signals could not be traded. Skipped: " + ", ".join(f"{k} {n}" for k, n in rs["account_skip_reasons"]) + ".")
L += acct("B. Live signals at the indicator's own prices (not achievable)", d["account_live_indicator_prices"], "Fees included, no slippage. Skipped: " + ", ".join(f"{k} {n}" for k, n in rs["live_account_skip_reasons"]) + ".")
L += acct("C. Reloaded-chart signals at the indicator's own prices (what TradingView shows; not achievable)", d["account_reloaded_indicator_prices"], "Fees included, no slippage.")
L += ["## 6. Live bot compatibility", "",
      "| Question | Answer |", "|---|---|",
      "| Can the bot receive instant signals? | Yes technically (it can run the same calculation on the forming candle), but about 28% of them would vanish on the chart afterwards. |",
      f"| Does the Binance entry match the indicator entry? | **No.** Average {rs['avg_real_entry_minus_indicator_pct']:+.3f}% worse, close to the whole stop distance. |",
      "| Can SL and TP be executed? | Yes, as Binance stop/target orders at the indicator's levels — but against a different entry. |",
      f"| Is 1:3 kept? | **No.** Median 1 : {statistics.median(rr):.2f} at the real fill. |",
      "| Can price mismatch / delay / repaint cause wrong live trades? | **Yes**: wrong entry price, shrunken reward, and trades taken on signals that no longer exist on the chart. |", "",
      "**Recommendation: NO.** Do not connect this indicator to the live bot in its current form.", ""]
L += ["## 7. Every live signal (indicator prices)", "", "| Coin | Candle (UTC) | Signal time | Min | Dir | Entry | SL | TP | On reloaded chart | Result | Exit candle | Exit |", "|---|---|---|---:|---|---:|---:|---:|---|---|---|---:|"]
for r in rd("plan37-live-signals.csv"):
    L.append(f"| {r['symbol']} | {r['candle_utc']} | {r['signal_time_utc']} | {r['minute_in_candle']} | LONG | {r['entry']} | {r['stop']} | {r['target']} | {'yes' if r['on_reloaded_chart']=='true' else 'NO'} | {r['result']} | {r['exit_candle_utc']} | {r['exit']} |")
def trades(title, f):
    out = ["", f"## {title}", "", "| Slot | Coin | Signal (UTC) | Dir | Indicator entry | Fill | SL | TP | Lev | Notional | Exit (UTC) | Exit | Result | Fees | Net | Balance |", "|---:|---|---|---|---:|---:|---:|---:|---:|---:|---|---:|---|---:|---:|---:|"]
    for r in rd(f):
        out.append(f"| {r['slot']} | {r['symbol']} | {r['signal_utc']} | LONG | {r['indicator_entry']} | {r['fill_entry']} | {r['stop']} | {r['target']} | {r['leverage']} | {r['notional']} | {r['exit_utc']} | {r['exit']} | {r['result']} | {r['fees']} | {r['net_pnl']} | {r['balance_after']} |")
    return out
L += trades("8. Every trade — A. realistic Binance Futures execution", "plan37-real-execution-trades.csv")
L += trades("9. Every trade — B. live signals at the indicator's prices", "plan37-indicator-price-trades.csv")
L += ["", "Other files: plan37-reloaded-chart-signals.csv (every reloaded-chart signal), plan37-real-price-all-signals.csv (real outcome of every live signal), plan37-price-check.csv (indicator vs real price at each signal), plan37-skipped.csv.", "",
      "Limits: live behaviour replayed from 1-minute candles, not TradingView ticks; not compared with a TradingView export; past results do not predict future results."]
open(f"{R}/plan37-full-report.md", "w").write("\n".join(L) + "\n")
print("ok", len(L), statistics.median(rr))
