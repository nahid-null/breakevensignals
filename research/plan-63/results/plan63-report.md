# Plan-63 — TEST 1 "BTC market filter" on the CISD 1H / 1m baseline (no Stop Loss, Take Profit 1.5%) — offline study, signals only

Binance spot USDT pairs · entries in June, July and November 2026 (UTC) · every signal followed to DATA_END = 2026-12-20 07:00 UTC · variants BASE, F1, F2, F3 only · numbers and charts only.

## 0. Plain summary

- The baseline (no filter) gave 885 signals in June, July and November 2026 on 216 coin-months.
- 861 of them reached the 1.5% target (97.29%). Each of those counts +1.5%.
- 24 never reached the target and are still open at 2026-12-20 07:00 UTC. They are all losing: from -9.52% to -59.22%, on average -29.91% each (-717.84% together).
- Adding everything up (targets hit plus the open losers), the baseline total is +573.66% (+485.16% after fees).
- F1 removed 526 signals (503 that hit the target, 23 that are still open) and kept 359. Total +484.55%, which is lower than the baseline by 89.11 points; open losing signals left: 1.
- F2 removed 143 signals (141 that hit the target, 2 that are still open) and kept 742. Total +418.03%, which is lower than the baseline by 155.63 points; open losing signals left: 22.
- F3 removed 543 signals (520 that hit the target, 23 that are still open) and kept 342. Total +459.05%, which is lower than the baseline by 114.61 points; open losing signals left: 1.
- No Stop Loss was used anywhere, so every open signal keeps its full floating loss.

## 1. Variant comparison (all three months)

| Variant | Signals | LONG | SHORT | TP HIT | STILL OPEN | TP hit rate | Sum TP HIT % | Sum STILL OPEN % | Total mark-to-market % (no fees) | Total with fees % | Average per signal % (no fees) | Worst max adverse move % | Average max adverse move % | Max signals open at the same time | Day with most new signals (count) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| BASE | 885 | 453 | 432 | 861 | 24 | 97.29% | +1291.50 | -717.84 | +573.66 | +485.16 | +0.648 | 117.02 | 5.04 | 61 | 2026-11-13 (32) |
| F1 | 359 | 99 | 260 | 358 | 1 | 99.72% | +537.00 | -52.45 | +484.55 | +448.65 | +1.350 | 117.02 | 4.17 | 31 | 2026-11-09 (21) |
| F2 | 742 | 364 | 378 | 720 | 22 | 97.04% | +1080.00 | -661.97 | +418.03 | +343.83 | +0.563 | 117.02 | 5.02 | 55 | 2026-11-29 (32) |
| F3 | 342 | 99 | 243 | 341 | 1 | 99.71% | +511.50 | -52.45 | +459.05 | +424.85 | +1.342 | 117.02 | 4.27 | 31 | 2026-11-09 (21) |

F1 = BTC trend (LONG only when the last closed BTC 4H close is above its EMA50, SHORT only when below). F2 = BTC 24h shock pause (LONG blocked when BTC_chg24 <= −3.0%, SHORT blocked when >= +3.0%). F3 = allowed by both.

## 2. By month

### June

| Variant | Signals | LONG | SHORT | TP HIT | STILL OPEN | TP hit rate | Sum TP HIT % | Sum STILL OPEN % | Total mark-to-market % (no fees) | Total with fees % | Average per signal % (no fees) | Worst max adverse move % | Average max adverse move % | Max signals open at the same time | Day with most new signals (count) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| BASE | 245 | 137 | 108 | 245 | 0 | 100.00% | +367.50 | +0.00 | +367.50 | +343.00 | +1.500 | 87.32 | 4.62 | 38 | 2026-06-15 (24) |
| F1 | 82 | 18 | 64 | 82 | 0 | 100.00% | +123.00 | +0.00 | +123.00 | +114.80 | +1.500 | 87.32 | 3.90 | 13 | 2026-06-19 (10) |
| F2 | 208 | 116 | 92 | 208 | 0 | 100.00% | +312.00 | +0.00 | +312.00 | +291.20 | +1.500 | 87.32 | 4.27 | 34 | 2026-06-22 (20) |
| F3 | 77 | 18 | 59 | 77 | 0 | 100.00% | +115.50 | +0.00 | +115.50 | +107.80 | +1.500 | 87.32 | 4.08 | 13 | 2026-06-19 (10) |

### July

