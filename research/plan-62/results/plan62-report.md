# Plan-62 — CISD 1H / 1m strategy (original PDF, LONG and SHORT), no Stop Loss, Take Profit 1.5% (offline study, signals only)

Binance spot USDT pairs · entries in June, July and November 2026 (UTC) · every signal followed to DATA_END = 2026-12-19 13:00 UTC (close of the latest fully closed 1H candle when the data was downloaded) · numbers and charts only.

Data: 216 of 225 coin-months loaded and complete (75 coins requested). Skipped: MKR — June (1H history: ValueError: No 1H candles); July (1H history: ValueError: No 1H candles); November (1H history: ValueError: No 1H candles) · TON — June (1H history: ValueError: 1H history does not reach DATA_END); July (1H history: ValueError: 1H history does not reach DATA_END); November (1H history: ValueError: 1H history does not reach DATA_END) · EOS — June (1H history: ValueError: No 1H candles); July (1H history: ValueError: No 1H candles); November (1H history: ValueError: No 1H candles).

## 1. Signal table

885 signals — 300 rows or more, so the full table is in plan62-signals.csv only.

Full table with extra columns (CISD level, zone line, last close, results with and without fees): plan62-signals.csv

## 2. Summary

| Group | Total signals | LONG | SHORT | TP HIT | STILL OPEN | TP hit rate |
|---|---|---|---|---|---|---|
| Overall | 885 | 453 | 432 | 861 | 24 | 97.29% |
| June | 245 | 137 | 108 | 245 | 0 | 100.00% |
| July | 269 | 126 | 143 | 268 | 1 | 99.63% |
| November | 371 | 190 | 181 | 348 | 23 | 93.80% |
| LONG | 453 | 453 | 0 | 429 | 24 | 94.70% |
| SHORT | 432 | 0 | 432 | 432 | 0 | 100.00% |

Per coin (coins with at least one signal):

