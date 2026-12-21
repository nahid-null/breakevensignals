# Plan-73 — 4H Supply & Demand, entry at the signal candle close, RR 1:5: signal report for June, July and November 2026

Data: Binance USDT-M futures public klines (fapi.binance.com); 4H candles from 1 January 2025, 1M candles from 1 June 2026, to 2026-12-21 15:00 UTC. Backtest only: nothing was traded or sent, the live bot was not touched, and no result is invented.

Processed the way a live bot would: only closed 4H candles are used, the entry is the closing price of the signal candle, and every trade is followed minute by minute from that close until its Take Profit or Stop Loss (both inside one minute = Stop Loss).

## 1. Data

| Pair | 4H candles | 1M candles | Missing candles | Price step |
|---|---|---|---|---|
| NEARUSDT | 4317 | 293220 | 0 | 0.0010 |
| LINKUSDT | 4317 | 293220 | 0 | 0.001 |
| PENGUUSDT | 4317 | 293220 | 0 | 0.0000010 |

## 2. Result (main run)

A "signal" is a closed 4H candle that passed every box of the guide's checklist; the trade is entered at once at that close.

|  | Signals | TP | SL | Still open | Win rate | R before costs | R after costs | Profit factor after costs |
|---|---|---|---|---|---|---|---|---|
| All pairs, 3 months | 4 | 0 | 4 | 0 | 0.0% | -4.00R | -4.95R | 0.00 |

## 3. Where the candles stopped (main run)

| Step | Count |
|---|---|
| Closed 4H candles in the three months (all pairs) | 1638 |
| ...that closed inside an unbroken 4H zone (demand or supply) | 34 |
| Rejected: body bigger than half of the previous body | 24 |
| Rejected: wick shorter than 2 x its own body | 6 |
| Rejected: wick did not break the previous candle's low / high | 0 |
| Rejected: close on the wrong side of the Stop Loss | 0 |
| Rejected: Stop Loss so close that the spread is more than 10% of the risk | 0 |
| **Signals** | **4** |

## 4. By month

| Month | Signals | TP | SL | Still open | Win rate | R before costs | R after costs | Profit factor after costs |
|---|---|---|---|---|---|---|---|---|
| June | 4 | 0 | 4 | 0 | 0.0% | -4.00R | -4.95R | 0.00 |
| July | 0 | 0 | 0 | 0 | - | +0.00R | +0.00R | - |
| November | 0 | 0 | 0 | 0 | - | +0.00R | +0.00R | - |

## 5. By pair

| Pair | Signals | TP | SL | Still open | Win rate | R before costs | R after costs | Profit factor after costs |
|---|---|---|---|---|---|---|---|---|
| NEARUSDT | 2 | 0 | 2 | 0 | 0.0% | -2.00R | -2.39R | 0.00 |
| LINKUSDT | 1 | 0 | 1 | 0 | 0.0% | -1.00R | -1.20R | 0.00 |
| PENGUUSDT | 1 | 0 | 1 | 0 | 0.0% | -1.00R | -1.35R | 0.00 |

## 6. By pair and month

| Pair / month | Signals | TP | SL | Still open | Win rate | R before costs | R after costs | Profit factor after costs |
|---|---|---|---|---|---|---|---|---|
| NEARUSDT June | 2 | 0 | 2 | 0 | 0.0% | -2.00R | -2.39R | 0.00 |
| NEARUSDT July | 0 | 0 | 0 | 0 | - | +0.00R | +0.00R | - |
| NEARUSDT November | 0 | 0 | 0 | 0 | - | +0.00R | +0.00R | - |
| LINKUSDT June | 1 | 0 | 1 | 0 | 0.0% | -1.00R | -1.20R | 0.00 |
| LINKUSDT July | 0 | 0 | 0 | 0 | - | +0.00R | +0.00R | - |
| LINKUSDT November | 0 | 0 | 0 | 0 | - | +0.00R | +0.00R | - |
| PENGUUSDT June | 1 | 0 | 1 | 0 | 0.0% | -1.00R | -1.35R | 0.00 |
| PENGUUSDT July | 0 | 0 | 0 | 0 | - | +0.00R | +0.00R | - |
| PENGUUSDT November | 0 | 0 | 0 | 0 | - | +0.00R | +0.00R | - |

## 7. By direction

| Direction | Signals | TP | SL | Still open | Win rate | R before costs | R after costs | Profit factor after costs |
|---|---|---|---|---|---|---|---|---|
| BUY (demand zone) | 3 | 0 | 3 | 0 | 0.0% | -3.00R | -3.74R | 0.00 |
| SELL (supply zone) | 1 | 0 | 1 | 0 | 0.0% | -1.00R | -1.20R | 0.00 |

## 8. Size of the Stop Loss buffer (the guide marks it "proposed" and gives no size)

