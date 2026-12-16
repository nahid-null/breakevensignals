# Plan-50 — Final Optimized BUY Indicator v6 (LinReg Candles + Kalman Buy), 5-minute backtest
Binance USDT-M futures · NEARUSDT, LINKUSDT, PENGUUSDT · signals 2026-06-01 00:00 → 2026-08-31 23:55 UTC (June, July, August 2026) · trades still open were followed to 2026-09-30 23:59 UTC. Research only: the live bot, its settings, the website and Telegram were not touched; Live Trading stays OFF.

## 1. Result at a glance
| Item | Value |
|---|---:|
| Total generated signals | **59** |
| Signal wins (TP reached first) | **21** |
| Signal losses (SL reached first) | **38** |
| Signal win rate | 35.6% |
| Total executed trades ($10 account) | **36** |
| Winning trades | 13 |
| Losing trades | 23 |
| Open trades | 0 |
| Skipped signals | 23 |
| Starting balance | $10.00 |
| Ending balance | **$10.5533** (+$0.5533, 5.53%) |

All signals are BUY: this indicator has no SELL signal, so the Direction column is BUY on every row.

**Settings used: the indicator exactly as uploaded.** In this file the three extra BUY filters (ADX + DI, 15m trend, Volume) are switched OFF by default, so its signal is: original LinReg + Kalman setup + strict EMA filter. The volume filter that was ON in the previous indicator is no longer applied, which is why there are more signals than last time (59 vs 34). What each extra filter would do if switched on is in section 9.

