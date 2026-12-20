# Plan-66 — CISD (Smart Risk method) 15m, BTC market-bias filter, fixed 1:3 — signal report

Data: Binance USDT-M futures public klines (fapi.binance.com), 2025-12-20 08:45 to 2026-12-20 08:45 UTC (365 days; 60 more days before it used only as warm-up).

## MAIN REPORT (with BTC filter), per pair then combined

| Pair | 1. Signals / trades | 2. Wins / Losses / Win rate | 3. PF | 4. Expectancy; total | 5. Max DD | 6. R:R realised (planned 1:3) | |
|---|---|---|---|---|---|---|---|
| LINKUSDT | 12 / 7 | 1 / 6 / 14.3% | 0.46 | -0.50R; -3.52R | 4.32% | 1:2.74 | NOT RELIABLE |
| NEARUSDT | 5 / 3 | 2 / 1 / 66.7% | 5.73 | +1.63R; +4.89R | 1.03% | 1:2.87 | NOT RELIABLE |
| PENGUUSDT | 8 / 6 | 3 / 3 / 50.0% | 2.73 | +0.94R; +5.65R | 3.22% | 1:2.73 | NOT RELIABLE |
| AISHBUSDT | DATA NOT AVAILABLE | | | | | | |
| ETHUSDT | 12 / 5 | 2 / 3 / 40.0% | 1.79 | +0.52R; +2.60R | 3.27% | 1:2.68 | NOT RELIABLE |
| SOLUSDT | 9 / 6 | 4 / 2 / 66.7% | 5.43 | +1.60R; +9.62R | 1.09% | 1:2.71 | NOT RELIABLE |
| AVAXUSDT | 8 / 7 | 1 / 6 / 14.3% | 0.45 | -0.53R; -3.68R | 5.38% | 1:2.68 | NOT RELIABLE |
| DOGEUSDT | 6 / 6 | 3 / 3 / 50.0% | 2.56 | +0.90R; +5.40R | 2.28% | 1:2.56 | NOT RELIABLE |
| SUIUSDT | 8 / 4 | 1 / 3 / 25.0% | 0.89 | -0.09R; -0.35R | 3.26% | 1:2.68 | NOT RELIABLE |
| APTUSDT | 5 / 4 | 1 / 3 / 25.0% | 0.94 | -0.05R; -0.20R | 3.13% | 1:2.81 | NOT RELIABLE |
| INJUSDT | 6 / 5 | 1 / 4 / 20.0% | 0.69 | -0.27R; -1.33R | 2.13% | 1:2.75 | NOT RELIABLE |
| ARBUSDT | 6 / 5 | 0 / 5 / 0.0% | 0.00 | -1.11R; -5.55R | 5.43% | n/a | NOT RELIABLE |
| XRPUSDT | 15 / 9 | 3 / 6 / 33.3% | 0.91 | -0.07R; -0.59R | 3.97% | 1:1.83 | NOT RELIABLE |
| ADAUSDT | 7 / 4 | 0 / 4 / 0.0% | 0.00 | -1.06R; -4.26R | 4.19% | n/a | NOT RELIABLE |
| DOTUSDT | 5 / 3 | 2 / 1 / 66.7% | 5.45 | +1.60R; +4.80R | 1.08% | 1:2.72 | NOT RELIABLE |
| OPUSDT | 3 / 2 | 1 / 1 / 50.0% | 2.72 | +0.93R; +1.85R | 1.08% | 1:2.72 | NOT RELIABLE |
| COMBINED | 115 / 76 | 25 / 51 / 32.9% | 1.27 | +0.20R; +15.33R | 18.69% | 1:2.60 |  |

