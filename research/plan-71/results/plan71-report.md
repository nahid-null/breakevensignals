# Plan-71 — Plan-70 rules on 15 pairs: each filter and each entry tested alone, chosen on 2023-2024, tested once on 2025 to now

Data: Binance USDT-M futures public klines and funding-rate history (fapi.binance.com; complete 1m months from data.binance.vision); 15m and 4h candles, 1m candles for entries and exits, funding payments, 1 January 2023 00:00 to 2026-12-21 07:45 UTC. Backtest only: nothing was traded or sent, the live bot was not touched, and no result is invented.

Base = the Plan-70 rules, unchanged: a signal exists only when the 15M sweep candle is inside or touching a valid 4H order block; limit order at the origin zone edge; stop beyond the sweep extreme + 0.1 ATR; target 3R; one trade per pair; 07:00-20:00 UTC.

Stricter than Plan-70, as you asked: a limit order (entry and target) is filled only when price trades BEYOND it, not on a touch; funding payments are included; stop and target in one candle = stop. All R figures are after fees, slippage and funding. A trade is counted in the year of its signal. Drawdown is at 1% risk per trade, all pairs in one account.

## 1. Data

| Pair | Tested from | Base signals | 1m candles | Missing 1m candles | Funding payments |
|---|---|---|---|---|---|
| LINKUSDT | 2023-01 | 350 | 2088465 | 0 | 4351 |
| NEARUSDT | 2023-01 | 288 | 2088465 | 0 | 4351 |
| PENGUUSDT | 2025-02 | 161 | 1056450 | 0 | 4401 |
| AISHBUSDT | DATA NOT AVAILABLE (not listed on Binance futures) | - | - | - | - |
| ETHUSDT | 2023-01 | 361 | 2088465 | 0 | 4351 |
| SOLUSDT | 2023-01 | 334 | 2088465 | 0 | 4351 |
| AVAXUSDT | 2023-01 | 313 | 2088465 | 0 | 4351 |
| DOGEUSDT | 2023-01 | 328 | 2088465 | 0 | 4351 |
| SUIUSDT | 2023-07 | 307 | 1911825 | 0 | 3983 |
| APTUSDT | 2023-01 | 371 | 2088465 | 0 | 4351 |
| INJUSDT | 2023-01 | 365 | 2088465 | 0 | 4351 |
| ARBUSDT | 2023-05 | 306 | 1970924 | 0 | 4107 |
| XRPUSDT | 2023-01 | 335 | 2088465 | 0 | 4351 |
| ADAUSDT | 2023-01 | 282 | 2088465 | 0 | 4351 |
| DOTUSDT | 2023-01 | 317 | 2088465 | 0 | 4351 |
| OPUSDT | 2023-01 | 337 | 2088465 | 0 | 4351 |

A pair starts with the first month that has 30 earlier days of candles loaded, as in Plan-70; pairs listed after 2023 therefore start later. Missing candles are exchange gaps: they were left out, never filled in.

CISD candles found: 283623. Outside 07:00-20:00 UTC: 132350. No sweep of equal highs / lows: 134704. Sweep candle not in a 4H order block: 11814. Base signals: 4755.

## 2. Each version alone, 2023-2024 only (the period used to choose)

| Version | Signals | Trades | TP | SL | Win rate | Profit factor | Net R | R per trade | Max drawdown | Longest losing streak | Against the base |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Base (Plan-70 rules, origin zone edge) | 2287 | 1596 | 413 | 1183 | 25.9% | 0.96 | -50.68R | -0.03R | 79.46% | 36 | - |
| Filter 1: 4H swing trend only | 719 | 596 | 141 | 455 | 23.7% | 0.85 | -73.39R | -0.12R | 69.18% | 24 | did NOT help: profit factor not above the base; R per trade not above the base; 2023 R per trade not above the base; 2024 R per trade not above the base |
| Filter 2: first tap of the order block only | 407 | 331 | 96 | 235 | 29.0% | 1.12 | +31.52R | +0.10R | 28.20% | 16 | HELPED: chosen |
| Filter 3: CISD move must leave an FVG | 1874 | 1047 | 272 | 775 | 26.0% | 0.98 | -18.05R | -0.02R | 61.85% | 21 | did NOT help: 2023 R per trade not above the base |
| Filter 4: SL distance 0.5 to 3 ATR | 1387 | 1141 | 282 | 859 | 24.7% | 0.88 | -111.41R | -0.10R | 79.60% | 28 | did NOT help: profit factor not above the base; R per trade not above the base; 2023 R per trade not above the base; 2024 R per trade not above the base |
| Filter 5: London and New York sessions only | 2213 | 1550 | 402 | 1148 | 25.9% | 0.96 | -46.14R | -0.03R | 80.39% | 36 | did NOT help: 2023 R per trade not above the base |
| Entry: 50% of origin zone | 2287 | 1567 | 410 | 1157 | 26.2% | 0.97 | -34.25R | -0.02R | 75.51% | 35 | did NOT help: 2023 R per trade not above the base |
| Entry: 5M CISD inside the zone | 2287 | 473 | 117 | 356 | 24.7% | 0.88 | -45.37R | -0.10R | 55.24% | 23 | did NOT help: profit factor not above the base; R per trade not above the base; 2023 R per trade not above the base |

Rule for choosing, fixed before any result was seen: a filter or entry is chosen only if, on signals of 2023-2024, it has at least 100 trades, a higher profit factor than the base, a higher R per trade than the base, and a higher R per trade than the base in 2023 and in 2024 separately. If neither new entry passes, the base entry stays. 2025 and 2026 were not used for the choice.

Each year of the choosing period:

| Version | Year | Signals | Trades | TP | SL | Win rate | Profit factor | Net R | R per trade | Max drawdown | Longest losing streak |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Base | 2023 | 1055 | 765 | 195 | 570 | 25.5% | 0.93 | -44.20R | -0.06R | 66.14% | 36 |
| Base | 2024 | 1232 | 831 | 218 | 613 | 26.2% | 0.99 | -6.48R | -0.01R | 62.91% | 23 |
| Filter 1: 4H swing trend only | 2023 | 344 | 295 | 69 | 226 | 23.4% | 0.83 | -43.21R | -0.15R | 51.09% | 24 |
| Filter 1: 4H swing trend only | 2024 | 375 | 301 | 72 | 229 | 23.9% | 0.88 | -30.18R | -0.10R | 37.97% | 16 |
| Filter 2: first tap of the order block only | 2023 | 181 | 147 | 42 | 105 | 28.6% | 1.08 | +9.45R | +0.06R | 19.91% | 9 |
| Filter 2: first tap of the order block only | 2024 | 226 | 184 | 54 | 130 | 29.3% | 1.16 | +22.07R | +0.12R | 28.20% | 16 |
| Filter 3: CISD move must leave an FVG | 2023 | 864 | 500 | 123 | 377 | 24.6% | 0.90 | -41.78R | -0.08R | 52.28% | 21 |
| Filter 3: CISD move must leave an FVG | 2024 | 1010 | 547 | 149 | 398 | 27.2% | 1.06 | +23.74R | +0.04R | 48.30% | 19 |
| Filter 4: SL distance 0.5 to 3 ATR | 2023 | 618 | 515 | 122 | 393 | 23.7% | 0.82 | -79.73R | -0.15R | 65.48% | 22 |
| Filter 4: SL distance 0.5 to 3 ATR | 2024 | 769 | 626 | 160 | 466 | 25.6% | 0.94 | -31.68R | -0.05R | 51.00% | 28 |
| Filter 5: London and New York sessions only | 2023 | 1018 | 743 | 189 | 554 | 25.4% | 0.93 | -44.99R | -0.06R | 68.22% | 36 |
| Filter 5: London and New York sessions only | 2024 | 1195 | 807 | 213 | 594 | 26.4% | 1.00 | -1.15R | -0.00R | 61.75% | 23 |
| Entry: 50% of origin zone | 2023 | 1055 | 747 | 187 | 560 | 25.0% | 0.90 | -58.30R | -0.08R | 69.87% | 35 |
| Entry: 50% of origin zone | 2024 | 1232 | 820 | 223 | 597 | 27.2% | 1.04 | +24.05R | +0.03R | 54.57% | 23 |
| Entry: 5M CISD inside the zone | 2023 | 1055 | 236 | 51 | 185 | 21.6% | 0.73 | -54.99R | -0.23R | 54.63% | 20 |
| Entry: 5M CISD inside the zone | 2024 | 1232 | 237 | 66 | 171 | 27.8% | 1.05 | +9.63R | +0.04R | 30.23% | 23 |