## 2. Every executed trade, in time order
Entry, SL and TP are the indicator's own prices, unchanged. "Actual buy" is the first real Binance price after the signal candle closed plus slippage; "Exit price" is the real fill after slippage. Times are UTC and are the moment the trade was entered (the close of the 5-minute signal candle).
| Serial | Date & Time | Coin | Direction | Entry | SL | TP | Exit Price | Result | Actual buy | Exit time | Net P/L | Balance after |
|---:|---|---|---|---:|---:|---:|---:|---|---:|---|---:|---:|
| 1 | 2026-06-01 16:55 | NEARUSDT | BUY | 2.42900 | 2.40600 | 2.49800 | 2.49750 | **WIN** | 2.42849 | 2026-06-01 17:29 | +$0.2662 | $10.2662 |
| 2 | 2026-06-03 15:10 | NEARUSDT | BUY | 3.01800 | 3.00418 | 3.05945 | 3.00358 | **LOSS** | 3.01860 | 2026-06-03 15:12 | −$0.0541 | $10.2121 |
| 3 | 2026-06-13 11:10 | PENGUUSDT | BUY | 0.00679300 | 0.00678232 | 0.00682505 | 0.00682368 | **WIN** | 0.00679636 | 2026-06-13 11:18 | +$0.0308 | $10.2429 |
| 4 | 2026-06-14 01:20 | NEARUSDT | BUY | 2.13200 | 2.12086 | 2.16541 | 2.16498 | **WIN** | 2.13243 | 2026-06-14 01:47 | +$0.1216 | $10.3645 |
| 5 | 2026-06-15 10:55 | PENGUUSDT | BUY | 0.00709500 | 0.00696891 | 0.00747327 | 0.00747178 | **WIN** | 0.00709742 | 2026-06-15 17:49 | +$0.5345 | $10.8990 |
| 6 | 2026-06-17 17:55 | PENGUUSDT | BUY | 0.00728600 | 0.00724259 | 0.00741623 | 0.00724114 | **LOSS** | 0.00728846 | 2026-06-17 18:00 | −$0.0815 | $10.8175 |
| 7 | 2026-06-21 06:10 | PENGUUSDT | BUY | 0.00678100 | 0.00677805 | 0.00678986 | 0.00677669 | **LOSS** | 0.00678236 | 2026-06-21 06:10 | −$0.0198 | $10.7977 |
| 8 | 2026-06-21 08:45 | NEARUSDT | BUY | 2.24600 | 2.22541 | 2.30777 | 2.22496 | **LOSS** | 2.24745 | 2026-06-21 11:35 | −$0.0989 | $10.6988 |
| 9 | 2026-06-27 13:05 | PENGUUSDT | BUY | 0.00623500 | 0.00623150 | 0.00624550 | 0.00623025 | **LOSS** | 0.00623625 | 2026-06-27 13:05 | −$0.0209 | $10.6779 |
| 10 | 2026-06-28 14:20 | PENGUUSDT | BUY | 0.00625200 | 0.00622432 | 0.00633505 | 0.00622307 | **LOSS** | 0.00625225 | 2026-06-28 14:28 | −$0.0604 | $10.6174 |
| 11 | 2026-07-03 00:55 | PENGUUSDT | BUY | 0.00633100 | 0.00632568 | 0.00634695 | 0.00632442 | **LOSS** | 0.00633327 | 2026-07-03 00:56 | −$0.0254 | $10.5920 |
| 12 | 2026-07-05 21:20 | PENGUUSDT | BUY | 0.00671500 | 0.00668955 | 0.00679136 | 0.00679001 | **WIN** | 0.00671734 | 2026-07-05 21:56 | +$0.1038 | $10.6958 |
| 13 | 2026-07-06 21:10 | NEARUSDT | BUY | 2.08900 | 2.07259 | 2.13823 | 2.07218 | **LOSS** | 2.08942 | 2026-07-06 21:30 | −$0.0966 | $10.5992 |
| 14 | 2026-07-09 08:25 | PENGUUSDT | BUY | 0.00622400 | 0.00621295 | 0.00625714 | 0.00621171 | **LOSS** | 0.00622524 | 2026-07-09 08:52 | −$0.0336 | $10.5656 |
| 15 | 2026-07-13 16:45 | NEARUSDT | BUY | 1.95100 | 1.94064 | 1.98209 | 1.94025 | **LOSS** | 1.95139 | 2026-07-13 17:15 | −$0.0654 | $10.5002 |
| 16 | 2026-07-16 17:30 | NEARUSDT | BUY | 2.06900 | 2.06577 | 2.07868 | 2.07827 | **WIN** | 2.06941 | 2026-07-16 17:36 | +$0.0339 | $10.5341 |
| 17 | 2026-07-19 10:05 | PENGUUSDT | BUY | 0.00616700 | 0.00615150 | 0.00621350 | 0.00615027 | **LOSS** | 0.00616923 | 2026-07-19 10:09 | −$0.0428 | $10.4913 |
| 18 | 2026-07-24 00:50 | NEARUSDT | BUY | 1.88900 | 1.88518 | 1.90045 | 1.90007 | **WIN** | 1.89038 | 2026-07-24 01:04 | +$0.0390 | $10.5303 |
| 19 | 2026-07-27 02:40 | NEARUSDT | BUY | 1.84100 | 1.83682 | 1.85355 | 1.85317 | **WIN** | 1.84137 | 2026-07-27 03:01 | +$0.0498 | $10.5801 |
| 20 | 2026-07-27 05:15 | NEARUSDT | BUY | 1.84900 | 1.84614 | 1.85759 | 1.84577 | **LOSS** | 1.84937 | 2026-07-27 05:15 | −$0.0273 | $10.5528 |
| 21 | 2026-07-30 15:35 | NEARUSDT | BUY | 1.65700 | 1.65405 | 1.66586 | 1.66553 | **WIN** | 1.65633 | 2026-07-30 15:53 | +$0.0452 | $10.5980 |
| 22 | 2026-08-02 15:10 | PENGUUSDT | BUY | 0.00621400 | 0.00619823 | 0.00626132 | 0.00619699 | **LOSS** | 0.00621524 | 2026-08-02 15:19 | −$0.0417 | $10.5564 |
| 23 | 2026-08-02 16:40 | PENGUUSDT | BUY | 0.00620000 | 0.00619409 | 0.00621773 | 0.00619285 | **LOSS** | 0.00620124 | 2026-08-02 16:49 | −$0.0248 | $10.5316 |
| 24 | 2026-08-02 19:10 | PENGUUSDT | BUY | 0.00619700 | 0.00619473 | 0.00620382 | 0.00619276 | **LOSS** | 0.00619924 | 2026-08-02 19:12 | −$0.0215 | $10.5101 |
| 25 | 2026-08-02 20:00 | PENGUUSDT | BUY | 0.00620500 | 0.00619486 | 0.00623541 | 0.00619362 | **LOSS** | 0.00620624 | 2026-08-02 21:19 | −$0.0323 | $10.4777 |
| 26 | 2026-08-06 08:50 | PENGUUSDT | BUY | 0.00628300 | 0.00627514 | 0.00630659 | 0.00627388 | **LOSS** | 0.00628526 | 2026-08-06 08:59 | −$0.0294 | $10.4483 |
| 27 | 2026-08-08 10:50 | PENGUUSDT | BUY | 0.00620900 | 0.00619195 | 0.00626014 | 0.00625888 | **WIN** | 0.00620924 | 2026-08-08 14:29 | +$0.0724 | $10.5208 |
| 28 | 2026-08-19 11:00 | PENGUUSDT | BUY | 0.00618500 | 0.00617627 | 0.00621118 | 0.00620994 | **WIN** | 0.00618524 | 2026-08-19 11:06 | +$0.0314 | $10.5522 |
| 29 | 2026-08-20 00:20 | NEARUSDT | BUY | 1.74300 | 1.73777 | 1.75868 | 1.73743 | **LOSS** | 1.74335 | 2026-08-20 01:06 | −$0.0460 | $10.5062 |
| 30 | 2026-08-21 21:15 | PENGUUSDT | BUY | 0.00837700 | 0.00830855 | 0.00858236 | 0.00858065 | **WIN** | 0.00837968 | 2026-08-21 21:52 | +$0.2410 | $10.7472 |
| 31 | 2026-08-23 13:20 | NEARUSDT | BUY | 1.95700 | 1.94686 | 1.98741 | 1.94647 | **LOSS** | 1.95739 | 2026-08-23 13:21 | −$0.0643 | $10.6829 |
| 32 | 2026-08-25 05:00 | NEARUSDT | BUY | 1.98800 | 1.98318 | 2.00245 | 2.00205 | **WIN** | 1.98840 | 2026-08-25 05:06 | +$0.0583 | $10.7412 |
| 33 | 2026-08-27 16:20 | PENGUUSDT | BUY | 0.00976500 | 0.00969745 | 0.00996764 | 0.00969552 | **LOSS** | 0.00976695 | 2026-08-27 17:01 | −$0.0891 | $10.6521 |
| 34 | 2026-08-30 08:25 | NEARUSDT | BUY | 1.89100 | 1.88745 | 1.90164 | 1.88708 | **LOSS** | 1.89038 | 2026-08-30 08:37 | −$0.0259 | $10.6261 |
| 35 | 2026-08-30 15:35 | NEARUSDT | BUY | 1.88300 | 1.87550 | 1.90550 | 1.87512 | **LOSS** | 1.88338 | 2026-08-30 15:44 | −$0.0507 | $10.5755 |
| 36 | 2026-08-31 20:05 | NEARUSDT | BUY | 1.87200 | 1.87018 | 1.87745 | 1.86981 | **LOSS** | 1.87237 | 2026-08-31 20:05 | −$0.0222 | $10.5533 |

