# Plan-61 — CISD Reversal Strategy, five variants, 20 coins, 1 January – 18 December 2026 (offline study)

Binance spot USDT pairs · 20 coins (BTC, ETH, SOL, BNB, XRP, DOGE, ADA, AVAX, LINK, NEAR, TRX, DOT, POL, LTC, ATOM, UNI, APT, ARB, OP, SUI) · 1H triggers from 1 January to 18 December 2026 (UTC) · LONG and SHORT · Take Profit 1:10 · break-even win rate 9.09% before costs

Data tested: 20 coins complete, no gaps (168,960 hourly and 10,137,600 one-minute candles; full 1m history was downloaded, not only 24 hours per trigger). No coin or month is missing. No coin had to be swapped.

Costs: "fees" = 0.05% per side; "stressed" = 0.05% fees + 0.03% slippage per side; each converted to R with the trade's own risk.

## 1. Variant comparison

| Variant | Setups | Signals | TP | SL | Unresolved | Win rate | Total R (no fees) | Net R (fees) | Net R (stressed) | Profit factor | Longest losing streak | Average risk % |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A — baseline: exact PDF rules | 115 | 100 | 9 | 91 | 0 | 9.00% | -1.00 | -181.70 | -290.12 | 0.99 | 27 | 0.201% |
| B — baseline + skip SL distance < 0.15% | 115 | 43 | 2 | 41 | 0 | 4.65% | -21.00 | -36.88 | -46.41 | 0.49 | 25 | 0.357% |
| B2 — baseline + skip SL distance < 0.30% | 115 | 18 | 1 | 17 | 0 | 5.56% | -7.00 | -11.04 | -13.47 | 0.59 | 17 | 0.546% |
| C — small body relaxed to < 1.5 x average trend body | 312 | 263 | 24 | 239 | 0 | 9.13% | +1.00 | -398.72 | -638.54 | 1.00 | 36 | 0.179% |
| D — C + skip SL distance < 0.15% | 312 | 113 | 7 | 106 | 0 | 6.19% | -36.00 | -80.68 | -107.49 | 0.66 | 29 | 0.315% |

## 2A. Variant A — baseline: exact PDF rules

Per month (by 1H trigger time; June, July and November in bold):

| Month | Setups | Signals | TP | SL | Unresolved | Win rate | Total R (no fees) | Net R (fees) | Net R (stressed) | Profit factor | Longest losing streak | Average risk % |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| January | 23 | 19 | 3 | 16 | 0 | 15.79% | +14.00 | -5.51 | -17.22 | 1.88 | 7 | 0.151% |
| February | 19 | 17 | 2 | 15 | 0 | 11.76% | +5.00 | -8.78 | -17.05 | 1.33 | 15 | 0.259% |
| March | 8 | 7 | 0 | 7 | 0 | 0.00% | -7.00 | -13.84 | -17.94 | 0.00 | 7 | 0.163% |
| April | 4 | 3 | 0 | 3 | 0 | 0.00% | -3.00 | -6.29 | -8.26 | 0.00 | 3 | 0.165% |
| May | 5 | 5 | 1 | 4 | 0 | 20.00% | +6.00 | -1.16 | -5.45 | 2.50 | 4 | 0.115% |
| **June** | 7 | 5 | 1 | 4 | 0 | 20.00% | +6.00 | -6.06 | -13.30 | 2.50 | 4 | 0.216% |
| **July** | 9 | 9 | 0 | 9 | 0 | 0.00% | -9.00 | -21.92 | -29.66 | 0.00 | 9 | 0.093% |
| August | 5 | 5 | 0 | 5 | 0 | 0.00% | -5.00 | -7.27 | -8.63 | 0.00 | 5 | 0.647% |
| September | 14 | 13 | 1 | 12 | 0 | 7.69% | -2.00 | -87.50 | -138.80 | 0.83 | 11 | 0.175% |
| October | 10 | 9 | 0 | 9 | 0 | 0.00% | -9.00 | -17.88 | -23.20 | 0.00 | 9 | 0.186% |
| **November** | 5 | 3 | 0 | 3 | 0 | 0.00% | -3.00 | -7.23 | -9.77 | 0.00 | 3 | 0.184% |
| December | 6 | 5 | 1 | 4 | 0 | 20.00% | +6.00 | +1.73 | -0.83 | 2.50 | 4 | 0.196% |

| Group | Setups | Signals | TP | SL | Unresolved | Win rate | Total R (no fees) | Net R (fees) | Net R (stressed) | Profit factor | Longest losing streak | Average risk % |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| June + July + November | 21 | 17 | 1 | 16 | 0 | 5.88% | -6.00 | -35.21 | -52.73 | 0.63 | 16 | 0.145% |
| The other nine months | 94 | 83 | 8 | 75 | 0 | 9.64% | +5.00 | -146.49 | -237.39 | 1.07 | 24 | 0.213% |

Per coin (coins with at least one signal):

| Coin | Setups | Signals | TP | SL | Unresolved | Win rate | Total R (no fees) | Net R (fees) | Net R (stressed) | Profit factor | Longest losing streak | Average risk % |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| BTC | 9 | 9 | 1 | 8 | 0 | 11.11% | +2.00 | -18.18 | -30.29 | 1.25 | 5 | 0.104% |
| ETH | 2 | 2 | 1 | 1 | 0 | 50.00% | +9.00 | +6.66 | +5.25 | 10.00 | 1 | 0.098% |
| SOL | 3 | 3 | 0 | 3 | 0 | 0.00% | -3.00 | -8.90 | -12.43 | 0.00 | 3 | 0.067% |
| BNB | 8 | 8 | 2 | 6 | 0 | 25.00% | +14.00 | -69.28 | -119.25 | 3.33 | 3 | 0.081% |
| XRP | 4 | 3 | 0 | 3 | 0 | 0.00% | -3.00 | -4.95 | -6.12 | 0.00 | 3 | 0.184% |
| DOGE | 10 | 9 | 1 | 8 | 0 | 11.11% | +2.00 | -3.03 | -6.05 | 1.25 | 5 | 0.257% |
| ADA | 9 | 7 | 0 | 7 | 0 | 0.00% | -7.00 | -12.07 | -15.10 | 0.00 | 7 | 0.202% |
| AVAX | 7 | 6 | 0 | 6 | 0 | 0.00% | -6.00 | -11.92 | -15.47 | 0.00 | 6 | 0.257% |
| LINK | 6 | 6 | 0 | 6 | 0 | 0.00% | -6.00 | -16.24 | -22.38 | 0.00 | 6 | 0.106% |
| NEAR | 10 | 9 | 1 | 8 | 0 | 11.11% | +2.00 | -2.69 | -5.50 | 1.25 | 8 | 0.301% |
| TRX | 9 | 6 | 1 | 5 | 0 | 16.67% | +5.00 | -6.18 | -12.89 | 2.00 | 4 | 0.079% |
| DOT | 4 | 3 | 0 | 3 | 0 | 0.00% | -3.00 | -4.50 | -5.40 | 0.00 | 3 | 0.231% |
| POL | 5 | 5 | 0 | 5 | 0 | 0.00% | -5.00 | -8.88 | -11.21 | 0.00 | 5 | 0.171% |
| LTC | 4 | 4 | 0 | 4 | 0 | 0.00% | -4.00 | -6.32 | -7.72 | 0.00 | 4 | 0.191% |
| ATOM | 3 | 3 | 0 | 3 | 0 | 0.00% | -3.00 | -5.85 | -7.56 | 0.00 | 3 | 0.131% |
| UNI | 7 | 5 | 0 | 5 | 0 | 0.00% | -5.00 | -6.89 | -8.03 | 0.00 | 5 | 0.361% |
| APT | 3 | 3 | 0 | 3 | 0 | 0.00% | -3.00 | -6.79 | -9.06 | 0.00 | 3 | 0.087% |
| ARB | 2 | 1 | 0 | 1 | 0 | 0.00% | -1.00 | -1.18 | -1.30 | 0.00 | 1 | 0.542% |
| OP | 2 | 1 | 0 | 1 | 0 | 0.00% | -1.00 | -1.35 | -1.56 | 0.00 | 1 | 0.284% |
| SUI | 8 | 7 | 2 | 5 | 0 | 28.57% | +15.00 | +6.84 | +1.95 | 4.00 | 4 | 0.411% |