| Pair | 7. Long (trades, win rate, R) | 7. Short (trades, win rate, R) | 8. False CISD (no HTF tap / no sweep / no FVG) | 9. Blocked by BTC (bias / spike / correlation) |
|---|---|---|---|---|
| LINKUSDT | 4, 25.0%, -0.29R | 3, 0.0%, -3.22R | 348 of 398 (7 / 328 / 131) | 23 (6 / 17 / 0) |
| NEARUSDT | 1, 0.0%, -1.03R | 2, 100.0%, +5.93R | 297 of 320 (9 / 287 / 120) | 12 (2 / 6 / 9) |
| PENGUUSDT | 1, 100.0%, +2.96R | 5, 40.0%, +2.68R | 316 of 368 (9 / 308 / 128) | 28 (8 / 24 / 6) |
| ETHUSDT | 1, 0.0%, -1.12R | 4, 50.0%, +3.71R | 340 of 383 (7 / 321 / 149) | 27 (6 / 25 / 0) |
| SOLUSDT | 2, 50.0%, +1.84R | 4, 75.0%, +7.77R | 329 of 375 (4 / 305 / 164) | 29 (10 / 20 / 0) |
| AVAXUSDT | 3, 33.3%, +0.76R | 4, 0.0%, -4.45R | 310 of 345 (4 / 300 / 120) | 19 (6 / 14 / 5) |
| DOGEUSDT | 0, n/a, +0.00R | 6, 50.0%, +5.40R | 333 of 368 (4 / 322 / 145) | 23 (5 / 20 / 0) |
| SUIUSDT | 1, 100.0%, +2.94R | 3, 0.0%, -3.29R | 331 of 374 (2 / 314 / 138) | 23 (6 / 20 / 4) |
| APTUSDT | 2, 0.0%, -2.13R | 2, 50.0%, +1.94R | 345 of 385 (7 / 330 / 145) | 21 (5 / 13 / 8) |
| INJUSDT | 3, 33.3%, +0.79R | 2, 0.0%, -2.12R | 312 of 348 (5 / 297 / 122) | 20 (3 / 9 / 15) |
| ARBUSDT | 3, 0.0%, -3.27R | 2, 0.0%, -2.29R | 300 of 327 (6 / 290 / 121) | 14 (3 / 10 / 6) |
| XRPUSDT | 5, 40.0%, -0.18R | 4, 25.0%, -0.41R | 337 of 380 (3 / 324 / 137) | 17 (3 / 16 / 0) |
| ADAUSDT | 2, 0.0%, -2.12R | 2, 0.0%, -2.14R | 303 of 336 (4 / 289 / 150) | 19 (3 / 18 / 0) |
| DOTUSDT | 2, 50.0%, +1.89R | 1, 100.0%, +2.91R | 304 of 327 (5 / 290 / 119) | 10 (3 / 7 / 3) |
| OPUSDT | 2, 50.0%, +1.85R | 0, n/a, +0.00R | 320 of 344 (3 / 302 / 139) | 13 (2 / 8 / 7) |
| COMBINED | 32, 31.3%, +2.91R | 44, 34.1%, +12.42R | 4825 of 5378 (79 / 4607 / 2028) | 298 (71 / 227 / 63) |

Combined detail: Take Profit 24 / Stop Loss 51 / time exit 1. After rules 1–4: no volume expansion 139, choppy 1. After the BTC filter: pair busy 1, price already through the entry 0, stop under 0.4% 7, order not filled 31. A signal can fail more than one part of the BTC filter, so the three parts can add up to more than the total.

Break-even win rate at 1:3: 25.0% before costs; after costs 27.1% (main run), 27.1% (without filter), from the average Take Profit and Stop Loss results after costs.

10. Worst 5 losing trades (combined, main run)