## 3. What was chosen

Filters that helped in 2023-2024: 2 (first tap of the order block only).
Filters that did NOT help: 1 (4H swing trend only: profit factor not above the base; R per trade not above the base; 2023 R per trade not above the base; 2024 R per trade not above the base). 3 (CISD move must leave an FVG: 2023 R per trade not above the base). 4 (SL distance 0.5 to 3 ATR: profit factor not above the base; R per trade not above the base; 2023 R per trade not above the base; 2024 R per trade not above the base). 5 (London and New York sessions only: 2023 R per trade not above the base).
Entry: origin zone edge (50% of origin zone: 2023 R per trade not above the base. 5M CISD inside the zone: profit factor not above the base; R per trade not above the base; 2023 R per trade not above the base).

**Chosen combination: filter 2, entry at origin zone edge.**

## 4. The chosen combination, tested once on 2025 to now

| Version | Period | Signals | Trades | TP | SL | Win rate | Profit factor | Net R | R per trade | Max drawdown | Longest losing streak |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Chosen combination | 2025 to now (test) | 451 | 372 | 103 | 269 | 27.7% | 1.06 | +17.14R | +0.05R | 26.55% | 18 |
| Base | 2025 to now | 2468 | 1751 | 447 | 1304 | 25.5% | 0.95 | -73.39R | -0.04R | 81.13% | 40 |
| Chosen combination | 2023-2024 (the period it was chosen on) | 407 | 331 | 96 | 235 | 29.0% | 1.12 | +31.52R | +0.10R | 28.20% | 16 |
| Base | 2023-2024 | 2287 | 1596 | 413 | 1183 | 25.9% | 0.96 | -50.68R | -0.03R | 79.46% | 36 |

Verdict by your Plan-66 rule (profitable only with 100 or more trades in the test period and a profit factor of 1.3 or more there): NOT MET — the chosen combination has 372 trades and a profit factor of 1.06 on 2025 to now (base: 1751 trades, 0.95).

For information only (NOT used for the choice): every single version on 2025 to now.

| Version | Signals | Trades | TP | SL | Win rate | Profit factor | Net R | R per trade | Max drawdown | Longest losing streak |
|---|---|---|---|---|---|---|---|---|---|---|
| Base (Plan-70 rules, origin zone edge) | 2468 | 1751 | 447 | 1304 | 25.5% | 0.95 | -73.39R | -0.04R | 81.13% | 40 |
| Filter 1: 4H swing trend only | 888 | 752 | 204 | 548 | 27.1% | 1.03 | +15.16R | +0.02R | 43.88% | 17 |
| Filter 2: first tap of the order block only | 451 | 372 | 103 | 269 | 27.7% | 1.06 | +17.14R | +0.05R | 26.55% | 18 |
| Filter 3: CISD move must leave an FVG | 2068 | 1209 | 296 | 913 | 24.5% | 0.91 | -91.81R | -0.08R | 79.58% | 26 |
| Filter 4: SL distance 0.5 to 3 ATR | 1597 | 1293 | 328 | 965 | 25.4% | 0.92 | -84.45R | -0.07R | 73.32% | 22 |
| Filter 5: London and New York sessions only | 2390 | 1704 | 436 | 1268 | 25.6% | 0.95 | -67.01R | -0.04R | 81.47% | 40 |
| Entry: 50% of origin zone | 2468 | 1735 | 438 | 1297 | 25.2% | 0.93 | -95.00R | -0.05R | 84.34% | 36 |
| Entry: 5M CISD inside the zone | 2468 | 529 | 135 | 394 | 25.5% | 0.92 | -33.35R | -0.06R | 63.18% | 19 |

## 5. Per version and year (all pairs)

| Version | Year | Signals | Trades | TP | SL | Win rate | Profit factor | Net R | R per trade | Max drawdown | Longest losing streak |
|---|---|---|---|---|---|---|---|---|---|---|---|
| BASE | 2023 | 1055 | 765 | 195 | 570 | 25.5% | 0.93 | -44.20R | -0.06R | 66.14% | 36 |
| BASE | 2024 | 1232 | 831 | 218 | 613 | 26.2% | 0.99 | -6.48R | -0.01R | 62.91% | 23 |
| BASE | 2025 | 1269 | 906 | 229 | 677 | 25.3% | 0.94 | -43.53R | -0.05R | 63.54% | 40 |
| BASE | 2026 | 1199 | 845 | 218 | 627 | 25.8% | 0.96 | -29.86R | -0.04R | 60.50% | 35 |
| BASE | **all years** | 4755 | 3347 | 860 | 2487 | 25.7% | 0.95 | -124.07R | -0.04R | 93.07% | 40 |
| F1 | 2023 | 344 | 295 | 69 | 226 | 23.4% | 0.83 | -43.21R | -0.15R | 51.09% | 24 |
| F1 | 2024 | 375 | 301 | 72 | 229 | 23.9% | 0.88 | -30.18R | -0.10R | 37.97% | 16 |
| F1 | 2025 | 482 | 398 | 115 | 283 | 28.9% | 1.12 | +37.79R | +0.09R | 36.03% | 17 |
| F1 | 2026 | 406 | 354 | 89 | 265 | 25.1% | 0.92 | -22.63R | -0.06R | 43.88% | 15 |
| F1 | **all years** | 1607 | 1348 | 345 | 1003 | 25.6% | 0.95 | -58.23R | -0.04R | 75.23% | 24 |
| F2 | 2023 | 181 | 147 | 42 | 105 | 28.6% | 1.08 | +9.45R | +0.06R | 19.91% | 9 |
| F2 | 2024 | 226 | 184 | 54 | 130 | 29.3% | 1.16 | +22.07R | +0.12R | 28.20% | 16 |
| F2 | 2025 | 244 | 207 | 59 | 148 | 28.5% | 1.11 | +16.98R | +0.08R | 26.55% | 18 |
| F2 | 2026 | 207 | 165 | 44 | 121 | 26.7% | 1.00 | +0.15R | +0.00R | 16.98% | 10 |
| F2 | **all years** | 858 | 703 | 199 | 504 | 28.3% | 1.09 | +48.66R | +0.07R | 34.94% | 18 |
| F3 | 2023 | 864 | 500 | 123 | 377 | 24.6% | 0.90 | -41.78R | -0.08R | 52.28% | 21 |
| F3 | 2024 | 1010 | 547 | 149 | 398 | 27.2% | 1.06 | +23.74R | +0.04R | 48.30% | 19 |
| F3 | 2025 | 1049 | 614 | 153 | 461 | 24.9% | 0.93 | -33.05R | -0.05R | 51.78% | 26 |
| F3 | 2026 | 1019 | 595 | 143 | 452 | 24.0% | 0.88 | -58.77R | -0.10R | 64.64% | 23 |
| F3 | **all years** | 3942 | 2256 | 568 | 1688 | 25.2% | 0.94 | -109.86R | -0.05R | 85.60% | 26 |
| F4 | 2023 | 618 | 515 | 122 | 393 | 23.7% | 0.82 | -79.73R | -0.15R | 65.48% | 22 |
| F4 | 2024 | 769 | 626 | 160 | 466 | 25.6% | 0.94 | -31.68R | -0.05R | 51.00% | 28 |
| F4 | 2025 | 818 | 670 | 170 | 500 | 25.4% | 0.92 | -41.17R | -0.06R | 52.91% | 22 |
| F4 | 2026 | 779 | 623 | 158 | 465 | 25.4% | 0.92 | -43.28R | -0.07R | 49.12% | 19 |
| F4 | **all years** | 2984 | 2434 | 610 | 1824 | 25.1% | 0.90 | -195.86R | -0.08R | 92.53% | 28 |
| F5 | 2023 | 1018 | 743 | 189 | 554 | 25.4% | 0.93 | -44.99R | -0.06R | 68.22% | 36 |
| F5 | 2024 | 1195 | 807 | 213 | 594 | 26.4% | 1.00 | -1.15R | -0.00R | 61.75% | 23 |
| F5 | 2025 | 1226 | 882 | 225 | 657 | 25.5% | 0.95 | -33.34R | -0.04R | 62.31% | 40 |
| F5 | 2026 | 1164 | 822 | 211 | 611 | 25.7% | 0.95 | -33.67R | -0.04R | 64.34% | 35 |
| F5 | **all years** | 4603 | 3254 | 838 | 2416 | 25.8% | 0.96 | -113.15R | -0.03R | 93.28% | 40 |
| E2 | 2023 | 1055 | 747 | 187 | 560 | 25.0% | 0.90 | -58.30R | -0.08R | 69.87% | 35 |
| E2 | 2024 | 1232 | 820 | 223 | 597 | 27.2% | 1.04 | +24.05R | +0.03R | 54.57% | 23 |
| E2 | 2025 | 1269 | 898 | 228 | 670 | 25.4% | 0.94 | -40.16R | -0.04R | 58.84% | 30 |
| E2 | 2026 | 1199 | 837 | 210 | 627 | 25.1% | 0.92 | -54.83R | -0.07R | 67.75% | 36 |
| E2 | **all years** | 4755 | 3302 | 848 | 2454 | 25.7% | 0.95 | -129.24R | -0.04R | 93.14% | 36 |
| E3 | 2023 | 1055 | 236 | 51 | 185 | 21.6% | 0.73 | -54.99R | -0.23R | 54.63% | 20 |
| E3 | 2024 | 1232 | 237 | 66 | 171 | 27.8% | 1.05 | +9.63R | +0.04R | 30.23% | 23 |
| E3 | 2025 | 1269 | 284 | 73 | 211 | 25.7% | 0.94 | -14.26R | -0.05R | 41.39% | 17 |
| E3 | 2026 | 1199 | 245 | 62 | 183 | 25.3% | 0.91 | -19.09R | -0.08R | 39.15% | 15 |
| E3 | **all years** | 4755 | 1002 | 252 | 750 | 25.1% | 0.90 | -78.71R | -0.08R | 74.49% | 23 |
| COMBO | 2023 | 181 | 147 | 42 | 105 | 28.6% | 1.08 | +9.45R | +0.06R | 19.91% | 9 |
| COMBO | 2024 | 226 | 184 | 54 | 130 | 29.3% | 1.16 | +22.07R | +0.12R | 28.20% | 16 |
| COMBO | 2025 | 244 | 207 | 59 | 148 | 28.5% | 1.11 | +16.98R | +0.08R | 26.55% | 18 |
| COMBO | 2026 | 207 | 165 | 44 | 121 | 26.7% | 1.00 | +0.15R | +0.00R | 16.98% | 10 |
| COMBO | **all years** | 858 | 703 | 199 | 504 | 28.3% | 1.09 | +48.66R | +0.07R | 34.94% | 18 |

