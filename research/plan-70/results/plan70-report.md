# Plan-70 — CISD Strategy, 15M entry ONLY inside 4H order blocks: backtest January 2023 to now, NEARUSDT and LINKUSDT, compared with the previous version

Data: Binance USDT-M futures public klines (fapi.binance.com; complete 1m months from data.binance.vision); 15m and 4h candles, 1m candles for entries and exits, 1 January 2023 00:00 to 2026-12-21 07:45 UTC, no missing candle. Each month was detected with exactly 30 earlier days loaded. Backtest only: nothing was traded or sent, and no result is invented.

New version = the changed PDF: a signal exists only when the 15M sweep candle trades inside or into a valid 4H order block (bullish block for BUY, bearish for SELL). Previous version = the Plan-69 rules (a 4H FVG, order block or swing level tapped within 32 candles), re-run here on the same candles and the same period. Everything else is identical in both.

A signal = a CISD candle that passed entry rules 1 to 3 inside 07:00-20:00 UTC: the moment a limit order would be placed. A trade = a signal whose limit order was filled. Win rate, profit factor, expectancy and drawdown are after costs; drawdown is at 1% risk per trade.

## 1. Total (new version)

| | Signals | Trades | TP hit | SL hit | Open | Win rate | Profit factor | Expectancy | Total R before costs | Total R after costs | Max drawdown | Average R:R |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **Both pairs, January 2023 to now** | 638 | 461 | 141 | 320 | 0 | 30.6% | 1.23 | +0.17R | +103.00R | +77.26R | 23.16% | 1:2.78 |
| LONG (BUY) | 313 | 228 | 68 | 160 | 0 | 29.8% | 1.18 | +0.14R | +44.00R | +31.02R | 18.35% | 1:2.78 |
| SHORT (SELL) | 325 | 233 | 73 | 160 | 0 | 31.3% | 1.27 | +0.20R | +59.00R | +46.23R | 14.28% | 1:2.78 |

Of the 638 signals: 461 became trades, 67 orders were never filled, 110 were skipped because the pair already had an order or an open trade. An account risking 1% per trade would have ended at 199.99% of its start (previous version: 118.31%). Planned R:R is 1:3; "Average R:R" is the average win divided by the average loss after costs.

## 2. Comparison with the previous version

| Period | Version | Signals | Trades | TP hit | SL hit | Open | Win rate | Profit factor | Expectancy | Total R before costs | Total R after costs | Max drawdown | Average R:R |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **January 2023 to now** | New | 638 | 461 | 141 | 320 | 0 | 30.6% | 1.23 | +0.17R | +103.00R | +77.26R | 23.16% | 1:2.78 |
| **January 2023 to now** | Previous | 1692 | 952 | 259 | 693 | 0 | 27.2% | 1.04 | +0.03R | +84.00R | +31.99R | 35.93% | 1:2.79 |
| LONG (BUY) | New | 313 | 228 | 68 | 160 | 0 | 29.8% | 1.18 | +0.14R | +44.00R | +31.02R | 18.35% | 1:2.78 |
| LONG (BUY) | Previous | 915 | 529 | 131 | 398 | 0 | 24.8% | 0.92 | -0.06R | -5.00R | -32.92R | 40.59% | 1:2.80 |
| SHORT (SELL) | New | 325 | 233 | 73 | 160 | 0 | 31.3% | 1.27 | +0.20R | +59.00R | +46.23R | 14.28% | 1:2.78 |
| SHORT (SELL) | Previous | 777 | 423 | 128 | 295 | 0 | 30.3% | 1.21 | +0.15R | +89.00R | +64.91R | 17.19% | 1:2.78 |
| NEARUSDT | New | 288 | 205 | 58 | 147 | 0 | 28.3% | 1.11 | +0.08R | +27.00R | +17.42R | 18.86% | 1:2.82 |
| NEARUSDT | Previous | 751 | 413 | 110 | 303 | 0 | 26.6% | 1.03 | +0.02R | +27.00R | +9.93R | 27.77% | 1:2.84 |
| LINKUSDT | New | 350 | 256 | 83 | 173 | 0 | 32.4% | 1.32 | +0.23R | +76.00R | +59.83R | 14.54% | 1:2.75 |
| LINKUSDT | Previous | 941 | 539 | 149 | 390 | 0 | 27.6% | 1.05 | +0.04R | +57.00R | +22.06R | 23.36% | 1:2.75 |
| 2023 | New | 143 | 101 | 31 | 70 | 0 | 30.7% | 1.23 | +0.17R | +23.00R | +16.99R | 22.25% | 1:2.77 |
| 2023 | Previous | 392 | 210 | 58 | 152 | 0 | 27.6% | 1.06 | +0.04R | +22.00R | +9.05R | 17.87% | 1:2.77 |
| 2024 | New | 195 | 142 | 39 | 103 | 0 | 27.5% | 1.07 | +0.05R | +14.00R | +7.31R | 23.16% | 1:2.82 |
| 2024 | Previous | 502 | 299 | 83 | 216 | 0 | 27.8% | 1.08 | +0.06R | +33.00R | +18.83R | 35.93% | 1:2.82 |
| 2025 | New | 157 | 104 | 35 | 69 | 0 | 33.7% | 1.41 | +0.29R | +36.00R | +30.42R | 11.53% | 1:2.79 |
| 2025 | Previous | 425 | 216 | 57 | 159 | 0 | 26.4% | 1.01 | +0.01R | +12.00R | +1.73R | 19.76% | 1:2.82 |
| 2026 | New | 143 | 114 | 36 | 78 | 0 | 31.6% | 1.27 | +0.20R | +30.00R | +22.53R | 13.34% | 1:2.75 |
| 2026 | Previous | 373 | 227 | 61 | 166 | 0 | 26.9% | 1.01 | +0.01R | +17.00R | +2.38R | 17.98% | 1:2.76 |
| June + July + November 2026 (the Plan-69 months) | New | 46 | 36 | 14 | 22 | 0 | 38.9% | 1.77 | +0.50R | +20.00R | +18.01R | 6.12% | 1:2.78 |
| June + July + November 2026 (the Plan-69 months) | Previous | 86 | 50 | 16 | 34 | 0 | 32.0% | 1.31 | +0.22R | +14.00R | +11.17R | 5.19% | 1:2.78 |