## 3. Skipped signals (not executed)
| Date & Time | Coin | Direction | Entry | SL | TP | What the signal did | Reason not executed |
|---|---|---|---:|---:|---:|---|---|
| 2026-06-08 11:15 | LINKUSDT | BUY | 7.91300 | 7.88568 | 7.99495 | WIN | Balance $10.21 is below Binance's minimum order of $20 for LINKUSDT (impossible at 1x) |
| 2026-06-11 10:50 | LINKUSDT | BUY | 7.80600 | 7.79782 | 7.83055 | WIN | Balance $10.21 is below Binance's minimum order of $20 for LINKUSDT (impossible at 1x) |
| 2026-06-13 21:45 | LINKUSDT | BUY | 8.02700 | 7.98523 | 8.15232 | LOSS | Balance $10.24 is below Binance's minimum order of $20 for LINKUSDT (impossible at 1x) |
| 2026-06-17 17:55 | LINKUSDT | BUY | 8.30700 | 8.27414 | 8.40559 | LOSS | Balance $10.90 is below Binance's minimum order of $20 for LINKUSDT (impossible at 1x) |
| 2026-06-29 09:35 | LINKUSDT | BUY | 7.31400 | 7.30886 | 7.32941 | LOSS | Balance $10.62 is below Binance's minimum order of $20 for LINKUSDT (impossible at 1x) |
| 2026-07-03 05:35 | LINKUSDT | BUY | 7.77600 | 7.75477 | 7.83968 | WIN | Balance $10.59 is below Binance's minimum order of $20 for LINKUSDT (impossible at 1x) |
| 2026-07-03 13:45 | LINKUSDT | BUY | 7.86300 | 7.85164 | 7.89709 | LOSS | Balance $10.59 is below Binance's minimum order of $20 for LINKUSDT (impossible at 1x) |
| 2026-07-03 16:40 | LINKUSDT | BUY | 7.85500 | 7.84368 | 7.88895 | WIN | Balance $10.59 is below Binance's minimum order of $20 for LINKUSDT (impossible at 1x) |
| 2026-07-10 05:20 | LINKUSDT | BUY | 7.90700 | 7.89564 | 7.94109 | LOSS | Balance $10.57 is below Binance's minimum order of $20 for LINKUSDT (impossible at 1x) |
| 2026-07-14 22:35 | LINKUSDT | BUY | 8.32300 | 8.28555 | 8.43536 | LOSS | Balance $10.50 is below Binance's minimum order of $20 for LINKUSDT (impossible at 1x) |
| 2026-07-18 22:40 | LINKUSDT | BUY | 8.34700 | 8.34645 | 8.34864 | WIN | Balance $10.53 is below Binance's minimum order of $20 for LINKUSDT (impossible at 1x) |
| 2026-07-21 07:40 | LINKUSDT | BUY | 8.72500 | 8.70700 | 8.77900 | LOSS | Balance $10.49 is below Binance's minimum order of $20 for LINKUSDT (impossible at 1x) |
| 2026-07-26 21:25 | LINKUSDT | BUY | 8.60100 | 8.58782 | 8.64055 | WIN | Balance $10.53 is below Binance's minimum order of $20 for LINKUSDT (impossible at 1x) |
| 2026-07-27 01:35 | LINKUSDT | BUY | 8.78400 | 8.77832 | 8.80105 | LOSS | Balance $10.53 is below Binance's minimum order of $20 for LINKUSDT (impossible at 1x) |
| 2026-08-04 14:40 | LINKUSDT | BUY | 8.22400 | 8.20286 | 8.28741 | LOSS | Balance $10.48 is below Binance's minimum order of $20 for LINKUSDT (impossible at 1x) |
| 2026-08-11 13:10 | LINKUSDT | BUY | 8.69000 | 8.66832 | 8.75505 | LOSS | Balance $10.52 is below Binance's minimum order of $20 for LINKUSDT (impossible at 1x) |
| 2026-08-14 11:20 | LINKUSDT | BUY | 8.85800 | 8.81232 | 8.99505 | LOSS | Balance $10.52 is below Binance's minimum order of $20 for LINKUSDT (impossible at 1x) |
| 2026-08-14 23:10 | LINKUSDT | BUY | 8.96600 | 8.94764 | 9.02109 | WIN | Balance $10.52 is below Binance's minimum order of $20 for LINKUSDT (impossible at 1x) |
| 2026-08-23 16:35 | LINKUSDT | BUY | 11.54500 | 11.50764 | 11.65709 | LOSS | Balance $10.68 is below Binance's minimum order of $20 for LINKUSDT (impossible at 1x) |
| 2026-08-23 18:10 | LINKUSDT | BUY | 11.53700 | 11.49827 | 11.65318 | LOSS | Balance $10.68 is below Binance's minimum order of $20 for LINKUSDT (impossible at 1x) |
| 2026-08-27 05:25 | LINKUSDT | BUY | 11.55900 | 11.53609 | 11.62773 | LOSS | Balance $10.74 is below Binance's minimum order of $20 for LINKUSDT (impossible at 1x) |
| 2026-08-29 16:35 | LINKUSDT | BUY | 11.42500 | 11.40250 | 11.49250 | LOSS | Balance $10.65 is below Binance's minimum order of $20 for LINKUSDT (impossible at 1x) |
| 2026-08-31 17:40 | LINKUSDT | BUY | 11.36500 | 11.32859 | 11.47423 | WIN | Balance $10.58 is below Binance's minimum order of $20 for LINKUSDT (impossible at 1x) |