| Variant | Signals | LONG | SHORT | TP HIT | STILL OPEN | TP hit rate | Sum TP HIT % | Sum STILL OPEN % | Total mark-to-market % (no fees) | Total with fees % | Average per signal % (no fees) | Worst max adverse move % | Average max adverse move % | Max signals open at the same time | Day with most new signals (count) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| BASE | 269 | 126 | 143 | 268 | 1 | 99.63% | +402.00 | -52.45 | +349.55 | +322.65 | +1.299 | 117.02 | 5.54 | 45 | 2026-07-06 (17) |
| F1 | 121 | 80 | 41 | 120 | 1 | 99.17% | +180.00 | -52.45 | +127.55 | +115.45 | +1.054 | 117.02 | 7.17 | 28 | 2026-07-01 (13) |
| F2 | 237 | 117 | 120 | 236 | 1 | 99.58% | +354.00 | -52.45 | +301.55 | +277.85 | +1.272 | 117.02 | 5.22 | 42 | 2026-07-06 (17) |
| F3 | 121 | 80 | 41 | 120 | 1 | 99.17% | +180.00 | -52.45 | +127.55 | +115.45 | +1.054 | 117.02 | 7.17 | 28 | 2026-07-01 (13) |

### November

| Variant | Signals | LONG | SHORT | TP HIT | STILL OPEN | TP hit rate | Sum TP HIT % | Sum STILL OPEN % | Total mark-to-market % (no fees) | Total with fees % | Average per signal % (no fees) | Worst max adverse move % | Average max adverse move % | Max signals open at the same time | Day with most new signals (count) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| BASE | 371 | 190 | 181 | 348 | 23 | 93.80% | +522.00 | -665.39 | -143.39 | -180.49 | -0.386 | 61.85 | 4.95 | 55 | 2026-11-13 (32) |
| F1 | 156 | 1 | 155 | 156 | 0 | 100.00% | +234.00 | +0.00 | +234.00 | +218.40 | +1.500 | 20.81 | 1.98 | 22 | 2026-11-09 (21) |
| F2 | 297 | 131 | 166 | 276 | 21 | 92.93% | +414.00 | -609.52 | -195.52 | -225.22 | -0.658 | 61.85 | 5.38 | 52 | 2026-11-29 (32) |
| F3 | 144 | 1 | 143 | 144 | 0 | 100.00% | +216.00 | +0.00 | +216.00 | +201.60 | +1.500 | 20.81 | 1.94 | 22 | 2026-11-09 (21) |

### June + July combined

| Variant | Signals | LONG | SHORT | TP HIT | STILL OPEN | TP hit rate | Sum TP HIT % | Sum STILL OPEN % | Total mark-to-market % (no fees) | Total with fees % | Average per signal % (no fees) | Worst max adverse move % | Average max adverse move % | Max signals open at the same time | Day with most new signals (count) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| BASE | 514 | 263 | 251 | 513 | 1 | 99.81% | +769.50 | -52.45 | +717.05 | +665.65 | +1.395 | 117.02 | 5.10 | 61 | 2026-06-15 (24) |
| F1 | 203 | 98 | 105 | 202 | 1 | 99.51% | +303.00 | -52.45 | +250.55 | +230.25 | +1.234 | 117.02 | 5.85 | 31 | 2026-07-01 (13) |
| F2 | 445 | 233 | 212 | 444 | 1 | 99.78% | +666.00 | -52.45 | +613.55 | +569.05 | +1.379 | 117.02 | 4.78 | 54 | 2026-06-22 (20) |
| F3 | 198 | 98 | 100 | 197 | 1 | 99.49% | +295.50 | -52.45 | +243.05 | +223.25 | +1.228 | 117.02 | 5.97 | 31 | 2026-07-01 (13) |

### November alone

| Variant | Signals | LONG | SHORT | TP HIT | STILL OPEN | TP hit rate | Sum TP HIT % | Sum STILL OPEN % | Total mark-to-market % (no fees) | Total with fees % | Average per signal % (no fees) | Worst max adverse move % | Average max adverse move % | Max signals open at the same time | Day with most new signals (count) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| BASE | 371 | 190 | 181 | 348 | 23 | 93.80% | +522.00 | -665.39 | -143.39 | -180.49 | -0.386 | 61.85 | 4.95 | 55 | 2026-11-13 (32) |
| F1 | 156 | 1 | 155 | 156 | 0 | 100.00% | +234.00 | +0.00 | +234.00 | +218.40 | +1.500 | 20.81 | 1.98 | 22 | 2026-11-09 (21) |
| F2 | 297 | 131 | 166 | 276 | 21 | 92.93% | +414.00 | -609.52 | -195.52 | -225.22 | -0.658 | 61.85 | 5.38 | 52 | 2026-11-29 (32) |
| F3 | 144 | 1 | 143 | 144 | 0 | 100.00% | +216.00 | +0.00 | +216.00 | +201.60 | +1.500 | 20.81 | 1.94 | 22 | 2026-11-09 (21) |

## 3. By direction

### LONG