| Group | Total signals | LONG | SHORT | TP HIT | STILL OPEN | TP hit rate |
|---|---|---|---|---|---|---|
| NEAR | 7 | 5 | 2 | 7 | 0 | 100.00% |
| LINK | 12 | 7 | 5 | 10 | 2 | 83.33% |
| ENA | 16 | 10 | 6 | 15 | 1 | 93.75% |
| PENGU | 12 | 6 | 6 | 11 | 1 | 91.67% |
| BTC | 13 | 9 | 4 | 13 | 0 | 100.00% |
| ETH | 16 | 6 | 10 | 16 | 0 | 100.00% |
| BNB | 8 | 6 | 2 | 7 | 1 | 87.50% |
| SOL | 21 | 8 | 13 | 21 | 0 | 100.00% |
| XRP | 12 | 4 | 8 | 12 | 0 | 100.00% |
| DOGE | 8 | 4 | 4 | 8 | 0 | 100.00% |
| ADA | 13 | 1 | 12 | 13 | 0 | 100.00% |
| TRX | 15 | 2 | 13 | 13 | 2 | 86.67% |
| AVAX | 15 | 10 | 5 | 15 | 0 | 100.00% |
| DOT | 4 | 2 | 2 | 4 | 0 | 100.00% |
| POL | 13 | 8 | 5 | 13 | 0 | 100.00% |
| LTC | 20 | 8 | 12 | 20 | 0 | 100.00% |
| BCH | 6 | 2 | 4 | 5 | 1 | 83.33% |
| UNI | 15 | 7 | 8 | 14 | 1 | 93.33% |
| ATOM | 12 | 9 | 3 | 11 | 1 | 91.67% |
| ETC | 12 | 5 | 7 | 11 | 1 | 91.67% |
| XLM | 8 | 3 | 5 | 8 | 0 | 100.00% |
| FIL | 15 | 8 | 7 | 15 | 0 | 100.00% |
| APT | 14 | 9 | 5 | 11 | 3 | 78.57% |
| ARB | 15 | 9 | 6 | 13 | 2 | 86.67% |
| OP | 16 | 9 | 7 | 16 | 0 | 100.00% |
| INJ | 14 | 7 | 7 | 14 | 0 | 100.00% |
| SUI | 11 | 4 | 7 | 11 | 0 | 100.00% |
| SEI | 21 | 8 | 13 | 21 | 0 | 100.00% |
| TIA | 11 | 5 | 6 | 11 | 0 | 100.00% |
| RUNE | 6 | 4 | 2 | 6 | 0 | 100.00% |
| AAVE | 16 | 9 | 7 | 15 | 1 | 93.75% |
| FET | 12 | 4 | 8 | 12 | 0 | 100.00% |
| RENDER | 14 | 5 | 9 | 14 | 0 | 100.00% |
| IMX | 10 | 3 | 7 | 10 | 0 | 100.00% |
| GRT | 11 | 7 | 4 | 11 | 0 | 100.00% |
| ALGO | 20 | 13 | 7 | 20 | 0 | 100.00% |
| VET | 17 | 7 | 10 | 17 | 0 | 100.00% |
| HBAR | 11 | 6 | 5 | 11 | 0 | 100.00% |
| ICP | 10 | 6 | 4 | 10 | 0 | 100.00% |
| STX | 10 | 6 | 4 | 10 | 0 | 100.00% |
| SAND | 10 | 5 | 5 | 10 | 0 | 100.00% |
| MANA | 9 | 6 | 3 | 9 | 0 | 100.00% |
| AXS | 17 | 10 | 7 | 16 | 1 | 94.12% |
| GALA | 12 | 6 | 6 | 12 | 0 | 100.00% |
| CRV | 10 | 7 | 3 | 9 | 1 | 90.00% |
| LDO | 18 | 10 | 8 | 17 | 1 | 94.44% |
| PEPE | 9 | 7 | 2 | 9 | 0 | 100.00% |
| SHIB | 12 | 5 | 7 | 12 | 0 | 100.00% |
| WIF | 15 | 9 | 6 | 15 | 0 | 100.00% |
| BONK | 11 | 8 | 3 | 10 | 1 | 90.91% |
| FLOKI | 11 | 4 | 7 | 11 | 0 | 100.00% |
| JUP | 14 | 7 | 7 | 14 | 0 | 100.00% |
| TAO | 12 | 6 | 6 | 12 | 0 | 100.00% |
| WLD | 9 | 5 | 4 | 9 | 0 | 100.00% |
| ONDO | 11 | 5 | 6 | 11 | 0 | 100.00% |
| PYTH | 15 | 7 | 8 | 15 | 0 | 100.00% |
| STRK | 10 | 6 | 4 | 10 | 0 | 100.00% |
| DYDX | 13 | 8 | 5 | 12 | 1 | 92.31% |
| COMP | 11 | 5 | 6 | 11 | 0 | 100.00% |
| SNX | 13 | 2 | 11 | 13 | 0 | 100.00% |
| EGLD | 7 | 3 | 4 | 7 | 0 | 100.00% |
| THETA | 14 | 8 | 6 | 14 | 0 | 100.00% |
| ZEC | 12 | 6 | 6 | 12 | 0 | 100.00% |
| XTZ | 11 | 8 | 3 | 11 | 0 | 100.00% |
| NEO | 16 | 9 | 7 | 16 | 0 | 100.00% |
| KAVA | 8 | 4 | 4 | 8 | 0 | 100.00% |
| CAKE | 11 | 7 | 4 | 11 | 0 | 100.00% |
| ENS | 10 | 3 | 7 | 9 | 1 | 90.00% |
| 1INCH | 10 | 8 | 2 | 10 | 0 | 100.00% |
| AR | 10 | 6 | 4 | 10 | 0 | 100.00% |
| ZRO | 12 | 7 | 5 | 12 | 0 | 100.00% |
| JTO | 10 | 5 | 5 | 9 | 1 | 90.00% |

## 3. Time to Take Profit (TP HIT signals only)

| Measure | Value |
|---|---|
| TP HIT signals | 861 |
| Median hours to TP | 9.45 |
| Average hours to TP | 103.78 |
| Hit within 1 hour | 107 |
| Hit within 4 hours (cumulative) | 269 |
| Hit within 24 hours (cumulative) | 595 |
| Hit within 7 days (cumulative) | 790 |
| Hit later than 7 days | 71 |
| — separate bands: up to 1 hour | 107 |
| — over 1 to 4 hours | 162 |
| — over 4 to 24 hours | 326 |
| — over 24 hours to 7 days | 195 |
| — later than 7 days | 71 |

