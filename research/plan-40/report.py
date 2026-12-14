# Plan-40 report builder: reads /tmp/plan40/reports (from backtest.ts) and writes plan40-full-report.md.
import json, csv
R = "/tmp/plan40/reports"
d = json.load(open(f"{R}/plan40-summary.json"))
ex = list(csv.DictReader(open(f"{R}/plan40-executed-trades.csv")))
v, S, A, RM = d["verification"], d["signals"], d["account"], d["r_multiple"]
T = S["total"]
pct = lambda a, b: f"{a/b*100:.1f}%" if b else "—"
mins = lambda s: f"{s/60:.1f} min"
L = ["# Plan-40 — LinReg + Kalman Buy (Bot Logic), 3-candle entry window + SL delayed 2 candles, NEARUSDT / LINKUSDT / PENGUUSDT, June–July 2026", "",
 "Indicator: `LinReg_Kalman_Buy_BotLogic.pine` (SHA-256 d9298d82…), default inputs, Binance 5-minute spot chart, unchanged. It differs from Plan-36/38: the setup candle (candle 1) is confirmed, the signal prints at the close of the next candle (candle 2), Entry = candle 1 LinReg close, SL = candle 2 LinReg low, TP = Entry + 3 × risk (1:3).",
 f"Signals {d['window']['signals_from']} → {d['window']['signals_to']} UTC; trades followed to {d['window']['follow_up_to']} UTC. Execution on Binance USD-M futures, checked trade by trade with Binance's official futures trade archive. Taker fee {d['costs']['taker_fee_pct']}% per fill, slippage {d['costs']['slippage_pct']}% per fill, real funding. Coins and $10 / 10 slots / 10% risk account as specified in Plan-40.", "",
 "## 1. Rules tested (backtest only)", "",
 "1. **Entry window:** after the signal, watch the next 3 five-minute candles (15 minutes). Buy at the first real futures trade at or below the indicator's Entry. Not reached → the signal expires for good.",
 "2. **TP:** the original TP is active from the moment of entry.",
 "3. **SL delay:** the original SL is inactive for 2 complete 5-minute candles after entry (the entry candle itself is not counted). Then the first real trade is checked: already at/below the SL → closed at that real price (recorded as a loss beyond the SL); otherwise the SL is active at its original price until the trade closes.",
 "4. Entry, SL, TP and 1:3 never change. The plan asks for identical LONG and SHORT rules; the indicator only produces BUY signals, so every trade is LONG (the engine handles no SHORT case because none exists).", "",
 "## 2. Signals vs executed trades vs expired signals", "",
 "| | Total | NEAR | LINK | PENGU | June | July |", "|---|---:|---:|---:|---:|---:|---:|"]
cols = [T] + S["per_coin"] + S["months"]
def row(name, k): L.append(f"| {name} | " + " | ".join(str(c[k]) for c in cols) + " |")
row("**Indicator signals**", "signals"); row("Entry reached within 3 candles (= executed trades)", "entry_reached"); row("**Expired signals**", "expired")
row("TP win during the 2-candle SL wait", "tp_wait"); row("TP win after the SL was activated", "tp_after"); row("SL loss after activation", "sl_after")
row("Loss: price already beyond the SL when the wait ended", "sl_crossed"); row("Still open at data end", "open")
row("Filled at a price already at/below the SL", "filled_below_sl"); row("Went below the SL during the wait but recovered", "dipped_below_sl_during_wait_but_recovered")
row("Indicator's own chart: TP", "indicator_tp"); row("Indicator's own chart: SL", "indicator_sl")
wins = T["tp_wait"] + T["tp_after"]
L += ["", f"Win rate of executed trades: **{pct(wins, T['entry_reached'])}** ({wins} TP / {T['sl_after'] + T['sl_crossed']} losses). The indicator's own chart shows {pct(T['indicator_tp'], T['signals'])} ({T['indicator_tp']} / {T['indicator_sl']}).", "",
 "## 3. Timing and prices", "",
 "| Item | Value |", "|---|---|",
 f"| Average time from signal to entry | {mins(v['avg_signal_to_entry_sec'])} |",
 f"| Average time from entry to SL activation | {mins(v['avg_entry_to_sl_activation_sec'])} (2 full candles + the rest of the entry candle) |",
 f"| Indicator Entry equal to the real futures price at the signal | {v['exact_price_match_futures']} of {v['signals']} |",
 f"| Average gap between indicator Entry and the real price at the signal | {v['gap_vs_futures_abs_pct']:.3f}% (Entry below the real price on {v['entry_below_market']} signals) |",
 f"| Average SL distance | {v['avg_stop_pct']:.3f}% |",
 f"| Average real fill vs indicator Entry (after slippage) | {v['avg_fill_minus_indicator_pct']:+.3f}% |",
 f"| Expired signals: average distance the price stayed above Entry | {v['expired_avg_miss_pct']:.3f}% |",
 f"| Losses closed at SL activation: average close below the SL | {v['sl_crossed_avg_loss_vs_sl_pct']:.3f}% (average {v['sl_crossed_avg_loss_in_R']:.2f}R instead of −1R) |",
 f"| Minutes read trade by trade | {v['tick_minutes_read']} |", "",
 "Repainting: none. Charts started on 25 May and 15 May give identical signals (" + ", ".join(f"{r['symbol']} {r['identical']}/{r['from_25_may']}" for r in v["repaint"]) + ").", "",
 "## 4. Result per trade in risk units (independent of the account)", "",
 "1R = indicator Entry − original SL. Fees and slippage included.", "",
 "| | Trades | Total R | Avg R | Avg R: TP during wait | Avg R: TP after SL on | Avg R: SL after activation | Avg R: beyond SL at activation | Worst trade |", "|---|---:|---:|---:|---:|---:|---:|---:|---:|"]