LONG vs SHORT:

| Direction | Setups | Signals | TP | SL | Unresolved | Win rate | Total R (no fees) | Net R (fees) | Net R (stressed) | Profit factor | Longest losing streak | Average risk % |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| LONG | 53 | 46 | 4 | 42 | 0 | 8.70% | -2.00 | -54.40 | -85.84 | 0.95 | 20 | 0.193% |
| SHORT | 62 | 54 | 5 | 49 | 0 | 9.26% | +1.00 | -127.30 | -204.28 | 1.02 | 13 | 0.208% |

## 2B. Variant B — baseline + skip SL distance < 0.15%

Per month (by 1H trigger time; June, July and November in bold):

| Month | Setups | Signals | TP | SL | Unresolved | Win rate | Total R (no fees) | Net R (fees) | Net R (stressed) | Profit factor | Longest losing streak | Average risk % |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| January | 23 | 6 | 0 | 6 | 0 | 0.00% | -6.00 | -8.46 | -9.94 | 0.00 | 6 | 0.293% |
| February | 19 | 11 | 1 | 10 | 0 | 9.09% | +0.00 | -3.71 | -5.94 | 1.00 | 10 | 0.352% |
| March | 8 | 2 | 0 | 2 | 0 | 0.00% | -2.00 | -2.61 | -2.98 | 0.00 | 2 | 0.346% |
| April | 4 | 1 | 0 | 1 | 0 | 0.00% | -1.00 | -1.28 | -1.45 | 0.00 | 1 | 0.357% |
| May | 5 | 1 | 0 | 1 | 0 | 0.00% | -1.00 | -1.37 | -1.59 | 0.00 | 1 | 0.270% |
| **June** | 7 | 2 | 0 | 2 | 0 | 0.00% | -2.00 | -2.57 | -2.91 | 0.00 | 2 | 0.450% |
| **July** | 9 | 1 | 0 | 1 | 0 | 0.00% | -1.00 | -1.48 | -1.77 | 0.00 | 1 | 0.207% |
| August | 5 | 3 | 0 | 3 | 0 | 0.00% | -3.00 | -3.49 | -3.79 | 0.00 | 3 | 1.002% |
| September | 14 | 7 | 0 | 7 | 0 | 0.00% | -7.00 | -10.22 | -12.14 | 0.00 | 7 | 0.259% |
| October | 10 | 5 | 0 | 5 | 0 | 0.00% | -5.00 | -7.15 | -8.44 | 0.00 | 5 | 0.257% |
| **November** | 5 | 2 | 0 | 2 | 0 | 0.00% | -2.00 | -2.91 | -3.46 | 0.00 | 2 | 0.261% |
| December | 6 | 2 | 1 | 1 | 0 | 50.00% | +9.00 | +8.38 | +8.00 | 10.00 | 1 | 0.326% |

| Group | Setups | Signals | TP | SL | Unresolved | Win rate | Total R (no fees) | Net R (fees) | Net R (stressed) | Profit factor | Longest losing streak | Average risk % |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| June + July + November | 21 | 5 | 0 | 5 | 0 | 0.00% | -5.00 | -6.96 | -8.13 | 0.00 | 5 | 0.326% |
| The other nine months | 94 | 38 | 2 | 36 | 0 | 5.26% | -16.00 | -29.92 | -38.28 | 0.56 | 20 | 0.361% |

Per coin (coins with at least one signal):

| Coin | Setups | Signals | TP | SL | Unresolved | Win rate | Total R (no fees) | Net R (fees) | Net R (stressed) | Profit factor | Longest losing streak | Average risk % |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| BTC | 9 | 2 | 0 | 2 | 0 | 0.00% | -2.00 | -3.00 | -3.59 | 0.00 | 2 | 0.220% |
| XRP | 4 | 1 | 0 | 1 | 0 | 0.00% | -1.00 | -1.33 | -1.53 | 0.00 | 1 | 0.303% |
| DOGE | 10 | 6 | 1 | 5 | 0 | 16.67% | +5.00 | +2.87 | +1.60 | 2.00 | 3 | 0.333% |
| ADA | 9 | 4 | 0 | 4 | 0 | 0.00% | -4.00 | -5.65 | -6.64 | 0.00 | 4 | 0.287% |
| AVAX | 7 | 3 | 0 | 3 | 0 | 0.00% | -3.00 | -3.90 | -4.44 | 0.00 | 3 | 0.426% |
| LINK | 6 | 2 | 0 | 2 | 0 | 0.00% | -2.00 | -2.94 | -3.50 | 0.00 | 2 | 0.213% |
| NEAR | 10 | 7 | 1 | 6 | 0 | 14.29% | +4.00 | +1.81 | +0.50 | 1.67 | 6 | 0.360% |
| TRX | 9 | 1 | 0 | 1 | 0 | 0.00% | -1.00 | -1.64 | -2.02 | 0.00 | 1 | 0.157% |
| DOT | 4 | 2 | 0 | 2 | 0 | 0.00% | -2.00 | -2.72 | -3.15 | 0.00 | 2 | 0.283% |
| POL | 5 | 3 | 0 | 3 | 0 | 0.00% | -3.00 | -4.48 | -5.38 | 0.00 | 3 | 0.219% |
| LTC | 4 | 2 | 0 | 2 | 0 | 0.00% | -2.00 | -2.80 | -3.27 | 0.00 | 2 | 0.252% |
| ATOM | 3 | 1 | 0 | 1 | 0 | 0.00% | -1.00 | -1.49 | -1.78 | 0.00 | 1 | 0.205% |
| UNI | 7 | 5 | 0 | 5 | 0 | 0.00% | -5.00 | -6.89 | -8.03 | 0.00 | 5 | 0.361% |
| ARB | 2 | 1 | 0 | 1 | 0 | 0.00% | -1.00 | -1.18 | -1.30 | 0.00 | 1 | 0.542% |
| OP | 2 | 1 | 0 | 1 | 0 | 0.00% | -1.00 | -1.35 | -1.56 | 0.00 | 1 | 0.284% |
| SUI | 8 | 2 | 0 | 2 | 0 | 0.00% | -2.00 | -2.21 | -2.33 | 0.00 | 2 | 1.251% |

LONG vs SHORT:

| Direction | Setups | Signals | TP | SL | Unresolved | Win rate | Total R (no fees) | Net R (fees) | Net R (stressed) | Profit factor | Longest losing streak | Average risk % |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| LONG | 53 | 17 | 1 | 16 | 0 | 5.88% | -6.00 | -11.19 | -14.31 | 0.63 | 16 | 0.377% |
| SHORT | 62 | 26 | 1 | 25 | 0 | 3.85% | -15.00 | -25.69 | -32.10 | 0.40 | 17 | 0.343% |

## 2B2. Variant B2 — baseline + skip SL distance < 0.30%

Per month (by 1H trigger time; June, July and November in bold):

| Month | Setups | Signals | TP | SL | Unresolved | Win rate | Total R (no fees) | Net R (fees) | Net R (stressed) | Profit factor | Longest losing streak | Average risk % |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| January | 23 | 2 | 0 | 2 | 0 | 0.00% | -2.00 | -2.43 | -2.69 | 0.00 | 2 | 0.469% |
| February | 19 | 5 | 0 | 5 | 0 | 0.00% | -5.00 | -6.15 | -6.84 | 0.00 | 5 | 0.488% |
| March | 8 | 1 | 0 | 1 | 0 | 0.00% | -1.00 | -1.23 | -1.37 | 0.00 | 1 | 0.431% |
| April | 4 | 1 | 0 | 1 | 0 | 0.00% | -1.00 | -1.28 | -1.45 | 0.00 | 1 | 0.357% |
| May | 5 | 0 | 0 | 0 | 0 | – | +0.00 | +0.00 | +0.00 | – | 0 | – |
| **June** | 7 | 1 | 0 | 1 | 0 | 0.00% | -1.00 | -1.15 | -1.24 | 0.00 | 1 | 0.659% |
| **July** | 9 | 0 | 0 | 0 | 0 | – | +0.00 | +0.00 | +0.00 | – | 0 | – |
| August | 5 | 3 | 0 | 3 | 0 | 0.00% | -3.00 | -3.49 | -3.79 | 0.00 | 3 | 1.002% |
| September | 14 | 2 | 0 | 2 | 0 | 0.00% | -2.00 | -2.52 | -2.83 | 0.00 | 2 | 0.421% |
| October | 10 | 1 | 0 | 1 | 0 | 0.00% | -1.00 | -1.24 | -1.38 | 0.00 | 1 | 0.423% |
| **November** | 5 | 1 | 0 | 1 | 0 | 0.00% | -1.00 | -1.27 | -1.44 | 0.00 | 1 | 0.364% |
| December | 6 | 1 | 1 | 0 | 0 | 100.00% | +10.00 | +9.73 | +9.56 | – | 0 | 0.365% |

| Group | Setups | Signals | TP | SL | Unresolved | Win rate | Total R (no fees) | Net R (fees) | Net R (stressed) | Profit factor | Longest losing streak | Average risk % |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| June + July + November | 21 | 2 | 0 | 2 | 0 | 0.00% | -2.00 | -2.43 | -2.68 | 0.00 | 2 | 0.512% |
| The other nine months | 94 | 16 | 1 | 15 | 0 | 6.25% | -5.00 | -8.62 | -10.79 | 0.67 | 15 | 0.550% |

Per coin (coins with at least one signal):

| Coin | Setups | Signals | TP | SL | Unresolved | Win rate | Total R (no fees) | Net R (fees) | Net R (stressed) | Profit factor | Longest losing streak | Average risk % |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| XRP | 4 | 1 | 0 | 1 | 0 | 0.00% | -1.00 | -1.33 | -1.53 | 0.00 | 1 | 0.303% |
| DOGE | 10 | 2 | 0 | 2 | 0 | 0.00% | -2.00 | -2.40 | -2.64 | 0.00 | 2 | 0.517% |
| ADA | 9 | 1 | 0 | 1 | 0 | 0.00% | -1.00 | -1.19 | -1.31 | 0.00 | 1 | 0.513% |
| AVAX | 7 | 2 | 0 | 2 | 0 | 0.00% | -2.00 | -2.42 | -2.67 | 0.00 | 2 | 0.535% |
| NEAR | 10 | 5 | 1 | 4 | 0 | 20.00% | +6.00 | +4.78 | +4.04 | 2.50 | 4 | 0.417% |
| DOT | 4 | 1 | 0 | 1 | 0 | 0.00% | -1.00 | -1.32 | -1.51 | 0.00 | 1 | 0.315% |
| POL | 5 | 1 | 0 | 1 | 0 | 0.00% | -1.00 | -1.32 | -1.52 | 0.00 | 1 | 0.310% |
| UNI | 7 | 2 | 0 | 2 | 0 | 0.00% | -2.00 | -2.45 | -2.72 | 0.00 | 2 | 0.577% |
| ARB | 2 | 1 | 0 | 1 | 0 | 0.00% | -1.00 | -1.18 | -1.30 | 0.00 | 1 | 0.542% |
| SUI | 8 | 2 | 0 | 2 | 0 | 0.00% | -2.00 | -2.21 | -2.33 | 0.00 | 2 | 1.251% |

LONG vs SHORT:

| Direction | Setups | Signals | TP | SL | Unresolved | Win rate | Total R (no fees) | Net R (fees) | Net R (stressed) | Profit factor | Longest losing streak | Average risk % |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| LONG | 53 | 12 | 1 | 11 | 0 | 8.33% | -1.00 | -3.92 | -5.68 | 0.91 | 11 | 0.439% |
| SHORT | 62 | 6 | 0 | 6 | 0 | 0.00% | -6.00 | -7.12 | -7.79 | 0.00 | 6 | 0.760% |

## 2C. Variant C — small body relaxed to < 1.5 x average trend body

Per month (by 1H trigger time; June, July and November in bold):

| Month | Setups | Signals | TP | SL | Unresolved | Win rate | Total R (no fees) | Net R (fees) | Net R (stressed) | Profit factor | Longest losing streak | Average risk % |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| January | 48 | 38 | 4 | 34 | 0 | 10.53% | +6.00 | -37.53 | -63.65 | 1.18 | 14 | 0.148% |
| February | 40 | 33 | 3 | 30 | 0 | 9.09% | +0.00 | -26.10 | -41.76 | 1.00 | 19 | 0.237% |
| March | 25 | 22 | 1 | 21 | 0 | 4.55% | -11.00 | -34.71 | -48.93 | 0.48 | 21 | 0.153% |
| April | 14 | 10 | 0 | 10 | 0 | 0.00% | -10.00 | -21.03 | -27.65 | 0.00 | 10 | 0.136% |
| May | 20 | 19 | 4 | 15 | 0 | 21.05% | +25.00 | -4.48 | -22.17 | 2.67 | 6 | 0.215% |
| **June** | 18 | 15 | 1 | 14 | 0 | 6.67% | -4.00 | -26.70 | -40.33 | 0.71 | 14 | 0.224% |
| **July** | 29 | 20 | 1 | 19 | 0 | 5.00% | -9.00 | -46.49 | -68.99 | 0.53 | 13 | 0.102% |
| August | 15 | 14 | 1 | 13 | 0 | 7.14% | -3.00 | -19.15 | -28.85 | 0.77 | 9 | 0.295% |
| September | 32 | 28 | 3 | 25 | 0 | 10.71% | +5.00 | -97.31 | -158.69 | 1.20 | 17 | 0.172% |
| October | 31 | 28 | 3 | 25 | 0 | 10.71% | +5.00 | -29.00 | -49.39 | 1.20 | 13 | 0.159% |
| **November** | 23 | 20 | 1 | 19 | 0 | 5.00% | -9.00 | -34.84 | -50.35 | 0.53 | 13 | 0.190% |
| December | 17 | 16 | 2 | 14 | 0 | 12.50% | +6.00 | -21.37 | -37.79 | 1.43 | 11 | 0.142% |