| Pair | Entry time (UTC) | Side | Entry | SL | Exit | Exit time (UTC) | Result | Reason |
|---|---|---|---|---|---|---|---|---|
| XRPUSDT | 2026-01-18 15:15 | SHORT | 2.05125 | 2.05983 | 2.05983 | 2026-01-18 18:15 | -1.24R | Stop Loss hit before Take Profit |
| XRPUSDT | 2026-10-25 15:15 | LONG | 1.29725 | 1.29128 | 1.29128 | 2026-10-25 21:45 | -1.22R | Stop Loss hit before Take Profit |
| ARBUSDT | 2026-06-27 15:00 | SHORT | 0.075425 | 0.0757902 | 0.0757902 | 2026-06-27 16:00 | -1.21R | Stop Loss hit before Take Profit |
| DOGEUSDT | 2026-10-15 15:00 | SHORT | 0.080275 | 0.0807432 | 0.0807432 | 2026-10-15 15:15 | -1.17R | Stop Loss hit before Take Profit |
| DOGEUSDT | 2026-04-26 14:15 | SHORT | 0.09856 | 0.0991846 | 0.0991846 | 2026-04-26 18:15 | -1.16R | Stop Loss hit before Take Profit |

## EXTRA METRICS

| | Sharpe per trade | Sharpe annualised | Max consecutive losses | Average MAE | Average MFE | Average holding time | |
|---|---|---|---|---|---|---|---|
| With BTC filter | 0.11 | 0.93 | 11 | 0.83R | 1.52R | 10.19 h |  |
| Without BTC filter | -0.02 | -0.35 | 20 | 0.86R | 1.38R | 10.43 h |  |

## A. Without vs with BTC filter

| | Trades | Win rate | Profit factor | Expectancy | Total R | Max DD | |
|---|---|---|---|---|---|---|---|
| Without BTC filter | 277 | 26.7% | 0.95 | -0.04R | -10.33R | 44.49% |  |
| With BTC filter | 76 | 32.9% | 1.27 | +0.20R | +15.33R | 18.69% |  |

## B. BTC filter ablation

| | Trades | Win rate | Profit factor | Expectancy | Total R | Max DD | |
|---|---|---|---|---|---|---|---|
| (a) none | 277 | 26.7% | 0.95 | -0.04R | -10.33R | 44.49% |  |
| (b) bias only | 227 | 29.1% | 1.08 | +0.06R | +13.78R | 37.85% |  |
| (c) spike only | 132 | 25.0% | 0.87 | -0.10R | -13.60R | 35.82% |  |
| (d) correlation only | 232 | 28.0% | 1.01 | +0.01R | +1.86R | 38.74% |  |
| (e) all three | 76 | 32.9% | 1.27 | +0.20R | +15.33R | 18.69% |  |

Signals blocked when each part runs alone: bias 71, spike 227, correlation 63 (of 413 signals). Correlation check: 5378 shift candles measured, 30-day correlation min 0.32, 5th percentile 0.51, median 0.76, max 0.92; 936 below 0.6, 0 below 0.3; values not available 0.

## C. Sweep variants (with BTC filter)

| | Trades | Win rate | Profit factor | Expectancy | Total R | Max DD | |
|---|---|---|---|---|---|---|---|
| Strict (0.25 ATR, 24h) | 76 | 32.9% | 1.27 | +0.20R | +15.33R | 18.69% |  |
| Relaxed (0.5 ATR, 48h) | 111 | 35.1% | 1.42 | +0.30R | +33.48R | 22.73% |  |

## D. Session variants (with BTC filter)

| | Trades | Win rate | Profit factor | Expectancy | Total R | Max DD | |
|---|---|---|---|---|---|---|---|
| Overlap only | 76 | 32.9% | 1.27 | +0.20R | +15.33R | 18.69% |  |
| All sessions | 320 | 27.5% | 0.99 | -0.01R | -2.93R | 40.14% |  |
| Asia only (00:00–08:00 UTC) | 106 | 27.4% | 0.97 | -0.02R | -2.19R | 19.12% |  |

## E. BTC bias breakdown

