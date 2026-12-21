# Plan-72 — Supply & Demand (1H zone) + 5M FVG, RR 1:5: signal report for June, July and November 2026

Data: Binance USDT-M futures public klines (fapi.binance.com); 1H candles from 1 March 2026, 5M and 1M candles from 25 May 2026, to 2026-12-21 14:00 UTC. Backtest only: nothing was traded or sent, the live bot was not touched, and no result is invented.

Processed the way a live bot would: only closed candles are used, the 5M search starts after the 1H signal candle has closed, and every trade is followed minute by minute until its Take Profit or Stop Loss (both inside one minute = Stop Loss).

## 1. Data

| Pair | 1H candles | 5M candles | 1M candles | Missing candles | Price step |
|---|---|---|---|---|---|
| NEARUSDT | 7094 | 60648 | 303240 | 0 | 0.0010 |
| LINKUSDT | 7094 | 60648 | 303240 | 0 | 0.001 |
| PENGUUSDT | 7094 | 60648 | 303240 | 0 | 0.0000010 |

## 2. Result (main run)

A "signal" is a completed setup: all seven steps of the guide passed and the entry was taken at the close of the 5M retest candle.

|  | 1H signal candles | Signals (entries) | TP | SL | Still open | Win rate | R before costs | R after costs | Profit factor after costs |
|---|---|---|---|---|---|---|---|---|---|
| All pairs, 3 months | 26 | 7 | 1 | 6 | 0 | 14.3% | -1.00R | -5.90R | 0.38 |

## 3. Where the setups stopped (main run)

| Step | Count |
|---|---|
| Closed 1H candles in the three months (all pairs) | 6552 |
| ...that closed inside an unbroken 1H zone | 327 |
| ...that were a valid signal candle (small body, long wick, liquidity taken) | 26 |
| No perfect 5M FVG within 4 hours | 8 |
| 1H zone broken before the entry | 6 |
| Perfect FVG found, cancelled: extreme candle against the trade | 5 |
| Perfect FVG found, cancelled: a 5M candle closed through the FVG | 0 |
| Perfect FVG found, no retest within 4 hours | 0 |
| **Entered = signals** | **7** |

5M gaps looked at and rejected on the way: outside the marked area 33, too thin 18, too thick 1, weak middle candle 2.

## 4. By month

| Month | 1H signal candles | Signals (entries) | TP | SL | Still open | Win rate | R before costs | R after costs | Profit factor after costs |
|---|---|---|---|---|---|---|---|---|---|
| June | 10 | 4 | 1 | 3 | 0 | 25.0% | +2.00R | -1.77R | 0.67 |
| July | 9 | 1 | 0 | 1 | 0 | 0.0% | -1.00R | -1.25R | 0.00 |
| November | 7 | 2 | 0 | 2 | 0 | 0.0% | -2.00R | -2.88R | 0.00 |

## 5. By pair

| Pair | 1H signal candles | Signals (entries) | TP | SL | Still open | Win rate | R before costs | R after costs | Profit factor after costs |
|---|---|---|---|---|---|---|---|---|---|
| NEARUSDT | 13 | 2 | 0 | 2 | 0 | 0.0% | -2.00R | -2.59R | 0.00 |
| LINKUSDT | 7 | 3 | 0 | 3 | 0 | 0.0% | -3.00R | -5.43R | 0.00 |
| PENGUUSDT | 6 | 2 | 1 | 1 | 0 | 50.0% | +4.00R | +2.12R | 2.47 |

## 6. By pair and month

| Pair / month | 1H signal candles | Signals (entries) | TP | SL | Still open | Win rate | R before costs | R after costs | Profit factor after costs |
|---|---|---|---|---|---|---|---|---|---|
| NEARUSDT June | 4 | 1 | 0 | 1 | 0 | 0.0% | -1.00R | -1.34R | 0.00 |
| NEARUSDT July | 7 | 1 | 0 | 1 | 0 | 0.0% | -1.00R | -1.25R | 0.00 |
| NEARUSDT November | 2 | 0 | 0 | 0 | 0 | - | +0.00R | +0.00R | - |
| LINKUSDT June | 4 | 2 | 0 | 2 | 0 | 0.0% | -2.00R | -3.99R | 0.00 |
| LINKUSDT July | 1 | 0 | 0 | 0 | 0 | - | +0.00R | +0.00R | - |
| LINKUSDT November | 2 | 1 | 0 | 1 | 0 | 0.0% | -1.00R | -1.44R | 0.00 |
| PENGUUSDT June | 2 | 1 | 1 | 0 | 0 | 100.0% | +5.00R | +3.56R | - |
| PENGUUSDT July | 1 | 0 | 0 | 0 | 0 | - | +0.00R | +0.00R | - |
| PENGUUSDT November | 3 | 1 | 0 | 1 | 0 | 0.0% | -1.00R | -1.44R | 0.00 |

## 7. By direction

| Direction | 1H signal candles | Signals (entries) | TP | SL | Still open | Win rate | R before costs | R after costs | Profit factor after costs |
|---|---|---|---|---|---|---|---|---|---|
| BUY (demand zone) | 10 | 2 | 0 | 2 | 0 | 0.0% | -2.00R | -2.68R | 0.00 |
| SELL (supply zone) | 16 | 5 | 1 | 4 | 0 | 20.0% | +1.00R | -3.21R | 0.53 |

## 8. How long the setup may wait (the guide gives no time limit)

The main run allows 4 hours to find the FVG and 4 more hours for the retest. The other two rows are information only.

