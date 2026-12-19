# Plan-60 — CISD Reversal Strategy backtest (LONG and SHORT, 1H setup, 1m entry, TP 1:10)

Binance spot USDT pairs · 10 coins (BTC, ETH, SOL, BNB, XRP, DOGE, ADA, AVAX, LINK, NEAR) · triggers from 1–30 June, 1–31 July and 1–30 November 2026 (UTC) · break-even win rate for 1:10 = 9.09% before fees

Data tested: 10 of 10 coins complete (21,840 hourly candles checked as possible trigger candles, in both directions; 1m candles continuous from 1 June to 18 December 2026, no gaps). No coin or month is missing.

## 1. Overall summary

| Scope | Setups found | Signals taken | TP | SL | Unresolved | Win rate TP/(TP+SL) | R won | R lost | Total R (TP +10, SL -1) | Net R after fees (0.05% per side) | Profit factor | Longest losing streak | Average risk % |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| All coins, all three months | 9 | 8 | 1 | 7 | 0 | 12.50% | +10 | -7 | +3.00 | -16.01 | 1.43 | 7 | 0.117% |

## 2. Per month and per coin

| Month | Setups found | Signals taken | TP | SL | Unresolved | Win rate TP/(TP+SL) | R won | R lost | Total R (TP +10, SL -1) | Net R after fees (0.05% per side) | Profit factor | Longest losing streak | Average risk % |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| June | 3 | 3 | 1 | 2 | 0 | 33.33% | +10 | -2 | +8.00 | -3.50 | 5.00 | 2 | 0.060% |
| July | 3 | 3 | 0 | 3 | 0 | 0.00% | +0 | -3 | -3.00 | -6.92 | 0.00 | 3 | 0.121% |
| November | 3 | 2 | 0 | 2 | 0 | 0.00% | +0 | -2 | -2.00 | -5.59 | 0.00 | 2 | 0.197% |

| Coin | Setups found | Signals taken | TP | SL | Unresolved | Win rate TP/(TP+SL) | R won | R lost | Total R (TP +10, SL -1) | Net R after fees (0.05% per side) | Profit factor | Longest losing streak | Average risk % |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| BTCUSDT | 2 | 2 | 1 | 1 | 0 | 50.00% | +10 | -1 | +9.00 | +0.01 | 10.00 | 1 | 0.070% |
| ETHUSDT | 0 | 0 | 0 | 0 | 0 | – | +0 | -0 | +0.00 | +0.00 | – | 0 | – |
| SOLUSDT | 2 | 2 | 0 | 2 | 0 | 0.00% | +0 | -2 | -2.00 | -7.09 | 0.00 | 2 | 0.039% |
| BNBUSDT | 0 | 0 | 0 | 0 | 0 | – | +0 | -0 | +0.00 | +0.00 | – | 0 | – |
| XRPUSDT | 0 | 0 | 0 | 0 | 0 | – | +0 | -0 | +0.00 | +0.00 | – | 0 | – |
| DOGEUSDT | 0 | 0 | 0 | 0 | 0 | – | +0 | -0 | +0.00 | +0.00 | – | 0 | – |
| ADAUSDT | 0 | 0 | 0 | 0 | 0 | – | +0 | -0 | +0.00 | +0.00 | – | 0 | – |
| AVAXUSDT | 4 | 4 | 0 | 4 | 0 | 0.00% | +0 | -4 | -4.00 | -8.93 | 0.00 | 4 | 0.180% |
| LINKUSDT | 0 | 0 | 0 | 0 | 0 | – | +0 | -0 | +0.00 | +0.00 | – | 0 | – |
| NEARUSDT | 1 | 0 | 0 | 0 | 0 | – | +0 | -0 | +0.00 | +0.00 | – | 0 | – |

## 3. LONG vs SHORT

| Direction | Setups found | Signals taken | TP | SL | Unresolved | Win rate TP/(TP+SL) | R won | R lost | Total R (TP +10, SL -1) | Net R after fees (0.05% per side) | Profit factor | Longest losing streak | Average risk % |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| LONG | 5 | 4 | 1 | 3 | 0 | 25.00% | +10 | -3 | +7.00 | -4.92 | 3.33 | 3 | 0.133% |
| SHORT | 4 | 4 | 0 | 4 | 0 | 0.00% | +0 | -4 | -4.00 | -11.09 | 0.00 | 4 | 0.102% |

| Direction and month | Setups found | Signals taken | TP | SL | Unresolved | Win rate TP/(TP+SL) | R won | R lost | Total R (TP +10, SL -1) | Net R after fees (0.05% per side) | Profit factor | Longest losing streak | Average risk % |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| LONG June | 1 | 1 | 1 | 0 | 0 | 100.00% | +10 | -0 | +10.00 | +1.79 | – | 0 | 0.012% |
| LONG July | 2 | 2 | 0 | 2 | 0 | 0.00% | +0 | -2 | -2.00 | -5.44 | 0.00 | 2 | 0.078% |
| LONG November | 2 | 1 | 0 | 1 | 0 | 0.00% | +0 | -1 | -1.00 | -1.27 | 0.00 | 1 | 0.364% |
| SHORT June | 2 | 2 | 0 | 2 | 0 | 0.00% | +0 | -2 | -2.00 | -5.28 | 0.00 | 2 | 0.084% |
| SHORT July | 1 | 1 | 0 | 1 | 0 | 0.00% | +0 | -1 | -1.00 | -1.48 | 0.00 | 1 | 0.207% |
| SHORT November | 1 | 1 | 0 | 1 | 0 | 0.00% | +0 | -1 | -1.00 | -4.32 | 0.00 | 1 | 0.030% |