| BTC bias at signal | With filter: trades, win rate, total R | Without filter: trades, win rate, total R |
|---|---|---|
| BULLISH | 10, 10.0%, -6.67R NOT RELIABLE | 51, 7.8%, -39.40R |
| BEARISH | 9, 22.2%, -1.76R NOT RELIABLE | 57, 24.6%, -6.41R |
| NEUTRAL | 57, 38.6%, +23.76R | 169, 33.1%, +35.48R |

## F. In-sample (first 70%, to 2026-09-01 20:45) vs out-of-sample (last 30%)

| | Trades | Win rate | Profit factor | Expectancy | Total R | Max DD | |
|---|---|---|---|---|---|---|---|
| In-sample, with filter | 57 | 22.8% | 0.74 | -0.22R | -12.31R | 16.89% |  |
| Out-of-sample, with filter | 19 | 63.2% | 4.53 | +1.45R | +27.64R | 2.26% | NOT RELIABLE |
| In-sample, without filter | 202 | 21.3% | 0.70 | -0.26R | -52.42R | 44.49% |  |
| Out-of-sample, without filter | 75 | 41.3% | 1.88 | +0.56R | +42.10R | 11.84% |  |

## G. Quarterly breakdown (with BTC filter)

| Quarter | BTC change | Market | Trades | Win rate | Profit factor | Total R | |
|---|---|---|---|---|---|---|---|
| Q4 2025 (2025-12-20 to 2026-01-01) | -0.6% | range | 1 | 0.0% | 0.00 | -1.14R | NOT RELIABLE |
| Q1 2026 (2026-01-01 to 2026-04-01) | -22.1% | bear | 23 | 26.1% | 0.96 | -0.73R | NOT RELIABLE |
| Q2 2026 (2026-04-01 to 2026-07-01) | -14.1% | bear | 28 | 25.0% | 0.79 | -4.90R | NOT RELIABLE |
| Q3 2026 (2026-07-01 to 2026-10-01) | +42.6% | bull | 6 | 0.0% | 0.00 | -6.64R | NOT RELIABLE |
| Q4 2026 (2026-10-01 to 2026-12-20) | -43.7% | bear | 18 | 66.7% | 5.27 | +28.74R | NOT RELIABLE |

## H. Long vs short by market type (with BTC filter)

| Market | Long: trades, win rate, total R | Short: trades, win rate, total R | |
|---|---|---|---|
| bull | 1, 0.0%, -1.12R | 5, 0.0%, -5.53R | NOT RELIABLE |
| bear | 31, 32.3%, +4.03R | 38, 39.5%, +19.08R |  |
| range | 0, n/a, +0.00R | 1, 0.0%, -1.14R | NOT RELIABLE |

## RELIABILITY

Out-of-sample (with filter): 19 trades, profit factor 4.53. Required to call the strategy profitable: 100+ trades and profit factor >= 1.3. Result: requirement NOT met — the strategy is not called profitable.

## Per pair: worst 5 losing trades (main run)

### LINKUSDT

| Pair | Entry time (UTC) | Side | Entry | SL | Exit | Exit time (UTC) | Result | Reason |
|---|---|---|---|---|---|---|---|---|
| LINKUSDT | 2026-10-16 14:45 | LONG | 12.588 | 12.486 | 12.486 | 2026-10-16 15:00 | -1.12R | Stop Loss hit before Take Profit |
| LINKUSDT | 2026-06-06 15:30 | SHORT | 7.3695 | 7.44067 | 7.44067 | 2026-06-07 01:00 | -1.10R | Stop Loss hit before Take Profit |
| LINKUSDT | 2026-06-16 12:45 | LONG | 8.3715 | 8.29024 | 8.29024 | 2026-06-16 13:00 | -1.10R | Stop Loss hit before Take Profit |
| LINKUSDT | 2026-03-31 15:00 | SHORT | 8.6675 | 8.81166 | 8.81166 | 2026-03-31 16:30 | -1.06R | Stop Loss hit before Take Profit |
| LINKUSDT | 2026-06-12 16:00 | SHORT | 7.879 | 8.0142 | 8.0142 | 2026-06-13 12:45 | -1.06R | Stop Loss hit before Take Profit |