## 4. Risk picture of having no Stop Loss

| Group | Signals | Worst max adverse move % | Average max adverse move % | Adverse >= 2% | Adverse >= 5% | Adverse >= 10% | Adverse >= 20% |
|---|---|---|---|---|---|---|---|
| All signals | 885 | 117.02 | 5.04 | 385 | 190 | 101 | 46 |
| TP HIT | 861 | 117.02 | 3.98 | 361 | 166 | 77 | 24 |
| STILL OPEN | 24 | 63.40 | 42.91 | 24 | 24 | 24 | 22 |

Worst single adverse move: LINK SHORT, entry 2026-07-01 06:02 UTC at 7.27, 117.02% against the entry (TP HIT).

## 5. Mark-to-market total (TP HIT = +1.5%, STILL OPEN = floating % at DATA_END; fees = 0.05% per side, 0.10% per signal)

| Group | Signals | Sum of results % (no fees) | Average per signal % | Sum with fees % | Average per signal with fees % |
|---|---|---|---|---|---|
| All signals | 885 | +589.66 | +0.666 | +501.16 | +0.566 |
| TP HIT | 861 | +1291.50 | +1.500 | +1205.40 | +1.400 |
| STILL OPEN | 24 | -701.84 | -29.244 | -704.24 | -29.344 |
| June | 245 | +367.50 | +1.500 | +343.00 | +1.400 |
| July | 269 | +349.79 | +1.300 | +322.89 | +1.200 |
| November | 371 | -127.63 | -0.344 | -164.73 | -0.444 |
| LONG | 453 | -58.34 | -0.129 | -103.64 | -0.229 |
| SHORT | 432 | +648.00 | +1.500 | +604.80 | +1.400 |

## 6. Second view (information only): signals where the CISD candle opened at or beyond the CISD level AND the previous 16 candles hold 12 or more trend candles

129 of 885 signals meet both conditions (879 meet the first, 130 the second).

| Group | Total signals | LONG | SHORT | TP HIT | STILL OPEN | TP hit rate |
|---|---|---|---|---|---|---|
| Overall | 129 | 70 | 59 | 125 | 4 | 96.90% |
| June | 28 | 14 | 14 | 28 | 0 | 100.00% |
| July | 41 | 17 | 24 | 41 | 0 | 100.00% |
| November | 60 | 39 | 21 | 56 | 4 | 93.33% |
| LONG | 70 | 70 | 0 | 66 | 4 | 94.29% |
| SHORT | 59 | 0 | 59 | 59 | 0 | 100.00% |

Per coin:

| Group | Total signals | LONG | SHORT | TP HIT | STILL OPEN | TP hit rate |
|---|---|---|---|---|---|---|
| NEAR | 1 | 1 | 0 | 1 | 0 | 100.00% |
| LINK | 2 | 1 | 1 | 2 | 0 | 100.00% |
| ENA | 3 | 2 | 1 | 3 | 0 | 100.00% |
| PENGU | 3 | 2 | 1 | 2 | 1 | 66.67% |
| BTC | 3 | 1 | 2 | 3 | 0 | 100.00% |
| ETH | 1 | 0 | 1 | 1 | 0 | 100.00% |
| BNB | 1 | 1 | 0 | 1 | 0 | 100.00% |
| SOL | 5 | 2 | 3 | 5 | 0 | 100.00% |
| XRP | 1 | 1 | 0 | 1 | 0 | 100.00% |
| DOGE | 1 | 1 | 0 | 1 | 0 | 100.00% |
| ADA | 1 | 0 | 1 | 1 | 0 | 100.00% |
| TRX | 4 | 0 | 4 | 4 | 0 | 100.00% |
| AVAX | 2 | 1 | 1 | 2 | 0 | 100.00% |
| POL | 2 | 2 | 0 | 2 | 0 | 100.00% |
| LTC | 2 | 0 | 2 | 2 | 0 | 100.00% |
| UNI | 2 | 1 | 1 | 2 | 0 | 100.00% |
| ATOM | 1 | 0 | 1 | 1 | 0 | 100.00% |
| XLM | 2 | 1 | 1 | 2 | 0 | 100.00% |
| FIL | 2 | 1 | 1 | 2 | 0 | 100.00% |
| APT | 2 | 2 | 0 | 2 | 0 | 100.00% |
| ARB | 2 | 1 | 1 | 2 | 0 | 100.00% |
| OP | 1 | 1 | 0 | 1 | 0 | 100.00% |
| INJ | 3 | 1 | 2 | 3 | 0 | 100.00% |
| SUI | 3 | 1 | 2 | 3 | 0 | 100.00% |
| SEI | 4 | 1 | 3 | 4 | 0 | 100.00% |
| TIA | 3 | 0 | 3 | 3 | 0 | 100.00% |
| RUNE | 1 | 1 | 0 | 1 | 0 | 100.00% |
| AAVE | 3 | 2 | 1 | 3 | 0 | 100.00% |
| FET | 1 | 1 | 0 | 1 | 0 | 100.00% |
| RENDER | 2 | 0 | 2 | 2 | 0 | 100.00% |
| IMX | 1 | 0 | 1 | 1 | 0 | 100.00% |
| GRT | 1 | 1 | 0 | 1 | 0 | 100.00% |
| ALGO | 3 | 3 | 0 | 3 | 0 | 100.00% |
| VET | 4 | 3 | 1 | 4 | 0 | 100.00% |
| HBAR | 2 | 2 | 0 | 2 | 0 | 100.00% |
| ICP | 2 | 1 | 1 | 2 | 0 | 100.00% |
| STX | 1 | 0 | 1 | 1 | 0 | 100.00% |
| SAND | 2 | 1 | 1 | 2 | 0 | 100.00% |
| AXS | 2 | 2 | 0 | 2 | 0 | 100.00% |
| CRV | 3 | 2 | 1 | 3 | 0 | 100.00% |
| LDO | 4 | 2 | 2 | 3 | 1 | 75.00% |
| WIF | 3 | 1 | 2 | 3 | 0 | 100.00% |
| FLOKI | 3 | 1 | 2 | 3 | 0 | 100.00% |
| JUP | 1 | 1 | 0 | 1 | 0 | 100.00% |
| TAO | 1 | 0 | 1 | 1 | 0 | 100.00% |
| WLD | 1 | 1 | 0 | 1 | 0 | 100.00% |
| ONDO | 3 | 1 | 2 | 3 | 0 | 100.00% |
| PYTH | 2 | 1 | 1 | 2 | 0 | 100.00% |
| DYDX | 4 | 2 | 2 | 3 | 1 | 75.00% |
| COMP | 1 | 0 | 1 | 1 | 0 | 100.00% |
| SNX | 1 | 1 | 0 | 1 | 0 | 100.00% |
| EGLD | 3 | 2 | 1 | 3 | 0 | 100.00% |
| THETA | 2 | 2 | 0 | 2 | 0 | 100.00% |
| ZEC | 2 | 1 | 1 | 2 | 0 | 100.00% |
| XTZ | 2 | 1 | 1 | 2 | 0 | 100.00% |
| NEO | 2 | 2 | 0 | 2 | 0 | 100.00% |
| KAVA | 1 | 0 | 1 | 1 | 0 | 100.00% |
| CAKE | 2 | 2 | 0 | 2 | 0 | 100.00% |
| AR | 2 | 1 | 1 | 2 | 0 | 100.00% |
| ZRO | 3 | 3 | 0 | 3 | 0 | 100.00% |
| JTO | 1 | 1 | 0 | 0 | 1 | 0.00% |