## 6. Per version and pair (January 2023 to now)

| Version | Pair | Signals | Trades | TP | SL | Win rate | Profit factor | Net R | R per trade | Max drawdown | Longest losing streak |
|---|---|---|---|---|---|---|---|---|---|---|---|
| BASE | LINKUSDT | 350 | 256 | 82 | 174 | 32.0% | 1.30 | +55.77R | +0.22R | 16.31% | 14 |
| BASE | NEARUSDT | 288 | 202 | 56 | 146 | 27.7% | 1.08 | +12.39R | +0.06R | 22.65% | 14 |
| BASE | PENGUUSDT | 161 | 105 | 28 | 77 | 26.7% | 1.04 | +2.99R | +0.03R | 16.01% | 7 |
| BASE | ETHUSDT | 361 | 240 | 64 | 176 | 26.7% | 0.95 | -10.58R | -0.04R | 34.09% | 12 |
| BASE | SOLUSDT | 334 | 226 | 48 | 178 | 21.2% | 0.74 | -50.20R | -0.22R | 44.16% | 22 |
| BASE | AVAXUSDT | 313 | 220 | 63 | 157 | 28.6% | 1.11 | +18.85R | +0.09R | 24.50% | 16 |
| BASE | DOGEUSDT | 328 | 231 | 54 | 177 | 23.4% | 0.84 | -31.62R | -0.14R | 40.50% | 15 |
| BASE | SUIUSDT | 307 | 212 | 54 | 158 | 25.5% | 0.96 | -7.32R | -0.03R | 22.37% | 12 |
| BASE | APTUSDT | 371 | 277 | 64 | 213 | 23.1% | 0.84 | -36.72R | -0.13R | 40.32% | 13 |
| BASE | INJUSDT | 365 | 272 | 66 | 206 | 24.3% | 0.91 | -20.58R | -0.08R | 33.80% | 16 |
| BASE | ARBUSDT | 306 | 215 | 44 | 171 | 20.5% | 0.72 | -52.08R | -0.24R | 42.29% | 17 |
| BASE | XRPUSDT | 335 | 223 | 60 | 163 | 26.9% | 0.98 | -3.14R | -0.01R | 31.85% | 13 |
| BASE | ADAUSDT | 282 | 188 | 52 | 136 | 27.7% | 1.05 | +7.40R | +0.04R | 15.92% | 13 |
| BASE | DOTUSDT | 317 | 233 | 62 | 171 | 26.6% | 0.99 | -1.27R | -0.01R | 23.11% | 15 |
| BASE | OPUSDT | 337 | 247 | 63 | 184 | 25.5% | 0.96 | -7.97R | -0.03R | 33.89% | 14 |
| F1 | LINKUSDT | 120 | 100 | 28 | 72 | 28.0% | 1.06 | +4.72R | +0.05R | 19.88% | 15 |
| F1 | NEARUSDT | 107 | 87 | 26 | 61 | 29.9% | 1.20 | +12.83R | +0.15R | 16.24% | 9 |
| F1 | PENGUUSDT | 51 | 43 | 11 | 32 | 25.6% | 0.98 | -0.76R | -0.02R | 9.97% | 8 |
| F1 | ETHUSDT | 118 | 98 | 24 | 74 | 24.5% | 0.85 | -12.50R | -0.13R | 23.82% | 10 |
| F1 | SOLUSDT | 119 | 96 | 23 | 73 | 24.0% | 0.87 | -10.33R | -0.11R | 21.05% | 18 |
| F1 | AVAXUSDT | 94 | 73 | 17 | 56 | 23.3% | 0.84 | -9.54R | -0.13R | 20.14% | 12 |
| F1 | DOGEUSDT | 116 | 104 | 22 | 82 | 21.2% | 0.73 | -24.43R | -0.23R | 25.78% | 10 |
| F1 | SUIUSDT | 100 | 87 | 19 | 68 | 21.8% | 0.77 | -16.38R | -0.19R | 23.63% | 10 |
| F1 | APTUSDT | 124 | 110 | 28 | 82 | 25.5% | 0.95 | -4.55R | -0.04R | 14.91% | 7 |
| F1 | INJUSDT | 130 | 117 | 25 | 92 | 21.4% | 0.77 | -22.39R | -0.19R | 24.61% | 19 |
| F1 | ARBUSDT | 101 | 83 | 21 | 62 | 25.3% | 0.93 | -4.53R | -0.05R | 13.67% | 10 |
| F1 | XRPUSDT | 113 | 90 | 30 | 60 | 33.3% | 1.33 | +21.98R | +0.24R | 14.99% | 8 |
| F1 | ADAUSDT | 104 | 86 | 23 | 63 | 26.7% | 0.99 | -0.41R | -0.00R | 12.94% | 7 |
| F1 | DOTUSDT | 105 | 86 | 24 | 62 | 27.9% | 1.07 | +4.53R | +0.05R | 17.91% | 12 |
| F1 | OPUSDT | 105 | 88 | 24 | 64 | 27.3% | 1.05 | +3.54R | +0.04R | 16.20% | 11 |
| F2 | LINKUSDT | 59 | 51 | 17 | 34 | 33.3% | 1.38 | +13.98R | +0.27R | 6.65% | 6 |
| F2 | NEARUSDT | 48 | 41 | 13 | 28 | 31.7% | 1.30 | +8.85R | +0.22R | 10.20% | 7 |
| F2 | PENGUUSDT | 32 | 26 (under 30: not reliable) | 8 | 18 | 30.8% | 1.28 | +5.18R | +0.20R | 7.15% | 5 |
| F2 | ETHUSDT | 58 | 42 | 15 | 27 | 35.7% | 1.45 | +13.69R | +0.33R | 6.50% | 6 |
| F2 | SOLUSDT | 64 | 51 | 14 | 37 | 27.5% | 1.03 | +1.25R | +0.02R | 13.04% | 11 |
| F2 | AVAXUSDT | 59 | 47 | 13 | 34 | 27.7% | 1.06 | +2.12R | +0.05R | 10.13% | 9 |
| F2 | DOGEUSDT | 60 | 49 | 15 | 34 | 30.6% | 1.20 | +7.51R | +0.15R | 9.83% | 9 |
| F2 | SUIUSDT | 68 | 54 | 8 | 46 | 14.8% | 0.49 | -24.95R | -0.46R | 23.00% | 15 |
| F2 | APTUSDT | 64 | 57 | 14 | 43 | 24.6% | 0.90 | -4.56R | -0.08R | 18.23% | 13 |
| F2 | INJUSDT | 61 | 59 | 13 | 46 | 22.0% | 0.80 | -9.77R | -0.17R | 16.80% | 14 |
| F2 | ARBUSDT | 45 | 37 | 9 | 28 | 24.3% | 0.89 | -3.33R | -0.09R | 6.78% | 5 |
| F2 | XRPUSDT | 64 | 48 | 18 | 30 | 37.5% | 1.58 | +19.51R | +0.41R | 4.15% | 4 |
| F2 | ADAUSDT | 52 | 43 | 12 | 31 | 27.9% | 1.07 | +2.26R | +0.05R | 11.73% | 10 |
| F2 | DOTUSDT | 61 | 46 | 18 | 28 | 39.1% | 1.80 | +23.73R | +0.52R | 6.26% | 6 |
| F2 | OPUSDT | 63 | 52 | 12 | 40 | 23.1% | 0.84 | -6.80R | -0.13R | 15.54% | 9 |
| F3 | LINKUSDT | 294 | 176 | 57 | 119 | 32.4% | 1.34 | +42.51R | +0.24R | 12.96% | 12 |
| F3 | NEARUSDT | 243 | 146 | 43 | 103 | 29.5% | 1.19 | +20.20R | +0.14R | 18.31% | 15 |
| F3 | PENGUUSDT | 139 | 77 | 18 | 59 | 23.4% | 0.87 | -7.74R | -0.10R | 14.21% | 7 |
| F3 | ETHUSDT | 299 | 166 | 43 | 123 | 25.9% | 0.92 | -10.59R | -0.06R | 26.82% | 9 |
| F3 | SOLUSDT | 287 | 149 | 27 | 122 | 18.1% | 0.62 | -49.84R | -0.33R | 43.85% | 18 |
| F3 | AVAXUSDT | 258 | 153 | 37 | 116 | 24.2% | 0.90 | -12.86R | -0.08R | 26.47% | 13 |
| F3 | DOGEUSDT | 271 | 159 | 34 | 125 | 21.4% | 0.75 | -32.90R | -0.21R | 35.84% | 17 |
| F3 | SUIUSDT | 253 | 148 | 37 | 111 | 25.0% | 0.94 | -6.64R | -0.04R | 22.61% | 10 |
| F3 | APTUSDT | 304 | 182 | 44 | 138 | 24.2% | 0.90 | -14.83R | -0.08R | 21.93% | 10 |
| F3 | INJUSDT | 304 | 186 | 42 | 144 | 22.6% | 0.83 | -25.54R | -0.14R | 34.66% | 16 |
| F3 | ARBUSDT | 254 | 135 | 30 | 105 | 22.2% | 0.80 | -22.09R | -0.16R | 24.89% | 20 |
| F3 | XRPUSDT | 275 | 152 | 39 | 113 | 25.7% | 0.93 | -8.24R | -0.05R | 31.73% | 16 |
| F3 | ADAUSDT | 229 | 122 | 33 | 89 | 27.0% | 1.03 | +3.30R | +0.03R | 10.75% | 10 |
| F3 | DOTUSDT | 260 | 147 | 41 | 106 | 27.9% | 1.07 | +8.00R | +0.05R | 15.09% | 12 |
| F3 | OPUSDT | 272 | 158 | 43 | 115 | 27.2% | 1.06 | +7.40R | +0.05R | 18.85% | 14 |
| F4 | LINKUSDT | 224 | 192 | 50 | 142 | 26.0% | 0.95 | -8.24R | -0.04R | 32.27% | 12 |
| F4 | NEARUSDT | 178 | 145 | 37 | 108 | 25.5% | 0.95 | -6.15R | -0.04R | 22.19% | 14 |
| F4 | PENGUUSDT | 93 | 76 | 23 | 53 | 30.3% | 1.22 | +12.26R | +0.16R | 14.80% | 6 |
| F4 | ETHUSDT | 213 | 169 | 44 | 125 | 26.0% | 0.88 | -17.39R | -0.10R | 32.65% | 20 |
| F4 | SOLUSDT | 212 | 166 | 42 | 124 | 25.3% | 0.91 | -12.65R | -0.08R | 22.79% | 15 |
| F4 | AVAXUSDT | 193 | 156 | 45 | 111 | 28.8% | 1.10 | +12.34R | +0.08R | 19.29% | 11 |
| F4 | DOGEUSDT | 198 | 158 | 37 | 121 | 23.4% | 0.81 | -24.98R | -0.16R | 29.97% | 10 |
| F4 | SUIUSDT | 199 | 156 | 38 | 118 | 24.4% | 0.89 | -14.45R | -0.09R | 23.34% | 20 |
| F4 | APTUSDT | 229 | 191 | 44 | 147 | 23.0% | 0.82 | -28.80R | -0.15R | 33.41% | 13 |
| F4 | INJUSDT | 242 | 205 | 51 | 154 | 24.9% | 0.92 | -12.64R | -0.06R | 25.94% | 18 |
| F4 | ARBUSDT | 208 | 172 | 38 | 134 | 22.1% | 0.77 | -33.00R | -0.19R | 29.83% | 12 |
| F4 | XRPUSDT | 208 | 173 | 43 | 130 | 24.9% | 0.86 | -20.64R | -0.12R | 35.28% | 12 |
| F4 | ADAUSDT | 182 | 142 | 40 | 102 | 28.2% | 1.05 | +5.72R | +0.04R | 13.98% | 11 |
| F4 | DOTUSDT | 199 | 164 | 37 | 127 | 22.6% | 0.78 | -30.63R | -0.19R | 30.69% | 13 |
| F4 | OPUSDT | 206 | 169 | 41 | 128 | 24.3% | 0.88 | -16.61R | -0.10R | 36.12% | 15 |
| F5 | LINKUSDT | 337 | 249 | 79 | 170 | 31.7% | 1.28 | +51.24R | +0.21R | 17.14% | 16 |
| F5 | NEARUSDT | 284 | 199 | 55 | 144 | 27.6% | 1.08 | +11.47R | +0.06R | 24.91% | 14 |
| F5 | PENGUUSDT | 160 | 104 | 28 | 76 | 26.9% | 1.05 | +4.08R | +0.04R | 15.09% | 7 |
| F5 | ETHUSDT | 349 | 237 | 65 | 172 | 27.4% | 0.99 | -2.62R | -0.01R | 32.29% | 12 |
| F5 | SOLUSDT | 324 | 218 | 46 | 172 | 21.1% | 0.73 | -49.34R | -0.23R | 43.94% | 19 |
| F5 | AVAXUSDT | 299 | 213 | 61 | 152 | 28.6% | 1.11 | +18.25R | +0.09R | 26.67% | 16 |
| F5 | DOGEUSDT | 319 | 226 | 53 | 173 | 23.5% | 0.84 | -30.30R | -0.13R | 39.67% | 15 |
| F5 | SUIUSDT | 302 | 211 | 52 | 159 | 24.6% | 0.91 | -14.47R | -0.07R | 23.99% | 12 |
| F5 | APTUSDT | 359 | 269 | 62 | 207 | 23.0% | 0.84 | -36.22R | -0.13R | 40.59% | 12 |
| F5 | INJUSDT | 351 | 263 | 63 | 200 | 24.0% | 0.89 | -23.19R | -0.09R | 35.41% | 16 |
| F5 | ARBUSDT | 296 | 210 | 41 | 169 | 19.5% | 0.67 | -58.98R | -0.28R | 46.06% | 16 |
| F5 | XRPUSDT | 324 | 215 | 59 | 156 | 27.4% | 1.01 | +1.40R | +0.01R | 30.37% | 12 |
| F5 | ADAUSDT | 272 | 181 | 50 | 131 | 27.6% | 1.05 | +6.69R | +0.04R | 15.92% | 13 |
| F5 | DOTUSDT | 308 | 225 | 61 | 164 | 27.1% | 1.02 | +3.11R | +0.01R | 23.11% | 15 |
| F5 | OPUSDT | 319 | 234 | 63 | 171 | 26.9% | 1.03 | +5.73R | +0.02R | 28.24% | 12 |
| E2 | LINKUSDT | 350 | 254 | 81 | 173 | 31.9% | 1.29 | +53.39R | +0.21R | 15.46% | 14 |
| E2 | NEARUSDT | 288 | 200 | 56 | 144 | 28.0% | 1.09 | +14.26R | +0.07R | 21.93% | 14 |
| E2 | PENGUUSDT | 161 | 106 | 28 | 78 | 26.4% | 1.02 | +1.91R | +0.02R | 16.92% | 7 |
| E2 | ETHUSDT | 361 | 239 | 63 | 176 | 26.4% | 0.93 | -13.97R | -0.06R | 34.38% | 12 |
| E2 | SOLUSDT | 334 | 220 | 47 | 173 | 21.4% | 0.74 | -48.24R | -0.22R | 42.25% | 21 |
| E2 | AVAXUSDT | 313 | 218 | 59 | 159 | 27.1% | 1.03 | +4.80R | +0.02R | 26.73% | 16 |
| E2 | DOGEUSDT | 328 | 230 | 53 | 177 | 23.0% | 0.82 | -35.14R | -0.15R | 42.37% | 15 |
| E2 | SUIUSDT | 307 | 211 | 53 | 158 | 25.1% | 0.94 | -10.62R | -0.05R | 20.99% | 11 |
| E2 | APTUSDT | 371 | 270 | 64 | 206 | 23.7% | 0.87 | -29.56R | -0.11R | 36.50% | 16 |
| E2 | INJUSDT | 365 | 264 | 62 | 202 | 23.5% | 0.87 | -28.11R | -0.11R | 38.46% | 15 |
| E2 | ARBUSDT | 306 | 214 | 43 | 171 | 20.1% | 0.70 | -55.85R | -0.26R | 44.40% | 17 |
| E2 | XRPUSDT | 335 | 218 | 58 | 160 | 26.6% | 0.96 | -6.22R | -0.03R | 34.47% | 13 |
| E2 | ADAUSDT | 282 | 186 | 54 | 132 | 29.0% | 1.12 | +17.34R | +0.09R | 15.91% | 13 |
| E2 | DOTUSDT | 317 | 229 | 62 | 167 | 27.1% | 1.02 | +2.75R | +0.01R | 19.97% | 15 |
| E2 | OPUSDT | 337 | 243 | 65 | 178 | 26.7% | 1.02 | +4.01R | +0.02R | 34.02% | 14 |
| E3 | LINKUSDT | 350 | 59 | 18 | 41 | 30.5% | 1.18 | +8.20R | +0.14R | 11.68% | 8 |
| E3 | NEARUSDT | 288 | 57 | 17 | 40 | 29.8% | 1.17 | +7.32R | +0.13R | 16.34% | 7 |
| E3 | PENGUUSDT | 161 | 31 | 10 | 21 | 32.3% | 1.33 | +7.33R | +0.24R | 6.43% | 6 |
| E3 | ETHUSDT | 361 | 83 | 20 | 63 | 24.1% | 0.80 | -14.71R | -0.18R | 18.14% | 10 |
| E3 | SOLUSDT | 334 | 67 | 16 | 51 | 23.9% | 0.84 | -9.04R | -0.13R | 15.96% | 11 |
| E3 | AVAXUSDT | 313 | 61 | 15 | 46 | 24.6% | 0.89 | -5.63R | -0.09R | 12.09% | 11 |
| E3 | DOGEUSDT | 328 | 74 | 22 | 52 | 29.7% | 1.12 | +6.95R | +0.09R | 14.80% | 10 |
| E3 | SUIUSDT | 307 | 66 | 14 | 52 | 21.2% | 0.74 | -14.26R | -0.22R | 14.07% | 12 |
| E3 | APTUSDT | 371 | 87 | 18 | 69 | 20.7% | 0.71 | -21.52R | -0.25R | 25.45% | 14 |
| E3 | INJUSDT | 365 | 77 | 17 | 60 | 22.1% | 0.79 | -13.22R | -0.17R | 19.74% | 9 |
| E3 | ARBUSDT | 306 | 72 | 17 | 55 | 23.6% | 0.85 | -8.93R | -0.12R | 14.27% | 11 |
| E3 | XRPUSDT | 335 | 77 | 18 | 59 | 23.4% | 0.78 | -14.56R | -0.19R | 23.66% | 9 |
| E3 | ADAUSDT | 282 | 56 | 19 | 37 | 33.9% | 1.39 | +15.73R | +0.28R | 9.67% | 7 |
| E3 | DOTUSDT | 317 | 67 | 15 | 52 | 22.4% | 0.76 | -13.81R | -0.21R | 22.62% | 13 |
| E3 | OPUSDT | 337 | 68 | 16 | 52 | 23.5% | 0.85 | -8.56R | -0.13R | 13.89% | 8 |
| COMBO | LINKUSDT | 59 | 51 | 17 | 34 | 33.3% | 1.38 | +13.98R | +0.27R | 6.65% | 6 |
| COMBO | NEARUSDT | 48 | 41 | 13 | 28 | 31.7% | 1.30 | +8.85R | +0.22R | 10.20% | 7 |
| COMBO | PENGUUSDT | 32 | 26 (under 30: not reliable) | 8 | 18 | 30.8% | 1.28 | +5.18R | +0.20R | 7.15% | 5 |
| COMBO | ETHUSDT | 58 | 42 | 15 | 27 | 35.7% | 1.45 | +13.69R | +0.33R | 6.50% | 6 |
| COMBO | SOLUSDT | 64 | 51 | 14 | 37 | 27.5% | 1.03 | +1.25R | +0.02R | 13.04% | 11 |
| COMBO | AVAXUSDT | 59 | 47 | 13 | 34 | 27.7% | 1.06 | +2.12R | +0.05R | 10.13% | 9 |
| COMBO | DOGEUSDT | 60 | 49 | 15 | 34 | 30.6% | 1.20 | +7.51R | +0.15R | 9.83% | 9 |
| COMBO | SUIUSDT | 68 | 54 | 8 | 46 | 14.8% | 0.49 | -24.95R | -0.46R | 23.00% | 15 |
| COMBO | APTUSDT | 64 | 57 | 14 | 43 | 24.6% | 0.90 | -4.56R | -0.08R | 18.23% | 13 |
| COMBO | INJUSDT | 61 | 59 | 13 | 46 | 22.0% | 0.80 | -9.77R | -0.17R | 16.80% | 14 |
| COMBO | ARBUSDT | 45 | 37 | 9 | 28 | 24.3% | 0.89 | -3.33R | -0.09R | 6.78% | 5 |
| COMBO | XRPUSDT | 64 | 48 | 18 | 30 | 37.5% | 1.58 | +19.51R | +0.41R | 4.15% | 4 |
| COMBO | ADAUSDT | 52 | 43 | 12 | 31 | 27.9% | 1.07 | +2.26R | +0.05R | 11.73% | 10 |
| COMBO | DOTUSDT | 61 | 46 | 18 | 28 | 39.1% | 1.80 | +23.73R | +0.52R | 6.26% | 6 |
| COMBO | OPUSDT | 63 | 52 | 12 | 40 | 23.1% | 0.84 | -6.80R | -0.13R | 15.54% | 9 |

