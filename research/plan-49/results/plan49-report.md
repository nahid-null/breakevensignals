# Plan-49 — Strict EMA Volume Buy Filter v6 (LinReg Candles + Kalman Buy), 5-minute backtest
Binance USDT-M futures · NEARUSDT, LINKUSDT, PENGUUSDT · signals 2026-06-01 00:00 → 2026-08-31 23:55 UTC (June, July, August 2026) · trades still open were followed to 2026-09-30 23:59 UTC. Research only: the live bot, its settings, the website and Telegram were not touched; Live Trading stays OFF.

## 1. Result at a glance
| Item | Value |
|---|---:|
| Total generated signals | **34** |
| Signal wins (TP reached first) | **11** |
| Signal losses (SL reached first) | **23** |
| Signal win rate | 32.4% |
| Total executed trades ($10 account) | **22** |
| Winning trades | 7 |
| Losing trades | 15 |
| Open trades | 0 |
| Skipped signals | 12 |
| Starting balance | $10.00 |
| Ending balance | **$10.3417** (+$0.3417, 3.42%) |

All signals are BUY: this indicator has no SELL signal, so the Direction column is BUY on every row.

## 2. Every executed trade, in time order
Entry, SL and TP are the indicator's own prices, unchanged. "Actual buy" is the first real Binance price after the signal candle closed plus slippage; "Exit price" is the real fill after slippage. Times are UTC and are the moment the trade was entered (the close of the 5-minute signal candle).
| Serial | Date & Time | Coin | Direction | Entry | SL | TP | Exit Price | Result | Actual buy | Exit time | Net P/L | Balance after |
|---:|---|---|---|---:|---:|---:|---:|---|---:|---|---:|---:|
| 1 | 2026-06-13 11:10 | PENGUUSDT | BUY | 0.00679300 | 0.00678232 | 0.00682505 | 0.00682368 | **WIN** | 0.00679636 | 2026-06-13 11:18 | +$0.0301 | $10.0301 |
| 2 | 2026-06-14 01:20 | NEARUSDT | BUY | 2.13200 | 2.12086 | 2.16541 | 2.16498 | **WIN** | 2.13243 | 2026-06-14 01:47 | +$0.1216 | $10.1517 |
| 3 | 2026-06-15 10:55 | PENGUUSDT | BUY | 0.00709500 | 0.00696891 | 0.00747327 | 0.00747178 | **WIN** | 0.00709742 | 2026-06-15 17:49 | +$0.5235 | $10.6752 |
| 4 | 2026-06-17 17:55 | PENGUUSDT | BUY | 0.00728600 | 0.00724259 | 0.00741623 | 0.00724114 | **LOSS** | 0.00728846 | 2026-06-17 18:00 | −$0.0799 | $10.5954 |
| 5 | 2026-06-21 08:45 | NEARUSDT | BUY | 2.24600 | 2.22541 | 2.30777 | 2.22496 | **LOSS** | 2.24745 | 2026-06-21 11:35 | −$0.0989 | $10.4965 |
| 6 | 2026-06-27 13:05 | PENGUUSDT | BUY | 0.00623500 | 0.00623150 | 0.00624550 | 0.00623025 | **LOSS** | 0.00623625 | 2026-06-27 13:05 | −$0.0206 | $10.4759 |
| 7 | 2026-06-28 14:20 | PENGUUSDT | BUY | 0.00625200 | 0.00622432 | 0.00633505 | 0.00622307 | **LOSS** | 0.00625225 | 2026-06-28 14:28 | −$0.0592 | $10.4167 |
| 8 | 2026-07-05 21:20 | PENGUUSDT | BUY | 0.00671500 | 0.00668955 | 0.00679136 | 0.00679001 | **WIN** | 0.00671734 | 2026-07-05 21:56 | +$0.1021 | $10.5188 |
| 9 | 2026-07-06 21:10 | NEARUSDT | BUY | 2.08900 | 2.07259 | 2.13823 | 2.07218 | **LOSS** | 2.08942 | 2026-07-06 21:30 | −$0.0966 | $10.4222 |
| 10 | 2026-07-09 08:25 | PENGUUSDT | BUY | 0.00622400 | 0.00621295 | 0.00625714 | 0.00621171 | **LOSS** | 0.00622524 | 2026-07-09 08:52 | −$0.0330 | $10.3892 |
| 11 | 2026-07-13 16:45 | NEARUSDT | BUY | 1.95100 | 1.94064 | 1.98209 | 1.94025 | **LOSS** | 1.95139 | 2026-07-13 17:15 | −$0.0654 | $10.3237 |
| 12 | 2026-07-16 17:30 | NEARUSDT | BUY | 2.06900 | 2.06577 | 2.07868 | 2.07827 | **WIN** | 2.06941 | 2026-07-16 17:36 | +$0.0271 | $10.3508 |
| 13 | 2026-07-19 10:05 | PENGUUSDT | BUY | 0.00616700 | 0.00615150 | 0.00621350 | 0.00615027 | **LOSS** | 0.00616923 | 2026-07-19 10:09 | −$0.0421 | $10.3087 |
| 14 | 2026-08-02 15:10 | PENGUUSDT | BUY | 0.00621400 | 0.00619823 | 0.00626132 | 0.00619699 | **LOSS** | 0.00621524 | 2026-08-02 15:19 | −$0.0405 | $10.2682 |
| 15 | 2026-08-02 20:00 | PENGUUSDT | BUY | 0.00620500 | 0.00619486 | 0.00623541 | 0.00619362 | **LOSS** | 0.00620624 | 2026-08-02 21:19 | −$0.0316 | $10.2366 |
| 16 | 2026-08-08 10:50 | PENGUUSDT | BUY | 0.00620900 | 0.00619195 | 0.00626014 | 0.00625888 | **WIN** | 0.00620924 | 2026-08-08 14:29 | +$0.0709 | $10.3076 |
| 17 | 2026-08-20 00:20 | NEARUSDT | BUY | 1.74300 | 1.73777 | 1.75868 | 1.73743 | **LOSS** | 1.74335 | 2026-08-20 01:06 | −$0.0383 | $10.2692 |
| 18 | 2026-08-21 21:15 | PENGUUSDT | BUY | 0.00837700 | 0.00830855 | 0.00858236 | 0.00858065 | **WIN** | 0.00837968 | 2026-08-21 21:52 | +$0.2356 | $10.5048 |
| 19 | 2026-08-23 13:20 | NEARUSDT | BUY | 1.95700 | 1.94686 | 1.98741 | 1.94647 | **LOSS** | 1.95739 | 2026-08-23 13:21 | −$0.0643 | $10.4405 |
| 20 | 2026-08-30 08:25 | NEARUSDT | BUY | 1.89100 | 1.88745 | 1.90164 | 1.88708 | **LOSS** | 1.89038 | 2026-08-30 08:37 | −$0.0259 | $10.4146 |
| 21 | 2026-08-30 15:35 | NEARUSDT | BUY | 1.88300 | 1.87550 | 1.90550 | 1.87512 | **LOSS** | 1.88338 | 2026-08-30 15:44 | −$0.0507 | $10.3639 |
| 22 | 2026-08-31 20:05 | NEARUSDT | BUY | 1.87200 | 1.87018 | 1.87745 | 1.86981 | **LOSS** | 1.87237 | 2026-08-31 20:05 | −$0.0222 | $10.3417 |