| Group | Signals | Sum of results % (no fees) | Average per signal % | Sum with fees % | Average per signal with fees % |
|---|---|---|---|---|---|
| All signals | 129 | +28.35 | +0.220 | +15.45 | +0.120 |
| TP HIT | 125 | +187.50 | +1.500 | +175.00 | +1.400 |
| STILL OPEN | 4 | -159.15 | -39.789 | -159.55 | -39.889 |
| June | 28 | +42.00 | +1.500 | +39.20 | +1.400 |
| July | 41 | +61.50 | +1.500 | +57.40 | +1.400 |
| November | 60 | -75.15 | -1.253 | -81.15 | -1.353 |
| LONG | 70 | -60.15 | -0.859 | -67.15 | -0.959 |
| SHORT | 59 | +88.50 | +1.500 | +82.60 | +1.400 |

## 7. STILL OPEN signals, worst floating result first

| Coin | Direction | Entry time UTC | Entry price | Last close | Floating % | Max adverse move % |
|---|---|---|---|---|---|---|
| JTO | LONG | 2026-11-01 21:57 | 0.3727 | 0.1587 | -57.42 | 61.85 |
| BONK | LONG | 2026-07-07 15:35 | 0.00000429 | 0.00000205 | -52.21 | 63.40 |
| PENGU | LONG | 2026-11-07 18:03 | 0.006442 | 0.003418 | -46.94 | 54.59 |
| DYDX | LONG | 2026-11-07 14:36 | 0.09544 | 0.05627 | -41.04 | 49.64 |
| APT | LONG | 2026-11-08 12:03 | 0.5953 | 0.3791 | -36.32 | 51.76 |
| BNB | LONG | 2026-11-02 00:01 | 713.1 | 455 | -36.19 | 44.10 |
| APT | LONG | 2026-11-10 15:01 | 0.5844 | 0.3791 | -35.13 | 50.86 |
| AXS | LONG | 2026-11-07 14:48 | 0.834 | 0.547 | -34.41 | 46.28 |
| ENS | LONG | 2026-11-05 19:15 | 4.69 | 3.09 | -34.12 | 46.91 |
| ARB | LONG | 2026-11-11 14:01 | 0.1615 | 0.1108 | -31.39 | 44.77 |
| BCH | LONG | 2026-11-07 02:03 | 264.5 | 185 | -30.06 | 43.55 |
| AAVE | LONG | 2026-11-02 00:01 | 135.04 | 96.2 | -28.76 | 47.55 |
| UNI | LONG | 2026-11-12 03:03 | 6.245 | 4.46 | -28.58 | 45.97 |
| APT | LONG | 2026-11-14 10:03 | 0.5152 | 0.3791 | -26.42 | 44.25 |
| ETC | LONG | 2026-11-10 03:52 | 6.83 | 5.04 | -26.21 | 42.02 |
| CRV | LONG | 2026-11-24 00:30 | 0.1804 | 0.1365 | -24.33 | 37.08 |
| LINK | LONG | 2026-11-10 15:01 | 10.561 | 7.999 | -24.26 | 36.46 |
| LINK | LONG | 2026-11-12 01:02 | 10.222 | 7.999 | -21.75 | 34.36 |
| ENA | LONG | 2026-11-07 18:01 | 0.1585 | 0.1248 | -21.26 | 51.10 |
| ATOM | LONG | 2026-11-28 11:36 | 1.207 | 0.991 | -17.90 | 27.51 |
| LDO | LONG | 2026-11-19 19:11 | 0.2596 | 0.2239 | -13.75 | 36.67 |
| ARB | LONG | 2026-11-18 18:16 | 0.1282 | 0.1108 | -13.57 | 30.42 |
| TRX | LONG | 2026-11-11 20:23 | 0.3173 | 0.2835 | -10.65 | 19.98 |
| TRX | LONG | 2026-11-14 05:01 | 0.3121 | 0.2835 | -9.16 | 18.65 |

## 8. Cancelled and ignored setups

Setups are counted in the month where their CISD candle closes.

| Month | Signals (entry in month) | Cancelled: expired after 4 hours | Cancelled: 1H close beyond CISD level | Ignored (earlier same-direction setup still waiting) | Setup still waiting when the month ended |
|---|---|---|---|---|---|
| June | 245 | 2 | 47 | 0 | 0 |
| July | 269 | 2 | 47 | 0 | 0 |
| November | 371 | 5 | 41 | 0 | 0 |
| All three months | 885 | 9 | 135 | 0 | 0 |