No signal was skipped because of the 10-slot limit: the indicator allows one open trade per coin, so at most 3 can run together.

## 4. Overall results (June + July + August)
| Item | Value |
|---|---:|
| Total generated signals | 59 |
| Total executed trades | 36 |
| Total winning trades | 13 |
| Total losing trades | 23 |
| Total open trades | 0 |
| Total skipped signals | 23 |
| Win rate (executed trades) | 36.1% |
| Total gross profit | +$1.8110 |
| Total gross loss | −$0.7404 |
| Total trading fees | $0.3642 |
| Total slippage cost | $0.1513 |
| Funding paid | $0.0017 |
| Net profit / loss | **+$0.5533** |
| Starting balance | $10.00 |
| Ending balance | **$10.5533** |
| Maximum drawdown | 4.19% (lowest balance $9.9951) |
| Most trades open at once | 1 of 10 slots |

## 5. Monthly results (by entry month)
| Month | Signals | Executed | Wins | Losses | Open | Skipped | Win rate | Gross profit | Gross loss | Fees | Slippage | Net P/L |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| June 2026 | 15 | 10 | 4 | 6 | 0 | 5 | 40.0% | +$1.0093 | −$0.2466 | $0.1002 | $0.0443 | +$0.6174 |
| July 2026 | 20 | 11 | 5 | 6 | 0 | 9 | 45.5% | +$0.3419 | −$0.2023 | $0.1107 | $0.0482 | −$0.0194 |
| August 2026 | 24 | 15 | 4 | 11 | 0 | 9 | 26.7% | +$0.4598 | −$0.2915 | $0.1532 | $0.0588 | −$0.0448 |