## 3. Skipped signals (not executed)
| Date & Time | Coin | Direction | Entry | SL | TP | What the signal did | Reason not executed |
|---|---|---|---:|---:|---:|---|---|
| 2026-06-08 11:15 | LINKUSDT | BUY | 7.91300 | 7.88568 | 7.99495 | WIN | Balance $10.00 is below Binance's minimum order of $20 for LINKUSDT (impossible at 1x) |
| 2026-06-13 21:45 | LINKUSDT | BUY | 8.02700 | 7.98523 | 8.15232 | LOSS | Balance $10.03 is below Binance's minimum order of $20 for LINKUSDT (impossible at 1x) |
| 2026-06-17 17:55 | LINKUSDT | BUY | 8.30700 | 8.27414 | 8.40559 | LOSS | Balance $10.68 is below Binance's minimum order of $20 for LINKUSDT (impossible at 1x) |
| 2026-07-03 05:35 | LINKUSDT | BUY | 7.77600 | 7.75477 | 7.83968 | WIN | Balance $10.42 is below Binance's minimum order of $20 for LINKUSDT (impossible at 1x) |
| 2026-07-03 13:45 | LINKUSDT | BUY | 7.86300 | 7.85164 | 7.89709 | LOSS | Balance $10.42 is below Binance's minimum order of $20 for LINKUSDT (impossible at 1x) |
| 2026-07-14 22:35 | LINKUSDT | BUY | 8.32300 | 8.28555 | 8.43536 | LOSS | Balance $10.32 is below Binance's minimum order of $20 for LINKUSDT (impossible at 1x) |
| 2026-07-26 21:25 | LINKUSDT | BUY | 8.60100 | 8.58782 | 8.64055 | WIN | Balance $10.31 is below Binance's minimum order of $20 for LINKUSDT (impossible at 1x) |
| 2026-08-14 11:20 | LINKUSDT | BUY | 8.85800 | 8.81232 | 8.99505 | LOSS | Balance $10.31 is below Binance's minimum order of $20 for LINKUSDT (impossible at 1x) |
| 2026-08-14 23:10 | LINKUSDT | BUY | 8.96600 | 8.94764 | 9.02109 | WIN | Balance $10.31 is below Binance's minimum order of $20 for LINKUSDT (impossible at 1x) |
| 2026-08-23 18:10 | LINKUSDT | BUY | 11.53700 | 11.49827 | 11.65318 | LOSS | Balance $10.44 is below Binance's minimum order of $20 for LINKUSDT (impossible at 1x) |
| 2026-08-27 05:25 | LINKUSDT | BUY | 11.55900 | 11.53609 | 11.62773 | LOSS | Balance $10.44 is below Binance's minimum order of $20 for LINKUSDT (impossible at 1x) |
| 2026-08-29 16:35 | LINKUSDT | BUY | 11.42500 | 11.40250 | 11.49250 | LOSS | Balance $10.44 is below Binance's minimum order of $20 for LINKUSDT (impossible at 1x) |