The main run uses the ratio of the guide's own examples (0.5 on a price of 2000 = 0.025% of the price). The other rows are information only.

| Buffer beyond the previous wick | Signals | TP | SL | Still open | Win rate | R before costs | R after costs | Profit factor after costs |
|---|---|---|---|---|---|---|---|---|
| MAIN: buffer 0.025% of price (guide example) | 4 | 0 | 4 | 0 | 0.0% | -4.00R | -4.95R | 0.00 |
| Buffer = 1 price step | 4 | 0 | 4 | 0 | 0.0% | -4.00R | -4.96R | 0.00 |
| Buffer = 10 price steps | 4 | 0 | 4 | 0 | 0.0% | -4.00R | -4.67R | 0.00 |

## 9. Every signal (main run)

| # | Pair | Side | 4H signal candle (UTC) | 4H zone | Previous low - high | Body / previous body | Wick | Entry time (UTC) | Entry | SL | TP | SL distance | Result | Exit (UTC) | Hours in trade | R after costs |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | PENGUUSDT | BUY | 2026-06-01 08:00 | 0.007555 - 0.007847 | 0.007578 - 0.007920 | 0.000004 / 0.000286 | 0.000031 | 2026-06-01 12:00 | 0.007602 | 0.007576 | 0.007732 | 0.34% | SL | 2026-06-01 12:03 | 0.1 | -1.35R |
| 2 | NEARUSDT | BUY | 2026-06-05 04:00 | 2.066 - 2.137 | 2.090 - 2.303 | 0.028 / 0.072 | 0.113 | 2026-06-05 08:00 | 2.099 | 2.089 | 2.149 | 0.48% | SL | 2026-06-05 08:05 | 0.1 | -1.25R |
| 3 | LINKUSDT | SELL | 2026-06-13 20:00 | 7.952 - 8.128 | 7.934 - 8.026 | 0.005 / 0.035 | 0.071 | 2026-06-14 00:00 | 7.981 | 8.028 | 7.746 | 0.59% | SL | 2026-06-14 21:30 | 21.5 | -1.20R |
| 4 | NEARUSDT | BUY | 2026-06-19 04:00 | 2.084 - 2.131 | 2.102 - 2.254 | 0.013 / 0.104 | 0.026 | 2026-06-19 08:00 | 2.119 | 2.101 | 2.209 | 0.85% | SL | 2026-06-19 10:32 | 2.5 | -1.14R |

## 10. Rules used

From the guide, unchanged: 4H zones from the Flux Charts code with 4H ON and 1H OFF (4 momentum candles, body >= 0.5 x the 20-candle average body; zone trimmed to 1.5 x ATR(20); broken by a body close through the far side; overlapping zones of the same kind merged; a zone is shown from its 10th candle and for 500 candles, as in the code). Signal candle, judged only at its 4H close: closes inside the zone, body <= half of the previous body, wick >= 2 x its own body, wick beyond the previous candle's low (BUY) / high (SELL). Demand zone = BUY only, supply zone = SELL only. Entry = the signal candle's closing price, at once. SL just beyond the previous candle's low (BUY) / high (SELL). TP = 5 x the SL distance. The close must be on the correct side of the SL. Skip when the spread is more than 10% of the risk.

Points the guide leaves open, fixed here before the run:
- "Just beyond" the previous wick: 0.025% of the price, the ratio of both examples in the guide (2000 -> 1999.5, 2048 -> 2048.5), rounded to the price step and never less than one step. Section 8 shows other sizes.
- Spread: Binance does not publish historical spreads, so the spread is taken as one price step of the pair.
- The code takes the zone from the candle 5 candles before the 4th momentum candle (one candle earlier than "the candle before the move"); the code was followed.
- A candle that itself breaks the zone with its body is not traded ("no trades on a broken zone").
- Every signal is counted on its own, even when another trade on the same pair is still open.
- Costs: entry at market 0.05%, Take Profit as a limit order 0.02%, Stop Loss 0.05% + 0.02% slippage. Funding is not included.
- Zones are calculated on Binance futures 4H candles (UTC); a TradingView chart of another exchange or of the spot market can show slightly different zones.

## 11. Checks

- 8 rule tests pass (the copied zone code gives the same zones as the Plan-72 port, 4H zone creation and break, the guide's BUY and SELL examples to the exact entry / SL / TP, each checklist rule, the spread rule, closed candles only, stop-before-target).
- A second, separate program re-tested every one of the 34 candles that closed inside a 4H zone (all three buffer runs, 102 rows) on the raw candles and re-calculated every status, entry, Stop Loss, Take Profit and result: 0 differences. It also confirmed that no 4H body had closed through each zone before the signal candle. The zone drawing itself was not re-derived by the second program and was not compared with a TradingView export.
