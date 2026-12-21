# Plan-69 — CISD Strategy (15M entry, 4H filter): signal backtest, NEARUSDT and LINKUSDT, June / July / November 2026

Data: Binance USDT-M futures public klines (fapi.binance.com); 15m and 4h candles, 1m candles for entries and exits, to 2026-12-21 07:00 UTC. Each month was run on its own with exactly 30 earlier days loaded. Backtest only: nothing was traded or sent, and no result is invented.

A signal = a CISD candle that passed entry rules 1 to 3 (HTF tap, liquidity sweep, strong close beyond the origin) inside 07:00-20:00 UTC: the moment a limit order would be placed. A trade = a signal whose limit order was filled.

## 1. Total

| | Signals | Trades | TP hit | SL hit | Open | Win rate | Profit factor | Expectancy | Total R before costs | Total R after costs | Max drawdown | Average R:R |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **Both pairs, 3 months** | 86 | 51 | 17 | 34 | 0 | 33.3% | 1.39 | +0.28R | +17.00R | +14.14R | 5.19% | 1:2.78 |
| LONG (BUY) | 38 | 21 | 8 | 13 | 0 | 38.1% | 1.70 | +0.47R | +11.00R | +9.77R | 7.17% | 1:2.76 |
| SHORT (SELL) | 48 | 30 | 9 | 21 | 0 | 30.0% | 1.19 | +0.15R | +6.00R | +4.37R | 7.89% | 1:2.79 |

Of the 86 signals: 51 became trades, 5 orders were never filled, 30 were skipped because the pair already had an order or an open trade. Win rate, profit factor, expectancy and drawdown are after costs; drawdown is at 1% risk per trade. Planned R:R is 1:3; "Average R:R" is the average win divided by the average loss after costs.

## 2. By pair

| Pair | Signals | Trades | TP hit | SL hit | Open | Win rate | Profit factor | Expectancy | Total R before costs | Total R after costs | Max drawdown | Average R:R |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| NEARUSDT | 43 | 21 | 8 | 13 | 0 | 38.1% | 1.76 | +0.49R | +11.00R | +10.28R | 3.25% | 1:2.85 |
| LINKUSDT | 43 | 30 | 9 | 21 | 0 | 30.0% | 1.17 | +0.13R | +6.00R | +3.86R | 4.44% | 1:2.73 |

## 3. By month

| Month | Signals | Trades | TP hit | SL hit | Open | Win rate | Profit factor | Expectancy | Total R before costs | Total R after costs | Max drawdown | Average R:R |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| June | 33 | 19 | 6 | 13 | 0 | 31.6% | 1.29 | +0.21R | +5.00R | +4.04R | 4.38% | 1:2.80 |
| July | 24 | 13 | 5 | 8 | 0 | 38.5% | 1.67 | +0.45R | +7.00R | +5.90R | 4.44% | 1:2.67 |
| November | 29 | 19 | 6 | 13 | 0 | 31.6% | 1.31 | +0.22R | +5.00R | +4.20R | 5.19% | 1:2.83 |

## 4. By pair and month

| Pair | Month | Signals | Trades | TP hit | SL hit | Open | Win rate | Profit factor | Expectancy | Total R before costs | Total R after costs | Max drawdown | Average R:R |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| NEARUSDT | June | 16 | 9 | 4 | 5 | 0 | 44.4% | 2.25 | +0.74R | +7.00R | +6.63R | 3.12% | 1:2.81 |
| NEARUSDT | July | 9 | 2 | 1 | 1 | 0 | 50.0% | 2.82 | +0.97R | +2.00R | +1.93R | 1.06% | 1:2.82 |
| NEARUSDT | November | 18 | 10 | 3 | 7 | 0 | 30.0% | 1.24 | +0.17R | +2.00R | +1.71R | 3.25% | 1:2.89 |
| LINKUSDT | June | 17 | 10 | 2 | 8 | 0 | 20.0% | 0.70 | -0.26R | -2.00R | -2.59R | 3.44% | 1:2.79 |
| LINKUSDT | July | 15 | 11 | 4 | 7 | 0 | 36.4% | 1.51 | +0.36R | +5.00R | +3.97R | 4.44% | 1:2.64 |
| LINKUSDT | November | 11 | 9 | 3 | 6 | 0 | 33.3% | 1.39 | +0.28R | +3.00R | +2.48R | 3.13% | 1:2.77 |

