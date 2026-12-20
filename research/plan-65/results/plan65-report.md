# Plan-65 — CISD (Smart Risk method) 15m with BTC market-bias filter — signal report

Data: Binance USDT-M futures public klines (fapi.binance.com), 2026-06-23 08:30 to 2026-12-20 08:30 UTC (180 days; 60 more days before it used only as warm-up).

## Per pair (one line each)

| Pair | Trades A | Win rate A | PF A | Total A | Trades B | Win rate B | PF B | Total B | Max DD B | Blocked by BTC |
|---|---|---|---|---|---|---|---|---|---|---|
| LINKUSDT | 16 | 37.5% | 0.74 | -2.95R | 2 | 0.0% | 0.00 | -2.25R | 2.24% | 17 |
| NEARUSDT | 7 | 42.9% | 0.97 | -0.12R | 1 | 100.0% | n/a | +0.70R | 0.00% | 6 |
| PENGUUSDT | 18 | 44.4% | 1.07 | +0.72R | 5 | 80.0% | 4.60 | +3.80R | 1.06% | 17 |
| AISHBUSDT | DATA NOT AVAILABLE | | | | | | | | | |
| ETHUSDT | 12 | 50.0% | 1.01 | +0.06R | 4 | 25.0% | 0.48 | -1.82R | 3.50% | 14 |
| SOLUSDT | 15 | 53.3% | 1.68 | +5.52R | 3 | 66.7% | 3.16 | +2.33R | 1.08% | 16 |
| AVAXUSDT | 10 | 30.0% | 0.66 | -2.60R | 2 | 0.0% | 0.00 | -2.20R | 2.19% | 10 |
| DOGEUSDT | 8 | 62.5% | 2.23 | +4.12R | 4 | 75.0% | 3.48 | +2.91R | 1.17% | 9 |
| SUIUSDT | 10 | 70.0% | 3.01 | +6.62R | 3 | 100.0% | n/a | +5.12R | 0.00% | 9 |
| APTUSDT | 8 | 37.5% | 0.76 | -1.30R | 2 | 100.0% | n/a | +2.41R | 0.00% | 7 |
| INJUSDT | 13 | 23.1% | 0.38 | -6.68R | 8 | 12.5% | 0.09 | -6.86R | 7.30% | 6 |
| ARBUSDT | 6 | 0.0% | 0.00 | -6.83R | 2 | 0.0% | 0.00 | -2.31R | 2.30% | 7 |
| COMBINED | 123 | 42.3% | 0.96 | -3.43R | 36 | 47.2% | 1.09 | +1.83R | 5.04% | 118 |

## LINKUSDT

| Metric | A: without BTC filter | B: with BTC filter |
|---|---|---|
| 1. Signals / trades filled | 20 / 16 | 3 / 2 |
| 2. Wins / Losses / Win rate | 6 / 10 / 37.5% | 0 / 2 / 0.0% |
|    Full target / partial + breakeven / Stop Loss | 4 / 2 / 10 | 0 / 0 / 2 |
| 3. Profit factor (after costs) | 0.74 | 0.00 |
| 4. Expectancy (after costs); total | -0.18R; -2.95R | -1.13R; -2.25R |
| 5. Max drawdown (1% risk per trade) | 5.53% | 2.24% |
| 6. Average R:R planned; realised | 1:2 final (1:1.75 with the partial); 1:1.23 | 1:2 final (1:1.75 with the partial); n/a |
| 7. Long (trades, win rate) | 5, 60.0% | 1, 0.0% |
| 7. Short (trades, win rate) | 11, 27.3% | 1, 0.0% |
| 8. False CISD (no HTF tap / no sweep / no FVG) | 150 of 176 shifts (4 / 139 / 59) | 150 of 176 shifts (4 / 139 / 59) |
|    Also skipped: no volume expansion / choppy / no pullback / pair busy | 6 / 0 / 4 / 0 | 6 / 0 / 1 / 0 |
| 9. Signals blocked by BTC filter (bias / spike / correlation) | – | 17 (7 / 10 / 0) |

10. Worst 5 losing trades (run B)