### NEARUSDT

| Pair | Entry time (UTC) | Side | Entry | SL | Exit | Exit time (UTC) | Result | Reason |
|---|---|---|---|---|---|---|---|---|
| NEARUSDT | 2026-04-16 16:15 | LONG | 1.4045 | 1.36392 | 1.36392 | 2026-04-18 17:30 | -1.03R | Stop Loss hit before Take Profit |

### PENGUUSDT

| Pair | Entry time (UTC) | Side | Entry | SL | Exit | Exit time (UTC) | Result | Reason |
|---|---|---|---|---|---|---|---|---|
| PENGUUSDT | 2026-07-24 15:15 | SHORT | 0.006036 | 0.00608046 | 0.00608046 | 2026-07-25 16:00 | -1.14R | Stop Loss hit before Take Profit |
| PENGUUSDT | 2026-02-24 13:30 | SHORT | 0.006271 | 0.00636547 | 0.00636547 | 2026-02-24 14:45 | -1.07R | Stop Loss hit before Take Profit |
| PENGUUSDT | 2026-10-30 13:45 | SHORT | 0.007194 | 0.00732501 | 0.00732501 | 2026-10-30 15:00 | -1.06R | Stop Loss hit before Take Profit |

### ETHUSDT

| Pair | Entry time (UTC) | Side | Entry | SL | Exit | Exit time (UTC) | Result | Reason |
|---|---|---|---|---|---|---|---|---|
| ETHUSDT | 2026-06-01 13:30 | SHORT | 1978.33 | 1994.4 | 1994.4 | 2026-06-01 17:45 | -1.12R | Stop Loss hit before Take Profit |
| ETHUSDT | 2026-08-26 14:00 | LONG | 2453.94 | 2432.93 | 2432.93 | 2026-08-26 15:00 | -1.12R | Stop Loss hit before Take Profit |
| ETHUSDT | 2026-08-20 12:30 | SHORT | 2283.15 | 2320.36 | 2320.36 | 2026-08-20 15:30 | -1.06R | Stop Loss hit before Take Profit |

### SOLUSDT

| Pair | Entry time (UTC) | Side | Entry | SL | Exit | Exit time (UTC) | Result | Reason |
|---|---|---|---|---|---|---|---|---|
| SOLUSDT | 2026-04-20 16:45 | LONG | 85.22 | 84.2993 | 84.2993 | 2026-04-21 19:30 | -1.09R | Stop Loss hit before Take Profit |
| SOLUSDT | 2026-08-20 12:45 | SHORT | 87.085 | 88.1715 | 88.1715 | 2026-08-21 00:15 | -1.08R | Stop Loss hit before Take Profit |

### AVAXUSDT

| Pair | Entry time (UTC) | Side | Entry | SL | Exit | Exit time (UTC) | Result | Reason |
|---|---|---|---|---|---|---|---|---|
| AVAXUSDT | 2026-04-27 15:00 | LONG | 9.2445 | 9.18643 | 9.18643 | 2026-04-27 15:15 | -1.16R | Stop Loss hit before Take Profit |
| AVAXUSDT | 2026-01-18 15:15 | SHORT | 13.533 | 13.6222 | 13.6222 | 2026-01-18 18:15 | -1.15R | Stop Loss hit before Take Profit |
| AVAXUSDT | 2026-07-28 15:00 | SHORT | 6.457 | 6.50225 | 6.50225 | 2026-07-28 15:15 | -1.14R | Stop Loss hit before Take Profit |
| AVAXUSDT | 2026-05-27 13:45 | SHORT | 9.1405 | 9.24577 | 9.24577 | 2026-05-27 15:15 | -1.09R | Stop Loss hit before Take Profit |
| AVAXUSDT | 2026-06-12 16:15 | SHORT | 6.592 | 6.69937 | 6.69937 | 2026-06-13 15:00 | -1.06R | Stop Loss hit before Take Profit |

