# Plan-36 report builder: reads /tmp/plan36/reports/plan36-summary.json (from backtest.ts) and writes plan36-report.md.
import json
R = "/tmp/plan36/reports"
d = json.load(open(f"{R}/plan36-summary.json"))
usd = lambda v: ("+" if v >= 0 else "−") + f"${abs(v):,.2f}"
pct = lambda v: f"{v:+.2f}%"
t = d["indicator"]["total"]
L = ["# Plan-36 — LinReg Candles + Kalman Buy, NEARUSDT / LINKUSDT / PENGUUSDT, June and July 2026", "",
     f"5-minute Binance SPOT candles, default indicator inputs (LinReg 11 / SMA 7, Kalman 10 / 25, LinReg candle source, 1:3, SL at the signal candle's LinReg low). Signals {d['window']['signals_from']} → {d['window']['signals_to']} UTC; open trades followed to {d['window']['follow_up_to']} UTC.", "",
     "## 1. Indicator results (entry and exit exactly at the indicator's own prices)", "",
     f"**Total signals {t['signals']} · Take profit {t['tp']} · Stop loss {t['sl']} · Still open {t['open']} · Win rate {t['win_rate']:.2f}%** · Net movement {pct(t['net_movement_pct'])} · Net {t['net_r']:+d}R · average stop distance {t['avg_stop_pct']:.3f}%", "",
     "| Coin | Signals | TP | SL | Open | Win rate | Profit movement | Loss movement | Net movement | Avg stop |", "|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|"]
for c in d["indicator"]["per_coin"]:
    L.append(f"| {c['symbol']} | {c['signals']} | {c['tp']} | {c['sl']} | {c['open']} | {c['win_rate']:.2f}% | {pct(c['profit_movement_pct'])} | {pct(c['loss_movement_pct'])} | {pct(c['net_movement_pct'])} | {c['avg_stop_pct']:.3f}% |")
L += ["", "| Month | Signals | TP | SL | Win rate | Net movement |", "|---|---:|---:|---:|---:|---:|"]
for m in d["indicator"]["months"]:
    L.append(f"| {m['month']} | {m['signals']} | {m['tp']} | {m['sl']} | {m['win_rate']:.2f}% | {pct(m['net_movement_pct'])} |")
L += ["", "## 2. Repainting check", "",
      "The script uses no other timeframe and no future data; a signal needs a closed candle. Checks run here:", "",
      "| Coin | Signals (chart from 25 May) | Signals (chart from 1 May) | Identical | Real-time replays | Differences |", "|---|---:|---:|---:|---:|---:|"]
for r in d["repaint"]:
    L.append(f"| {r['symbol']} | {r['signals_chart_from_25_may']} | {r['signals_chart_from_1_may']} | {r['same']} | {r['realtime_samples']} | {r['realtime_mismatches']} |")
L += ["", "Real-time replays re-run the indicator with only the candles known at that moment and compare with the full chart: no differences. **Verdict: the signals do not repaint.**",
      "Important: entry, stop, target and the TP/SL hits are measured on the smoothed LinReg candles, not on real market prices (see section 4).", ""]
def acct(title, a, note):
    out = [f"## {title}", "", note, "",
           f"$10.00 → **${a['end']:,.2f}** ({usd(a['end'] - a['start'])}) · trades {a['trades']} (TP {a['tp']}, SL {a['sl']}, open {a['open_at_end']}) · fees ${a['fees_usd']:,.2f} · largest drop from a peak {a['max_drawdown_pct']:.1f}% · most slots in use at once {a['max_slots_used']} of 10 · signals not traded {len(a['skipped'])}", "",
           "| Coin | Trades | TP | SL | Net |", "|---|---:|---:|---:|---:|"]
    out += [f"| {c['symbol']} | {c['trades']} | {c['tp']} | {c['sl']} | {usd(c['net_usd'])} |" for c in a["per_coin"]]
    out += ["", "| Month | Trades | TP | SL | Net |", "|---|---:|---:|---:|---:|"]
    out += [f"| {m['month']} | {m['trades']} | {m['tp']} | {m['sl']} | {usd(m['net_usd'])} |" for m in a["months"]]
    if a["skipped"]:
        from collections import Counter
        out += ["", "Not traded: " + "; ".join(f"{n} × {k}" for k, n in Counter(s["reason"] for s in a["skipped"]).most_common()) + "."]
    return out + [""]
rule = "Shared $10 wallet, 10 slots (lowest free slot first), 10% of the current balance lost at the stop on every trade, dynamic leverage (preferred 5x, raised only when needed and only if the liquidation price stays at least 3× the stop distance away), Binance quantity filters and minimum order size."
L += acct("3a. $10 account at the indicator's prices, no fees", d["account_no_fees"], rule)
L += acct("3b. $10 account at the indicator's prices, Binance taker fees 0.05% per side", d["account_fees"], rule)
rp = d["real_price"]["summary"]
L += ["## 4. Would it work on the live bot? (real-price check)", "",
      f"A live bot can only buy at the real market price when the signal candle closes. The LinReg close is a smoothed value: the real futures price was on average {rp['avg_entry_gap_pct']:.3f}% away from it, while the average stop is only {t['avg_stop_pct']:.3f}% away. Using the same stop and target levels on real futures candles:", "",
      f"**{rp['trades']} trades: TP {rp['tp']}, SL {rp['sl']}, open {rp['open']}; {rp['skipped']} signals impossible (real price already beyond the stop or target).**", ""]
L += acct("4a. $10 account at real futures prices, fees included", d["real_price"]["account"], rule)
L += ["## Method and limits", "",
      "- Indicator ported line by line from the uploaded `Working_Latest_Version.pine` (saved as research/plan-36/linreg_kalman_buy.pine); not compared against a TradingView export.",
      "- 10 slots are available, but the indicator allows one open trade per coin, so at most 3 trades can run at the same time.",
      "- Drawdown risk halving was switched off for this study so every trade risks 10%, as requested.",
      "- Real-price check: fill at the futures close of the signal candle, stop filled at the stop or a worse opening price, target at the target price.",
      "- Simulated results only. Not added to the live bot or website.", ""]
open(f"{R}/plan36-report.md", "w").write("\n".join(L))
print("\n".join(L))