| Pair | Entry time (UTC) | Side | Entry | SL | Exit | Exit time (UTC) | Result | Reason |
|---|---|---|---|---|---|---|---|---|
| LINKUSDT | 2026-07-26 13:15 | SHORT | 8.4295 | 8.495 | 8.495 | 2026-07-26 14:00 | -1.13R | Stop Loss hit before the 1:1.5 partial |
| LINKUSDT | 2026-10-16 14:45 | LONG | 12.588 | 12.486 | 12.486 | 2026-10-16 15:00 | -1.12R | Stop Loss hit before the 1:1.5 partial |

## NEARUSDT

| Metric | A: without BTC filter | B: with BTC filter |
|---|---|---|
| 1. Signals / trades filled | 10 / 7 | 4 / 1 |
| 2. Wins / Losses / Win rate | 3 / 4 / 42.9% | 1 / 0 / 100.0% |
|    Full target / partial + breakeven / Stop Loss | 2 / 1 / 4 | 0 / 1 / 0 |
| 3. Profit factor (after costs) | 0.97 | n/a |
| 4. Expectancy (after costs); total | -0.02R; -0.12R | +0.70R; +0.70R |
| 5. Max drawdown (1% risk per trade) | 4.18% | 0.00% |
| 6. Average R:R planned; realised | 1:2 final (1:1.75 with the partial); 1:1.30 | 1:2 final (1:1.75 with the partial); n/a |
| 7. Long (trades, win rate) | 4, 50.0% | 1, 100.0% |
| 7. Short (trades, win rate) | 3, 33.3% | 0, n/a |
| 8. False CISD (no HTF tap / no sweep / no FVG) | 126 of 138 shifts (4 / 119 / 54) | 126 of 138 shifts (4 / 119 / 54) |
|    Also skipped: no volume expansion / choppy / no pullback / pair busy | 2 / 0 / 3 / 0 | 2 / 0 / 3 / 0 |
| 9. Signals blocked by BTC filter (bias / spike / correlation) | – | 6 (3 / 3 / 0) |

10. Worst 5 losing trades (run B)

No losing trades.

## PENGUUSDT

| Metric | A: without BTC filter | B: with BTC filter |
|---|---|---|
| 1. Signals / trades filled | 24 / 18 | 7 / 5 |
| 2. Wins / Losses / Win rate | 8 / 10 / 44.4% | 4 / 1 / 80.0% |
|    Full target / partial + breakeven / Stop Loss | 6 / 2 / 10 | 2 / 2 / 1 |
| 3. Profit factor (after costs) | 1.07 | 4.60 |
| 4. Expectancy (after costs); total | +0.04R; +0.72R | +0.76R; +3.80R |
| 5. Max drawdown (1% risk per trade) | 4.33% | 1.06% |
| 6. Average R:R planned; realised | 1:2 final (1:1.75 with the partial); 1:1.33 | 1:2 final (1:1.75 with the partial); 1:1.15 |
| 7. Long (trades, win rate) | 4, 0.0% | 0, n/a |
| 7. Short (trades, win rate) | 14, 57.1% | 5, 80.0% |
| 8. False CISD (no HTF tap / no sweep / no FVG) | 144 of 178 shifts (4 / 138 / 66) | 144 of 178 shifts (4 / 138 / 66) |
|    Also skipped: no volume expansion / choppy / no pullback / pair busy | 10 / 0 / 6 / 0 | 10 / 0 / 2 / 0 |
| 9. Signals blocked by BTC filter (bias / spike / correlation) | – | 17 (4 / 13 / 0) |

10. Worst 5 losing trades (run B)

| Pair | Entry time (UTC) | Side | Entry | SL | Exit | Exit time (UTC) | Result | Reason |
|---|---|---|---|---|---|---|---|---|
| PENGUUSDT | 2026-10-30 13:45 | SHORT | 0.007194 | 0.00732501 | 0.00732501 | 2026-10-30 15:00 | -1.06R | Stop Loss hit before the 1:1.5 partial |

## AISHBUSDT

DATA NOT AVAILABLE (the exchange does not list this pair). Skipped.

## ETHUSDT