## 5. Signals that did not become a trade

| Reason | Signals |
|---|---|
| SKIPPED: pair already has an order or open trade | 30 |
| no retest within 20 candles | 5 |

## 6. Confirmation tags (preferred, not required)

| Tag | Signals | Trades | TP hit | SL hit | Open | Win rate | Profit factor | Expectancy | Total R before costs | Total R after costs | Max drawdown | Average R:R |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Volume expansion: yes | 42 | 23 | 5 | 18 | 0 | 21.7% | 0.78 | -0.18R | -3.00R | -4.22R | 7.65% | 1:2.81 |
| Volume expansion: no | 44 | 28 | 12 | 16 | 0 | 42.9% | 2.06 | +0.66R | +20.00R | +18.36R | 4.26% | 1:2.75 |
| FVG: yes | 75 | 44 | 15 | 29 | 0 | 34.1% | 1.45 | +0.31R | +16.00R | +13.75R | 6.14% | 1:2.80 |
| FVG: no | 11 | 7 | 2 | 5 | 0 | 28.6% | 1.07 | +0.06R | +1.00R | +0.39R | 5.41% | 1:2.68 |
| Volume and FVG: both yes | 39 | 21 | 5 | 16 | 0 | 23.8% | 0.88 | -0.10R | -1.00R | -2.08R | 7.03% | 1:2.81 |
| Sweep candle closed back inside within 3 candles: yes | 70 | 40 | 11 | 29 | 0 | 27.5% | 1.05 | +0.04R | +4.00R | +1.49R | 8.12% | 1:2.76 |
| Sweep closed back inside: no (origin break only) | 16 | 11 | 6 | 5 | 0 | 54.5% | 3.40 | +1.15R | +13.00R | +12.65R | 2.09% | 1:2.83 |

## 7. Rejected CISD signals

CISD candles found in the three months: 2519. Outside 07:00-20:00 UTC: 1150. Inside the session: 1369, of which 86 passed and 1283 were rejected:

| Reason | Rejected CISD |
|---|---|
| no sweep | 798 |
| no HTF tap + no sweep | 449 |
| no HTF tap | 36 |
| (tag only) no FVG among the rejected | 649 |
| (tag only) no FVG among the 86 signals | 11 |

Every rejected CISD is listed with its reason in plan69-rejected-cisd.csv. Also seen, in the loaded candles (each month with its 30 earlier days): 824 first closes beyond a swept leg's origin that were not strong candles (body under 60%); these are not CISD candles.

## 8. The 5 worst losing trades

| ID | Pair | Side | Entry time (UTC) | Entry | Stop loss | Exit | Exit time (UTC) | Result after costs | Exit reason |
|---|---|---|---|---|---|---|---|---|---|
| CISD69-039 | LINKUSDT | SELL | 2026-07-11 07:56 | 7.988 | 8.019 | 8.019 | 2026-07-11 12:52 | -1.23R | stop loss beyond the sweep extreme hit |
| CISD69-070 | LINKUSDT | SELL | 2026-11-15 12:08 | 9.251 | 9.3 | 9.3 | 2026-11-15 12:26 | -1.17R | stop loss beyond the sweep extreme hit |
| CISD69-018 | NEARUSDT | BUY | 2026-06-17 10:02 | 2.279 | 2.263 | 2.263 | 2026-06-17 11:03 | -1.13R | stop loss beyond the sweep extreme hit |
| CISD69-044 | LINKUSDT | SELL | 2026-07-15 10:02 | 8.376 | 8.438 | 8.438 | 2026-07-15 12:20 | -1.12R | stop loss beyond the sweep extreme hit |
| CISD69-055 | LINKUSDT | BUY | 2026-07-28 13:13 | 8.321 | 8.26 | 8.26 | 2026-07-28 13:33 | -1.12R | stop loss beyond the sweep extreme hit |

Every loss is one full stop (−1R before costs); the ones above cost the most because the stop was closest to the entry, so fees and slippage are a larger part of the risk.

## 9. Variants the PDF asks to test separately