| FVG wait + retest wait | 1H signal candles | Signals (entries) | TP | SL | Still open | Win rate | R before costs | R after costs | Profit factor after costs |
|---|---|---|---|---|---|---|---|---|---|
| MAIN 4h + 4h | 26 | 7 | 1 | 6 | 0 | 14.3% | -1.00R | -5.90R | 0.38 |
| 1h + 1h | 26 | 4 | 1 | 3 | 0 | 25.0% | +2.00R | -1.67R | 0.68 |
| 12h + 12h | 26 | 10 | 1 | 9 | 0 | 10.0% | -4.00R | -10.44R | 0.25 |

## 9. Every signal (main run)

| # | Pair | Side | 1H signal candle (UTC) | 1H zone | Marked low - high | 5M FVG | FVG / ATR | Entry time (UTC) | Entry | SL | TP | Result | Exit (UTC) | R after costs |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | NEARUSDT | SELL | 2026-06-03 08:00 | 2.743 - 2.873 | 2.794 - 2.868 | 2.842 - 2.858 | 0.59 | 2026-06-03 10:10 | 2.851 | 2.861 | 2.801 | SL | 2026-06-03 10:27 | -1.34R |
| 2 | LINKUSDT | SELL | 2026-06-11 06:00 | 7.721 - 7.828 | 7.758 - 7.796 | 7.760 - 7.770 | 0.63 | 2026-06-11 07:50 | 7.762 | 7.772 | 7.712 | SL | 2026-06-11 08:00 | -1.93R |
| 3 | LINKUSDT | SELL | 2026-06-13 08:00 | 7.852 - 7.994 | 7.891 - 7.967 | 7.956 - 7.962 | 0.42 | 2026-06-13 10:05 | 7.955 | 7.964 | 7.910 | SL | 2026-06-13 10:27 | -2.06R |
| 4 | PENGUUSDT | SELL | 2026-06-29 10:00 | 0.006131 - 0.006216 | 0.006113 - 0.006177 | 0.006147 - 0.006157 | 0.54 | 2026-06-29 11:35 | 0.006157 | 0.006160 | 0.006142 | TP | 2026-06-29 11:39 | +3.56R |
| 5 | NEARUSDT | BUY | 2026-07-15 19:00 | 2.022 - 2.042 | 2.033 - 2.075 | 2.040 - 2.043 | 0.46 | 2026-07-15 20:40 | 2.049 | 2.039 | 2.099 | SL | 2026-07-16 08:10 | -1.25R |
| 6 | LINKUSDT | BUY | 2026-11-01 03:00 | 11.540 - 11.595 | 11.533 - 11.689 | 11.624 - 11.642 | 0.62 | 2026-11-01 05:15 | 11.653 | 11.621 | 11.813 | SL | 2026-11-01 05:38 | -1.44R |
| 7 | PENGUUSDT | SELL | 2026-11-26 19:00 | 0.004409 - 0.004491 | 0.004406 - 0.004457 | 0.004414 - 0.004422 | 0.85 | 2026-11-26 22:25 | 0.004411 | 0.004423 | 0.004351 | SL | 2026-11-27 01:10 | -1.44R |

## 10. Rules used

From the guide, unchanged: 1H zones from the Flux Charts code (4 momentum candles, body >= 0.5 x the 20-candle average body; zone trimmed to 1.5 x ATR(20); broken by a body close through the far side; overlapping zones of the same kind merged; a zone is shown from its 10th candle and for 500 candles, as in the code); 4H zones off. Signal candle: closes inside the zone, body <= half of the previous body, wick >= 2 x its own body, wick beyond the previous candle's low (BUY) / high (SELL). Marked area = previous candle's high and low. 5M FVG: candle 3 beyond candle 1, middle candle in the trade direction, gap 0.3 to 1.0 x 5M ATR(14), middle body >= 60% of its range and >= 1.5 x the average of the previous 20 bodies, whole gap inside the marked area, first one that passes. Retest: first 5M candle that touches the gap and does not close beyond it; entry at its close. Cancel: body against the trade >= 2 x the average of the previous 20 bodies, or a close through the far side of the gap. SL = far side of the gap -/+ 0.1 x 5M ATR(14); TP = 5 x the SL distance.

Points the guide leaves open, fixed here before the run:
- The 5M FVG must form after the 1H signal candle has closed (all three candles), because the guide says to do nothing until that close.
- Time limits: 4 hours to find the FVG, 4 hours for the retest (section 8 shows 1 hour and 12 hours).
- A setup is also cancelled when a 1H candle body closes through the zone before the entry ("no trades on a broken zone").
- The code takes the zone from the candle 5 candles before the 4th momentum candle (one candle earlier than "the candle before the move"); the code was followed.
- Every signal is counted on its own, even when another trade on the same pair is still open.
- Costs: entry at market 0.05%, Take Profit as a limit order 0.02%, Stop Loss 0.05% + 0.02% slippage. Funding is not included.
- Zones are calculated on Binance futures candles; a TradingView chart of another exchange or of the spot market can show slightly different zones.

## 11. Checks

- 7 rule tests pass (zone creation and break, the guide's signal candle example, FVG grading, retest, cancels, stop-before-target).
- A second, separate program re-tested every one of the 26 signal candles (all three waiting-time runs, 78 rows) on the raw candles and re-calculated every entry, Stop Loss, Take Profit and result: 0 differences. The zone drawing itself was not re-derived by the second program and was not compared with a TradingView export.