| Metric | A: without BTC filter | B: with BTC filter |
|---|---|---|
| 1. Signals / trades filled | 21 / 12 | 7 / 4 |
| 2. Wins / Losses / Win rate | 6 / 6 / 50.0% | 1 / 3 / 25.0% |
|    Full target / partial + breakeven / Stop Loss | 3 / 3 / 6 | 1 / 0 / 3 |
| 3. Profit factor (after costs) | 1.01 | 0.48 |
| 4. Expectancy (after costs); total | +0.00R; +0.06R | -0.46R; -1.82R |
| 5. Max drawdown (1% risk per trade) | 4.93% | 3.50% |
| 6. Average R:R planned; realised | 1:2 final (1:1.75 with the partial); 1:1.01 | 1:2 final (1:1.75 with the partial); 1:1.45 |
| 7. Long (trades, win rate) | 3, 66.7% | 1, 0.0% |
| 7. Short (trades, win rate) | 9, 44.4% | 3, 33.3% |
| 8. False CISD (no HTF tap / no sweep / no FVG) | 148 of 173 shifts (2 / 140 / 68) | 148 of 173 shifts (2 / 140 / 68) |
|    Also skipped: no volume expansion / choppy / no pullback / pair busy | 4 / 0 / 9 / 0 | 4 / 0 / 3 / 0 |
| 9. Signals blocked by BTC filter (bias / spike / correlation) | – | 14 (3 / 11 / 0) |

10. Worst 5 losing trades (run B)

| Pair | Entry time (UTC) | Side | Entry | SL | Exit | Exit time (UTC) | Result | Reason |
|---|---|---|---|---|---|---|---|---|
| ETHUSDT | 2026-10-31 13:30 | SHORT | 2248.59 | 2254.8 | 2254.8 | 2026-10-31 17:45 | -1.36R | Stop Loss hit before the 1:1.5 partial |
| ETHUSDT | 2026-08-26 14:00 | LONG | 2453.94 | 2432.93 | 2432.93 | 2026-08-26 15:00 | -1.12R | Stop Loss hit before the 1:1.5 partial |
| ETHUSDT | 2026-08-20 12:30 | SHORT | 2283.15 | 2320.36 | 2320.36 | 2026-08-20 15:30 | -1.06R | Stop Loss hit before the 1:1.5 partial |

## SOLUSDT

| Metric | A: without BTC filter | B: with BTC filter |
|---|---|---|
| 1. Signals / trades filled | 19 / 15 | 3 / 3 |
| 2. Wins / Losses / Win rate | 8 / 7 / 53.3% | 2 / 1 / 66.7% |
|    Full target / partial + breakeven / Stop Loss | 8 / 0 / 7 | 2 / 0 / 1 |
| 3. Profit factor (after costs) | 1.68 | 3.16 |
| 4. Expectancy (after costs); total | +0.37R; +5.52R | +0.78R; +2.33R |
| 5. Max drawdown (1% risk per trade) | 2.90% | 1.08% |
| 6. Average R:R planned; realised | 1:2 final (1:1.75 with the partial); 1:1.47 | 1:2 final (1:1.75 with the partial); 1:1.58 |
| 7. Long (trades, win rate) | 5, 60.0% | 0, n/a |
| 7. Short (trades, win rate) | 10, 50.0% | 3, 66.7% |
| 8. False CISD (no HTF tap / no sweep / no FVG) | 148 of 170 shifts (1 / 136 / 77) | 148 of 170 shifts (1 / 136 / 77) |
|    Also skipped: no volume expansion / choppy / no pullback / pair busy | 3 / 0 / 3 / 1 | 3 / 0 / 0 / 0 |
| 9. Signals blocked by BTC filter (bias / spike / correlation) | – | 16 (6 / 10 / 0) |

10. Worst 5 losing trades (run B)

| Pair | Entry time (UTC) | Side | Entry | SL | Exit | Exit time (UTC) | Result | Reason |
|---|---|---|---|---|---|---|---|---|
| SOLUSDT | 2026-08-20 12:45 | SHORT | 87.085 | 88.1715 | 88.1715 | 2026-08-21 00:15 | -1.08R | Stop Loss hit before the 1:1.5 partial |

## AVAXUSDT