## 4. Full trade list (8 trades, by entry time)

| # | Coin | Direction | 1H trigger time (UTC) | Entry time (UTC) | Entry | SL | TP | Risk % | Result | Exit time (UTC) | R |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | BTCUSDT | LONG | 2026-06-02 20:00 | 2026-06-02 21:01 | 67595.99 | 67587.76 | 67678.29 | 0.0122 | TP | 2026-06-02 21:02 | +10.00 |
| 2 | SOLUSDT | SHORT | 2026-06-15 19:00 | 2026-06-15 20:13 | 75.21 | 75.24 | 74.91 | 0.0399 | SL | 2026-06-15 20:14 | -1.00 |
| 3 | BTCUSDT | SHORT | 2026-06-25 10:00 | 2026-06-25 11:07 | 61088.01 | 61166.67 | 60301.41 | 0.1288 | SL | 2026-06-25 11:13 | -1.00 |
| 4 | AVAXUSDT | LONG | 2026-07-05 10:00 | 2026-07-05 11:01 | 6.857 | 6.849 | 6.937 | 0.1167 | SL | 2026-07-05 11:02 | -1.00 |
| 5 | SOLUSDT | LONG | 2026-07-08 16:00 | 2026-07-08 17:26 | 77.39 | 77.36 | 77.69 | 0.0388 | SL | 2026-07-08 17:46 | -1.00 |
| 6 | AVAXUSDT | SHORT | 2026-07-26 03:00 | 2026-07-26 04:10 | 6.756 | 6.77 | 6.616 | 0.2072 | SL | 2026-07-26 04:29 | -1.00 |
| 7 | AVAXUSDT | LONG | 2026-11-15 02:00 | 2026-11-15 03:01 | 7.136 | 7.11 | 7.396 | 0.3643 | SL | 2026-11-15 03:32 | -1.00 |
| 8 | AVAXUSDT | SHORT | 2026-11-26 06:00 | 2026-11-26 07:04 | 6.638 | 6.64 | 6.618 | 0.0301 | SL | 2026-11-26 07:06 | -1.00 |

## 5. Skipped setups

Setups found (all 1H rules passed) but not traded:

| Reason | LONG | SHORT | Total |
|---|---|---|---|
| CANCELLED: price broke the trigger candle | 1 | 0 | 1 |
| **All setups not traded** | 1 | 0 | 1 |

Hourly candles that were not a setup: of 43,680 checks (21,840 hourly candles x 2 directions), 974 had 12 or more trend candles in the 16 before them (595 downtrend, 379 uptrend). 9 of those became setups; the rest failed at the first check below:

| 1H check that failed (windows with 12+ trend candles only) | Count |
|---|---|
| counter-trend candle with a big body | 862 |
| trigger candle did not close beyond the CISD level | 41 |
| no trigger candle (trend colour or doji) | 41 |
| candle before the trigger is not the trend colour | 21 |

## 6. Assumptions

- Market: Binance SPOT candles (public archives). A SHORT is counted as a signal with the same prices; no borrowing or funding cost is modelled.
- Candle colour: bearish = close below open, bullish = close above open. A candle with close = open is neither: it does not count towards the 12 and is not a counter-trend candle.
- "The 16 candles right before the trigger candle" = the 16 closed 1H candles immediately before it; the trigger candle is not one of them. The CISD level is the open of the last counter-trend candle inside those 16. A window with 16 trend candles has no level and gives no setup.
- "Small body": every counter-trend candle in the 16 must have a body strictly smaller than the average body of the trend candles in the same 16. Wicks are ignored.
- Trigger candle: opposite colour to the trend and closes beyond the CISD level; the candle right before it is trend colour. It is decided when that 1H candle closes.
- A setup belongs to the month in which its 1H trigger candle opens. Entries and exits may fall after the month ends (1m data continues to 18 December 2026), so no trade is cut off at a month boundary.
- 1m entry candle, checked from the first 1m candle after the trigger close: "bigger than the previous candle" = larger high-to-low range than the 1m candle before it; closes beyond the zone line; at least 80% of its high-to-low range is beyond the line. Entry = its close.
- SL: the entry candle's low (LONG) / high (SHORT). "No wick" = the low (high) equals the candle body's edge; then the previous 1m candle's low (high) is used. If that still leaves no distance between entry and SL, the candle is not used and the setup keeps waiting.
- TP = entry ± 10 × (entry − SL) exactly, not rounded to the exchange price step.
- Outcome is checked from the 1m candle after the entry candle. SL is touched at low ≤ SL (LONG) / high ≥ SL (SHORT); TP at high ≥ TP / low ≤ TP. Both in one candle = SL.
- Cancel before entry: a 1m candle trades below the trigger candle's low (LONG) or above its high (SHORT) — checked before the entry test on the same candle — or 24 hours (1,440 one-minute candles) pass after the trigger close.
- No overlapping trades per coin, across both directions: a setup whose entry candle closes while another trade on that coin is still open is skipped and not retried.
- Total R: TP = +10R, SL = −1R. Net R = total R minus fees of 0.05% per side (0.10% of the entry price per closed trade, converted to R with that trade's risk). Profit factor = R won ÷ R lost, before fees. No slippage, no account, no position sizing.
- Longest losing streak = SL results in a row by entry time inside the group shown; an unresolved trade neither adds to nor ends a streak.
- Only the 10 required coins were tested; none was added.
- Every one of the 9 setups (traded or not) was re-derived from the raw candles by a separate check (window, CISD level, trigger, first entry candle or cancel/expiry, SL/TP, outcome, no overlap).
- Historical counts only. No orders were placed.
