# Plan-58 — CISD LONG Only v2, downtrend-window sensitivity study (signals only)

Binance spot · 24 coins · June, July, November 2026 (UTC) · LONG only · Take Profit 1:10 · break-even win rate for 1:10 = 9.09% before fees

## 1. Variant comparison

| Variant | Window rule | Total signals | LONG TP | SL | OPEN | Win rate TP/(TP+SL) | Net R (no fees) | Net R (fee 0.05% per side) | Average risk % | Longest losing streak |
|---|---|---|---|---|---|---|---|---|---|---|
| A-s | 16 candles, >= 12 red, <= 4 green, weak 0.6 / 0.8 | 1 | 0 | 1 | 0 | 0.00% | -1.00 | -1.26 | 0.382% | 1 |
| A-r | 16 candles, >= 12 red, <= 4 green, weak 0.8 / 1.0 | 4 | 0 | 4 | 0 | 0.00% | -4.00 | -6.90 | 0.229% | 4 |
| B-s | 14 candles, >= 10 red, <= 4 green, weak 0.6 / 0.8 | 2 | 0 | 2 | 0 | 0.00% | -2.00 | -2.36 | 0.720% | 2 |
| B-r | 14 candles, >= 10 red, <= 4 green, weak 0.8 / 1.0 | 16 | 1 | 15 | 0 | 6.25% | -5.00 | -14.60 | 0.273% | 11 |
| C-s | 12 candles, >= 8 red, <= 4 green, weak 0.6 / 0.8 | 14 | 1 | 13 | 0 | 7.14% | -3.00 | -11.59 | 0.284% | 9 |
| C-r | 12 candles, >= 8 red, <= 4 green, weak 0.8 / 1.0 | 63 | 5 | 58 | 0 | 7.94% | -8.00 | -51.27 | 0.208% | 27 |
| D-s | 16 candles, >= 10 red, <= 6 green, weak 0.6 / 0.8 | 2 | 0 | 2 | 0 | 0.00% | -2.00 | -3.30 | 0.239% | 2 |
| D-r | 16 candles, >= 10 red, <= 6 green, weak 0.8 / 1.0 | 20 | 0 | 20 | 0 | 0.00% | -20.00 | -34.68 | 0.177% | 20 |

## 2. Each variant by month

| Variant | Month | Total signals | LONG TP | SL | OPEN | Win rate TP/(TP+SL) | Net R (no fees) | Net R (fee 0.05% per side) | Average risk % | Longest losing streak |
|---|---|---|---|---|---|---|---|---|---|---|
| A-s | June | 0 | 0 | 0 | 0 | – | +0.00 | +0.00 | – | 0 |
| A-s | July | 0 | 0 | 0 | 0 | – | +0.00 | +0.00 | – | 0 |
| A-s | November | 1 | 0 | 1 | 0 | 0.00% | -1.00 | -1.26 | 0.382% | 1 |
| A-r | June | 0 | 0 | 0 | 0 | – | +0.00 | +0.00 | – | 0 |
| A-r | July | 2 | 0 | 2 | 0 | 0.00% | -2.00 | -4.37 | 0.085% | 2 |
| A-r | November | 2 | 0 | 2 | 0 | 0.00% | -2.00 | -2.54 | 0.373% | 2 |
| B-s | June | 1 | 0 | 1 | 0 | 0.00% | -1.00 | -1.09 | 1.058% | 1 |
| B-s | July | 0 | 0 | 0 | 0 | – | +0.00 | +0.00 | – | 0 |
| B-s | November | 1 | 0 | 1 | 0 | 0.00% | -1.00 | -1.26 | 0.382% | 1 |
| B-r | June | 1 | 0 | 1 | 0 | 0.00% | -1.00 | -1.09 | 1.058% | 1 |
| B-r | July | 5 | 1 | 4 | 0 | 20.00% | +6.00 | +1.76 | 0.150% | 3 |
| B-r | November | 10 | 0 | 10 | 0 | 0.00% | -10.00 | -15.27 | 0.256% | 10 |
| C-s | June | 5 | 1 | 4 | 0 | 20.00% | +6.00 | +3.90 | 0.377% | 4 |
| C-s | July | 2 | 0 | 2 | 0 | 0.00% | -2.00 | -3.74 | 0.153% | 2 |
| C-s | November | 7 | 0 | 7 | 0 | 0.00% | -7.00 | -11.74 | 0.254% | 7 |
| C-r | June | 13 | 2 | 11 | 0 | 15.38% | +9.00 | +0.96 | 0.250% | 11 |
| C-r | July | 23 | 2 | 21 | 0 | 8.70% | -1.00 | -16.98 | 0.177% | 10 |
| C-r | November | 27 | 1 | 26 | 0 | 3.70% | -16.00 | -35.25 | 0.215% | 24 |
| D-s | June | 0 | 0 | 0 | 0 | – | +0.00 | +0.00 | – | 0 |
| D-s | July | 1 | 0 | 1 | 0 | 0.00% | -1.00 | -2.04 | 0.096% | 1 |
| D-s | November | 1 | 0 | 1 | 0 | 0.00% | -1.00 | -1.26 | 0.382% | 1 |
| D-r | June | 0 | 0 | 0 | 0 | – | +0.00 | +0.00 | – | 0 |
| D-r | July | 13 | 0 | 13 | 0 | 0.00% | -13.00 | -23.76 | 0.149% | 13 |
| D-r | November | 7 | 0 | 7 | 0 | 0.00% | -7.00 | -10.92 | 0.229% | 7 |