| Metric | A: without BTC filter | B: with BTC filter |
|---|---|---|
| 1. Signals / trades filled | 13 / 10 | 3 / 2 |
| 2. Wins / Losses / Win rate | 3 / 7 / 30.0% | 0 / 2 / 0.0% |
|    Full target / partial + breakeven / Stop Loss | 3 / 0 / 7 | 0 / 0 / 2 |
| 3. Profit factor (after costs) | 0.66 | 0.00 |
| 4. Expectancy (after costs); total | -0.26R; -2.60R | -1.10R; -2.20R |
| 5. Max drawdown (1% risk per trade) | 3.74% | 2.19% |
| 6. Average R:R planned; realised | 1:2 final (1:1.75 with the partial); 1:1.55 | 1:2 final (1:1.75 with the partial); n/a |
| 7. Long (trades, win rate) | 1, 0.0% | 0, n/a |
| 7. Short (trades, win rate) | 9, 33.3% | 2, 0.0% |
| 8. False CISD (no HTF tap / no sweep / no FVG) | 137 of 156 shifts (3 / 133 / 56) | 137 of 156 shifts (3 / 133 / 56) |
|    Also skipped: no volume expansion / choppy / no pullback / pair busy | 6 / 0 / 2 / 1 | 6 / 0 / 1 / 0 |
| 9. Signals blocked by BTC filter (bias / spike / correlation) | – | 10 (3 / 7 / 0) |

10. Worst 5 losing trades (run B)

| Pair | Entry time (UTC) | Side | Entry | SL | Exit | Exit time (UTC) | Result | Reason |
|---|---|---|---|---|---|---|---|---|
| AVAXUSDT | 2026-07-28 15:00 | SHORT | 6.457 | 6.50225 | 6.50225 | 2026-07-28 15:15 | -1.14R | Stop Loss hit before the 1:1.5 partial |
| AVAXUSDT | 2026-10-09 13:00 | SHORT | 10.3085 | 10.5038 | 10.5038 | 2026-10-10 04:45 | -1.05R | Stop Loss hit before the 1:1.5 partial |

## DOGEUSDT

| Metric | A: without BTC filter | B: with BTC filter |
|---|---|---|
| 1. Signals / trades filled | 13 / 8 | 4 / 4 |
| 2. Wins / Losses / Win rate | 5 / 3 / 62.5% | 3 / 1 / 75.0% |
|    Full target / partial + breakeven / Stop Loss | 4 / 1 / 3 | 2 / 1 / 1 |
| 3. Profit factor (after costs) | 2.23 | 3.48 |
| 4. Expectancy (after costs); total | +0.52R; +4.12R | +0.73R; +2.91R |
| 5. Max drawdown (1% risk per trade) | 2.24% | 1.17% |
| 6. Average R:R planned; realised | 1:2 final (1:1.75 with the partial); 1:1.34 | 1:2 final (1:1.75 with the partial); 1:1.16 |
| 7. Long (trades, win rate) | 1, 0.0% | 0, n/a |
| 7. Short (trades, win rate) | 7, 71.4% | 4, 75.0% |
| 8. False CISD (no HTF tap / no sweep / no FVG) | 153 of 169 shifts (2 / 147 / 70) | 153 of 169 shifts (2 / 147 / 70) |
|    Also skipped: no volume expansion / choppy / no pullback / pair busy | 2 / 1 / 5 / 0 | 2 / 1 / 0 / 0 |
| 9. Signals blocked by BTC filter (bias / spike / correlation) | – | 9 (3 / 6 / 0) |

10. Worst 5 losing trades (run B)

| Pair | Entry time (UTC) | Side | Entry | SL | Exit | Exit time (UTC) | Result | Reason |
|---|---|---|---|---|---|---|---|---|
| DOGEUSDT | 2026-10-15 15:00 | SHORT | 0.080275 | 0.0807432 | 0.0807432 | 2026-10-15 15:15 | -1.17R | Stop Loss hit before the 1:1.5 partial |

## SUIUSDT