| Group | Setups | Signals | TP | SL | Unresolved | Win rate | Total R (no fees) | Net R (fees) | Net R (stressed) | Profit factor | Longest losing streak | Average risk % |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| June + July + November | 70 | 55 | 3 | 52 | 0 | 5.45% | -22.00 | -108.04 | -159.66 | 0.58 | 26 | 0.167% |
| The other nine months | 242 | 208 | 21 | 187 | 0 | 10.10% | +23.00 | -290.68 | -478.88 | 1.12 | 36 | 0.182% |

Per coin (coins with at least one signal):

| Coin | Setups | Signals | TP | SL | Unresolved | Win rate | Total R (no fees) | Net R (fees) | Net R (stressed) | Profit factor | Longest losing streak | Average risk % |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| BTC | 16 | 16 | 2 | 14 | 0 | 12.50% | +6.00 | -27.08 | -46.93 | 1.43 | 7 | 0.119% |
| ETH | 15 | 15 | 1 | 14 | 0 | 6.67% | -4.00 | -26.77 | -40.42 | 0.71 | 13 | 0.162% |
| SOL | 12 | 10 | 0 | 10 | 0 | 0.00% | -10.00 | -31.55 | -44.49 | 0.00 | 10 | 0.128% |
| BNB | 20 | 18 | 3 | 15 | 0 | 16.67% | +15.00 | -85.78 | -146.24 | 2.00 | 6 | 0.120% |
| XRP | 11 | 9 | 2 | 7 | 0 | 22.22% | +13.00 | +5.97 | +1.75 | 2.86 | 5 | 0.196% |
| DOGE | 26 | 20 | 4 | 16 | 0 | 20.00% | +24.00 | -2.46 | -18.33 | 2.50 | 5 | 0.199% |
| ADA | 17 | 14 | 1 | 13 | 0 | 7.14% | -3.00 | -15.88 | -23.62 | 0.77 | 9 | 0.157% |
| AVAX | 22 | 20 | 2 | 18 | 0 | 10.00% | +2.00 | -13.12 | -22.19 | 1.11 | 10 | 0.220% |
| LINK | 13 | 12 | 0 | 12 | 0 | 0.00% | -12.00 | -27.67 | -37.08 | 0.00 | 12 | 0.133% |
| NEAR | 16 | 14 | 1 | 13 | 0 | 7.14% | -3.00 | -10.21 | -14.54 | 0.77 | 13 | 0.302% |
| TRX | 29 | 20 | 1 | 19 | 0 | 5.00% | -9.00 | -53.18 | -79.69 | 0.53 | 15 | 0.069% |
| DOT | 10 | 9 | 0 | 9 | 0 | 0.00% | -9.00 | -16.63 | -21.21 | 0.00 | 9 | 0.159% |
| POL | 12 | 9 | 1 | 8 | 0 | 11.11% | +2.00 | -5.77 | -10.43 | 1.25 | 6 | 0.210% |
| LTC | 20 | 15 | 1 | 14 | 0 | 6.67% | -4.00 | -19.13 | -28.21 | 0.71 | 11 | 0.172% |
| ATOM | 5 | 4 | 0 | 4 | 0 | 0.00% | -4.00 | -7.31 | -9.29 | 0.00 | 4 | 0.153% |
| UNI | 18 | 15 | 2 | 13 | 0 | 13.33% | +7.00 | -8.78 | -18.25 | 1.54 | 9 | 0.186% |
| APT | 13 | 11 | 0 | 11 | 0 | 0.00% | -11.00 | -22.07 | -28.71 | 0.00 | 11 | 0.169% |
| ARB | 7 | 6 | 0 | 6 | 0 | 0.00% | -6.00 | -10.39 | -13.02 | 0.00 | 6 | 0.295% |
| OP | 7 | 6 | 0 | 6 | 0 | 0.00% | -6.00 | -11.52 | -14.84 | 0.00 | 6 | 0.236% |
| SUI | 23 | 20 | 3 | 17 | 0 | 15.00% | +13.00 | -9.38 | -22.81 | 1.76 | 9 | 0.273% |

LONG vs SHORT:

| Direction | Setups | Signals | TP | SL | Unresolved | Win rate | Total R (no fees) | Net R (fees) | Net R (stressed) | Profit factor | Longest losing streak | Average risk % |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| LONG | 145 | 124 | 12 | 112 | 0 | 9.68% | +8.00 | -148.53 | -242.45 | 1.07 | 31 | 0.173% |
| SHORT | 167 | 139 | 12 | 127 | 0 | 8.63% | -7.00 | -250.18 | -396.09 | 0.94 | 25 | 0.185% |

## 2D. Variant D — C + skip SL distance < 0.15%

Per month (by 1H trigger time; June, July and November in bold):

| Month | Setups | Signals | TP | SL | Unresolved | Win rate | Total R (no fees) | Net R (fees) | Net R (stressed) | Profit factor | Longest losing streak | Average risk % |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| January | 48 | 14 | 1 | 13 | 0 | 7.14% | -3.00 | -9.38 | -13.21 | 0.77 | 8 | 0.262% |
| February | 40 | 20 | 1 | 19 | 0 | 5.00% | -9.00 | -16.11 | -20.37 | 0.53 | 18 | 0.331% |
| March | 25 | 8 | 0 | 8 | 0 | 0.00% | -8.00 | -11.40 | -13.44 | 0.00 | 8 | 0.273% |
| April | 14 | 3 | 0 | 3 | 0 | 0.00% | -3.00 | -4.13 | -4.80 | 0.00 | 3 | 0.279% |
| May | 20 | 7 | 1 | 6 | 0 | 14.29% | +4.00 | +2.05 | +0.87 | 1.67 | 3 | 0.450% |
| **June** | 18 | 9 | 0 | 9 | 0 | 0.00% | -9.00 | -12.57 | -14.72 | 0.00 | 9 | 0.334% |
| **July** | 29 | 5 | 0 | 5 | 0 | 0.00% | -5.00 | -7.50 | -8.99 | 0.00 | 5 | 0.205% |
| August | 15 | 5 | 0 | 5 | 0 | 0.00% | -5.00 | -6.43 | -7.28 | 0.00 | 5 | 0.690% |
| September | 32 | 14 | 2 | 12 | 0 | 14.29% | +8.00 | +2.13 | -1.40 | 1.67 | 7 | 0.271% |
| October | 31 | 14 | 0 | 14 | 0 | 0.00% | -14.00 | -20.29 | -24.06 | 0.00 | 14 | 0.241% |
| **November** | 23 | 9 | 1 | 8 | 0 | 11.11% | +2.00 | -1.11 | -2.97 | 1.25 | 8 | 0.342% |
| December | 17 | 5 | 1 | 4 | 0 | 20.00% | +6.00 | +4.05 | +2.88 | 2.50 | 4 | 0.274% |