## 6. Individual coin results
| Coin | Signals | Executed | Wins | Losses | Open | Skipped | Win rate | Gross profit | Gross loss | Fees | Slippage | Net P/L |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| NEARUSDT | 17 | 17 | 7 | 10 | 0 | 0 | 41.2% | +$0.7035 | −$0.4184 | $0.1632 | $0.0593 | +$0.0626 |
| LINKUSDT | 23 | 0 | 0 | 0 | 0 | 23 | – | +$0.0000 | +$0.0000 | $0.0000 | $0.0000 | +$0.0000 |
| PENGUUSDT | 19 | 19 | 6 | 13 | 0 | 0 | 31.6% | +$1.1075 | −$0.3220 | $0.2010 | $0.0921 | +$0.4907 |

## 7. Signal-only monthly breakdown (every signal, the indicator's own TP/SL rule, no account)
| Month | Total Signals | Wins | Losses | Win Rate |
|---|---:|---:|---:|---:|
| June | 15 | 6 | 9 | 40.0% |
| July | 20 | 9 | 11 | 45.0% |
| August | 24 | 6 | 18 | 25.0% |
| **TOTAL** | **59** | **21** | **38** | **35.6%** |

| Coin | Total Signals | Wins | Losses | Win Rate | Result at 1:3 | After fees + slippage |
|---|---:|---:|---:|---:|---:|---:|
| NEARUSDT | 17 | 7 | 10 | 41.2% | +11.0R | +1.9R |
| LINKUSDT | 23 | 8 | 15 | 34.8% | +9.0R | −29.0R |
| PENGUUSDT | 19 | 6 | 13 | 31.6% | +5.0R | −15.3R |
| **TOTAL** | **59** | **21** | **38** | **35.6%** | **+25.0R** | **−42.4R** |

R = one stop distance. A 1:3 system breaks even at 25% wins before costs; costs here take about 0.14% of position value per trade, which is a large part of a 0.3–0.5% stop. The $10 account in sections 2–6 can differ from the R totals because at 1x every trade has about the same position value, so wide-stop winners count for more there.

## 8. Signal and price verification
| Check | NEARUSDT | LINKUSDT | PENGUUSDT |
|---|---:|---:|---:|
| LinReg close vs real Binance close, all candles (average gap) | 0.220% | 0.131% | 0.198% |
| Entry equal to the real futures candle close | 17 of 17 | 23 of 23 | 19 of 19 |
| Entry vs first price the bot could really buy at (average) | 0.0148% | 0.0040% | 0.0103% |
| Same, largest gap | 0.0604% | 0.0137% | 0.0294% |
| Stop distance: average / smallest / largest | 0.40% / 0.097% / 0.95% | 0.24% / 0.007% / 0.52% | 0.35% / 0.037% / 1.78% |
| Signals with a stop closer than the trading costs (0.14%) | 1 | 4 | 6 |
| SL prices that are not a valid Binance price step | 16 of 17 | 22 of 23 | 19 of 19 |