## 7. Base and chosen combination per pair and year

| Version | Pair | Year | Signals | Trades | TP | SL | Win rate | Profit factor | Net R | R per trade | Max drawdown | Longest losing streak |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| BASE | LINKUSDT | 2023 | 84 | 57 | 18 | 39 | 31.6% | 1.28 | +11.55R | +0.20R | 16.31% | 14 |
| BASE | LINKUSDT | 2024 | 99 | 77 | 22 | 55 | 28.6% | 1.11 | +6.45R | +0.08R | 14.55% | 8 |
| BASE | LINKUSDT | 2025 | 99 | 61 | 20 | 41 | 32.8% | 1.36 | +15.74R | +0.26R | 6.31% | 6 |
| BASE | LINKUSDT | 2026 | 68 | 61 | 22 | 39 | 36.1% | 1.51 | +22.03R | +0.36R | 8.55% | 6 |
| BASE | NEARUSDT | 2023 | 59 | 42 | 11 | 31 | 26.2% | 0.99 | -0.49R | -0.01R | 13.29% | 10 |
| BASE | NEARUSDT | 2024 | 96 | 64 | 16 | 48 | 25.0% | 0.95 | -2.45R | -0.04R | 19.99% | 14 |
| BASE | NEARUSDT | 2025 | 58 | 43 | 15 | 28 | 34.9% | 1.49 | +14.74R | +0.34R | 7.20% | 7 |
| BASE | NEARUSDT | 2026 | 75 | 53 | 14 | 39 | 26.4% | 1.01 | +0.60R | +0.01R | 9.04% | 7 |
| BASE | PENGUUSDT | 2023 | 0 | 0 | 0 | 0 | n/a | n/a | +0.00R | n/a | 0.00% | 0 |
| BASE | PENGUUSDT | 2024 | 0 | 0 | 0 | 0 | n/a | n/a | +0.00R | n/a | 0.00% | 0 |
| BASE | PENGUUSDT | 2025 | 92 | 55 | 15 | 40 | 27.3% | 1.08 | +3.23R | +0.06R | 6.94% | 7 |
| BASE | PENGUUSDT | 2026 | 69 | 50 | 13 | 37 | 26.0% | 0.99 | -0.24R | -0.00R | 12.38% | 7 |
| BASE | ETHUSDT | 2023 | 81 | 64 | 17 | 47 | 26.6% | 0.90 | -5.67R | -0.09R | 15.54% | 7 |
| BASE | ETHUSDT | 2024 | 103 | 61 | 14 | 47 | 23.0% | 0.78 | -11.47R | -0.19R | 22.82% | 10 |
| BASE | ETHUSDT | 2025 | 93 | 64 | 16 | 48 | 25.0% | 0.90 | -5.40R | -0.08R | 19.51% | 12 |
| BASE | ETHUSDT | 2026 | 84 | 51 | 17 | 34 | 33.3% | 1.32 | +11.97R | +0.23R | 7.41% | 7 |
| BASE | SOLUSDT | 2023 | 76 | 60 | 14 | 46 | 23.3% | 0.84 | -7.82R | -0.13R | 16.98% | 8 |
| BASE | SOLUSDT | 2024 | 83 | 51 | 14 | 37 | 27.5% | 1.05 | +2.03R | +0.04R | 8.61% | 8 |
| BASE | SOLUSDT | 2025 | 98 | 63 | 10 | 53 | 15.9% | 0.51 | -28.24R | -0.45R | 27.79% | 15 |
| BASE | SOLUSDT | 2026 | 77 | 52 | 10 | 42 | 19.2% | 0.65 | -16.16R | -0.31R | 17.08% | 14 |
| BASE | AVAXUSDT | 2023 | 69 | 48 | 13 | 35 | 27.1% | 1.02 | +0.82R | +0.02R | 16.52% | 16 |
| BASE | AVAXUSDT | 2024 | 87 | 58 | 14 | 44 | 24.1% | 0.89 | -5.01R | -0.09R | 18.76% | 10 |
| BASE | AVAXUSDT | 2025 | 66 | 51 | 17 | 34 | 33.3% | 1.40 | +14.49R | +0.28R | 9.32% | 7 |
| BASE | AVAXUSDT | 2026 | 91 | 63 | 19 | 44 | 30.2% | 1.18 | +8.54R | +0.14R | 11.78% | 9 |
| BASE | DOGEUSDT | 2023 | 97 | 70 | 19 | 51 | 27.1% | 1.00 | -0.26R | -0.00R | 11.83% | 7 |
| BASE | DOGEUSDT | 2024 | 69 | 53 | 10 | 43 | 18.9% | 0.66 | -15.46R | -0.29R | 24.88% | 15 |
| BASE | DOGEUSDT | 2025 | 77 | 57 | 13 | 44 | 22.8% | 0.82 | -8.58R | -0.15R | 13.26% | 11 |
| BASE | DOGEUSDT | 2026 | 85 | 51 | 12 | 39 | 23.5% | 0.83 | -7.33R | -0.14R | 16.17% | 15 |
| BASE | SUIUSDT | 2023 | 40 | 31 | 4 | 27 | 12.9% | 0.41 | -16.94R | -0.55R | 15.86% | 8 |
| BASE | SUIUSDT | 2024 | 84 | 56 | 19 | 37 | 33.9% | 1.47 | +18.10R | +0.32R | 9.24% | 8 |
| BASE | SUIUSDT | 2025 | 98 | 71 | 14 | 57 | 19.7% | 0.69 | -18.91R | -0.27R | 21.32% | 12 |
| BASE | SUIUSDT | 2026 | 85 | 54 | 17 | 37 | 31.5% | 1.26 | +10.44R | +0.19R | 9.01% | 5 |
| BASE | APTUSDT | 2023 | 98 | 74 | 17 | 57 | 23.0% | 0.83 | -10.36R | -0.14R | 16.50% | 10 |
| BASE | APTUSDT | 2024 | 82 | 65 | 16 | 49 | 24.6% | 0.91 | -4.71R | -0.07R | 14.62% | 11 |
| BASE | APTUSDT | 2025 | 96 | 72 | 15 | 57 | 20.8% | 0.74 | -15.60R | -0.22R | 18.18% | 13 |
| BASE | APTUSDT | 2026 | 95 | 66 | 16 | 50 | 24.2% | 0.89 | -6.05R | -0.09R | 19.55% | 10 |
| BASE | INJUSDT | 2023 | 75 | 49 | 12 | 37 | 24.5% | 0.91 | -3.48R | -0.07R | 15.95% | 9 |
| BASE | INJUSDT | 2024 | 106 | 83 | 18 | 65 | 21.7% | 0.79 | -14.51R | -0.17R | 22.48% | 14 |
| BASE | INJUSDT | 2025 | 94 | 66 | 21 | 45 | 31.8% | 1.32 | +15.15R | +0.23R | 6.42% | 5 |
| BASE | INJUSDT | 2026 | 90 | 74 | 15 | 59 | 20.3% | 0.72 | -17.73R | -0.24R | 20.85% | 16 |
| BASE | ARBUSDT | 2023 | 60 | 39 | 8 | 31 | 20.5% | 0.70 | -10.19R | -0.26R | 10.16% | 6 |
| BASE | ARBUSDT | 2024 | 77 | 54 | 13 | 41 | 24.1% | 0.88 | -5.16R | -0.10R | 12.90% | 12 |
| BASE | ARBUSDT | 2025 | 85 | 62 | 14 | 48 | 22.6% | 0.82 | -9.19R | -0.15R | 19.24% | 11 |
| BASE | ARBUSDT | 2026 | 84 | 60 | 9 | 51 | 15.0% | 0.49 | -27.55R | -0.46R | 26.81% | 17 |
| BASE | XRPUSDT | 2023 | 68 | 52 | 16 | 36 | 30.8% | 1.18 | +7.15R | +0.14R | 13.03% | 7 |
| BASE | XRPUSDT | 2024 | 90 | 41 | 14 | 27 | 34.1% | 1.38 | +11.24R | +0.27R | 11.53% | 9 |
| BASE | XRPUSDT | 2025 | 93 | 72 | 14 | 58 | 19.4% | 0.66 | -21.71R | -0.30R | 26.76% | 13 |
| BASE | XRPUSDT | 2026 | 84 | 58 | 16 | 42 | 27.6% | 1.00 | +0.18R | +0.00R | 11.23% | 7 |
| BASE | ADAUSDT | 2023 | 77 | 53 | 14 | 39 | 26.4% | 0.96 | -1.57R | -0.03R | 15.92% | 13 |
| BASE | ADAUSDT | 2024 | 80 | 43 | 12 | 31 | 27.9% | 1.07 | +2.48R | +0.06R | 11.49% | 8 |
| BASE | ADAUSDT | 2025 | 71 | 52 | 15 | 37 | 28.8% | 1.12 | +4.85R | +0.09R | 9.10% | 9 |
| BASE | ADAUSDT | 2026 | 54 | 40 | 11 | 29 | 27.5% | 1.05 | +1.65R | +0.04R | 8.79% | 8 |
| BASE | DOTUSDT | 2023 | 79 | 62 | 14 | 48 | 22.6% | 0.78 | -11.45R | -0.18R | 16.52% | 6 |
| BASE | DOTUSDT | 2024 | 89 | 60 | 19 | 41 | 31.7% | 1.27 | +12.12R | +0.20R | 10.52% | 8 |
| BASE | DOTUSDT | 2025 | 63 | 52 | 14 | 38 | 26.9% | 1.01 | +0.24R | +0.00R | 15.11% | 15 |
| BASE | DOTUSDT | 2026 | 86 | 59 | 15 | 44 | 25.4% | 0.95 | -2.19R | -0.04R | 12.47% | 12 |
| BASE | OPUSDT | 2023 | 92 | 64 | 18 | 46 | 28.1% | 1.09 | +4.51R | +0.07R | 17.64% | 12 |
| BASE | OPUSDT | 2024 | 87 | 65 | 17 | 48 | 26.2% | 1.00 | -0.12R | -0.00R | 14.94% | 9 |
| BASE | OPUSDT | 2025 | 86 | 65 | 16 | 49 | 24.6% | 0.92 | -4.33R | -0.07R | 14.54% | 9 |
| BASE | OPUSDT | 2026 | 72 | 53 | 12 | 41 | 22.6% | 0.82 | -8.02R | -0.15R | 22.65% | 12 |
| COMBO | LINKUSDT | 2023 | 13 | 11 (under 30: not reliable) | 4 | 7 | 36.4% | 1.59 | +4.41R | +0.40R | 3.53% | 3 |
| COMBO | LINKUSDT | 2024 | 18 | 16 (under 30: not reliable) | 4 | 12 | 25.0% | 0.92 | -0.98R | -0.06R | 6.65% | 5 |
| COMBO | LINKUSDT | 2025 | 18 | 15 (under 30: not reliable) | 6 | 9 | 40.0% | 1.85 | +8.18R | +0.55R | 3.08% | 3 |
| COMBO | LINKUSDT | 2026 | 10 | 9 (under 30: not reliable) | 3 | 6 | 33.3% | 1.37 | +2.38R | +0.26R | 4.32% | 4 |
| COMBO | NEARUSDT | 2023 | 10 | 8 (under 30: not reliable) | 3 | 5 | 37.5% | 1.59 | +3.28R | +0.41R | 3.21% | 3 |
| COMBO | NEARUSDT | 2024 | 13 | 12 (under 30: not reliable) | 2 | 10 | 16.7% | 0.57 | -4.51R | -0.38R | 7.29% | 6 |
| COMBO | NEARUSDT | 2025 | 10 | 10 (under 30: not reliable) | 4 | 6 | 40.0% | 1.85 | +5.43R | +0.54R | 3.13% | 3 |
| COMBO | NEARUSDT | 2026 | 15 | 11 (under 30: not reliable) | 4 | 7 | 36.4% | 1.64 | +4.65R | +0.42R | 5.14% | 5 |
| COMBO | PENGUUSDT | 2023 | 0 | 0 | 0 | 0 | n/a | n/a | +0.00R | n/a | 0.00% | 0 |
| COMBO | PENGUUSDT | 2024 | 0 | 0 | 0 | 0 | n/a | n/a | +0.00R | n/a | 0.00% | 0 |
| COMBO | PENGUUSDT | 2025 | 22 | 18 (under 30: not reliable) | 4 | 14 | 22.2% | 0.82 | -2.56R | -0.14R | 5.20% | 5 |
| COMBO | PENGUUSDT | 2026 | 10 | 8 (under 30: not reliable) | 4 | 4 | 50.0% | 2.86 | +7.74R | +0.97R | 2.08% | 2 |
| COMBO | ETHUSDT | 2023 | 14 | 11 (under 30: not reliable) | 3 | 8 | 27.3% | 0.92 | -0.78R | -0.07R | 6.50% | 5 |
| COMBO | ETHUSDT | 2024 | 19 | 14 (under 30: not reliable) | 5 | 9 | 35.7% | 1.49 | +4.88R | +0.35R | 4.28% | 4 |
| COMBO | ETHUSDT | 2025 | 15 | 10 (under 30: not reliable) | 4 | 6 | 40.0% | 1.78 | +5.21R | +0.52R | 3.27% | 3 |
| COMBO | ETHUSDT | 2026 | 10 | 7 (under 30: not reliable) | 3 | 4 | 42.9% | 1.98 | +4.37R | +0.62R | 3.35% | 3 |
| COMBO | SOLUSDT | 2023 | 8 | 6 (under 30: not reliable) | 2 | 4 | 33.3% | 1.43 | +1.77R | +0.29R | 2.10% | 2 |
| COMBO | SOLUSDT | 2024 | 21 | 17 (under 30: not reliable) | 4 | 13 | 23.5% | 0.86 | -1.95R | -0.11R | 7.45% | 7 |
| COMBO | SOLUSDT | 2025 | 21 | 19 (under 30: not reliable) | 4 | 15 | 21.1% | 0.71 | -4.89R | -0.26R | 6.03% | 5 |
| COMBO | SOLUSDT | 2026 | 14 | 9 (under 30: not reliable) | 4 | 5 | 44.4% | 2.14 | +6.32R | +0.70R | 2.32% | 2 |
| COMBO | AVAXUSDT | 2023 | 18 | 16 (under 30: not reliable) | 3 | 13 | 18.8% | 0.63 | -5.29R | -0.33R | 9.54% | 9 |
| COMBO | AVAXUSDT | 2024 | 17 | 14 (under 30: not reliable) | 5 | 9 | 35.7% | 1.54 | +5.19R | +0.37R | 6.29% | 6 |
| COMBO | AVAXUSDT | 2025 | 13 | 9 (under 30: not reliable) | 3 | 6 | 33.3% | 1.42 | +2.62R | +0.29R | 3.11% | 3 |
| COMBO | AVAXUSDT | 2026 | 11 | 8 (under 30: not reliable) | 2 | 6 | 25.0% | 0.94 | -0.40R | -0.05R | 2.15% | 2 |
| COMBO | DOGEUSDT | 2023 | 15 | 12 (under 30: not reliable) | 5 | 7 | 41.7% | 1.88 | +6.85R | +0.57R | 3.29% | 3 |
| COMBO | DOGEUSDT | 2024 | 12 | 11 (under 30: not reliable) | 3 | 8 | 27.3% | 1.05 | +0.45R | +0.04R | 6.19% | 6 |
| COMBO | DOGEUSDT | 2025 | 20 | 17 (under 30: not reliable) | 6 | 11 | 35.3% | 1.53 | +6.15R | +0.36R | 4.22% | 4 |
| COMBO | DOGEUSDT | 2026 | 13 | 9 (under 30: not reliable) | 1 | 8 | 11.1% | 0.34 | -5.94R | -0.66R | 5.86% | 5 |
| COMBO | SUIUSDT | 2023 | 6 | 6 (under 30: not reliable) | 0 | 6 | 0.0% | n/a | -6.51R | -1.08R | 6.34% | 6 |
| COMBO | SUIUSDT | 2024 | 20 | 16 (under 30: not reliable) | 4 | 12 | 25.0% | 0.95 | -0.65R | -0.04R | 4.61% | 4 |
| COMBO | SUIUSDT | 2025 | 22 | 20 (under 30: not reliable) | 2 | 18 | 10.0% | 0.31 | -13.19R | -0.66R | 15.05% | 15 |
| COMBO | SUIUSDT | 2026 | 20 | 12 (under 30: not reliable) | 2 | 10 | 16.7% | 0.56 | -4.61R | -0.38R | 5.19% | 5 |
| COMBO | APTUSDT | 2023 | 12 | 11 (under 30: not reliable) | 3 | 8 | 27.3% | 1.05 | +0.40R | +0.04R | 3.45% | 3 |
| COMBO | APTUSDT | 2024 | 16 | 14 (under 30: not reliable) | 6 | 8 | 42.9% | 2.08 | +9.27R | +0.66R | 3.07% | 3 |
| COMBO | APTUSDT | 2025 | 18 | 16 (under 30: not reliable) | 2 | 14 | 12.5% | 0.40 | -9.00R | -0.56R | 10.43% | 8 |
| COMBO | APTUSDT | 2026 | 18 | 16 (under 30: not reliable) | 3 | 13 | 18.8% | 0.63 | -5.24R | -0.33R | 8.71% | 8 |
| COMBO | INJUSDT | 2023 | 8 | 8 (under 30: not reliable) | 1 | 7 | 12.5% | 0.40 | -4.48R | -0.56R | 7.23% | 7 |
| COMBO | INJUSDT | 2024 | 19 | 18 (under 30: not reliable) | 2 | 16 | 11.1% | 0.36 | -10.71R | -0.60R | 10.31% | 8 |
| COMBO | INJUSDT | 2025 | 15 | 15 (under 30: not reliable) | 7 | 8 | 46.7% | 2.45 | +12.36R | +0.82R | 3.23% | 3 |
| COMBO | INJUSDT | 2026 | 19 | 18 (under 30: not reliable) | 3 | 15 | 16.7% | 0.56 | -6.94R | -0.39R | 9.60% | 6 |
| COMBO | ARBUSDT | 2023 | 9 | 8 (under 30: not reliable) | 2 | 6 | 25.0% | 0.87 | -0.88R | -0.11R | 3.11% | 3 |
| COMBO | ARBUSDT | 2024 | 11 | 7 (under 30: not reliable) | 1 | 6 | 14.3% | 0.47 | -3.31R | -0.47R | 4.19% | 4 |
| COMBO | ARBUSDT | 2025 | 12 | 10 (under 30: not reliable) | 4 | 6 | 40.0% | 1.88 | +5.56R | +0.56R | 3.37% | 3 |
| COMBO | ARBUSDT | 2026 | 13 | 12 (under 30: not reliable) | 2 | 10 | 16.7% | 0.56 | -4.70R | -0.39R | 6.47% | 5 |
| COMBO | XRPUSDT | 2023 | 13 | 10 (under 30: not reliable) | 5 | 5 | 50.0% | 2.63 | +9.19R | +0.92R | 2.24% | 2 |
| COMBO | XRPUSDT | 2024 | 14 | 9 (under 30: not reliable) | 4 | 5 | 44.4% | 2.04 | +5.99R | +0.67R | 3.47% | 3 |
| COMBO | XRPUSDT | 2025 | 19 | 15 (under 30: not reliable) | 5 | 10 | 33.3% | 1.39 | +4.13R | +0.28R | 4.15% | 4 |
| COMBO | XRPUSDT | 2026 | 18 | 14 (under 30: not reliable) | 4 | 10 | 28.6% | 1.02 | +0.20R | +0.01R | 3.69% | 3 |
| COMBO | ADAUSDT | 2023 | 15 | 10 (under 30: not reliable) | 1 | 9 | 10.0% | 0.30 | -6.96R | -0.70R | 9.50% | 9 |
| COMBO | ADAUSDT | 2024 | 13 | 12 (under 30: not reliable) | 4 | 8 | 33.3% | 1.39 | +3.32R | +0.28R | 3.37% | 3 |
| COMBO | ADAUSDT | 2025 | 11 | 10 (under 30: not reliable) | 2 | 8 | 20.0% | 0.70 | -2.52R | -0.25R | 7.23% | 7 |
| COMBO | ADAUSDT | 2026 | 13 | 11 (under 30: not reliable) | 5 | 6 | 45.5% | 2.30 | +8.42R | +0.77R | 3.17% | 3 |
| COMBO | DOTUSDT | 2023 | 15 | 11 (under 30: not reliable) | 3 | 8 | 27.3% | 1.05 | +0.45R | +0.04R | 6.26% | 6 |
| COMBO | DOTUSDT | 2024 | 22 | 15 (under 30: not reliable) | 8 | 7 | 53.3% | 3.20 | +16.31R | +1.09R | 3.12% | 3 |
| COMBO | DOTUSDT | 2025 | 13 | 11 (under 30: not reliable) | 4 | 7 | 36.4% | 1.60 | +4.47R | +0.41R | 4.16% | 4 |
| COMBO | DOTUSDT | 2026 | 11 | 9 (under 30: not reliable) | 3 | 6 | 33.3% | 1.40 | +2.51R | +0.28R | 3.12% | 3 |
| COMBO | OPUSDT | 2023 | 25 | 19 (under 30: not reliable) | 7 | 12 | 36.8% | 1.63 | +7.99R | +0.42R | 7.13% | 7 |
| COMBO | OPUSDT | 2024 | 11 | 9 (under 30: not reliable) | 2 | 7 | 22.2% | 0.83 | -1.23R | -0.14R | 3.03% | 3 |
| COMBO | OPUSDT | 2025 | 15 | 12 (under 30: not reliable) | 2 | 10 | 16.7% | 0.55 | -4.96R | -0.41R | 7.75% | 7 |
| COMBO | OPUSDT | 2026 | 12 | 12 (under 30: not reliable) | 1 | 11 | 8.3% | 0.26 | -8.60R | -0.72R | 9.10% | 9 |