### DOGEUSDT

| Pair | Entry time (UTC) | Side | Entry | SL | Exit | Exit time (UTC) | Result | Reason |
|---|---|---|---|---|---|---|---|---|
| DOGEUSDT | 2026-10-15 15:00 | SHORT | 0.080275 | 0.0807432 | 0.0807432 | 2026-10-15 15:15 | -1.17R | Stop Loss hit before Take Profit |
| DOGEUSDT | 2026-04-26 14:15 | SHORT | 0.09856 | 0.0991846 | 0.0991846 | 2026-04-26 18:15 | -1.16R | Stop Loss hit before Take Profit |
| DOGEUSDT | 2026-03-14 15:45 | SHORT | 0.094955 | 0.0956463 | 0.0956463 | 2026-03-14 23:00 | -1.14R | Stop Loss hit before Take Profit |

### SUIUSDT

| Pair | Entry time (UTC) | Side | Entry | SL | Exit | Exit time (UTC) | Result | Reason |
|---|---|---|---|---|---|---|---|---|
| SUIUSDT | 2025-12-24 14:00 | SHORT | 1.4093 | 1.41945 | 1.41945 | 2025-12-24 15:30 | -1.14R | Stop Loss hit before Take Profit |
| SUIUSDT | 2026-09-06 13:00 | SHORT | 0.79975 | 0.807573 | 0.807573 | 2026-09-06 20:45 | -1.10R | Stop Loss hit before Take Profit |
| SUIUSDT | 2026-06-12 16:30 | SHORT | 0.75525 | 0.771055 | 0.771055 | 2026-06-13 12:45 | -1.05R | Stop Loss hit before Take Profit |

### APTUSDT

| Pair | Entry time (UTC) | Side | Entry | SL | Exit | Exit time (UTC) | Result | Reason |
|---|---|---|---|---|---|---|---|---|
| APTUSDT | 2026-03-11 15:00 | LONG | 0.94935 | 0.937816 | 0.937816 | 2026-03-11 15:30 | -1.08R | Stop Loss hit before Take Profit |
| APTUSDT | 2026-02-14 15:15 | LONG | 0.9676 | 0.948506 | 0.948506 | 2026-02-15 12:45 | -1.05R | Stop Loss hit before Take Profit |
| APTUSDT | 2026-02-26 19:00 | SHORT | 0.9643 | 0.99402 | 0.99402 | 2026-02-27 04:00 | -1.03R | Stop Loss hit before Take Profit |

### INJUSDT

| Pair | Entry time (UTC) | Side | Entry | SL | Exit | Exit time (UTC) | Result | Reason |
|---|---|---|---|---|---|---|---|---|
| INJUSDT | 2026-12-18 13:45 | SHORT | 4.703 | 4.75638 | 4.75638 | 2026-12-18 14:30 | -1.09R | Stop Loss hit before Take Profit |
| INJUSDT | 2026-01-11 16:45 | LONG | 5.256 | 5.18195 | 5.18195 | 2026-01-11 20:00 | -1.07R | Stop Loss hit before Take Profit |
| INJUSDT | 2026-04-25 16:30 | LONG | 3.5715 | 3.50843 | 3.50843 | 2026-04-25 19:00 | -1.06R | Stop Loss hit before Take Profit |
| INJUSDT | 2026-02-19 14:00 | SHORT | 3.173 | 3.27907 | 3.27907 | 2026-02-19 18:00 | -1.03R | Stop Loss hit before Take Profit |

### ARBUSDT