No signal was skipped because of the 10-slot limit: the indicator allows one open trade per coin, so at most 3 can run together.

## 4. Overall results (June + July + August)
| Item | Value |
|---|---:|
| Total generated signals | 34 |
| Total executed trades | 22 |
| Total winning trades | 7 |
| Total losing trades | 15 |
| Total open trades | 0 |
| Total skipped signals | 12 |
| Win rate (executed trades) | 31.8% |
| Total gross profit | +$1.2134 |
| Total gross loss | −$0.5604 |
| Total trading fees | $0.2169 |
| Total slippage cost | $0.0927 |
| Funding paid | $0.0017 |
| Net profit / loss | **+$0.3417** |
| Starting balance | $10.00 |
| Ending balance | **$10.3417** |
| Maximum drawdown | 4.16% (lowest balance $9.9950) |
| Most trades open at once | 1 of 10 slots |

## 5. Monthly results (by entry month)
| Month | Signals | Executed | Wins | Losses | Open | Skipped | Win rate | Gross profit | Gross loss | Fees | Slippage | Net P/L |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| June 2026 | 10 | 7 | 3 | 4 | 0 | 3 | 42.9% | +$0.7209 | −$0.1981 | $0.0695 | $0.0360 | +$0.4167 |
| July 2026 | 10 | 6 | 2 | 4 | 0 | 4 | 33.3% | +$0.1570 | −$0.1783 | $0.0596 | $0.0271 | −$0.1080 |
| August 2026 | 14 | 9 | 2 | 7 | 0 | 5 | 22.2% | +$0.3355 | −$0.1840 | $0.0878 | $0.0297 | +$0.0330 |

## 6. Individual coin results
| Coin | Signals | Executed | Wins | Losses | Open | Skipped | Win rate | Gross profit | Gross loss | Fees | Slippage | Net P/L |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| NEARUSDT | 10 | 10 | 2 | 8 | 0 | 0 | 20.0% | +$0.1724 | −$0.3574 | $0.0926 | $0.0360 | −$0.3137 |
| LINKUSDT | 12 | 0 | 0 | 0 | 0 | 12 | – | +$0.0000 | +$0.0000 | $0.0000 | $0.0000 | +$0.0000 |
| PENGUUSDT | 12 | 12 | 5 | 7 | 0 | 0 | 41.7% | +$1.0411 | −$0.2030 | $0.1243 | $0.0567 | +$0.6554 |

## 7. Signal-only monthly breakdown (every signal, the indicator's own TP/SL rule, no account)
| Month | Total Signals | Wins | Losses | Win Rate |
|---|---:|---:|---:|---:|
| June | 10 | 4 | 6 | 40.0% |
| July | 10 | 4 | 6 | 40.0% |
| August | 14 | 3 | 11 | 21.4% |
| **TOTAL** | **34** | **11** | **23** | **32.4%** |