Per coin (all three months together; per coin per month is in plan62-cancelled-ignored.csv):

| Coin | Signals (entry in month) | Cancelled: expired after 4 hours | Cancelled: 1H close beyond CISD level | Ignored (earlier same-direction setup still waiting) | Setup still waiting when the month ended |
|---|---|---|---|---|---|
| NEAR | 7 | 0 | 1 | 0 | 0 |
| LINK | 12 | 0 | 1 | 0 | 0 |
| ENA | 16 | 0 | 3 | 0 | 0 |
| PENGU | 12 | 0 | 2 | 0 | 0 |
| BTC | 13 | 0 | 2 | 0 | 0 |
| ETH | 16 | 0 | 4 | 0 | 0 |
| BNB | 8 | 0 | 0 | 0 | 0 |
| SOL | 21 | 0 | 2 | 0 | 0 |
| XRP | 12 | 0 | 5 | 0 | 0 |
| DOGE | 8 | 0 | 1 | 0 | 0 |
| ADA | 13 | 1 | 2 | 0 | 0 |
| TRX | 15 | 0 | 3 | 0 | 0 |
| AVAX | 15 | 0 | 2 | 0 | 0 |
| DOT | 4 | 1 | 2 | 0 | 0 |
| POL | 13 | 1 | 2 | 0 | 0 |
| LTC | 20 | 0 | 2 | 0 | 0 |
| BCH | 6 | 0 | 1 | 0 | 0 |
| UNI | 15 | 0 | 1 | 0 | 0 |
| ATOM | 12 | 0 | 1 | 0 | 0 |
| ETC | 12 | 0 | 0 | 0 | 0 |
| XLM | 8 | 0 | 1 | 0 | 0 |
| FIL | 15 | 0 | 2 | 0 | 0 |
| APT | 14 | 0 | 1 | 0 | 0 |
| ARB | 15 | 0 | 1 | 0 | 0 |
| OP | 16 | 0 | 0 | 0 | 0 |
| INJ | 14 | 0 | 1 | 0 | 0 |
| SUI | 11 | 0 | 1 | 0 | 0 |
| SEI | 21 | 0 | 4 | 0 | 0 |
| TIA | 11 | 0 | 1 | 0 | 0 |
| RUNE | 6 | 0 | 1 | 0 | 0 |
| AAVE | 16 | 0 | 1 | 0 | 0 |
| FET | 12 | 0 | 1 | 0 | 0 |
| RENDER | 14 | 0 | 0 | 0 | 0 |
| IMX | 10 | 0 | 4 | 0 | 0 |
| GRT | 11 | 0 | 2 | 0 | 0 |
| ALGO | 20 | 0 | 4 | 0 | 0 |
| VET | 17 | 0 | 2 | 0 | 0 |
| HBAR | 11 | 0 | 1 | 0 | 0 |
| ICP | 10 | 0 | 1 | 0 | 0 |
| STX | 10 | 0 | 1 | 0 | 0 |
| SAND | 10 | 0 | 1 | 0 | 0 |
| MANA | 9 | 0 | 2 | 0 | 0 |
| AXS | 17 | 0 | 4 | 0 | 0 |
| GALA | 12 | 1 | 2 | 0 | 0 |
| CRV | 10 | 0 | 3 | 0 | 0 |
| LDO | 18 | 1 | 3 | 0 | 0 |
| PEPE | 9 | 0 | 0 | 0 | 0 |
| SHIB | 12 | 0 | 2 | 0 | 0 |
| WIF | 15 | 1 | 2 | 0 | 0 |
| BONK | 11 | 0 | 4 | 0 | 0 |
| FLOKI | 11 | 1 | 1 | 0 | 0 |
| JUP | 14 | 0 | 0 | 0 | 0 |
| TAO | 12 | 0 | 1 | 0 | 0 |
| WLD | 9 | 0 | 0 | 0 | 0 |
| ONDO | 11 | 1 | 1 | 0 | 0 |
| PYTH | 15 | 0 | 1 | 0 | 0 |
| STRK | 10 | 0 | 3 | 0 | 0 |
| DYDX | 13 | 0 | 2 | 0 | 0 |
| COMP | 11 | 0 | 5 | 0 | 0 |
| SNX | 13 | 0 | 4 | 0 | 0 |
| EGLD | 7 | 0 | 4 | 0 | 0 |
| THETA | 14 | 0 | 1 | 0 | 0 |
| ZEC | 12 | 0 | 3 | 0 | 0 |
| XTZ | 11 | 0 | 2 | 0 | 0 |
| NEO | 16 | 0 | 6 | 0 | 0 |
| KAVA | 8 | 0 | 1 | 0 | 0 |
| CAKE | 11 | 0 | 1 | 0 | 0 |
| ENS | 10 | 1 | 3 | 0 | 0 |
| 1INCH | 10 | 0 | 3 | 0 | 0 |
| AR | 10 | 0 | 1 | 0 | 0 |
| ZRO | 12 | 0 | 2 | 0 | 0 |
| JTO | 10 | 0 | 0 | 0 | 0 |