The previous version's June / July / November 2026 row is the Plan-69 result recomputed here (Plan-69 reported 86 signals, 51 trades, 17 TP, 34 SL, +14.14R after costs). The signals are the same 86. One trade differs: the NEAR SELL of 8 November 2026 12:45, a TP in Plan-69, is skipped here because a NEAR trade opened on 29 October was still open until 8 November 16:52; Plan-69 started every month with no open trade.

What the new rule changed, signal by signal:

| Group | Result taken from | Signals | Trades | TP hit | SL hit | Open | Win rate | Profit factor | Expectancy | Total R before costs | Total R after costs | Max drawdown | Average R:R |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Previous-version signals the new rule keeps | previous run | 533 | 282 | 90 | 192 | 0 | 31.9% | 1.30 | +0.22R | +78.00R | +61.79R | 18.84% | 1:2.77 |
| Previous-version signals the new rule removes | previous run | 1159 | 670 | 169 | 501 | 0 | 25.2% | 0.94 | -0.04R | +6.00R | -29.80R | 38.35% | 1:2.80 |
| Signals only the new rule gives | new run | 105 | 72 | 17 | 55 | 0 | 23.6% | 0.86 | -0.12R | -4.00R | -8.56R | 21.30% | 1:2.77 |

"Signals only the new rule gives": the sweep candle was in a 4H order block, but the previous version saw no 4H zone tap in the 32 candles before the CISD candle (the previous version asked for a strong breaking candle and only the latest 4H swing for its order blocks, and looked at the last 32 candles instead of the sweep candle).

## 3. By pair (new version)

| Pair | Signals | Trades | TP hit | SL hit | Open | Win rate | Profit factor | Expectancy | Total R before costs | Total R after costs | Max drawdown | Average R:R |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| NEARUSDT | 288 | 205 | 58 | 147 | 0 | 28.3% | 1.11 | +0.08R | +27.00R | +17.42R | 18.86% | 1:2.82 |
| LINKUSDT | 350 | 256 | 83 | 173 | 0 | 32.4% | 1.32 | +0.23R | +76.00R | +59.83R | 14.54% | 1:2.75 |

## 4. By year (new version)

| Year | Signals | Trades | TP hit | SL hit | Open | Win rate | Profit factor | Expectancy | Total R before costs | Total R after costs | Max drawdown | Average R:R |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 2023 | 143 | 101 | 31 | 70 | 0 | 30.7% | 1.23 | +0.17R | +23.00R | +16.99R | 22.25% | 1:2.77 |
| 2024 | 195 | 142 | 39 | 103 | 0 | 27.5% | 1.07 | +0.05R | +14.00R | +7.31R | 23.16% | 1:2.82 |
| 2025 | 157 | 104 | 35 | 69 | 0 | 33.7% | 1.41 | +0.29R | +36.00R | +30.42R | 11.53% | 1:2.79 |
| 2026 | 143 | 114 | 36 | 78 | 0 | 31.6% | 1.27 | +0.20R | +30.00R | +22.53R | 13.34% | 1:2.75 |

## 5. By month (new version)