Every version per pair and year (all 9 versions) is in plan71-summary.csv. Rows with fewer than 30 trades are marked not reliable, as in your Plan-66 rule.

## 8. Costs in the base (all pairs, January 2023 to now)

| Trades | R before costs | Fees and slippage | Funding | Net R |
|---|---|---|---|---|
| 3347 | +92.75R | -214.31R | -2.51R | -124.07R |

## 9. Against Plan-70 (NEARUSDT + LINKUSDT only)

| | Signals | Trades | TP | SL | Win rate | Profit factor | Net R | R per trade | Max drawdown | Longest losing streak |
|---|---|---|---|---|---|---|---|---|---|---|
| Base here: fills only beyond the level, funding included | 638 | 458 | 138 | 320 | 30.1% | 1.20 | +68.16R | +0.15R | 26.64% | 21 |

Plan-70 reported 638 signals, 461 trades, 141 TP / 320 SL, profit factor 1.23, +77.26R for these two pairs with fills on a touch and no funding. The signals are the same 638; the difference (-9.10R) is the stricter fill rule and funding (-0.23R of it is funding).

## 10. Base by time of the signal (information only, all years)

| CISD candle closes (UTC) | Signals | Trades | TP | SL | Win rate | Profit factor | Net R | R per trade | Max drawdown | Longest losing streak |
|---|---|---|---|---|---|---|---|---|---|---|
| 07:00-12:00 | 1662 | 1220 | 303 | 917 | 24.8% | 0.90 | -100.83R | -0.08R | 74.23% | 17 |
| 12:00-16:00 | 1765 | 1269 | 322 | 947 | 25.4% | 0.94 | -58.58R | -0.05R | 80.02% | 35 |
| 16:00-20:00 | 1253 | 801 | 222 | 579 | 27.7% | 1.07 | +44.24R | +0.06R | 46.72% | 20 |

