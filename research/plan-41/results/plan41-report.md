# Plan-41 — Order-flow / footprint strategy, full June 2026 backtest
Research only. Nothing here is connected to the live bot, the website, the database or Telegram. Live Trading was not touched.

## 1. Result in one view
| Item | Value |
|---|---:|
| Starting balance | $10.0000 |
| Ending balance | $8.1298 |
| Total net profit / loss | -$1.8702 |
| Total return | -18.70% |
| Total trades (account) | 138 |
| Winning trades | 57 |
| Losing trades | 81 |
| Win rate | 41.30% |
| Profit factor | 0.67 |
| Average profit per winning trade | $0.0671 |
| Average loss per losing trade | -$0.0703 |
| Total trading fees | $1.2238 |
| Total slippage cost | $0.4264 |
| Funding paid (+) / received (−) | $0.0019 |
| Maximum drawdown | 23.07% (lowest balance $8.1298) |
| Largest winning trade | $0.2955 |
| Largest losing trade | -$0.1707 |
| Average planned risk/reward | 1:2.81 |
| Average realised result per trade | -0.23R |
| Maximum simultaneous open positions | 1 |

### Every decision the strategy made (independent of the $10 account)
The strategy opened **215** trade ideas in June (83 long, 132 short): **87 profitable, 128 losing (win rate 40.47%)**, total **-52.4R** after fees and slippage (average -0.24R per idea). At 1x, the sum of the per-trade results is -32.25% of position value.
The $10 account could take only 138 of them; 77 were rejected by the 1x rule or Binance's minimum order size (section 6).

## 2. Coin-by-coin results
| Coin | Strategy decisions | Profitable | Losing | Win rate | Total R | Account trades | Wins | Losses | Account net | Profit factor | Fees | Rejected |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| NEARUSDT | 85 | 36 | 49 | 42.35% | -11.7R | 75 | 31 | 44 | -$0.6921 | 0.78 | $0.6319 | 10 |
| LINKUSDT | 62 | 22 | 40 | 35.48% | -22.2R | 0 | 0 | 0 | $0.0000 | – | $0.0000 | 62 |
| PENGUUSDT | 68 | 29 | 39 | 42.65% | -18.5R | 63 | 26 | 37 | -$1.1781 | 0.53 | $0.5919 | 5 |

How the strategy's positions ended (all coins, each partial and final exit counted):
| Exit decision | Count |
|---|---:|
| PARTIALLY CLOSE | 85 |
| STOP LOSS | 75 |
| BREAKEVEN STOP | 52 |
| CLOSE EARLY – THESIS INVALIDATED | 50 |
| FULLY CLOSE – TAKE PROFIT | 27 |
| TRAILING STOP | 6 |
| CLOSE EARLY – OPPOSING ORDER FLOW | 5 |

## 3. Daily performance (UTC days, trades counted on the day they closed)
| Date | Trades | Winning | Losing | Realised PnL | Balance |
|---|---:|---:|---:|---:|---:|
| 2026-06-01 | 8 | 6 | 2 | $0.2972 | $10.2972 |
| 2026-06-02 | 6 | 3 | 3 | $0.0236 | $10.3208 |
| 2026-06-03 | 3 | 2 | 1 | $0.1519 | $10.4727 |
| 2026-06-04 | 5 | 2 | 3 | -$0.1972 | $10.2755 |
| 2026-06-05 | 2 | 1 | 1 | -$0.0586 | $10.2169 |
| 2026-06-06 | 2 | 0 | 2 | -$0.2960 | $9.9209 |
| 2026-06-07 | 10 | 3 | 7 | $0.0857 | $10.0067 |
| 2026-06-08 | 3 | 3 | 0 | $0.0974 | $10.1041 |
| 2026-06-09 | 6 | 0 | 6 | -$0.3698 | $9.7343 |
| 2026-06-10 | 4 | 1 | 3 | -$0.1446 | $9.5897 |
| 2026-06-11 | 3 | 1 | 2 | -$0.1038 | $9.4859 |
| 2026-06-12 | 1 | 0 | 1 | -$0.0304 | $9.4555 |
| 2026-06-13 | 4 | 1 | 3 | -$0.0746 | $9.3809 |
| 2026-06-14 | 3 | 2 | 1 | $0.0229 | $9.4038 |
| 2026-06-15 | 6 | 1 | 5 | -$0.2789 | $9.1249 |
| 2026-06-16 | 6 | 4 | 2 | $0.3484 | $9.4734 |
| 2026-06-17 | 4 | 2 | 2 | $0.1102 | $9.5836 |
| 2026-06-18 | 6 | 1 | 5 | -$0.2797 | $9.3038 |
| 2026-06-19 | 5 | 2 | 3 | -$0.1466 | $9.1572 |
| 2026-06-20 | 8 | 5 | 3 | $0.1231 | $9.2803 |
| 2026-06-21 | 8 | 6 | 2 | $0.1251 | $9.4054 |
| 2026-06-22 | 5 | 4 | 1 | $0.0158 | $9.4212 |
| 2026-06-23 | 3 | 1 | 2 | -$0.1076 | $9.3135 |
| 2026-06-24 | 3 | 1 | 2 | -$0.0951 | $9.2184 |
| 2026-06-25 | 1 | 0 | 1 | -$0.0836 | $9.1348 |
| 2026-06-26 | 9 | 3 | 6 | -$0.3212 | $8.8136 |
| 2026-06-27 | 5 | 0 | 5 | -$0.2543 | $8.5593 |
| 2026-06-28 | 5 | 1 | 4 | -$0.1864 | $8.3730 |
| 2026-06-29 | 3 | 1 | 2 | -$0.1747 | $8.1983 |
| 2026-06-30 | 1 | 0 | 1 | -$0.0685 | $8.1298 |

## 4. How the strategy decides (written for this study, no indicator or Pine script)
All readings are calculated from Binance USDT-M futures trade-by-trade history (every aggregated trade with its price, size and whether the buyer or the seller was the aggressor).
- **Footprint**: each 5-minute candle is split into price levels (about 0.05% of price). For each level: aggressive sell volume and aggressive buy volume. From that: candle delta, cumulative delta, candle point of control, diagonal imbalances (buy volume at a level at least 300% of the sell volume one level below, and the reverse) and stacked imbalances (3 or more consecutive levels).
- **Higher-timeframe context**: closed 1h and 4h candles (EMA20/EMA50 on 1h, EMA20 on 4h, confirmed 1h swing highs/lows) classify the market as uptrend, downtrend or range; in a range the 24-hour net delta marks it as accumulating, distributing or balanced. Previous-day volume profile gives POC, VAH and VAL; a 5-day composite gives the longer-term POC.
- **Liquidity**: confirmed 15m and 1h swing highs/lows and the previous-day high/low are treated as liquidity pools. A sweep is a 5m candle that trades through a pool and closes back inside (failed breakout / stop hunt).
- **Entry idea A – liquidity sweep reversal**: a sweep plus order-flow proof (absorption of the aggressive side, a delta reversal, or a stacked imbalance in the turn), weighed with rejection wick/engulfing, change of character, delta divergence, higher-timeframe direction and location. Evidence is scored; the bar is higher in a range and much higher against the higher-timeframe trend.
- **Entry idea B – trend pullback**: only with the higher-timeframe trend; pullback into previous-day POC/VAH/VAL, the 1h EMA20 or an untouched stacked-imbalance zone, with a delta reversal and a momentum-shift candle.
- **Stop**: behind the swept extreme (structural invalidation). **Targets**: the next opposing liquidity/volume levels; a trade is refused if a higher-timeframe level sits closer than 1R, or if the stop is under 0.35% or over 2.5% away.
- **Management, re-checked at every 5m close**: HOLD; PARTIALLY CLOSE half at the first opposing level or when opposing flow/absorption appears in profit (stop then moves to breakeven and trails behind new 15m swings); CLOSE EARLY – THESIS INVALIDATED (price accepted back beyond the swept level, no follow-through after 90 minutes, or higher-timeframe flip); CLOSE EARLY – OPPOSING ORDER FLOW (opposing stacked imbalance with strong opposite delta); FULLY CLOSE – TAKE PROFIT.
- **Timing**: a decision is made at the close of a 5m candle from trades before that close; the order fills at the very next real trade (plus slippage). Stops and targets are checked on every single trade, in time order. One idea per coin at a time; a level is used only once.

## 5. Account and execution rules used
- $10 shared balance, 10 slots, maximum planned loss 10% of the current balance, **1x exposure** (the value of all open positions never exceeds the balance; nothing borrowed).
- Position size = 10% of balance ÷ stop distance, then **cut down** to what 1x and the free balance allow, rounded down to Binance's lot size. Never increased.
- Fees 0.05% per fill (taker); slippage 0.02% on every market fill (entry, stop, early close); take-profit limits fill at their price; real funding payments applied.
- Binance minimum order: NEAR $5, PENGU $5, LINK $20.

## 6. What the 1x rule did to the account (reported, not worked around)
- **138 of 138** executed trades were cut down by the 1x limit. A 10% planned loss with a 0.79% average stop would need a position about 13 times the balance. At 1x the real planned loss averaged **0.80%** of the balance per trade, not 10%.
- One position at 1x uses almost the whole balance, so a second coin's signal arriving at the same time usually cannot be taken.
- Rejected trade ideas:
  - 62 × LINKUSDT: account balance is below Binance's minimum order of $20 for LINKUSDT — impossible at 1x
  - 10 × NEARUSDT: free balance (the rest is tied up in open positions at 1x) is below Binance's minimum order of $5
  - 5 × PENGUUSDT: free balance (the rest is tied up in open positions at 1x) is below Binance's minimum order of $5

## 7. NO TRADE decisions
The strategy looked for an entry at 22,936 candle closes. Besides the ordinary candles with nothing to consider, it recorded **883** situations that were close to a trade and were refused:
| Reason | Count |
|---|---:|
| Evidence too thin (score below the bar) | 559 |
| Price pattern without order-flow confirmation | 179 |
| No room to the next opposing higher-timeframe level | 70 |
| Stop too tight for fees and slippage | 64 |
| Stop too far for the reward | 11 |

Examples (the 15 closest calls; the full list is in `plan41-no-trade-decisions.csv`):
| Time (UTC) | Coin | Side | Level | Why refused |
|---|---|---|---|---|
| 2026-06-01 09:55 | LINKUSDT | SHORT | 15m swing high of 2026-06-01 07:00 9.0390 | No room: 5-day composite POC 9.0025 is only 0.41R away from entry |
| 2026-06-08 06:00 | NEARUSDT | LONG | previous-day VAH (acceptance above value) 2.0230 | Structural stop 2.91% away — invalidation too far for the available reward |
| 2026-06-10 06:40 | NEARUSDT | LONG | 1h swing low of 2026-06-08 01:00 2.0110 | Structural stop 3.53% away — invalidation too far for the available reward |
| 2026-06-10 12:35 | LINKUSDT | SHORT | 1h swing high of 2026-06-10 07:00 7.8040 | No room: previous-day value-area low (VAL) 7.7600 is only 0.07R away from entry |
| 2026-06-11 22:55 | LINKUSDT | LONG | 15m swing low of 2026-06-11 21:45 7.9090 | Structural stop only 0.33% away — fees and slippage would dominate the risk |
| 2026-06-12 06:40 | NEARUSDT | LONG | 1h swing low of 2026-06-12 01:00 2.0300 | No room: previous-day POC 2.0605 is only 0.08R away from entry |
| 2026-06-12 10:30 | NEARUSDT | SHORT | 15m swing high of 2026-06-12 08:45 2.1450 | Structural stop 3.57% away — invalidation too far for the available reward |
| 2026-06-14 01:10 | NEARUSDT | LONG | 15m swing low of 2026-06-13 23:00 2.1100 | No room: 1h swing high of 2026-06-13 21:00 2.1420 is only 0.92R away from entry |
| 2026-06-14 04:35 | LINKUSDT | LONG | 1h swing low of 2026-06-13 16:00 7.9340 | Structural stop only 0.14% away — fees and slippage would dominate the risk |
| 2026-06-16 02:40 | LINKUSDT | LONG | 1h swing low of 2026-06-15 09:00 8.1590 | No room: previous-day POC 8.1875 is only 0.37R away from entry |
| 2026-06-17 02:10 | LINKUSDT | SHORT | 1h swing high of 2026-06-16 21:00 8.3490 | Structural stop only 0.21% away — fees and slippage would dominate the risk |
| 2026-06-17 13:05 | NEARUSDT | SHORT | 15m swing high of 2026-06-17 08:00 2.3200 | No room: previous-day VAL 2.3050 is only 0.23R away from entry |
| 2026-06-19 16:20 | NEARUSDT | SHORT | 1h swing high of 2026-06-19 13:00 2.1780 | No room: previous-day value-area low (VAL) 2.1640 is only 0.54R away from entry |
| 2026-06-21 09:45 | LINKUSDT | SHORT | 1h swing high of 2026-06-21 03:00 7.9840 | Structural stop only 0.31% away — fees and slippage would dominate the risk |
| 2026-06-24 01:45 | NEARUSDT | SHORT | 1h swing high of 2026-06-23 22:00 2.0010 | No room: previous-day POC 1.9935 is only 0.04R away from entry |

## 8. Limits of the data and of this study (nothing was invented)
- **These are coded rules, not a person or a live AI watching the chart.** I designed the decision logic once and a program applied it candle by candle. That is the only way to guarantee no future information leaks into an earlier decision and that the result can be re-run.
- **No historical order book.** Binance does not publish past resting bids/asks. Absorption is therefore inferred from executed aggressive volume that fails to move price; liquidity pools are swing highs/lows and day extremes, not actual stop orders. Spoofing, iceberg orders and true bid/ask depth cannot be seen.
- Binance aggregates fills of one order at one price into one record; footprint levels are about 0.05% wide (NEAR 0.001, LINK 0.005, PENGU 0.000005).
- The rules were built and checked for basic function on 24–31 May 2026 data; June was then run **once** and nothing was adjusted afterwards. One month is too short to prove or disprove a strategy.
- Lot sizes and minimum order sizes are Binance's values read on 15 Dec 2026. Drawdown is measured on realised balance. Stops fill at the first real trade through the stop, plus slippage.
- Data used: NEARUSDT 7,679,461 trades, LINKUSDT 4,055,794 trades, PENGUUSDT 4,902,280 trades (15 May – 30 June 2026; 15–31 May is warm-up only).

## 9. Individual trade history (account trades)
Every trade the $10 account took. Leverage is 1x on all of them. The ideas the account could not take are in `plan41-all-decisions.csv` with the same evidence.