| Variant | Signals | LONG | SHORT | TP HIT | STILL OPEN | TP hit rate | Sum TP HIT % | Sum STILL OPEN % | Total mark-to-market % (no fees) | Total with fees % | Average per signal % (no fees) | Worst max adverse move % | Average max adverse move % | Max signals open at the same time | Day with most new signals (count) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| BASE | 453 | 453 | 0 | 429 | 24 | 94.70% | +643.50 | -717.84 | -74.34 | -119.64 | -0.164 | 63.40 | 6.10 | 48 | 2026-11-24 (26) |
| F1 | 99 | 99 | 0 | 98 | 1 | 98.99% | +147.00 | -52.45 | +94.55 | +84.65 | +0.955 | 63.40 | 4.64 | 16 | 2026-07-05 (11) |
| F2 | 364 | 364 | 0 | 342 | 22 | 93.96% | +513.00 | -661.97 | -148.97 | -185.37 | -0.409 | 63.40 | 6.31 | 47 | 2026-11-24 (24) |
| F3 | 99 | 99 | 0 | 98 | 1 | 98.99% | +147.00 | -52.45 | +94.55 | +84.65 | +0.955 | 63.40 | 4.64 | 16 | 2026-07-05 (11) |

### SHORT

| Variant | Signals | LONG | SHORT | TP HIT | STILL OPEN | TP hit rate | Sum TP HIT % | Sum STILL OPEN % | Total mark-to-market % (no fees) | Total with fees % | Average per signal % (no fees) | Worst max adverse move % | Average max adverse move % | Max signals open at the same time | Day with most new signals (count) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| BASE | 432 | 0 | 432 | 432 | 0 | 100.00% | +648.00 | +0.00 | +648.00 | +604.80 | +1.500 | 117.02 | 3.92 | 32 | 2026-06-15 (23) |
| F1 | 260 | 0 | 260 | 260 | 0 | 100.00% | +390.00 | +0.00 | +390.00 | +364.00 | +1.500 | 117.02 | 3.99 | 27 | 2026-11-09 (21) |
| F2 | 378 | 0 | 378 | 378 | 0 | 100.00% | +567.00 | +0.00 | +567.00 | +529.20 | +1.500 | 117.02 | 3.77 | 29 | 2026-11-09 (21) |
| F3 | 243 | 0 | 243 | 243 | 0 | 100.00% | +364.50 | +0.00 | +364.50 | +340.20 | +1.500 | 117.02 | 4.12 | 27 | 2026-11-09 (21) |

## 4. What each filter removed

| Filter | Baseline signals removed | Removed that were TP HIT | Removed that were STILL OPEN | Sum of their results % (no fees) | Average per removed signal % | Share of baseline STILL OPEN removed |
|---|---|---|---|---|---|---|
| F1 | 526 | 503 | 23 | +89.11 | +0.169 | 23 of 24 (95.8%) |
| F2 | 143 | 141 | 2 | +155.63 | +1.088 | 2 of 24 (8.3%) |
| F3 | 543 | 520 | 23 | +114.61 | +0.211 | 23 of 24 (95.8%) |

## 5. All baseline STILL OPEN signals, worst floating result first

| Coin | Direction | Entry time UTC | Entry | Last close | Floating % | BTC 4H close vs EMA50 at entry | BTC_chg24 at entry % | Blocked by F1 | Blocked by F2 | Blocked by F3 |
|---|---|---|---|---|---|---|---|---|---|---|
| JTO | LONG | 2026-11-01 21:57 | 0.3727 | 0.152 | -59.22 | below | +0.44 | Y | N | Y |
| BONK | LONG | 2026-07-07 15:35 | 0.00000429 | 0.00000204 | -52.45 | above | +2.43 | N | N | N |
| PENGU | LONG | 2026-11-07 18:03 | 0.006442 | 0.003368 | -47.72 | below | +0.09 | Y | N | Y |
| DYDX | LONG | 2026-11-07 14:36 | 0.09544 | 0.05425 | -43.16 | below | +0.06 | Y | N | Y |
| APT | LONG | 2026-11-08 12:03 | 0.5953 | 0.3661 | -38.50 | below | -0.00 | Y | N | Y |
| APT | LONG | 2026-11-10 15:01 | 0.5844 | 0.3661 | -37.35 | below | -0.67 | Y | N | Y |
| BNB | LONG | 2026-11-02 00:01 | 713.1 | 451.2 | -36.73 | below | +1.00 | Y | N | Y |
| AXS | LONG | 2026-11-07 14:48 | 0.834 | 0.532 | -36.21 | below | +0.06 | Y | N | Y |
| ENS | LONG | 2026-11-05 19:15 | 4.69 | 3.01 | -35.82 | below | -5.30 | Y | Y | Y |
| BCH | LONG | 2026-11-07 02:03 | 264.5 | 182.8 | -30.89 | below | -0.12 | Y | N | Y |
| AAVE | LONG | 2026-11-02 00:01 | 135.04 | 95.48 | -29.30 | below | +1.00 | Y | N | Y |
| APT | LONG | 2026-11-14 10:03 | 0.5152 | 0.3661 | -28.94 | below | -2.45 | Y | N | Y |
| ARB | LONG | 2026-11-11 14:01 | 0.1615 | 0.1148 | -28.92 | below | +0.07 | Y | N | Y |
| UNI | LONG | 2026-11-12 03:03 | 6.245 | 4.471 | -28.41 | below | +0.22 | Y | N | Y |
| ETC | LONG | 2026-11-10 03:52 | 6.83 | 4.98 | -27.09 | below | -0.55 | Y | N | Y |
| CRV | LONG | 2026-11-24 00:30 | 0.1804 | 0.1342 | -25.61 | below | -0.00 | Y | N | Y |
| LINK | LONG | 2026-11-10 15:01 | 10.561 | 7.87 | -25.48 | below | -0.67 | Y | N | Y |
| LINK | LONG | 2026-11-12 01:02 | 10.222 | 7.87 | -23.01 | below | +0.75 | Y | N | Y |
| ATOM | LONG | 2026-11-28 11:36 | 1.207 | 0.965 | -20.05 | below | -3.92 | Y | Y | Y |
| ENA | LONG | 2026-11-07 18:01 | 0.1585 | 0.128 | -19.24 | below | +0.09 | Y | N | Y |
| LDO | LONG | 2026-11-19 19:11 | 0.2596 | 0.2264 | -12.79 | below | -0.45 | Y | N | Y |
| TRX | LONG | 2026-11-11 20:23 | 0.3173 | 0.2824 | -11.00 | below | +1.25 | Y | N | Y |
| ARB | LONG | 2026-11-18 18:16 | 0.1282 | 0.1148 | -10.45 | below | -1.12 | Y | N | Y |
| TRX | LONG | 2026-11-14 05:01 | 0.3121 | 0.2824 | -9.52 | below | -2.18 | Y | N | Y |