| Metric | A: without BTC filter | B: with BTC filter |
|---|---|---|
| 1. Signals / trades filled | 14 / 10 | 5 / 3 |
| 2. Wins / Losses / Win rate | 7 / 3 / 70.0% | 3 / 0 / 100.0% |
|    Full target / partial + breakeven / Stop Loss | 5 / 2 / 3 | 3 / 0 / 0 |
| 3. Profit factor (after costs) | 3.01 | n/a |
| 4. Expectancy (after costs); total | +0.66R; +6.62R | +1.71R; +5.12R |
| 5. Max drawdown (1% risk per trade) | 2.17% | 0.00% |
| 6. Average R:R planned; realised | 1:2 final (1:1.75 with the partial); 1:1.29 | 1:2 final (1:1.75 with the partial); n/a |
| 7. Long (trades, win rate) | 2, 100.0% | 1, 100.0% |
| 7. Short (trades, win rate) | 8, 62.5% | 2, 100.0% |
| 8. False CISD (no HTF tap / no sweep / no FVG) | 148 of 169 shifts (0 / 139 / 58) | 148 of 169 shifts (0 / 139 / 58) |
|    Also skipped: no volume expansion / choppy / no pullback / pair busy | 7 / 0 / 4 / 0 | 7 / 0 / 2 / 0 |
| 9. Signals blocked by BTC filter (bias / spike / correlation) | – | 9 (2 / 7 / 0) |

10. Worst 5 losing trades (run B)

No losing trades.

## APTUSDT

| Metric | A: without BTC filter | B: with BTC filter |
|---|---|---|
| 1. Signals / trades filled | 9 / 8 | 2 / 2 |
| 2. Wins / Losses / Win rate | 3 / 5 / 37.5% | 2 / 0 / 100.0% |
|    Full target / partial + breakeven / Stop Loss | 2 / 1 / 5 | 1 / 1 / 0 |
| 3. Profit factor (after costs) | 0.76 | n/a |
| 4. Expectancy (after costs); total | -0.16R; -1.30R | +1.20R; +2.41R |
| 5. Max drawdown (1% risk per trade) | 4.28% | 0.00% |
| 6. Average R:R planned; realised | 1:2 final (1:1.75 with the partial); 1:1.27 | 1:2 final (1:1.75 with the partial); n/a |
| 7. Long (trades, win rate) | 3, 33.3% | 0, n/a |
| 7. Short (trades, win rate) | 5, 40.0% | 2, 100.0% |
| 8. False CISD (no HTF tap / no sweep / no FVG) | 167 of 182 shifts (6 / 157 / 67) | 167 of 182 shifts (6 / 157 / 67) |
|    Also skipped: no volume expansion / choppy / no pullback / pair busy | 6 / 0 / 1 / 0 | 6 / 0 / 0 / 0 |
| 9. Signals blocked by BTC filter (bias / spike / correlation) | – | 7 (3 / 4 / 0) |

10. Worst 5 losing trades (run B)

No losing trades.

## INJUSDT

| Metric | A: without BTC filter | B: with BTC filter |
|---|---|---|
| 1. Signals / trades filled | 16 / 13 | 10 / 8 |
| 2. Wins / Losses / Win rate | 3 / 10 / 23.1% | 1 / 7 / 12.5% |
|    Full target / partial + breakeven / Stop Loss | 2 / 1 / 10 | 0 / 1 / 7 |
| 3. Profit factor (after costs) | 0.38 | 0.09 |
| 4. Expectancy (after costs); total | -0.51R; -6.68R | -0.86R; -6.86R |
| 5. Max drawdown (1% risk per trade) | 6.54% | 7.30% |
| 6. Average R:R planned; realised | 1:2 final (1:1.75 with the partial); 1:1.27 | 1:2 final (1:1.75 with the partial); 1:0.64 |
| 7. Long (trades, win rate) | 5, 40.0% | 3, 33.3% |
| 7. Short (trades, win rate) | 8, 12.5% | 5, 0.0% |
| 8. False CISD (no HTF tap / no sweep / no FVG) | 147 of 168 shifts (1 / 138 / 63) | 147 of 168 shifts (1 / 138 / 63) |
|    Also skipped: no volume expansion / choppy / no pullback / pair busy | 5 / 0 / 3 / 0 | 5 / 0 / 2 / 0 |
| 9. Signals blocked by BTC filter (bias / spike / correlation) | – | 6 (0 / 6 / 0) |

10. Worst 5 losing trades (run B)