| Group | Setups | Signals | TP | SL | Unresolved | Win rate | Total R (no fees) | Net R (fees) | Net R (stressed) | Profit factor | Longest losing streak | Average risk % |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| June + July + November | 70 | 23 | 1 | 22 | 0 | 4.35% | -12.00 | -21.17 | -26.68 | 0.45 | 22 | 0.309% |
| The other nine months | 242 | 90 | 6 | 84 | 0 | 6.67% | -24.00 | -59.50 | -80.81 | 0.71 | 23 | 0.316% |

Per coin (coins with at least one signal):

| Coin | Setups | Signals | TP | SL | Unresolved | Win rate | Total R (no fees) | Net R (fees) | Net R (stressed) | Profit factor | Longest losing streak | Average risk % |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| BTC | 16 | 4 | 0 | 4 | 0 | 0.00% | -4.00 | -5.57 | -6.51 | 0.00 | 4 | 0.285% |
| ETH | 15 | 6 | 0 | 6 | 0 | 0.00% | -6.00 | -8.36 | -9.78 | 0.00 | 6 | 0.280% |
| SOL | 12 | 2 | 0 | 2 | 0 | 0.00% | -2.00 | -2.53 | -2.85 | 0.00 | 2 | 0.390% |
| BNB | 20 | 2 | 0 | 2 | 0 | 0.00% | -2.00 | -2.49 | -2.78 | 0.00 | 2 | 0.423% |
| XRP | 11 | 4 | 1 | 3 | 0 | 25.00% | +7.00 | +5.57 | +4.71 | 3.33 | 3 | 0.313% |
| DOGE | 26 | 10 | 2 | 8 | 0 | 20.00% | +12.00 | +8.21 | +5.94 | 2.50 | 4 | 0.317% |
| ADA | 17 | 5 | 0 | 5 | 0 | 0.00% | -5.00 | -7.13 | -8.41 | 0.00 | 5 | 0.271% |
| AVAX | 22 | 12 | 1 | 11 | 0 | 8.33% | -1.00 | -5.57 | -8.30 | 0.91 | 6 | 0.306% |
| LINK | 13 | 6 | 0 | 6 | 0 | 0.00% | -6.00 | -8.90 | -10.63 | 0.00 | 6 | 0.211% |
| NEAR | 16 | 11 | 1 | 10 | 0 | 9.09% | +0.00 | -3.67 | -5.87 | 1.00 | 10 | 0.358% |
| TRX | 29 | 4 | 0 | 4 | 0 | 0.00% | -4.00 | -6.56 | -8.10 | 0.00 | 4 | 0.156% |
| DOT | 10 | 4 | 0 | 4 | 0 | 0.00% | -4.00 | -5.80 | -6.88 | 0.00 | 4 | 0.237% |
| POL | 12 | 6 | 1 | 5 | 0 | 16.67% | +5.00 | +2.15 | +0.44 | 2.00 | 3 | 0.276% |
| LTC | 20 | 7 | 0 | 7 | 0 | 0.00% | -7.00 | -9.75 | -11.40 | 0.00 | 7 | 0.266% |
| ATOM | 5 | 2 | 0 | 2 | 0 | 0.00% | -2.00 | -2.95 | -3.52 | 0.00 | 2 | 0.211% |
| UNI | 18 | 7 | 0 | 7 | 0 | 0.00% | -7.00 | -10.03 | -11.85 | 0.00 | 7 | 0.309% |
| APT | 13 | 6 | 0 | 6 | 0 | 0.00% | -6.00 | -8.57 | -10.11 | 0.00 | 6 | 0.248% |
| ARB | 7 | 3 | 0 | 3 | 0 | 0.00% | -3.00 | -3.64 | -4.03 | 0.00 | 3 | 0.500% |
| OP | 7 | 5 | 0 | 5 | 0 | 0.00% | -5.00 | -7.05 | -8.27 | 0.00 | 5 | 0.278% |
| SUI | 23 | 7 | 1 | 6 | 0 | 14.29% | +4.00 | +1.96 | +0.73 | 1.67 | 3 | 0.631% |

LONG vs SHORT:

| Direction | Setups | Signals | TP | SL | Unresolved | Win rate | Total R (no fees) | Net R (fees) | Net R (stressed) | Profit factor | Longest losing streak | Average risk % |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| LONG | 145 | 47 | 4 | 43 | 0 | 8.51% | -3.00 | -20.18 | -30.48 | 0.93 | 17 | 0.323% |
| SHORT | 167 | 66 | 3 | 63 | 0 | 4.55% | -33.00 | -60.50 | -77.00 | 0.48 | 31 | 0.309% |

## 3. Statistics

| Variant | Trades (closed) | Break-even win rate 1:10 | Win rate | 95% Wilson interval | Verdict |
|---|---|---|---|---|---|
| A | 100 (100) | 9.09% | 9.00% | 4.81% – 16.23% | no edge: negative before and after costs |
| B | 43 (43) | 9.09% | 4.65% | 1.28% – 15.46% | no edge: negative before and after costs |
| B2 | 18 (18) | 9.09% | 5.56% | 0.99% – 25.76% | sample too small to judge |
| C | 263 (263) | 9.09% | 9.13% | 6.21% – 13.22% | edge positive before costs only; not positive after costs |
| D | 113 (113) | 9.09% | 6.19% | 3.03% – 12.24% | no edge: negative before and after costs |

The verdict line uses closed trades (TP + SL): fewer than 30 = "sample too small to judge".

## 4. In-sample check: January–June vs July–December

Variant A:

| Half | Setups | Signals | TP | SL | Unresolved | Win rate | Total R (no fees) | Net R (fees) | Net R (stressed) | Profit factor | Longest losing streak | Average risk % |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| January–June | 66 | 56 | 7 | 49 | 0 | 12.50% | +21.00 | -41.64 | -79.23 | 1.43 | 22 | 0.189% |
| July–December | 49 | 44 | 2 | 42 | 0 | 4.55% | -22.00 | -140.06 | -210.89 | 0.48 | 27 | 0.217% |

Variant B:

| Half | Setups | Signals | TP | SL | Unresolved | Win rate | Total R (no fees) | Net R (fees) | Net R (stressed) | Profit factor | Longest losing streak | Average risk % |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| January–June | 66 | 23 | 1 | 22 | 0 | 4.35% | -12.00 | -20.01 | -24.81 | 0.45 | 16 | 0.341% |
| July–December | 49 | 20 | 1 | 19 | 0 | 5.00% | -9.00 | -16.88 | -21.60 | 0.53 | 19 | 0.374% |

Variant B2:

| Half | Setups | Signals | TP | SL | Unresolved | Win rate | Total R (no fees) | Net R (fees) | Net R (stressed) | Profit factor | Longest losing streak | Average risk % |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| January–June | 66 | 10 | 0 | 10 | 0 | 0.00% | -10.00 | -12.25 | -13.59 | 0.00 | 10 | 0.482% |
| July–December | 49 | 8 | 1 | 7 | 0 | 12.50% | +3.00 | +1.20 | +0.13 | 1.43 | 7 | 0.625% |

Variant C:

| Half | Setups | Signals | TP | SL | Unresolved | Win rate | Total R (no fees) | Net R (fees) | Net R (stressed) | Profit factor | Longest losing streak | Average risk % |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| January–June | 165 | 137 | 13 | 124 | 0 | 9.49% | +6.00 | -150.55 | -244.49 | 1.05 | 36 | 0.187% |
| July–December | 147 | 126 | 11 | 115 | 0 | 8.73% | -5.00 | -248.16 | -394.06 | 0.96 | 22 | 0.171% |