## 6. Time to Take Profit (TP HIT signals of each variant)

| Variant | TP HIT signals | Median hours | Average hours | Within 1 hour | Within 4 hours (cumulative) | Within 24 hours (cumulative) | Within 7 days (cumulative) | Later than 7 days |
|---|---|---|---|---|---|---|---|---|
| BASE | 861 | 9.45 | 103.78 | 107 | 269 | 595 | 790 | 71 |
| F1 | 358 | 8.53 | 107.40 | 46 | 115 | 263 | 329 | 29 |
| F2 | 720 | 9.69 | 99.79 | 79 | 217 | 495 | 663 | 57 |
| F3 | 341 | 9.23 | 111.60 | 41 | 107 | 248 | 313 | 28 |

## 7. Adverse-move risk (number of signals whose largest move against the entry reached the level)

| Variant | Status | Signals | Adverse >= 2% | Adverse >= 5% | Adverse >= 10% | Adverse >= 20% |
|---|---|---|---|---|---|---|
| BASE | TP HIT | 861 | 361 | 166 | 77 | 24 |
| BASE | STILL OPEN | 24 | 24 | 24 | 24 | 22 |
| F1 | TP HIT | 358 | 130 | 54 | 27 | 10 |
| F1 | STILL OPEN | 1 | 1 | 1 | 1 | 1 |
| F2 | TP HIT | 720 | 299 | 133 | 60 | 18 |
| F2 | STILL OPEN | 22 | 22 | 22 | 22 | 20 |
| F3 | TP HIT | 341 | 127 | 52 | 26 | 10 |
| F3 | STILL OPEN | 1 | 1 | 1 | 1 | 1 |

## 8. Baseline full signal table

885 rows — plan63-baseline-signals.csv (all requested columns plus BTC 4H close, EMA50 value, CISD level, zone line, last close and results).

## 9. Cancelled and ignored setups (baseline)

Setups are counted in the month where their CISD candle closes.

| Month | Signals (entry in month) | Cancelled: expired after 4 hours | Cancelled: 1H close beyond CISD level | Ignored (earlier same-direction setup still waiting) | Setup still waiting when the month ended |
|---|---|---|---|---|---|
| June | 245 | 2 | 47 | 0 | 0 |
| July | 269 | 2 | 47 | 0 | 0 |
| November | 371 | 5 | 41 | 0 | 0 |
| All three months | 885 | 9 | 135 | 0 | 0 |

Per coin per month (also in plan63-cancelled-ignored.csv):