| Coin | Total Signals | Wins | Losses | Win Rate | Result at 1:3 | After fees + slippage |
|---|---:|---:|---:|---:|---:|---:|
| NEARUSDT | 10 | 2 | 8 | 20.0% | −2.0R | −7.0R |
| LINKUSDT | 12 | 4 | 8 | 33.3% | +4.0R | −2.5R |
| PENGUUSDT | 12 | 5 | 7 | 41.7% | +8.0R | +0.2R |
| **TOTAL** | **34** | **11** | **23** | **32.4%** | **+10.0R** | **−9.4R** |

R = one stop distance. A 1:3 system breaks even at 25% wins before costs; costs here take about 0.14% of position value per trade, which is a large part of a 0.3–0.5% stop. The $10 account in sections 2–6 can differ from the R totals because at 1x every trade has about the same position value, so wide-stop winners count for more there.

## 8. Signal and price verification
| Check | NEARUSDT | LINKUSDT | PENGUUSDT |
|---|---:|---:|---:|
| LinReg close vs real Binance close, all candles (average gap) | 0.220% | 0.131% | 0.198% |
| Entry equal to the real futures candle close | 10 of 10 | 12 of 12 | 12 of 12 |
| Entry vs first price the bot could really buy at (average) | 0.0097% | 0.0046% | 0.0110% |
| Same, largest gap | 0.0529% | 0.0129% | 0.0294% |
| Stop distance: average / smallest / largest | 0.44% / 0.097% / 0.92% | 0.31% / 0.145% / 0.52% | 0.45% / 0.056% / 1.78% |
| Signals with a stop closer than the trading costs (0.14%) | 1 | 0 | 1 |
| SL prices that are not a valid Binance price step | 10 of 10 | 12 of 12 | 12 of 12 |

- **Do LinReg candle prices still differ from real prices?** Yes. The LinReg candles are still smoothed values, on average 0.18% away from the real close. That part has not changed.
- **Is the Entry a LinReg price or a real price?** Real price. This version uses the real chart candle close as Entry: 34 of 34 entries are exactly the Binance futures close.
- **Does the old ~0.25% entry mismatch still exist?** No, not on the Entry. The gap between the Entry and the first price a bot could really buy at was 0.008% on average (largest 0.053%). This was fixed by moving the Entry to the real close, not by anything to do with `barstate.isconfirmed`.
- **What still comes from LinReg?** The Stop Loss (the LinReg close of the signal candle) and therefore the Take Profit distance. So the stop is not a market level; its distance simply equals how far the real close sits above the smoothed close on that candle. It is also never a valid Binance price step, so a real order must round it by less than one step.
- **Signal delay / intrabar or close?** The script still contains `barstate.isconfirmed`: a signal can only appear when the 5-minute candle closes, never inside it. There is no extra delay after the close; all conditions use that same candle. A bot would buy about a second after the close.

## 9. Repainting verification
| Check | NEARUSDT | LINKUSDT | PENGUUSDT |
|---|---:|---:|---:|
| Chart loaded from 1 May instead of 1 April: same signals, same prices, same results | 10 of 10 | 12 of 12 | 12 of 12 |
| Chart loaded from 25 May instead of 1 April: same signals, same prices, same results | 10 of 10 | 12 of 12 | 12 of 12 |
| Live-style re-runs knowing only the candles up to that moment: differences | 0 in 20 | 0 in 20 | 0 in 20 |
| Confirmed signals whose conditions were already true before the candle closed | 5 of 10 | 6 of 12 | 6 of 12 |
| Temporary intrabar setups (true during the candle, gone at the close) | 0 | 3 | 4 |

- **Confirmed historical signals:** 34. They do not repaint: they stay after a chart reload, do not depend on the chart's starting date, and never change once the candle has closed.
- **Temporary intrabar signals:** 7 times the conditions were true for a moment inside a candle and false at its close (LINK 2026-06-21 03:20 (minute 3); LINK 2026-07-15 20:30 (minute 3); LINK 2026-08-27 13:15 (minute 2); PENGU 2026-06-08 15:10 (minute 3)…). The script never shows or alerts these, because of `barstate.isconfirmed`. They would only become false signals if that line were removed.
- 17 of the 34 confirmed signals were already true 1.6 minutes before the close on average; waiting for the close is the price of having no false intrabar signals.
- Historical and live behaviour are the same: the script uses no other timeframe and no future data.

### The script's own filter comparison (same period, signal level)
| Version | Signals | Wins | Losses | Win rate | Result at 1:3 |
|---|---:|---:|---:|---:|---:|
| Original (no EMA / volume filter) | 160 | 44 | 116 | 27.5% | +16.0R |
| Strict EMA filter only | 59 | 21 | 38 | 35.6% | +25.0R |
| Strict EMA + Volume (the live signal) | 34 | 11 | 23 | 32.4% | +10.0R |