| Month | Signals | Trades | TP hit | SL hit | Open | Win rate | Profit factor | Expectancy | Total R before costs | Total R after costs | Max drawdown | Average R:R |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 2023-01 | 10 | 9 | 4 | 5 | 0 | 44.4% | 2.23 | +0.73R | +7.00R | +6.57R | 4.14% | 1:2.78 |
| 2023-02 | 16 | 9 | 5 | 4 | 0 | 55.6% | 3.57 | +1.19R | +11.00R | +10.73R | 2.09% | 1:2.86 |
| 2023-03 | 8 | 6 | 2 | 4 | 0 | 33.3% | 1.42 | +0.29R | +2.00R | +1.77R | 2.09% | 1:2.84 |
| 2023-04 | 6 | 6 | 0 | 6 | 0 | 0.0% | n/a | -1.04R | -6.00R | -6.26R | 6.10% | n/a |
| 2023-05 | 11 | 7 | 1 | 6 | 0 | 14.3% | 0.46 | -0.49R | -3.00R | -3.42R | 4.12% | 1:2.78 |
| 2023-06 | 9 | 7 | 3 | 4 | 0 | 42.9% | 2.06 | +0.66R | +5.00R | +4.61R | 2.09% | 1:2.75 |
| 2023-07 | 13 | 7 | 2 | 5 | 0 | 28.6% | 1.13 | +0.10R | +1.00R | +0.67R | 4.18% | 1:2.82 |
| 2023-08 | 14 | 10 | 3 | 7 | 0 | 30.0% | 1.10 | +0.08R | +2.00R | +0.78R | 4.61% | 1:2.56 |
| 2023-09 | 14 | 11 | 0 | 11 | 0 | 0.0% | n/a | -1.10R | -11.00R | -12.08R | 11.44% | n/a |
| 2023-10 | 12 | 10 | 2 | 8 | 0 | 20.0% | 0.68 | -0.28R | -2.00R | -2.83R | 7.49% | 1:2.71 |
| 2023-11 | 16 | 8 | 4 | 4 | 0 | 50.0% | 2.88 | +0.97R | +8.00R | +7.79R | 1.06% | 1:2.88 |
| 2023-12 | 14 | 11 | 5 | 6 | 0 | 45.5% | 2.40 | +0.79R | +9.00R | +8.68R | 3.08% | 1:2.88 |
| 2024-01 | 21 | 18 | 4 | 14 | 0 | 22.2% | 0.81 | -0.15R | -2.00R | -2.73R | 9.85% | 1:2.85 |
| 2024-02 | 20 | 13 | 6 | 7 | 0 | 46.2% | 2.48 | +0.82R | +11.00R | +10.65R | 3.03% | 1:2.89 |
| 2024-03 | 14 | 8 | 1 | 7 | 0 | 12.5% | 0.41 | -0.54R | -4.00R | -4.28R | 7.04% | 1:2.87 |
| 2024-04 | 21 | 16 | 2 | 14 | 0 | 12.5% | 0.41 | -0.55R | -8.00R | -8.73R | 10.23% | 1:2.85 |
| 2024-05 | 20 | 11 | 1 | 10 | 0 | 9.1% | 0.27 | -0.71R | -7.00R | -7.82R | 10.26% | 1:2.74 |
| 2024-06 | 8 | 4 | 1 | 3 | 0 | 25.0% | 0.96 | -0.03R | +0.00R | -0.13R | 2.06% | 1:2.87 |
| 2024-07 | 13 | 11 | 5 | 6 | 0 | 45.5% | 2.30 | +0.77R | +9.00R | +8.42R | 3.24% | 1:2.76 |
| 2024-08 | 18 | 13 | 2 | 11 | 0 | 15.4% | 0.51 | -0.44R | -5.00R | -5.66R | 8.37% | 1:2.82 |
| 2024-09 | 14 | 12 | 4 | 8 | 0 | 33.3% | 1.39 | +0.28R | +4.00R | +3.30R | 4.18% | 1:2.77 |
| 2024-10 | 11 | 10 | 3 | 7 | 0 | 30.0% | 1.17 | +0.13R | +2.00R | +1.26R | 5.23% | 1:2.72 |
| 2024-11 | 17 | 15 | 7 | 8 | 0 | 46.7% | 2.48 | +0.83R | +13.00R | +12.47R | 6.23% | 1:2.83 |
| 2024-12 | 18 | 11 | 3 | 8 | 0 | 27.3% | 1.07 | +0.05R | +1.00R | +0.56R | 4.07% | 1:2.85 |
| 2025-01 | 11 | 6 | 1 | 5 | 0 | 16.7% | 0.57 | -0.38R | -2.00R | -2.28R | 5.16% | 1:2.84 |
| 2025-02 | 8 | 4 | 2 | 2 | 0 | 50.0% | 2.73 | +0.95R | +4.00R | +3.78R | 2.18% | 1:2.73 |
| 2025-03 | 11 | 10 | 2 | 8 | 0 | 20.0% | 0.69 | -0.26R | -2.00R | -2.62R | 5.54% | 1:2.78 |
| 2025-04 | 22 | 14 | 5 | 9 | 0 | 35.7% | 1.55 | +0.38R | +6.00R | +5.31R | 9.20% | 1:2.79 |
| 2025-05 | 7 | 7 | 1 | 6 | 0 | 14.3% | 0.47 | -0.49R | -3.00R | -3.41R | 6.23% | 1:2.80 |
| 2025-06 | 14 | 12 | 3 | 9 | 0 | 25.0% | 0.90 | -0.08R | +0.00R | -0.98R | 5.66% | 1:2.70 |
| 2025-07 | 9 | 5 | 4 | 1 | 0 | 80.0% | 10.90 | +2.16R | +11.00R | +10.78R | 1.09% | 1:2.72 |
| 2025-08 | 10 | 8 | 1 | 7 | 0 | 12.5% | 0.40 | -0.55R | -4.00R | -4.41R | 4.39% | 1:2.82 |
| 2025-09 | 16 | 7 | 2 | 5 | 0 | 28.6% | 1.10 | +0.07R | +1.00R | +0.52R | 3.20% | 1:2.74 |
| 2025-10 | 16 | 10 | 5 | 5 | 0 | 50.0% | 2.87 | +0.97R | +10.00R | +9.67R | 3.05% | 1:2.87 |
| 2025-11 | 17 | 12 | 6 | 6 | 0 | 50.0% | 2.83 | +0.96R | +12.00R | +11.56R | 5.16% | 1:2.83 |
| 2025-12 | 16 | 9 | 3 | 6 | 0 | 33.3% | 1.39 | +0.28R | +3.00R | +2.50R | 2.15% | 1:2.78 |
| 2026-01 | 12 | 11 | 1 | 10 | 0 | 9.1% | 0.27 | -0.73R | -7.00R | -8.04R | 7.82% | 1:2.68 |
| 2026-02 | 5 | 4 | 2 | 2 | 0 | 50.0% | 2.85 | +0.96R | +4.00R | +3.84R | 1.04% | 1:2.85 |
| 2026-03 | 16 | 16 | 2 | 14 | 0 | 12.5% | 0.39 | -0.58R | -8.00R | -9.22R | 9.28% | 1:2.74 |
| 2026-04 | 14 | 13 | 5 | 8 | 0 | 38.5% | 1.61 | +0.43R | +7.00R | +5.58R | 3.44% | 1:2.57 |
| 2026-05 | 8 | 7 | 2 | 5 | 0 | 28.6% | 1.11 | +0.08R | +1.00R | +0.58R | 5.19% | 1:2.77 |
| 2026-06 | 16 | 11 | 3 | 8 | 0 | 27.3% | 1.06 | +0.05R | +1.00R | +0.53R | 6.12% | 1:2.84 |
| 2026-07 | 14 | 14 | 6 | 8 | 0 | 42.9% | 2.01 | +0.63R | +10.00R | +8.88R | 5.47% | 1:2.68 |
| 2026-08 | 13 | 9 | 3 | 6 | 0 | 33.3% | 1.35 | +0.26R | +3.00R | +2.31R | 4.22% | 1:2.71 |
| 2026-09 | 9 | 6 | 1 | 5 | 0 | 16.7% | 0.58 | -0.36R | -2.00R | -2.16R | 5.05% | 1:2.90 |
| 2026-10 | 12 | 7 | 4 | 3 | 0 | 57.1% | 3.80 | +1.25R | +9.00R | +8.76R | 2.05% | 1:2.85 |
| 2026-11 | 16 | 11 | 5 | 6 | 0 | 45.5% | 2.37 | +0.78R | +9.00R | +8.60R | 3.12% | 1:2.85 |
| 2026-12 | 8 | 5 | 2 | 3 | 0 | 40.0% | 1.92 | +0.57R | +3.00R | +2.86R | 2.06% | 1:2.88 |

Months with a positive result after costs: 30 of 48; negative: 18; no closed trade: 0. A trade is counted in the month of its signal.

## 6. By pair and month (new version)