| Coin | Month | Signals (entry in month) | Cancelled: expired after 4 hours | Cancelled: 1H close beyond CISD level | Ignored (earlier same-direction setup still waiting) | Setup still waiting when the month ended |
|---|---|---|---|---|---|---|
| NEAR | June | 0 | 0 | 1 | 0 | 0 |
| NEAR | July | 2 | 0 | 0 | 0 | 0 |
| NEAR | November | 5 | 0 | 0 | 0 | 0 |
| LINK | June | 3 | 0 | 0 | 0 | 0 |
| LINK | July | 5 | 0 | 1 | 0 | 0 |
| LINK | November | 4 | 0 | 0 | 0 | 0 |
| ENA | June | 3 | 0 | 1 | 0 | 0 |
| ENA | July | 2 | 0 | 1 | 0 | 0 |
| ENA | November | 11 | 0 | 1 | 0 | 0 |
| PENGU | June | 1 | 0 | 1 | 0 | 0 |
| PENGU | July | 4 | 0 | 0 | 0 | 0 |
| PENGU | November | 7 | 0 | 1 | 0 | 0 |
| BTC | June | 2 | 0 | 2 | 0 | 0 |
| BTC | July | 6 | 0 | 0 | 0 | 0 |
| BTC | November | 5 | 0 | 0 | 0 | 0 |
| ETH | June | 7 | 0 | 1 | 0 | 0 |
| ETH | July | 6 | 0 | 3 | 0 | 0 |
| ETH | November | 3 | 0 | 0 | 0 | 0 |
| BNB | June | 2 | 0 | 0 | 0 | 0 |
| BNB | July | 2 | 0 | 0 | 0 | 0 |
| BNB | November | 4 | 0 | 0 | 0 | 0 |
| SOL | June | 6 | 0 | 1 | 0 | 0 |
| SOL | July | 10 | 0 | 0 | 0 | 0 |
| SOL | November | 5 | 0 | 1 | 0 | 0 |
| XRP | June | 1 | 0 | 2 | 0 | 0 |
| XRP | July | 6 | 0 | 2 | 0 | 0 |
| XRP | November | 5 | 0 | 1 | 0 | 0 |
| DOGE | June | 2 | 0 | 0 | 0 | 0 |
| DOGE | July | 3 | 0 | 0 | 0 | 0 |
| DOGE | November | 3 | 0 | 1 | 0 | 0 |
| ADA | June | 1 | 0 | 2 | 0 | 0 |
| ADA | July | 7 | 0 | 0 | 0 | 0 |
| ADA | November | 5 | 1 | 0 | 0 | 0 |
| TRX | June | 5 | 0 | 2 | 0 | 0 |
| TRX | July | 6 | 0 | 0 | 0 | 0 |
| TRX | November | 4 | 0 | 1 | 0 | 0 |
| AVAX | June | 4 | 0 | 0 | 0 | 0 |
| AVAX | July | 5 | 0 | 2 | 0 | 0 |
| AVAX | November | 6 | 0 | 0 | 0 | 0 |
| DOT | June | 1 | 0 | 0 | 0 | 0 |
| DOT | July | 1 | 1 | 2 | 0 | 0 |
| DOT | November | 2 | 0 | 0 | 0 | 0 |
| POL | June | 3 | 1 | 1 | 0 | 0 |
| POL | July | 6 | 0 | 0 | 0 | 0 |
| POL | November | 4 | 0 | 1 | 0 | 0 |
| LTC | June | 6 | 0 | 0 | 0 | 0 |
| LTC | July | 9 | 0 | 0 | 0 | 0 |
| LTC | November | 5 | 0 | 2 | 0 | 0 |
| BCH | June | 2 | 0 | 1 | 0 | 0 |
| BCH | July | 1 | 0 | 0 | 0 | 0 |
| BCH | November | 3 | 0 | 0 | 0 | 0 |
| UNI | June | 2 | 0 | 1 | 0 | 0 |
| UNI | July | 10 | 0 | 0 | 0 | 0 |
| UNI | November | 3 | 0 | 0 | 0 | 0 |
| ATOM | June | 4 | 0 | 0 | 0 | 0 |
| ATOM | July | 3 | 0 | 1 | 0 | 0 |
| ATOM | November | 5 | 0 | 0 | 0 | 0 |
| ETC | June | 4 | 0 | 0 | 0 | 0 |
| ETC | July | 3 | 0 | 0 | 0 | 0 |
| ETC | November | 5 | 0 | 0 | 0 | 0 |
| XLM | June | 3 | 0 | 1 | 0 | 0 |
| XLM | July | 1 | 0 | 0 | 0 | 0 |
| XLM | November | 4 | 0 | 0 | 0 | 0 |
| FIL | June | 3 | 0 | 1 | 0 | 0 |
| FIL | July | 4 | 0 | 1 | 0 | 0 |
| FIL | November | 8 | 0 | 0 | 0 | 0 |
| APT | June | 3 | 0 | 0 | 0 | 0 |
| APT | July | 4 | 0 | 1 | 0 | 0 |
| APT | November | 7 | 0 | 0 | 0 | 0 |
| ARB | June | 1 | 0 | 0 | 0 | 0 |
| ARB | July | 4 | 0 | 0 | 0 | 0 |
| ARB | November | 10 | 0 | 1 | 0 | 0 |
| OP | June | 4 | 0 | 0 | 0 | 0 |
| OP | July | 8 | 0 | 0 | 0 | 0 |
| OP | November | 4 | 0 | 0 | 0 | 0 |
| INJ | June | 5 | 0 | 0 | 0 | 0 |
| INJ | July | 3 | 0 | 1 | 0 | 0 |
| INJ | November | 6 | 0 | 0 | 0 | 0 |
| SUI | June | 2 | 0 | 0 | 0 | 0 |
| SUI | July | 1 | 0 | 1 | 0 | 0 |
| SUI | November | 8 | 0 | 0 | 0 | 0 |
| SEI | June | 3 | 0 | 0 | 0 | 0 |
| SEI | July | 6 | 0 | 2 | 0 | 0 |
| SEI | November | 12 | 0 | 2 | 0 | 0 |
| TIA | June | 3 | 0 | 1 | 0 | 0 |
| TIA | July | 5 | 0 | 0 | 0 | 0 |
| TIA | November | 3 | 0 | 0 | 0 | 0 |
| RUNE | June | 3 | 0 | 1 | 0 | 0 |
| RUNE | July | 0 | 0 | 0 | 0 | 0 |
| RUNE | November | 3 | 0 | 0 | 0 | 0 |
| AAVE | June | 7 | 0 | 0 | 0 | 0 |
| AAVE | July | 1 | 0 | 1 | 0 | 0 |
| AAVE | November | 8 | 0 | 0 | 0 | 0 |
| FET | June | 5 | 0 | 0 | 0 | 0 |
| FET | July | 2 | 0 | 1 | 0 | 0 |
| FET | November | 5 | 0 | 0 | 0 | 0 |
| RENDER | June | 4 | 0 | 0 | 0 | 0 |
| RENDER | July | 5 | 0 | 0 | 0 | 0 |
| RENDER | November | 5 | 0 | 0 | 0 | 0 |
| IMX | June | 2 | 0 | 1 | 0 | 0 |
| IMX | July | 4 | 0 | 2 | 0 | 0 |
| IMX | November | 4 | 0 | 1 | 0 | 0 |
| GRT | June | 4 | 0 | 2 | 0 | 0 |
| GRT | July | 3 | 0 | 0 | 0 | 0 |
| GRT | November | 4 | 0 | 0 | 0 | 0 |
| ALGO | June | 7 | 0 | 1 | 0 | 0 |
| ALGO | July | 6 | 0 | 1 | 0 | 0 |
| ALGO | November | 7 | 0 | 2 | 0 | 0 |
| VET | June | 6 | 0 | 0 | 0 | 0 |
| VET | July | 6 | 0 | 1 | 0 | 0 |
| VET | November | 5 | 0 | 1 | 0 | 0 |
| HBAR | June | 5 | 0 | 0 | 0 | 0 |
| HBAR | July | 2 | 0 | 0 | 0 | 0 |
| HBAR | November | 4 | 0 | 1 | 0 | 0 |
| ICP | June | 6 | 0 | 0 | 0 | 0 |
| ICP | July | 1 | 0 | 1 | 0 | 0 |
| ICP | November | 3 | 0 | 0 | 0 | 0 |
| STX | June | 2 | 0 | 0 | 0 | 0 |
| STX | July | 3 | 0 | 0 | 0 | 0 |
| STX | November | 5 | 0 | 1 | 0 | 0 |
| SAND | June | 2 | 0 | 1 | 0 | 0 |
| SAND | July | 4 | 0 | 0 | 0 | 0 |
| SAND | November | 4 | 0 | 0 | 0 | 0 |
| MANA | June | 3 | 0 | 0 | 0 | 0 |
| MANA | July | 2 | 0 | 1 | 0 | 0 |
| MANA | November | 4 | 0 | 1 | 0 | 0 |
| AXS | June | 7 | 0 | 1 | 0 | 0 |
| AXS | July | 4 | 0 | 2 | 0 | 0 |
| AXS | November | 6 | 0 | 1 | 0 | 0 |
| GALA | June | 1 | 0 | 1 | 0 | 0 |
| GALA | July | 4 | 0 | 0 | 0 | 0 |
| GALA | November | 7 | 1 | 1 | 0 | 0 |
| CRV | June | 2 | 0 | 3 | 0 | 0 |
| CRV | July | 3 | 0 | 0 | 0 | 0 |
| CRV | November | 5 | 0 | 0 | 0 | 0 |
| LDO | June | 6 | 0 | 1 | 0 | 0 |
| LDO | July | 5 | 0 | 0 | 0 | 0 |
| LDO | November | 7 | 1 | 2 | 0 | 0 |
| PEPE | June | 2 | 0 | 0 | 0 | 0 |
| PEPE | July | 2 | 0 | 0 | 0 | 0 |
| PEPE | November | 5 | 0 | 0 | 0 | 0 |
| SHIB | June | 3 | 0 | 0 | 0 | 0 |
| SHIB | July | 4 | 0 | 0 | 0 | 0 |
| SHIB | November | 5 | 0 | 2 | 0 | 0 |
| WIF | June | 4 | 0 | 0 | 0 | 0 |
| WIF | July | 5 | 0 | 1 | 0 | 0 |
| WIF | November | 6 | 1 | 1 | 0 | 0 |
| BONK | June | 4 | 0 | 0 | 0 | 0 |
| BONK | July | 3 | 0 | 4 | 0 | 0 |
| BONK | November | 4 | 0 | 0 | 0 | 0 |
| FLOKI | June | 4 | 0 | 1 | 0 | 0 |
| FLOKI | July | 3 | 0 | 0 | 0 | 0 |
| FLOKI | November | 4 | 1 | 0 | 0 | 0 |
| JUP | June | 4 | 0 | 0 | 0 | 0 |
| JUP | July | 4 | 0 | 0 | 0 | 0 |
| JUP | November | 6 | 0 | 0 | 0 | 0 |
| TAO | June | 4 | 0 | 0 | 0 | 0 |
| TAO | July | 3 | 0 | 0 | 0 | 0 |
| TAO | November | 5 | 0 | 1 | 0 | 0 |
| WLD | June | 2 | 0 | 0 | 0 | 0 |
| WLD | July | 1 | 0 | 0 | 0 | 0 |
| WLD | November | 6 | 0 | 0 | 0 | 0 |
| ONDO | June | 4 | 1 | 1 | 0 | 0 |
| ONDO | July | 3 | 0 | 0 | 0 | 0 |
| ONDO | November | 4 | 0 | 0 | 0 | 0 |
| PYTH | June | 4 | 0 | 1 | 0 | 0 |
| PYTH | July | 5 | 0 | 0 | 0 | 0 |
| PYTH | November | 6 | 0 | 0 | 0 | 0 |
| STRK | June | 2 | 0 | 2 | 0 | 0 |
| STRK | July | 1 | 0 | 1 | 0 | 0 |
| STRK | November | 7 | 0 | 0 | 0 | 0 |
| DYDX | June | 4 | 0 | 0 | 0 | 0 |
| DYDX | July | 6 | 0 | 1 | 0 | 0 |
| DYDX | November | 3 | 0 | 1 | 0 | 0 |
| COMP | June | 3 | 0 | 2 | 0 | 0 |
| COMP | July | 5 | 0 | 2 | 0 | 0 |
| COMP | November | 3 | 0 | 1 | 0 | 0 |
| SNX | June | 1 | 0 | 1 | 0 | 0 |
| SNX | July | 2 | 0 | 1 | 0 | 0 |
| SNX | November | 10 | 0 | 2 | 0 | 0 |
| EGLD | June | 1 | 0 | 2 | 0 | 0 |
| EGLD | July | 0 | 0 | 2 | 0 | 0 |
| EGLD | November | 6 | 0 | 0 | 0 | 0 |
| THETA | June | 4 | 0 | 0 | 0 | 0 |
| THETA | July | 4 | 0 | 0 | 0 | 0 |
| THETA | November | 6 | 0 | 1 | 0 | 0 |
| ZEC | June | 7 | 0 | 1 | 0 | 0 |
| ZEC | July | 1 | 0 | 1 | 0 | 0 |
| ZEC | November | 4 | 0 | 1 | 0 | 0 |
| XTZ | June | 4 | 0 | 0 | 0 | 0 |
| XTZ | July | 3 | 0 | 1 | 0 | 0 |
| XTZ | November | 4 | 0 | 1 | 0 | 0 |
| NEO | June | 5 | 0 | 1 | 0 | 0 |
| NEO | July | 5 | 0 | 1 | 0 | 0 |
| NEO | November | 6 | 0 | 4 | 0 | 0 |
| KAVA | June | 4 | 0 | 1 | 0 | 0 |
| KAVA | July | 1 | 0 | 0 | 0 | 0 |
| KAVA | November | 3 | 0 | 0 | 0 | 0 |
| CAKE | June | 2 | 0 | 1 | 0 | 0 |
| CAKE | July | 4 | 0 | 0 | 0 | 0 |
| CAKE | November | 5 | 0 | 0 | 0 | 0 |
| ENS | June | 4 | 0 | 1 | 0 | 0 |
| ENS | July | 3 | 1 | 1 | 0 | 0 |
| ENS | November | 3 | 0 | 1 | 0 | 0 |
| 1INCH | June | 3 | 0 | 1 | 0 | 0 |
| 1INCH | July | 1 | 0 | 0 | 0 | 0 |
| 1INCH | November | 6 | 0 | 2 | 0 | 0 |
| AR | June | 4 | 0 | 0 | 0 | 0 |
| AR | July | 4 | 0 | 1 | 0 | 0 |
| AR | November | 2 | 0 | 0 | 0 | 0 |
| ZRO | June | 2 | 0 | 0 | 0 | 0 |
| ZRO | July | 4 | 0 | 2 | 0 | 0 |
| ZRO | November | 6 | 0 | 0 | 0 | 0 |
| JTO | June | 2 | 0 | 0 | 0 | 0 |
| JTO | July | 4 | 0 | 0 | 0 | 0 |
| JTO | November | 4 | 0 | 0 | 0 | 0 |