Variant D:

| Half | Setups | Signals | TP | SL | Unresolved | Win rate | Total R (no fees) | Net R (fees) | Net R (stressed) | Profit factor | Longest losing streak | Average risk % |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| January–June | 165 | 61 | 3 | 58 | 0 | 4.92% | -28.00 | -51.54 | -65.66 | 0.52 | 23 | 0.319% |
| July–December | 147 | 52 | 4 | 48 | 0 | 7.69% | -8.00 | -29.14 | -41.82 | 0.83 | 27 | 0.310% |

## 5. Skipped setups and 1H failure reasons

Variant A — setups found but not traded:

| Reason | LONG | SHORT | Total |
|---|---|---|---|
| CANCELLED: price broke the trigger candle | 7 | 8 | 15 |
| **All setups not traded** | 7 | 8 | 15 |

Variant B — setups found but not traded:

| Reason | LONG | SHORT | Total |
|---|---|---|---|
| CANCELLED: price broke the trigger candle | 7 | 8 | 15 |
| SKIPPED: SL distance below 0.15% | 29 | 28 | 57 |
| **All setups not traded** | 36 | 36 | 72 |

Variant B2 — setups found but not traded:

| Reason | LONG | SHORT | Total |
|---|---|---|---|
| CANCELLED: price broke the trigger candle | 7 | 8 | 15 |
| SKIPPED: SL distance below 0.30% | 34 | 48 | 82 |
| **All setups not traded** | 41 | 56 | 97 |

Variant C — setups found but not traded:

| Reason | LONG | SHORT | Total |
|---|---|---|---|
| CANCELLED: price broke the trigger candle | 21 | 28 | 49 |
| **All setups not traded** | 21 | 28 | 49 |

Variant D — setups found but not traded:

| Reason | LONG | SHORT | Total |
|---|---|---|---|
| CANCELLED: price broke the trigger candle | 21 | 28 | 49 |
| SKIPPED: SL distance below 0.15% | 77 | 73 | 150 |
| **All setups not traded** | 98 | 101 | 199 |

Variant A — hourly candles that were not a setup: of 337,920 checks (168,960 hourly candles x 2 directions), 7,102 had 12 or more trend candles in the 16 before them (3,700 downtrend, 3,402 uptrend). 115 became setups; the rest failed at the first check below:

| 1H check that failed (windows with 12+ trend candles only) | Count |
|---|---|
| counter-trend candle with a big body | 5,737 |
| no trigger candle (trend colour or doji) | 544 |
| trigger candle did not close beyond the CISD level | 425 |
| candle before the trigger is not the trend colour | 275 |
| no counter-trend candle in the window (no CISD level) | 6 |

Variant C — hourly candles that were not a setup: of 337,920 checks (168,960 hourly candles x 2 directions), 7,102 had 12 or more trend candles in the 16 before them (3,700 downtrend, 3,402 uptrend). 312 became setups; the rest failed at the first check below:

| 1H check that failed (windows with 12+ trend candles only) | Count |
|---|---|
| counter-trend candle with a big body | 4,062 |
| no trigger candle (trend colour or doji) | 1,236 |
| trigger candle did not close beyond the CISD level | 878 |
| candle before the trigger is not the trend colour | 608 |
| no counter-trend candle in the window (no CISD level) | 6 |

## 6. Trade lists

Variant A — 100 trades: longer than 60, see plan61-trades-A.csv.

Variant B — 43 trades:

| # | Coin | Direction | 1H trigger time (UTC) | Entry time (UTC) | Entry | SL | TP | SL distance % | Result | Exit time (UTC) | R | R after fees | R stressed |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | DOTUSDT | SHORT | 2026-01-01 23:00 | 2026-01-02 00:18 | 1.993 | 1.998 | 1.943 | 0.2509 | SL | 2026-01-02 00:26 | -1.00 | -1.40 | -1.64 |
| 2 | POLUSDT | SHORT | 2026-01-05 23:00 | 2026-01-06 00:32 | 0.1249 | 0.1251 | 0.1229 | 0.1601 | SL | 2026-01-06 00:54 | -1.00 | -1.62 | -2.00 |
| 3 | NEARUSDT | LONG | 2026-01-18 13:00 | 2026-01-18 14:16 | 1.716 | 1.707 | 1.806 | 0.5245 | SL | 2026-01-18 14:38 | -1.00 | -1.19 | -1.31 |
| 4 | DOGEUSDT | LONG | 2026-01-31 21:00 | 2026-01-31 23:07 | 0.1029 | 0.10265 | 0.1054 | 0.2430 | SL | 2026-01-31 23:13 | -1.00 | -1.41 | -1.66 |
| 5 | NEARUSDT | LONG | 2026-01-31 21:00 | 2026-01-31 23:07 | 1.187 | 1.185 | 1.207 | 0.1685 | SL | 2026-01-31 23:12 | -1.00 | -1.59 | -1.95 |
| 6 | NEARUSDT | LONG | 2026-01-31 23:00 | 2026-02-01 00:03 | 1.21 | 1.205 | 1.26 | 0.4132 | SL | 2026-02-01 00:37 | -1.00 | -1.24 | -1.39 |
| 7 | DOTUSDT | LONG | 2026-02-06 01:00 | 2026-02-06 02:01 | 1.269 | 1.265 | 1.309 | 0.3152 | SL | 2026-02-06 02:04 | -1.00 | -1.32 | -1.51 |
| 8 | AVAXUSDT | LONG | 2026-02-06 01:00 | 2026-02-06 02:02 | 8.51 | 8.45 | 9.11 | 0.7051 | SL | 2026-02-06 02:04 | -1.00 | -1.14 | -1.23 |
| 9 | DOGEUSDT | LONG | 2026-02-06 01:00 | 2026-02-06 02:02 | 0.09129 | 0.09074 | 0.09679 | 0.6025 | SL | 2026-02-06 02:04 | -1.00 | -1.17 | -1.27 |
| 10 | ADAUSDT | LONG | 2026-02-06 01:00 | 2026-02-06 05:06 | 0.2535 | 0.2522 | 0.2665 | 0.5128 | SL | 2026-02-06 07:09 | -1.00 | -1.19 | -1.31 |
| 11 | UNIUSDT | SHORT | 2026-02-06 20:00 | 2026-02-06 21:07 | 3.523 | 3.533 | 3.423 | 0.2838 | SL | 2026-02-06 21:19 | -1.00 | -1.35 | -1.56 |
| 12 | LINKUSDT | SHORT | 2026-02-25 20:00 | 2026-02-25 21:30 | 9.39 | 9.41 | 9.19 | 0.2130 | SL | 2026-02-25 21:32 | -1.00 | -1.47 | -1.75 |
| 13 | LTCUSDT | SHORT | 2026-02-25 22:00 | 2026-02-25 23:01 | 57.24 | 57.39 | 55.74 | 0.2621 | SL | 2026-02-25 23:06 | -1.00 | -1.38 | -1.61 |
| 14 | UNIUSDT | SHORT | 2026-02-25 22:00 | 2026-02-25 23:01 | 4.084 | 4.092 | 4.004 | 0.1959 | SL | 2026-02-25 23:07 | -1.00 | -1.51 | -1.82 |
| 15 | XRPUSDT | SHORT | 2026-02-25 22:00 | 2026-02-25 23:01 | 1.4522 | 1.4566 | 1.4082 | 0.3030 | SL | 2026-02-25 23:09 | -1.00 | -1.33 | -1.53 |
| 16 | LINKUSDT | SHORT | 2026-02-25 22:00 | 2026-02-25 23:02 | 9.4 | 9.42 | 9.2 | 0.2128 | SL | 2026-02-25 23:06 | -1.00 | -1.47 | -1.75 |
| 17 | DOGEUSDT | SHORT | 2026-02-25 22:00 | 2026-02-25 23:19 | 0.10234 | 0.10261 | 0.09964 | 0.2638 | TP | 2026-02-25 23:43 | +10.00 | +9.62 | +9.39 |
| 18 | DOGEUSDT | LONG | 2026-03-03 15:00 | 2026-03-03 16:05 | 0.09056 | 0.09017 | 0.09446 | 0.4307 | SL | 2026-03-03 16:43 | -1.00 | -1.23 | -1.37 |
| 19 | ADAUSDT | LONG | 2026-03-03 15:00 | 2026-03-03 16:08 | 0.2675 | 0.2668 | 0.2745 | 0.2617 | SL | 2026-03-03 16:39 | -1.00 | -1.38 | -1.61 |
| 20 | NEARUSDT | SHORT | 2026-04-11 22:00 | 2026-04-11 23:05 | 1.401 | 1.406 | 1.351 | 0.3569 | SL | 2026-04-11 23:24 | -1.00 | -1.28 | -1.45 |
| 21 | NEARUSDT | SHORT | 2026-05-22 11:00 | 2026-05-22 12:01 | 2.225 | 2.231 | 2.165 | 0.2697 | SL | 2026-05-22 12:02 | -1.00 | -1.37 | -1.59 |
| 22 | SUIUSDT | SHORT | 2026-06-07 10:00 | 2026-06-07 12:10 | 0.7431 | 0.748 | 0.6941 | 0.6594 | SL | 2026-06-07 14:03 | -1.00 | -1.15 | -1.24 |
| 23 | LTCUSDT | SHORT | 2026-06-25 10:00 | 2026-06-25 11:07 | 41.41 | 41.51 | 40.41 | 0.2415 | SL | 2026-06-25 11:15 | -1.00 | -1.41 | -1.66 |
| 24 | AVAXUSDT | SHORT | 2026-07-26 03:00 | 2026-07-26 04:10 | 6.756 | 6.77 | 6.616 | 0.2072 | SL | 2026-07-26 04:29 | -1.00 | -1.48 | -1.77 |
| 25 | UNIUSDT | SHORT | 2026-08-22 05:00 | 2026-08-22 06:03 | 4.102 | 4.137 | 3.752 | 0.8532 | SL | 2026-08-22 06:10 | -1.00 | -1.12 | -1.19 |
| 26 | SUIUSDT | SHORT | 2026-08-22 05:00 | 2026-08-22 06:06 | 0.8409 | 0.8564 | 0.6859 | 1.8433 | SL | 2026-08-22 06:39 | -1.00 | -1.05 | -1.09 |
| 27 | POLUSDT | LONG | 2026-08-31 15:00 | 2026-08-31 16:01 | 0.09022 | 0.08994 | 0.09302 | 0.3104 | SL | 2026-08-31 16:04 | -1.00 | -1.32 | -1.52 |
| 28 | ARBUSDT | SHORT | 2026-09-01 06:00 | 2026-09-01 07:05 | 0.1107 | 0.1113 | 0.1047 | 0.5420 | SL | 2026-09-01 07:08 | -1.00 | -1.18 | -1.30 |
| 29 | UNIUSDT | SHORT | 2026-09-12 16:00 | 2026-09-12 17:04 | 6.365 | 6.376 | 6.255 | 0.1728 | SL | 2026-09-12 17:05 | -1.00 | -1.58 | -1.93 |
| 30 | DOGEUSDT | SHORT | 2026-09-18 17:00 | 2026-09-18 18:01 | 0.08742 | 0.08767 | 0.08492 | 0.2860 | SL | 2026-09-18 19:10 | -1.00 | -1.35 | -1.56 |
| 31 | DOGEUSDT | SHORT | 2026-09-21 23:00 | 2026-09-22 00:10 | 0.09971 | 0.09988 | 0.09801 | 0.1705 | SL | 2026-09-22 00:11 | -1.00 | -1.59 | -1.94 |
| 32 | BTCUSDT | SHORT | 2026-09-22 00:00 | 2026-09-22 01:03 | 85787.09 | 85920 | 84457.99 | 0.1549 | SL | 2026-09-22 08:41 | -1.00 | -1.65 | -2.03 |
| 33 | UNIUSDT | LONG | 2026-09-23 22:00 | 2026-09-23 23:06 | 9.304 | 9.276 | 9.584 | 0.3009 | SL | 2026-09-23 23:17 | -1.00 | -1.33 | -1.53 |
| 34 | POLUSDT | SHORT | 2026-09-25 02:00 | 2026-09-25 03:01 | 0.10765 | 0.10785 | 0.10565 | 0.1858 | SL | 2026-09-25 03:07 | -1.00 | -1.54 | -1.86 |
| 35 | ADAUSDT | SHORT | 2026-10-05 11:00 | 2026-10-05 12:02 | 0.2719 | 0.2724 | 0.2669 | 0.1839 | SL | 2026-10-05 12:04 | -1.00 | -1.54 | -1.87 |
| 36 | ATOMUSDT | SHORT | 2026-10-09 10:00 | 2026-10-09 11:03 | 1.947 | 1.951 | 1.907 | 0.2054 | SL | 2026-10-09 11:10 | -1.00 | -1.49 | -1.78 |
| 37 | OPUSDT | SHORT | 2026-10-10 06:00 | 2026-10-10 07:14 | 0.1409 | 0.1413 | 0.1369 | 0.2839 | SL | 2026-10-10 07:16 | -1.00 | -1.35 | -1.56 |
| 38 | NEARUSDT | LONG | 2026-10-13 01:00 | 2026-10-13 02:03 | 5.207 | 5.185 | 5.427 | 0.4225 | SL | 2026-10-13 07:24 | -1.00 | -1.24 | -1.38 |
| 39 | ADAUSDT | LONG | 2026-10-22 21:00 | 2026-10-22 22:06 | 0.2127 | 0.2123 | 0.2167 | 0.1881 | SL | 2026-10-22 22:07 | -1.00 | -1.53 | -1.85 |
| 40 | TRXUSDT | SHORT | 2026-11-02 17:00 | 2026-11-02 18:02 | 0.3179 | 0.3184 | 0.3129 | 0.1573 | SL | 2026-11-02 20:46 | -1.00 | -1.64 | -2.02 |
| 41 | AVAXUSDT | LONG | 2026-11-15 02:00 | 2026-11-15 03:01 | 7.136 | 7.11 | 7.396 | 0.3643 | SL | 2026-11-15 03:32 | -1.00 | -1.27 | -1.44 |
| 42 | BTCUSDT | LONG | 2026-12-05 06:00 | 2026-12-05 07:19 | 45074.91 | 44946.03 | 46363.71 | 0.2859 | SL | 2026-12-05 07:25 | -1.00 | -1.35 | -1.56 |
| 43 | NEARUSDT | LONG | 2026-12-16 18:00 | 2026-12-16 19:50 | 2.189 | 2.181 | 2.269 | 0.3655 | TP | 2026-12-17 01:40 | +10.00 | +9.73 | +9.56 |