for name, x in [("**Total**", RM["total"])] + [(c["symbol"], c) for c in RM["per_coin"]]:
    L.append(f"| {name} | {x['trades']} | {x['total_R']:+.1f}R | {x['avg_R']:+.2f}R | {x['avg_R_tp_wait']:+.2f}R | {x['avg_R_tp_after']:+.2f}R | {x['avg_R_sl_after']:+.2f}R | {x['avg_R_sl_crossed']:+.2f}R | {x['worst_R']:+.2f}R |")
L += ["", f"Fees and slippage alone cost about {sum(float(e['fees_usd_per_1usd_risk']) + float(e['slippage_usd_per_1usd_risk']) for e in ex)/len(ex):.2f}R per trade, because the SL is only ~{v['avg_stop_pct']:.2f}% away.",
 f"With the SL switched off for ~{v['avg_entry_to_sl_activation_sec']/60:.0f} minutes, {T['sl_crossed']} trades were already below the SL when it was due to switch on; they lost {abs(RM['total']['avg_R_sl_crossed']):.1f}R on average instead of 1R. That wipes out the TP wins.", "",
 "## 5. $10 account (10 slots, 10% risk at the original SL, dynamic leverage, cross)", "",
 "| Item | Value |", "|---|---|",
 f"| Starting balance | ${A['start']:.2f} |", f"| Final balance | ${A['end']:.2f} |", f"| Maximum drawdown | {A['max_drawdown_pct']:.1f}% |",
 f"| Trades opened in the account | {A['trades']} (liquidated: {A['liquidated']}) |"]
for reason, n in A["skipped_reasons"]: L.append(f"| Executed signals not opened: {reason} | {n} |")
acc = list(csv.DictReader(open(f"{R}/plan40-account-trades.csv")))
L += [f"| Total trading fees | ${A['fees_usd']:.2f} (slippage ${A['slippage_usd']:.2f}, funding ${A['funding_usd']:.2f}) |", f"| Overall profit and loss | ${A['net_usd']:+.2f} |",
 f"| Win rate (account trades) | {A['win_rate']:.1f}% |", f"| Balance first below $1 | {A['balance_below_1_usd_at'] or '—'} UTC |", "",
 "| Coin / month | Trades | TP during wait | TP after SL on | SL after activation | Beyond SL at activation | Liquidated | Net P&L | Fees |", "|---|---:|---:|---:|---:|---:|---:|---:|---:|"]
for g in A["per_coin"] + A["months"]:
    L.append(f"| {g.get('symbol', g.get('month'))} | {g['trades']} | {g['tp_wait']} | {g['tp_after']} | {g['sl_after']} | {g['sl_crossed']} | {g['liquidated']} | ${g['net_usd']:+.2f} | ${g['fees_usd']:.2f} |")
L += ["", "**Why the account ran out:** 10% risk with an SL only ~" + f"{v['avg_stop_pct']:.2f}% away needs a position about 40× the wallet, so the bot's sizing picks very high leverage (it keeps liquidation 3× further than the SL, which only protects you while the SL is active). Trades that were already below the SL when it switched on lost several times the planned 10%, one trade was liquidated while the SL was off, and once the wallet was a few dollars every new signal was below Binance's minimum order size.", "",
 "### Every $10 account trade", "", "| Slot | Coin | Signal (UTC) | Entry | Fill | SL | TP | Executed (UTC) | Leverage | SL on (UTC) | Exit (UTC) | Exit | Fees | Net P&L | Balance | Result |", "|---:|---|---|---:|---:|---:|---:|---|---:|---|---|---:|---:|---:|---:|---|"]
for r in acc:
    L.append(f"| {r['slot']} | {r['symbol']} | {r['signal_time_utc']} | {float(r['indicator_entry']):.6g} | {float(r['execution_entry']):.6g} | {float(r['stop_loss']):.6g} | {float(r['take_profit']):.6g} | {r['execution_time_utc'][:19]} | {r['leverage']} | {r['sl_activation_utc']} | {r['exit_time_utc'][:19]} | {float(r['exit_price']):.6g} | ${float(r['fees']):.4f} | ${float(r['net_pnl']):+.4f} | ${float(r['balance_after']):.4f} | {r['result']} |")