## 9. Charts

885 signals is more than 200, so the first 200 signals by entry time were charted (all in June 2026); 685 signals were not charted.

- PNG charts (200): Files/plan62/charts/
- PDF contact sheet (4 charts per page, 50 pages): Files/plan62/plan62-contact-sheet.pdf

## 10. Sanity check

| Check | Count |
|---|---|
| Coin-months tested | 216 |
| 1H candles tested as candidate CISD candle (closing inside the months) | 157248 |
| Windows that passed the 8-candle trend rule — LONG (bearish trend) | 2502 |
| Windows that passed the 8-candle trend rule — SHORT (bullish trend) | 2385 |
| Of those, with a valid CISD candle — LONG | 552 |
| Of those, with a valid CISD candle — SHORT | 477 |
| 1m candles loaded (months + 48 hours before each) | 10056960 |
| Signals re-derived separately from raw candles | 885 |

## 11. Assumptions and data notes

- DATA_END = 2026-12-19 13:00 UTC. The last candle used is the 1H candle that closed at that time; "last close" and floating results use its close.
- Sources: 1H candles and the 1m candles of the 48 hours before each month from api.binance.com; the 1m candles of June, July and November from the official data.binance.vision monthly archives. Every file was checked for gaps and valid prices. No hourly candle is missing between the entry months and DATA_END.
- Tracking: 1m candles from the candle after the entry candle to the end of the entry's month (already downloaded), then 1H highs/lows to DATA_END. 68 of the 861 TP hits were seen on a 1H candle; their hit time is that candle's close, so "Hours to TP" for them can be up to one hour too long.
- Max adverse and max favorable moves include the candle that touched the TP (the order inside one candle is unknown), so the adverse move can be slightly overstated and the favorable move is at least 1.5% for TP HIT signals. An adverse move of 0 means price never went against the entry.
- Entry time = close time of the entry candle; a signal belongs to the month of that time. An entry candle closing exactly at 00:00 of the next month belongs to the next month.
- Setups whose CISD candle closed in the last hours before a month began can still enter inside the month: 0 of the 885 signals are such setups. To find them, the rules were also run on the 48 hours before each month.
- "Setup still waiting when the month ended" = CISD candle inside the month, no entry and no cancellation before the month ended; June ones that entered in July are counted as July signals, others are not signals of this study.
- "Ignored" = a new valid CISD candle while an earlier setup of the same coin and direction was still waiting for its entry. An open signal never blocks a new setup.
- Weak pullback candle: body <= 60% of the average trend body AND range <= 80% of the average trend range, as written in Plan-62. Candles with close = open are neither bullish nor bearish. Closed candles only.
- Entry candle: first 1m candle after the 1H close with body >= 60% of its range, body >= 1.2 x the average body of the previous 10 closed 1m candles, closing in the signal direction and beyond the zone line; entry price = its close. The 4 hours end at the 1H close four hours after the CISD candle's close.
- TP price = entry x 1.015 (LONG) or x 0.985 (SHORT), not rounded to the coin's tick size. No Stop Loss, no other exit.
- Every signal was derived a second time by separately written code from the raw candles (885 of 885 agree), and again by the chart script.
- Offline study only: no orders, no live bot, Telegram, settings, website, database or package change.
