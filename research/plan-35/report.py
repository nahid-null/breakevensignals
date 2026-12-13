# Plan-35 report builder: reads /tmp/plan35/reports/plan35-summary.json (from backtest.ts) and writes plan35-report.md.
import json
R = "/tmp/plan35/reports"
d = json.load(open(f"{R}/plan35-summary.json"))
pct = lambda v: f"{v:+.2f}%"
usd = lambda v: ("+" if v >= 0 else "−") + f"${abs(v):,.2f}"
L = ["# Plan-35 — Sniper Signal (Hold Until Next Signal), Signal Timeframe 15 minutes on a 5-minute chart, June and July 2026", "",
     f"Signals {d['window']['signals_from']} → {d['window']['signals_to']} UTC on Binance SPOT 5m; the trade still running at the end of July is closed by its coin's next signal (followed up to {d['window']['follow_up_to']} UTC).",
     "Slot 1 = BCHUSDT, slot 2 = NEARUSDT, slot 3 = LINKUSDT. No stop-loss, no take-profit: every signal closes the coin's previous trade and opens the new one.", ""]
for key, title, note in [("history", "A. TradingView chart view (what the indicator's dashboard shows on a reloaded chart)",
                          "With \"Match original\" ON, TradingView's history uses each 15-minute candle's FINAL close, which is not known while that candle is forming. These numbers cannot be reached by a live bot."),
                         ("live", "B. Live view (what the bot actually sees as each 5-minute candle closes)",
                          "This is the view the live bot trades. In real time the 15-minute close is the current price, so the signal flips every time price crosses the 15-minute open.")]:
    x = d[key]
    L += [f"## {title}", "", note, "", "### Indicator dashboard numbers per slot (spot price movement, as the script counts it)", "",
          "| Slot | Coin | Total signals | Profit trades | Loss trades | Win rate | Total Profit Movement | Total Loss Movement | Net Movement |", "|---|---|---:|---:|---:|---:|---:|---:|---:|"]
    for c in x["indicator"]:
        L.append(f"| {c['slot']} | {c['symbol']} | {c['signals']} | {c['profit_trades']} | {c['loss_trades']} | {c['win_rate']:.1f}% | {pct(c['total_profit_movement_pct'])} | {pct(c['total_loss_movement_pct'])} | {pct(c['net_movement_pct'])} |")
    a = x["account"]
    L += ["", f"### Practice account: ${a['start']:.0f} shared by the three slots, 30% of the main balance as margin per trade, 2x isolated, fees 0.05% per side, funding included", "",
          "| Slot | Coin | Trades | Profit trades | Loss trades | Total profit | Total loss | Net result | Fees | Liquidations | June net | July net |", "|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|"]
    for s in a["slots"]:
        m = {q["month"]: q["net_usd"] for q in s["months"]}
        L.append(f"| {s['slot']} | {s['symbol']} | {s['trades']} | {s['profit_trades']} | {s['loss_trades']} | {usd(s['total_profit_usd'])} | {usd(s['total_loss_usd'])} | {usd(s['net_usd'])} | ${s['fees_usd']:.2f} | {s['liquidations']} | {usd(m.get('2026-06', 0))} | {usd(m.get('2026-07', 0))} |")
    L += ["", f"Account: ${a['start']:.2f} → **${a['end']:.2f}** ({usd(a['end'] - a['start'])}), largest drop from a peak {a['max_drawdown_pct']:.1f}%.", ""]
    if a["skipped"]:
        from collections import Counter
        cnt = Counter((s["symbol"], s["reason"].split(" (")[0]) for s in a["skipped"])
        L += [f"Signals not traded: {len(a['skipped'])} — " + "; ".join(f"{k[0]} {n} × {k[1]}" for k, n in cnt.most_common()) + ". Binance's minimum order is about $20 for BCHUSDT and LINKUSDT, so once 30% × 2x of the balance fell below that, those slots could no longer open trades.", ""]
rp = d["repaint"]
L += ["## Does it repaint? YES", "",
      "With \"Match original\" ON (lookahead ON), a reloaded TradingView chart lets every 5-minute candle see the FINAL close of its 15-minute candle, up to 10 minutes before that close exists. So on history every signal sits on the FIRST 5-minute candle of a 15-minute candle, and its entry price is taken 10 minutes before the information was known. In real time the indicator only knows the current price, so signals appear on all three 5-minute candles, and many of them vanish or move when the chart is reloaded.", "",
      "| Coin | Signals seen live | Signals on reloaded chart | Same in both | Live signals that disappear on reload | Reloaded-chart signals never shown live | Live signals on 5m candle 1 / 2 / 3 | Reloaded-chart signals on 5m candle 1 / 2 / 3 |", "|---|---:|---:|---:|---:|---:|---|---|"]
for r in rp:
    L.append(f"| {r['symbol']} | {r['live_signals']} | {r['history_signals']} | {r['same_in_both']} | {r['live_only_disappear_on_reload']} | {r['history_only_never_seen_live']} | {' / '.join(map(str, r['live_by_5m_position']))} | {' / '.join(map(str, r['history_by_5m_position']))} |")
L += ["", "Only the live view (section B) can actually be traded.", ""]
L += ["## Method", "", "- Indicator: the uploaded `sniper_entry_final_version.pine` with \"Signal Timeframe\" set to 15 minutes and all other inputs at their defaults (Match original ON), ported exactly (same calculation as the live bot, which still runs the default 12-hour setting).",
      "- Indicator movement: entry and exit at the signal candles' spot closes, as on the TradingView chart.",
      "- Account: futures fill at the open of the candle after the signal; the previous trade is closed at the same moment; liquidation checked on futures candle highs/lows (conservative, last price instead of mark price).",
      "- Not compared against a signal list exported from TradingView. Simulated results only; real fills, fees and funding can differ.", ""]
open(f"{R}/plan35-report.md", "w").write("\n".join(L))
print("\n".join(L))