| Pair | Month | Signals | Trades | TP hit | SL hit | Open | Win rate | Profit factor | Expectancy | Total R before costs | Total R after costs | Max drawdown | Average R:R |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| NEARUSDT | 2023-01 | 4 | 3 | 1 | 2 | 0 | 33.3% | 1.38 | +0.27R | +1.00R | +0.82R | 1.15% | 1:2.76 |
| NEARUSDT | 2023-02 | 6 | 4 | 3 | 1 | 0 | 75.0% | 8.51 | +1.97R | +8.00R | +7.88R | 1.05% | 1:2.84 |
| NEARUSDT | 2023-03 | 6 | 4 | 1 | 3 | 0 | 25.0% | 0.95 | -0.04R | +0.00R | -0.15R | 2.07% | 1:2.86 |
| NEARUSDT | 2023-04 | 4 | 4 | 0 | 4 | 0 | 0.0% | n/a | -1.04R | -4.00R | -4.15R | 4.09% | n/a |
| NEARUSDT | 2023-05 | 9 | 5 | 0 | 5 | 0 | 0.0% | n/a | -1.07R | -5.00R | -5.35R | 5.24% | n/a |
| NEARUSDT | 2023-06 | 5 | 3 | 2 | 1 | 0 | 66.7% | 5.17 | +1.60R | +5.00R | +4.80R | 1.15% | 1:2.58 |
| NEARUSDT | 2023-07 | 7 | 7 | 2 | 5 | 0 | 28.6% | 1.13 | +0.10R | +1.00R | +0.67R | 4.18% | 1:2.82 |
| NEARUSDT | 2023-08 | 3 | 3 | 1 | 2 | 0 | 33.3% | 1.31 | +0.23R | +1.00R | +0.70R | 1.20% | 1:2.62 |
| NEARUSDT | 2023-09 | 5 | 4 | 0 | 4 | 0 | 0.0% | n/a | -1.12R | -4.00R | -4.46R | 4.39% | n/a |
| NEARUSDT | 2023-10 | 5 | 4 | 1 | 3 | 0 | 25.0% | 0.89 | -0.09R | -0.00R | -0.36R | 3.31% | 1:2.68 |
| NEARUSDT | 2023-11 | 1 | 1 | 0 | 1 | 0 | 0.0% | n/a | -1.06R | -1.00R | -1.06R | 1.06% | n/a |
| NEARUSDT | 2023-12 | 4 | 2 | 1 | 1 | 0 | 50.0% | 2.93 | +0.99R | +2.00R | +1.97R | 1.02% | 1:2.93 |
| NEARUSDT | 2024-01 | 11 | 9 | 2 | 7 | 0 | 22.2% | 0.82 | -0.14R | -1.00R | -1.27R | 7.02% | 1:2.89 |
| NEARUSDT | 2024-02 | 14 | 9 | 4 | 5 | 0 | 44.4% | 2.31 | +0.75R | +7.00R | +6.77R | 2.09% | 1:2.89 |
| NEARUSDT | 2024-03 | 8 | 5 | 0 | 5 | 0 | 0.0% | n/a | -1.03R | -5.00R | -5.17R | 5.07% | n/a |
| NEARUSDT | 2024-04 | 11 | 8 | 2 | 6 | 0 | 25.0% | 0.95 | -0.04R | +0.00R | -0.30R | 4.15% | 1:2.86 |
| NEARUSDT | 2024-05 | 6 | 3 | 0 | 3 | 0 | 0.0% | n/a | -1.05R | -3.00R | -3.14R | 3.11% | n/a |
| NEARUSDT | 2024-06 | 6 | 2 | 0 | 2 | 0 | 0.0% | n/a | -1.02R | -2.00R | -2.03R | 2.02% | n/a |
| NEARUSDT | 2024-07 | 6 | 5 | 1 | 4 | 0 | 20.0% | 0.71 | -0.24R | -1.00R | -1.21R | 4.13% | 1:2.85 |
| NEARUSDT | 2024-08 | 6 | 4 | 0 | 4 | 0 | 0.0% | n/a | -1.04R | -4.00R | -4.16R | 4.09% | n/a |
| NEARUSDT | 2024-09 | 6 | 6 | 2 | 4 | 0 | 33.3% | 1.41 | +0.29R | +2.00R | +1.72R | 2.08% | 1:2.81 |
| NEARUSDT | 2024-10 | 4 | 3 | 1 | 2 | 0 | 33.3% | 1.36 | +0.26R | +1.00R | +0.79R | 1.12% | 1:2.72 |
| NEARUSDT | 2024-11 | 9 | 7 | 4 | 3 | 0 | 57.1% | 3.89 | +1.27R | +9.00R | +8.87R | 2.03% | 1:2.92 |
| NEARUSDT | 2024-12 | 9 | 4 | 1 | 3 | 0 | 25.0% | 0.95 | -0.04R | +0.00R | -0.16R | 2.03% | 1:2.85 |
| NEARUSDT | 2025-01 | 6 | 3 | 1 | 2 | 0 | 33.3% | 1.41 | +0.29R | +1.00R | +0.87R | 2.11% | 1:2.82 |
| NEARUSDT | 2025-02 | 2 | 2 | 1 | 1 | 0 | 50.0% | 2.74 | +0.95R | +2.00R | +1.89R | 1.09% | 1:2.74 |
| NEARUSDT | 2025-03 | 2 | 2 | 0 | 2 | 0 | 0.0% | n/a | -1.06R | -2.00R | -2.11R | 2.10% | n/a |
| NEARUSDT | 2025-04 | 8 | 6 | 2 | 4 | 0 | 33.3% | 1.42 | +0.29R | +2.00R | +1.76R | 4.15% | 1:2.83 |
| NEARUSDT | 2025-05 | 5 | 5 | 1 | 4 | 0 | 20.0% | 0.72 | -0.24R | -1.00R | -1.19R | 4.11% | 1:2.86 |
| NEARUSDT | 2025-06 | 6 | 5 | 1 | 4 | 0 | 20.0% | 0.67 | -0.28R | -1.00R | -1.42R | 3.21% | 1:2.70 |
| NEARUSDT | 2025-07 | 6 | 3 | 3 | 0 | 0 | 100.0% | n/a | +2.97R | +9.00R | +8.90R | 0.00% | n/a |
| NEARUSDT | 2025-08 | 3 | 3 | 0 | 3 | 0 | 0.0% | n/a | -1.07R | -3.00R | -3.21R | 3.18% | n/a |
| NEARUSDT | 2025-09 | 5 | 3 | 0 | 3 | 0 | 0.0% | n/a | -1.07R | -3.00R | -3.21R | 3.17% | n/a |
| NEARUSDT | 2025-10 | 6 | 4 | 2 | 2 | 0 | 50.0% | 2.88 | +0.97R | +4.00R | +3.88R | 2.05% | 1:2.88 |
| NEARUSDT | 2025-11 | 6 | 4 | 2 | 2 | 0 | 50.0% | 2.83 | +0.96R | +4.00R | +3.85R | 1.06% | 1:2.83 |
| NEARUSDT | 2025-12 | 3 | 3 | 2 | 1 | 0 | 66.7% | 5.42 | +1.62R | +5.00R | +4.85R | 1.10% | 1:2.71 |
| NEARUSDT | 2026-01 | 5 | 5 | 1 | 4 | 0 | 20.0% | 0.69 | -0.27R | -1.00R | -1.33R | 2.16% | 1:2.75 |
| NEARUSDT | 2026-02 | 1 | 0 | 0 | 0 | 0 | n/a | n/a | n/a | +0.00R | +0.00R | 0.00% | n/a |
| NEARUSDT | 2026-03 | 7 | 7 | 1 | 6 | 0 | 14.3% | 0.47 | -0.48R | -3.00R | -3.36R | 5.12% | 1:2.82 |
| NEARUSDT | 2026-04 | 4 | 4 | 2 | 2 | 0 | 50.0% | 2.64 | +0.92R | +4.00R | +3.68R | 2.23% | 1:2.64 |
| NEARUSDT | 2026-05 | 5 | 4 | 1 | 3 | 0 | 25.0% | 0.95 | -0.04R | +0.00R | -0.17R | 3.10% | 1:2.84 |
| NEARUSDT | 2026-06 | 9 | 6 | 1 | 5 | 0 | 16.7% | 0.58 | -0.36R | -2.00R | -2.17R | 5.05% | 1:2.90 |
| NEARUSDT | 2026-07 | 5 | 5 | 2 | 3 | 0 | 40.0% | 1.87 | +0.55R | +3.00R | +2.74R | 3.12% | 1:2.80 |
| NEARUSDT | 2026-08 | 6 | 3 | 0 | 3 | 0 | 0.0% | n/a | -1.10R | -3.00R | -3.30R | 3.26% | n/a |
| NEARUSDT | 2026-09 | 7 | 5 | 1 | 4 | 0 | 20.0% | 0.72 | -0.23R | -1.00R | -1.14R | 4.07% | 1:2.89 |
| NEARUSDT | 2026-10 | 9 | 5 | 2 | 3 | 0 | 40.0% | 1.91 | +0.57R | +3.00R | +2.85R | 3.10% | 1:2.87 |
| NEARUSDT | 2026-11 | 10 | 5 | 1 | 4 | 0 | 20.0% | 0.72 | -0.23R | -1.00R | -1.17R | 2.09% | 1:2.88 |
| NEARUSDT | 2026-12 | 7 | 4 | 2 | 2 | 0 | 50.0% | 2.89 | +0.97R | +4.00R | +3.90R | 2.06% | 1:2.89 |
| LINKUSDT | 2023-01 | 6 | 6 | 3 | 3 | 0 | 50.0% | 2.80 | +0.96R | +6.00R | +5.74R | 3.16% | 1:2.80 |
| LINKUSDT | 2023-02 | 10 | 5 | 2 | 3 | 0 | 40.0% | 1.91 | +0.57R | +3.00R | +2.85R | 2.06% | 1:2.87 |
| LINKUSDT | 2023-03 | 2 | 2 | 1 | 1 | 0 | 50.0% | 2.78 | +0.96R | +2.00R | +1.92R | 1.07% | 1:2.78 |
| LINKUSDT | 2023-04 | 2 | 2 | 0 | 2 | 0 | 0.0% | n/a | -1.05R | -2.00R | -2.11R | 2.10% | n/a |
| LINKUSDT | 2023-05 | 2 | 2 | 1 | 1 | 0 | 50.0% | 2.87 | +0.96R | +2.00R | +1.93R | 1.03% | 1:2.87 |
| LINKUSDT | 2023-06 | 4 | 4 | 1 | 3 | 0 | 25.0% | 0.94 | -0.05R | +0.00R | -0.19R | 3.15% | 1:2.82 |
| LINKUSDT | 2023-07 | 6 | 0 | 0 | 0 | 0 | n/a | n/a | n/a | +0.00R | +0.00R | 0.00% | n/a |
| LINKUSDT | 2023-08 | 11 | 7 | 2 | 5 | 0 | 28.6% | 1.01 | +0.01R | +1.00R | +0.07R | 3.58% | 1:2.53 |
| LINKUSDT | 2023-09 | 9 | 7 | 0 | 7 | 0 | 0.0% | n/a | -1.09R | -7.00R | -7.62R | 7.37% | n/a |
| LINKUSDT | 2023-10 | 7 | 6 | 1 | 5 | 0 | 16.7% | 0.55 | -0.41R | -2.00R | -2.47R | 4.32% | 1:2.73 |
| LINKUSDT | 2023-11 | 15 | 7 | 4 | 3 | 0 | 57.1% | 3.88 | +1.27R | +9.00R | +8.86R | 1.04% | 1:2.91 |
| LINKUSDT | 2023-12 | 10 | 9 | 4 | 5 | 0 | 44.4% | 2.29 | +0.74R | +7.00R | +6.70R | 3.06% | 1:2.87 |
| LINKUSDT | 2024-01 | 10 | 9 | 2 | 7 | 0 | 22.2% | 0.80 | -0.16R | -1.00R | -1.46R | 5.13% | 1:2.81 |
| LINKUSDT | 2024-02 | 6 | 4 | 2 | 2 | 0 | 50.0% | 2.90 | +0.97R | +4.00R | +3.88R | 2.04% | 1:2.90 |
| LINKUSDT | 2024-03 | 6 | 3 | 1 | 2 | 0 | 33.3% | 1.43 | +0.30R | +1.00R | +0.89R | 2.08% | 1:2.85 |
| LINKUSDT | 2024-04 | 10 | 8 | 0 | 8 | 0 | 0.0% | n/a | -1.05R | -8.00R | -8.44R | 8.13% | n/a |
| LINKUSDT | 2024-05 | 14 | 8 | 1 | 7 | 0 | 12.5% | 0.39 | -0.58R | -4.00R | -4.68R | 7.38% | 1:2.71 |
| LINKUSDT | 2024-06 | 2 | 2 | 1 | 1 | 0 | 50.0% | 2.80 | +0.95R | +2.00R | +1.90R | 1.06% | 1:2.80 |
| LINKUSDT | 2024-07 | 7 | 6 | 4 | 2 | 0 | 66.7% | 5.25 | +1.61R | +10.00R | +9.63R | 1.15% | 1:2.63 |
| LINKUSDT | 2024-08 | 12 | 9 | 2 | 7 | 0 | 22.2% | 0.80 | -0.17R | -1.00R | -1.50R | 5.26% | 1:2.80 |
| LINKUSDT | 2024-09 | 8 | 6 | 2 | 4 | 0 | 33.3% | 1.37 | +0.26R | +2.00R | +1.59R | 3.22% | 1:2.73 |
| LINKUSDT | 2024-10 | 7 | 7 | 2 | 5 | 0 | 28.6% | 1.09 | +0.07R | +1.00R | +0.47R | 4.20% | 1:2.72 |
| LINKUSDT | 2024-11 | 8 | 8 | 3 | 5 | 0 | 37.5% | 1.67 | +0.45R | +4.00R | +3.60R | 5.26% | 1:2.78 |
| LINKUSDT | 2024-12 | 9 | 7 | 2 | 5 | 0 | 28.6% | 1.14 | +0.10R | +1.00R | +0.72R | 4.17% | 1:2.84 |
| LINKUSDT | 2025-01 | 5 | 3 | 0 | 3 | 0 | 0.0% | n/a | -1.05R | -3.00R | -3.15R | 3.12% | n/a |
| LINKUSDT | 2025-02 | 6 | 2 | 1 | 1 | 0 | 50.0% | 2.72 | +0.95R | +2.00R | +1.89R | 1.10% | 1:2.72 |
| LINKUSDT | 2025-03 | 9 | 8 | 2 | 6 | 0 | 25.0% | 0.92 | -0.06R | -0.00R | -0.51R | 3.51% | 1:2.76 |
| LINKUSDT | 2025-04 | 14 | 8 | 3 | 5 | 0 | 37.5% | 1.66 | +0.44R | +4.00R | +3.55R | 5.27% | 1:2.76 |
| LINKUSDT | 2025-05 | 2 | 2 | 0 | 2 | 0 | 0.0% | n/a | -1.11R | -2.00R | -2.23R | 2.21% | n/a |
| LINKUSDT | 2025-06 | 8 | 7 | 2 | 5 | 0 | 28.6% | 1.08 | +0.06R | +1.00R | +0.44R | 4.19% | 1:2.70 |
| LINKUSDT | 2025-07 | 3 | 2 | 1 | 1 | 0 | 50.0% | 2.72 | +0.94R | +2.00R | +1.88R | 1.09% | 1:2.72 |
| LINKUSDT | 2025-08 | 7 | 5 | 1 | 4 | 0 | 20.0% | 0.71 | -0.24R | -1.00R | -1.20R | 3.11% | 1:2.85 |
| LINKUSDT | 2025-09 | 11 | 4 | 2 | 2 | 0 | 50.0% | 2.69 | +0.93R | +4.00R | +3.73R | 1.13% | 1:2.69 |
| LINKUSDT | 2025-10 | 10 | 6 | 3 | 3 | 0 | 50.0% | 2.86 | +0.97R | +6.00R | +5.79R | 2.05% | 1:2.86 |
| LINKUSDT | 2025-11 | 11 | 8 | 4 | 4 | 0 | 50.0% | 2.83 | +0.96R | +8.00R | +7.71R | 4.14% | 1:2.83 |
| LINKUSDT | 2025-12 | 13 | 6 | 1 | 5 | 0 | 16.7% | 0.56 | -0.39R | -2.00R | -2.35R | 3.17% | 1:2.79 |
| LINKUSDT | 2026-01 | 7 | 6 | 0 | 6 | 0 | 0.0% | n/a | -1.12R | -6.00R | -6.71R | 6.52% | n/a |
| LINKUSDT | 2026-02 | 4 | 4 | 2 | 2 | 0 | 50.0% | 2.85 | +0.96R | +4.00R | +3.84R | 1.04% | 1:2.85 |
| LINKUSDT | 2026-03 | 9 | 9 | 1 | 8 | 0 | 11.1% | 0.33 | -0.65R | -5.00R | -5.86R | 5.78% | 1:2.67 |
| LINKUSDT | 2026-04 | 10 | 9 | 3 | 6 | 0 | 33.3% | 1.27 | +0.21R | +3.00R | +1.90R | 4.44% | 1:2.55 |
| LINKUSDT | 2026-05 | 3 | 3 | 1 | 2 | 0 | 33.3% | 1.34 | +0.25R | +1.00R | +0.75R | 2.16% | 1:2.69 |
| LINKUSDT | 2026-06 | 7 | 5 | 2 | 3 | 0 | 40.0% | 1.84 | +0.54R | +3.00R | +2.70R | 2.15% | 1:2.76 |
| LINKUSDT | 2026-07 | 9 | 9 | 4 | 5 | 0 | 44.4% | 2.08 | +0.68R | +7.00R | +6.14R | 3.46% | 1:2.60 |
| LINKUSDT | 2026-08 | 7 | 6 | 3 | 3 | 0 | 50.0% | 2.74 | +0.93R | +6.00R | +5.61R | 3.18% | 1:2.74 |
| LINKUSDT | 2026-09 | 2 | 1 | 0 | 1 | 0 | 0.0% | n/a | -1.02R | -1.00R | -1.02R | 1.02% | n/a |
| LINKUSDT | 2026-10 | 3 | 2 | 2 | 0 | 0 | 100.0% | n/a | +2.96R | +6.00R | +5.91R | 0.00% | n/a |
| LINKUSDT | 2026-11 | 6 | 6 | 4 | 2 | 0 | 66.7% | 5.62 | +1.63R | +10.00R | +9.77R | 1.06% | 1:2.81 |
| LINKUSDT | 2026-12 | 1 | 1 | 0 | 1 | 0 | 0.0% | n/a | -1.04R | -1.00R | -1.04R | 1.04% | n/a |