### Trade 1 — NEAR-001 — NEARUSDT SHORT — WIN $0.2379
- Setup: Liquidity sweep reversal (evidence score 7.5, needed 6.5)
- Entry: 2026-06-01 00:35:00 UTC at 2.3415 (decision at the 00:35 candle close)
- Structural invalidation / initial stop: 2.3706 (1.24% away) · first objective 2.2890 · initial take profit 2.2705 — previous-day POC · planned risk/reward 1:2.44
- Position: 4 NEAR = $9.3661 (93.66% of the $10.0000 balance), leverage 1x · planned loss $0.1164 = 1.16% of balance (cut down by the 1x limit; 10% risk would have needed $80.4393)
- Why it was opened:
  - Liquidity: price swept the previous-day high at 2.3570 (extreme 2.3660) and the 5m candle closed back below it at 2.3420 (3 resting levels taken) — failed breakout
  - Absorption: the sweep candles carried net buying delta of 381586 (87% of an average candle's volume) yet price could not stay beyond the level — aggressive buyers trapped
  - Price action: engulfing entry candle
  - Higher timeframe aligned — downtrend: 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings mixed, 24h net delta -1.4% of volume
  - Location: the level is a higher-timeframe resistance
  - Location: price is at a premium above the previous-day POC 2.2705
- While open:
  - 2026-06-01 01:17:03 — Stop moved to breakeven + costs (2.3380) after the partial exit
- Held through 16 five-minute reviews without action.
- Exits:
  - 2026-06-01 01:17:03 — **PARTIALLY CLOSE** at 2.2890, qty 2, $0.1051 before fees — First objective reached at 2.2890 (1.80R) — half taken off into the first opposing level
  - 2026-06-01 01:55:18 — **FULLY CLOSE – TAKE PROFIT** at 2.2705, qty 2, $0.1421 before fees — Target reached: previous-day POC at 2.2705
- Fees $0.0092 · slippage $0.0019 · funding $0.0000 · **net $0.2379** · balance after $10.2379 · final result: FULLY CLOSE – TAKE PROFIT

### Trade 2 — NEAR-002 — NEARUSDT SHORT — LOSS -$0.0692
- Setup: Liquidity sweep reversal (evidence score 6.5, needed 6.5)
- Entry: 2026-06-01 02:45:00 UTC at 2.3565 (decision at the 02:45 candle close)
- Structural invalidation / initial stop: 2.3786 (0.94% away) · first objective 2.3354 · initial take profit 2.2705 — previous-day POC · planned risk/reward 1:3.90
- Position: 4 NEAR = $9.4261 (92.07% of the $10.2379 balance), leverage 1x · planned loss $0.0883 = 0.86% of balance (cut down by the 1x limit; 10% risk would have needed $109.3057)
- Why it was opened:
  - Liquidity: price swept the 15m swing high of 2026-06-01 00:30 at 2.3660 (extreme 2.3740) and the 5m candle closed back below it at 2.3570 — failed breakout
  - Absorption: the sweep candles carried net buying delta of 272191 (40% of an average candle's volume) yet price could not stay beyond the level — aggressive buyers trapped
  - Exhaustion: price made a higher high than the swing but cumulative delta did not (divergence)
  - Higher timeframe aligned — downtrend: 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings mixed, 24h net delta -2.0% of volume
  - Location: price is at a premium above the previous-day POC 2.2705
- Held through 1 five-minute reviews without action.
- Exits:
  - 2026-06-01 02:55:00 — **CLOSE EARLY – THESIS INVALIDATED** at 2.3715, qty 4, -$0.0598 before fees — 5m candle closed at 2.3700, back beyond the 15m swing high of 2026-06-01 00:30 (2.3660) with delta 176892 — the rejection that justified the trade failed (price accepted beyond the level)
- Fees $0.0095 · slippage $0.0038 · funding $0.0000 · **net -$0.0692** · balance after $10.1686 · final result: CLOSE EARLY – THESIS INVALIDATED

### Trade 3 — NEAR-003 — NEARUSDT SHORT — WIN $0.0690
- Setup: Liquidity sweep reversal (evidence score 7.5, needed 7)
- Entry: 2026-06-01 09:15:00 UTC at 2.3095 (decision at the 09:15 candle close)
- Structural invalidation / initial stop: 2.3217 (0.53% away) · first objective 2.2920 · initial take profit 2.2880 — 15m swing low of 2026-06-01 06:30 · planned risk/reward 1:1.77
- Position: 4 NEAR = $9.2382 (90.85% of the $10.1686 balance), leverage 1x · planned loss $0.0485 = 0.48% of balance (cut down by the 1x limit; 10% risk would have needed $193.5414)
- Why it was opened:
  - Liquidity: price swept the previous-day value-area high (VAH) at 2.3160 (extreme 2.3180) and the 5m candle closed back below it at 2.3110 — failed breakout
  - Absorption: the sweep candles carried net buying delta of 141588 (34% of an average candle's volume) yet price could not stay beyond the level — aggressive buyers trapped
  - Delta reversal: previous three candles net delta 262010, entry candle delta -43439
  - Price action: engulfing entry candle
  - Higher timeframe — range (balanced): 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings rising, 24h net delta -1.2% of volume
  - Location: the level is a higher-timeframe resistance
  - Location: price is at a premium above the previous-day POC 2.2705
- While open:
  - 2026-06-01 09:29:55 — Stop moved to breakeven + costs (2.3061) after the partial exit
- Held through 3 five-minute reviews without action.
- Exits:
  - 2026-06-01 09:29:55 — **PARTIALLY CLOSE** at 2.2920, qty 2, $0.0351 before fees — First objective reached at 2.2920 (1.45R) — half taken off into the first opposing level
  - 2026-06-01 09:30:29 — **FULLY CLOSE – TAKE PROFIT** at 2.2880, qty 2, $0.0431 before fees — Target reached: 15m swing low of 2026-06-01 06:30 at 2.2880
- Fees $0.0092 · slippage $0.0018 · funding $0.0000 · **net $0.0690** · balance after $10.2376 · final result: FULLY CLOSE – TAKE PROFIT

### Trade 4 — PENGU-001 — PENGUUSDT SHORT — WIN $0.0643
- Setup: Liquidity sweep reversal (evidence score 7, needed 6.5)
- Entry: 2026-06-01 11:30:01 UTC at 0.007642 (decision at the 11:30 candle close)
- Structural invalidation / initial stop: 0.007679 (0.48% away) · first objective 0.007603 · initial take profit 0.007571 — 15m swing low of 2026-06-01 08:30 · planned risk/reward 1:1.94
- Position: 1338 PENGU = $10.2256 (99.88% of the $10.2376 balance), leverage 1x · planned loss $0.0492 = 0.48% of balance (cut down by the 1x limit; 10% risk would have needed $212.6772)
- Why it was opened:
  - Liquidity: price swept the 15m swing high of 2026-06-01 09:45 at 0.007670 (extreme 0.007673) and the 5m candle closed back below it at 0.007644 — failed breakout
  - Delta reversal: previous three candles net delta 4924504, entry candle delta -9877975
  - Price action: engulfing entry candle
  - Exhaustion: price made a higher high than the swing but cumulative delta did not (divergence)
  - Higher timeframe aligned — downtrend: 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings falling, 24h net delta -6.5% of volume
- While open:
  - 2026-06-01 11:58:18 — Stop moved to breakeven + costs (0.007631) after the partial exit
- Held through 6 five-minute reviews without action.
- Exits:
  - 2026-06-01 11:58:18 — **PARTIALLY CLOSE** at 0.007603, qty 669, $0.0264 before fees — First objective reached at 0.007603 (1.07R) — half taken off into the first opposing level
  - 2026-06-01 12:03:41 — **FULLY CLOSE – TAKE PROFIT** at 0.007571, qty 669, $0.0478 before fees — Target reached: 15m swing low of 2026-06-01 08:30 at 0.007571
- Fees $0.0102 · slippage $0.0020 · funding -$0.0003 · **net $0.0643** · balance after $10.3019 · final result: FULLY CLOSE – TAKE PROFIT

### Trade 5 — NEAR-004 — NEARUSDT SHORT — LOSS -$0.1614
- Setup: Liquidity sweep reversal (evidence score 7.5, needed 7)
- Entry: 2026-06-01 14:30:00 UTC at 2.3715 (decision at the 14:30 candle close)
- Structural invalidation / initial stop: 2.4089 (1.58% away) · first objective 2.3310 · initial take profit 2.2960 — 15m swing low of 2026-06-01 12:00 · planned risk/reward 1:2.02
- Position: 4 NEAR = $9.4861 (92.08% of the $10.3019 balance), leverage 1x · planned loss $0.1495 = 1.45% of balance (cut down by the 1x limit; 10% risk would have needed $65.3887)
- Why it was opened:
  - Liquidity: price swept the 15m swing high of 2026-06-01 13:30 at 2.3990 (extreme 2.4020) and the 5m candle closed back below it at 2.3720 — failed breakout
  - Absorption: the sweep candles carried net buying delta of 621941 (64% of an average candle's volume) yet price could not stay beyond the level — aggressive buyers trapped
  - Delta reversal: previous three candles net delta 607388, entry candle delta -151452
  - Price action: engulfing entry candle
  - Exhaustion: price made a higher high than the swing but cumulative delta did not (divergence)
  - Higher timeframe — range (balanced): 1h close above 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings mixed, 24h net delta -1.6% of volume
  - Location: price is at a premium above the previous-day POC 2.2705
- Held through 4 five-minute reviews without action.
- Exits:
  - 2026-06-01 14:51:32 — **STOP LOSS** at 2.4095, qty 4, -$0.1518 before fees — Price traded through the initial stop 2.4089 — the structural invalidation level was broken
- Fees $0.0096 · slippage $0.0038 · funding $0.0000 · **net -$0.1614** · balance after $10.1405 · final result: STOP LOSS

### Trade 6 — PENGU-002 — PENGUUSDT SHORT — WIN $0.0328
- Setup: Liquidity sweep reversal (evidence score 7, needed 6.5)
- Entry: 2026-06-01 17:55:00 UTC at 0.007637 (decision at the 17:55 candle close)
- Structural invalidation / initial stop: 0.007694 (0.74% away) · first objective 0.007582 · initial take profit 0.007391 — 15m swing low of 2026-06-01 15:30 · planned risk/reward 1:4.34
- Position: 1326 PENGU = $10.1273 (99.87% of the $10.1405 balance), leverage 1x · planned loss $0.0754 = 0.74% of balance (cut down by the 1x limit; 10% risk would have needed $136.2298)
- Why it was opened:
  - Liquidity: price swept the 1h swing high of 2026-06-01 11:00 at 0.007673 (extreme 0.007685) and the 5m candle closed back below it at 0.007638 (3 resting levels taken) — failed breakout
  - Delta reversal: previous three candles net delta 1351389, entry candle delta -4223187
  - Exhaustion: price made a higher high than the swing but cumulative delta did not (divergence)
  - Higher timeframe aligned — downtrend: 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings falling, 24h net delta -4.5% of volume
  - Location: the level is a higher-timeframe resistance
- While open:
  - 2026-06-01 18:12:21 — Stop moved to breakeven + costs (0.007626) after the partial exit
- Held through 7 five-minute reviews without action.
- Exits:
  - 2026-06-01 18:12:21 — **PARTIALLY CLOSE** at 0.007582, qty 663, $0.0370 before fees — First objective reached at 0.007582 (0.98R) — half taken off into the first opposing level
  - 2026-06-01 18:30:04 — **BREAKEVEN STOP** at 0.007629, qty 663, $0.0059 before fees — Price traded through the breakeven stop 0.007626 — the protected remainder was stopped out
- Fees $0.0101 · slippage $0.0030 · funding $0.0000 · **net $0.0328** · balance after $10.1733 · final result: BREAKEVEN STOP

### Trade 7 — NEAR-005 — NEARUSDT LONG — WIN $0.0796
- Setup: Trend pullback continuation (evidence score 7, needed 7)
- Entry: 2026-06-01 19:05:00 UTC at 2.5825 (decision at the 19:05 candle close)
- Structural invalidation / initial stop: 2.5493 (1.29% away) · first objective 2.6320 · initial take profit 2.7380 — 1h swing high of 2026-05-27 19:00 · planned risk/reward 1:4.68
- Position: 3 NEAR = $7.7475 (76.16% of the $10.1733 balance), leverage 1x · planned loss $0.0998 = 0.98% of balance (cut down by the 1x limit; 10% risk would have needed $79.0009)
- Why it was opened:
  - Higher timeframe aligned — uptrend: 1h close above 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings rising, 24h net delta -0.7% of volume
  - Location: pullback into the stacked buy imbalance zone of 2026-06-01 18:20 at 2.5670 (extreme 2.5550), close back above at 2.5820
  - Delta reversal: pullback candles net delta -145306, entry candle delta 146005
  - Absorption: candles testing the level carried net delta -301848 against the trend but the level held
  - Diagonal imbalances in the entry candle: 2 buy vs 0 sell
  - Price action: momentum-shift candle closed beyond the prior candle's high
- While open:
  - 2026-06-01 19:31:09 — Stop moved to breakeven + costs (2.5864) after the partial exit
  - 2026-06-01 20:00:00 — Opposing order flow (stacked sell imbalance with three-candle delta -549393 (60% of an average candle's volume) and a bearish close at 2.6130) — stop tightened to 2.6024
- Held through 10 five-minute reviews without action.
- Exits:
  - 2026-06-01 19:31:09 — **PARTIALLY CLOSE** at 2.6320, qty 1, $0.0495 before fees — First objective reached at 2.6320 (1.49R) — half taken off into the first opposing level
  - 2026-06-01 20:01:33 — **TRAILING STOP** at 2.6015, qty 2, $0.0379 before fees — Price traded through the trailing stop 2.6024 — the protected remainder was stopped out
- Fees $0.0078 · slippage $0.0026 · funding $0.0000 · **net $0.0796** · balance after $10.2529 · final result: TRAILING STOP

### Trade 8 — NEAR-006 — NEARUSDT LONG — WIN $0.0494
- Setup: Liquidity sweep reversal (evidence score 7.5, needed 6.5)
- Entry: 2026-06-01 22:10:00 UTC at 2.6455 (decision at the 22:10 candle close)
- Structural invalidation / initial stop: 2.5992 (1.75% away) · first objective 2.6970 · initial take profit 2.7380 — 1h swing high of 2026-05-27 19:00 · planned risk/reward 1:2.00
- Position: 3 NEAR = $7.9366 (77.41% of the $10.2529 balance), leverage 1x · planned loss $0.1390 = 1.36% of balance (cut down by the 1x limit; 10% risk would have needed $58.5628)
- Why it was opened:
  - Liquidity: price swept the 15m swing low of 2026-06-01 21:15 at 2.6070 (extreme 2.6060) and the 5m candle closed back above it at 2.6450 — failed breakdown
  - Delta reversal: previous three candles net delta -983044, entry candle delta 345924
  - Stacked buy imbalance (>= 3 consecutive levels at >= 300%) printed in the reversal
  - Diagonal imbalances in the entry candle: 4 buy vs 0 sell
  - Price action: rejection wick is 70% of the sweep candle and engulfing entry candle
  - Higher timeframe aligned — uptrend: 1h close above 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings rising, 24h net delta -1.4% of volume
- While open:
  - 2026-06-01 22:51:44 — Stop moved to breakeven + costs (2.6495) after the partial exit
- Held through 13 five-minute reviews without action.
- Exits:
  - 2026-06-01 22:51:44 — **PARTIALLY CLOSE** at 2.6970, qty 1, $0.0515 before fees — First objective reached at 2.6970 (1.11R) — half taken off into the first opposing level
  - 2026-06-01 23:15:35 — **BREAKEVEN STOP** at 2.6485, qty 2, $0.0059 before fees — Price traded through the breakeven stop 2.6495 — the protected remainder was stopped out
- Fees $0.0080 · slippage $0.0026 · funding $0.0000 · **net $0.0494** · balance after $10.3023 · final result: BREAKEVEN STOP

### Trade 9 — PENGU-003 — PENGUUSDT SHORT — WIN $0.1044
- Setup: Liquidity sweep reversal (evidence score 7, needed 6.5)
- Entry: 2026-06-01 23:25:00 UTC at 0.007584 (decision at the 23:25 candle close)
- Structural invalidation / initial stop: 0.007638 (0.71% away) · first objective 0.007534 · initial take profit 0.007466 — 15m swing low of 2026-06-01 22:00 · planned risk/reward 1:2.21
- Position: 1356 PENGU = $10.2846 (99.83% of the $10.3023 balance), leverage 1x · planned loss $0.0727 = 0.71% of balance (cut down by the 1x limit; 10% risk would have needed $145.8312)
- Why it was opened:
  - Liquidity: price swept the 15m swing high of 2026-06-01 20:45 at 0.007627 (extreme 0.007631) and the 5m candle closed back below it at 0.007586 — failed breakout
  - Delta reversal: previous three candles net delta 1113753, entry candle delta -2167428
  - Price action: rejection wick is 54% of the sweep candle and engulfing entry candle
  - Exhaustion: price made a higher high than the swing but cumulative delta did not (divergence)
  - Higher timeframe aligned — downtrend: 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings mixed, 24h net delta -5.7% of volume
- While open:
  - 2026-06-02 00:13:00 — Stop moved to breakeven + costs (0.007573) after the partial exit
- Held through 24 five-minute reviews without action.
- Exits:
  - 2026-06-02 00:13:00 — **PARTIALLY CLOSE** at 0.007534, qty 678, $0.0343 before fees — First objective reached at 0.007534 (0.94R) — half taken off into the first opposing level
  - 2026-06-02 01:29:53 — **FULLY CLOSE – TAKE PROFIT** at 0.007466, qty 678, $0.0803 before fees — Target reached: 15m swing low of 2026-06-01 22:00 at 0.007466
- Fees $0.0102 · slippage $0.0021 · funding $0.0000 · **net $0.1044** · balance after $10.4067 · final result: FULLY CLOSE – TAKE PROFIT

### Trade 10 — PENGU-004 — PENGUUSDT LONG — LOSS -$0.0926
- Setup: Liquidity sweep reversal (evidence score 8, needed 7)
- Entry: 2026-06-02 01:45:00 UTC at 0.007453 (decision at the 01:45 candle close)
- Structural invalidation / initial stop: 0.007397 (0.76% away) · first objective 0.007507 · initial take profit 0.007592 — previous-day POC · planned risk/reward 1:2.45
- Position: 1394 PENGU = $10.3902 (99.84% of the $10.4067 balance), leverage 1x · planned loss $0.0792 = 0.76% of balance (cut down by the 1x limit; 10% risk would have needed $136.4503)
- Why it was opened:
  - Liquidity: price swept the previous-day value-area low (VAL) at 0.007440 (extreme 0.007405) and the 5m candle closed back above it at 0.007452 — failed breakdown
  - Absorption: the sweep candles carried net selling delta of -5671102 (47% of an average candle's volume) yet price could not stay beyond the level — aggressive sellers trapped
  - Delta reversal: previous three candles net delta -28164102, entry candle delta 3486868
  - Diagonal imbalances in the entry candle: 2 buy vs 0 sell
  - Price action: engulfing entry candle
  - Higher timeframe — range (distributing): 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings rising, 24h net delta -5.7% of volume
  - Location: the level is a higher-timeframe support
  - Location: price is at a discount below the previous-day POC 0.007592
- Held through 1 five-minute reviews without action.
- Exits:
  - 2026-06-02 01:54:32 — **STOP LOSS** at 0.007395, qty 1394, -$0.0822 before fees — Price traded through the initial stop 0.007397 — the structural invalidation level was broken
- Fees $0.0103 · slippage $0.0041 · funding $0.0000 · **net -$0.0926** · balance after $10.3141 · final result: STOP LOSS

### Trade 11 — NEAR-008 — NEARUSDT LONG — WIN $0.2155
- Setup: Liquidity sweep reversal (evidence score 6.5, needed 6.5)
- Entry: 2026-06-02 02:15:00 UTC at 2.5815 (decision at the 02:15 candle close)
- Structural invalidation / initial stop: 2.5541 (1.06% away) · first objective 2.6079 · initial take profit 2.6800 — 15m swing high of 2026-06-02 01:15 · planned risk/reward 1:3.60
- Position: 3 NEAR = $7.7445 (75.09% of the $10.3141 balance), leverage 1x · planned loss $0.0821 = 0.80% of balance (cut down by the 1x limit; 10% risk would have needed $97.2362)
- Why it was opened:
  - Liquidity: price swept the 15m swing low of 2026-06-01 20:00 at 2.5670 (extreme 2.5610) and the 5m candle closed back above it at 2.5810 (2 resting levels taken) — failed breakdown
  - Delta reversal: previous three candles net delta -248278, entry candle delta 131184
  - Diagonal imbalances in the entry candle: 2 buy vs 0 sell
  - Price action: engulfing entry candle
  - Higher timeframe aligned — uptrend: 1h close above 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings rising, 24h net delta -0.7% of volume
- While open:
  - 2026-06-02 02:21:44 — Stop moved to breakeven + costs (2.5854) after the partial exit
- Held through 12 five-minute reviews without action.
- Exits:
  - 2026-06-02 02:21:44 — **PARTIALLY CLOSE** at 2.6079, qty 1, $0.0264 before fees — First objective reached at 2.6079 (0.96R) — half taken off into the first opposing level
  - 2026-06-02 03:16:51 — **FULLY CLOSE – TAKE PROFIT** at 2.6800, qty 2, $0.1970 before fees — Target reached: 15m swing high of 2026-06-02 01:15 at 2.6800
- Fees $0.0079 · slippage $0.0015 · funding $0.0000 · **net $0.2155** · balance after $10.5296 · final result: FULLY CLOSE – TAKE PROFIT

### Trade 12 — NEAR-009 — NEARUSDT LONG — LOSS -$0.1042
- Setup: Liquidity sweep reversal (evidence score 6.5, needed 6.5)
- Entry: 2026-06-02 14:00:00 UTC at 2.6865 (decision at the 14:00 candle close)
- Structural invalidation / initial stop: 2.6428 (1.63% away) · first objective 2.7350 · initial take profit 2.8115 — measured 3R objective (no structural level between 2R and 5R) · planned risk/reward 1:2.86
- Position: 3 NEAR = $8.0596 (76.54% of the $10.5296 balance), leverage 1x · planned loss $0.1311 = 1.25% of balance (cut down by the 1x limit; 10% risk would have needed $64.7295)
- Why it was opened:
  - Liquidity: price swept the 15m swing low of 2026-06-02 12:00 at 2.6640 (extreme 2.6490) and the 5m candle closed back above it at 2.6850 — failed breakdown
  - Absorption: the sweep candles carried net selling delta of -646453 (109% of an average candle's volume) yet price could not stay beyond the level — aggressive sellers trapped
  - Delta reversal: previous three candles net delta -965039, entry candle delta 216408
  - Diagonal imbalances in the entry candle: 4 buy vs 0 sell
  - Higher timeframe aligned — uptrend: 1h close above 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings rising, 24h net delta -0.5% of volume
- Held through 4 five-minute reviews without action.
- Exits:
  - 2026-06-02 14:25:00 — **CLOSE EARLY – THESIS INVALIDATED** at 2.6545, qty 3, -$0.0962 before fees — 5m candle closed at 2.6550, back beyond the 15m swing low of 2026-06-02 12:00 (2.6640) with delta -605297 — the rejection that justified the trade failed (price accepted beyond the level)
- Fees $0.0080 · slippage $0.0032 · funding $0.0000 · **net -$0.1042** · balance after $10.4254 · final result: CLOSE EARLY – THESIS INVALIDATED

### Trade 13 — NEAR-010 — NEARUSDT SHORT — WIN $0.0509
- Setup: Liquidity sweep reversal (evidence score 8, needed 7)
- Entry: 2026-06-02 20:15:00 UTC at 2.6365 (decision at the 20:15 candle close)
- Structural invalidation / initial stop: 2.6884 (1.97% away) · first objective 2.5836 · initial take profit 2.4890 — 15m swing low of 2026-06-02 19:30 · planned risk/reward 1:2.84
- Position: 3 NEAR = $7.9094 (75.87% of the $10.4254 balance), leverage 1x · planned loss $0.1558 = 1.49% of balance (cut down by the 1x limit; 10% risk would have needed $52.9179)
- Why it was opened:
  - Liquidity: price swept the 15m swing high of 2026-06-02 18:00 at 2.6560 (extreme 2.6800) and the 5m candle closed back below it at 2.6360 — failed breakout
  - Delta reversal: previous three candles net delta 576715, entry candle delta -359089
  - Stacked sell imbalance (>= 3 consecutive levels at >= 300%) printed in the reversal
  - Diagonal imbalances in the entry candle: 2 buy vs 7 sell
  - Price action: engulfing entry candle
  - Exhaustion: price made a higher high than the swing but cumulative delta did not (divergence)
  - Higher timeframe — range (balanced): 1h close above 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings falling, 24h net delta -1.9% of volume
  - Location: price is at a premium above the previous-day POC 2.4005
- While open:
  - 2026-06-02 20:20:46 — Stop moved to breakeven + costs (2.6325) after the partial exit
- Held through 3 five-minute reviews without action.
- Exits:
  - 2026-06-02 20:20:46 — **PARTIALLY CLOSE** at 2.5836, qty 1, $0.0529 before fees — First objective reached at 2.5836 (1.02R) — half taken off into the first opposing level
  - 2026-06-02 20:33:42 — **BREAKEVEN STOP** at 2.6335, qty 2, $0.0059 before fees — Price traded through the breakeven stop 2.6325 — the protected remainder was stopped out
- Fees $0.0079 · slippage $0.0026 · funding $0.0000 · **net $0.0509** · balance after $10.4763 · final result: BREAKEVEN STOP

### Trade 14 — NEAR-011 — NEARUSDT SHORT — LOSS -$0.1555
- Setup: Liquidity sweep reversal (evidence score 7.5, needed 7)
- Entry: 2026-06-02 21:15:00 UTC at 2.7115 (decision at the 21:15 candle close)
- Structural invalidation / initial stop: 2.7597 (1.78% away) · first objective 2.6663 · initial take profit 2.4890 — 15m swing low of 2026-06-02 19:30 · planned risk/reward 1:4.62
- Position: 3 NEAR = $8.1344 (77.65% of the $10.4763 balance), leverage 1x · planned loss $0.1446 = 1.38% of balance (cut down by the 1x limit; 10% risk would have needed $58.9315)
- Why it was opened:
  - Liquidity: price swept the 1h swing high of 2026-06-02 13:00 at 2.7350 (extreme 2.7510) and the 5m candle closed back below it at 2.7130 (2 resting levels taken) — failed breakout
  - Delta reversal: previous three candles net delta 120432, entry candle delta -181731
  - Price action: engulfing entry candle
  - Exhaustion: price made a higher high than the swing but cumulative delta did not (divergence)
  - Higher timeframe — range (balanced): 1h close above 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings falling, 24h net delta -1.9% of volume
  - Location: the level is a higher-timeframe resistance
  - Location: price is at a premium above the previous-day POC 2.4005
- Held through 4 five-minute reviews without action.
- Exits:
  - 2026-06-02 21:37:08 — **STOP LOSS** at 2.7606, qty 3, -$0.1473 before fees — Price traded through the initial stop 2.7597 — the structural invalidation level was broken
- Fees $0.0082 · slippage $0.0033 · funding $0.0000 · **net -$0.1555** · balance after $10.3208 · final result: STOP LOSS

### Trade 15 — PENGU-005 — PENGUUSDT SHORT — WIN $0.0460
- Setup: Liquidity sweep reversal (evidence score 8.5, needed 6.5)
- Entry: 2026-06-03 05:15:00 UTC at 0.007071 (decision at the 05:15 candle close)
- Structural invalidation / initial stop: 0.007108 (0.52% away) · first objective 0.007002 · initial take profit 0.006965 — measured 3R objective (no structural level between 2R and 5R) · planned risk/reward 1:2.85
- Position: 1458 PENGU = $10.3089 (99.89% of the $10.3208 balance), leverage 1x · planned loss $0.0541 = 0.52% of balance (cut down by the 1x limit; 10% risk would have needed $196.7980)
- Why it was opened:
  - Liquidity: price swept the 1h swing high of 2026-06-02 21:00 at 0.007088 (extreme 0.007097) and the 5m candle closed back below it at 0.007072 (2 resting levels taken) — failed breakout
  - Delta reversal: previous three candles net delta 53775126, entry candle delta -5311612
  - Price action: rejection wick is 83% of the sweep candle
  - Exhaustion: price made a higher high than the swing but cumulative delta did not (divergence)
  - Higher timeframe aligned — downtrend: 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings falling, 24h net delta -2.9% of volume
  - Location: the level is a higher-timeframe resistance
  - Location: price is at a premium above the previous-day POC 0.007002
- While open:
  - 2026-06-03 05:31:41 — Stop moved to breakeven + costs (0.007060) after the partial exit
- Held through 7 five-minute reviews without action.
- Exits:
  - 2026-06-03 05:31:41 — **PARTIALLY CLOSE** at 0.007002, qty 729, $0.0496 before fees — First objective reached at 0.007002 (1.84R) — half taken off into the first opposing level
  - 2026-06-03 05:50:21 — **BREAKEVEN STOP** at 0.007061, qty 729, $0.0067 before fees — Price traded through the breakeven stop 0.007060 — the protected remainder was stopped out
- Fees $0.0103 · slippage $0.0031 · funding $0.0000 · **net $0.0460** · balance after $10.3668 · final result: BREAKEVEN STOP

### Trade 16 — PENGU-006 — PENGUUSDT SHORT — LOSS -$0.0636
- Setup: Liquidity sweep reversal (evidence score 6.5, needed 6.5)
- Entry: 2026-06-03 08:40:00 UTC at 0.007177 (decision at the 08:40 candle close)
- Structural invalidation / initial stop: 0.007226 (0.69% away) · first objective 0.007101 · initial take profit 0.007002 — previous-day POC · planned risk/reward 1:3.53
- Position: 1443 PENGU = $10.3558 (99.89% of the $10.3668 balance), leverage 1x · planned loss $0.0712 = 0.69% of balance (cut down by the 1x limit; 10% risk would have needed $150.7152)
- Why it was opened:
  - Liquidity: price swept the 15m swing high of 2026-06-03 07:15 at 0.007200 (extreme 0.007219) and the 5m candle closed back below it at 0.007179 — failed breakout
  - Delta reversal: previous three candles net delta 2347060, entry candle delta -2111327
  - Price action: rejection wick is 82% of the sweep candle and engulfing entry candle
  - Higher timeframe aligned — downtrend: 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings mixed, 24h net delta -5.1% of volume
  - Location: price is at a premium above the previous-day POC 0.007002
- Held through 1 five-minute reviews without action.
- Exits:
  - 2026-06-03 08:50:00 — **CLOSE EARLY – THESIS INVALIDATED** at 0.007213, qty 1443, -$0.0532 before fees — 5m candle closed at 0.007212, back beyond the 15m swing high of 2026-06-03 07:15 (0.007200) with delta 2805997 — the rejection that justified the trade failed (price accepted beyond the level)
- Fees $0.0104 · slippage $0.0042 · funding $0.0000 · **net -$0.0636** · balance after $10.3032 · final result: CLOSE EARLY – THESIS INVALIDATED

### Trade 17 — NEAR-012 — NEARUSDT LONG — WIN $0.1695
- Setup: Liquidity sweep reversal (evidence score 7, needed 6.5)
- Entry: 2026-06-03 10:05:00 UTC at 2.8366 (decision at the 10:05 candle close)
- Structural invalidation / initial stop: 2.8082 (1.00% away) · first objective 2.8638 · initial take profit 2.9120 — 15m swing high of 2026-06-03 08:30 · planned risk/reward 1:2.66
- Position: 3 NEAR = $8.5097 (82.59% of the $10.3032 balance), leverage 1x · planned loss $0.0850 = 0.82% of balance (cut down by the 1x limit; 10% risk would have needed $103.1504)
- Why it was opened:
  - Liquidity: price swept the 15m swing low of 2026-06-03 08:15 at 2.8160 (extreme 2.8150) and the 5m candle closed back above it at 2.8360 — failed breakdown
  - Delta reversal: previous three candles net delta -34873, entry candle delta 81325
  - Price action: rejection wick is 52% of the sweep candle
  - Exhaustion: price made a lower low than the swing but cumulative delta did not (divergence)
  - Higher timeframe aligned — uptrend: 1h close above 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings rising, 24h net delta -0.4% of volume
- While open:
  - 2026-06-03 10:27:45 — Stop moved to breakeven + costs (2.8408) after the partial exit
- Held through 6 five-minute reviews without action.
- Exits:
  - 2026-06-03 10:27:45 — **PARTIALLY CLOSE** at 2.8638, qty 1, $0.0272 before fees — First objective reached at 2.8638 (0.96R) — half taken off into the first opposing level
  - 2026-06-03 10:39:18 — **FULLY CLOSE – TAKE PROFIT** at 2.9120, qty 2, $0.1509 before fees — Target reached: 15m swing high of 2026-06-03 08:30 at 2.9120
- Fees $0.0086 · slippage $0.0017 · funding $0.0000 · **net $0.1695** · balance after $10.4727 · final result: FULLY CLOSE – TAKE PROFIT

### Trade 18 — NEAR-013 — NEARUSDT LONG — WIN $0.0954
- Setup: Liquidity sweep reversal (evidence score 6.5, needed 6.5)
- Entry: 2026-06-04 00:30:00 UTC at 2.7746 (decision at the 00:30 candle close)
- Structural invalidation / initial stop: 2.7589 (0.56% away) · first objective 2.7891 · initial take profit 2.8192 — measured 3R objective (no structural level between 2R and 5R) · planned risk/reward 1:2.86
- Position: 3 NEAR = $8.3237 (79.48% of the $10.4727 balance), leverage 1x · planned loss $0.0468 = 0.45% of balance (cut down by the 1x limit; 10% risk would have needed $186.0857)
- Why it was opened:
  - Liquidity: price swept the 1h swing low of 2026-06-03 17:00 at 2.7680 (extreme 2.7660) and the 5m candle closed back above it at 2.7740 (4 resting levels taken) — failed breakdown
  - Absorption: the sweep candles carried net selling delta of -635474 (113% of an average candle's volume) yet price could not stay beyond the level — aggressive sellers trapped
  - Higher timeframe aligned — uptrend: 1h close above 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings rising, 24h net delta -0.8% of volume
  - Location: the level is a higher-timeframe support
  - Location: price is at a discount below the previous-day POC 2.8705
- While open:
  - 2026-06-04 00:30:09 — Stop moved to breakeven + costs (2.7787) after the partial exit
- Held through 0 five-minute reviews without action.
- Exits:
  - 2026-06-04 00:30:09 — **PARTIALLY CLOSE** at 2.7891, qty 1, $0.0145 before fees — First objective reached at 2.7891 (0.93R) — half taken off into the first opposing level
  - 2026-06-04 00:31:43 — **FULLY CLOSE – TAKE PROFIT** at 2.8192, qty 2, $0.0893 before fees — Target reached: measured 3R objective (no structural level between 2R and 5R) at 2.8192
- Fees $0.0084 · slippage $0.0017 · funding $0.0000 · **net $0.0954** · balance after $10.5681 · final result: FULLY CLOSE – TAKE PROFIT

### Trade 19 — NEAR-014 — NEARUSDT LONG — LOSS -$0.1707
- Setup: Liquidity sweep reversal (evidence score 6.5, needed 6.5)
- Entry: 2026-06-04 00:40:00 UTC at 2.8116 (decision at the 00:40 candle close)
- Structural invalidation / initial stop: 2.7582 (1.90% away) · first objective 2.8705 · initial take profit 2.9370 — 15m swing high of 2026-06-03 22:00 · planned risk/reward 1:2.35
- Position: 3 NEAR = $8.4347 (79.81% of the $10.5681 balance), leverage 1x · planned loss $0.1600 = 1.51% of balance (cut down by the 1x limit; 10% risk would have needed $55.6968)
- Why it was opened:
  - Liquidity: price swept the 1h swing low of 2026-06-03 20:00 at 2.7710 (extreme 2.7660) and the 5m candle closed back above it at 2.8100 (5 resting levels taken) — failed breakdown
  - Absorption: the sweep candles carried net selling delta of -635474 (108% of an average candle's volume) yet price could not stay beyond the level — aggressive sellers trapped
  - Higher timeframe aligned — uptrend: 1h close above 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings rising, 24h net delta -0.8% of volume
  - Location: the level is a higher-timeframe support
  - Location: price is at a discount below the previous-day POC 2.8705
- Held through 5 five-minute reviews without action.
- Exits:
  - 2026-06-04 01:09:25 — **STOP LOSS** at 2.7574, qty 3, -$0.1623 before fees — Price traded through the initial stop 2.7582 — the structural invalidation level was broken
- Fees $0.0084 · slippage $0.0033 · funding $0.0000 · **net -$0.1707** · balance after $10.3974 · final result: STOP LOSS

### Trade 20 — NEAR-015 — NEARUSDT LONG — WIN $0.0472
- Setup: Liquidity sweep reversal (evidence score 7, needed 7)
- Entry: 2026-06-04 05:25:00 UTC at 2.5495 (decision at the 05:25 candle close)
- Structural invalidation / initial stop: 2.5227 (1.05% away) · first objective 2.5753 · initial take profit 2.6278 — measured 3R objective (no structural level between 2R and 5R) · planned risk/reward 1:2.92
- Position: 4 NEAR = $10.1980 (98.08% of the $10.3974 balance), leverage 1x · planned loss $0.1071 = 1.03% of balance (cut down by the 1x limit; 10% risk would have needed $99.0358)
- Why it was opened:
  - Liquidity: price swept the 1h swing low of 2026-06-02 23:00 at 2.5340 (extreme 2.5310) and the 5m candle closed back above it at 2.5490 (2 resting levels taken) — failed breakdown
  - Absorption: the sweep candles carried net selling delta of -691798 (65% of an average candle's volume) yet price could not stay beyond the level — aggressive sellers trapped
  - Delta reversal: previous three candles net delta -1363576, entry candle delta 153153
  - Diagonal imbalances in the entry candle: 3 buy vs 0 sell
  - Higher timeframe — range (balanced): 1h close below 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings mixed, 24h net delta -2.3% of volume
  - Location: the level is a higher-timeframe support
  - Location: price is at a discount below the previous-day POC 2.8705
- While open:
  - 2026-06-04 05:38:54 — Stop moved to breakeven + costs (2.5533) after the partial exit
- Held through 4 five-minute reviews without action.
- Exits:
  - 2026-06-04 05:38:54 — **PARTIALLY CLOSE** at 2.5753, qty 2, $0.0515 before fees — First objective reached at 2.5753 (0.96R) — half taken off into the first opposing level
  - 2026-06-04 05:49:02 — **BREAKEVEN STOP** at 2.5525, qty 2, $0.0060 before fees — Price traded through the breakeven stop 2.5533 — the protected remainder was stopped out
- Fees $0.0102 · slippage $0.0031 · funding $0.0000 · **net $0.0472** · balance after $10.4446 · final result: BREAKEVEN STOP

### Trade 21 — PENGU-008 — PENGUUSDT SHORT — LOSS -$0.0755
- Setup: Liquidity sweep reversal (evidence score 7, needed 6.5)
- Entry: 2026-06-04 11:30:00 UTC at 0.006686 (decision at the 11:30 candle close)
- Structural invalidation / initial stop: 0.006726 (0.60% away) · first objective 0.006646 · initial take profit 0.006593 — 15m swing low of 2026-06-04 10:45 · planned risk/reward 1:2.30
- Position: 1560 PENGU = $10.4296 (99.86% of the $10.4446 balance), leverage 1x · planned loss $0.0628 = 0.60% of balance (cut down by the 1x limit; 10% risk would have needed $173.3388)
- Why it was opened:
  - Liquidity: price swept the 15m swing high of 2026-06-04 10:00 at 0.006705 (extreme 0.006714) and the 5m candle closed back below it at 0.006686 — failed breakout
  - Delta reversal: previous three candles net delta 2381260, entry candle delta -10137842
  - Price action: rejection wick is 64% of the sweep candle and engulfing entry candle
  - Exhaustion: price made a higher high than the swing but cumulative delta did not (divergence)
  - Higher timeframe aligned — downtrend: 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings falling, 24h net delta -6.0% of volume
- Held through 0 five-minute reviews without action.
- Exits:
  - 2026-06-04 11:31:22 — **STOP LOSS** at 0.006727, qty 1560, -$0.0650 before fees — Price traded through the initial stop 0.006726 — the structural invalidation level was broken
- Fees $0.0105 · slippage $0.0042 · funding $0.0000 · **net -$0.0755** · balance after $10.3691 · final result: STOP LOSS

### Trade 22 — NEAR-016 — NEARUSDT SHORT — LOSS -$0.0936
- Setup: Liquidity sweep reversal (evidence score 6.5, needed 6.5)
- Entry: 2026-06-04 16:25:00 UTC at 2.4265 (decision at the 16:25 candle close)
- Structural invalidation / initial stop: 2.4549 (1.17% away) · first objective 2.3991 · initial take profit 2.3580 — opposing stacked buy imbalance zone · planned risk/reward 1:2.41
- Position: 4 NEAR = $9.7061 (93.61% of the $10.3691 balance), leverage 1x · planned loss $0.1135 = 1.09% of balance (cut down by the 1x limit; 10% risk would have needed $88.6798)
- Why it was opened:
  - Liquidity: price swept the 15m swing high of 2026-06-04 15:00 at 2.4440 (extreme 2.4480) and the 5m candle closed back below it at 2.4270 — failed breakout
  - Delta reversal: previous three candles net delta 6546, entry candle delta -214374
  - Diagonal imbalances in the entry candle: 0 buy vs 2 sell
  - Exhaustion: price made a higher high than the swing but cumulative delta did not (divergence)
  - Higher timeframe aligned — downtrend: 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings mixed, 24h net delta -2.2% of volume
- Held through 1 five-minute reviews without action.
- Exits:
  - 2026-06-04 16:35:00 — **CLOSE EARLY – THESIS INVALIDATED** at 2.4475, qty 4, -$0.0839 before fees — 5m candle closed at 2.4470, back beyond the 15m swing high of 2026-06-04 15:00 (2.4440) with delta 94174 — the rejection that justified the trade failed (price accepted beyond the level)
- Fees $0.0097 · slippage $0.0039 · funding $0.0000 · **net -$0.0936** · balance after $10.2755 · final result: CLOSE EARLY – THESIS INVALIDATED

### Trade 23 — NEAR-017 — NEARUSDT SHORT — WIN $0.0405
- Setup: Liquidity sweep reversal (evidence score 7, needed 6.5)
- Entry: 2026-06-05 00:40:00 UTC at 2.2635 (decision at the 00:40 candle close)
- Structural invalidation / initial stop: 2.2891 (1.13% away) · first objective 2.2409 · initial take profit 2.1960 — opposing stacked buy imbalance zone · planned risk/reward 1:2.64
- Position: 4 NEAR = $9.0542 (88.11% of the $10.2755 balance), leverage 1x · planned loss $0.1023 = 1.00% of balance (cut down by the 1x limit; 10% risk would have needed $90.9366)
- Why it was opened:
  - Liquidity: price swept the 15m swing high of 2026-06-04 22:00 at 2.2720 (extreme 2.2830) and the 5m candle closed back below it at 2.2650 — failed breakout
  - Delta reversal: previous three candles net delta 1038295, entry candle delta -187942
  - Price action: engulfing entry candle
  - Exhaustion: price made a higher high than the swing but cumulative delta did not (divergence)
  - Higher timeframe aligned — downtrend: 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings mixed, 24h net delta -2.7% of volume
- While open:
  - 2026-06-05 00:59:37 — Stop moved to breakeven + costs (2.2602) after the partial exit
- Held through 7 five-minute reviews without action.
- Exits:
  - 2026-06-05 00:59:37 — **PARTIALLY CLOSE** at 2.2409, qty 2, $0.0453 before fees — First objective reached at 2.2409 (0.89R) — half taken off into the first opposing level
  - 2026-06-05 01:16:32 — **BREAKEVEN STOP** at 2.2615, qty 2, $0.0042 before fees — Price traded through the breakeven stop 2.2602 — the protected remainder was stopped out
- Fees $0.0090 · slippage $0.0027 · funding $0.0000 · **net $0.0405** · balance after $10.3160 · final result: BREAKEVEN STOP

### Trade 24 — NEAR-018 — NEARUSDT SHORT — LOSS -$0.0991
- Setup: Liquidity sweep reversal (evidence score 6.5, needed 6.5)
- Entry: 2026-06-05 20:20:00 UTC at 2.0016 (decision at the 20:20 candle close)
- Structural invalidation / initial stop: 2.0186 (0.85% away) · first objective 1.9834 · initial take profit 1.9481 — measured 3R objective (no structural level between 2R and 5R) · planned risk/reward 1:3.14
- Position: 5 NEAR = $10.0080 (97.01% of the $10.3160 balance), leverage 1x · planned loss $0.0851 = 0.83% of balance (cut down by the 1x limit; 10% risk would have needed $121.2596)
- Why it was opened:
  - Liquidity: price swept the 1h swing high of 2026-06-05 17:00 at 2.0030 (extreme 2.0110) and the 5m candle closed back below it at 2.0010 (2 resting levels taken) — failed breakout
  - Delta reversal: previous three candles net delta 431408, entry candle delta -38221
  - Diagonal imbalances in the entry candle: 1 buy vs 3 sell
  - Higher timeframe aligned — downtrend: 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings falling, 24h net delta -4.6% of volume
  - Location: the level is a higher-timeframe resistance
- Held through 2 five-minute reviews without action.
- Exits:
  - 2026-06-05 20:31:25 — **STOP LOSS** at 2.0194, qty 5, -$0.0890 before fees — Price traded through the initial stop 2.0186 — the structural invalidation level was broken
- Fees $0.0101 · slippage $0.0040 · funding $0.0000 · **net -$0.0991** · balance after $10.2169 · final result: STOP LOSS

### Trade 25 — PENGU-009 — PENGUUSDT SHORT — LOSS -$0.1406
- Setup: Liquidity sweep reversal (evidence score 7, needed 6.5)
- Entry: 2026-06-06 07:30:00 UTC at 0.006185 (decision at the 07:30 candle close)
- Structural invalidation / initial stop: 0.006262 (1.24% away) · first objective 0.006108 · initial take profit 0.005822 — 15m swing low of 2026-06-06 05:00 · planned risk/reward 1:4.72
- Position: 1650 PENGU = $10.2049 (99.88% of the $10.2169 balance), leverage 1x · planned loss $0.1269 = 1.24% of balance (cut down by the 1x limit; 10% risk would have needed $82.1912)
- Why it was opened:
  - Liquidity: price swept the 15m swing high of 2026-06-06 06:30 at 0.006229 (extreme 0.006250) and the 5m candle closed back below it at 0.006185 — failed breakout
  - Absorption: the sweep candles carried net buying delta of 18219452 (60% of an average candle's volume) yet price could not stay beyond the level — aggressive buyers trapped
  - Delta reversal: previous three candles net delta 14502138, entry candle delta -3647038
  - Price action: rejection wick is 72% of the sweep candle
  - Higher timeframe aligned — downtrend: 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings mixed, 24h net delta -3.5% of volume
- Held through 6 five-minute reviews without action.
- Exits:
  - 2026-06-06 08:01:06 — **STOP LOSS** at 0.006263, qty 1650, -$0.1295 before fees — Price traded through the initial stop 0.006262 — the structural invalidation level was broken
- Fees $0.0103 · slippage $0.0041 · funding $0.0008 · **net -$0.1406** · balance after $10.0763 · final result: STOP LOSS

### Trade 26 — PENGU-010 — PENGUUSDT SHORT — LOSS -$0.1554
- Setup: Trend pullback continuation (evidence score 8, needed 7)
- Entry: 2026-06-06 11:15:00 UTC at 0.006199 (decision at the 11:15 candle close)
- Structural invalidation / initial stop: 0.006286 (1.41% away) · first objective 0.006092 · initial take profit 0.005822 — 15m swing low of 2026-06-06 05:00 · planned risk/reward 1:4.31
- Position: 1623 PENGU = $10.0606 (99.84% of the $10.0763 balance), leverage 1x · planned loss $0.1419 = 1.41% of balance (cut down by the 1x limit; 10% risk would have needed $71.4649)
- Why it was opened:
  - Higher timeframe aligned — downtrend: 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings falling, 24h net delta -6.1% of volume
  - Location: pullback into the previous-day VAL (acceptance below value) at 0.006220 (extreme 0.006274), close back below at 0.006200; confluence of 2 supports
  - Delta reversal: pullback candles net delta 69199441, entry candle delta -5392007
  - Absorption: candles testing the level carried net delta 63807434 against the trend but the level held
  - Price action: momentum-shift candle closed beyond the prior candle's low
- Held through 6 five-minute reviews without action.
- Exits:
  - 2026-06-06 11:47:51 — **STOP LOSS** at 0.006288, qty 1623, -$0.1453 before fees — Price traded through the initial stop 0.006286 — the structural invalidation level was broken
- Fees $0.0101 · slippage $0.0041 · funding $0.0000 · **net -$0.1554** · balance after $9.9209 · final result: STOP LOSS

### Trade 27 — PENGU-011 — PENGUUSDT SHORT — LOSS -$0.0691
- Setup: Liquidity sweep reversal (evidence score 7, needed 7)
- Entry: 2026-06-07 00:10:03 UTC at 0.006285 (decision at the 00:10 candle close)
- Structural invalidation / initial stop: 0.006321 (0.57% away) · first objective 0.006232 · initial take profit 0.006205 — 15m swing low of 2026-06-06 22:15 · planned risk/reward 1:2.23
- Position: 1576 PENGU = $9.9048 (99.84% of the $9.9209 balance), leverage 1x · planned loss $0.0565 = 0.57% of balance (cut down by the 1x limit; 10% risk would have needed $173.9930)
- Why it was opened:
  - Liquidity: price swept the 15m swing high of 2026-06-06 16:00 at 0.006308 (extreme 0.006315) and the 5m candle closed back below it at 0.006287 (2 resting levels taken) — failed breakout
  - Absorption: the sweep candles carried net buying delta of 12897496 (185% of an average candle's volume) yet price could not stay beyond the level — aggressive buyers trapped
  - Delta reversal: previous three candles net delta 14030057, entry candle delta -655877
  - Price action: rejection wick is 53% of the sweep candle
  - Higher timeframe — range (distributing): 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings rising, 24h net delta -8.3% of volume
  - Location: price is at a premium above the previous-day POC 0.006232
- Held through 4 five-minute reviews without action.
- Exits:
  - 2026-06-07 00:31:19 — **STOP LOSS** at 0.006322, qty 1576, -$0.0591 before fees — Price traded through the initial stop 0.006321 — the structural invalidation level was broken
- Fees $0.0099 · slippage $0.0040 · funding $0.0000 · **net -$0.0691** · balance after $9.8519 · final result: STOP LOSS

### Trade 28 — NEAR-019 — NEARUSDT SHORT — LOSS -$0.0781
- Setup: Liquidity sweep reversal (evidence score 8, needed 6.5)
- Entry: 2026-06-07 00:45:00 UTC at 1.8686 (decision at the 00:45 candle close)
- Structural invalidation / initial stop: 1.8859 (0.92% away) · first objective 1.8480 · initial take profit 1.8250 — 15m swing low of 2026-06-06 15:15 · planned risk/reward 1:2.53
- Position: 5 NEAR = $9.3431 (94.84% of the $9.8519 balance), leverage 1x · planned loss $0.0862 = 0.87% of balance (cut down by the 1x limit; 10% risk would have needed $106.8094)
- Why it was opened:
  - Liquidity: price swept the 15m swing high of 2026-06-06 23:00 at 1.8730 (extreme 1.8830) and the 5m candle closed back below it at 1.8700 — failed breakout
  - Absorption: the sweep candles carried net buying delta of 66426 (27% of an average candle's volume) yet price could not stay beyond the level — aggressive buyers trapped
  - Delta reversal: previous three candles net delta 125324, entry candle delta -70654
  - Price action: engulfing entry candle
  - Exhaustion: price made a higher high than the swing but cumulative delta did not (divergence)
  - Higher timeframe aligned — downtrend: 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings mixed, 24h net delta -1.1% of volume
- Held through 1 five-minute reviews without action.
- Exits:
  - 2026-06-07 00:55:01 — **CLOSE EARLY – THESIS INVALIDATED** at 1.8824, qty 5, -$0.0688 before fees — 5m candle closed at 1.8820, back beyond the 15m swing high of 2026-06-06 23:00 (1.8730) with delta 148919 — the rejection that justified the trade failed (price accepted beyond the level)
- Fees $0.0094 · slippage $0.0038 · funding $0.0000 · **net -$0.0781** · balance after $9.7737 · final result: CLOSE EARLY – THESIS INVALIDATED

### Trade 29 — PENGU-012 — PENGUUSDT SHORT — LOSS -$0.0677
- Setup: Liquidity sweep reversal (evidence score 7, needed 7)
- Entry: 2026-06-07 01:35:00 UTC at 0.006507 (decision at the 01:35 candle close)
- Structural invalidation / initial stop: 0.006544 (0.57% away) · first objective 0.006472 · initial take profit 0.006401 — measured 3R objective (no structural level between 2R and 5R) · planned risk/reward 1:2.86
- Position: 1500 PENGU = $9.7600 (99.86% of the $9.7737 balance), leverage 1x · planned loss $0.0555 = 0.57% of balance (cut down by the 1x limit; 10% risk would have needed $171.9683)
- Why it was opened:
  - Liquidity: price swept the 1h swing high of 2026-06-05 21:00 at 0.006518 (extreme 0.006535) and the 5m candle closed back below it at 0.006508 (2 resting levels taken) — failed breakout
  - Absorption: the sweep candles carried net buying delta of 10330458 (82% of an average candle's volume) yet price could not stay beyond the level — aggressive buyers trapped
  - Exhaustion: price made a higher high than the swing but cumulative delta did not (divergence)
  - Higher timeframe — range (distributing): 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings rising, 24h net delta -8.2% of volume
  - Location: the level is a higher-timeframe resistance
  - Location: price is at a premium above the previous-day POC 0.006232
- Held through 2 five-minute reviews without action.
- Exits:
  - 2026-06-07 01:48:46 — **STOP LOSS** at 0.006545, qty 1500, -$0.0579 before fees — Price traded through the initial stop 0.006544 — the structural invalidation level was broken
- Fees $0.0098 · slippage $0.0039 · funding $0.0000 · **net -$0.0677** · balance after $9.7060 · final result: STOP LOSS

### Trade 30 — NEAR-020 — NEARUSDT SHORT — LOSS -$0.0269
- Setup: Liquidity sweep reversal (evidence score 7.5, needed 6.5)
- Entry: 2026-06-07 01:55:00 UTC at 1.9396 (decision at the 01:55 candle close)
- Structural invalidation / initial stop: 1.9571 (0.90% away) · first objective 1.9209 · initial take profit 1.8915 — previous-day POC · planned risk/reward 1:2.75
- Position: 4 NEAR = $7.7584 (79.93% of the $9.7060 balance), leverage 1x · planned loss $0.0700 = 0.72% of balance (cut down by the 1x limit; 10% risk would have needed $107.5556)
- Why it was opened:
  - Liquidity: price swept the previous-day value-area high (VAH) at 1.9400 (extreme 1.9530) and the 5m candle closed back below it at 1.9390 (2 resting levels taken) — failed breakout
  - Absorption: the sweep candles carried net buying delta of 313921 (73% of an average candle's volume) yet price could not stay beyond the level — aggressive buyers trapped
  - Delta reversal: previous three candles net delta 490102, entry candle delta -272445
  - Higher timeframe aligned — downtrend: 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings falling, 24h net delta -0.5% of volume
  - Location: the level is a higher-timeframe resistance
  - Location: price is at a premium above the previous-day POC 1.8915
- Held through 2 five-minute reviews without action.
- Exits:
  - 2026-06-07 02:10:00 — **CLOSE EARLY – THESIS INVALIDATED** at 1.9444, qty 4, -$0.0191 before fees — 5m candle closed at 1.9450, back beyond the previous-day value-area high (VAH) (1.9400) with delta 13164 — the rejection that justified the trade failed (price accepted beyond the level)
- Fees $0.0078 · slippage $0.0031 · funding $0.0000 · **net -$0.0269** · balance after $9.6792 · final result: CLOSE EARLY – THESIS INVALIDATED

### Trade 31 — PENGU-013 — PENGUUSDT SHORT — LOSS -$0.0825
- Setup: Liquidity sweep reversal (evidence score 7, needed 7)
- Entry: 2026-06-07 05:05:00 UTC at 0.006730 (decision at the 05:05 candle close)
- Structural invalidation / initial stop: 0.006779 (0.73% away) · first objective 0.006685 · initial take profit 0.006590 — opposing stacked buy imbalance zone · planned risk/reward 1:2.85
- Position: 1436 PENGU = $9.6638 (99.84% of the $9.6792 balance), leverage 1x · planned loss $0.0704 = 0.73% of balance (cut down by the 1x limit; 10% risk would have needed $132.8484)
- Why it was opened:
  - Liquidity: price swept the 15m swing high of 2026-06-05 05:00 at 0.006757 (extreme 0.006769) and the 5m candle closed back below it at 0.006732 — failed breakout
  - Absorption: the sweep candles carried net buying delta of 14783492 (32% of an average candle's volume) yet price could not stay beyond the level — aggressive buyers trapped
  - Price action: engulfing entry candle
  - Exhaustion: price made a higher high than the swing but cumulative delta did not (divergence)
  - Higher timeframe — range (distributing): 1h close above 1h EMA50, 1h EMA20 below EMA50, 4h close above 4h EMA20, 1h swings rising, 24h net delta -6.3% of volume
  - Location: price is at a premium above the previous-day POC 0.006232
- Held through 0 five-minute reviews without action.
- Exits:
  - 2026-06-07 05:09:32 — **STOP LOSS** at 0.006780, qty 1436, -$0.0728 before fees — Price traded through the initial stop 0.006779 — the structural invalidation level was broken
- Fees $0.0097 · slippage $0.0039 · funding $0.0000 · **net -$0.0825** · balance after $9.5967 · final result: STOP LOSS

### Trade 32 — NEAR-021 — NEARUSDT SHORT — WIN $0.1958
- Setup: Liquidity sweep reversal (evidence score 7.5, needed 6.5)
- Entry: 2026-06-07 09:30:00 UTC at 1.9396 (decision at the 09:30 candle close)
- Structural invalidation / initial stop: 1.9686 (1.50% away) · first objective 1.8970 · initial take profit 1.8805 — 5-day composite POC · planned risk/reward 1:2.04
- Position: 4 NEAR = $7.7584 (80.85% of the $9.5967 balance), leverage 1x · planned loss $0.1160 = 1.21% of balance (cut down by the 1x limit; 10% risk would have needed $64.1737)
- Why it was opened:
  - Liquidity: price swept the 1h swing high of 2026-06-07 02:00 at 1.9550 (extreme 1.9650) and the 5m candle closed back below it at 1.9400 (4 resting levels taken) — failed breakout
  - Absorption: the sweep candles carried net buying delta of 1084524 (223% of an average candle's volume) yet price could not stay beyond the level — aggressive buyers trapped
  - Delta reversal: previous three candles net delta 896995, entry candle delta -16985
  - Higher timeframe aligned — downtrend: 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings mixed, 24h net delta 0.3% of volume
  - Location: the level is a higher-timeframe resistance
  - Location: price is at a premium above the previous-day POC 1.8915
- While open:
  - 2026-06-07 10:01:47 — Stop moved to breakeven + costs (1.9367) after the partial exit
- Held through 15 five-minute reviews without action.
- Exits:
  - 2026-06-07 10:01:47 — **PARTIALLY CLOSE** at 1.8970, qty 2, $0.0852 before fees — First objective reached at 1.8970 (1.47R) — half taken off into the first opposing level
  - 2026-06-07 10:46:53 — **FULLY CLOSE – TAKE PROFIT** at 1.8805, qty 2, $0.1182 before fees — Target reached: 5-day composite POC at 1.8805
- Fees $0.0077 · slippage $0.0016 · funding $0.0000 · **net $0.1958** · balance after $9.7925 · final result: FULLY CLOSE – TAKE PROFIT

### Trade 33 — NEAR-022 — NEARUSDT SHORT — LOSS -$0.0586
- Setup: Liquidity sweep reversal (evidence score 6.5, needed 6.5)
- Entry: 2026-06-07 14:20:01 UTC at 1.9356 (decision at the 14:20 candle close)
- Structural invalidation / initial stop: 1.9446 (0.47% away) · first objective 1.9274 · initial take profit 1.9101 — measured 3R objective (no structural level between 2R and 5R) · planned risk/reward 1:2.83
- Position: 5 NEAR = $9.6781 (98.83% of the $9.7925 balance), leverage 1x · planned loss $0.0451 = 0.46% of balance (cut down by the 1x limit; 10% risk would have needed $210.0591)
- Why it was opened:
  - Liquidity: price swept the 15m swing high of 2026-06-07 11:30 at 1.9380 (extreme 1.9410) and the 5m candle closed back below it at 1.9360 — failed breakout
  - Absorption: the sweep candles carried net buying delta of 115850 (26% of an average candle's volume) yet price could not stay beyond the level — aggressive buyers trapped
  - Exhaustion: price made a higher high than the swing but cumulative delta did not (divergence)
  - Higher timeframe aligned — downtrend: 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings mixed, 24h net delta 0.5% of volume
  - Location: price is at a premium above the previous-day POC 1.8915
- Held through 0 five-minute reviews without action.
- Exits:
  - 2026-06-07 14:20:42 — **STOP LOSS** at 1.9454, qty 5, -$0.0489 before fees — Price traded through the initial stop 1.9446 — the structural invalidation level was broken
- Fees $0.0097 · slippage $0.0039 · funding $0.0000 · **net -$0.0586** · balance after $9.7339 · final result: STOP LOSS

### Trade 34 — NEAR-023 — NEARUSDT SHORT — WIN $0.0494
- Setup: Liquidity sweep reversal (evidence score 7, needed 7)
- Entry: 2026-06-07 15:35:00 UTC at 2.0366 (decision at the 15:35 candle close)
- Structural invalidation / initial stop: 2.0661 (1.45% away) · first objective 2.0099 · initial take profit 1.9538 — measured 3R objective (no structural level between 2R and 5R) · planned risk/reward 1:2.81
- Position: 4 NEAR = $8.1464 (83.69% of the $9.7339 balance), leverage 1x · planned loss $0.1180 = 1.21% of balance (cut down by the 1x limit; 10% risk would have needed $67.2244)
- Why it was opened:
  - Liquidity: price swept the 1h swing high of 2026-06-05 21:00 at 2.0450 (extreme 2.0610) and the 5m candle closed back below it at 2.0380 (2 resting levels taken) — failed breakout
  - Delta reversal: previous three candles net delta 228391, entry candle delta -936538
  - Diagonal imbalances in the entry candle: 0 buy vs 4 sell
  - Exhaustion: price made a higher high than the swing but cumulative delta did not (divergence)
  - Higher timeframe — range (balanced): 1h close above 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings rising, 24h net delta 0.7% of volume
  - Location: the level is a higher-timeframe resistance
  - Location: price is at a premium above the previous-day POC 1.8915
- While open:
  - 2026-06-07 15:51:50 — Stop moved to breakeven + costs (2.0335) after the partial exit
- Held through 6 five-minute reviews without action.
- Exits:
  - 2026-06-07 15:51:50 — **PARTIALLY CLOSE** at 2.0099, qty 2, $0.0533 before fees — First objective reached at 2.0099 (0.90R) — half taken off into the first opposing level
  - 2026-06-07 16:09:09 — **BREAKEVEN STOP** at 2.0344, qty 2, $0.0044 before fees — Price traded through the breakeven stop 2.0335 — the protected remainder was stopped out
- Fees $0.0081 · slippage $0.0024 · funding $0.0003 · **net $0.0494** · balance after $9.7832 · final result: BREAKEVEN STOP

### Trade 35 — PENGU-014 — PENGUUSDT LONG — LOSS -$0.0528
- Setup: Liquidity sweep reversal (evidence score 7, needed 6.5)
- Entry: 2026-06-07 18:55:03 UTC at 0.006735 (decision at the 18:55 candle close)
- Structural invalidation / initial stop: 0.006708 (0.41% away) · first objective 0.006758 · initial take profit 0.006809 — 15m swing high of 2026-06-07 17:15 · planned risk/reward 1:2.65
- Position: 1451 PENGU = $9.7730 (99.90% of the $9.7832 balance), leverage 1x · planned loss $0.0403 = 0.41% of balance (cut down by the 1x limit; 10% risk would have needed $237.3188)
- Why it was opened:
  - Liquidity: price swept the 15m swing low of 2026-06-07 17:45 at 0.006723 (extreme 0.006714) and the 5m candle closed back above it at 0.006733 — failed breakdown
  - Delta reversal: previous three candles net delta -2185755, entry candle delta 1365199
  - Price action: rejection wick is 53% of the sweep candle
  - Exhaustion: price made a lower low than the swing but cumulative delta did not (divergence)
  - Higher timeframe aligned — uptrend: 1h close above 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings mixed, 24h net delta -2.1% of volume
- Held through 0 five-minute reviews without action.
- Exits:
  - 2026-06-07 18:59:07 — **STOP LOSS** at 0.006706, qty 1451, -$0.0431 before fees — Price traded through the initial stop 0.006708 — the structural invalidation level was broken
- Fees $0.0098 · slippage $0.0039 · funding $0.0000 · **net -$0.0528** · balance after $9.7304 · final result: STOP LOSS

### Trade 36 — PENGU-015 — PENGUUSDT LONG — WIN $0.2032
- Setup: Liquidity sweep reversal (evidence score 7, needed 6.5)
- Entry: 2026-06-07 19:30:00 UTC at 0.006585 (decision at the 19:30 candle close)
- Structural invalidation / initial stop: 0.006520 (0.99% away) · first objective 0.006650 · initial take profit 0.006809 — 15m swing high of 2026-06-07 17:15 · planned risk/reward 1:3.42
- Position: 1476 PENGU = $9.7199 (99.89% of the $9.7304 balance), leverage 1x · planned loss $0.0965 = 0.99% of balance (cut down by the 1x limit; 10% risk would have needed $98.0370)
- Why it was opened:
  - Liquidity: price swept the 1h swing low of 2026-06-07 12:00 at 0.006565 (extreme 0.006529) and the 5m candle closed back above it at 0.006585 (4 resting levels taken) — failed breakdown
  - Absorption: the sweep candles carried net selling delta of -21401856 (165% of an average candle's volume) yet price could not stay beyond the level — aggressive sellers trapped
  - Delta reversal: previous three candles net delta -25489344, entry candle delta 1289373
  - Higher timeframe aligned — uptrend: 1h close above 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings mixed, 24h net delta -2.2% of volume
  - Location: the level is a higher-timeframe support
- While open:
  - 2026-06-07 20:10:12 — Stop moved to breakeven + costs (0.006595) after the partial exit
- Held through 32 five-minute reviews without action.
- Exits:
  - 2026-06-07 20:10:12 — **PARTIALLY CLOSE** at 0.006650, qty 738, $0.0478 before fees — First objective reached at 0.006650 (0.99R) — half taken off into the first opposing level
  - 2026-06-07 22:13:10 — **FULLY CLOSE – TAKE PROFIT** at 0.006809, qty 738, $0.1651 before fees — Target reached: 15m swing high of 2026-06-07 17:15 at 0.006809
- Fees $0.0098 · slippage $0.0019 · funding -$0.0002 · **net $0.2032** · balance after $9.9336 · final result: FULLY CLOSE – TAKE PROFIT

### Trade 37 — NEAR-024 — NEARUSDT SHORT — WIN $0.0751
- Setup: Liquidity sweep reversal (evidence score 7.5, needed 7)
- Entry: 2026-06-07 22:20:00 UTC at 2.0656 (decision at the 22:20 candle close)
- Structural invalidation / initial stop: 2.1060 (1.96% away) · first objective 2.0260 · initial take profit 1.9540 — 15m swing low of 2026-06-07 20:00 · planned risk/reward 1:2.76
- Position: 4 NEAR = $8.2623 (83.18% of the $9.9336 balance), leverage 1x · planned loss $0.1617 = 1.63% of balance (cut down by the 1x limit; 10% risk would have needed $50.7425)
- Why it was opened:
  - Liquidity: price swept the 1h swing high of 2026-06-07 16:00 at 2.0980 (extreme 2.1010) and the 5m candle closed back below it at 2.0660 (2 resting levels taken) — failed breakout
  - Delta reversal: previous three candles net delta 707631, entry candle delta -268689
  - Price action: rejection wick is 76% of the sweep candle
  - Exhaustion: price made a higher high than the swing but cumulative delta did not (divergence)
  - Higher timeframe — range (balanced): 1h close above 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings rising, 24h net delta -1.2% of volume
  - Location: the level is a higher-timeframe resistance
  - Location: price is at a premium above the previous-day POC 1.8915
- While open:
  - 2026-06-07 22:55:10 — Stop moved to breakeven + costs (2.0625) after the partial exit
- Held through 25 five-minute reviews without action.
- Exits:
  - 2026-06-07 22:55:10 — **PARTIALLY CLOSE** at 2.0260, qty 2, $0.0792 before fees — First objective reached at 2.0260 (0.98R) — half taken off into the first opposing level
  - 2026-06-08 00:27:59 — **BREAKEVEN STOP** at 2.0634, qty 2, $0.0043 before fees — Price traded through the breakeven stop 2.0625 — the protected remainder was stopped out
- Fees $0.0082 · slippage $0.0025 · funding $0.0003 · **net $0.0751** · balance after $10.0087 · final result: BREAKEVEN STOP

### Trade 38 — NEAR-025 — NEARUSDT LONG — WIN $0.0309
- Setup: Liquidity sweep reversal (evidence score 7, needed 6.5)
- Entry: 2026-06-08 11:10:00 UTC at 2.1154 (decision at the 11:10 candle close)
- Structural invalidation / initial stop: 2.0991 (0.77% away) · first objective 2.1329 · initial take profit 2.1830 — 15m swing high of 2026-06-08 10:00 · planned risk/reward 1:4.13
- Position: 4 NEAR = $8.4617 (84.54% of the $10.0087 balance), leverage 1x · planned loss $0.0655 = 0.65% of balance (cut down by the 1x limit; 10% risk would have needed $129.3886)
- Why it was opened:
  - Liquidity: price swept the 15m swing low of 2026-06-08 08:15 at 2.1120 (extreme 2.1030) and the 5m candle closed back above it at 2.1160 — failed breakdown
  - Absorption: the sweep candles carried net selling delta of -339522 (57% of an average candle's volume) yet price could not stay beyond the level — aggressive sellers trapped
  - Delta reversal: previous three candles net delta -474258, entry candle delta 100483
  - Price action: engulfing entry candle
  - Higher timeframe aligned — uptrend: 1h close above 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings rising, 24h net delta -2.1% of volume
- While open:
  - 2026-06-08 11:12:19 — Stop moved to breakeven + costs (2.1186) after the partial exit
- Held through 7 five-minute reviews without action.
- Exits:
  - 2026-06-08 11:12:19 — **PARTIALLY CLOSE** at 2.1329, qty 2, $0.0350 before fees — First objective reached at 2.1329 (1.07R) — half taken off into the first opposing level
  - 2026-06-08 11:48:23 — **BREAKEVEN STOP** at 2.1176, qty 2, $0.0043 before fees — Price traded through the breakeven stop 2.1186 — the protected remainder was stopped out
- Fees $0.0085 · slippage $0.0025 · funding $0.0000 · **net $0.0309** · balance after $10.0396 · final result: BREAKEVEN STOP

### Trade 39 — PENGU-016 — PENGUUSDT LONG — WIN $0.0645
- Setup: Liquidity sweep reversal (evidence score 8, needed 6.5)
- Entry: 2026-06-08 20:25:10 UTC at 0.006874 (decision at the 20:25 candle close)
- Structural invalidation / initial stop: 0.006839 (0.52% away) · first objective 0.006907 · initial take profit 0.006944 — 15m swing high of 2026-06-08 19:15 · planned risk/reward 1:1.96
- Position: 1458 PENGU = $10.0228 (99.83% of the $10.0396 balance), leverage 1x · planned loss $0.0517 = 0.51% of balance (cut down by the 1x limit; 10% risk would have needed $194.7609)
- Why it was opened:
  - Liquidity: price swept the 1h swing low of 2026-06-08 17:00 at 0.006867 (extreme 0.006845) and the 5m candle closed back above it at 0.006873 (2 resting levels taken) — failed breakdown
  - Absorption: the sweep candles carried net selling delta of -9002919 (100% of an average candle's volume) yet price could not stay beyond the level — aggressive sellers trapped
  - Delta reversal: previous three candles net delta -12845418, entry candle delta 4469223
  - Price action: engulfing entry candle
  - Higher timeframe aligned — uptrend: 1h close above 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings rising, 24h net delta 1.9% of volume
  - Location: the level is a higher-timeframe support
- While open:
  - 2026-06-08 20:40:16 — Stop moved to breakeven + costs (0.006885) after the partial exit
- Held through 7 five-minute reviews without action.
- Exits:
  - 2026-06-08 20:40:16 — **PARTIALLY CLOSE** at 0.006907, qty 729, $0.0238 before fees — First objective reached at 0.006907 (0.92R) — half taken off into the first opposing level
  - 2026-06-08 21:04:45 — **FULLY CLOSE – TAKE PROFIT** at 0.006944, qty 729, $0.0508 before fees — Target reached: 15m swing high of 2026-06-08 19:15 at 0.006944
- Fees $0.0101 · slippage $0.0020 · funding $0.0000 · **net $0.0645** · balance after $10.1041 · final result: FULLY CLOSE – TAKE PROFIT

### Trade 40 — NEAR-026 — NEARUSDT LONG — LOSS -$0.0797
- Setup: Liquidity sweep reversal (evidence score 7.5, needed 6.5)
- Entry: 2026-06-09 00:30:00 UTC at 2.1004 (decision at the 00:30 candle close)
- Structural invalidation / initial stop: 2.0832 (0.82% away) · first objective 2.1188 · initial take profit 2.1430 — 15m swing high of 2026-06-08 23:00 · planned risk/reward 1:2.47
- Position: 4 NEAR = $8.4017 (83.15% of the $10.1041 balance), leverage 1x · planned loss $0.0689 = 0.68% of balance (cut down by the 1x limit; 10% risk would have needed $123.1810)
- Why it was opened:
  - Liquidity: price swept the 1h swing low of 2026-06-08 12:00 at 2.0930 (extreme 2.0870) and the 5m candle closed back above it at 2.1010 (3 resting levels taken) — failed breakdown
  - Absorption: the sweep candles carried net selling delta of -740507 (257% of an average candle's volume) yet price could not stay beyond the level — aggressive sellers trapped
  - Delta reversal: previous three candles net delta -799592, entry candle delta 3932
  - Higher timeframe aligned — uptrend: 1h close above 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings rising, 24h net delta -2.9% of volume
  - Location: the level is a higher-timeframe support
  - Location: price is at a discount below the previous-day POC 2.1505
- Held through 0 five-minute reviews without action.
- Exits:
  - 2026-06-09 00:32:37 — **STOP LOSS** at 2.0826, qty 4, -$0.0713 before fees — Price traded through the initial stop 2.0832 — the structural invalidation level was broken
- Fees $0.0084 · slippage $0.0033 · funding $0.0000 · **net -$0.0797** · balance after $10.0244 · final result: STOP LOSS

### Trade 41 — NEAR-027 — NEARUSDT LONG — LOSS -$0.0636
- Setup: Liquidity sweep reversal (evidence score 7.5, needed 7)
- Entry: 2026-06-09 02:25:00 UTC at 2.0714 (decision at the 02:25 candle close)
- Structural invalidation / initial stop: 2.0532 (0.88% away) · first objective 2.0888 · initial take profit 2.1430 — 15m swing high of 2026-06-08 23:00 · planned risk/reward 1:3.93
- Position: 4 NEAR = $8.2857 (82.66% of the $10.0244 balance), leverage 1x · planned loss $0.0729 = 0.73% of balance (cut down by the 1x limit; 10% risk would have needed $113.9874)
- Why it was opened:
  - Liquidity: price swept the 15m swing low of 2026-06-09 01:15 at 2.0580 (extreme 2.0570) and the 5m candle closed back above it at 2.0710 — failed breakdown
  - Absorption: the sweep candles carried net selling delta of -204018 (34% of an average candle's volume) yet price could not stay beyond the level — aggressive sellers trapped
  - Delta reversal: previous three candles net delta -356386, entry candle delta 90178
  - Price action: engulfing entry candle
  - Exhaustion: price made a lower low than the swing but cumulative delta did not (divergence)
  - Higher timeframe — range (distributing): 1h close below 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings rising, 24h net delta -3.1% of volume
  - Location: price is at a discount below the previous-day POC 2.1505
- Held through 1 five-minute reviews without action.
- Exits:
  - 2026-06-09 02:35:02 — **CLOSE EARLY – THESIS INVALIDATED** at 2.0576, qty 4, -$0.0553 before fees — 5m candle closed at 2.0570, back beyond the 15m swing low of 2026-06-09 01:15 (2.0580) with delta -99792 — the rejection that justified the trade failed (price accepted beyond the level)
- Fees $0.0083 · slippage $0.0033 · funding $0.0000 · **net -$0.0636** · balance after $9.9608 · final result: CLOSE EARLY – THESIS INVALIDATED

### Trade 42 — NEAR-028 — NEARUSDT LONG — LOSS -$0.0801
- Setup: Liquidity sweep reversal (evidence score 7, needed 6.5)
- Entry: 2026-06-09 09:35:00 UTC at 2.1614 (decision at the 09:35 candle close)
- Structural invalidation / initial stop: 2.1268 (1.60% away) · first objective 2.2000 · initial take profit 2.2640 — 15m swing high of 2026-06-08 16:15 · planned risk/reward 1:2.96
- Position: 4 NEAR = $8.6457 (86.80% of the $9.9608 balance), leverage 1x · planned loss $0.1387 = 1.39% of balance (cut down by the 1x limit; 10% risk would have needed $62.0997)
- Why it was opened:
  - Liquidity: price swept the 15m swing low of 2026-06-09 08:00 at 2.1420 (extreme 2.1310) and the 5m candle closed back above it at 2.1610 — failed breakdown
  - Absorption: the sweep candles carried net selling delta of -208291 (44% of an average candle's volume) yet price could not stay beyond the level — aggressive sellers trapped
  - Price action: rejection wick is 64% of the sweep candle
  - Exhaustion: price made a lower low than the swing but cumulative delta did not (divergence)
  - Higher timeframe aligned — uptrend: 1h close above 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings mixed, 24h net delta -2.3% of volume
- Held through 0 five-minute reviews without action.
- Exits:
  - 2026-06-09 09:40:00 — **CLOSE EARLY – OPPOSING ORDER FLOW** at 2.1436, qty 4, -$0.0714 before fees — Aggressive sellers took control before the trade progressed (-0.53R): 3 more sell than buy diagonal imbalances with three-candle delta -541952 (103% of an average candle's volume) and a bearish close at 2.1430
- Fees $0.0086 · slippage $0.0034 · funding $0.0000 · **net -$0.0801** · balance after $9.8808 · final result: CLOSE EARLY – OPPOSING ORDER FLOW

### Trade 43 — NEAR-029 — NEARUSDT LONG — LOSS -$0.1360
- Setup: Trend pullback continuation (evidence score 7.5, needed 7)
- Entry: 2026-06-09 12:05:00 UTC at 2.1674 (decision at the 12:05 candle close)
- Structural invalidation / initial stop: 2.1360 (1.45% away) · first objective 2.2000 · initial take profit 2.2640 — 15m swing high of 2026-06-08 16:15 · planned risk/reward 1:3.07
- Position: 4 NEAR = $8.6697 (87.74% of the $9.8808 balance), leverage 1x · planned loss $0.1257 = 1.27% of balance (cut down by the 1x limit; 10% risk would have needed $68.1366)
- Why it was opened:
  - Higher timeframe aligned — uptrend: 1h close above 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings mixed, 24h net delta -1.9% of volume
  - Location: pullback into the previous-day POC at 2.1505 (extreme 2.1400), close back above at 2.1680; confluence of 2 supports
  - Delta reversal: pullback candles net delta -160702, entry candle delta 170321
  - Absorption: candles testing the level carried net delta -125542 against the trend but the level held
  - Price action: momentum-shift candle closed beyond the prior candle's high
- Held through 15 five-minute reviews without action.
- Exits:
  - 2026-06-09 13:23:47 — **STOP LOSS** at 2.1356, qty 4, -$0.1274 before fees — Price traded through the initial stop 2.1360 — the structural invalidation level was broken
- Fees $0.0086 · slippage $0.0034 · funding $0.0000 · **net -$0.1360** · balance after $9.7447 · final result: STOP LOSS

### Trade 44 — PENGU-017 — PENGUUSDT LONG — LOSS -$0.0882
- Setup: Liquidity sweep reversal (evidence score 8, needed 7)
- Entry: 2026-06-09 13:45:00 UTC at 0.006779 (decision at the 13:45 candle close)
- Structural invalidation / initial stop: 0.006721 (0.86% away) · first objective 0.006836 · initial take profit 0.006907 — previous-day POC · planned risk/reward 1:2.20
- Position: 1435 PENGU = $9.7284 (99.83% of the $9.7447 balance), leverage 1x · planned loss $0.0834 = 0.86% of balance (cut down by the 1x limit; 10% risk would have needed $113.6580)
- Why it was opened:
  - Liquidity: price swept the 15m swing low of 2026-06-09 12:45 at 0.006730 (extreme 0.006728) and the 5m candle closed back above it at 0.006777 — failed breakdown
  - Absorption: the sweep candles carried net selling delta of -5442674 (44% of an average candle's volume) yet price could not stay beyond the level — aggressive sellers trapped
  - Delta reversal: previous three candles net delta -3336891, entry candle delta 9952816
  - Diagonal imbalances in the entry candle: 2 buy vs 0 sell
  - Price action: engulfing entry candle
  - Exhaustion: price made a lower low than the swing but cumulative delta did not (divergence)
  - Higher timeframe — range (distributing): 1h close above 1h EMA50, 1h EMA20 above EMA50, 4h close below 4h EMA20, 1h swings falling, 24h net delta -7.0% of volume
  - Location: price is at a discount below the previous-day POC 0.006907
- Held through 5 five-minute reviews without action.
- Exits:
  - 2026-06-09 14:15:00 — **CLOSE EARLY – THESIS INVALIDATED** at 0.006725, qty 1435, -$0.0785 before fees — 5m candle closed at 0.006726, back beyond the 15m swing low of 2026-06-09 12:45 (0.006730) with delta -5630986 — the rejection that justified the trade failed (price accepted beyond the level)
- Fees $0.0097 · slippage $0.0039 · funding $0.0000 · **net -$0.0882** · balance after $9.6565 · final result: CLOSE EARLY – THESIS INVALIDATED

### Trade 45 — NEAR-030 — NEARUSDT LONG — LOSS -$0.0597
- Setup: Liquidity sweep reversal (evidence score 6.5, needed 6.5)
- Entry: 2026-06-09 14:30:00 UTC at 2.0994 (decision at the 14:30 candle close)
- Structural invalidation / initial stop: 2.0879 (0.55% away) · first objective 2.1101 · initial take profit 2.1505 — previous-day POC · planned risk/reward 1:4.43
- Position: 4 NEAR = $8.3977 (86.96% of the $9.6565 balance), leverage 1x · planned loss $0.0461 = 0.48% of balance (cut down by the 1x limit; 10% risk would have needed $175.9762)
- Why it was opened:
  - Liquidity: price swept the previous-day value-area low (VAL) at 2.0970 (extreme 2.0930) and the 5m candle closed back above it at 2.0990 — failed breakdown
  - Absorption: the sweep candles carried net selling delta of -330369 (52% of an average candle's volume) yet price could not stay beyond the level — aggressive sellers trapped
  - Higher timeframe aligned — uptrend: 1h close above 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings mixed, 24h net delta -1.3% of volume
  - Location: the level is a higher-timeframe support
  - Location: price is at a discount below the previous-day POC 2.1505
- Held through 0 five-minute reviews without action.
- Exits:
  - 2026-06-09 14:30:30 — **STOP LOSS** at 2.0866, qty 4, -$0.0513 before fees — Price traded through the initial stop 2.0879 — the structural invalidation level was broken
- Fees $0.0084 · slippage $0.0033 · funding $0.0000 · **net -$0.0597** · balance after $9.5968 · final result: STOP LOSS

### Trade 46 — NEAR-031 — NEARUSDT SHORT — WIN $0.2097
- Setup: Liquidity sweep reversal (evidence score 7, needed 7)
- Entry: 2026-06-09 21:20:00 UTC at 2.2226 (decision at the 21:20 candle close)
- Structural invalidation / initial stop: 2.2654 (1.93% away) · first objective 2.1505 · initial take profit 2.0970 — previous-day VAL · planned risk/reward 1:2.93
- Position: 4 NEAR = $8.8902 (92.64% of the $9.5968 balance), leverage 1x · planned loss $0.1712 = 1.78% of balance (cut down by the 1x limit; 10% risk would have needed $49.8359)
- Why it was opened:
  - Liquidity: price swept the 15m swing high of 2026-06-09 20:00 at 2.2500 (extreme 2.2600) and the 5m candle closed back below it at 2.2220 — failed breakout
  - Delta reversal: previous three candles net delta 249672, entry candle delta -395021
  - Diagonal imbalances in the entry candle: 0 buy vs 4 sell
  - Price action: engulfing entry candle
  - Exhaustion: price made a higher high than the swing but cumulative delta did not (divergence)
  - Higher timeframe — range (balanced): 1h close above 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings falling, 24h net delta -1.0% of volume
  - Location: price is at a premium above the previous-day POC 2.1505
- While open:
  - 2026-06-09 23:01:39 — Stop moved to breakeven + costs (2.2192) after the partial exit
  - 2026-06-09 23:05:00 — Stop trailed behind the new confirmed 15m swing high 2.2000 → 2.2041
  - 2026-06-09 23:10:00 — Stop trailed behind the new confirmed 15m swing high 2.2000 → 2.2040
  - 2026-06-09 23:40:00 — Stop trailed behind the new confirmed 15m swing high 2.2000 → 2.2040
  - 2026-06-09 23:45:00 — Stop trailed behind the new confirmed 15m swing high 2.2000 → 2.2038
  - 2026-06-09 23:50:00 — Stop trailed behind the new confirmed 15m swing high 2.2000 → 2.2038
  - 2026-06-10 00:00:00 — Stop trailed behind the new confirmed 15m swing high 2.1810 → 2.1849
  - 2026-06-10 00:30:00 — Stop trailed behind the new confirmed 15m swing high 2.1810 → 2.1849
- Held through 50 five-minute reviews without action.
- Exits:
  - 2026-06-09 23:01:39 — **PARTIALLY CLOSE** at 2.1505, qty 2, $0.1441 before fees — First objective reached at 2.1505 (1.68R) — half taken off into the first opposing level
  - 2026-06-10 01:32:36 — **TRAILING STOP** at 2.1854, qty 2, $0.0742 before fees — Price traded through the trailing stop 2.1849 — the protected remainder was stopped out
- Fees $0.0088 · slippage $0.0027 · funding -$0.0002 · **net $0.2097** · balance after $9.8065 · final result: TRAILING STOP

### Trade 47 — NEAR-032 — NEARUSDT LONG — LOSS -$0.0519
- Setup: Liquidity sweep reversal (evidence score 7.5, needed 6.5)
- Entry: 2026-06-10 04:25:00 UTC at 2.1314 (decision at the 04:25 candle close)
- Structural invalidation / initial stop: 2.1211 (0.48% away) · first objective 2.1409 · initial take profit 2.1705 — previous-day POC · planned risk/reward 1:3.80
- Position: 4 NEAR = $8.5257 (86.94% of the $9.8065 balance), leverage 1x · planned loss $0.0412 = 0.42% of balance (cut down by the 1x limit; 10% risk would have needed $203.0080)
- Why it was opened:
  - Liquidity: price swept the 15m swing low of 2026-06-10 02:45 at 2.1260 (extreme 2.1250) and the 5m candle closed back above it at 2.1310 — failed breakdown
  - Stacked buy imbalance (>= 3 consecutive levels at >= 300%) printed in the reversal
  - Price action: rejection wick is 60% of the sweep candle
  - Exhaustion: price made a lower low than the swing but cumulative delta did not (divergence)
  - Higher timeframe aligned — uptrend: 1h close above 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings mixed, 24h net delta 0.9% of volume
  - Location: price is at a discount below the previous-day POC 2.1705
- Held through 0 five-minute reviews without action.
- Exits:
  - 2026-06-10 04:27:05 — **STOP LOSS** at 2.1206, qty 4, -$0.0434 before fees — Price traded through the initial stop 2.1211 — the structural invalidation level was broken
- Fees $0.0085 · slippage $0.0034 · funding $0.0000 · **net -$0.0519** · balance after $9.7546 · final result: STOP LOSS

### Trade 48 — NEAR-033 — NEARUSDT LONG — LOSS -$0.0719
- Setup: Liquidity sweep reversal (evidence score 7.5, needed 7)
- Entry: 2026-06-10 07:40:00 UTC at 2.0904 (decision at the 07:40 candle close)
- Structural invalidation / initial stop: 2.0612 (1.40% away) · first objective 2.1168 · initial take profit 2.1705 — previous-day POC · planned risk/reward 1:2.74
- Position: 4 NEAR = $8.3617 (85.72% of the $9.7546 balance), leverage 1x · planned loss $0.1168 = 1.20% of balance (cut down by the 1x limit; 10% risk would have needed $69.8281)
- Why it was opened:
  - Liquidity: price swept the previous-day value-area low (VAL) at 2.0770 (extreme 2.0660) and the 5m candle closed back above it at 2.0890 — failed breakdown
  - Delta reversal: previous three candles net delta -25462, entry candle delta 118756
  - Price action: rejection wick is 78% of the sweep candle
  - Structure: change of character — 5m close through the last minor swing high 2.0850
  - Higher timeframe — range (balanced): 1h close below 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings mixed, 24h net delta -0.7% of volume
  - Location: the level is a higher-timeframe support
  - Location: price is at a discount below the previous-day POC 2.1705
- Held through 4 five-minute reviews without action.
- Exits:
  - 2026-06-10 08:05:00 — **CLOSE EARLY – THESIS INVALIDATED** at 2.0746, qty 4, -$0.0633 before fees — 5m candle closed at 2.0740, back beyond the previous-day value-area low (VAL) (2.0770) with delta -75206 — the rejection that justified the trade failed (price accepted beyond the level)
- Fees $0.0083 · slippage $0.0033 · funding $0.0002 · **net -$0.0719** · balance after $9.6828 · final result: CLOSE EARLY – THESIS INVALIDATED

### Trade 49 — PENGU-019 — PENGUUSDT SHORT — LOSS -$0.0931
- Setup: Trend pullback continuation (evidence score 8, needed 7)
- Entry: 2026-06-10 10:20:00 UTC at 0.006571 (decision at the 10:20 candle close)
- Structural invalidation / initial stop: 0.006625 (0.83% away) · first objective 0.006519 · initial take profit 0.006424 — 15m swing low of 2026-06-09 00:30 · planned risk/reward 1:2.69
- Position: 1472 PENGU = $9.6720 (99.89% of the $9.6828 balance), leverage 1x · planned loss $0.0802 = 0.83% of balance (cut down by the 1x limit; 10% risk would have needed $116.7885)
- Why it was opened:
  - Higher timeframe aligned — downtrend: 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings falling, 24h net delta -3.1% of volume
  - Location: pullback into the previous-day VAL (acceptance below value) at 0.006605 (extreme 0.006619), close back below at 0.006573; confluence of 2 supports
  - Delta reversal: pullback candles net delta 1363902, entry candle delta -500178
  - Absorption: candles testing the level carried net delta 3736884 against the trend but the level held
  - Price action: momentum-shift candle closed beyond the prior candle's low
- Held through 2 five-minute reviews without action.
- Exits:
  - 2026-06-10 10:31:45 — **STOP LOSS** at 0.006627, qty 1472, -$0.0834 before fees — Price traded through the initial stop 0.006625 — the structural invalidation level was broken
- Fees $0.0097 · slippage $0.0039 · funding $0.0000 · **net -$0.0931** · balance after $9.5897 · final result: STOP LOSS

### Trade 50 — PENGU-020 — PENGUUSDT SHORT — WIN $0.0165
- Setup: Liquidity sweep reversal (evidence score 7.5, needed 7)
- Entry: 2026-06-11 08:35:00 UTC at 0.006803 (decision at the 08:35 candle close)
- Structural invalidation / initial stop: 0.006834 (0.46% away) · first objective 0.006774 · initial take profit 0.006718 — 15m swing low of 2026-06-11 07:00 · planned risk/reward 1:2.69
- Position: 1408 PENGU = $9.5781 (99.88% of the $9.5897 balance), leverage 1x · planned loss $0.0442 = 0.46% of balance (cut down by the 1x limit; 10% risk would have needed $207.7086)
- Why it was opened:
  - Liquidity: price swept the 15m swing high of 2026-06-11 06:15 at 0.006812 (extreme 0.006828) and the 5m candle closed back below it at 0.006804 — failed breakout
  - Absorption: the sweep candles carried net buying delta of 9472099 (93% of an average candle's volume) yet price could not stay beyond the level — aggressive buyers trapped
  - Delta reversal: previous three candles net delta 7270769, entry candle delta -2186598
  - Price action: engulfing entry candle
  - Exhaustion: price made a higher high than the swing but cumulative delta did not (divergence)
  - Higher timeframe — range (accumulating): 1h close above 1h EMA50, 1h EMA20 below EMA50, 4h close above 4h EMA20, 1h swings mixed, 24h net delta 3.2% of volume
  - Location: price is at a premium above the previous-day POC 0.006392
- While open:
  - 2026-06-11 08:42:00 — Stop moved to breakeven + costs (0.006792) after the partial exit
- Held through 2 five-minute reviews without action.
- Exits:
  - 2026-06-11 08:42:00 — **PARTIALLY CLOSE** at 0.006774, qty 704, $0.0202 before fees — First objective reached at 0.006774 (0.91R) — half taken off into the first opposing level
  - 2026-06-11 08:48:41 — **BREAKEVEN STOP** at 0.006794, qty 704, $0.0058 before fees — Price traded through the breakeven stop 0.006792 — the protected remainder was stopped out
- Fees $0.0096 · slippage $0.0029 · funding $0.0000 · **net $0.0165** · balance after $9.6061 · final result: BREAKEVEN STOP

### Trade 51 — NEAR-034 — NEARUSDT SHORT — LOSS -$0.0873
- Setup: Trend pullback continuation (evidence score 7.5, needed 7)
- Entry: 2026-06-11 11:20:03 UTC at 2.0146 (decision at the 11:20 candle close)
- Structural invalidation / initial stop: 2.0330 (0.92% away) · first objective 1.9860 · initial take profit 1.9510 — 15m swing low of 2026-06-11 03:15 · planned risk/reward 1:3.45
- Position: 4 NEAR = $8.0584 (83.89% of the $9.6061 balance), leverage 1x · planned loss $0.0738 = 0.77% of balance (cut down by the 1x limit; 10% risk would have needed $104.9530)
- Why it was opened:
  - Higher timeframe aligned — downtrend: 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings mixed, 24h net delta -0.2% of volume
  - Location: pullback into the previous-day VAL (acceptance below value) at 2.0220 (extreme 2.0300), close back below at 2.0160; confluence of 2 supports
  - Delta reversal: pullback candles net delta 74458, entry candle delta -16423
  - Absorption: candles testing the level carried net delta 347317 against the trend but the level held
  - Price action: momentum-shift candle closed beyond the prior candle's low
- Held through 0 five-minute reviews without action.
- Exits:
  - 2026-06-11 11:24:51 — **STOP LOSS** at 2.0344, qty 4, -$0.0792 before fees — Price traded through the initial stop 2.0330 — the structural invalidation level was broken
- Fees $0.0081 · slippage $0.0032 · funding $0.0000 · **net -$0.0873** · balance after $9.5188 · final result: STOP LOSS

### Trade 52 — PENGU-021 — PENGUUSDT SHORT — LOSS -$0.0329
- Setup: Liquidity sweep reversal (evidence score 7.5, needed 7)
- Entry: 2026-06-11 17:55:00 UTC at 0.006797 (decision at the 17:55 candle close)
- Structural invalidation / initial stop: 0.006854 (0.85% away) · first objective 0.006742 · initial take profit 0.006662 — 5-day composite POC · planned risk/reward 1:2.33
- Position: 1399 PENGU = $9.5085 (99.89% of the $9.5188 balance), leverage 1x · planned loss $0.0804 = 0.84% of balance (cut down by the 1x limit; 10% risk would have needed $112.5834)
- Why it was opened:
  - Liquidity: price swept the 1h swing high of 2026-06-11 08:00 at 0.006828 (extreme 0.006844) and the 5m candle closed back below it at 0.006798 (3 resting levels taken) — failed breakout
  - Absorption: the sweep candles carried net buying delta of 8196229 (40% of an average candle's volume) yet price could not stay beyond the level — aggressive buyers trapped
  - Delta reversal: previous three candles net delta 4314332, entry candle delta -3219603
  - Exhaustion: price made a higher high than the swing but cumulative delta did not (divergence)
  - Higher timeframe — range (accumulating): 1h close below 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings mixed, 24h net delta 5.9% of volume
  - Location: the level is a higher-timeframe resistance
  - Location: price is at a premium above the previous-day POC 0.006392
- Held through 0 five-minute reviews without action.
- Exits:
  - 2026-06-11 18:00:00 — **CLOSE EARLY – THESIS INVALIDATED** at 0.006813, qty 1399, -$0.0234 before fees — Higher-timeframe context turned against the trade — uptrend: 1h close above 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings mixed, 24h net delta 6.0% of volume
- Fees $0.0095 · slippage $0.0038 · funding $0.0000 · **net -$0.0329** · balance after $9.4859 · final result: CLOSE EARLY – THESIS INVALIDATED

### Trade 53 — PENGU-022 — PENGUUSDT LONG — LOSS -$0.0512
- Setup: Liquidity sweep reversal (evidence score 8.5, needed 6.5)
- Entry: 2026-06-12 05:55:00 UTC at 0.006737 (decision at the 05:55 candle close)
- Structural invalidation / initial stop: 0.006710 (0.41% away) · first objective 0.006760 · initial take profit 0.006792 — previous-day POC · planned risk/reward 1:1.99
- Position: 1406 PENGU = $9.4727 (99.86% of the $9.4859 balance), leverage 1x · planned loss $0.0390 = 0.41% of balance (cut down by the 1x limit; 10% risk would have needed $230.4280)
- Why it was opened:
  - Liquidity: price swept the 1h swing low of 2026-06-11 20:00 at 0.006718 (extreme 0.006715) and the 5m candle closed back above it at 0.006735 (4 resting levels taken) — failed breakdown
  - Absorption: the sweep candles carried net selling delta of -9462221 (81% of an average candle's volume) yet price could not stay beyond the level — aggressive sellers trapped
  - Price action: rejection wick is 50% of the sweep candle
  - Exhaustion: price made a lower low than the swing but cumulative delta did not (divergence)
  - Higher timeframe aligned — uptrend: 1h close above 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings rising, 24h net delta 0.7% of volume
  - Location: the level is a higher-timeframe support
  - Location: price is at a discount below the previous-day POC 0.006792
- Held through 3 five-minute reviews without action.
- Exits:
  - 2026-06-12 06:12:48 — **STOP LOSS** at 0.006708, qty 1406, -$0.0417 before fees — Price traded through the initial stop 0.006710 — the structural invalidation level was broken
- Fees $0.0095 · slippage $0.0038 · funding $0.0000 · **net -$0.0512** · balance after $9.4347 · final result: STOP LOSS

### Trade 54 — PENGU-023 — PENGUUSDT LONG — WIN $0.0730
- Setup: Liquidity sweep reversal (evidence score 7.5, needed 7)
- Entry: 2026-06-12 23:30:01 UTC at 0.006688 (decision at the 23:30 candle close)
- Structural invalidation / initial stop: 0.006654 (0.52% away) · first objective 0.006728 · initial take profit 0.006766 — 15m swing high of 2026-06-12 20:30 · planned risk/reward 1:2.24
- Position: 1409 PENGU = $9.4239 (99.89% of the $9.4347 balance), leverage 1x · planned loss $0.0489 = 0.52% of balance (cut down by the 1x limit; 10% risk would have needed $181.9194)
- Why it was opened:
  - Liquidity: price swept the 15m swing low of 2026-06-12 21:45 at 0.006667 (extreme 0.006659) and the 5m candle closed back above it at 0.006687 — failed breakdown
  - Absorption: the sweep candles carried net selling delta of -5116182 (110% of an average candle's volume) yet price could not stay beyond the level — aggressive sellers trapped
  - Delta reversal: previous three candles net delta -4541165, entry candle delta 3130327
  - Price action: rejection wick is 78% of the sweep candle
  - Exhaustion: price made a lower low than the swing but cumulative delta did not (divergence)
  - Higher timeframe — range (balanced): 1h close below 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings rising, 24h net delta -0.2% of volume
  - Location: price is at a discount below the previous-day POC 0.006792
- While open:
  - 2026-06-12 23:55:29 — Stop moved to breakeven + costs (0.006698) after the partial exit
- Held through 25 five-minute reviews without action.
- Exits:
  - 2026-06-12 23:55:29 — **PARTIALLY CLOSE** at 0.006728, qty 704, $0.0279 before fees — First objective reached at 0.006728 (1.14R) — half taken off into the first opposing level
  - 2026-06-13 01:38:11 — **FULLY CLOSE – TAKE PROFIT** at 0.006766, qty 705, $0.0548 before fees — Target reached: 15m swing high of 2026-06-12 20:30 at 0.006766
- Fees $0.0095 · slippage $0.0019 · funding $0.0002 · **net $0.0730** · balance after $9.5077 · final result: FULLY CLOSE – TAKE PROFIT

### Trade 55 — PENGU-024 — PENGUUSDT SHORT — LOSS -$0.0231
- Setup: Liquidity sweep reversal (evidence score 7.5, needed 7)
- Entry: 2026-06-13 08:55:01 UTC at 0.006774 (decision at the 08:55 candle close)
- Structural invalidation / initial stop: 0.006828 (0.80% away) · first objective 0.006695 · initial take profit 0.006612 — 15m swing low of 2026-06-13 05:45 · planned risk/reward 1:2.99
- Position: 1402 PENGU = $9.4967 (99.88% of the $9.5077 balance), leverage 1x · planned loss $0.0758 = 0.80% of balance (cut down by the 1x limit; 10% risk would have needed $119.1477)
- Why it was opened:
  - Liquidity: price swept the previous-day value-area high (VAH) at 0.006820 (extreme 0.006822) and the 5m candle closed back below it at 0.006775 — failed breakout
  - Absorption: the sweep candles carried net buying delta of 3815540 (33% of an average candle's volume) yet price could not stay beyond the level — aggressive buyers trapped
  - Delta reversal: previous three candles net delta 2087284, entry candle delta -9885210
  - Diagonal imbalances in the entry candle: 0 buy vs 2 sell
  - Price action: rejection wick is 65% of the sweep candle
  - Higher timeframe — range (balanced): 1h close above 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings falling, 24h net delta -1.5% of volume
  - Location: the level is a higher-timeframe resistance
- Held through 17 five-minute reviews without action.
- Exits:
  - 2026-06-13 10:25:04 — **CLOSE EARLY – THESIS INVALIDATED** at 0.006783, qty 1402, -$0.0136 before fees — Momentum exhaustion: 90 minutes after entry the best progress was 0.23R — no displacement followed the order-flow signal
- Fees $0.0095 · slippage $0.0038 · funding $0.0000 · **net -$0.0231** · balance after $9.4846 · final result: CLOSE EARLY – THESIS INVALIDATED

### Trade 56 — NEAR-035 — NEARUSDT LONG — LOSS -$0.0558
- Setup: Liquidity sweep reversal (evidence score 7, needed 6.5)
- Entry: 2026-06-13 20:05:00 UTC at 2.1054 (decision at the 20:05 candle close)
- Structural invalidation / initial stop: 2.0948 (0.50% away) · first objective 2.1240 · initial take profit 2.1520 — 15m swing high of 2026-06-13 17:30 · planned risk/reward 1:4.38
- Position: 4 NEAR = $8.4217 (88.79% of the $9.4846 balance), leverage 1x · planned loss $0.0425 = 0.45% of balance (cut down by the 1x limit; 10% risk would have needed $187.9784)
- Why it was opened:
  - Liquidity: price swept the 15m swing low of 2026-06-13 18:00 at 2.1020 (extreme 2.0980) and the 5m candle closed back above it at 2.1050 — failed breakdown
  - Absorption: the sweep candles carried net selling delta of -141282 (60% of an average candle's volume) yet price could not stay beyond the level — aggressive sellers trapped
  - Delta reversal: previous three candles net delta -230053, entry candle delta 12179
  - Price action: rejection wick is 60% of the sweep candle
  - Higher timeframe aligned — uptrend: 1h close above 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings rising, 24h net delta -2.1% of volume
- Held through 3 five-minute reviews without action.
- Exits:
  - 2026-06-13 20:24:47 — **STOP LOSS** at 2.0936, qty 4, -$0.0474 before fees — Price traded through the initial stop 2.0948 — the structural invalidation level was broken
- Fees $0.0084 · slippage $0.0034 · funding $0.0000 · **net -$0.0558** · balance after $9.4288 · final result: STOP LOSS

### Trade 57 — NEAR-036 — NEARUSDT LONG — LOSS -$0.0479
- Setup: Trend pullback continuation (evidence score 7, needed 7)
- Entry: 2026-06-13 22:25:05 UTC at 2.1324 (decision at the 22:25 candle close)
- Structural invalidation / initial stop: 2.1193 (0.62% away) · first objective 2.1520 · initial take profit 2.1650 — 15m swing high of 2026-06-13 16:45 · planned risk/reward 1:2.48
- Position: 4 NEAR = $8.5297 (90.46% of the $9.4288 balance), leverage 1x · planned loss $0.0525 = 0.56% of balance (cut down by the 1x limit; 10% risk would have needed $153.2842)
- Why it was opened:
  - Higher timeframe aligned — uptrend: 1h close above 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings rising, 24h net delta -1.9% of volume
  - Location: pullback into the previous-day VAH (acceptance above value) at 2.1240 (extreme 2.1220), close back above at 2.1330
  - Delta reversal: pullback candles net delta -22427, entry candle delta 23740
  - Absorption: candles testing the level carried net delta -67207 against the trend but the level held
  - Price action: momentum-shift candle closed beyond the prior candle's high
- Held through 1 five-minute reviews without action.
- Exits:
  - 2026-06-13 22:35:01 — **CLOSE EARLY – THESIS INVALIDATED** at 2.1226, qty 4, -$0.0394 before fees — 5m candle closed at 2.1230, back beyond the previous-day VAH (acceptance above value) (2.1240) with delta -30921 — the rejection that justified the trade failed (price accepted beyond the level)
- Fees $0.0085 · slippage $0.0034 · funding $0.0000 · **net -$0.0479** · balance after $9.3809 · final result: CLOSE EARLY – THESIS INVALIDATED

### Trade 58 — NEAR-037 — NEARUSDT LONG — WIN $0.0130
- Setup: Liquidity sweep reversal (evidence score 7, needed 6.5)
- Entry: 2026-06-14 04:45:00 UTC at 2.1124 (decision at the 04:45 candle close)
- Structural invalidation / initial stop: 2.1044 (0.38% away) · first objective 2.1210 · initial take profit 2.1330 — opposing stacked sell imbalance zone · planned risk/reward 1:2.58
- Position: 4 NEAR = $8.4497 (90.07% of the $9.3809 balance), leverage 1x · planned loss $0.0319 = 0.34% of balance (cut down by the 1x limit; 10% risk would have needed $248.4835)
- Why it was opened:
  - Liquidity: price swept the 1h swing low of 2026-06-14 01:00 at 2.1090 (extreme 2.1070) and the 5m candle closed back above it at 2.1120 (2 resting levels taken) — failed breakdown
  - Absorption: the sweep candles carried net selling delta of -67128 (31% of an average candle's volume) yet price could not stay beyond the level — aggressive sellers trapped
  - Price action: rejection wick is 56% of the sweep candle
  - Higher timeframe aligned — uptrend: 1h close above 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings rising, 24h net delta -1.5% of volume
  - Location: the level is a higher-timeframe support
- While open:
  - 2026-06-14 04:58:18 — Stop moved to breakeven + costs (2.1156) after the partial exit
- Held through 3 five-minute reviews without action.
- Exits:
  - 2026-06-14 04:58:18 — **PARTIALLY CLOSE** at 2.1210, qty 2, $0.0172 before fees — First objective reached at 2.1210 (1.08R) — half taken off into the first opposing level
  - 2026-06-14 05:02:10 — **BREAKEVEN STOP** at 2.1146, qty 2, $0.0043 before fees — Price traded through the breakeven stop 2.1156 — the protected remainder was stopped out
- Fees $0.0085 · slippage $0.0025 · funding $0.0000 · **net $0.0130** · balance after $9.3939 · final result: BREAKEVEN STOP

### Trade 59 — NEAR-038 — NEARUSDT LONG — LOSS -$0.0557
- Setup: Liquidity sweep reversal (evidence score 7, needed 7)
- Entry: 2026-06-14 13:00:01 UTC at 2.0904 (decision at the 13:00 candle close)
- Structural invalidation / initial stop: 2.0800 (0.50% away) · first objective 2.1000 · initial take profit 2.1190 — 15m swing high of 2026-06-14 11:45 · planned risk/reward 1:2.73
- Position: 4 NEAR = $8.3617 (89.01% of the $9.3939 balance), leverage 1x · planned loss $0.0419 = 0.45% of balance (cut down by the 1x limit; 10% risk would have needed $187.5981)
- Why it was opened:
  - Liquidity: price swept the 1h swing low of 2026-06-14 09:00 at 2.0840 (extreme 2.0820) and the 5m candle closed back above it at 2.0900 (2 resting levels taken) — failed breakdown
  - Absorption: the sweep candles carried net selling delta of -105456 (48% of an average candle's volume) yet price could not stay beyond the level — aggressive sellers trapped
  - Delta reversal: previous three candles net delta -92081, entry candle delta 82776
  - Price action: rejection wick is 56% of the sweep candle
  - Higher timeframe — range (balanced): 1h close above 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings falling, 24h net delta -1.2% of volume
  - Location: the level is a higher-timeframe support
- Held through 4 five-minute reviews without action.
- Exits:
  - 2026-06-14 13:22:59 — **STOP LOSS** at 2.0786, qty 4, -$0.0473 before fees — Price traded through the initial stop 2.0800 — the structural invalidation level was broken
- Fees $0.0083 · slippage $0.0033 · funding $0.0000 · **net -$0.0557** · balance after $9.3382 · final result: STOP LOSS

### Trade 60 — PENGU-025 — PENGUUSDT SHORT — WIN $0.0656
- Setup: Liquidity sweep reversal (evidence score 9.5, needed 7)
- Entry: 2026-06-14 22:00:00 UTC at 0.006937 (decision at the 22:00 candle close)
- Structural invalidation / initial stop: 0.007039 (1.47% away) · first objective 0.006833 · initial take profit 0.006705 — opposing stacked buy imbalance zone · planned risk/reward 1:2.27
- Position: 1344 PENGU = $9.3228 (99.83% of the $9.3382 balance), leverage 1x · planned loss $0.1371 = 1.47% of balance (cut down by the 1x limit; 10% risk would have needed $63.5224)
- Why it was opened:
  - Liquidity: price swept the 1h swing high of 2026-06-08 21:00 at 0.006969 (extreme 0.007028) and the 5m candle closed back below it at 0.006936 — failed breakout
  - Delta reversal: previous three candles net delta 1852221, entry candle delta -26422630
  - Stacked sell imbalance (>= 3 consecutive levels at >= 300%) printed in the reversal
  - Diagonal imbalances in the entry candle: 0 buy vs 6 sell
  - Price action: engulfing entry candle
  - Exhaustion: price made a higher high than the swing but cumulative delta did not (divergence)
  - Higher timeframe — range (distributing): 1h close above 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings falling, 24h net delta -10.9% of volume
  - Location: the level is a higher-timeframe resistance
  - Location: price is at a premium above the previous-day POC 0.006682
- While open:
  - 2026-06-14 23:04:19 — Stop moved to breakeven + costs (0.006926) after the partial exit
- Held through 17 five-minute reviews without action.
- Exits:
  - 2026-06-14 23:04:19 — **PARTIALLY CLOSE** at 0.006833, qty 672, $0.0693 before fees — First objective reached at 0.006833 (1.01R) — half taken off into the first opposing level
  - 2026-06-14 23:26:21 — **BREAKEVEN STOP** at 0.006928, qty 672, $0.0055 before fees — Price traded through the breakeven stop 0.006926 — the protected remainder was stopped out
- Fees $0.0093 · slippage $0.0028 · funding $0.0000 · **net $0.0656** · balance after $9.4038 · final result: BREAKEVEN STOP

### Trade 61 — PENGU-026 — PENGUUSDT SHORT — LOSS -$0.0741
- Setup: Liquidity sweep reversal (evidence score 7, needed 7)
- Entry: 2026-06-15 00:10:02 UTC at 0.006943 (decision at the 00:10 candle close)
- Structural invalidation / initial stop: 0.006989 (0.66% away) · first objective 0.006899 · initial take profit 0.006820 — 15m swing low of 2026-06-14 23:00 · planned risk/reward 1:2.66
- Position: 1353 PENGU = $9.3934 (99.89% of the $9.4038 balance), leverage 1x · planned loss $0.0624 = 0.66% of balance (cut down by the 1x limit; 10% risk would have needed $141.6078)
- Why it was opened:
  - Liquidity: price swept the previous-day value-area high (VAH) at 0.006970 (extreme 0.006979) and the 5m candle closed back below it at 0.006944 — failed breakout
  - Absorption: the sweep candles carried net buying delta of 13057316 (66% of an average candle's volume) yet price could not stay beyond the level — aggressive buyers trapped
  - Price action: rejection wick is 71% of the sweep candle
  - Higher timeframe — range (distributing): 1h close above 1h EMA50, 1h EMA20 below EMA50, 4h close above 4h EMA20, 1h swings mixed, 24h net delta -8.4% of volume
  - Location: the level is a higher-timeframe resistance
  - Location: price is at a premium above the previous-day POC 0.006702
- Held through 1 five-minute reviews without action.
- Exits:
  - 2026-06-15 00:18:12 — **STOP LOSS** at 0.006990, qty 1353, -$0.0647 before fees — Price traded through the initial stop 0.006989 — the structural invalidation level was broken
- Fees $0.0094 · slippage $0.0038 · funding $0.0000 · **net -$0.0741** · balance after $9.3297 · final result: STOP LOSS

### Trade 62 — NEAR-039 — NEARUSDT SHORT — LOSS -$0.0806
- Setup: Liquidity sweep reversal (evidence score 8, needed 7)
- Entry: 2026-06-15 02:20:00 UTC at 2.2476 (decision at the 02:20 candle close)
- Structural invalidation / initial stop: 2.2644 (0.75% away) · first objective 2.2250 · initial take profit 2.2080 — 15m swing low of 2026-06-15 00:00 · planned risk/reward 1:2.35
- Position: 4 NEAR = $8.9902 (96.36% of the $9.3297 balance), leverage 1x · planned loss $0.0674 = 0.72% of balance (cut down by the 1x limit; 10% risk would have needed $124.3546)
- Why it was opened:
  - Liquidity: price swept the 1h swing high of 2026-06-09 21:00 at 2.2600 (extreme 2.2610) and the 5m candle closed back below it at 2.2460 (2 resting levels taken) — failed breakout
  - Absorption: the sweep candles carried net buying delta of 150063 (55% of an average candle's volume) yet price could not stay beyond the level — aggressive buyers trapped
  - Price action: rejection wick is 69% of the sweep candle
  - Exhaustion: price made a higher high than the swing but cumulative delta did not (divergence)
  - Higher timeframe — range (distributing): 1h close above 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings falling, 24h net delta -3.4% of volume
  - Location: the level is a higher-timeframe resistance
  - Location: price is at a premium above the previous-day POC 2.1055
- Held through 2 five-minute reviews without action.
- Exits:
  - 2026-06-15 02:32:23 — **STOP LOSS** at 2.2655, qty 4, -$0.0716 before fees — Price traded through the initial stop 2.2644 — the structural invalidation level was broken
- Fees $0.0090 · slippage $0.0036 · funding $0.0000 · **net -$0.0806** · balance after $9.2491 · final result: STOP LOSS

### Trade 63 — PENGU-027 — PENGUUSDT SHORT — WIN $0.0323
- Setup: Liquidity sweep reversal (evidence score 9.5, needed 7)
- Entry: 2026-06-15 05:20:01 UTC at 0.006953 (decision at the 05:20 candle close)
- Structural invalidation / initial stop: 0.007012 (0.85% away) · first objective 0.006898 · initial take profit 0.006838 — 15m swing low of 2026-06-15 01:15 · planned risk/reward 1:1.94
- Position: 1328 PENGU = $9.2331 (99.83% of the $9.2491 balance), leverage 1x · planned loss $0.0785 = 0.85% of balance (cut down by the 1x limit; 10% risk would have needed $108.7566)
- Why it was opened:
  - Liquidity: price swept the 1h swing high of 2026-06-15 00:00 at 0.006992 (extreme 0.007005) and the 5m candle closed back below it at 0.006955 (3 resting levels taken) — failed breakout
  - Absorption: the sweep candles carried net buying delta of 8489619 (81% of an average candle's volume) yet price could not stay beyond the level — aggressive buyers trapped
  - Delta reversal: previous three candles net delta 1136783, entry candle delta -10041752
  - Diagonal imbalances in the entry candle: 1 buy vs 3 sell
  - Price action: engulfing entry candle
  - Exhaustion: price made a higher high than the swing but cumulative delta did not (divergence)
  - Higher timeframe — range (distributing): 1h close above 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings falling, 24h net delta -6.9% of volume
  - Location: the level is a higher-timeframe resistance
  - Location: price is at a premium above the previous-day POC 0.006702
- While open:
  - 2026-06-15 07:58:52 — Stop moved to breakeven + costs (0.006942) after the partial exit
- Held through 33 five-minute reviews without action.
- Exits:
  - 2026-06-15 07:58:52 — **PARTIALLY CLOSE** at 0.006898, qty 664, $0.0361 before fees — First objective reached at 0.006898 (0.92R) — half taken off into the first opposing level
  - 2026-06-15 08:09:37 — **BREAKEVEN STOP** at 0.006944, qty 664, $0.0055 before fees — Price traded through the breakeven stop 0.006942 — the protected remainder was stopped out
- Fees $0.0092 · slippage $0.0028 · funding $0.0000 · **net $0.0323** · balance after $9.2814 · final result: BREAKEVEN STOP

### Trade 64 — NEAR-040 — NEARUSDT SHORT — LOSS -$0.0400
- Setup: Liquidity sweep reversal (evidence score 8.5, needed 7)
- Entry: 2026-06-15 09:00:00 UTC at 2.3695 (decision at the 09:00 candle close)
- Structural invalidation / initial stop: 2.4202 (2.14% away) · first objective 2.2970 · initial take profit 2.2560 — 15m swing low of 2026-06-15 03:00 · planned risk/reward 1:2.24
- Position: 3 NEAR = $7.1086 (76.59% of the $9.2814 balance), leverage 1x · planned loss $0.1522 = 1.64% of balance (cut down by the 1x limit; 10% risk would have needed $43.3632)
- Why it was opened:
  - Liquidity: price swept the 15m swing high of 2026-06-15 07:15 at 2.4120 (extreme 2.4160) and the 5m candle closed back below it at 2.3700 — failed breakout
  - Delta reversal: previous three candles net delta 142819, entry candle delta -148824
  - Stacked sell imbalance (>= 3 consecutive levels at >= 300%) printed in the reversal
  - Price action: rejection wick is 73% of the sweep candle
  - Structure: change of character — 5m close through the last minor swing low 2.3710
  - Exhaustion: price made a higher high than the swing but cumulative delta did not (divergence)
  - Higher timeframe — range (balanced): 1h close above 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings falling, 24h net delta -0.6% of volume
  - Location: price is at a premium above the previous-day POC 2.1055
- Held through 17 five-minute reviews without action.
- Exits:
  - 2026-06-15 10:30:00 — **CLOSE EARLY – THESIS INVALIDATED** at 2.3805, qty 3, -$0.0328 before fees — Momentum exhaustion: 90 minutes after entry the best progress was 0.42R — no displacement followed the order-flow signal
- Fees $0.0071 · slippage $0.0029 · funding $0.0000 · **net -$0.0400** · balance after $9.2415 · final result: CLOSE EARLY – THESIS INVALIDATED

### Trade 65 — NEAR-041 — NEARUSDT LONG — LOSS -$0.0434
- Setup: Liquidity sweep reversal (evidence score 7, needed 6.5)
- Entry: 2026-06-15 20:05:00 UTC at 2.4735 (decision at the 20:05 candle close)
- Structural invalidation / initial stop: 2.4527 (0.84% away) · first objective 2.4933 · initial take profit 2.5300 — 15m swing high of 2026-06-15 19:00 · planned risk/reward 1:2.71
- Position: 3 NEAR = $7.4205 (80.30% of the $9.2415 balance), leverage 1x · planned loss $0.0625 = 0.68% of balance (cut down by the 1x limit; 10% risk would have needed $109.7767)
- Why it was opened:
  - Liquidity: price swept the 15m swing low of 2026-06-15 15:30 at 2.4650 (extreme 2.4570) and the 5m candle closed back above it at 2.4730 (3 resting levels taken) — failed breakdown
  - Absorption: the sweep candles carried net selling delta of -119772 (31% of an average candle's volume) yet price could not stay beyond the level — aggressive sellers trapped
  - Delta reversal: previous three candles net delta -261997, entry candle delta 42377
  - Price action: rejection wick is 56% of the sweep candle
  - Higher timeframe aligned — uptrend: 1h close above 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings rising, 24h net delta 1.1% of volume
- Held through 11 five-minute reviews without action.
- Exits:
  - 2026-06-15 21:05:00 — **CLOSE EARLY – THESIS INVALIDATED** at 2.4615, qty 3, -$0.0360 before fees — 5m candle closed at 2.4620, back beyond the 15m swing low of 2026-06-15 15:30 (2.4650) with delta -52911 — the rejection that justified the trade failed (price accepted beyond the level)
- Fees $0.0074 · slippage $0.0030 · funding $0.0000 · **net -$0.0434** · balance after $9.1981 · final result: CLOSE EARLY – THESIS INVALIDATED

### Trade 66 — PENGU-028 — PENGUUSDT LONG — LOSS -$0.0732
- Setup: Liquidity sweep reversal (evidence score 7, needed 6.5)
- Entry: 2026-06-15 21:40:00 UTC at 0.007154 (decision at the 21:40 candle close)
- Structural invalidation / initial stop: 0.007107 (0.67% away) · first objective 0.007201 · initial take profit 0.007296 — measured 3R objective (no structural level between 2R and 5R) · planned risk/reward 1:2.96
- Position: 1284 PENGU = $9.1863 (99.87% of the $9.1981 balance), leverage 1x · planned loss $0.0612 = 0.67% of balance (cut down by the 1x limit; 10% risk would have needed $138.0200)
- Why it was opened:
  - Liquidity: price swept the 15m swing low of 2026-06-15 19:15 at 0.007140 (extreme 0.007116) and the 5m candle closed back above it at 0.007154 — failed breakdown
  - Absorption: the sweep candles carried net selling delta of -6567854 (54% of an average candle's volume) yet price could not stay beyond the level — aggressive sellers trapped
  - Delta reversal: previous three candles net delta -10512280, entry candle delta 858205
  - Price action: rejection wick is 81% of the sweep candle and engulfing entry candle
  - Higher timeframe aligned — uptrend: 1h close above 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings rising, 24h net delta 0.9% of volume
- Held through 8 five-minute reviews without action.
- Exits:
  - 2026-06-15 22:24:49 — **STOP LOSS** at 0.007105, qty 1284, -$0.0640 before fees — Price traded through the initial stop 0.007107 — the structural invalidation level was broken
- Fees $0.0092 · slippage $0.0037 · funding $0.0000 · **net -$0.0732** · balance after $9.1249 · final result: STOP LOSS

### Trade 67 — NEAR-043 — NEARUSDT LONG — LOSS -$0.0849
- Setup: Liquidity sweep reversal (evidence score 8, needed 6.5)
- Entry: 2026-06-16 02:20:00 UTC at 2.3745 (decision at the 02:20 candle close)
- Structural invalidation / initial stop: 2.3498 (1.04% away) · first objective 2.3962 · initial take profit 2.4210 — opposing stacked sell imbalance zone · planned risk/reward 1:1.88
- Position: 3 NEAR = $7.1234 (78.07% of the $9.1249 balance), leverage 1x · planned loss $0.0742 = 0.81% of balance (cut down by the 1x limit; 10% risk would have needed $87.6491)
- Why it was opened:
  - Liquidity: price swept the 1h swing low of 2026-06-15 23:00 at 2.3650 (extreme 2.3530) and the 5m candle closed back above it at 2.3730 (2 resting levels taken) — failed breakdown
  - Absorption: the sweep candles carried net selling delta of -1145901 (567% of an average candle's volume) yet price could not stay beyond the level — aggressive sellers trapped
  - Delta reversal: previous three candles net delta -1362358, entry candle delta 124296
  - Diagonal imbalances in the entry candle: 2 buy vs 0 sell
  - Higher timeframe aligned — uptrend: 1h close above 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings mixed, 24h net delta 0.6% of volume
  - Location: the level is a higher-timeframe support
  - Location: price is at a discount below the previous-day POC 2.4835
- Held through 1 five-minute reviews without action.
- Exits:
  - 2026-06-16 02:29:55 — **STOP LOSS** at 2.3485, qty 3, -$0.0778 before fees — Price traded through the initial stop 2.3498 — the structural invalidation level was broken
- Fees $0.0071 · slippage $0.0028 · funding $0.0000 · **net -$0.0849** · balance after $9.0400 · final result: STOP LOSS

### Trade 68 — PENGU-029 — PENGUUSDT LONG — WIN $0.0361
- Setup: Trend pullback continuation (evidence score 7, needed 7)
- Entry: 2026-06-16 02:40:00 UTC at 0.006980 (decision at the 02:40 candle close)
- Structural invalidation / initial stop: 0.006918 (0.90% away) · first objective 0.007042 · initial take profit 0.007165 — 15m swing high of 2026-06-16 00:30 · planned risk/reward 1:2.94
- Position: 1293 PENGU = $9.0257 (99.84% of the $9.0400 balance), leverage 1x · planned loss $0.0812 = 0.90% of balance (cut down by the 1x limit; 10% risk would have needed $100.5097)
- Why it was opened:
  - Higher timeframe aligned — uptrend: 1h close above 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings rising, 24h net delta 1.8% of volume
  - Location: pullback into the previous-day POC at 0.006967 (extreme 0.006926), close back above at 0.006980
  - Delta reversal: pullback candles net delta -30336727, entry candle delta 12756872
  - Absorption: candles testing the level carried net delta -17579855 against the trend but the level held
  - Price action: momentum-shift candle closed beyond the prior candle's high
- While open:
  - 2026-06-16 03:25:38 — Stop moved to breakeven + costs (0.006991) after the partial exit
- Held through 22 five-minute reviews without action.
- Exits:
  - 2026-06-16 03:25:38 — **PARTIALLY CLOSE** at 0.007042, qty 646, $0.0400 before fees — First objective reached at 0.007042 (0.99R) — half taken off into the first opposing level
  - 2026-06-16 04:31:31 — **BREAKEVEN STOP** at 0.006989, qty 647, $0.0053 before fees — Price traded through the breakeven stop 0.006991 — the protected remainder was stopped out
- Fees $0.0090 · slippage $0.0027 · funding $0.0002 · **net $0.0361** · balance after $9.0761 · final result: BREAKEVEN STOP

### Trade 69 — NEAR-045 — NEARUSDT LONG — WIN $0.0905
- Setup: Liquidity sweep reversal (evidence score 6.5, needed 6.5)
- Entry: 2026-06-16 04:50:00 UTC at 2.3745 (decision at the 04:50 candle close)
- Structural invalidation / initial stop: 2.3609 (0.57% away) · first objective 2.3871 · initial take profit 2.4170 — 15m swing high of 2026-06-16 04:00 · planned risk/reward 1:3.14
- Position: 3 NEAR = $7.1234 (78.49% of the $9.0761 balance), leverage 1x · planned loss $0.0406 = 0.45% of balance (cut down by the 1x limit; 10% risk would have needed $159.2649)
- Why it was opened:
  - Liquidity: price swept the 15m swing low of 2026-06-16 03:15 at 2.3670 (extreme 2.3640) and the 5m candle closed back above it at 2.3740 — failed breakdown
  - Absorption: the sweep candles carried net selling delta of -304492 (95% of an average candle's volume) yet price could not stay beyond the level — aggressive sellers trapped
  - Delta reversal: previous three candles net delta -432190, entry candle delta 67308
  - Higher timeframe aligned — uptrend: 1h close above 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings mixed, 24h net delta -0.6% of volume
  - Location: price is at a discount below the previous-day POC 2.4835
- While open:
  - 2026-06-16 04:58:29 — Stop moved to breakeven + costs (2.3780) after the partial exit
- Held through 12 five-minute reviews without action.
- Exits:
  - 2026-06-16 04:58:29 — **PARTIALLY CLOSE** at 2.3871, qty 1, $0.0126 before fees — First objective reached at 2.3871 (0.93R) — half taken off into the first opposing level
  - 2026-06-16 05:52:15 — **FULLY CLOSE – TAKE PROFIT** at 2.4170, qty 2, $0.0851 before fees — Target reached: 15m swing high of 2026-06-16 04:00 at 2.4170
- Fees $0.0072 · slippage $0.0014 · funding $0.0000 · **net $0.0905** · balance after $9.1666 · final result: FULLY CLOSE – TAKE PROFIT

### Trade 70 — NEAR-046 — NEARUSDT SHORT — WIN $0.2955
- Setup: Liquidity sweep reversal (evidence score 7.5, needed 7)
- Entry: 2026-06-16 10:40:00 UTC at 2.5355 (decision at the 10:40 candle close)
- Structural invalidation / initial stop: 2.5660 (1.20% away) · first objective 2.4835 · initial take profit 2.4100 — 15m swing low of 2026-06-16 07:15 · planned risk/reward 1:4.11
- Position: 3 NEAR = $7.6065 (82.98% of the $9.1666 balance), leverage 1x · planned loss $0.0915 = 1.00% of balance (cut down by the 1x limit; 10% risk would have needed $76.1726)
- Why it was opened:
  - Liquidity: price swept the 1h swing high of 2026-06-15 15:00 at 2.5430 (extreme 2.5620) and the 5m candle closed back below it at 2.5360 (4 resting levels taken) — failed breakout
  - Absorption: the sweep candles carried net buying delta of 220710 (45% of an average candle's volume) yet price could not stay beyond the level — aggressive buyers trapped
  - Price action: rejection wick is 69% of the sweep candle
  - Exhaustion: price made a higher high than the swing but cumulative delta did not (divergence)
  - Higher timeframe — range (balanced): 1h close above 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings falling, 24h net delta -0.1% of volume
  - Location: the level is a higher-timeframe resistance
  - Location: price is at a premium above the previous-day POC 2.4835
- While open:
  - 2026-06-16 10:55:57 — Stop moved to breakeven + costs (2.5317) after the partial exit
- Held through 29 five-minute reviews without action.
- Exits:
  - 2026-06-16 10:55:57 — **PARTIALLY CLOSE** at 2.4835, qty 1, $0.0520 before fees — First objective reached at 2.4835 (1.70R) — half taken off into the first opposing level
  - 2026-06-16 13:08:12 — **FULLY CLOSE – TAKE PROFIT** at 2.4100, qty 2, $0.2510 before fees — Target reached: 15m swing low of 2026-06-16 07:15 at 2.4100
- Fees $0.0075 · slippage $0.0015 · funding $0.0000 · **net $0.2955** · balance after $9.4621 · final result: FULLY CLOSE – TAKE PROFIT

### Trade 71 — PENGU-031 — PENGUUSDT LONG — LOSS -$0.0213
- Setup: Liquidity sweep reversal (evidence score 8.5, needed 7)
- Entry: 2026-06-16 14:40:00 UTC at 0.007007 (decision at the 14:40 candle close)
- Structural invalidation / initial stop: 0.006908 (1.42% away) · first objective 0.007104 · initial take profit 0.007225 — previous-day value-area high (VAH) · planned risk/reward 1:2.19
- Position: 1348 PENGU = $9.4460 (99.83% of the $9.4621 balance), leverage 1x · planned loss $0.1340 = 1.42% of balance (cut down by the 1x limit; 10% risk would have needed $66.7209)
- Why it was opened:
  - Liquidity: price swept the 1h swing low of 2026-06-16 02:00 at 0.006926 (extreme 0.006921) and the 5m candle closed back above it at 0.007006 (2 resting levels taken) — failed breakdown
  - Absorption: the sweep candles carried net selling delta of -25083390 (85% of an average candle's volume) yet price could not stay beyond the level — aggressive sellers trapped
  - Delta reversal: previous three candles net delta -61396656, entry candle delta 30746459
  - Stacked buy imbalance (>= 3 consecutive levels at >= 300%) printed in the reversal
  - Diagonal imbalances in the entry candle: 5 buy vs 0 sell
  - Price action: rejection wick is 57% of the sweep candle
  - Higher timeframe — range (distributing): 1h close above 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings falling, 24h net delta -3.5% of volume
  - Location: the level is a higher-timeframe support
- Held through 4 five-minute reviews without action.
- Exits:
  - 2026-06-16 15:05:00 — **CLOSE EARLY – OPPOSING ORDER FLOW** at 0.006999, qty 1348, -$0.0119 before fees — Aggressive sellers took control before the trade progressed (-0.07R): stacked sell imbalance with three-candle delta -36547283 (85% of an average candle's volume) and a bearish close at 0.007000
- Fees $0.0094 · slippage $0.0038 · funding $0.0000 · **net -$0.0213** · balance after $9.4408 · final result: CLOSE EARLY – OPPOSING ORDER FLOW

### Trade 72 — NEAR-047 — NEARUSDT LONG — WIN $0.0326
- Setup: Liquidity sweep reversal (evidence score 7, needed 7)
- Entry: 2026-06-16 19:25:00 UTC at 2.3025 (decision at the 19:25 candle close)
- Structural invalidation / initial stop: 2.2847 (0.77% away) · first objective 2.3213 · initial take profit 2.3590 — 15m swing high of 2026-06-16 18:00 · planned risk/reward 1:3.19
- Position: 4 NEAR = $9.2098 (97.55% of the $9.4408 balance), leverage 1x · planned loss $0.0710 = 0.75% of balance (cut down by the 1x limit; 10% risk would have needed $122.5404)
- Why it was opened:
  - Liquidity: price swept the 1h swing low of 2026-06-16 14:00 at 2.3000 (extreme 2.2880) and the 5m candle closed back above it at 2.3030 (2 resting levels taken) — failed breakdown
  - Absorption: the sweep candles carried net selling delta of -584723 (220% of an average candle's volume) yet price could not stay beyond the level — aggressive sellers trapped
  - Delta reversal: previous three candles net delta -798692, entry candle delta 181401
  - Diagonal imbalances in the entry candle: 2 buy vs 0 sell
  - Higher timeframe — range (distributing): 1h close below 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings mixed, 24h net delta -4.2% of volume
  - Location: the level is a higher-timeframe support
  - Location: price is at a discount below the previous-day POC 2.4835
- While open:
  - 2026-06-16 19:50:47 — Stop moved to breakeven + costs (2.3059) after the partial exit
- Held through 5 five-minute reviews without action.
- Exits:
  - 2026-06-16 19:50:47 — **PARTIALLY CLOSE** at 2.3213, qty 2, $0.0376 before fees — First objective reached at 2.3213 (1.06R) — half taken off into the first opposing level
  - 2026-06-16 19:52:30 — **BREAKEVEN STOP** at 2.3045, qty 2, $0.0042 before fees — Price traded through the breakeven stop 2.3059 — the protected remainder was stopped out
- Fees $0.0092 · slippage $0.0028 · funding $0.0000 · **net $0.0326** · balance after $9.4734 · final result: BREAKEVEN STOP

### Trade 73 — NEAR-048 — NEARUSDT LONG — WIN $0.0205
- Setup: Liquidity sweep reversal (evidence score 7.5, needed 7)
- Entry: 2026-06-17 00:10:00 UTC at 2.3115 (decision at the 00:10 candle close)
- Structural invalidation / initial stop: 2.2998 (0.51% away) · first objective 2.3242 · initial take profit 2.3405 — previous-day POC · planned risk/reward 1:2.48
- Position: 4 NEAR = $9.2458 (97.60% of the $9.4734 balance), leverage 1x · planned loss $0.0468 = 0.49% of balance (cut down by the 1x limit; 10% risk would have needed $187.0330)
- Why it was opened:
  - Liquidity: price swept the previous-day value-area low (VAL) at 2.3050 (extreme 2.3020) and the 5m candle closed back above it at 2.3120 — failed breakdown
  - Delta reversal: previous three candles net delta -74859, entry candle delta 54582
  - Stacked buy imbalance (>= 3 consecutive levels at >= 300%) printed in the reversal
  - Price action: engulfing entry candle
  - Higher timeframe — range (distributing): 1h close below 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings falling, 24h net delta -3.6% of volume
  - Location: the level is a higher-timeframe support
  - Location: price is at a discount below the previous-day POC 2.3405
- While open:
  - 2026-06-17 00:38:00 — Stop moved to breakeven + costs (2.3149) after the partial exit
- Held through 8 five-minute reviews without action.
- Exits:
  - 2026-06-17 00:38:00 — **PARTIALLY CLOSE** at 2.3242, qty 2, $0.0256 before fees — First objective reached at 2.3242 (1.09R) — half taken off into the first opposing level
  - 2026-06-17 00:51:41 — **BREAKEVEN STOP** at 2.3135, qty 2, $0.0042 before fees — Price traded through the breakeven stop 2.3149 — the protected remainder was stopped out
- Fees $0.0093 · slippage $0.0028 · funding $0.0000 · **net $0.0205** · balance after $9.4938 · final result: BREAKEVEN STOP

### Trade 74 — PENGU-032 — PENGUUSDT LONG — LOSS -$0.0518
- Setup: Liquidity sweep reversal (evidence score 6.5, needed 6.5)
- Entry: 2026-06-17 10:45:00 UTC at 0.007123 (decision at the 10:45 candle close)
- Structural invalidation / initial stop: 0.007094 (0.42% away) · first objective 0.007161 · initial take profit 0.007197 — previous-day POC · planned risk/reward 1:2.48
- Position: 1331 PENGU = $9.4813 (99.87% of the $9.4938 balance), leverage 1x · planned loss $0.0397 = 0.42% of balance (cut down by the 1x limit; 10% risk would have needed $226.7095)
- Why it was opened:
  - Liquidity: price swept the 15m swing low of 2026-06-17 09:45 at 0.007103 (extreme 0.007101) and the 5m candle closed back above it at 0.007122 — failed breakdown
  - Absorption: the sweep candles carried net selling delta of -11157133 (90% of an average candle's volume) yet price could not stay beyond the level — aggressive sellers trapped
  - Price action: rejection wick is 70% of the sweep candle
  - Higher timeframe aligned — uptrend: 1h close above 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings rising, 24h net delta -3.4% of volume
  - Location: price is at a discount below the previous-day POC 0.007197
- Held through 2 five-minute reviews without action.
- Exits:
  - 2026-06-17 10:56:00 — **STOP LOSS** at 0.007092, qty 1331, -$0.0424 before fees — Price traded through the initial stop 0.007094 — the structural invalidation level was broken
- Fees $0.0095 · slippage $0.0038 · funding $0.0000 · **net -$0.0518** · balance after $9.4420 · final result: STOP LOSS

### Trade 75 — NEAR-049 — NEARUSDT SHORT — LOSS -$0.0648
- Setup: Liquidity sweep reversal (evidence score 7, needed 6.5)
- Entry: 2026-06-17 12:00:00 UTC at 2.2835 (decision at the 12:00 candle close)
- Structural invalidation / initial stop: 2.2966 (0.57% away) · first objective 2.2714 · initial take profit 2.2560 — 15m swing low of 2026-06-15 03:00 · planned risk/reward 1:2.11
- Position: 4 NEAR = $9.1342 (96.74% of the $9.4420 balance), leverage 1x · planned loss $0.0521 = 0.55% of balance (cut down by the 1x limit; 10% risk would have needed $165.4698)
- Why it was opened:
  - Liquidity: price swept the 15m swing high of 2026-06-17 09:45 at 2.2900 (extreme 2.2940) and the 5m candle closed back below it at 2.2840 — failed breakout
  - Delta reversal: previous three candles net delta 41094, entry candle delta -8323
  - Price action: rejection wick is 60% of the sweep candle
  - Exhaustion: price made a higher high than the swing but cumulative delta did not (divergence)
  - Higher timeframe aligned — downtrend: 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings mixed, 24h net delta -5.7% of volume
- Held through 1 five-minute reviews without action.
- Exits:
  - 2026-06-17 12:09:32 — **STOP LOSS** at 2.2975, qty 4, -$0.0557 before fees — Price traded through the initial stop 2.2966 — the structural invalidation level was broken
- Fees $0.0092 · slippage $0.0037 · funding $0.0000 · **net -$0.0648** · balance after $9.3771 · final result: STOP LOSS

### Trade 76 — PENGU-033 — PENGUUSDT LONG — WIN $0.2064
- Setup: Liquidity sweep reversal (evidence score 7.5, needed 7)
- Entry: 2026-06-17 12:45:00 UTC at 0.007080 (decision at the 12:45 candle close)
- Structural invalidation / initial stop: 0.006997 (1.17% away) · first objective 0.007197 · initial take profit 0.007290 — previous-day value-area high (VAH) · planned risk/reward 1:2.52
- Position: 1323 PENGU = $9.3674 (99.90% of the $9.3771 balance), leverage 1x · planned loss $0.1100 = 1.17% of balance (cut down by the 1x limit; 10% risk would have needed $79.8530)
- Why it was opened:
  - Liquidity: price swept the previous-day value-area low (VAL) at 0.007040 (extreme 0.007005) and the 5m candle closed back above it at 0.007080 (2 resting levels taken) — failed breakdown
  - Absorption: the sweep candles carried net selling delta of -31599035 (206% of an average candle's volume) yet price could not stay beyond the level — aggressive sellers trapped
  - Delta reversal: previous three candles net delta -20768047, entry candle delta 3174534
  - Price action: rejection wick is 71% of the sweep candle and engulfing entry candle
  - Higher timeframe — range (distributing): 1h close below 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings mixed, 24h net delta -3.4% of volume
  - Location: the level is a higher-timeframe support
  - Location: price is at a discount below the previous-day POC 0.007197
- While open:
  - 2026-06-17 15:42:21 — Stop moved to breakeven + costs (0.007091) after the partial exit
- Held through 39 five-minute reviews without action.
- Exits:
  - 2026-06-17 15:42:21 — **PARTIALLY CLOSE** at 0.007197, qty 661, $0.0774 before fees — First objective reached at 0.007197 (1.41R) — half taken off into the first opposing level
  - 2026-06-17 16:04:32 — **FULLY CLOSE – TAKE PROFIT** at 0.007290, qty 662, $0.1387 before fees — Target reached: previous-day value-area high (VAH) at 0.007290
- Fees $0.0095 · slippage $0.0019 · funding $0.0002 · **net $0.2064** · balance after $9.5836 · final result: FULLY CLOSE – TAKE PROFIT

### Trade 77 — PENGU-034 — PENGUUSDT SHORT — LOSS -$0.0978
- Setup: Liquidity sweep reversal (evidence score 8, needed 6.5)
- Entry: 2026-06-18 00:55:00 UTC at 0.006928 (decision at the 00:55 candle close)
- Structural invalidation / initial stop: 0.006990 (0.90% away) · first objective 0.006844 · initial take profit 0.006731 — 15m swing low of 2026-06-17 22:00 · planned risk/reward 1:3.15
- Position: 1382 PENGU = $9.5740 (99.90% of the $9.5836 balance), leverage 1x · planned loss $0.0862 = 0.90% of balance (cut down by the 1x limit; 10% risk would have needed $106.4392)
- Why it was opened:
  - Liquidity: price swept the 15m swing high of 2026-06-17 20:45 at 0.006968 (extreme 0.006983) and the 5m candle closed back below it at 0.006929 — failed breakout
  - Absorption: the sweep candles carried net buying delta of 32352025 (272% of an average candle's volume) yet price could not stay beyond the level — aggressive buyers trapped
  - Delta reversal: previous three candles net delta 32750901, entry candle delta -2808789
  - Price action: rejection wick is 55% of the sweep candle and engulfing entry candle
  - Exhaustion: price made a higher high than the swing but cumulative delta did not (divergence)
  - Higher timeframe aligned — downtrend: 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings falling, 24h net delta -3.7% of volume
- Held through 2 five-minute reviews without action.
- Exits:
  - 2026-06-18 01:09:04 — **STOP LOSS** at 0.006991, qty 1382, -$0.0881 before fees — Price traded through the initial stop 0.006990 — the structural invalidation level was broken
- Fees $0.0096 · slippage $0.0038 · funding $0.0000 · **net -$0.0978** · balance after $9.4858 · final result: STOP LOSS

### Trade 78 — PENGU-035 — PENGUUSDT SHORT — WIN $0.0335
- Setup: Liquidity sweep reversal (evidence score 8, needed 6.5)
- Entry: 2026-06-18 09:55:04 UTC at 0.006812 (decision at the 09:55 candle close)
- Structural invalidation / initial stop: 0.006849 (0.56% away) · first objective 0.006772 · initial take profit 0.006690 — 15m swing low of 2026-06-18 05:00 · planned risk/reward 1:3.22
- Position: 1391 PENGU = $9.4750 (99.89% of the $9.4858 balance), leverage 1x · planned loss $0.0526 = 0.55% of balance (cut down by the 1x limit; 10% risk would have needed $170.8773)
- Why it was opened:
  - Liquidity: price swept the 15m swing high of 2026-06-18 08:00 at 0.006834 (extreme 0.006844) and the 5m candle closed back below it at 0.006813 — failed breakout
  - Absorption: the sweep candles carried net buying delta of 2802890 (28% of an average candle's volume) yet price could not stay beyond the level — aggressive buyers trapped
  - Delta reversal: previous three candles net delta 6582046, entry candle delta -2488268
  - Price action: rejection wick is 78% of the sweep candle
  - Exhaustion: price made a higher high than the swing but cumulative delta did not (divergence)
  - Higher timeframe aligned — downtrend: 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings falling, 24h net delta -2.5% of volume
- While open:
  - 2026-06-18 10:07:48 — Stop moved to breakeven + costs (0.006801) after the partial exit
  - 2026-06-18 11:45:00 — Stop trailed behind the new confirmed 15m swing high 0.006782 → 0.006788
  - 2026-06-18 12:05:00 — Stop trailed behind the new confirmed 15m swing high 0.006782 → 0.006788
  - 2026-06-18 12:10:00 — Stop trailed behind the new confirmed 15m swing high 0.006782 → 0.006788
  - 2026-06-18 12:15:00 — Stop trailed behind the new confirmed 15m swing high 0.006782 → 0.006788
- Held through 31 five-minute reviews without action.
- Exits:
  - 2026-06-18 10:07:48 — **PARTIALLY CLOSE** at 0.006772, qty 695, $0.0275 before fees — First objective reached at 0.006772 (1.05R) — half taken off into the first opposing level
  - 2026-06-18 12:30:02 — **TRAILING STOP** at 0.006789, qty 696, $0.0155 before fees — Price traded through the trailing stop 0.006788 — the protected remainder was stopped out
- Fees $0.0095 · slippage $0.0028 · funding $0.0001 · **net $0.0335** · balance after $9.5193 · final result: TRAILING STOP

### Trade 79 — NEAR-051 — NEARUSDT SHORT — LOSS -$0.0605
- Setup: Liquidity sweep reversal (evidence score 7, needed 6.5)
- Entry: 2026-06-18 12:35:01 UTC at 2.2316 (decision at the 12:35 candle close)
- Structural invalidation / initial stop: 2.2437 (0.54% away) · first objective 2.2203 · initial take profit 2.1840 — 15m swing low of 2026-06-18 11:15 · planned risk/reward 1:3.91
- Position: 4 NEAR = $8.9262 (93.77% of the $9.5193 balance), leverage 1x · planned loss $0.0486 = 0.51% of balance (cut down by the 1x limit; 10% risk would have needed $174.7558)
- Why it was opened:
  - Liquidity: price swept the 1h swing high of 2026-06-18 09:00 at 2.2370 (extreme 2.2410) and the 5m candle closed back below it at 2.2320 (3 resting levels taken) — failed breakout
  - Delta reversal: previous three candles net delta 267083, entry candle delta -27046
  - Exhaustion: price made a higher high than the swing but cumulative delta did not (divergence)
  - Higher timeframe aligned — downtrend: 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings falling, 24h net delta -5.1% of volume
  - Location: the level is a higher-timeframe resistance
- Held through 0 five-minute reviews without action.
- Exits:
  - 2026-06-18 12:36:18 — **STOP LOSS** at 2.2444, qty 4, -$0.0516 before fees — Price traded through the initial stop 2.2437 — the structural invalidation level was broken
- Fees $0.0090 · slippage $0.0036 · funding $0.0000 · **net -$0.0605** · balance after $9.4587 · final result: STOP LOSS

### Trade 80 — PENGU-036 — PENGUUSDT SHORT — LOSS -$0.0663
- Setup: Liquidity sweep reversal (evidence score 7, needed 6.5)
- Entry: 2026-06-18 12:40:00 UTC at 0.006765 (decision at the 12:40 candle close)
- Structural invalidation / initial stop: 0.006804 (0.58% away) · first objective 0.006700 · initial take profit 0.006682 — 5-day composite POC · planned risk/reward 1:2.10
- Position: 1396 PENGU = $9.4434 (99.84% of the $9.4587 balance), leverage 1x · planned loss $0.0547 = 0.58% of balance (cut down by the 1x limit; 10% risk would have needed $163.1958)
- Why it was opened:
  - Liquidity: price swept the 15m swing high of 2026-06-18 11:00 at 0.006782 (extreme 0.006798) and the 5m candle closed back below it at 0.006765 — failed breakout
  - Absorption: the sweep candles carried net buying delta of 4798609 (38% of an average candle's volume) yet price could not stay beyond the level — aggressive buyers trapped
  - Delta reversal: previous three candles net delta 22959144, entry candle delta -3894457
  - Price action: rejection wick is 65% of the sweep candle
  - Higher timeframe aligned — downtrend: 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings falling, 24h net delta -3.2% of volume
- Held through 1 five-minute reviews without action.
- Exits:
  - 2026-06-18 12:46:48 — **STOP LOSS** at 0.006805, qty 1396, -$0.0568 before fees — Price traded through the initial stop 0.006804 — the structural invalidation level was broken
- Fees $0.0095 · slippage $0.0038 · funding $0.0000 · **net -$0.0663** · balance after $9.3924 · final result: STOP LOSS

### Trade 81 — NEAR-052 — NEARUSDT LONG — LOSS -$0.0321
- Setup: Liquidity sweep reversal (evidence score 7, needed 7)
- Entry: 2026-06-18 17:35:00 UTC at 2.1724 (decision at the 17:35 candle close)
- Structural invalidation / initial stop: 2.1204 (2.39% away) · first objective 2.2216 · initial take profit 2.2920 — 15m swing high of 2026-06-18 14:15 · planned risk/reward 1:2.30
- Position: 4 NEAR = $8.6897 (92.52% of the $9.3924 balance), leverage 1x · planned loss $0.2080 = 2.21% of balance (cut down by the 1x limit; 10% risk would have needed $39.2324)
- Why it was opened:
  - Liquidity: price swept the 1h swing low of 2026-06-18 05:00 at 2.1480 (extreme 2.1260) and the 5m candle closed back above it at 2.1710 (3 resting levels taken) — failed breakdown
  - Absorption: the sweep candles carried net selling delta of -411117 (52% of an average candle's volume) yet price could not stay beyond the level — aggressive sellers trapped
  - Delta reversal: previous three candles net delta -438437, entry candle delta 528253
  - Diagonal imbalances in the entry candle: 3 buy vs 0 sell
  - Higher timeframe — range (distributing): 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings rising, 24h net delta -5.2% of volume
  - Location: the level is a higher-timeframe support
  - Location: price is at a discount below the previous-day POC 2.3205
- Held through 17 five-minute reviews without action.
- Exits:
  - 2026-06-18 19:05:01 — **CLOSE EARLY – THESIS INVALIDATED** at 2.1666, qty 4, -$0.0235 before fees — Momentum exhaustion: 90 minutes after entry the best progress was 0.36R — no displacement followed the order-flow signal
- Fees $0.0087 · slippage $0.0035 · funding $0.0000 · **net -$0.0321** · balance after $9.3603 · final result: CLOSE EARLY – THESIS INVALIDATED

### Trade 82 — NEAR-053 — NEARUSDT SHORT — LOSS -$0.0565
- Setup: Liquidity sweep reversal (evidence score 7, needed 6.5)
- Entry: 2026-06-18 23:35:00 UTC at 2.2186 (decision at the 23:35 candle close)
- Structural invalidation / initial stop: 2.2299 (0.51% away) · first objective 2.2081 · initial take profit 2.1862 — measured 3R objective (no structural level between 2R and 5R) · planned risk/reward 1:2.84
- Position: 4 NEAR = $8.8742 (94.81% of the $9.3603 balance), leverage 1x · planned loss $0.0455 = 0.49% of balance (cut down by the 1x limit; 10% risk would have needed $182.5880)
- Why it was opened:
  - Liquidity: price swept the 15m swing high of 2026-06-18 22:45 at 2.2230 (extreme 2.2270) and the 5m candle closed back below it at 2.2190 — failed breakout
  - Delta reversal: previous three candles net delta 293723, entry candle delta -82396
  - Price action: rejection wick is 62% of the sweep candle
  - Exhaustion: price made a higher high than the swing but cumulative delta did not (divergence)
  - Higher timeframe aligned — downtrend: 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings falling, 24h net delta -3.8% of volume
- Held through 0 five-minute reviews without action.
- Exits:
  - 2026-06-18 23:37:00 — **STOP LOSS** at 2.2304, qty 4, -$0.0476 before fees — Price traded through the initial stop 2.2299 — the structural invalidation level was broken
- Fees $0.0089 · slippage $0.0036 · funding $0.0000 · **net -$0.0565** · balance after $9.3038 · final result: STOP LOSS

### Trade 83 — NEAR-054 — NEARUSDT LONG — LOSS -$0.1159
- Setup: Liquidity sweep reversal (evidence score 7, needed 7)
- Entry: 2026-06-19 03:25:00 UTC at 2.1454 (decision at the 03:25 candle close)
- Structural invalidation / initial stop: 2.0977 (2.22% away) · first objective 2.2105 · initial take profit 2.2540 — 15m swing high of 2026-06-19 00:45 · planned risk/reward 1:2.28
- Position: 4 NEAR = $8.5817 (92.24% of the $9.3038 balance), leverage 1x · planned loss $0.1909 = 2.05% of balance (cut down by the 1x limit; 10% risk would have needed $41.8312)
- Why it was opened:
  - Liquidity: price swept the 1h swing low of 2026-06-18 17:00 at 2.1260 (extreme 2.1020) and the 5m candle closed back above it at 2.1440 (3 resting levels taken) — failed breakdown
  - Absorption: the sweep candles carried net selling delta of -915175 (454% of an average candle's volume) yet price could not stay beyond the level — aggressive sellers trapped
  - Delta reversal: previous three candles net delta -2012021, entry candle delta 897703
  - Diagonal imbalances in the entry candle: 3 buy vs 1 sell
  - Higher timeframe — range (distributing): 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings rising, 24h net delta -3.1% of volume
  - Location: the level is a higher-timeframe support
  - Location: price is at a discount below the previous-day POC 2.2105
- Held through 7 five-minute reviews without action.
- Exits:
  - 2026-06-19 04:05:00 — **CLOSE EARLY – THESIS INVALIDATED** at 2.1186, qty 4, -$0.1074 before fees — 5m candle closed at 2.1190, back beyond the 1h swing low of 2026-06-18 17:00 (2.1260) with delta -78285 — the rejection that justified the trade failed (price accepted beyond the level)
- Fees $0.0085 · slippage $0.0034 · funding $0.0000 · **net -$0.1159** · balance after $9.1879 · final result: CLOSE EARLY – THESIS INVALIDATED

### Trade 84 — PENGU-037 — PENGUUSDT SHORT — WIN $0.0459
- Setup: Trend pullback continuation (evidence score 7, needed 7)
- Entry: 2026-06-19 04:25:00 UTC at 0.006501 (decision at the 04:25 candle close)
- Structural invalidation / initial stop: 0.006573 (1.11% away) · first objective 0.006431 · initial take profit 0.006225 — 15m swing low of 2026-06-19 03:15 · planned risk/reward 1:3.82
- Position: 1411 PENGU = $9.1725 (99.83% of the $9.1879 balance), leverage 1x · planned loss $0.1020 = 1.11% of balance (cut down by the 1x limit; 10% risk would have needed $82.6534)
- Why it was opened:
  - Higher timeframe aligned — downtrend: 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings falling, 24h net delta -8.4% of volume
  - Location: pullback into the previous-day VAL (acceptance below value) at 0.006565 (extreme 0.006562), close back below at 0.006502; confluence of 2 supports
  - Delta reversal: pullback candles net delta 23350740, entry candle delta -6717245
  - Price action: momentum-shift candle closed beyond the prior candle's low
- While open:
  - 2026-06-19 04:56:06 — Stop moved to breakeven + costs (0.006491) after the partial exit
- Held through 8 five-minute reviews without action.
- Exits:
  - 2026-06-19 04:56:06 — **PARTIALLY CLOSE** at 0.006431, qty 705, $0.0491 before fees — First objective reached at 0.006431 (0.96R) — half taken off into the first opposing level
  - 2026-06-19 05:08:43 — **BREAKEVEN STOP** at 0.006492, qty 706, $0.0059 before fees — Price traded through the breakeven stop 0.006491 — the protected remainder was stopped out
- Fees $0.0091 · slippage $0.0028 · funding $0.0000 · **net $0.0459** · balance after $9.2338 · final result: BREAKEVEN STOP

### Trade 85 — NEAR-055 — NEARUSDT SHORT — WIN $0.0287
- Setup: Liquidity sweep reversal (evidence score 7, needed 6.5)
- Entry: 2026-06-19 07:05:00 UTC at 2.1386 (decision at the 07:05 candle close)
- Structural invalidation / initial stop: 2.1560 (0.82% away) · first objective 2.1220 · initial take profit 2.0930 — 15m swing low of 2026-06-19 04:45 · planned risk/reward 1:2.61
- Position: 4 NEAR = $8.5543 (92.64% of the $9.2338 balance), leverage 1x · planned loss $0.0699 = 0.76% of balance (cut down by the 1x limit; 10% risk would have needed $113.0068)
- Why it was opened:
  - Liquidity: price swept the 15m swing high of 2026-06-19 04:15 at 2.1490 (extreme 2.1530) and the 5m candle closed back below it at 2.1390 — failed breakout
  - Delta reversal: previous three candles net delta 37915, entry candle delta -24200
  - Price action: engulfing entry candle
  - Exhaustion: price made a higher high than the swing but cumulative delta did not (divergence)
  - Higher timeframe aligned — downtrend: 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings mixed, 24h net delta -3.9% of volume
- While open:
  - 2026-06-19 07:35:41 — Stop moved to breakeven + costs (2.1354) after the partial exit
- Held through 18 five-minute reviews without action.
- Exits:
  - 2026-06-19 07:35:41 — **PARTIALLY CLOSE** at 2.1220, qty 2, $0.0332 before fees — First objective reached at 2.1220 (0.95R) — half taken off into the first opposing level
  - 2026-06-19 08:37:14 — **BREAKEVEN STOP** at 2.1364, qty 2, $0.0043 before fees — Price traded through the breakeven stop 2.1354 — the protected remainder was stopped out
- Fees $0.0085 · slippage $0.0026 · funding $0.0003 · **net $0.0287** · balance after $9.2625 · final result: BREAKEVEN STOP

### Trade 86 — NEAR-056 — NEARUSDT SHORT — LOSS -$0.0561
- Setup: Trend pullback continuation (evidence score 7, needed 7)
- Entry: 2026-06-19 14:05:01 UTC at 2.1576 (decision at the 14:05 candle close)
- Structural invalidation / initial stop: 2.1812 (1.10% away) · first objective 2.1348 · initial take profit 2.0830 — 15m swing low of 2026-06-19 12:15 · planned risk/reward 1:3.15
- Position: 4 NEAR = $8.6303 (93.17% of the $9.2625 balance), leverage 1x · planned loss $0.0946 = 1.02% of balance (cut down by the 1x limit; 10% risk would have needed $84.4624)
- Why it was opened:
  - Higher timeframe aligned — downtrend: 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings falling, 24h net delta -4.6% of volume
  - Location: pullback into the previous-day VAL (acceptance below value) at 2.1640 (extreme 2.1780), close back below at 2.1580
  - Delta reversal: pullback candles net delta 163723, entry candle delta -63713
  - Absorption: candles testing the level carried net delta 206276 against the trend but the level held
  - Price action: momentum-shift candle closed beyond the prior candle's low
- Held through 4 five-minute reviews without action.
- Exits:
  - 2026-06-19 14:30:00 — **CLOSE EARLY – THESIS INVALIDATED** at 2.1694, qty 4, -$0.0475 before fees — 5m candle closed at 2.1690, back beyond the previous-day VAL (acceptance below value) (2.1640) with delta 102694 — the rejection that justified the trade failed (price accepted beyond the level)
- Fees $0.0087 · slippage $0.0035 · funding $0.0000 · **net -$0.0561** · balance after $9.2064 · final result: CLOSE EARLY – THESIS INVALIDATED

### Trade 87 — PENGU-038 — PENGUUSDT SHORT — LOSS -$0.0492
- Setup: Liquidity sweep reversal (evidence score 8, needed 6.5)
- Entry: 2026-06-19 17:45:00 UTC at 0.006591 (decision at the 17:45 candle close)
- Structural invalidation / initial stop: 0.006617 (0.40% away) · first objective 0.006565 · initial take profit 0.006501 — 15m swing low of 2026-06-19 16:45 · planned risk/reward 1:3.37
- Position: 1395 PENGU = $9.1940 (99.87% of the $9.2064 balance), leverage 1x · planned loss $0.0371 = 0.40% of balance (cut down by the 1x limit; 10% risk would have needed $228.2658)
- Why it was opened:
  - Liquidity: price swept the 1h swing high of 2026-06-19 13:00 at 0.006610 (extreme 0.006611) and the 5m candle closed back below it at 0.006593 (3 resting levels taken) — failed breakout
  - Absorption: the sweep candles carried net buying delta of 11403294 (90% of an average candle's volume) yet price could not stay beyond the level — aggressive buyers trapped
  - Price action: rejection wick is 51% of the sweep candle
  - Exhaustion: price made a higher high than the swing but cumulative delta did not (divergence)
  - Higher timeframe aligned — downtrend: 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings falling, 24h net delta -9.0% of volume
  - Location: the level is a higher-timeframe resistance
- Held through 0 five-minute reviews without action.
- Exits:
  - 2026-06-19 17:48:25 — **STOP LOSS** at 0.006619, qty 1395, -$0.0400 before fees — Price traded through the initial stop 0.006617 — the structural invalidation level was broken
- Fees $0.0092 · slippage $0.0037 · funding $0.0000 · **net -$0.0492** · balance after $9.1572 · final result: STOP LOSS

### Trade 88 — PENGU-039 — PENGUUSDT SHORT — LOSS -$0.0459
- Setup: Liquidity sweep reversal (evidence score 9, needed 7)
- Entry: 2026-06-20 00:05:00 UTC at 0.006634 (decision at the 00:05 candle close)
- Structural invalidation / initial stop: 0.006669 (0.54% away) · first objective 0.006593 · initial take profit 0.006545 — 15m swing low of 2026-06-19 21:45 · planned risk/reward 1:2.49
- Position: 1379 PENGU = $9.1478 (99.90% of the $9.1572 balance), leverage 1x · planned loss $0.0491 = 0.54% of balance (cut down by the 1x limit; 10% risk would have needed $170.4632)
- Why it was opened:
  - Liquidity: price swept the 1h swing high of 2026-06-19 17:00 at 0.006642 (extreme 0.006664) and the 5m candle closed back below it at 0.006636 (2 resting levels taken) — failed breakout
  - Absorption: the sweep candles carried net buying delta of 3848767 (59% of an average candle's volume) yet price could not stay beyond the level — aggressive buyers trapped
  - Delta reversal: previous three candles net delta 5214500, entry candle delta -2338334
  - Price action: rejection wick is 63% of the sweep candle
  - Exhaustion: price made a higher high than the swing but cumulative delta did not (divergence)
  - Higher timeframe — range (distributing): 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings rising, 24h net delta -10.2% of volume
  - Location: the level is a higher-timeframe resistance
  - Location: price is at a premium above the previous-day POC 0.006472
- Held through 3 five-minute reviews without action.
- Exits:
  - 2026-06-20 00:25:00 — **CLOSE EARLY – THESIS INVALIDATED** at 0.006660, qty 1379, -$0.0368 before fees — 5m candle closed at 0.006659, back beyond the 1h swing high of 2026-06-19 17:00 (0.006642) with delta 574592 — the rejection that justified the trade failed (price accepted beyond the level)
- Fees $0.0092 · slippage $0.0037 · funding $0.0000 · **net -$0.0459** · balance after $9.1113 · final result: CLOSE EARLY – THESIS INVALIDATED

### Trade 89 — NEAR-058 — NEARUSDT SHORT — LOSS -$0.0481
- Setup: Liquidity sweep reversal (evidence score 8.5, needed 6.5)
- Entry: 2026-06-20 01:25:00 UTC at 2.1586 (decision at the 01:25 candle close)
- Structural invalidation / initial stop: 2.1723 (0.63% away) · first objective 2.1457 · initial take profit 2.1305 — previous-day POC · planned risk/reward 1:2.05
- Position: 4 NEAR = $8.6343 (94.76% of the $9.1113 balance), leverage 1x · planned loss $0.0548 = 0.60% of balance (cut down by the 1x limit; 10% risk would have needed $143.6870)
- Why it was opened:
  - Liquidity: price swept the previous-day value-area high (VAH) at 2.1610 (extreme 2.1700) and the 5m candle closed back below it at 2.1590 — failed breakout
  - Absorption: the sweep candles carried net buying delta of 124566 (41% of an average candle's volume) yet price could not stay beyond the level — aggressive buyers trapped
  - Delta reversal: previous three candles net delta 43107, entry candle delta -287
  - Price action: rejection wick is 73% of the sweep candle
  - Higher timeframe aligned — downtrend: 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings mixed, 24h net delta -6.2% of volume
  - Location: the level is a higher-timeframe resistance
  - Location: price is at a premium above the previous-day POC 2.1305
- Held through 1 five-minute reviews without action.
- Exits:
  - 2026-06-20 01:35:00 — **CLOSE EARLY – THESIS INVALIDATED** at 2.1684, qty 4, -$0.0395 before fees — 5m candle closed at 2.1690, back beyond the previous-day value-area high (VAH) (2.1610) with delta 8147 — the rejection that justified the trade failed (price accepted beyond the level)
- Fees $0.0087 · slippage $0.0035 · funding $0.0000 · **net -$0.0481** · balance after $9.0632 · final result: CLOSE EARLY – THESIS INVALIDATED

### Trade 90 — PENGU-040 — PENGUUSDT SHORT — WIN $0.0146
- Setup: Liquidity sweep reversal (evidence score 7, needed 7)
- Entry: 2026-06-20 05:15:00 UTC at 0.006789 (decision at the 05:15 candle close)
- Structural invalidation / initial stop: 0.006820 (0.47% away) · first objective 0.006762 · initial take profit 0.006703 — measured 3R objective (no structural level between 2R and 5R) · planned risk/reward 1:2.70
- Position: 1333 PENGU = $9.0493 (99.85% of the $9.0632 balance), leverage 1x · planned loss $0.0424 = 0.47% of balance (cut down by the 1x limit; 10% risk would have needed $193.2587)
- Why it was opened:
  - Liquidity: price swept the 1h swing high of 2026-06-19 02:00 at 0.006793 (extreme 0.006814) and the 5m candle closed back below it at 0.006791 (5 resting levels taken) — failed breakout
  - Absorption: the sweep candles carried net buying delta of 14048678 (134% of an average candle's volume) yet price could not stay beyond the level — aggressive buyers trapped
  - Exhaustion: price made a higher high than the swing but cumulative delta did not (divergence)
  - Higher timeframe — range (distributing): 1h close above 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings rising, 24h net delta -3.8% of volume
  - Location: the level is a higher-timeframe resistance
  - Location: price is at a premium above the previous-day POC 0.006472
- While open:
  - 2026-06-20 05:20:33 — Stop moved to breakeven + costs (0.006778) after the partial exit
- Held through 13 five-minute reviews without action.
- Exits:
  - 2026-06-20 05:20:33 — **PARTIALLY CLOSE** at 0.006762, qty 666, $0.0181 before fees — First objective reached at 0.006762 (0.85R) — half taken off into the first opposing level
  - 2026-06-20 06:21:21 — **BREAKEVEN STOP** at 0.006780, qty 667, $0.0055 before fees — Price traded through the breakeven stop 0.006778 — the protected remainder was stopped out
- Fees $0.0090 · slippage $0.0027 · funding $0.0000 · **net $0.0146** · balance after $9.0777 · final result: BREAKEVEN STOP

### Trade 91 — NEAR-060 — NEARUSDT SHORT — WIN $0.0463
- Setup: Liquidity sweep reversal (evidence score 6.5, needed 6.5)
- Entry: 2026-06-20 13:15:02 UTC at 2.1496 (decision at the 13:15 candle close)
- Structural invalidation / initial stop: 2.1588 (0.43% away) · first objective 2.1412 · initial take profit 2.1305 — previous-day POC · planned risk/reward 1:2.06
- Position: 4 NEAR = $8.5983 (94.72% of the $9.0777 balance), leverage 1x · planned loss $0.0370 = 0.41% of balance (cut down by the 1x limit; 10% risk would have needed $210.9923)
- Why it was opened:
  - Liquidity: price swept the 15m swing high of 2026-06-20 12:15 at 2.1510 (extreme 2.1570) and the 5m candle closed back below it at 2.1500 — failed breakout
  - Delta reversal: previous three candles net delta 347639, entry candle delta -34555
  - Price action: rejection wick is 71% of the sweep candle
  - Higher timeframe aligned — downtrend: 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings falling, 24h net delta -1.1% of volume
  - Location: price is at a premium above the previous-day POC 2.1305
- While open:
  - 2026-06-20 13:21:43 — Stop moved to breakeven + costs (2.1463) after the partial exit
- Held through 1 five-minute reviews without action.
- Exits:
  - 2026-06-20 13:21:43 — **PARTIALLY CLOSE** at 2.1412, qty 2, $0.0168 before fees — First objective reached at 2.1412 (0.91R) — half taken off into the first opposing level
  - 2026-06-20 13:24:11 — **FULLY CLOSE – TAKE PROFIT** at 2.1305, qty 2, $0.0381 before fees — Target reached: previous-day POC at 2.1305
- Fees $0.0086 · slippage $0.0017 · funding $0.0000 · **net $0.0463** · balance after $9.1241 · final result: FULLY CLOSE – TAKE PROFIT

### Trade 92 — PENGU-041 — PENGUUSDT LONG — WIN $0.1055
- Setup: Liquidity sweep reversal (evidence score 7, needed 7)
- Entry: 2026-06-20 14:20:00 UTC at 0.006622 (decision at the 14:20 candle close)
- Structural invalidation / initial stop: 0.006572 (0.76% away) · first objective 0.006670 · initial take profit 0.006741 — 15m swing high of 2026-06-20 12:45 · planned risk/reward 1:2.34
- Position: 1376 PENGU = $9.1123 (99.87% of the $9.1241 balance), leverage 1x · planned loss $0.0697 = 0.76% of balance (cut down by the 1x limit; 10% risk would have needed $119.3500)
- Why it was opened:
  - Liquidity: price swept the 1h swing low of 2026-06-20 02:00 at 0.006599 (extreme 0.006578) and the 5m candle closed back above it at 0.006621 (3 resting levels taken) — failed breakdown
  - Absorption: the sweep candles carried net selling delta of -16123825 (101% of an average candle's volume) yet price could not stay beyond the level — aggressive sellers trapped
  - Delta reversal: previous three candles net delta -24464700, entry candle delta 2120944
  - Price action: engulfing entry candle
  - Higher timeframe — range (distributing): 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close above 4h EMA20, 1h swings rising, 24h net delta -6.1% of volume
  - Location: the level is a higher-timeframe support
- While open:
  - 2026-06-20 14:45:45 — Stop moved to breakeven + costs (0.006632) after the partial exit
- Held through 5 five-minute reviews without action.
- Exits:
  - 2026-06-20 14:45:45 — **PARTIALLY CLOSE** at 0.006670, qty 688, $0.0330 before fees — First objective reached at 0.006670 (0.95R) — half taken off into the first opposing level
  - 2026-06-20 14:46:32 — **FULLY CLOSE – TAKE PROFIT** at 0.006741, qty 688, $0.0816 before fees — Target reached: 15m swing high of 2026-06-20 12:45 at 0.006741
- Fees $0.0092 · slippage $0.0018 · funding $0.0000 · **net $0.1055** · balance after $9.2296 · final result: FULLY CLOSE – TAKE PROFIT

### Trade 93 — NEAR-061 — NEARUSDT SHORT — LOSS -$0.0241
- Setup: Liquidity sweep reversal (evidence score 7.5, needed 6.5)
- Entry: 2026-06-20 14:50:00 UTC at 2.1546 (decision at the 14:50 candle close)
- Structural invalidation / initial stop: 2.1702 (0.73% away) · first objective 2.1305 · initial take profit 2.1050 — previous-day value-area low (VAL) · planned risk/reward 1:3.17
- Position: 4 NEAR = $8.6183 (93.38% of the $9.2296 balance), leverage 1x · planned loss $0.0625 = 0.68% of balance (cut down by the 1x limit; 10% risk would have needed $127.2359)
- Why it was opened:
  - Liquidity: price swept the 1h swing high of 2026-06-20 10:00 at 2.1580 (extreme 2.1670) and the 5m candle closed back below it at 2.1560 (3 resting levels taken) — failed breakout
  - Absorption: the sweep candles carried net buying delta of 160005 (37% of an average candle's volume) yet price could not stay beyond the level — aggressive buyers trapped
  - Exhaustion: price made a higher high than the swing but cumulative delta did not (divergence)
  - Higher timeframe aligned — downtrend: 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings falling, 24h net delta -2.6% of volume
  - Location: the level is a higher-timeframe resistance
  - Location: price is at a premium above the previous-day POC 2.1305
- Held through 2 five-minute reviews without action.
- Exits:
  - 2026-06-20 15:05:00 — **CLOSE EARLY – THESIS INVALIDATED** at 2.1584, qty 4, -$0.0155 before fees — 5m candle closed at 2.1590, back beyond the 1h swing high of 2026-06-20 10:00 (2.1580) with delta 121080 — the rejection that justified the trade failed (price accepted beyond the level)
- Fees $0.0086 · slippage $0.0035 · funding $0.0000 · **net -$0.0241** · balance after $9.2055 · final result: CLOSE EARLY – THESIS INVALIDATED

### Trade 94 — NEAR-062 — NEARUSDT SHORT — WIN $0.0112
- Setup: Liquidity sweep reversal (evidence score 7.5, needed 6.5)
- Entry: 2026-06-20 16:45:00 UTC at 2.1886 (decision at the 16:45 candle close)
- Structural invalidation / initial stop: 2.1973 (0.40% away) · first objective 2.1807 · initial take profit 2.1641 — measured 3R objective (no structural level between 2R and 5R) · planned risk/reward 1:2.80
- Position: 4 NEAR = $8.7542 (95.10% of the $9.2055 balance), leverage 1x · planned loss $0.0349 = 0.38% of balance (cut down by the 1x limit; 10% risk would have needed $230.7348)
- Why it was opened:
  - Liquidity: price swept the 1h swing high of 2026-06-20 05:00 at 2.1920 (extreme 2.1940) and the 5m candle closed back below it at 2.1890 (2 resting levels taken) — failed breakout
  - Absorption: the sweep candles carried net buying delta of 136184 (47% of an average candle's volume) yet price could not stay beyond the level — aggressive buyers trapped
  - Exhaustion: price made a higher high than the swing but cumulative delta did not (divergence)
  - Higher timeframe aligned — downtrend: 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings falling, 24h net delta -3.7% of volume
  - Location: the level is a higher-timeframe resistance
  - Location: price is at a premium above the previous-day POC 2.1305
- While open:
  - 2026-06-20 16:47:53 — Stop moved to breakeven + costs (2.1853) after the partial exit
- Held through 0 five-minute reviews without action.
- Exits:
  - 2026-06-20 16:47:53 — **PARTIALLY CLOSE** at 2.1807, qty 2, $0.0157 before fees — First objective reached at 2.1807 (0.90R) — half taken off into the first opposing level
  - 2026-06-20 16:48:50 — **BREAKEVEN STOP** at 2.1864, qty 2, $0.0043 before fees — Price traded through the breakeven stop 2.1853 — the protected remainder was stopped out
- Fees $0.0087 · slippage $0.0026 · funding $0.0000 · **net $0.0112** · balance after $9.2167 · final result: BREAKEVEN STOP

### Trade 95 — NEAR-063 — NEARUSDT SHORT — WIN $0.0636
- Setup: Liquidity sweep reversal (evidence score 7.5, needed 6.5)
- Entry: 2026-06-20 16:50:00 UTC at 2.1876 (decision at the 16:50 candle close)
- Structural invalidation / initial stop: 2.1973 (0.44% away) · first objective 2.1787 · initial take profit 2.1602 — measured 3R objective (no structural level between 2R and 5R) · planned risk/reward 1:2.82
- Position: 4 NEAR = $8.7502 (94.94% of the $9.2167 balance), leverage 1x · planned loss $0.0388 = 0.42% of balance (cut down by the 1x limit; 10% risk would have needed $208.0169)
- Why it was opened:
  - Liquidity: price swept the 15m swing high of 2026-06-20 05:00 at 2.1920 (extreme 2.1940) and the 5m candle closed back below it at 2.1880 — failed breakout
  - Absorption: the sweep candles carried net buying delta of 136184 (48% of an average candle's volume) yet price could not stay beyond the level — aggressive buyers trapped
  - Delta reversal: previous three candles net delta 121741, entry candle delta -55361
  - Exhaustion: price made a higher high than the swing but cumulative delta did not (divergence)
  - Higher timeframe aligned — downtrend: 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings falling, 24h net delta -3.7% of volume
  - Location: price is at a premium above the previous-day POC 2.1305
- While open:
  - 2026-06-20 17:05:19 — Stop moved to breakeven + costs (2.1843) after the partial exit
- Held through 6 five-minute reviews without action.
- Exits:
  - 2026-06-20 17:05:19 — **PARTIALLY CLOSE** at 2.1787, qty 2, $0.0176 before fees — First objective reached at 2.1787 (0.91R) — half taken off into the first opposing level
  - 2026-06-20 17:21:17 — **FULLY CLOSE – TAKE PROFIT** at 2.1602, qty 2, $0.0547 before fees — Target reached: measured 3R objective (no structural level between 2R and 5R) at 2.1602
- Fees $0.0087 · slippage $0.0018 · funding $0.0000 · **net $0.0636** · balance after $9.2803 · final result: FULLY CLOSE – TAKE PROFIT

### Trade 96 — NEAR-064 — NEARUSDT SHORT — WIN $0.0106
- Setup: Liquidity sweep reversal (evidence score 7.5, needed 7)
- Entry: 2026-06-21 03:05:01 UTC at 2.1736 (decision at the 03:05 candle close)
- Structural invalidation / initial stop: 2.1820 (0.39% away) · first objective 2.1660 · initial take profit 2.1550 — 15m swing low of 2026-06-20 21:30 · planned risk/reward 1:2.21
- Position: 4 NEAR = $8.6943 (93.69% of the $9.2803 balance), leverage 1x · planned loss $0.0336 = 0.36% of balance (cut down by the 1x limit; 10% risk would have needed $240.0238)
- Why it was opened:
  - Liquidity: price swept the previous-day value-area high (VAH) at 2.1780 (extreme 2.1800) and the 5m candle closed back below it at 2.1740 — failed breakout
  - Absorption: the sweep candles carried net buying delta of 39138 (33% of an average candle's volume) yet price could not stay beyond the level — aggressive buyers trapped
  - Delta reversal: previous three candles net delta 58059, entry candle delta -383
  - Price action: rejection wick is 57% of the sweep candle
  - Higher timeframe — range (balanced): 1h close above 1h EMA50, 1h EMA20 below EMA50, 4h close above 4h EMA20, 1h swings rising, 24h net delta -1.6% of volume
  - Location: the level is a higher-timeframe resistance
  - Location: price is at a premium above the previous-day POC 2.1505
- While open:
  - 2026-06-21 03:07:09 — Stop moved to breakeven + costs (2.1703) after the partial exit
- Held through 1 five-minute reviews without action.
- Exits:
  - 2026-06-21 03:07:09 — **PARTIALLY CLOSE** at 2.1660, qty 2, $0.0151 before fees — First objective reached at 2.1660 (0.90R) — half taken off into the first opposing level
  - 2026-06-21 03:10:04 — **BREAKEVEN STOP** at 2.1714, qty 2, $0.0043 before fees — Price traded through the breakeven stop 2.1703 — the protected remainder was stopped out
- Fees $0.0087 · slippage $0.0026 · funding $0.0000 · **net $0.0106** · balance after $9.2909 · final result: BREAKEVEN STOP

### Trade 97 — NEAR-065 — NEARUSDT LONG — WIN $0.0441
- Setup: Liquidity sweep reversal (evidence score 7, needed 6.5)
- Entry: 2026-06-21 07:30:01 UTC at 2.2154 (decision at the 07:30 candle close)
- Structural invalidation / initial stop: 2.2046 (0.49% away) · first objective 2.2234 · initial take profit 2.2340 — 15m swing high of 2026-06-19 02:00 · planned risk/reward 1:1.72
- Position: 4 NEAR = $8.8618 (95.38% of the $9.2909 balance), leverage 1x · planned loss $0.0432 = 0.47% of balance (cut down by the 1x limit; 10% risk would have needed $190.5197)
- Why it was opened:
  - Liquidity: price swept the 15m swing low of 2026-06-21 06:30 at 2.2080 (extreme 2.2070) and the 5m candle closed back above it at 2.2140 — failed breakdown
  - Absorption: the sweep candles carried net selling delta of -63103 (47% of an average candle's volume) yet price could not stay beyond the level — aggressive sellers trapped
  - Delta reversal: previous three candles net delta -52131, entry candle delta 1835
  - Exhaustion: price made a lower low than the swing but cumulative delta did not (divergence)
  - Higher timeframe aligned — uptrend: 1h close above 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings rising, 24h net delta -1.2% of volume
- While open:
  - 2026-06-21 07:31:05 — Stop moved to breakeven + costs (2.2188) after the partial exit
- Held through 1 five-minute reviews without action.
- Exits:
  - 2026-06-21 07:31:05 — **PARTIALLY CLOSE** at 2.2234, qty 2, $0.0158 before fees — First objective reached at 2.2234 (0.73R) — half taken off into the first opposing level
  - 2026-06-21 07:39:04 — **FULLY CLOSE – TAKE PROFIT** at 2.2340, qty 2, $0.0371 before fees — Target reached: 15m swing high of 2026-06-19 02:00 at 2.2340
- Fees $0.0089 · slippage $0.0018 · funding $0.0000 · **net $0.0441** · balance after $9.3350 · final result: FULLY CLOSE – TAKE PROFIT

### Trade 98 — NEAR-066 — NEARUSDT LONG — WIN $0.1084
- Setup: Liquidity sweep reversal (evidence score 7, needed 6.5)
- Entry: 2026-06-21 08:25:01 UTC at 2.2184 (decision at the 08:25 candle close)
- Structural invalidation / initial stop: 2.1940 (1.10% away) · first objective 2.2490 · initial take profit 2.2920 — 15m swing high of 2026-06-18 14:15 · planned risk/reward 1:3.00
- Position: 4 NEAR = $8.8738 (95.06% of the $9.3350 balance), leverage 1x · planned loss $0.0980 = 1.05% of balance (cut down by the 1x limit; 10% risk would have needed $84.5564)
- Why it was opened:
  - Liquidity: price swept the 15m swing low of 2026-06-21 07:15 at 2.2070 (extreme 2.1970) and the 5m candle closed back above it at 2.2180 — failed breakdown
  - Delta reversal: previous three candles net delta -155965, entry candle delta 74084
  - Price action: engulfing entry candle
  - Exhaustion: price made a lower low than the swing but cumulative delta did not (divergence)
  - Higher timeframe aligned — uptrend: 1h close above 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings rising, 24h net delta 0.2% of volume
- While open:
  - 2026-06-21 08:43:33 — Stop moved to breakeven + costs (2.2218) after the partial exit
  - 2026-06-21 10:00:00 — Stop trailed behind the new confirmed 15m swing low 2.2350 → 2.2315
  - 2026-06-21 10:05:00 — Stop trailed behind the new confirmed 15m swing low 2.2350 → 2.2316
  - 2026-06-21 10:10:00 — Stop trailed behind the new confirmed 15m swing low 2.2350 → 2.2316
  - 2026-06-21 10:15:00 — Stop trailed behind the new confirmed 15m swing low 2.2350 → 2.2317
  - 2026-06-21 10:20:00 — Stop trailed behind the new confirmed 15m swing low 2.2350 → 2.2317
  - 2026-06-21 10:25:00 — Stop trailed behind the new confirmed 15m swing low 2.2350 → 2.2318
  - 2026-06-21 10:30:00 — Stop trailed behind the new confirmed 15m swing low 2.2350 → 2.2318
  - 2026-06-21 10:35:00 — Stop trailed behind the new confirmed 15m swing low 2.2350 → 2.2319
  - 2026-06-21 10:40:00 — Stop trailed behind the new confirmed 15m swing low 2.2350 → 2.2319
  - 2026-06-21 10:45:00 — Stop trailed behind the new confirmed 15m swing low 2.2350 → 2.2320
  - 2026-06-21 10:50:00 — Stop trailed behind the new confirmed 15m swing low 2.2350 → 2.2320
  - 2026-06-21 10:55:00 — Stop trailed behind the new confirmed 15m swing low 2.2350 → 2.2321
  - 2026-06-21 11:00:00 — Stop trailed behind the new confirmed 15m swing low 2.2500 → 2.2471
  - 2026-06-21 11:05:00 — Stop trailed behind the new confirmed 15m swing low 2.2500 → 2.2472
  - 2026-06-21 11:10:00 — Stop trailed behind the new confirmed 15m swing low 2.2500 → 2.2472
  - 2026-06-21 11:15:00 — Stop trailed behind the new confirmed 15m swing low 2.2500 → 2.2472
- Held through 34 five-minute reviews without action.
- Exits:
  - 2026-06-21 08:43:33 — **PARTIALLY CLOSE** at 2.2490, qty 2, $0.0611 before fees — First objective reached at 2.2490 (1.25R) — half taken off into the first opposing level
  - 2026-06-21 11:17:33 — **TRAILING STOP** at 2.2466, qty 2, $0.0562 before fees — Price traded through the trailing stop 2.2472 — the protected remainder was stopped out
- Fees $0.0089 · slippage $0.0027 · funding $0.0000 · **net $0.1084** · balance after $9.4434 · final result: TRAILING STOP

### Trade 99 — NEAR-067 — NEARUSDT LONG — LOSS -$0.0445
- Setup: Liquidity sweep reversal (evidence score 7, needed 6.5)
- Entry: 2026-06-21 11:50:01 UTC at 2.2424 (decision at the 11:50 candle close)
- Structural invalidation / initial stop: 2.2220 (0.91% away) · first objective 2.2700 · initial take profit 2.2920 — 15m swing high of 2026-06-18 14:15 · planned risk/reward 1:2.43
- Position: 4 NEAR = $8.9698 (94.99% of the $9.4434 balance), leverage 1x · planned loss $0.0817 = 0.86% of balance (cut down by the 1x limit; 10% risk would have needed $103.7352)
- Why it was opened:
  - Liquidity: price swept the 15m swing low of 2026-06-21 09:15 at 2.2350 (extreme 2.2250) and the 5m candle closed back above it at 2.2420 — failed breakdown
  - Absorption: the sweep candles carried net selling delta of -359126 (143% of an average candle's volume) yet price could not stay beyond the level — aggressive sellers trapped
  - Delta reversal: previous three candles net delta -356679, entry candle delta 18917
  - Price action: rejection wick is 84% of the sweep candle
  - Higher timeframe aligned — uptrend: 1h close above 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings rising, 24h net delta 0.1% of volume
- Held through 1 five-minute reviews without action.
- Exits:
  - 2026-06-21 12:00:00 — **CLOSE EARLY – THESIS INVALIDATED** at 2.2336, qty 4, -$0.0356 before fees — 5m candle closed at 2.2340, back beyond the 15m swing low of 2026-06-21 09:15 (2.2350) with delta -62477 — the rejection that justified the trade failed (price accepted beyond the level)
- Fees $0.0090 · slippage $0.0036 · funding $0.0000 · **net -$0.0445** · balance after $9.3988 · final result: CLOSE EARLY – THESIS INVALIDATED

### Trade 100 — PENGU-044 — PENGUUSDT LONG — WIN $0.0133
- Setup: Liquidity sweep reversal (evidence score 7, needed 6.5)
- Entry: 2026-06-21 14:50:03 UTC at 0.006823 (decision at the 14:50 candle close)
- Structural invalidation / initial stop: 0.006796 (0.40% away) · first objective 0.006848 · initial take profit 0.006948 — 15m swing high of 2026-06-21 14:00 · planned risk/reward 1:4.54
- Position: 1376 PENGU = $9.3889 (99.89% of the $9.3988 balance), leverage 1x · planned loss $0.0378 = 0.40% of balance (cut down by the 1x limit; 10% risk would have needed $233.5352)
- Why it was opened:
  - Liquidity: price swept the 15m swing low of 2026-06-21 13:45 at 0.006821 (extreme 0.006802) and the 5m candle closed back above it at 0.006822 — failed breakdown
  - Absorption: the sweep candles carried net selling delta of -8113658 (50% of an average candle's volume) yet price could not stay beyond the level — aggressive sellers trapped
  - Price action: rejection wick is 71% of the sweep candle
  - Exhaustion: price made a lower low than the swing but cumulative delta did not (divergence)
  - Higher timeframe aligned — uptrend: 1h close above 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings rising, 24h net delta 1.0% of volume
- While open:
  - 2026-06-21 14:56:00 — Stop moved to breakeven + costs (0.006834) after the partial exit
- Held through 1 five-minute reviews without action.
- Exits:
  - 2026-06-21 14:56:00 — **PARTIALLY CLOSE** at 0.006848, qty 688, $0.0170 before fees — First objective reached at 0.006848 (0.90R) — half taken off into the first opposing level
  - 2026-06-21 14:57:07 — **BREAKEVEN STOP** at 0.006832, qty 688, $0.0057 before fees — Price traded through the breakeven stop 0.006834 — the protected remainder was stopped out
- Fees $0.0094 · slippage $0.0028 · funding $0.0000 · **net $0.0133** · balance after $9.4121 · final result: BREAKEVEN STOP

### Trade 101 — PENGU-045 — PENGUUSDT LONG — WIN $0.0069
- Setup: Trend pullback continuation (evidence score 7, needed 7)
- Entry: 2026-06-21 15:00:01 UTC at 0.006849 (decision at the 15:00 candle close)
- Structural invalidation / initial stop: 0.006796 (0.78% away) · first objective 0.006948 · initial take profit 0.007012 — 1h swing high of 2026-06-18 02:00 · planned risk/reward 1:3.06
- Position: 1372 PENGU = $9.3973 (99.84% of the $9.4121 balance), leverage 1x · planned loss $0.0730 = 0.78% of balance (cut down by the 1x limit; 10% risk would have needed $121.1865)
- Why it was opened:
  - Higher timeframe aligned — uptrend: 1h close above 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings rising, 24h net delta 1.4% of volume
  - Location: pullback into the previous-day VAH (acceptance above value) at 0.006800 (extreme 0.006802), close back above at 0.006847
  - Delta reversal: pullback candles net delta -4033241, entry candle delta 3842878
  - Absorption: candles testing the level carried net delta -8113658 against the trend but the level held
  - Price action: momentum-shift candle closed beyond the prior candle's high
- Held through 13 five-minute reviews without action.
- Exits:
  - 2026-06-21 16:10:00 — **CLOSE EARLY – OPPOSING ORDER FLOW** at 0.006862, qty 1372, $0.0168 before fees — Aggressive sellers took control before the trade progressed (0.28R): stacked sell imbalance with three-candle delta -14825294 (141% of an average candle's volume) and a bearish close at 0.006864
- Fees $0.0094 · slippage $0.0038 · funding $0.0005 · **net $0.0069** · balance after $9.4191 · final result: CLOSE EARLY – OPPOSING ORDER FLOW

### Trade 102 — NEAR-068 — NEARUSDT LONG — WIN $0.0408
- Setup: Liquidity sweep reversal (evidence score 7, needed 6.5)
- Entry: 2026-06-21 16:45:00 UTC at 2.1554 (decision at the 16:45 candle close)
- Structural invalidation / initial stop: 2.1402 (0.70% away) · first objective 2.1780 · initial take profit 2.2100 — 15m swing high of 2026-06-21 15:30 · planned risk/reward 1:3.59
- Position: 4 NEAR = $8.6217 (91.53% of the $9.4191 balance), leverage 1x · planned loss $0.0607 = 0.64% of balance (cut down by the 1x limit; 10% risk would have needed $133.7152)
- Why it was opened:
  - Liquidity: price swept the 15m swing low of 2026-06-20 20:30 at 2.1440 (extreme 2.1430) and the 5m candle closed back above it at 2.1540 — failed breakdown
  - Absorption: the sweep candles carried net selling delta of -238368 (106% of an average candle's volume) yet price could not stay beyond the level — aggressive sellers trapped
  - Delta reversal: previous three candles net delta -388014, entry candle delta 15398
  - Price action: engulfing entry candle
  - Higher timeframe aligned — uptrend: 1h close above 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings mixed, 24h net delta -0.3% of volume
- While open:
  - 2026-06-21 18:31:28 — Stop moved to breakeven + costs (2.1587) after the partial exit
- Held through 42 five-minute reviews without action.
- Exits:
  - 2026-06-21 18:31:28 — **PARTIALLY CLOSE** at 2.1780, qty 2, $0.0451 before fees — First objective reached at 2.1780 (1.49R) — half taken off into the first opposing level
  - 2026-06-21 20:19:00 — **BREAKEVEN STOP** at 2.1576, qty 2, $0.0043 before fees — Price traded through the breakeven stop 2.1587 — the protected remainder was stopped out
- Fees $0.0086 · slippage $0.0026 · funding $0.0000 · **net $0.0408** · balance after $9.4598 · final result: BREAKEVEN STOP

### Trade 103 — PENGU-046 — PENGUUSDT LONG — LOSS -$0.0545
- Setup: Liquidity sweep reversal (evidence score 7.5, needed 7)
- Entry: 2026-06-21 23:10:03 UTC at 0.006640 (decision at the 23:10 candle close)
- Structural invalidation / initial stop: 0.006610 (0.46% away) · first objective 0.006666 · initial take profit 0.006722 — previous-day POC · planned risk/reward 1:2.71
- Position: 1423 PENGU = $9.4492 (99.89% of the $9.4598 balance), leverage 1x · planned loss $0.0431 = 0.46% of balance (cut down by the 1x limit; 10% risk would have needed $207.1963)
- Why it was opened:
  - Liquidity: price swept the previous-day value-area low (VAL) at 0.006635 (extreme 0.006616) and the 5m candle closed back above it at 0.006638 — failed breakdown
  - Absorption: the sweep candles carried net selling delta of -5857522 (41% of an average candle's volume) yet price could not stay beyond the level — aggressive sellers trapped
  - Delta reversal: previous three candles net delta -8444207, entry candle delta 244951
  - Price action: rejection wick is 53% of the sweep candle
  - Higher timeframe — range (distributing): 1h close below 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings rising, 24h net delta -5.5% of volume
  - Location: the level is a higher-timeframe support
  - Location: price is at a discount below the previous-day POC 0.006722
- Held through 5 five-minute reviews without action.
- Exits:
  - 2026-06-21 23:37:08 — **STOP LOSS** at 0.006609, qty 1423, -$0.0450 before fees — Price traded through the initial stop 0.006610 — the structural invalidation level was broken
- Fees $0.0094 · slippage $0.0038 · funding $0.0000 · **net -$0.0545** · balance after $9.4054 · final result: STOP LOSS

### Trade 104 — NEAR-069 — NEARUSDT SHORT — WIN $0.0322
- Setup: Trend pullback continuation (evidence score 7, needed 7)
- Entry: 2026-06-22 03:45:00 UTC at 2.1546 (decision at the 03:45 candle close)
- Structural invalidation / initial stop: 2.1757 (0.98% away) · first objective 2.1363 · initial take profit 2.0940 — 15m swing low of 2026-06-22 00:15 · planned risk/reward 1:2.87
- Position: 4 NEAR = $8.6183 (91.63% of the $9.4054 balance), leverage 1x · planned loss $0.0844 = 0.90% of balance (cut down by the 1x limit; 10% risk would have needed $96.0497)
- Why it was opened:
  - Higher timeframe aligned — downtrend: 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings falling, 24h net delta -3.1% of volume
  - Location: pullback into the previous-day POC at 2.1705 (extreme 2.1730), close back below at 2.1560; confluence of 2 supports
  - Delta reversal: pullback candles net delta 44444, entry candle delta -68992
  - Price action: momentum-shift candle closed beyond the prior candle's low
- While open:
  - 2026-06-22 04:00:12 — Stop moved to breakeven + costs (2.1513) after the partial exit
- Held through 16 five-minute reviews without action.
- Exits:
  - 2026-06-22 04:00:12 — **PARTIALLY CLOSE** at 2.1363, qty 2, $0.0365 before fees — First objective reached at 2.1363 (0.86R) — half taken off into the first opposing level
  - 2026-06-22 05:08:45 — **BREAKEVEN STOP** at 2.1524, qty 2, $0.0043 before fees — Price traded through the breakeven stop 2.1513 — the protected remainder was stopped out
- Fees $0.0086 · slippage $0.0026 · funding $0.0000 · **net $0.0322** · balance after $9.4375 · final result: BREAKEVEN STOP

### Trade 105 — PENGU-047 — PENGUUSDT SHORT — WIN $0.0149
- Setup: Trend pullback continuation (evidence score 7.5, needed 7)
- Entry: 2026-06-22 08:35:00 UTC at 0.006715 (decision at the 08:35 candle close)
- Structural invalidation / initial stop: 0.006755 (0.61% away) · first objective 0.006670 · initial take profit 0.006608 — 15m swing low of 2026-06-21 23:30 · planned risk/reward 1:2.62
- Position: 1404 PENGU = $9.4274 (99.89% of the $9.4375 balance), leverage 1x · planned loss $0.0572 = 0.61% of balance (cut down by the 1x limit; 10% risk would have needed $155.6386)
- Why it was opened:
  - Higher timeframe aligned — downtrend: 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings mixed, 24h net delta -5.7% of volume
  - Location: pullback into the previous-day VAL (acceptance below value) at 0.006740 (extreme 0.006750), close back below at 0.006716; confluence of 2 supports
  - Delta reversal: pullback candles net delta 70952, entry candle delta -40316
  - Absorption: candles testing the level carried net delta 2665744 against the trend but the level held
  - Price action: momentum-shift candle closed beyond the prior candle's low
- While open:
  - 2026-06-22 10:45:03 — Stop moved to breakeven + costs (0.006705) after the partial exit
- Held through 26 five-minute reviews without action.
- Exits:
  - 2026-06-22 10:45:03 — **PARTIALLY CLOSE** at 0.006688, qty 702, $0.0185 before fees — Opposing order flow while in profit (0.70R): stacked buy imbalance with three-candle delta 6274129 (95% of an average candle's volume) and a bullish close at 0.006686 — half taken off, remainder protected
  - 2026-06-22 10:50:52 — **BREAKEVEN STOP** at 0.006706, qty 702, $0.0058 before fees — Price traded through the breakeven stop 0.006705 — the protected remainder was stopped out
- Fees $0.0094 · slippage $0.0038 · funding $0.0000 · **net $0.0149** · balance after $9.4524 · final result: BREAKEVEN STOP

### Trade 106 — PENGU-048 — PENGUUSDT LONG — LOSS -$0.0479
- Setup: Trend pullback continuation (evidence score 7.5, needed 7)
- Entry: 2026-06-22 15:35:00 UTC at 0.006796 (decision at the 15:35 candle close)
- Structural invalidation / initial stop: 0.006753 (0.63% away) · first objective 0.006837 · initial take profit 0.006880 — previous-day value-area high (VAH) · planned risk/reward 1:1.95
- Position: 1389 PENGU = $9.4401 (99.87% of the $9.4524 balance), leverage 1x · planned loss $0.0597 = 0.63% of balance (cut down by the 1x limit; 10% risk would have needed $149.4423)
- Why it was opened:
  - Higher timeframe aligned — uptrend: 1h close above 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings mixed, 24h net delta -4.0% of volume
  - Location: pullback into the previous-day POC at 0.006782 (extreme 0.006761), close back above at 0.006795; confluence of 2 supports
  - Delta reversal: pullback candles net delta -4251163, entry candle delta 2822583
  - Absorption: candles testing the level carried net delta -14509619 against the trend but the level held
  - Price action: momentum-shift candle closed beyond the prior candle's high
- Held through 1 five-minute reviews without action.
- Exits:
  - 2026-06-22 15:45:00 — **CLOSE EARLY – THESIS INVALIDATED** at 0.006769, qty 1389, -$0.0385 before fees — 5m candle closed at 0.006769, back beyond the previous-day POC (0.006782) with delta -1214364 — the rejection that justified the trade failed (price accepted beyond the level)
- Fees $0.0094 · slippage $0.0038 · funding $0.0000 · **net -$0.0479** · balance after $9.4045 · final result: CLOSE EARLY – THESIS INVALIDATED

### Trade 107 — PENGU-049 — PENGUUSDT LONG — WIN $0.0122
- Setup: Liquidity sweep reversal (evidence score 7.5, needed 7)
- Entry: 2026-06-22 17:40:00 UTC at 0.006619 (decision at the 17:40 candle close)
- Structural invalidation / initial stop: 0.006593 (0.40% away) · first objective 0.006641 · initial take profit 0.006690 — measured 3R objective (no structural level between 2R and 5R) · planned risk/reward 1:2.65
- Position: 1419 PENGU = $9.3928 (99.88% of the $9.4045 balance), leverage 1x · planned loss $0.0379 = 0.40% of balance (cut down by the 1x limit; 10% risk would have needed $232.8070)
- Why it was opened:
  - Liquidity: price swept the 1h swing low of 2026-06-21 23:00 at 0.006608 (extreme 0.006599) and the 5m candle closed back above it at 0.006617 (3 resting levels taken) — failed breakdown
  - Absorption: the sweep candles carried net selling delta of -13457647 (67% of an average candle's volume) yet price could not stay beyond the level — aggressive sellers trapped
  - Delta reversal: previous three candles net delta -16066129, entry candle delta 476146
  - Price action: rejection wick is 51% of the sweep candle
  - Higher timeframe — range (distributing): 1h close below 1h EMA50, 1h EMA20 above EMA50, 4h close below 4h EMA20, 1h swings rising, 24h net delta -3.1% of volume
  - Location: the level is a higher-timeframe support
  - Location: price is at a discount below the previous-day POC 0.006782
- While open:
  - 2026-06-22 17:46:55 — Stop moved to breakeven + costs (0.006629) after the partial exit
- Held through 1 five-minute reviews without action.
- Exits:
  - 2026-06-22 17:46:55 — **PARTIALLY CLOSE** at 0.006641, qty 709, $0.0157 before fees — First objective reached at 0.006641 (0.83R) — half taken off into the first opposing level
  - 2026-06-22 17:47:53 — **BREAKEVEN STOP** at 0.006628, qty 710, $0.0059 before fees — Price traded through the breakeven stop 0.006629 — the protected remainder was stopped out
- Fees $0.0094 · slippage $0.0028 · funding $0.0000 · **net $0.0122** · balance after $9.4167 · final result: BREAKEVEN STOP

### Trade 108 — PENGU-050 — PENGUUSDT LONG — WIN $0.0044
- Setup: Liquidity sweep reversal (evidence score 7.5, needed 7)
- Entry: 2026-06-22 19:15:01 UTC at 0.006603 (decision at the 19:15 candle close)
- Structural invalidation / initial stop: 0.006554 (0.75% away) · first objective 0.006680 · initial take profit 0.006762 — 5-day composite POC · planned risk/reward 1:3.23
- Position: 1424 PENGU = $9.4031 (99.86% of the $9.4167 balance), leverage 1x · planned loss $0.0702 = 0.75% of balance (cut down by the 1x limit; 10% risk would have needed $126.0892)
- Why it was opened:
  - Liquidity: price swept the 1h swing low of 2026-06-20 14:00 at 0.006578 (extreme 0.006560) and the 5m candle closed back above it at 0.006601 (2 resting levels taken) — failed breakdown
  - Absorption: the sweep candles carried net selling delta of -8329959 (49% of an average candle's volume) yet price could not stay beyond the level — aggressive sellers trapped
  - Delta reversal: previous three candles net delta -13211334, entry candle delta 1416101
  - Price action: rejection wick is 55% of the sweep candle and engulfing entry candle
  - Higher timeframe — range (distributing): 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings rising, 24h net delta -3.9% of volume
  - Location: the level is a higher-timeframe support
  - Location: price is at a discount below the previous-day POC 0.006782
- Held through 32 five-minute reviews without action.
- Exits:
  - 2026-06-22 22:00:00 — **CLOSE EARLY – THESIS INVALIDATED** at 0.006613, qty 1424, $0.0133 before fees — Higher-timeframe context turned against the trade — downtrend: 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings mixed, 24h net delta -1.5% of volume
- Fees $0.0094 · slippage $0.0038 · funding -$0.0005 · **net $0.0044** · balance after $9.4212 · final result: CLOSE EARLY – THESIS INVALIDATED

### Trade 109 — PENGU-051 — PENGUUSDT SHORT — LOSS -$0.0789
- Setup: Liquidity sweep reversal (evidence score 7.5, needed 6.5)
- Entry: 2026-06-23 03:05:00 UTC at 0.006595 (decision at the 03:05 candle close)
- Structural invalidation / initial stop: 0.006642 (0.71% away) · first objective 0.006548 · initial take profit 0.006501 — 1h swing low of 2026-06-19 16:00 · planned risk/reward 1:2.00
- Position: 1427 PENGU = $9.4106 (99.89% of the $9.4212 balance), leverage 1x · planned loss $0.0668 = 0.71% of balance (cut down by the 1x limit; 10% risk would have needed $132.6682)
- Why it was opened:
  - Liquidity: price swept the 15m swing high of 2026-06-23 01:30 at 0.006630 (extreme 0.006636) and the 5m candle closed back below it at 0.006596 — failed breakout
  - Delta reversal: previous three candles net delta 6457347, entry candle delta -8188326
  - Diagonal imbalances in the entry candle: 0 buy vs 2 sell
  - Price action: rejection wick is 50% of the sweep candle and engulfing entry candle
  - Structure: change of character — 5m close through the last minor swing low 0.006605
  - Higher timeframe aligned — downtrend: 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings mixed, 24h net delta -1.5% of volume
- Held through 10 five-minute reviews without action.
- Exits:
  - 2026-06-23 03:57:50 — **STOP LOSS** at 0.006643, qty 1427, -$0.0694 before fees — Price traded through the initial stop 0.006642 — the structural invalidation level was broken
- Fees $0.0094 · slippage $0.0038 · funding $0.0000 · **net -$0.0789** · balance after $9.3423 · final result: STOP LOSS

### Trade 110 — PENGU-052 — PENGUUSDT SHORT — LOSS -$0.0587
- Setup: Liquidity sweep reversal (evidence score 7, needed 6.5)
- Entry: 2026-06-23 13:55:00 UTC at 0.006342 (decision at the 13:55 candle close)
- Structural invalidation / initial stop: 0.006374 (0.51% away) · first objective 0.006312 · initial take profit 0.006253 — 15m swing low of 2026-06-23 09:30 · planned risk/reward 1:2.76
- Position: 1471 PENGU = $9.3287 (99.85% of the $9.3423 balance), leverage 1x · planned loss $0.0472 = 0.51% of balance (cut down by the 1x limit; 10% risk would have needed $184.5610)
- Why it was opened:
  - Liquidity: price swept the 15m swing high of 2026-06-23 11:15 at 0.006358 (extreme 0.006367) and the 5m candle closed back below it at 0.006343 — failed breakout
  - Absorption: the sweep candles carried net buying delta of 3771078 (32% of an average candle's volume) yet price could not stay beyond the level — aggressive buyers trapped
  - Price action: rejection wick is 77% of the sweep candle
  - Exhaustion: price made a higher high than the swing but cumulative delta did not (divergence)
  - Higher timeframe aligned — downtrend: 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings falling, 24h net delta -5.1% of volume
- Held through 1 five-minute reviews without action.
- Exits:
  - 2026-06-23 14:02:25 — **STOP LOSS** at 0.006375, qty 1471, -$0.0493 before fees — Price traded through the initial stop 0.006374 — the structural invalidation level was broken
- Fees $0.0094 · slippage $0.0037 · funding $0.0000 · **net -$0.0587** · balance after $9.2836 · final result: STOP LOSS

### Trade 111 — NEAR-072 — NEARUSDT SHORT — WIN $0.0299
- Setup: Liquidity sweep reversal (evidence score 7.5, needed 6.5)
- Entry: 2026-06-23 14:25:00 UTC at 1.9936 (decision at the 14:25 candle close)
- Structural invalidation / initial stop: 2.0105 (0.85% away) · first objective 1.9770 · initial take profit 1.9610 — 15m swing low of 2026-06-23 08:15 · planned risk/reward 1:1.93
- Position: 4 NEAR = $7.9744 (85.90% of the $9.2836 balance), leverage 1x · planned loss $0.0677 = 0.73% of balance (cut down by the 1x limit; 10% risk would have needed $109.3244)
- Why it was opened:
  - Liquidity: price swept the 15m swing high of 2026-06-23 12:45 at 2.0060 (extreme 2.0080) and the 5m candle closed back below it at 1.9950 (2 resting levels taken) — failed breakout
  - Absorption: the sweep candles carried net buying delta of 65156 (25% of an average candle's volume) yet price could not stay beyond the level — aggressive buyers trapped
  - Delta reversal: previous three candles net delta 202599, entry candle delta -128110
  - Diagonal imbalances in the entry candle: 0 buy vs 2 sell
  - Exhaustion: price made a higher high than the swing but cumulative delta did not (divergence)
  - Higher timeframe aligned — downtrend: 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings falling, 24h net delta -6.3% of volume
- While open:
  - 2026-06-23 15:08:48 — Stop moved to breakeven + costs (1.9906) after the partial exit
- Held through 20 five-minute reviews without action.
- Exits:
  - 2026-06-23 15:08:48 — **PARTIALLY CLOSE** at 1.9770, qty 2, $0.0332 before fees — First objective reached at 1.9770 (0.98R) — half taken off into the first opposing level
  - 2026-06-23 16:06:34 — **BREAKEVEN STOP** at 1.9914, qty 2, $0.0044 before fees — Price traded through the breakeven stop 1.9906 — the protected remainder was stopped out
- Fees $0.0080 · slippage $0.0024 · funding -$0.0003 · **net $0.0299** · balance after $9.3135 · final result: BREAKEVEN STOP

### Trade 112 — NEAR-073 — NEARUSDT SHORT — LOSS -$0.0552
- Setup: Trend pullback continuation (evidence score 7, needed 7)
- Entry: 2026-06-24 00:25:00 UTC at 1.9856 (decision at the 00:25 candle close)
- Structural invalidation / initial stop: 1.9966 (0.55% away) · first objective 1.9700 · initial take profit 1.9620 — 15m swing low of 2026-06-23 17:00 · planned risk/reward 1:2.15
- Position: 4 NEAR = $7.9424 (85.28% of the $9.3135 balance), leverage 1x · planned loss $0.0439 = 0.47% of balance (cut down by the 1x limit; 10% risk would have needed $168.3323)
- Why it was opened:
  - Higher timeframe aligned — downtrend: 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings mixed, 24h net delta -6.1% of volume
  - Location: pullback into the previous-day POC at 1.9935 (extreme 1.9950), close back below at 1.9860
  - Delta reversal: pullback candles net delta 8471, entry candle delta -44166
  - Absorption: candles testing the level carried net delta 47788 against the trend but the level held
  - Diagonal imbalances in the entry candle: 0 buy vs 2 sell
  - Price action: momentum-shift candle closed beyond the prior candle's low
- Held through 3 five-minute reviews without action.
- Exits:
  - 2026-06-24 00:42:47 — **STOP LOSS** at 1.9974, qty 4, -$0.0472 before fees — Price traded through the initial stop 1.9966 — the structural invalidation level was broken
- Fees $0.0080 · slippage $0.0032 · funding $0.0000 · **net -$0.0552** · balance after $9.2584 · final result: STOP LOSS

### Trade 113 — NEAR-074 — NEARUSDT SHORT — WIN $0.0150
- Setup: Liquidity sweep reversal (evidence score 7, needed 6.5)
- Entry: 2026-06-24 10:15:00 UTC at 1.9566 (decision at the 10:15 candle close)
- Structural invalidation / initial stop: 1.9646 (0.41% away) · first objective 1.9474 · initial take profit 1.9303 — measured 3R objective (no structural level between 2R and 5R) · planned risk/reward 1:3.31
- Position: 4 NEAR = $7.8264 (84.53% of the $9.2584 balance), leverage 1x · planned loss $0.0318 = 0.34% of balance (cut down by the 1x limit; 10% risk would have needed $227.6845)
- Why it was opened:
  - Liquidity: price swept the 15m swing high of 2026-06-24 08:45 at 1.9620 (extreme 1.9630) and the 5m candle closed back below it at 1.9560 — failed breakout
  - Absorption: the sweep candles carried net buying delta of 100164 (80% of an average candle's volume) yet price could not stay beyond the level — aggressive buyers trapped
  - Delta reversal: previous three candles net delta 68580, entry candle delta -40005
  - Exhaustion: price made a higher high than the swing but cumulative delta did not (divergence)
  - Higher timeframe aligned — downtrend: 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings falling, 24h net delta -3.3% of volume
- While open:
  - 2026-06-24 11:06:20 — Stop moved to breakeven + costs (1.9537) after the partial exit
- Held through 16 five-minute reviews without action.
- Exits:
  - 2026-06-24 11:06:20 — **PARTIALLY CLOSE** at 1.9474, qty 2, $0.0183 before fees — First objective reached at 1.9474 (1.15R) — half taken off into the first opposing level
  - 2026-06-24 11:37:19 — **BREAKEVEN STOP** at 1.9544, qty 2, $0.0044 before fees — Price traded through the breakeven stop 1.9537 — the protected remainder was stopped out
- Fees $0.0078 · slippage $0.0023 · funding $0.0000 · **net $0.0150** · balance after $9.2734 · final result: BREAKEVEN STOP

### Trade 114 — NEAR-075 — NEARUSDT SHORT — LOSS -$0.0549
- Setup: Liquidity sweep reversal (evidence score 7, needed 6.5)
- Entry: 2026-06-24 20:40:00 UTC at 1.9426 (decision at the 20:40 candle close)
- Structural invalidation / initial stop: 1.9538 (0.57% away) · first objective 1.9322 · initial take profit 1.9107 — measured 3R objective (no structural level between 2R and 5R) · planned risk/reward 1:2.86
- Position: 4 NEAR = $7.7704 (83.79% of the $9.2734 balance), leverage 1x · planned loss $0.0447 = 0.48% of balance (cut down by the 1x limit; 10% risk would have needed $161.3160)
- Why it was opened:
  - Liquidity: price swept the 15m swing high of 2026-06-24 14:00 at 1.9500 (extreme 1.9510) and the 5m candle closed back below it at 1.9430 — failed breakout
  - Delta reversal: previous three candles net delta 134286, entry candle delta -15051
  - Price action: rejection wick is 55% of the sweep candle
  - Exhaustion: price made a higher high than the swing but cumulative delta did not (divergence)
  - Higher timeframe aligned — downtrend: 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings falling, 24h net delta -9.4% of volume
- Held through 1 five-minute reviews without action.
- Exits:
  - 2026-06-24 20:49:39 — **STOP LOSS** at 1.9544, qty 4, -$0.0471 before fees — Price traded through the initial stop 1.9538 — the structural invalidation level was broken
- Fees $0.0078 · slippage $0.0031 · funding $0.0000 · **net -$0.0549** · balance after $9.2184 · final result: STOP LOSS

### Trade 115 — PENGU-053 — PENGUUSDT SHORT — LOSS -$0.0836
- Setup: Trend pullback continuation (evidence score 7, needed 7)
- Entry: 2026-06-25 01:45:00 UTC at 0.005995 (decision at the 01:45 candle close)
- Structural invalidation / initial stop: 0.006050 (0.91% away) · first objective 0.005915 · initial take profit 0.005850 — previous-day value-area low (VAL) · planned risk/reward 1:2.64
- Position: 1536 PENGU = $9.2080 (99.89% of the $9.2184 balance), leverage 1x · planned loss $0.0841 = 0.91% of balance (cut down by the 1x limit; 10% risk would have needed $100.9085)
- Why it was opened:
  - Higher timeframe aligned — downtrend: 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings falling, 24h net delta -7.7% of volume
  - Location: pullback into the 1h EMA20 at 0.006040 (extreme 0.006044), close back below at 0.005995
  - Delta reversal: pullback candles net delta 2488253, entry candle delta -34901557
  - Stacked sell imbalance printed on the turn
  - Diagonal imbalances in the entry candle: 0 buy vs 5 sell
  - Price action: momentum-shift candle closed beyond the prior candle's low
- Held through 8 five-minute reviews without action.
- Exits:
  - 2026-06-25 02:30:00 — **CLOSE EARLY – THESIS INVALIDATED** at 0.006043, qty 1536, -$0.0744 before fees — 5m candle closed at 0.006042, back beyond the 1h EMA20 (0.006040) with delta 586254 — the rejection that justified the trade failed (price accepted beyond the level)
- Fees $0.0092 · slippage $0.0037 · funding $0.0000 · **net -$0.0836** · balance after $9.1348 · final result: CLOSE EARLY – THESIS INVALIDATED

### Trade 116 — PENGU-054 — PENGUUSDT SHORT — LOSS -$0.0640
- Setup: Liquidity sweep reversal (evidence score 8.5, needed 6.5)
- Entry: 2026-06-26 04:00:00 UTC at 0.005885 (decision at the 04:00 candle close)
- Structural invalidation / initial stop: 0.005918 (0.57% away) · first objective 0.005854 · initial take profit 0.005792 — previous-day POC · planned risk/reward 1:2.75
- Position: 1550 PENGU = $9.1215 (99.85% of the $9.1348 balance), leverage 1x · planned loss $0.0521 = 0.57% of balance (cut down by the 1x limit; 10% risk would have needed $159.9999)
- Why it was opened:
  - Liquidity: price swept the 1h swing high of 2026-06-25 22:00 at 0.005907 (extreme 0.005908) and the 5m candle closed back below it at 0.005886 (3 resting levels taken) — failed breakout
  - Absorption: the sweep candles carried net buying delta of 36332448 (46% of an average candle's volume) yet price could not stay beyond the level — aggressive buyers trapped
  - Price action: rejection wick is 50% of the sweep candle
  - Exhaustion: price made a higher high than the swing but cumulative delta did not (divergence)
  - Higher timeframe aligned — downtrend: 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings mixed, 24h net delta -1.9% of volume
  - Location: the level is a higher-timeframe resistance
  - Location: price is at a premium above the previous-day POC 0.005792
- Held through 0 five-minute reviews without action.
- Exits:
  - 2026-06-26 04:00:30 — **STOP LOSS** at 0.005920, qty 1550, -$0.0548 before fees — Price traded through the initial stop 0.005918 — the structural invalidation level was broken
- Fees $0.0091 · slippage $0.0037 · funding $0.0000 · **net -$0.0640** · balance after $9.0709 · final result: STOP LOSS

### Trade 117 — PENGU-055 — PENGUUSDT SHORT — WIN $0.0270
- Setup: Liquidity sweep reversal (evidence score 7.5, needed 6.5)
- Entry: 2026-06-26 05:40:00 UTC at 0.005928 (decision at the 05:40 candle close)
- Structural invalidation / initial stop: 0.005970 (0.71% away) · first objective 0.005888 · initial take profit 0.005844 — 15m swing low of 2026-06-26 04:30 · planned risk/reward 1:2.00
- Position: 1528 PENGU = $9.0577 (99.85% of the $9.0709 balance), leverage 1x · planned loss $0.0641 = 0.71% of balance (cut down by the 1x limit; 10% risk would have needed $128.1745)
- Why it was opened:
  - Liquidity: price swept the 15m swing high of 2026-06-26 04:00 at 0.005960 (extreme 0.005962) and the 5m candle closed back below it at 0.005929 — failed breakout
  - Absorption: the sweep candles carried net buying delta of 10930486 (35% of an average candle's volume) yet price could not stay beyond the level — aggressive buyers trapped
  - Delta reversal: previous three candles net delta 1225669, entry candle delta -4253208
  - Exhaustion: price made a higher high than the swing but cumulative delta did not (divergence)
  - Higher timeframe aligned — downtrend: 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings mixed, 24h net delta -1.8% of volume
  - Location: price is at a premium above the previous-day POC 0.005792
- While open:
  - 2026-06-26 06:01:52 — Stop moved to breakeven + costs (0.005919) after the partial exit
- Held through 8 five-minute reviews without action.
- Exits:
  - 2026-06-26 06:01:52 — **PARTIALLY CLOSE** at 0.005888, qty 764, $0.0302 before fees — First objective reached at 0.005888 (0.94R) — half taken off into the first opposing level
  - 2026-06-26 06:22:15 — **BREAKEVEN STOP** at 0.005920, qty 764, $0.0058 before fees — Price traded through the breakeven stop 0.005919 — the protected remainder was stopped out
- Fees $0.0090 · slippage $0.0027 · funding $0.0000 · **net $0.0270** · balance after $9.0979 · final result: BREAKEVEN STOP

### Trade 118 — PENGU-056 — PENGUUSDT SHORT — LOSS -$0.0478
- Setup: Liquidity sweep reversal (evidence score 7.5, needed 6.5)
- Entry: 2026-06-26 06:50:00 UTC at 0.005959 (decision at the 06:50 candle close)
- Structural invalidation / initial stop: 0.005995 (0.60% away) · first objective 0.005925 · initial take profit 0.005863 — 15m swing low of 2026-06-26 06:00 · planned risk/reward 1:2.68
- Position: 1525 PENGU = $9.0872 (99.88% of the $9.0979 balance), leverage 1x · planned loss $0.0546 = 0.60% of balance (cut down by the 1x limit; 10% risk would have needed $151.5138)
- Why it was opened:
  - Liquidity: price swept the 15m swing high of 2026-06-26 05:30 at 0.005962 (extreme 0.005987) and the 5m candle closed back below it at 0.005960 — failed breakout
  - Absorption: the sweep candles carried net buying delta of 8957595 (50% of an average candle's volume) yet price could not stay beyond the level — aggressive buyers trapped
  - Delta reversal: previous three candles net delta 8795991, entry candle delta -1824395
  - Price action: rejection wick is 64% of the sweep candle
  - Higher timeframe aligned — downtrend: 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings falling, 24h net delta -2.1% of volume
  - Location: price is at a premium above the previous-day POC 0.005792
- Held through 1 five-minute reviews without action.
- Exits:
  - 2026-06-26 07:00:00 — **CLOSE EARLY – THESIS INVALIDATED** at 0.005984, qty 1525, -$0.0387 before fees — 5m candle closed at 0.005983, back beyond the 15m swing high of 2026-06-26 05:30 (0.005962) with delta 194193 — the rejection that justified the trade failed (price accepted beyond the level)
- Fees $0.0091 · slippage $0.0036 · funding $0.0000 · **net -$0.0478** · balance after $9.0501 · final result: CLOSE EARLY – THESIS INVALIDATED

### Trade 119 — PENGU-057 — PENGUUSDT SHORT — WIN $0.0594
- Setup: Liquidity sweep reversal (evidence score 7.5, needed 6.5)
- Entry: 2026-06-26 12:40:00 UTC at 0.005875 (decision at the 12:40 candle close)
- Structural invalidation / initial stop: 0.005960 (1.44% away) · first objective 0.005792 · initial take profit 0.005632 — 15m swing low of 2026-06-26 03:00 · planned risk/reward 1:2.87
- Position: 1538 PENGU = $9.0355 (99.84% of the $9.0501 balance), leverage 1x · planned loss $0.1303 = 1.44% of balance (cut down by the 1x limit; 10% risk would have needed $62.7782)
- Why it was opened:
  - Liquidity: price swept the 15m swing high of 2026-06-26 09:30 at 0.005948 (extreme 0.005953) and the 5m candle closed back below it at 0.005877 — failed breakout
  - Delta reversal: previous three candles net delta 2073115, entry candle delta -4961509
  - Price action: engulfing entry candle
  - Exhaustion: price made a higher high than the swing but cumulative delta did not (divergence)
  - Higher timeframe aligned — downtrend: 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings mixed, 24h net delta -0.3% of volume
  - Location: price is at a premium above the previous-day POC 0.005792
- While open:
  - 2026-06-26 13:19:32 — Stop moved to breakeven + costs (0.005866) after the partial exit
- Held through 9 five-minute reviews without action.
- Exits:
  - 2026-06-26 13:19:32 — **PARTIALLY CLOSE** at 0.005792, qty 769, $0.0633 before fees — First objective reached at 0.005792 (0.97R) — half taken off into the first opposing level
  - 2026-06-26 13:28:07 — **BREAKEVEN STOP** at 0.005868, qty 769, $0.0051 before fees — Price traded through the breakeven stop 0.005866 — the protected remainder was stopped out
- Fees $0.0090 · slippage $0.0027 · funding $0.0000 · **net $0.0594** · balance after $9.1095 · final result: BREAKEVEN STOP

### Trade 120 — PENGU-058 — PENGUUSDT SHORT — LOSS -$0.0539
- Setup: Liquidity sweep reversal (evidence score 7.5, needed 7)
- Entry: 2026-06-26 14:35:00 UTC at 0.005973 (decision at the 14:35 candle close)
- Structural invalidation / initial stop: 0.006032 (0.99% away) · first objective 0.005916 · initial take profit 0.005792 — previous-day POC · planned risk/reward 1:3.04
- Position: 1523 PENGU = $9.0966 (99.86% of the $9.1095 balance), leverage 1x · planned loss $0.0903 = 0.99% of balance (cut down by the 1x limit; 10% risk would have needed $91.7450)
- Why it was opened:
  - Liquidity: price swept the previous-day value-area high (VAH) at 0.005995 (extreme 0.006022) and the 5m candle closed back below it at 0.005974 — failed breakout
  - Absorption: the sweep candles carried net buying delta of 17980270 (52% of an average candle's volume) yet price could not stay beyond the level — aggressive buyers trapped
  - Delta reversal: previous three candles net delta 11960244, entry candle delta -371331
  - Price action: rejection wick is 59% of the sweep candle
  - Higher timeframe — range (balanced): 1h close above 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings mixed, 24h net delta 2.3% of volume
  - Location: the level is a higher-timeframe resistance
  - Location: price is at a premium above the previous-day POC 0.005792
- Held through 6 five-minute reviews without action.
- Exits:
  - 2026-06-26 15:10:00 — **CLOSE EARLY – THESIS INVALIDATED** at 0.006002, qty 1523, -$0.0448 before fees — 5m candle closed at 0.006001, back beyond the previous-day value-area high (VAH) (0.005995) with delta 14225928 — the rejection that justified the trade failed (price accepted beyond the level)
- Fees $0.0091 · slippage $0.0036 · funding $0.0000 · **net -$0.0539** · balance after $9.0556 · final result: CLOSE EARLY – THESIS INVALIDATED

### Trade 121 — NEAR-076 — NEARUSDT SHORT — LOSS -$0.0777
- Setup: Liquidity sweep reversal (evidence score 7, needed 6.5)
- Entry: 2026-06-26 15:35:00 UTC at 1.8026 (decision at the 15:35 candle close)
- Structural invalidation / initial stop: 1.8154 (0.71% away) · first objective 1.7830 · initial take profit 1.7770 — 15m swing low of 2026-06-26 14:30 · planned risk/reward 1:2.01
- Position: 5 NEAR = $9.0132 (99.53% of the $9.0556 balance), leverage 1x · planned loss $0.0636 = 0.70% of balance (cut down by the 1x limit; 10% risk would have needed $128.2452)
- Why it was opened:
  - Liquidity: price swept the 15m swing high of 2026-06-26 14:15 at 1.8090 (extreme 1.8120) and the 5m candle closed back below it at 1.8030 — failed breakout
  - Delta reversal: previous three candles net delta 68456, entry candle delta -70556
  - Price action: rejection wick is 50% of the sweep candle
  - Exhaustion: price made a higher high than the swing but cumulative delta did not (divergence)
  - Higher timeframe aligned — downtrend: 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings mixed, 24h net delta -3.8% of volume
- Held through 1 five-minute reviews without action.
- Exits:
  - 2026-06-26 15:43:09 — **STOP LOSS** at 1.8164, qty 5, -$0.0686 before fees — Price traded through the initial stop 1.8154 — the structural invalidation level was broken
- Fees $0.0090 · slippage $0.0036 · funding $0.0000 · **net -$0.0777** · balance after $8.9780 · final result: STOP LOSS

### Trade 122 — NEAR-077 — NEARUSDT SHORT — LOSS -$0.0942
- Setup: Liquidity sweep reversal (evidence score 7, needed 6.5)
- Entry: 2026-06-26 16:15:02 UTC at 1.8046 (decision at the 16:15 candle close)
- Structural invalidation / initial stop: 1.8254 (1.15% away) · first objective 1.7830 · initial take profit 1.7510 — 15m swing low of 2026-06-26 13:30 · planned risk/reward 1:2.59
- Position: 4 NEAR = $7.2186 (80.40% of the $8.9780 balance), leverage 1x · planned loss $0.0829 = 0.92% of balance (cut down by the 1x limit; 10% risk would have needed $78.2142)
- Why it was opened:
  - Liquidity: price swept the 15m swing high of 2026-06-26 11:00 at 1.8200 (extreme 1.8220) and the 5m candle closed back below it at 1.8050 — failed breakout
  - Absorption: the sweep candles carried net buying delta of 146639 (33% of an average candle's volume) yet price could not stay beyond the level — aggressive buyers trapped
  - Delta reversal: previous three candles net delta 35449, entry candle delta -30622
  - Exhaustion: price made a higher high than the swing but cumulative delta did not (divergence)
  - Higher timeframe aligned — downtrend: 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings mixed, 24h net delta -3.6% of volume
- Held through 4 five-minute reviews without action.
- Exits:
  - 2026-06-26 16:38:29 — **STOP LOSS** at 1.8264, qty 4, -$0.0869 before fees — Price traded through the initial stop 1.8254 — the structural invalidation level was broken
- Fees $0.0073 · slippage $0.0029 · funding $0.0000 · **net -$0.0942** · balance after $8.8838 · final result: STOP LOSS

### Trade 123 — PENGU-059 — PENGUUSDT SHORT — LOSS -$0.0830
- Setup: Liquidity sweep reversal (evidence score 7.5, needed 7)
- Entry: 2026-06-26 16:45:00 UTC at 0.006165 (decision at the 16:45 candle close)
- Structural invalidation / initial stop: 0.006215 (0.81% away) · first objective 0.006117 · initial take profit 0.005924 — 15m swing low of 2026-06-26 14:30 · planned risk/reward 1:4.80
- Position: 1439 PENGU = $8.8711 (99.86% of the $8.8838 balance), leverage 1x · planned loss $0.0721 = 0.81% of balance (cut down by the 1x limit; 10% risk would have needed $109.2703)
- Why it was opened:
  - Liquidity: price swept the 1h swing high of 2026-06-25 05:00 at 0.006189 (extreme 0.006205) and the 5m candle closed back below it at 0.006166 (4 resting levels taken) — failed breakout
  - Absorption: the sweep candles carried net buying delta of 13883723 (47% of an average candle's volume) yet price could not stay beyond the level — aggressive buyers trapped
  - Delta reversal: previous three candles net delta 45998695, entry candle delta -1827782
  - Price action: rejection wick is 68% of the sweep candle and engulfing entry candle
  - Higher timeframe — range (balanced): 1h close above 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings rising, 24h net delta 1.8% of volume
  - Location: the level is a higher-timeframe resistance
  - Location: price is at a premium above the previous-day POC 0.005792
- Held through 5 five-minute reviews without action.
- Exits:
  - 2026-06-26 17:10:34 — **STOP LOSS** at 0.006216, qty 1439, -$0.0741 before fees — Price traded through the initial stop 0.006215 — the structural invalidation level was broken
- Fees $0.0089 · slippage $0.0036 · funding $0.0000 · **net -$0.0830** · balance after $8.8008 · final result: STOP LOSS

### Trade 124 — PENGU-060 — PENGUUSDT SHORT — WIN $0.0164
- Setup: Liquidity sweep reversal (evidence score 7.5, needed 7)
- Entry: 2026-06-26 19:15:00 UTC at 0.006263 (decision at the 19:15 candle close)
- Structural invalidation / initial stop: 0.006294 (0.49% away) · first objective 0.006234 · initial take profit 0.006155 — opposing stacked buy imbalance zone · planned risk/reward 1:3.48
- Position: 1403 PENGU = $8.7866 (99.84% of the $8.8008 balance), leverage 1x · planned loss $0.0435 = 0.49% of balance (cut down by the 1x limit; 10% risk would have needed $177.9409)
- Why it was opened:
  - Liquidity: price swept the 1h swing high of 2026-06-24 11:00 at 0.006272 (extreme 0.006285) and the 5m candle closed back below it at 0.006264 (2 resting levels taken) — failed breakout
  - Absorption: the sweep candles carried net buying delta of 6207644 (31% of an average candle's volume) yet price could not stay beyond the level — aggressive buyers trapped
  - Price action: rejection wick is 66% of the sweep candle
  - Exhaustion: price made a higher high than the swing but cumulative delta did not (divergence)
  - Higher timeframe — range (accumulating): 1h close above 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings rising, 24h net delta 3.4% of volume
  - Location: the level is a higher-timeframe resistance
  - Location: price is at a premium above the previous-day POC 0.005792
- While open:
  - 2026-06-26 19:20:41 — Stop moved to breakeven + costs (0.006253) after the partial exit
- Held through 2 five-minute reviews without action.
- Exits:
  - 2026-06-26 19:20:41 — **PARTIALLY CLOSE** at 0.006234, qty 701, $0.0200 before fees — First objective reached at 0.006234 (0.92R) — half taken off into the first opposing level
  - 2026-06-26 19:26:44 — **BREAKEVEN STOP** at 0.006255, qty 702, $0.0053 before fees — Price traded through the breakeven stop 0.006253 — the protected remainder was stopped out
- Fees $0.0088 · slippage $0.0026 · funding $0.0000 · **net $0.0164** · balance after $8.8173 · final result: BREAKEVEN STOP

### Trade 125 — NEAR-078 — NEARUSDT SHORT — LOSS -$0.0334
- Setup: Liquidity sweep reversal (evidence score 6.5, needed 6.5)
- Entry: 2026-06-26 23:20:03 UTC at 1.8056 (decision at the 23:20 candle close)
- Structural invalidation / initial stop: 1.8212 (0.86% away) · first objective 1.7830 · initial take profit 1.7680 — 15m swing low of 2026-06-26 21:00 · planned risk/reward 1:2.41
- Position: 4 NEAR = $7.2226 (81.91% of the $8.8173 balance), leverage 1x · planned loss $0.0624 = 0.71% of balance (cut down by the 1x limit; 10% risk would have needed $102.0879)
- Why it was opened:
  - Liquidity: price swept the 15m swing high of 2026-06-26 21:45 at 1.8090 (extreme 1.8190) and the 5m candle closed back below it at 1.8050 — failed breakout
  - Absorption: the sweep candles carried net buying delta of 351434 (217% of an average candle's volume) yet price could not stay beyond the level — aggressive buyers trapped
  - Delta reversal: previous three candles net delta 582571, entry candle delta -218410
  - Diagonal imbalances in the entry candle: 2 buy vs 4 sell
  - Higher timeframe aligned — downtrend: 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings mixed, 24h net delta -3.5% of volume
- Held through 9 five-minute reviews without action.
- Exits:
  - 2026-06-27 00:10:00 — **CLOSE EARLY – THESIS INVALIDATED** at 1.8124, qty 4, -$0.0269 before fees — 5m candle closed at 1.8120, back beyond the 15m swing high of 2026-06-26 21:45 (1.8090) with delta 7339 — the rejection that justified the trade failed (price accepted beyond the level)
- Fees $0.0072 · slippage $0.0029 · funding -$0.0007 · **net -$0.0334** · balance after $8.7838 · final result: CLOSE EARLY – THESIS INVALIDATED

### Trade 126 — NEAR-079 — NEARUSDT SHORT — LOSS -$0.0462
- Setup: Liquidity sweep reversal (evidence score 7.5, needed 7)
- Entry: 2026-06-27 13:20:00 UTC at 1.8176 (decision at the 13:20 candle close)
- Structural invalidation / initial stop: 1.8265 (0.49% away) · first objective 1.8090 · initial take profit 1.8035 — previous-day POC · planned risk/reward 1:1.60
- Position: 4 NEAR = $7.2705 (82.77% of the $8.7838 balance), leverage 1x · planned loss $0.0353 = 0.40% of balance (cut down by the 1x limit; 10% risk would have needed $181.0431)
- Why it was opened:
  - Liquidity: price swept the previous-day value-area high (VAH) at 1.8230 (extreme 1.8250) and the 5m candle closed back below it at 1.8190 (2 resting levels taken) — failed breakout
  - Absorption: the sweep candles carried net buying delta of 79186 (62% of an average candle's volume) yet price could not stay beyond the level — aggressive buyers trapped
  - Delta reversal: previous three candles net delta 112354, entry candle delta -280842
  - Price action: rejection wick is 67% of the sweep candle
  - Higher timeframe — range (balanced): 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings rising, 24h net delta -0.0% of volume
  - Location: the level is a higher-timeframe resistance
  - Location: price is at a premium above the previous-day POC 1.8035
- Held through 3 five-minute reviews without action.
- Exits:
  - 2026-06-27 13:38:36 — **STOP LOSS** at 1.8274, qty 4, -$0.0389 before fees — Price traded through the initial stop 1.8265 — the structural invalidation level was broken
- Fees $0.0073 · slippage $0.0029 · funding $0.0000 · **net -$0.0462** · balance after $8.7376 · final result: STOP LOSS

### Trade 127 — PENGU-061 — PENGUUSDT LONG — LOSS -$0.0340
- Setup: Liquidity sweep reversal (evidence score 7, needed 6.5)
- Entry: 2026-06-27 17:15:00 UTC at 0.006391 (decision at the 17:15 candle close)
- Structural invalidation / initial stop: 0.006349 (0.67% away) · first objective 0.006431 · initial take profit 0.006502 — 15m swing high of 2026-06-27 16:30 · planned risk/reward 1:2.60
- Position: 1365 PENGU = $8.7241 (99.85% of the $8.7376 balance), leverage 1x · planned loss $0.0581 = 0.66% of balance (cut down by the 1x limit; 10% risk would have needed $131.2492)
- Why it was opened:
  - Liquidity: price swept the 15m swing low of 2026-06-27 15:15 at 0.006380 (extreme 0.006358) and the 5m candle closed back above it at 0.006390 — failed breakdown
  - Absorption: the sweep candles carried net selling delta of -12324121 (55% of an average candle's volume) yet price could not stay beyond the level — aggressive sellers trapped
  - Delta reversal: previous three candles net delta -16403425, entry candle delta 2196067
  - Exhaustion: price made a lower low than the swing but cumulative delta did not (divergence)
  - Higher timeframe aligned — uptrend: 1h close above 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings mixed, 24h net delta 5.4% of volume
- Held through 3 five-minute reviews without action.
- Exits:
  - 2026-06-27 17:35:03 — **CLOSE EARLY – THESIS INVALIDATED** at 0.006373, qty 1365, -$0.0253 before fees — 5m candle closed at 0.006374, back beyond the 15m swing low of 2026-06-27 15:15 (0.006380) with delta -3902879 — the rejection that justified the trade failed (price accepted beyond the level)
- Fees $0.0087 · slippage $0.0035 · funding $0.0000 · **net -$0.0340** · balance after $8.7036 · final result: CLOSE EARLY – THESIS INVALIDATED

### Trade 128 — PENGU-062 — PENGUUSDT LONG — LOSS -$0.0417
- Setup: Liquidity sweep reversal (evidence score 7, needed 6.5)
- Entry: 2026-06-27 19:45:01 UTC at 0.006225 (decision at the 19:45 candle close)
- Structural invalidation / initial stop: 0.006186 (0.63% away) · first objective 0.006264 · initial take profit 0.006341 — measured 3R objective (no structural level between 2R and 5R) · planned risk/reward 1:2.97
- Position: 1396 PENGU = $8.6904 (99.85% of the $8.7036 balance), leverage 1x · planned loss $0.0545 = 0.63% of balance (cut down by the 1x limit; 10% risk would have needed $138.8898)
- Why it was opened:
  - Liquidity: price swept the 15m swing low of 2026-06-27 12:30 at 0.006214 (extreme 0.006193) and the 5m candle closed back above it at 0.006225 — failed breakdown
  - Absorption: the sweep candles carried net selling delta of -29254818 (169% of an average candle's volume) yet price could not stay beyond the level — aggressive sellers trapped
  - Delta reversal: previous three candles net delta -52994189, entry candle delta 2056809
  - Price action: engulfing entry candle
  - Higher timeframe aligned — uptrend: 1h close above 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings mixed, 24h net delta 2.6% of volume
- Held through 11 five-minute reviews without action.
- Exits:
  - 2026-06-27 20:45:01 — **CLOSE EARLY – THESIS INVALIDATED** at 0.006202, qty 1396, -$0.0328 before fees — 5m candle closed at 0.006203, back beyond the 15m swing low of 2026-06-27 12:30 (0.006214) with delta -2271047 — the rejection that justified the trade failed (price accepted beyond the level)
- Fees $0.0087 · slippage $0.0035 · funding $0.0003 · **net -$0.0417** · balance after $8.6619 · final result: CLOSE EARLY – THESIS INVALIDATED

### Trade 129 — PENGU-063 — PENGUUSDT LONG — LOSS -$0.1025
- Setup: Liquidity sweep reversal (evidence score 8, needed 6.5)
- Entry: 2026-06-27 21:20:02 UTC at 0.006214 (decision at the 21:20 candle close)
- Structural invalidation / initial stop: 0.006148 (1.07% away) · first objective 0.006278 · initial take profit 0.006419 — 15m swing high of 2026-06-27 17:45 · planned risk/reward 1:3.09
- Position: 1392 PENGU = $8.6502 (99.87% of the $8.6619 balance), leverage 1x · planned loss $0.0922 = 1.06% of balance (cut down by the 1x limit; 10% risk would have needed $81.2761)
- Why it was opened:
  - Liquidity: price swept the 15m swing low of 2026-06-27 01:30 at 0.006163 (extreme 0.006153) and the 5m candle closed back above it at 0.006213 — failed breakdown
  - Absorption: the sweep candles carried net selling delta of -9425170 (69% of an average candle's volume) yet price could not stay beyond the level — aggressive sellers trapped
  - Delta reversal: previous three candles net delta -7400138, entry candle delta 3113243
  - Price action: rejection wick is 85% of the sweep candle and engulfing entry candle
  - Exhaustion: price made a lower low than the swing but cumulative delta did not (divergence)
  - Higher timeframe aligned — uptrend: 1h close above 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings mixed, 24h net delta 2.7% of volume
- Held through 6 five-minute reviews without action.
- Exits:
  - 2026-06-27 21:51:21 — **STOP LOSS** at 0.006147, qty 1392, -$0.0939 before fees — Price traded through the initial stop 0.006148 — the structural invalidation level was broken
- Fees $0.0086 · slippage $0.0034 · funding $0.0000 · **net -$0.1025** · balance after $8.5593 · final result: STOP LOSS

### Trade 130 — NEAR-081 — NEARUSDT LONG — LOSS -$0.0506
- Setup: Liquidity sweep reversal (evidence score 8, needed 6.5)
- Entry: 2026-06-28 04:45:01 UTC at 1.8904 (decision at the 04:45 candle close)
- Structural invalidation / initial stop: 1.8802 (0.54% away) · first objective 1.9090 · initial take profit 1.9190 — 15m swing high of 2026-06-28 03:00 · planned risk/reward 1:2.82
- Position: 4 NEAR = $7.5615 (88.34% of the $8.5593 balance), leverage 1x · planned loss $0.0406 = 0.47% of balance (cut down by the 1x limit; 10% risk would have needed $159.4526)
- Why it was opened:
  - Liquidity: price swept the 15m swing low of 2026-06-28 01:00 at 1.8840 (extreme 1.8820) and the 5m candle closed back above it at 1.8900 (2 resting levels taken) — failed breakdown
  - Absorption: the sweep candles carried net selling delta of -97789 (50% of an average candle's volume) yet price could not stay beyond the level — aggressive sellers trapped
  - Delta reversal: previous three candles net delta -207973, entry candle delta 36556
  - Price action: rejection wick is 57% of the sweep candle
  - Exhaustion: price made a lower low than the swing but cumulative delta did not (divergence)
  - Higher timeframe aligned — uptrend: 1h close above 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings rising, 24h net delta 3.2% of volume
- Held through 3 five-minute reviews without action.
- Exits:
  - 2026-06-28 05:03:48 — **STOP LOSS** at 1.8796, qty 4, -$0.0430 before fees — Price traded through the initial stop 1.8802 — the structural invalidation level was broken
- Fees $0.0075 · slippage $0.0030 · funding $0.0000 · **net -$0.0506** · balance after $8.5088 · final result: STOP LOSS

### Trade 131 — PENGU-064 — PENGUUSDT LONG — LOSS -$0.0408
- Setup: Liquidity sweep reversal (evidence score 7.5, needed 6.5)
- Entry: 2026-06-28 05:15:03 UTC at 0.006160 (decision at the 05:15 candle close)
- Structural invalidation / initial stop: 0.006138 (0.36% away) · first objective 0.006202 · initial take profit 0.006208 — 15m swing high of 2026-06-28 03:45 · planned risk/reward 1:2.16
- Position: 1379 PENGU = $8.4950 (99.84% of the $8.5088 balance), leverage 1x · planned loss $0.0306 = 0.36% of balance (cut down by the 1x limit; 10% risk would have needed $236.5365)
- Why it was opened:
  - Liquidity: price swept the 1h swing low of 2026-06-28 02:00 at 0.006148 (extreme 0.006143) and the 5m candle closed back above it at 0.006160 (2 resting levels taken) — failed breakdown
  - Absorption: the sweep candles carried net selling delta of -24257035 (512% of an average candle's volume) yet price could not stay beyond the level — aggressive sellers trapped
  - Delta reversal: previous three candles net delta -28809064, entry candle delta 7341320
  - Higher timeframe aligned — uptrend: 1h close above 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings mixed, 24h net delta 0.1% of volume
  - Location: the level is a higher-timeframe support
  - Location: price is at a discount below the previous-day POC 0.006252
- Held through 2 five-minute reviews without action.
- Exits:
  - 2026-06-28 05:25:43 — **STOP LOSS** at 0.006137, qty 1379, -$0.0324 before fees — Price traded through the initial stop 0.006138 — the structural invalidation level was broken
- Fees $0.0085 · slippage $0.0034 · funding $0.0000 · **net -$0.0408** · balance after $8.4679 · final result: STOP LOSS

### Trade 132 — NEAR-082 — NEARUSDT LONG — LOSS -$0.1031
- Setup: Liquidity sweep reversal (evidence score 7.5, needed 7)
- Entry: 2026-06-28 10:50:00 UTC at 1.8534 (decision at the 10:50 candle close)
- Structural invalidation / initial stop: 1.8308 (1.22% away) · first objective 1.8875 · initial take profit 1.9090 — 15m swing high of 2026-06-28 04:00 · planned risk/reward 1:2.47
- Position: 4 NEAR = $7.4135 (87.55% of the $8.4679 balance), leverage 1x · planned loss $0.0902 = 1.07% of balance (cut down by the 1x limit; 10% risk would have needed $69.6031)
- Why it was opened:
  - Liquidity: price swept the 1h swing low of 2026-06-28 06:00 at 1.8390 (extreme 1.8330) and the 5m candle closed back above it at 1.8530 (2 resting levels taken) — failed breakdown
  - Absorption: the sweep candles carried net selling delta of -644082 (382% of an average candle's volume) yet price could not stay beyond the level — aggressive sellers trapped
  - Delta reversal: previous three candles net delta -935532, entry candle delta 161879
  - Price action: rejection wick is 58% of the sweep candle
  - Higher timeframe — range (balanced): 1h close above 1h EMA50, 1h EMA20 above EMA50, 4h close below 4h EMA20, 1h swings falling, 24h net delta 1.3% of volume
  - Location: the level is a higher-timeframe support
  - Location: price is at a discount below the previous-day POC 1.8875
- Held through 76 five-minute reviews without action.
- Exits:
  - 2026-06-28 17:11:35 — **STOP LOSS** at 1.8296, qty 4, -$0.0949 before fees — Price traded through the initial stop 1.8308 — the structural invalidation level was broken
- Fees $0.0074 · slippage $0.0029 · funding $0.0007 · **net -$0.1031** · balance after $8.3649 · final result: STOP LOSS

### Trade 133 — PENGU-065 — PENGUUSDT LONG — WIN $0.0183
- Setup: Liquidity sweep reversal (evidence score 7.5, needed 7)
- Entry: 2026-06-28 17:35:03 UTC at 0.006125 (decision at the 17:35 candle close)
- Structural invalidation / initial stop: 0.006095 (0.49% away) · first objective 0.006157 · initial take profit 0.006202 — 5-day composite POC · planned risk/reward 1:2.57
- Position: 1364 PENGU = $8.3548 (99.88% of the $8.3649 balance), leverage 1x · planned loss $0.0410 = 0.49% of balance (cut down by the 1x limit; 10% risk would have needed $170.6552)
- Why it was opened:
  - Liquidity: price swept the 1h swing low of 2026-06-28 06:00 at 0.006112 (extreme 0.006101) and the 5m candle closed back above it at 0.006126 (2 resting levels taken) — failed breakdown
  - Absorption: the sweep candles carried net selling delta of -15440123 (86% of an average candle's volume) yet price could not stay beyond the level — aggressive sellers trapped
  - Delta reversal: previous three candles net delta -14580255, entry candle delta 27937066
  - Exhaustion: price made a lower low than the swing but cumulative delta did not (divergence)
  - Higher timeframe — range (balanced): 1h close below 1h EMA50, 1h EMA20 above EMA50, 4h close above 4h EMA20, 1h swings rising, 24h net delta -2.7% of volume
  - Location: the level is a higher-timeframe support
  - Location: price is at a discount below the previous-day POC 0.006252
- While open:
  - 2026-06-28 17:53:02 — Stop moved to breakeven + costs (0.006134) after the partial exit
- Held through 12 five-minute reviews without action.
- Exits:
  - 2026-06-28 17:53:02 — **PARTIALLY CLOSE** at 0.006157, qty 682, $0.0215 before fees — First objective reached at 0.006157 (1.05R) — half taken off into the first opposing level
  - 2026-06-28 18:36:05 — **BREAKEVEN STOP** at 0.006133, qty 682, $0.0051 before fees — Price traded through the breakeven stop 0.006134 — the protected remainder was stopped out
- Fees $0.0084 · slippage $0.0025 · funding $0.0000 · **net $0.0183** · balance after $8.3832 · final result: BREAKEVEN STOP

### Trade 134 — NEAR-083 — NEARUSDT LONG — LOSS -$0.0102
- Setup: Liquidity sweep reversal (evidence score 7, needed 7)
- Entry: 2026-06-28 19:55:02 UTC at 1.8254 (decision at the 19:55 candle close)
- Structural invalidation / initial stop: 1.8091 (0.89% away) · first objective 1.8540 · initial take profit 1.8850 — 15m swing high of 2026-06-28 14:30 · planned risk/reward 1:3.67
- Position: 4 NEAR = $7.3015 (87.10% of the $8.3832 balance), leverage 1x · planned loss $0.0650 = 0.77% of balance (cut down by the 1x limit; 10% risk would have needed $94.2399)
- Why it was opened:
  - Liquidity: price swept the 15m swing low of 2026-06-27 13:30 at 1.8150 (extreme 1.8110) and the 5m candle closed back above it at 1.8250 (2 resting levels taken) — failed breakdown
  - Absorption: the sweep candles carried net selling delta of -181358 (118% of an average candle's volume) yet price could not stay beyond the level — aggressive sellers trapped
  - Delta reversal: previous three candles net delta -291479, entry candle delta 57330
  - Diagonal imbalances in the entry candle: 2 buy vs 0 sell
  - Price action: rejection wick is 55% of the sweep candle and engulfing entry candle
  - Higher timeframe — range (balanced): 1h close below 1h EMA50, 1h EMA20 above EMA50, 4h close below 4h EMA20, 1h swings mixed, 24h net delta -2.8% of volume
  - Location: price is at a discount below the previous-day POC 1.8875
- Held through 0 five-minute reviews without action.
- Exits:
  - 2026-06-28 20:00:00 — **CLOSE EARLY – THESIS INVALIDATED** at 1.8246, qty 4, -$0.0029 before fees — Higher-timeframe context turned against the trade — downtrend: 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings mixed, 24h net delta -1.8% of volume
- Fees $0.0073 · slippage $0.0029 · funding $0.0000 · **net -$0.0102** · balance after $8.3730 · final result: CLOSE EARLY – THESIS INVALIDATED

### Trade 135 — PENGU-066 — PENGUUSDT SHORT — LOSS -$0.0792
- Setup: Liquidity sweep reversal (evidence score 7, needed 6.5)
- Entry: 2026-06-29 01:05:03 UTC at 0.006075 (decision at the 01:05 candle close)
- Structural invalidation / initial stop: 0.006124 (0.81% away) · first objective 0.005981 · initial take profit 0.005924 — 15m swing low of 2026-06-26 14:30 · planned risk/reward 1:3.06
- Position: 1376 PENGU = $8.3589 (99.83% of the $8.3730 balance), leverage 1x · planned loss $0.0678 = 0.81% of balance (cut down by the 1x limit; 10% risk would have needed $103.1590)
- Why it was opened:
  - Liquidity: price swept the 15m swing high of 2026-06-28 23:45 at 0.006115 (extreme 0.006116) and the 5m candle closed back below it at 0.006075 — failed breakout
  - Delta reversal: previous three candles net delta 5361099, entry candle delta -5578892
  - Price action: engulfing entry candle
  - Exhaustion: price made a higher high than the swing but cumulative delta did not (divergence)
  - Higher timeframe aligned — downtrend: 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings mixed, 24h net delta 1.2% of volume
- Held through 19 five-minute reviews without action.
- Exits:
  - 2026-06-29 02:42:53 — **STOP LOSS** at 0.006126, qty 1376, -$0.0708 before fees — Price traded through the initial stop 0.006124 — the structural invalidation level was broken
- Fees $0.0084 · slippage $0.0034 · funding $0.0000 · **net -$0.0792** · balance after $8.2938 · final result: STOP LOSS

### Trade 136 — PENGU-067 — PENGUUSDT SHORT — WIN $0.0111
- Setup: Liquidity sweep reversal (evidence score 6.5, needed 6.5)
- Entry: 2026-06-29 12:20:00 UTC at 0.006276 (decision at the 12:20 candle close)
- Structural invalidation / initial stop: 0.006302 (0.42% away) · first objective 0.006254 · initial take profit 0.006202 — 5-day composite POC · planned risk/reward 1:2.77
- Position: 1320 PENGU = $8.2840 (99.88% of the $8.2938 balance), leverage 1x · planned loss $0.0349 = 0.42% of balance (cut down by the 1x limit; 10% risk would have needed $197.0365)
- Why it was opened:
  - Liquidity: price swept the 1h swing high of 2026-06-28 12:00 at 0.006280 (extreme 0.006294) and the 5m candle closed back below it at 0.006278 (3 resting levels taken) — failed breakout
  - Absorption: the sweep candles carried net buying delta of 20641540 (163% of an average candle's volume) yet price could not stay beyond the level — aggressive buyers trapped
  - Higher timeframe aligned — downtrend: 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings mixed, 24h net delta 2.5% of volume
  - Location: the level is a higher-timeframe resistance
  - Location: price is at a premium above the previous-day POC 0.006152
- While open:
  - 2026-06-29 12:23:24 — Stop moved to breakeven + costs (0.006266) after the partial exit
- Held through 1 five-minute reviews without action.
- Exits:
  - 2026-06-29 12:23:24 — **PARTIALLY CLOSE** at 0.006254, qty 660, $0.0145 before fees — First objective reached at 0.006254 (0.83R) — half taken off into the first opposing level
  - 2026-06-29 12:25:55 — **BREAKEVEN STOP** at 0.006268, qty 660, $0.0049 before fees — Price traded through the breakeven stop 0.006266 — the protected remainder was stopped out
- Fees $0.0083 · slippage $0.0025 · funding $0.0000 · **net $0.0111** · balance after $8.3049 · final result: BREAKEVEN STOP

### Trade 137 — NEAR-084 — NEARUSDT SHORT — LOSS -$0.1067
- Setup: Liquidity sweep reversal (evidence score 7.5, needed 7)
- Entry: 2026-06-29 17:25:01 UTC at 1.8916 (decision at the 17:25 candle close)
- Structural invalidation / initial stop: 1.9160 (1.29% away) · first objective 1.8505 · initial take profit 1.8390 — 15m swing low of 2026-06-29 16:15 · planned risk/reward 1:2.16
- Position: 4 NEAR = $7.5665 (91.11% of the $8.3049 balance), leverage 1x · planned loss $0.0973 = 1.17% of balance (cut down by the 1x limit; 10% risk would have needed $64.5660)
- Why it was opened:
  - Liquidity: price swept the 15m swing high of 2026-06-28 04:00 at 1.9090 (extreme 1.9130) and the 5m candle closed back below it at 1.8920 — failed breakout
  - Absorption: the sweep candles carried net buying delta of 783964 (325% of an average candle's volume) yet price could not stay beyond the level — aggressive buyers trapped
  - Delta reversal: previous three candles net delta 906557, entry candle delta -171511
  - Diagonal imbalances in the entry candle: 0 buy vs 2 sell
  - Exhaustion: price made a higher high than the swing but cumulative delta did not (divergence)
  - Higher timeframe — range (distributing): 1h close above 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings falling, 24h net delta -8.2% of volume
  - Location: price is at a premium above the previous-day POC 1.8505
- Held through 8 five-minute reviews without action.
- Exits:
  - 2026-06-29 18:08:35 — **STOP LOSS** at 1.9164, qty 4, -$0.0990 before fees — Price traded through the initial stop 1.9160 — the structural invalidation level was broken
- Fees $0.0076 · slippage $0.0030 · funding $0.0000 · **net -$0.1067** · balance after $8.1983 · final result: STOP LOSS

### Trade 138 — PENGU-068 — PENGUUSDT SHORT — LOSS -$0.0685
- Setup: Trend pullback continuation (evidence score 7, needed 7)
- Entry: 2026-06-30 16:00:00 UTC at 0.006033 (decision at the 16:00 candle close)
- Structural invalidation / initial stop: 0.006091 (0.97% away) · first objective 0.005970 · initial take profit 0.005907 — 15m swing low of 2026-06-30 13:00 · planned risk/reward 1:2.16
- Position: 1357 PENGU = $8.1865 (99.86% of the $8.1983 balance), leverage 1x · planned loss $0.0792 = 0.97% of balance (cut down by the 1x limit; 10% risk would have needed $84.7722)
- Why it was opened:
  - Higher timeframe aligned — downtrend: 1h close below 1h EMA50, 1h EMA20 below EMA50, 4h close below 4h EMA20, 1h swings falling, 24h net delta -10.3% of volume
  - Location: pullback into the previous-day VAL (acceptance below value) at 0.006075 (extreme 0.006084), close back below at 0.006033
  - Delta reversal: pullback candles net delta 8658078, entry candle delta -209906
  - Absorption: candles testing the level carried net delta 7212529 against the trend but the level held
  - Price action: momentum-shift candle closed beyond the prior candle's low
- Held through 27 five-minute reviews without action.
- Exits:
  - 2026-06-30 18:20:00 — **CLOSE EARLY – THESIS INVALIDATED** at 0.006077, qty 1357, -$0.0603 before fees — 5m candle closed at 0.006076, back beyond the previous-day VAL (acceptance below value) (0.006075) with delta 5167667 — the rejection that justified the trade failed (price accepted beyond the level)
- Fees $0.0082 · slippage $0.0033 · funding $0.0000 · **net -$0.0685** · balance after $8.1298 · final result: CLOSE EARLY – THESIS INVALIDATED

## 10. Files
- `plan41-account-trades.csv` — every account trade
- `plan41-all-decisions.csv` — every trade idea of the strategy with evidence, exits, result in R, and whether the account could take it
- `plan41-no-trade-decisions.csv` — recorded NO TRADE decisions
- `plan41-daily.csv` — 30 daily rows
- `plan41-summary.json` — all totals
- Research folder `research/plan-41`: strategy (`orderflow.ts`), trade-by-trade replay (`run-coin.ts`), account and report (`account.ts`), 5-minute footprint data with per-level volumes, funding rates and the list of Binance source files (`data/`).