- **Do LinReg candle prices still differ from real prices?** Yes. The LinReg candles are still smoothed values, on average 0.18% away from the real close. That part has not changed.
- **Is the Entry a LinReg price or a real price?** Real price. This version uses the real chart candle close as Entry: 59 of 59 entries are exactly the Binance futures close.
- **Does the old ~0.25% entry mismatch still exist?** No, not on the Entry. The gap between the Entry and the first price a bot could really buy at was 0.010% on average (largest 0.060%). This was fixed by moving the Entry to the real close, not by anything to do with `barstate.isconfirmed`.
- **What still comes from LinReg?** The Stop Loss (the LinReg close of the signal candle) and therefore the Take Profit distance. So the stop is not a market level; its distance simply equals how far the real close sits above the smoothed close on that candle. It is also never a valid Binance price step, so a real order must round it by less than one step.
- **Signal delay / intrabar or close?** The script still contains `barstate.isconfirmed`: a signal can only appear when the 5-minute candle closes, never inside it. There is no extra delay after the close; all conditions use that same candle. A bot would buy about a second after the close.

## 9. Repainting verification
| Check | NEARUSDT | LINKUSDT | PENGUUSDT |
|---|---:|---:|---:|
| Chart loaded from 1 May instead of 1 April: same signals, same prices, same results | 17 of 17 | 23 of 23 | 19 of 19 |
| Chart loaded from 25 May instead of 1 April: same signals, same prices, same results | 17 of 17 | 23 of 23 | 19 of 19 |
| Live-style re-runs knowing only the candles up to that moment: differences | 0 in 20 | 0 in 20 | 0 in 20 |
| Confirmed signals whose conditions were already true before the candle closed | 10 of 17 | 15 of 23 | 12 of 19 |
| Temporary intrabar setups (true during the candle, gone at the close) | 8 | 7 | 5 |

- **Confirmed historical signals:** 59. They do not repaint: they stay after a chart reload, do not depend on the chart's starting date, and never change once the candle has closed.
- **Temporary intrabar signals:** 20 times the conditions were true for a moment inside a candle and false at its close (NEAR 2026-07-09 15:05 (minute 4); NEAR 2026-07-09 22:05 (minute 3); NEAR 2026-07-09 22:15 (minute 4); NEAR 2026-07-26 10:40 (minute 2)…). The script never shows or alerts these, because of `barstate.isconfirmed`. They would only become false signals if that line were removed.
- 37 of the 59 confirmed signals were already true 2.3 minutes before the close on average; waiting for the close is the price of having no false intrabar signals.
- Historical and live behaviour are the same. With the uploaded settings the script uses no other timeframe and no future data. The optional 15m filter (OFF) reads only the last fully closed 15-minute candle, which also does not repaint.

### Extra filters: what each one would do if switched ON (same period, signal level, before costs)
| Version | Signals | Wins | Losses | Win rate | Result at 1:3 |
|---|---:|---:|---:|---:|---:|
| Original setup, no filter at all | 160 | 44 | 116 | 27.5% | +16.0R |
| **As uploaded: strict EMA filter, extra filters OFF (this report)** | 59 | 21 | 38 | 35.6% | +25.0R |
| + ADX + DI filter ON | 16 | 4 | 12 | 25.0% | +0.0R |
| + 15m trend filter ON | 52 | 17 | 35 | 32.7% | +16.0R |
| + Volume filter ON (same signals as the previous indicator) | 34 | 11 | 23 | 32.4% | +10.0R |
| + all three extra filters ON | 6 | 0 | 6 | 0.0% | −6.0R |

None of the extra filters improved the result in these three months; each one removed more winners than its share of losers. These rows are for information only and are not part of the trade report above. The extra filters were calculated on closed candles from the chart history starting 1 April.