## 2. Each variant: June + July versus November

| Variant | Period | Total signals | LONG TP | SL | OPEN | Win rate TP/(TP+SL) | Net R (no fees) | Net R (fee 0.05% per side) | Average risk % | Longest losing streak |
|---|---|---|---|---|---|---|---|---|---|---|
| A-s | June + July | 0 | 0 | 0 | 0 | – | +0.00 | +0.00 | – | 0 |
| A-s | November | 1 | 0 | 1 | 0 | 0.00% | -1.00 | -1.26 | 0.382% | 1 |
| A-r | June + July | 2 | 0 | 2 | 0 | 0.00% | -2.00 | -4.37 | 0.085% | 2 |
| A-r | November | 2 | 0 | 2 | 0 | 0.00% | -2.00 | -2.54 | 0.373% | 2 |
| B-s | June + July | 1 | 0 | 1 | 0 | 0.00% | -1.00 | -1.09 | 1.058% | 1 |
| B-s | November | 1 | 0 | 1 | 0 | 0.00% | -1.00 | -1.26 | 0.382% | 1 |
| B-r | June + July | 6 | 1 | 5 | 0 | 16.67% | +5.00 | +0.67 | 0.301% | 4 |
| B-r | November | 10 | 0 | 10 | 0 | 0.00% | -10.00 | -15.27 | 0.256% | 10 |
| C-s | June + July | 7 | 1 | 6 | 0 | 14.29% | +4.00 | +0.16 | 0.313% | 4 |
| C-s | November | 7 | 0 | 7 | 0 | 0.00% | -7.00 | -11.74 | 0.254% | 7 |
| C-r | June + July | 36 | 4 | 32 | 0 | 11.11% | +8.00 | -16.02 | 0.204% | 11 |
| C-r | November | 27 | 1 | 26 | 0 | 3.70% | -16.00 | -35.25 | 0.215% | 24 |
| D-s | June + July | 1 | 0 | 1 | 0 | 0.00% | -1.00 | -2.04 | 0.096% | 1 |
| D-s | November | 1 | 0 | 1 | 0 | 0.00% | -1.00 | -1.26 | 0.382% | 1 |
| D-r | June + July | 13 | 0 | 13 | 0 | 0.00% | -13.00 | -23.76 | 0.149% | 13 |
| D-r | November | 7 | 0 | 7 | 0 | 0.00% | -7.00 | -10.92 | 0.229% | 7 |

## 3. Signal counts per coin

| Coin | A-s | A-r | B-s | B-r | C-s | C-r | D-s | D-r |
|---|---|---|---|---|---|---|---|---|
| NEARUSDT | 0 | 0 | 0 | 0 | 1 | 2 | 0 | 0 |
| LINKUSDT | 0 | 0 | 0 | 2 | 0 | 3 | 1 | 4 |
| ENAUSDT | 0 | 0 | 0 | 0 | 1 | 4 | 0 | 0 |
| PENGUUSDT | 0 | 0 | 0 | 0 | 1 | 2 | 0 | 1 |
| BTCUSDT | 0 | 0 | 0 | 2 | 1 | 3 | 0 | 1 |
| ETHUSDT | 0 | 0 | 0 | 0 | 1 | 2 | 0 | 1 |
| SOLUSDT | 0 | 1 | 0 | 1 | 1 | 4 | 0 | 1 |
| BNBUSDT | 0 | 0 | 0 | 1 | 0 | 5 | 0 | 2 |
| XRPUSDT | 0 | 0 | 0 | 0 | 1 | 3 | 0 | 0 |
| DOGEUSDT | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| ADAUSDT | 0 | 0 | 0 | 0 | 0 | 2 | 0 | 1 |
| AVAXUSDT | 0 | 1 | 0 | 3 | 2 | 6 | 0 | 3 |
| DOTUSDT | 0 | 0 | 0 | 1 | 1 | 4 | 0 | 1 |
| ATOMUSDT | 0 | 0 | 0 | 0 | 2 | 3 | 0 | 2 |
| ARBUSDT | 0 | 0 | 0 | 0 | 0 | 3 | 0 | 0 |
| OPUSDT | 0 | 0 | 0 | 0 | 0 | 3 | 0 | 0 |
| APTUSDT | 0 | 0 | 0 | 0 | 0 | 1 | 0 | 0 |
| SUIUSDT | 0 | 0 | 0 | 0 | 0 | 1 | 0 | 1 |
| INJUSDT | 0 | 0 | 1 | 1 | 1 | 2 | 0 | 0 |
| FETUSDT | 0 | 0 | 0 | 2 | 0 | 3 | 0 | 0 |
| RUNEUSDT | 1 | 1 | 1 | 1 | 1 | 2 | 1 | 1 |
| TIAUSDT | 0 | 0 | 0 | 0 | 0 | 1 | 0 | 0 |
| SEIUSDT | 0 | 0 | 0 | 0 | 0 | 3 | 0 | 0 |
| AAVEUSDT | 0 | 1 | 0 | 2 | 0 | 1 | 0 | 1 |
| Coins with at least 1 signal | 1 | 4 | 2 | 10 | 12 | 23 | 2 | 13 |
| TOTAL | 1 | 4 | 2 | 16 | 14 | 63 | 2 | 20 |