## 11. Rules used and every point your plan leaves open (most conservative reading, fixed before any result was seen)

- Pairs: the 16 pairs written in Plan-67 (that list exists, so the spare list in this plan was not used). AISHBUSDT is not listed on Binance futures: DATA NOT AVAILABLE.
- Data: NEAR and LINK candles are the saved Plan-70 files. The other pairs were not on disk and were downloaded from the same public Binance source up to the same last candle.
- Filter 1, 4H swing trend: swings of 2 candles each side, known when the 2nd candle after them closes. Up = the last two swing highs AND the last two swing lows are both higher; down = both lower; anything else = no trend, no trade. BUY only in an up trend, SELL only in a down trend. Only 4H candles closed by the signal time are used.
- Filter 2, first tap: a tap is one unbroken run of 15M candles touching the order block. The signal passes only if the sweep candle belongs to the first such run since the block became known (price has not touched the block, left it and come back).
- Filter 3, FVG: a 3-candle gap inside the CISD move (after the delivery leg, up to the CISD candle). When the gap's third candle is the candle after the CISD candle, the order becomes active only at that close; if price trades through the entry before then, the order is cancelled (no look-ahead).
- Filter 4, SL distance: distance from entry to stop divided by the 15M ATR(14) at the CISD candle must be 0.5 to 3. For the 5M entry it is checked at the real entry price.
- Filter 5, sessions: London 08:00-17:00 London time and New York 08:00-17:00 New York time, with daylight saving, on top of the base 07:00-20:00 UTC. Both the signal and the fill must be inside. The base window is already almost the same hours, so this filter removes very little; section 10 shows the hours separately.
- Entry 2, 50% of origin zone: limit at the middle of the origin zone; same stop, target 3R from that entry. If the CISD candle already closed past the middle, the body end of the zone is used, as the base does, so the order is never at market.
- Entry 3, 5M CISD inside the zone: after the 15M signal, a run of 5M candles towards the zone must trade beyond its near edge, then a strong (60% body) 5M candle must be the first close back beyond the open of that run's first candle. Entry at market at that close: taker fee 0.05% + 0.02% slippage on entry. Same stop, target 3R from the real entry. Same cancels as the base (20 x 15M candles, the base target reached first, sweep extreme broken, 15M close beyond the far side).
- Fills: entry and target fill only when a 1m candle trades beyond the level. The stop triggers on a touch. Stop and target in the same minute = stop; no target in the entry minute. Candles are 1m, so "one candle" is one minute.
- Costs: maker 0.02% on limit entries and targets, taker 0.05% + 0.02% slippage on stops (and on the 5M market entry). Funding: every Binance funding payment while the position is open, at the real rate, on the price at that minute; a long pays a positive rate, a short receives it.
- One order or open trade per pair inside each version; trades carry across months and years. Each month is detected with exactly 30 earlier days loaded, as in Plan-70. Prices are rounded to today's exchange price step.
- The chosen combination applies the chosen filters together. It was not re-tuned: no second choice was made after seeing 2025 to now.

## 12. Checks

Every order of every version was recalculated by a separate program straight from the 1m candles and the funding file (fill, cancel, exit, fees, funding, net R); for the 5M entry it re-checks everything from the entry onward. The filters and the 5M entry are covered by unit tests on hand-made candles. Signal detection is the Plan-69 / Plan-70 code and was not re-derived by a second program.

Files: plan71-summary.csv (every version x pair x year), plan71-trades.csv (every signal of every version with its result), plan71-base-signals.csv (base signals with each filter's yes / no).