## 10. Charts

24 PNG charts, one for every baseline STILL OPEN signal (worst floating result first): Files/plan63/charts/. Contact sheet with 4 charts per page: Files/plan63/plan63-contact-sheet.pdf (6 pages). Left panel: the 16 hourly candles before X plus X, yellow CISD LEVEL line, purple zone line. Right panel: BTCUSDT 4H candles of the 10 days before the entry with the EMA50 line and the entry marker.

## 11. Sanity check against Plan-62

| Check | Value |
|---|---|
| Coin-months tested | 216 |
| 1H candles tested as candidate CISD candle (closing inside the months) | 157248 |
| Windows that passed the 8-candle trend rule — LONG (bearish trend) | 2502 |
| Windows that passed the 8-candle trend rule — SHORT (bullish trend) | 2385 |
| Of those, with a valid CISD candle — LONG | 552 |
| Of those, with a valid CISD candle — SHORT | 477 |
| 1m candles loaded (months + 48 hours before each) | 10056960 |
| Plan-62 signals / TP HIT / STILL OPEN (DATA_END 2026-12-19 13:00 UTC) | 885 / 861 / 24 |
| Plan-63 baseline signals / TP HIT / STILL OPEN | 885 / 861 / 24 |
| Signals identical in both (coin, direction, CISD candle, entry time, entry price) | 885 |
| Signals only in Plan-63 | 0 |
| Signals only in Plan-62 | 0 |
| Signals whose status changed since Plan-62 | 0 |
| BTC 4H candles (all equal to their four 1H candles) | 1483 |
| BTC 1H candles for the filter | 5935 |