## 7. Signals that did not become a trade (new version)

| Reason | Signals |
|---|---|
| SKIPPED: pair already has an order or open trade | 110 |
| no retest within 20 candles | 38 |
| target reached before entry | 19 |
| retest came outside 07:00-20:00 UTC | 10 |

## 8. Confirmation tags (preferred, not required; new version)

| Tag | Signals | Trades | TP hit | SL hit | Open | Win rate | Profit factor | Expectancy | Total R before costs | Total R after costs | Max drawdown | Average R:R |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Volume expansion: yes | 273 | 195 | 64 | 131 | 0 | 32.8% | 1.37 | +0.27R | +61.00R | +51.84R | 15.32% | 1:2.81 |
| Volume expansion: no | 365 | 266 | 77 | 189 | 0 | 28.9% | 1.13 | +0.10R | +42.00R | +25.42R | 25.56% | 1:2.76 |
| FVG: yes | 537 | 380 | 123 | 257 | 0 | 32.4% | 1.34 | +0.25R | +112.00R | +93.63R | 18.96% | 1:2.81 |
| FVG: no | 101 | 81 | 18 | 63 | 0 | 22.2% | 0.76 | -0.20R | -9.00R | -16.37R | 28.46% | 1:2.68 |
| Volume and FVG: both yes | 249 | 176 | 59 | 117 | 0 | 33.5% | 1.43 | +0.30R | +60.00R | +52.39R | 12.48% | 1:2.83 |
| Sweep candle closed back inside within 3 candles: yes | 529 | 382 | 116 | 266 | 0 | 30.4% | 1.21 | +0.15R | +82.00R | +58.85R | 23.06% | 1:2.77 |
| Sweep closed back inside: no (origin break only) | 109 | 79 | 25 | 54 | 0 | 31.6% | 1.33 | +0.23R | +21.00R | +18.41R | 8.49% | 1:2.87 |