| Variant | Signals | Trades | TP hit | SL hit | Open | Win rate | Profit factor | Expectancy | Total R before costs | Total R after costs | Max drawdown | Average R:R |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Main: zone entry, TP 3R | 86 | 51 | 17 | 34 | 0 | 33.3% | 1.39 | +0.28R | +17.00R | +14.14R | 5.19% | 1:2.78 |
| TP 2R | 86 | 54 | 20 | 34 | 0 | 37.0% | 1.08 | +0.05R | +6.00R | +2.92R | 8.82% | 1:1.84 |
| TP next liquidity | 86 | 6 | 1 | 5 | 0 | 16.7% | 0.46 | -0.49R | -2.45R | -2.92R | 3.17% | 1:2.30 |
| 50% off at 1.5R | 86 | 51 | 17 | 30 | 0 | 41.2% | 1.20 | +0.13R | +9.21R | +6.41R | 6.14% | 1:1.71 |
| FVG entry | 86 | 40 | 10 | 30 | 0 | 25.0% | 0.92 | -0.06R | -0.00R | -2.46R | 9.16% | 1:2.77 |

"50% off at 1.5R": half the position closes at 1.5R, the rest runs to 3R with the stop unchanged (4 trades took the half and were then stopped; they count as small wins). "TP next liquidity": target = nearest untouched 15M swing on the other side, used only when it is 2R or more away. "FVG entry": limit at the first edge of the FVG instead of the origin zone, TP 3R; signals without an FVG have no order.

## 10. Rules used, and every point the PDF leaves open

From the PDF, used as written: swing = 2 candles each side, known after the right 2 close; equal highs / lows within 0.25 x ATR(14); strong candle = body at least 60% of range; volume expansion = 1.5 x the 20-candle average; HTF tap valid 32 candles of 15M; CISD = strong candle that CLOSES beyond the origin open; limit entry, never at market; stop = sweep extreme + 0.1 x ATR; TP 3R; one trade per pair; entries 07:00-20:00 UTC; cancel after 20 candles, target first, close beyond the far side, sweep extreme broken; maker 0.02%, taker 0.05%, slippage 0.02% on stop exits; SL and TP together = SL; no TP on the entry candle; 30 earlier days per month.

Open points, fixed before any result was seen:

- 4H was available, so the filter is 4H only (Daily / Weekly levels are the PDF's fallback and were not needed). 4H zones: FVG; order block / supply-demand = last opposite candle before a strong 4H candle that closes beyond the latest 4H swing; swing level = body edge to wick of a 4H swing candle. A zone is unbroken until a 4H candle closes through it.
- Tap = a 15M candle trading into such a zone within the 32 candles up to the CISD candle, the zone being already known then and still unbroken at the signal.
- Equal highs / lows: any two confirmed 15M swings in the previous 96 candles (24 hours), untouched since. Sweep = a candle trades beyond them. The PDF accepts "closes back inside within 3 candles OR the reversal breaks the origin"; the CISD is that origin break, so the close-back is recorded as a tag, not required.
- Delivery leg = the unbroken run of same-colour candles that made the sweep (if the sweeping candle is the opposite colour, the run that ended just before it). Origin zone = open to wick of its first candle. A swept leg waits for its CISD until a newer sweep in the same direction replaces it (the PDF gives no time limit).
- The first close beyond the origin open must itself be the strong candle; if it is weak, the setup is dropped.
- Entry edge: the near edge of the origin zone (the wick end). If the CISD candle closed inside the zone, the body end (origin open) is used, so the order is never at market.
- The limit order is placed at the close of the CISD candle and fills on a touch. A touch outside 07:00-20:00 UTC cancels the order. A waiting order counts as the pair's one trade.
- Entries and exits are followed on 1m candles, so "same candle" means the same minute: stop first, and no TP in the entry minute.
- "Skip ranges with no clear swings" has no number in the PDF; it is covered only by the need for two confirmed equal swings.
- Win = positive result after costs. Drawdown compounds 1% risk per trade in order of exit time.

## 11. Checks

Every order in every variant was recalculated by a separate program straight from the 1m candles (fill, cancel, exit, result after costs). The signal detection itself is covered by unit tests on hand-made candles, not by a second program.

Files: plan69-signals.csv (every signal and its result), plan69-trades-all-variants.csv, plan69-rejected-cisd.csv.