The signal list is identical to Plan-62: all 885 signals have the same coin, direction, CISD candle, entry time and entry price.

No signal changed status between the Plan-62 DATA_END (2026-12-19 13:00 UTC) and this DATA_END (2026-12-20 07:00 UTC); only the floating results of the open signals moved with the later last close.

## 12. Assumptions and data notes

- DATA_END = 2026-12-20 07:00 UTC (close of the latest fully closed 1H candle when the data was downloaded). "Last close" and floating results use that candle's close.
- Data: 216 of 225 coin-months loaded and complete (75 coins requested). Skipped: MKR — June (1H history: ValueError: No 1H candles); July (1H history: ValueError: No 1H candles); November (1H history: ValueError: No 1H candles) · TON — June (1H history: ValueError: 1H history does not reach DATA_END); July (1H history: ValueError: 1H history does not reach DATA_END); November (1H history: ValueError: 1H history does not reach DATA_END) · EOS — June (1H history: ValueError: No 1H candles); July (1H history: ValueError: No 1H candles); November (1H history: ValueError: No 1H candles).
- The Plan-62 candle files were no longer on disk, so everything was downloaded again from Binance with the unchanged Plan-62 downloader (1H and the 48 hours of 1m before each month from api.binance.com; the monthly 1m files from data.binance.vision). Every file was checked for gaps and valid prices. No hourly candle is missing between the entry months and DATA_END.
- Baseline = the unchanged Plan-62 code (research/plan-62/engine.ts): 8-candle window, >= 5 trend / <= 3 weak pullbacks (body <= 60%, range <= 80% of the trend averages), CISD level = open of the last window candle, zone = X close, first strong 1m candle beyond the zone within 4 hours, TP = entry x 1.015 / x 0.985 (not rounded to tick size), no Stop Loss, no other exit.
- Tracking: 1m candles from the candle after the entry candle to the end of the entry's month, then 1H highs/lows to DATA_END. 68 of the 861 TP hits were seen on a 1H candle; their hit time is that candle's close, so "Hours to TP" for them can be up to one hour too long.
- Max adverse and favorable moves include the candle that touched the TP (the order inside one candle is unknown).
- BTC filter data: BTCUSDT 1H and exchange 4H candles from 2026-04-17 00:00 UTC (45 days before 1 June 2026) to DATA_END, no gaps. Every 4H candle was checked against its four 1H candles. EMA50 = standard EMA of 4H closes, alpha 2/51, seeded with the average of the first 50 4H closes; first value at 2026-04-25 08:00 UTC, so it has 220 more 4H candles of warm-up before 1 June.
- BTC values at entry time T use only candles that closed at or before T (a candle closing exactly at T counts). BTC_chg24 = last closed 1H close / the 1H close 24 hours earlier − 1.
- F1 uses strict comparisons; a 4H close exactly equal to the EMA50 would block both directions (0 such cases). F2 blocks at exactly −3.0% / +3.0%. The same BTC values are used for BTCUSDT's own signals.
- Filters only remove baseline signals; the kept signals are unchanged (same entry, TP, status and tracking).
- "Max signals open at the same time": a signal is open from its entry time to its TP hit time, or to DATA_END when STILL OPEN; within a split table only that group's signals are counted. "Day with most new signals" = UTC day of the entry time; ties show the earliest day.
- Sums are percentages added over signals (one equal unit per signal), not an account balance. Fees = 0.05% per side, 0.10% per signal.
- Offline study only: no orders, no live bot, Telegram, settings, website, database or package change.