## 9. Rejected CISD signals (new version)

CISD candles found from January 2023: 40361. Outside 07:00-20:00 UTC: 18706. Inside the session: 21655, of which 638 passed and 21017 were rejected:

| Reason | Rejected CISD |
|---|---|
| no sweep | 19351 |
| not in a 4H order block | 1666 |
| (tag only) no FVG among the rejected | 10517 |
| (tag only) no FVG among the 638 signals | 101 |

"No sweep" = the leg did not take equal highs / lows, so there is no sweep candle to test against an order block. "Not in a 4H order block" = there was a sweep, but its candle did not touch a valid block of the right side; 1159 of these had passed the previous version's 4H tap. 4H order blocks formed in the period: 1886. Every rejected CISD is listed with its reason in plan70-rejected-cisd.csv.

## 10. The 5 worst losing trades (new version)

| ID | Pair | Side | Entry time (UTC) | Entry | Stop loss | Exit | Exit time (UTC) | Result after costs | Exit reason |
|---|---|---|---|---|---|---|---|---|---|
| OB70-0086 | LINKUSDT | SELL | 2023-08-27 08:31 | 5.981 | 5.998 | 5.998 | 2023-08-27 10:06 | -1.32R | stop loss beyond the sweep extreme hit |
| OB70-0532 | LINKUSDT | BUY | 2026-04-04 12:36 | 8.647 | 8.62 | 8.62 | 2026-04-04 14:40 | -1.29R | stop loss beyond the sweep extreme hit |
| OB70-0570 | LINKUSDT | SELL | 2026-07-11 07:56 | 7.988 | 8.019 | 8.019 | 2026-07-11 12:52 | -1.23R | stop loss beyond the sweep extreme hit |
| OB70-0106 | NEARUSDT | SELL | 2023-10-15 07:30 | 1.017 | 1.021 | 1.021 | 2023-10-15 08:02 | -1.23R | stop loss beyond the sweep extreme hit |
| OB70-0502 | LINKUSDT | SELL | 2026-01-17 10:45 | 13.723 | 13.784 | 13.784 | 2026-01-17 13:43 | -1.20R | stop loss beyond the sweep extreme hit |