Variant B2 — 18 trades:

| # | Coin | Direction | 1H trigger time (UTC) | Entry time (UTC) | Entry | SL | TP | SL distance % | Result | Exit time (UTC) | R | R after fees | R stressed |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | NEARUSDT | LONG | 2026-01-18 13:00 | 2026-01-18 14:16 | 1.716 | 1.707 | 1.806 | 0.5245 | SL | 2026-01-18 14:38 | -1.00 | -1.19 | -1.31 |
| 2 | NEARUSDT | LONG | 2026-01-31 23:00 | 2026-02-01 00:03 | 1.21 | 1.205 | 1.26 | 0.4132 | SL | 2026-02-01 00:37 | -1.00 | -1.24 | -1.39 |
| 3 | DOTUSDT | LONG | 2026-02-06 01:00 | 2026-02-06 02:01 | 1.269 | 1.265 | 1.309 | 0.3152 | SL | 2026-02-06 02:04 | -1.00 | -1.32 | -1.51 |
| 4 | AVAXUSDT | LONG | 2026-02-06 01:00 | 2026-02-06 02:02 | 8.51 | 8.45 | 9.11 | 0.7051 | SL | 2026-02-06 02:04 | -1.00 | -1.14 | -1.23 |
| 5 | DOGEUSDT | LONG | 2026-02-06 01:00 | 2026-02-06 02:02 | 0.09129 | 0.09074 | 0.09679 | 0.6025 | SL | 2026-02-06 02:04 | -1.00 | -1.17 | -1.27 |
| 6 | ADAUSDT | LONG | 2026-02-06 01:00 | 2026-02-06 05:06 | 0.2535 | 0.2522 | 0.2665 | 0.5128 | SL | 2026-02-06 07:09 | -1.00 | -1.19 | -1.31 |
| 7 | XRPUSDT | SHORT | 2026-02-25 22:00 | 2026-02-25 23:01 | 1.4522 | 1.4566 | 1.4082 | 0.3030 | SL | 2026-02-25 23:09 | -1.00 | -1.33 | -1.53 |
| 8 | DOGEUSDT | LONG | 2026-03-03 15:00 | 2026-03-03 16:05 | 0.09056 | 0.09017 | 0.09446 | 0.4307 | SL | 2026-03-03 16:43 | -1.00 | -1.23 | -1.37 |
| 9 | NEARUSDT | SHORT | 2026-04-11 22:00 | 2026-04-11 23:05 | 1.401 | 1.406 | 1.351 | 0.3569 | SL | 2026-04-11 23:24 | -1.00 | -1.28 | -1.45 |
| 10 | SUIUSDT | SHORT | 2026-06-07 10:00 | 2026-06-07 12:10 | 0.7431 | 0.748 | 0.6941 | 0.6594 | SL | 2026-06-07 14:03 | -1.00 | -1.15 | -1.24 |
| 11 | UNIUSDT | SHORT | 2026-08-22 05:00 | 2026-08-22 06:03 | 4.102 | 4.137 | 3.752 | 0.8532 | SL | 2026-08-22 06:10 | -1.00 | -1.12 | -1.19 |
| 12 | SUIUSDT | SHORT | 2026-08-22 05:00 | 2026-08-22 06:06 | 0.8409 | 0.8564 | 0.6859 | 1.8433 | SL | 2026-08-22 06:39 | -1.00 | -1.05 | -1.09 |
| 13 | POLUSDT | LONG | 2026-08-31 15:00 | 2026-08-31 16:01 | 0.09022 | 0.08994 | 0.09302 | 0.3104 | SL | 2026-08-31 16:04 | -1.00 | -1.32 | -1.52 |
| 14 | ARBUSDT | SHORT | 2026-09-01 06:00 | 2026-09-01 07:05 | 0.1107 | 0.1113 | 0.1047 | 0.5420 | SL | 2026-09-01 07:08 | -1.00 | -1.18 | -1.30 |
| 15 | UNIUSDT | LONG | 2026-09-23 22:00 | 2026-09-23 23:06 | 9.304 | 9.276 | 9.584 | 0.3009 | SL | 2026-09-23 23:17 | -1.00 | -1.33 | -1.53 |
| 16 | NEARUSDT | LONG | 2026-10-13 01:00 | 2026-10-13 02:03 | 5.207 | 5.185 | 5.427 | 0.4225 | SL | 2026-10-13 07:24 | -1.00 | -1.24 | -1.38 |
| 17 | AVAXUSDT | LONG | 2026-11-15 02:00 | 2026-11-15 03:01 | 7.136 | 7.11 | 7.396 | 0.3643 | SL | 2026-11-15 03:32 | -1.00 | -1.27 | -1.44 |
| 18 | NEARUSDT | LONG | 2026-12-16 18:00 | 2026-12-16 19:50 | 2.189 | 2.181 | 2.269 | 0.3655 | TP | 2026-12-17 01:40 | +10.00 | +9.73 | +9.56 |

Variant C — 263 trades: longer than 60, see plan61-trades-C.csv.

Variant D — 113 trades: longer than 60, see plan61-trades-D.csv.

## 7. Assumptions

- Everything not listed here is exactly as in Plan-60 (same rule code, research/plan-60/engine.ts): window, candle colour, small-body definition, CISD level, trigger, 1m entry candle and 80% rule, SL / TP, SL-first on ties, cancel on a break of the trigger candle or after 24 hours, no overlapping trades per coin, fee handling.
- Variant A reproduces all 8 Plan-60 trades (same coin, direction, trigger, entry time and result) on the 10 old coins in June, July and November.
- The 10 extra coins are the ones suggested in the brief: TRX, DOT, POL (formerly MATIC), LTC, ATOM, UNI, APT, ARB, OP, SUI.
- Period: a 1H trigger candle may open from 1 January 00:00 to 18 December 23:00 UTC. December 2025 hourly candles are used only as the 16-candle warm-up. Data ends 19 December 00:00 UTC; a setup still waiting then is logged as "DATA END", a trade still open then is "UNRESOLVED" and counts 0R.
- A setup belongs to the month of its 1H trigger candle.
- Variants B, B2, D: the SL distance is |entry − SL| ÷ entry. A trade below the minimum is skipped at its entry candle, logged with that reason, and not retried; it does not block later setups on the coin. The filter is applied before the no-overlap rule.
- Variants C, D: a counter-trend candle passes when its body is strictly below 1.5 x the average trend-candle body of the same 16 candles. Because the 1H rules differ, C and D can find setups that A does not, and the no-overlap rule can then change which trades are taken.
- Costs per closed trade in R: fees = 0.10% of the entry price ÷ risk; stressed = 0.16% of the entry price ÷ risk. Both sides are priced at the entry price. Unresolved trades carry no cost.
- Profit factor = R won ÷ R lost, before costs. Longest losing streak = SL results in a row by entry time within the group shown.
- Wilson interval: 95%, on TP out of closed trades (TP + SL).
- Every one of the 969 setup rows (all variants, traded or not) was re-derived from the raw candles by a separate check.
- Historical counts only. No orders, no account, nothing connected to the live bot.