| Pair | Entry time (UTC) | Side | Entry | SL | Exit | Exit time (UTC) | Result | Reason |
|---|---|---|---|---|---|---|---|---|
| INJUSDT | 2026-07-13 13:30 | SHORT | 4.7455 | 4.78322 | 4.78322 | 2026-07-13 14:45 | -1.13R | Stop Loss hit before the 1:1.5 partial |
| INJUSDT | 2026-09-27 14:00 | SHORT | 7.8125 | 7.88392 | 7.88392 | 2026-09-27 18:00 | -1.11R | Stop Loss hit before the 1:1.5 partial |
| INJUSDT | 2026-12-18 13:45 | SHORT | 4.703 | 4.75638 | 4.75638 | 2026-12-18 14:30 | -1.09R | Stop Loss hit before the 1:1.5 partial |
| INJUSDT | 2026-07-12 14:45 | SHORT | 4.875 | 4.93075 | 4.93075 | 2026-07-12 15:00 | -1.09R | Stop Loss hit before the 1:1.5 partial |
| INJUSDT | 2026-11-12 16:30 | LONG | 7.423 | 7.26612 | 7.26612 | 2026-11-13 03:45 | -1.05R | Stop Loss hit before the 1:1.5 partial |

## ARBUSDT

| Metric | A: without BTC filter | B: with BTC filter |
|---|---|---|
| 1. Signals / trades filled | 10 / 6 | 3 / 2 |
| 2. Wins / Losses / Win rate | 0 / 6 / 0.0% | 0 / 2 / 0.0% |
|    Full target / partial + breakeven / Stop Loss | 0 / 0 / 6 | 0 / 0 / 2 |
| 3. Profit factor (after costs) | 0.00 | 0.00 |
| 4. Expectancy (after costs); total | -1.14R; -6.83R | -1.16R; -2.31R |
| 5. Max drawdown (1% risk per trade) | 6.64% | 2.30% |
| 6. Average R:R planned; realised | 1:2 final (1:1.75 with the partial); n/a | 1:2 final (1:1.75 with the partial); n/a |
| 7. Long (trades, win rate) | 5, 0.0% | 1, 0.0% |
| 7. Short (trades, win rate) | 1, 0.0% | 1, 0.0% |
| 8. False CISD (no HTF tap / no sweep / no FVG) | 158 of 177 shifts (4 / 149 / 66) | 158 of 177 shifts (4 / 149 / 66) |
|    Also skipped: no volume expansion / choppy / no pullback / pair busy | 9 / 0 / 3 / 1 | 9 / 0 / 1 / 0 |
| 9. Signals blocked by BTC filter (bias / spike / correlation) | – | 7 (1 / 6 / 0) |

10. Worst 5 losing trades (run B)

| Pair | Entry time (UTC) | Side | Entry | SL | Exit | Exit time (UTC) | Result | Reason |
|---|---|---|---|---|---|---|---|---|
| ARBUSDT | 2026-06-27 15:00 | SHORT | 0.075425 | 0.0757902 | 0.0757902 | 2026-06-27 16:00 | -1.21R | Stop Loss hit before the 1:1.5 partial |
| ARBUSDT | 2026-10-23 14:00 | LONG | 0.180375 | 0.178643 | 0.178643 | 2026-10-23 14:15 | -1.10R | Stop Loss hit before the 1:1.5 partial |

## COMBINED

| Metric | A: without BTC filter | B: with BTC filter |
|---|---|---|
| 1. Signals / trades filled | 169 / 123 | 51 / 36 |
| 2. Wins / Losses / Win rate | 52 / 71 / 42.3% | 17 / 19 / 47.2% |
|    Full target / partial + breakeven / Stop Loss | 39 / 13 / 71 | 11 / 6 / 19 |
| 3. Profit factor (after costs) | 0.96 | 1.09 |
| 4. Expectancy (after costs); total | -0.03R; -3.43R | +0.05R; +1.83R |
| 5. Max drawdown (1% risk per trade) | 22.37% | 5.04% |
| 6. Average R:R planned; realised | 1:2 final (1:1.75 with the partial); 1:1.31 | 1:2 final (1:1.75 with the partial); 1:1.21 |
| 7. Long (trades, win rate) | 38, 39.5% | 8, 37.5% |
| 7. Short (trades, win rate) | 85, 43.5% | 28, 50.0% |
| 8. False CISD (no HTF tap / no sweep / no FVG) | 1626 of 1856 shifts (31 / 1535 / 704) | 1626 of 1856 shifts (31 / 1535 / 704) |
|    Also skipped: no volume expansion / choppy / no pullback / pair busy | 60 / 1 / 43 / 3 | 60 / 1 / 15 / 0 |
| 9. Signals blocked by BTC filter (bias / spike / correlation) | – | 118 (35 / 83 / 0) |