## 10. Account rules used
- $10 shared wallet, 10 slots, risk 10% of the current balance at the stop, **1x**, cross accounting: the value of all open positions together never exceeds the balance.
- Position size = 10% of balance ÷ stop distance, then cut down to what 1x allows and rounded down to Binance's lot size. **All 22 executed trades were cut down by the 1x limit**: with stops of about 0.3–0.5%, a 10% risk would need a position 20–30 times the balance. The real planned loss was 0.45% of the balance per trade on average, not 10%. This is a direct conflict between "10% risk" and "1x leverage"; 1x was kept because it is the hard limit.
- One position at 1x uses almost the whole balance.
- Binance minimum order: NEAR $5, PENGU $5, **LINK $20**. With a balance near $10 at 1x, no LINK order is possible, so every LINK signal is listed as skipped (its signal-level result is still in section 7).
- Fees 0.05% per side (taker). Slippage 0.02% on the buy, on the stop and on the take-profit (all market-type orders, as the live bot places them). Real Binance funding payments applied.
- Buy at the first real 1-minute price after the signal candle closes. Stop Loss and Take Profit are the indicator's exact prices and are checked on real 1-minute futures candles from that minute on.

## 11. Live bot compatibility
| Check | Result |
|---|---|
| Instant signal delivery | **Yes.** The signal is final at the close of the 5-minute candle and can be sent within about a second. |
| Actual Binance entry price accuracy | **Yes.** Entry is the real futures close; the first tradable price was 0.008% away on average. |
| SL / TP execution accuracy | **Yes, with one adjustment.** Both can be placed as normal Binance stop and take-profit orders, but the SL must be rounded to Binance's price step (it comes from a LinReg value). |
| Original 1:3 preserved | **Yes** from the indicator's Entry. The real fill is a few thousandths of a percent away, so the achieved ratio moves slightly. |
| Repainting / timing risk | **None found.** No repaint in any check; the only timing cost is waiting for the candle close. |

**Recommendation: YES — technically compatible.** This is the first version of this indicator that a bot can follow honestly: real entry price, signal only on a closed candle, fixed SL and TP, no repaint.
**But it is not yet proven profitable, so I do not recommend real money on it yet.** Reasons: only 34 signals in three months (too few to trust); 32.4% of signals won (11 of 34), which at 1:3 gives +10.0R before costs and −9.4R after fees and slippage; August alone was −2.0R; adding the volume filter lowered the result in this period (EMA filter only +25.0R, with volume +10.0R; section 9); and it only buys, so it earns nothing in a falling market. On the $10 account at 1x the result was +$0.34.
Connecting it would also need new bot work (the current live bot follows the Sniper system with no SL/TP), and at 1x with $10 LINK cannot be traded at all. Nothing was connected or changed.

## 12. Data and limits (nothing invented)
- NEARUSDT: 26,496 five-minute candles in June–August, 0 missing (history from 1 April: 52,704); 175,680 one-minute candles June–September, 0 missing; 5-minute candles rebuilt from the 1-minute ones differ from Binance's in 0 cases.
- LINKUSDT: 26,496 five-minute candles in June–August, 0 missing (history from 1 April: 52,704); 175,680 one-minute candles June–September, 0 missing; 5-minute candles rebuilt from the 1-minute ones differ from Binance's in 0 cases.
- PENGUUSDT: 26,496 five-minute candles in June–August, 0 missing (history from 1 April: 52,704); 175,680 one-minute candles June–September, 0 missing; 5-minute candles rebuilt from the 1-minute ones differ from Binance's in 0 cases.
- Source: Binance's public USDT-M futures archive (data.binance.vision). The indicator's default inputs were used exactly as uploaded.
- The indicator was translated line by line into code and checked with tests; it was **not** compared against a TradingView export. TradingView's own chart for these perpetual contracts should use the same Binance candles, but a difference in how much history the chart loads cannot be ruled out beyond the start-date checks above.
- Intrabar reconstruction uses 1-minute candles: the candle is rebuilt after 1, 2, 3 and 4 minutes. Moments shorter than a minute cannot be seen. Order of SL and TP is decided on 1-minute candles; when both sat inside one minute the trade is counted as a loss (1 case). 0 trade results differ from the indicator's own 5-minute rule; 0 exits jumped past their level.
- Fees and slippage are a model (0.05% and 0.02%), not recorded fills. Drawdown is measured on the realised balance.
- Monthly results count a trade in the month it was entered.