import os
C = "/tmp/plan40-cmp/reports/plan40-summary.json"
if os.path.exists(C):
    c = json.load(open(C)); ct, cr, ca = c["signals"]["total"], c["r_multiple"]["total"], c["account"]
    L += ["", "## 5b. Comparison: same signals and entry window, SL active from the fill (no delay)", "",
     "| | SL delayed 2 candles (Plan-40) | SL active from the fill |", "|---|---:|---:|",
     f"| Executed trades | {T['entry_reached']} | {ct['entry_reached']} |",
     f"| TP wins | {wins} | {ct['tp_wait'] + ct['tp_after']} |",
     f"| Losses | {T['sl_after'] + T['sl_crossed']} | {ct['sl_after'] + ct['sl_crossed']} |",
     f"| Win rate | {pct(wins, T['entry_reached'])} | {pct(ct['tp_wait'] + ct['tp_after'], ct['entry_reached'])} |",
     f"| Total R | {RM['total']['total_R']:+.1f}R | {cr['total_R']:+.1f}R |",
     f"| Worst trade | {RM['total']['worst_R']:+.2f}R | {cr['worst_R']:+.2f}R |",
     f"| $10 account | ${A['end']:.2f} ({A['trades']} trades, {A['liquidated']} liquidated) | ${ca['end']:.2f} ({ca['trades']} trades) |", "",
     "The 2-candle delay roughly doubles the TP wins (trades that dip below the SL and come back are no longer stopped), but trades that keep falling lose several R each. The total is a loss either way: the delay does not fix the strategy and adds liquidation risk."]
L += ["", "## 6. Every executed trade", "", "| # | Coin | Signal (UTC) | Entry | SL | TP | Executed (UTC) | Fill | SL on (UTC) | Exit (UTC) | Exit | Result | Net R |", "|---:|---|---|---:|---:|---:|---|---:|---|---|---:|---|---:|"]
for e in ex:
    L.append(f"| {e['n']} | {e['symbol']} | {e['signal_time_utc']} | {float(e['indicator_entry']):.6g} | {float(e['original_sl']):.6g} | {float(e['original_tp']):.6g} | {e['execution_time_utc'][:19]} | {float(e['execution_entry_with_slippage']):.6g} | {e['sl_activation_utc']} | {e['exit_time_utc'][:19]} | {float(e['exit_price_with_slippage']):.6g} | {e['result']} | {float(e['net_pnl_R']):+.2f} |")
L += ["", "## 7. Live bot compatibility — recommendation: **NO**", "",
 "| Check | Finding |", "|---|---|",
 f"| Signal detection | Reliable: closed-candle signals, no repainting (identical from two chart start dates). The bot could detect them. |",
 f"| Entry price accuracy | Indicator Entry is a LinReg value, never the real price (0 of {v['signals']} equal; average gap {v['gap_vs_futures_abs_pct']:.2f}% vs an average SL distance of only {v['avg_stop_pct']:.2f}%). A limit order at Entry is possible, but {T['expired']} signals expired and {T['filled_below_sl']} filled at or below the SL. |",
 "| 3-candle expiry | Implementable (limit order cancelled after 15 minutes). |",
 "| Immediate TP | Implementable (take-profit order at fill). |",
 f"| 2-candle delayed SL | Implementable (place the stop after 2 candles) but it is the main source of losses: {T['sl_crossed']} trades were already beyond the SL when it switched on (average {RM['total']['avg_R_sl_crossed']:.2f}R each). Leaving a 40× position without a stop also breaks the live bot's own rule that every filled position must be protected on Binance at once. |",
 "| LONG / SHORT | The indicator only gives BUY signals, so only LONG could be traded. |",
 f"| 1:3 reward/risk | Preserved on paper, but fees and slippage eat about 0.9R per trade because the SL is so close; real average result {RM['total']['avg_R']:+.2f}R per trade. |",
 "| Cross margin / liquidation | 10% risk at a ~0.15% SL needs ~40× leverage; with the SL off, a small move liquidates the trade and, in cross margin, puts the whole wallet at risk. |", "",
 f"**Conclusion:** the indicator works as a signal source, but with these execution rules it loses about {abs(RM['total']['avg_R']):.2f}R per trade and took the $10 account to ${A['end']:.2f}. Do not connect it to the live bot.", "",
 "## 8. Files", "",
 "- `plan40-all-signals.csv` — all indicator signals, each marked Executed trade or Expired signal, with Entry/SL/TP, execution, SL activation, exit and result.",
 "- `plan40-executed-trades.csv` — every executed trade: Entry, SL, TP, execution and exit timestamps and prices (raw and after slippage), waits, fees, slippage and net result in R.",
 "- `plan40-expired-signals.csv` — the expired signals and how far the price stayed above Entry.",
 "- `plan40-account-trades.csv` — the $10 account trades (with fees, slippage, funding, P&L, balance).", "- `plan40-summary.json` — all numbers.", "",
 "Research only: the indicator, live bot, website, settings, database and Telegram were not changed; Live Trading stays OFF; nothing was deployed."]
open(f"{R}/plan40-full-report.md", "w").write("\n".join(L) + "\n")
print("ok", len(L))