10. Worst 5 losing trades (run B)

| Pair | Entry time (UTC) | Side | Entry | SL | Exit | Exit time (UTC) | Result | Reason |
|---|---|---|---|---|---|---|---|---|
| ETHUSDT | 2026-10-31 13:30 | SHORT | 2248.59 | 2254.8 | 2254.8 | 2026-10-31 17:45 | -1.36R | Stop Loss hit before the 1:1.5 partial |
| ARBUSDT | 2026-06-27 15:00 | SHORT | 0.075425 | 0.0757902 | 0.0757902 | 2026-06-27 16:00 | -1.21R | Stop Loss hit before the 1:1.5 partial |
| DOGEUSDT | 2026-10-15 15:00 | SHORT | 0.080275 | 0.0807432 | 0.0807432 | 2026-10-15 15:15 | -1.17R | Stop Loss hit before the 1:1.5 partial |
| AVAXUSDT | 2026-07-28 15:00 | SHORT | 6.457 | 6.50225 | 6.50225 | 2026-07-28 15:15 | -1.14R | Stop Loss hit before the 1:1.5 partial |
| LINKUSDT | 2026-07-26 13:15 | SHORT | 8.4295 | 8.495 | 8.495 | 2026-07-26 14:00 | -1.13R | Stop Loss hit before the 1:1.5 partial |

## A vs B

| | Total trades | Win rate | Profit factor | Expectancy (R) | Max drawdown |
|---|---|---|---|---|---|
| A: without BTC filter | 123 | 42.3% | 0.96 | -0.03R | 22.37% |
| B: with BTC filter | 36 | 47.2% | 1.09 | +0.05R | 5.04% |

## BTC bias breakdown (trades, win rate, total after costs)

| BTC bias at signal | A: without filter | B: with filter |
|---|---|---|
| BULLISH | 27 trades, 14.8%, -20.40R | 2 trades, 50.0%, -0.36R |
| BEARISH | 17 trades, 41.2%, -0.55R | 4 trades, 50.0%, +1.23R |
| NEUTRAL | 79 trades, 51.9%, +17.51R | 30 trades, 46.7%, +0.96R |

## Fixed parameter values used

- ATR14 (15m); swings = 3-candle pivots; equal highs/lows within 0.25 x ATR, searched in the 24 hours before the leg; sweep = a leg candle wicks beyond the level and closes back inside (shift candle also closes inside).
- HTF zone: 4H swing high/low (wick to body) or the 4H candle before a strong 4H candle (body > 1.5 x 20-candle average); live until a 4H close through it (max 30 days); tapped = touched in the last 12 x 4H candles. Fallback: previous day's / week's high or low touched.
- Leg = at least 2 same-colour candles; origin = last opposite-colour candle before it; shift candle = body >= 1.2 x 20-candle average, first close beyond the origin body, at most 4 candles after the leg, inside the London / New York overlap (12:00-16:00 UTC summer, 13:00-17:00 UTC winter).
- Required: volume >= 1.3 x 20-candle average and an FVG in the shift move; choppy = ATR < 0.7 x its 50-candle average.
- Entry: limit at 50% of the origin body or 50% of the FVG (whichever the pullback reaches first), valid 12 candles, touch fills.
- Stop Loss: sweep extreme + 0.1 x ATR. Exit: 50% at 1:1.5, stop to breakeven, rest at exactly 1:2. Win = positive result after costs.
- Costs: maker 0.02% on entry and targets; taker 0.05% + 0.03% slippage on Stop Loss and breakeven stops. SL in the entry candle or with a target in one candle = loss; breakeven and final target in one candle = breakeven.
- BTC filter (at the shift candle close): 4H close vs EMA50 + last two 3-candle 4H swings; spike = a BTC 15m candle range > 2.5 x ATR in the last 4 candles; correlation = 15m returns over 30 days, minimum 0.3.
- 1% risk per trade, compounded, for drawdown; max 1 trade or order per pair.