## 10. Account rules used
- $10 shared wallet, 10 slots, risk 10% of the current balance at the stop, **1x**, cross accounting: the value of all open positions together never exceeds the balance.
- Position size = 10% of balance ÷ stop distance, then cut down to what 1x allows and rounded down to Binance's lot size. **All 36 executed trades were cut down by the 1x limit**: with stops of about 0.3–0.5%, a 10% risk would need a position 20–30 times the balance. The real planned loss was 0.37% of the balance per trade on average, not 10%. This is a direct conflict between "10% risk" and "1x leverage"; 1x was kept because it is the hard limit.
- One position at 1x uses almost the whole balance.
- Binance minimum order: NEAR $5, PENGU $5, **LINK $20**. With a balance near $10 at 1x, no LINK order is possible, so every LINK signal is listed as skipped (its signal-level result is still in section 7).
- Fees 0.05% per side (taker). Slippage 0.02% on the buy, on the stop and on the take-profit (all market-type orders, as the live bot places them). Real Binance funding payments applied.
- Buy at the first real 1-minute price after the signal candle closes. Stop Loss and Take Profit are the indicator's exact prices and are checked on real 1-minute futures candles from that minute on.

## 11. Live bot compatibility
| Check | Result |
|---|---|
| Instant signal delivery | **Yes.** The signal is final at the close of the 5-minute candle and can be sent within about a second. |
| Actual Binance entry price accuracy | **Yes.** Entry is the real futures close; the first tradable price was 0.010% away on average. |
| SL / TP execution accuracy | **Yes, with one adjustment.** Both can be placed as normal Binance stop and take-profit orders, but the SL must be rounded to Binance's price step (it comes from a LinReg value). |
| Original 1:3 preserved | **Yes** from the indicator's Entry. The real fill is a few thousandths of a percent away, so the achieved ratio moves slightly. |
| Repainting / timing risk | **None found.** No repaint in any check; the only timing cost is waiting for the candle close. |

**Technically compatible: YES.** Real entry price, signal only on a closed candle, fixed SL and TP, no repaint.
**Connect it to real money now: NO.** It is not proven profitable. Reasons: only 59 signals in three months (too few to trust); 35.6% of signals won (21 of 59), which at 1:3 gives +25.0R before costs and −42.4R after fees and slippage; August alone was +0.0R; 11 signals had a stop closer than the trading costs, so fees and slippage eat most or all of a win there (this is what drives the after-costs figure); none of the new extra filters helped when switched on (section 9); and it only buys, so it earns nothing in a falling market. On the $10 account at 1x the result was +$0.55.
Connecting it would also need new bot work (the current live bot follows the Sniper system with no SL/TP), and at 1x with $10 LINK cannot be traded at all. Nothing was connected or changed.

## 12. Data and limits (nothing invented)
- NEARUSDT: 26,496 five-minute candles in June–August, 0 missing (history from 1 April: 52,704); 175,680 one-minute candles June–September, 0 missing; 5-minute candles rebuilt from the 1-minute ones differ from Binance's in 0 cases.
- LINKUSDT: 26,496 five-minute candles in June–August, 0 missing (history from 1 April: 52,704); 175,680 one-minute candles June–September, 0 missing; 5-minute candles rebuilt from the 1-minute ones differ from Binance's in 0 cases.
- PENGUUSDT: 26,496 five-minute candles in June–August, 0 missing (history from 1 April: 52,704); 175,680 one-minute candles June–September, 0 missing; 5-minute candles rebuilt from the 1-minute ones differ from Binance's in 0 cases.
- Source: Binance's public USDT-M futures archive (data.binance.vision). The indicator's default inputs were used exactly as uploaded (extra ADX / 15m / Volume filters OFF).
- The indicator was translated line by line into code and checked with tests; it was **not** compared against a TradingView export. TradingView's own chart for these perpetual contracts should use the same Binance candles, but a difference in how much history the chart loads cannot be ruled out beyond the start-date checks above.
- Intrabar reconstruction uses 1-minute candles: the candle is rebuilt after 1, 2, 3 and 4 minutes. Moments shorter than a minute cannot be seen. Order of SL and TP is decided on 1-minute candles; when both sat inside one minute the trade is counted as a loss (1 case). 0 trade results differ from the indicator's own 5-minute rule; 1 exits jumped past their level.
- Fees and slippage are a model (0.05% and 0.02%), not recorded fills. Drawdown is measured on the realised balance.
- Monthly results count a trade in the month it was entered.