Every loss is one full stop (−1R before costs); the ones above cost the most because the stop was closest to the entry, so fees and slippage are a larger part of the risk.

## 11. Variants the PDF asks to test separately

| Variant | Version | Signals | Trades | TP hit | SL hit | Open | Win rate | Profit factor | Expectancy | Total R before costs | Total R after costs | Max drawdown | Average R:R |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Main: zone entry, TP 3R | New | 638 | 461 | 141 | 320 | 0 | 30.6% | 1.23 | +0.17R | +103.00R | +77.26R | 23.16% | 1:2.78 |
| Main: zone entry, TP 3R | Previous | 1692 | 952 | 259 | 693 | 0 | 27.2% | 1.04 | +0.03R | +84.00R | +31.99R | 36.60% | 1:2.79 |
| TP 2R | New | 638 | 474 | 166 | 308 | 0 | 35.0% | 1.00 | -0.00R | +24.00R | -1.54R | 35.85% | 1:1.85 |
| TP 2R | Previous | 1692 | 1053 | 378 | 675 | 0 | 35.9% | 1.04 | +0.03R | +81.00R | +26.64R | 33.83% | 1:1.85 |
| TP next liquidity | New | 638 | 25 | 5 | 20 | 0 | 20.0% | 0.60 | -0.35R | -6.34R | -8.84R | 14.71% | 1:2.41 |
| TP next liquidity | Previous | 1692 | 71 | 13 | 58 | 0 | 18.3% | 0.55 | -0.40R | -21.83R | -28.65R | 29.93% | 1:2.47 |
| 50% off at 1.5R | New | 638 | 461 | 141 | 277 | 0 | 39.9% | 1.09 | +0.06R | +50.64R | +25.59R | 25.07% | 1:1.64 |
| 50% off at 1.5R | Previous | 1692 | 952 | 259 | 542 | 0 | 43.1% | 1.05 | +0.03R | +77.77R | +28.16R | 34.07% | 1:1.39 |
| FVG entry | New | 638 | 329 | 98 | 231 | 0 | 29.8% | 1.18 | +0.14R | +63.00R | +44.89R | 24.90% | 1:2.79 |
| FVG entry | Previous | 1692 | 682 | 187 | 495 | 0 | 27.4% | 1.06 | +0.05R | +66.00R | +31.53R | 27.60% | 1:2.81 |