| Pair | Entry time (UTC) | Side | Entry | SL | Exit | Exit time (UTC) | Result | Reason |
|---|---|---|---|---|---|---|---|---|
| ARBUSDT | 2026-06-27 15:00 | SHORT | 0.075425 | 0.0757902 | 0.0757902 | 2026-06-27 16:00 | -1.21R | Stop Loss hit before Take Profit |
| ARBUSDT | 2026-05-20 13:15 | LONG | 0.11295 | 0.112048 | 0.112048 | 2026-05-20 13:30 | -1.12R | Stop Loss hit before Take Profit |
| ARBUSDT | 2026-01-11 16:45 | LONG | 0.20815 | 0.205898 | 0.205898 | 2026-01-11 19:45 | -1.09R | Stop Loss hit before Take Profit |
| ARBUSDT | 2026-02-24 14:30 | SHORT | 0.0912 | 0.092355 | 0.092355 | 2026-02-24 14:45 | -1.08R | Stop Loss hit before Take Profit |
| ARBUSDT | 2026-03-10 15:30 | LONG | 0.10015 | 0.098221 | 0.098221 | 2026-03-10 18:45 | -1.05R | Stop Loss hit before Take Profit |

### XRPUSDT

| Pair | Entry time (UTC) | Side | Entry | SL | Exit | Exit time (UTC) | Result | Reason |
|---|---|---|---|---|---|---|---|---|
| XRPUSDT | 2026-01-18 15:15 | SHORT | 2.05125 | 2.05983 | 2.05983 | 2026-01-18 18:15 | -1.24R | Stop Loss hit before Take Profit |
| XRPUSDT | 2026-10-25 15:15 | LONG | 1.29725 | 1.29128 | 1.29128 | 2026-10-25 21:45 | -1.22R | Stop Loss hit before Take Profit |
| XRPUSDT | 2026-04-16 12:30 | LONG | 1.4119 | 1.40009 | 1.40009 | 2026-04-16 13:45 | -1.12R | Stop Loss hit before Take Profit |
| XRPUSDT | 2026-06-16 12:45 | LONG | 1.24375 | 1.2316 | 1.2316 | 2026-06-16 13:00 | -1.10R | Stop Loss hit before Take Profit |
| XRPUSDT | 2026-03-31 15:00 | SHORT | 1.31975 | 1.33889 | 1.33889 | 2026-03-31 17:00 | -1.07R | Stop Loss hit before Take Profit |

### ADAUSDT

| Pair | Entry time (UTC) | Side | Entry | SL | Exit | Exit time (UTC) | Result | Reason |
|---|---|---|---|---|---|---|---|---|
| ADAUSDT | 2026-10-01 13:30 | SHORT | 0.2463 | 0.249569 | 0.249569 | 2026-10-01 17:15 | -1.08R | Stop Loss hit before Take Profit |
| ADAUSDT | 2026-05-11 16:00 | LONG | 0.281 | 0.277324 | 0.277324 | 2026-05-12 01:30 | -1.08R | Stop Loss hit before Take Profit |
| ADAUSDT | 2026-03-31 17:15 | SHORT | 0.24175 | 0.245556 | 0.245556 | 2026-04-01 03:45 | -1.06R | Stop Loss hit before Take Profit |
| ADAUSDT | 2026-06-12 15:30 | LONG | 0.1714 | 0.167261 | 0.167261 | 2026-06-14 13:15 | -1.04R | Stop Loss hit before Take Profit |

### DOTUSDT

| Pair | Entry time (UTC) | Side | Entry | SL | Exit | Exit time (UTC) | Result | Reason |
|---|---|---|---|---|---|---|---|---|
| DOTUSDT | 2026-01-18 17:30 | LONG | 2.1525 | 2.1259 | 2.1259 | 2026-01-18 23:15 | -1.08R | Stop Loss hit before Take Profit |

### OPUSDT

| Pair | Entry time (UTC) | Side | Entry | SL | Exit | Exit time (UTC) | Result | Reason |
|---|---|---|---|---|---|---|---|---|
| OPUSDT | 2026-03-26 16:30 | LONG | 0.109 | 0.107633 | 0.107633 | 2026-03-26 18:30 | -1.08R | Stop Loss hit before Take Profit |