## 5. Cancelled and ignored setups

| Variant | Valid setups started | Became a signal | Cancelled: no entry in 4 hours | Cancelled: 1H close below CISD level | Cancelled: month ended while waiting | Cancelled total | Ignored setups (another setup/trade active) |
|---|---|---|---|---|---|---|---|
| A-s | 1 | 1 | 0 | 0 | 0 | 0 | 0 |
| A-r | 7 | 4 | 0 | 3 | 0 | 3 | 0 |
| B-s | 3 | 2 | 0 | 1 | 0 | 1 | 0 |
| B-r | 23 | 16 | 0 | 7 | 0 | 7 | 0 |
| C-s | 17 | 14 | 0 | 3 | 0 | 3 | 0 |
| C-r | 76 | 63 | 0 | 13 | 0 | 13 | 0 |
| D-s | 2 | 2 | 0 | 0 | 0 | 0 | 0 |
| D-r | 27 | 20 | 0 | 7 | 0 | 7 | 0 |

## 6. Sanity check

| Variant | 1H candles tested | Windows that passed the downtrend rule | Of those: followed by a valid one-candle CISD | Of those: started a setup | Of those: ignored (coin busy) |
|---|---|---|---|---|---|
| A-s | 52416 | 14 | 1 | 1 | 0 |
| A-r | 52416 | 40 | 7 | 7 | 0 |
| B-s | 52416 | 37 | 3 | 3 | 0 |
| B-r | 52416 | 102 | 23 | 23 | 0 |
| C-s | 52416 | 102 | 17 | 17 | 0 |
| C-r | 52416 | 311 | 76 | 76 | 0 |
| D-s | 52416 | 30 | 2 | 2 | 0 |
| D-r | 52416 | 139 | 27 | 27 | 0 |

## 4. Full signal table

CSV only: `plan58-signals.csv` (122 rows, all variants).

## 7. Assumptions and data notes

- Data: real Binance SPOT candles from data.binance.vision monthly archives (1H and 1m) plus 48 hourly warm-up candles per coin and month from the Binance API. 72 of 72 coin-months loaded: 3,144,960 one-minute candles, 52,416 hourly candles, 3,456 warm-up candles; no gaps, every candle passes the OHLC check. All times are UTC.
- No coin or month was skipped.
- Only the eight variants of the grid were run. Everything except the window parameters (N, R_MIN, G_MAX, WB, WR) is identical to Plan-57; variant A-s was checked to give exactly the Plan-57 engine's signals on every coin and month.
- The variants are not independent samples: a looser window contains most of the stricter variants' setups, so the same trade can appear in several variants.
- June + July versus November is shown as asked. No parameter was chosen from any of these months, so neither period was used to fit anything.
- Each month is run on its own. A CISD candle X must open inside the month (its window may reach into the warm-up), so setup, entry and outcome all lie in that month's data.
- A candle with close = open is neither red nor green. "Lowest low in the last 2 candles" is true when one of the last 2 candles has the lowest low of the window, even if an earlier candle has an equal low.
- 1m watching starts with the first 1m candle after X closes and covers 240 one-minute candles. A 1H close below the CISD level cancels the setup. Expiry or failure is handled before a new candidate closing at the same moment is checked.
- Entry time = the moment the entry candle closes. Exit time = the open time of the 1m candle that touched the level. "Touch" = Low <= SL, High >= TP; both in one 1m candle = SL.
- "No lower wick" = the entry candle's Low equals its Open; then the previous 1m candle's Low is the SL (81 of 122 signal rows). A strong candle with R <= 0 is skipped and the setup keeps waiting: 1 cases.
- Fees: fee_R = 0.10% x Entry / R, subtracted from every closed trade. OPEN trades stay at 0. No slippage. TP prices are Entry + 10 x R exactly, not rounded to the exchange price step.
- Longest losing streak counts SL results in a row by entry time across all coins; an OPEN trade neither adds to nor ends a streak.
- "1H candles tested" = every hourly candle that opens inside a loaded month. "Cancelled: month ended while waiting" = a setup found in the last hour of the month or still waiting when the month's data ends.
- Every one of the 122 signal rows was re-derived from the raw candles by a separate check (window, CISD candle, first entry candle, SL/TP, outcome).
- Historical signal counts only. No orders, no account. No variant is ranked or recommended.