"50% off at 1.5R": half the position closes at 1.5R, the rest runs to 3R with the stop unchanged (a trade that took the half and was then stopped counts as a small win). "TP next liquidity": target = nearest untouched 15M swing on the other side, used only when it is 2R or more away. "FVG entry": limit at the first edge of the FVG instead of the origin zone, TP 3R; signals without an FVG have no order.

## 12. First 70% of the period against the last 30%

| Part | Version | Signals | Trades | TP hit | SL hit | Open | Win rate | Profit factor | Expectancy | Total R before costs | Total R after costs | Max drawdown | Average R:R |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| First 70% (to 2025-10-12 05:25 UTC) | New | 450 | 319 | 93 | 226 | 0 | 29.2% | 1.15 | +0.11R | +53.00R | +35.87R | 23.16% | 1:2.79 |
| First 70% (to 2025-10-12 05:25 UTC) | Previous | 1211 | 659 | 180 | 479 | 0 | 27.3% | 1.05 | +0.04R | +61.00R | +26.40R | 35.93% | 1:2.80 |
| Last 30% | New | 188 | 142 | 48 | 94 | 0 | 33.8% | 1.41 | +0.29R | +50.00R | +41.38R | 15.18% | 1:2.76 |
| Last 30% | Previous | 481 | 293 | 79 | 214 | 0 | 27.0% | 1.02 | +0.02R | +23.00R | +5.59R | 17.98% | 1:2.78 |

No rule was tuned on either part; the split only shows whether the result holds in both. Your Plan-66 rule calls a strategy profitable only with 100 or more trades in the later part and a profit factor of 1.3 or more there.

## 13. Rules used, and every point the PDF leaves open

From the PDF, used as written: swing = 2 candles each side, known after the right 2 close; equal highs / lows within 0.25 x ATR(14); strong candle = body at least 60% of range; volume expansion = 1.5 x the 20-candle average; 4H order block = the last opposite candle before a move that closes beyond a 4H swing, zone = high to low of that candle, usable after the structure-breaking candle closes, invalid once a 4H candle closes beyond its far side; MANDATORY: the 15M sweep candle trades inside or into such a block; CISD = strong candle that CLOSES beyond the origin open; limit entry, never at market; stop = sweep extreme + 0.1 x ATR; TP 3R; one trade per pair; entries 07:00-20:00 UTC; cancel after 20 candles, target first, close beyond the far side, sweep extreme broken; maker 0.02%, taker 0.05%, slippage 0.02% on stop exits; SL and TP together = SL; no TP on the entry candle; 30 earlier days loaded.

Open points, fixed before any result was seen:

- Period: your instruction (January 2023 to now) replaces the PDF's June / July / November. Each calendar month is detected with exactly 30 earlier days loaded, as in Plan-69, so a 4H order block older than 30 days before the month is not used.
- 4H order block: any confirmed 4H swing (2 candles each side) counts; the block is the nearest opposite-colour 4H candle before the candle that closes beyond the swing. The breaking candle needs no minimum body (the PDF asks for none).
- "Valid" = the block was already known when the sweep candle opened, and no 4H candle has closed beyond its far side by the time the signal is given. "Inside or into" = the sweep candle's high-low range overlaps the block; touching the edge counts.
- Sweep candle = the first 15M candle of the delivery leg that trades beyond the equal highs / lows.
- Equal highs / lows: any two confirmed 15M swings in the previous 96 candles (24 hours), untouched since. The PDF accepts "closes back inside within 3 candles OR the reversal breaks the origin"; the CISD is that origin break, so the close-back is a tag, not required.
- Delivery leg = the unbroken run of same-colour candles that made the sweep (if the sweeping candle is the opposite colour, the run that ended just before it). Origin zone = open to wick of its first candle. A swept leg waits for its CISD until a newer sweep in the same direction replaces it.
- The first close beyond the origin open must itself be the strong candle; if it is weak, the setup is dropped.
- Entry edge: the near edge of the origin zone (the wick end). If the CISD candle closed inside the zone, the body end (origin open) is used, so the order is never at market.
- The limit order is placed at the close of the CISD candle and fills on a touch. A touch outside 07:00-20:00 UTC cancels the order. A waiting order counts as the pair's one trade, and an open trade carries over into the next month.
- Entries and exits are followed on 1m candles, so "same candle" means the same minute: stop first, and no TP in the entry minute.
- Prices are rounded to today's exchange price step for the whole period.
- "Skip ranges with no clear swings" has no number in the PDF; it is covered only by the need for two confirmed equal swings.
- Win = positive result after costs. Drawdown compounds 1% risk per trade in order of exit time. Funding payments are not included.

## 14. Checks

Every order in every variant of both versions was recalculated by a separate program straight from the 1m candles (fill, cancel, exit, result after costs). The 4H order block rule is covered by unit tests on hand-made candles, and the signal detection by the Plan-69 unit tests; neither was re-derived by a second program.

Files: plan70-signals.csv (every signal of the new version and its result), plan70-previous-version-signals.csv, plan70-trades-all-variants.csv (both versions), plan70-rejected-cisd.csv.