## FINAL BLOCK

### Fixed parameter values used

- ATR14 on 15m; swing = 3-candle pivot; equal levels within 0.25 x ATR in the 24 hours before the leg; sweep = wick beyond, close back inside.
- HTF zone = 4H swing high/low or the 4H origin candle of a strong move (body > 1.5 x average 4H body); tapped within the last 12 x 4H candles; lives max 30 days. Fallback: previous day's / week's high or low.
- Leg >= 2 same-colour candles; origin = last opposite-colour candle before it; shift candle body >= 1.2 x 20-candle average, closes beyond the origin body, at most 4 candles after the sweep.
- Volume >= 1.3 x 20-candle average and an FVG, both required. Limit entry at 50% of the origin body or the FVG, valid 12 candles.
- Stop Loss = sweep extreme + 0.1 x ATR; Take Profit exactly 1:3, 100% of the position; minimum stop 0.4% of entry; max hold 288 candles.
- Overlap 12:00-16:00 UTC summer, 13:00-17:00 UTC winter; choppy = ATR < 0.7 x its 50-candle average; 1 trade per pair; 1% risk, compounded.
- Costs: maker 0.02% entry and Take Profit; taker 0.05% + 0.03% slippage on Stop Loss; taker 0.05% on a time exit. SL in the entry candle or SL + TP in one candle = loss.
- BTC filter: 4H EMA50 + last two 4H swings; spike = 15m range > 2.5 x ATR in the last 4 candles; 30-day correlation of 15m returns >= 0.6.

### Assumptions made where the rules were open

- Equal levels must be untouched between the swing points and the leg; the sweep candle is 1 to 4 candles before the shift candle and belongs to the leg or the move after it.
- The shift candle must be the first close beyond the origin body; "beyond the body" = below the lower body edge (shorts) / above the upper body edge (longs).
- Strong 4H move: average = previous 20 4H bodies; its origin candle = the 4H candle just before it (full range). A swing zone = wick to body of the swing candle. A zone also ends on a 4H close through it.
- Daily / weekly fallback = previous day's / week's high or low touched during the current day / week.
- Entry price = whichever 50% level the pullback reaches first; the order starts on the candle after the FVG is complete. Touch fills.
- Stop Loss always uses the sweep extreme (highest / lowest price of the leg and move) plus the buffer.
- Take Profit is not counted in the entry candle. Time exit pays the taker fee without slippage. Win = positive R after costs.
- Session, choppy, BTC bias, spike and correlation are checked at the shift candle; the order may fill up to 12 candles later.
- Summer / winter switch follows the real clock changes (overlap is 12:00-17:00 UTC in the weeks only one of the two cities has changed).
- BTC swings on 4H = 3-candle pivots, known one candle later; bias uses the last closed 4H candle.
- Relaxed sweep (C) = any two swing points within 0.5 x ATR in the 48 hours before the leg. Asia session (D) = 00:00-08:00 UTC.
- Quarters = calendar quarters inside the period; bull = BTC daily change >= +10% in the quarter, bear = <= -10%, range = between.
- Sharpe = average R / standard deviation of R per trade; annualised = x square root of trades per year. MAE / MFE from 15m candles, capped at 1R / 3R.
- In-sample / out-of-sample split by signal time; no parameter was changed after any result was seen.

### Second independent calculation

Partly. Every trade's outcome in every run (fill, exit, status, holding time, R after costs) was recalculated by a separate program straight from the saved candles: 0 differences. The signal detection itself (zone, sweep, shift, FVG, BTC filter) was NOT re-derived by a second program; it is covered by unit tests only.

### Trade list

Full trade list: plan66-trades.csv (main run) and plan66-trades-all-runs.csv (every comparison run).
