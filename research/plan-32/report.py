# Plan-32 full trade report from /tmp/plan32/reports (written by research/plan-32/backtest.ts).
import json, pandas as pd
R = "/tmp/plan32/reports"
s = json.load(open(f"{R}/plan32-summary.json")); t = pd.read_csv(f"{R}/plan32-trades.csv"); g = pd.read_csv(f"{R}/plan32-signals.csv")
m = {"2026-06": "June", "2026-07": "July"}
rows = "\n".join(f"| {m[x['month']]} | {x['signals']} | {x['signal_tp']} / {x['signal_sl']} | {x['trades']} | {x['trade_tp']} / {x['trade_sl']} | {x['net']:+.2f} |" for x in s["months"])
net = s["end"] - s["start"]
skipped = "\n".join(f"- {k}: {v}" for k, v in s["skipped"].items())
lev = ", ".join(f"{k}: {v} trades" for k, v in s["leverage"].items())
wins, losses = t[t.result == "TAKE PROFIT"], t[t.result == "STOP LOSS"]
md = f"""# Sniper RR Strategy — live bot backtest, June and July 2026 (40 coins)

## Totals (signals from 1 June 00:00 to 31 July 23:55 UTC)
- **Total signals:** {s['signals']}
- **Signals that hit take profit:** {s['signal_tp']}
- **Signals that hit stop loss:** {s['signal_sl']}
- **Trades taken from those signals:** {s['trades']}
- **Trades that hit take profit:** {s['trade_tp']}
- **Trades that hit stop loss:** {s['trade_sl']}
- **Still open at the end:** {s['trade_open']} trades, {s['signal_open']} signals
- **Practice account:** ${s['start']:.2f} → **${s['end']:.2f}** ({net:+.2f}, {net / s['start'] * 100:+.1f}%)
- **Biggest drop from a peak:** {s['max_drawdown_pct']:.1f}% (lowest balance ${s['min_balance']:.2f})

| Month | Signals | Signal TP / SL | Trades | Trade TP / SL | Trade profit or loss ($) |
|---|---:|---|---:|---|---:|
{rows}
| **Total** | **{s['signals']}** | **{s['signal_tp']} / {s['signal_sl']}** | **{s['trades']}** | **{s['trade_tp']} / {s['trade_sl']}** | **{net:+.2f}** |

Average trade: take profit {wins.net_pnl.mean():+.2f} $, stop loss {losses.net_pnl.mean():+.2f} $. One stop loss wipes out about {abs(losses.net_pnl.mean() / wins.net_pnl.mean()):.1f} wins.

## Signals the bot did not take
{skipped}

## Settings used (same as the live bot)
- Indicator: uploaded `sniper_strategy.pine`, default inputs, Binance **spot 5-minute** candles. Signal = the 5m close crosses the 12-hour candle's open. Entry = signal candle close, stop loss 10%, take profit = 3 × (ATR 14 × 1.5). New signals on a coin are ignored while the indicator's own trade on it is open.
- Signals are calculated the way the strategy runs **live**, as each 5m candle closes. They never change afterwards.
- Account: $100 practice, 5 slots, each trade uses 20% of the balance as margin (10% after a 10% drop from the peak, as before), dynamic leverage ({lev}). Leverage stays at the highest level that keeps liquidation at least 3 × the 10% stop away, so 3x on most coins and 2x on a few.
- Fills: Binance USD-M Futures 5m candles. Entry at the next candle's open, exits at the indicator's stop and target. Taker fee 0.05% on entry and exit, plus historical funding.
- Coins: {s['coins']} coins checked, none failed.

## Why TradingView history looks much better
On TradingView's reloaded history with "Match original" ON, each 5m candle sees the 12-hour candle's **final** close in advance. On these coins and months that view shows {s['history_mode']['signals']} signals with {s['history_mode']['tp']} take profits and {s['history_mode']['sl']} stop losses. That information doesn't exist yet while trading live, so the live bot can't trade those signals. Live, the indicator compares the 5m close with the 12-hour open, which gives the results above.

## Limits
- Simulated results only. Real fills, slippage and mark-price triggers can differ.
- Coins were chosen by trading volume in the 30 days to 12 Dec 2026, after the test months.
- Not compared with a TradingView export of live alerts.
"""
open(f"{R}/plan32-full-report.md", "w").write(md)
print(md[:400])
