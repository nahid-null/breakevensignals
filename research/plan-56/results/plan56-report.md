# Plan-56 — CISD 1H + 1m strategy, signals-only backtest

Binance spot · NEARUSDT, LINKUSDT, ENAUSDT, PENGUUSDT · June, July, November 2026 (UTC) · Take Profit 1:10

## Overall summary

|  | Run A (no minimum SL) | Run B (SL distance >= 0.15%) |
|---|---|---|
| Total signals | 41 | 29 |
| LONG / SHORT | 22 / 19 | 13 / 16 |
| Total TP hits | 7 | 5 |
| Total SL hits | 34 | 24 |
| OPEN at month end | 0 | 0 |
| Overall win rate TP/(TP+SL) | 17.07% | 17.24% |
| Break-even win rate for 1:10 | 9.09% | 9.09% |
| Total net R without fees | +36.00 | +26.00 |
| Total net R with fees (0.05% per side) | +11.69 | +16.08 |
| Average risk % (SL distance) | 0.282% | 0.358% |
| Longest losing streak (all coins, by entry time) | 19 | 11 |

## Run A — no minimum SL filter (main result)

### Summary per coin per month

| Coin | Month | Total signals | LONG | SHORT | TP hits | SL hits | OPEN | Win rate | Net R | Net R after fees | Average risk % | Longest losing streak |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| NEARUSDT | June | 0 | 0 | 0 | 0 | 0 | 0 | – | +0.00 | +0.00 | – | 0 |
| NEARUSDT | July | 2 | 2 | 0 | 0 | 2 | 0 | 0.0% | -2.00 | -3.37 | 0.180% | 2 |
| NEARUSDT | November | 4 | 2 | 2 | 0 | 4 | 0 | 0.0% | -4.00 | -5.22 | 0.357% | 4 |
| NEARUSDT | All 3 months | 6 | 4 | 2 | 0 | 6 | 0 | 0.0% | -6.00 | -8.59 | 0.298% | 6 |
| LINKUSDT | June | 3 | 2 | 1 | 1 | 2 | 0 | 33.3% | +8.00 | +3.72 | 0.093% | 1 |
| LINKUSDT | July | 5 | 2 | 3 | 0 | 5 | 0 | 0.0% | -5.00 | -8.62 | 0.140% | 5 |
| LINKUSDT | November | 3 | 2 | 1 | 0 | 3 | 0 | 0.0% | -3.00 | -5.12 | 0.287% | 3 |
| LINKUSDT | All 3 months | 11 | 6 | 5 | 1 | 10 | 0 | 9.1% | +0.00 | -10.03 | 0.167% | 9 |
| ENAUSDT | June | 3 | 2 | 1 | 1 | 2 | 0 | 33.3% | +8.00 | +7.31 | 0.456% | 2 |
| ENAUSDT | July | 1 | 0 | 1 | 0 | 1 | 0 | 0.0% | -1.00 | -1.43 | 0.231% | 1 |
| ENAUSDT | November | 10 | 6 | 4 | 2 | 8 | 0 | 20.0% | +12.00 | +7.57 | 0.358% | 6 |
| ENAUSDT | All 3 months | 14 | 8 | 6 | 3 | 11 | 0 | 21.4% | +19.00 | +13.45 | 0.370% | 7 |
| PENGUUSDT | June | 1 | 1 | 0 | 1 | 0 | 0 | 100.0% | +10.00 | +8.91 | 0.092% | 0 |
| PENGUUSDT | July | 3 | 1 | 2 | 0 | 3 | 0 | 0.0% | -3.00 | -4.39 | 0.225% | 3 |
| PENGUUSDT | November | 6 | 2 | 4 | 2 | 4 | 0 | 33.3% | +16.00 | +12.33 | 0.333% | 3 |
| PENGUUSDT | All 3 months | 10 | 4 | 6 | 3 | 7 | 0 | 30.0% | +23.00 | +16.85 | 0.276% | 4 |
| ALL COINS | June | 7 | 5 | 2 | 3 | 4 | 0 | 42.9% | +26.00 | +19.94 | 0.248% | 2 |
| ALL COINS | July | 11 | 5 | 6 | 0 | 11 | 0 | 0.0% | -11.00 | -17.81 | 0.179% | 11 |
| ALL COINS | November | 23 | 12 | 11 | 4 | 19 | 0 | 17.4% | +21.00 | +9.56 | 0.342% | 7 |
| ALL COINS | All 3 months | 41 | 22 | 19 | 7 | 34 | 0 | 17.1% | +36.00 | +11.69 | 0.282% | 19 |

### Setups detected, cancelled and ignored

| Coin | Month | Setups detected | Became a signal | Cancelled: no entry in 4 hours | Cancelled: 1H close back beyond CISD level | Cancelled: month ended while waiting | Cancelled total | Ignored setups (coin busy) |
|---|---|---|---|---|---|---|---|---|
| NEARUSDT | June | 1 | 0 | 0 | 1 | 0 | 1 | 0 |
| NEARUSDT | July | 2 | 2 | 0 | 0 | 0 | 0 | 0 |
| NEARUSDT | November | 4 | 4 | 0 | 0 | 0 | 0 | 0 |
| LINKUSDT | June | 3 | 3 | 0 | 0 | 0 | 0 | 0 |
| LINKUSDT | July | 6 | 5 | 0 | 1 | 0 | 1 | 0 |
| LINKUSDT | November | 3 | 3 | 0 | 0 | 0 | 0 | 0 |
| ENAUSDT | June | 4 | 3 | 0 | 1 | 0 | 1 | 0 |
| ENAUSDT | July | 2 | 1 | 0 | 1 | 0 | 1 | 0 |
| ENAUSDT | November | 10 | 10 | 0 | 0 | 0 | 0 | 0 |
| PENGUUSDT | June | 2 | 1 | 0 | 1 | 0 | 1 | 0 |
| PENGUUSDT | July | 3 | 3 | 0 | 0 | 0 | 0 | 0 |
| PENGUUSDT | November | 7 | 6 | 0 | 1 | 0 | 1 | 0 |
| ALL COINS | All 3 months | 47 | 41 | 0 | 6 | 0 | 6 | 0 |

## Run B — SL distance at least 0.15% of entry

### Summary per coin per month

| Coin | Month | Total signals | LONG | SHORT | TP hits | SL hits | OPEN | Win rate | Net R | Net R after fees | Average risk % | Longest losing streak |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| NEARUSDT | June | 0 | 0 | 0 | 0 | 0 | 0 | – | +0.00 | +0.00 | – | 0 |
| NEARUSDT | July | 1 | 1 | 0 | 0 | 1 | 0 | 0.0% | -1.00 | -1.39 | 0.258% | 1 |
| NEARUSDT | November | 4 | 2 | 2 | 0 | 4 | 0 | 0.0% | -4.00 | -5.22 | 0.357% | 4 |
| NEARUSDT | All 3 months | 5 | 3 | 2 | 0 | 5 | 0 | 0.0% | -5.00 | -6.61 | 0.337% | 5 |
| LINKUSDT | June | 0 | 0 | 0 | 0 | 0 | 0 | – | +0.00 | +0.00 | – | 0 |
| LINKUSDT | July | 2 | 0 | 2 | 0 | 2 | 0 | 0.0% | -2.00 | -3.27 | 0.157% | 2 |
| LINKUSDT | November | 1 | 1 | 0 | 0 | 1 | 0 | 0.0% | -1.00 | -1.16 | 0.634% | 1 |
| LINKUSDT | All 3 months | 3 | 1 | 2 | 0 | 3 | 0 | 0.0% | -3.00 | -4.43 | 0.316% | 3 |
| ENAUSDT | June | 3 | 2 | 1 | 1 | 2 | 0 | 33.3% | +8.00 | +7.31 | 0.456% | 2 |
| ENAUSDT | July | 1 | 0 | 1 | 0 | 1 | 0 | 0.0% | -1.00 | -1.43 | 0.231% | 1 |
| ENAUSDT | November | 9 | 5 | 4 | 2 | 7 | 0 | 22.2% | +13.00 | +10.16 | 0.390% | 5 |
| ENAUSDT | All 3 months | 13 | 7 | 6 | 3 | 10 | 0 | 23.1% | +20.00 | +16.04 | 0.393% | 6 |
| PENGUUSDT | June | 0 | 0 | 0 | 0 | 0 | 0 | – | +0.00 | +0.00 | – | 0 |
| PENGUUSDT | July | 3 | 1 | 2 | 0 | 3 | 0 | 0.0% | -3.00 | -4.39 | 0.225% | 3 |
| PENGUUSDT | November | 5 | 1 | 4 | 2 | 3 | 0 | 40.0% | +17.00 | +15.48 | 0.390% | 3 |
| PENGUUSDT | All 3 months | 8 | 2 | 6 | 2 | 6 | 0 | 25.0% | +14.00 | +11.09 | 0.328% | 3 |
| ALL COINS | June | 3 | 2 | 1 | 1 | 2 | 0 | 33.3% | +8.00 | +7.31 | 0.456% | 2 |
| ALL COINS | July | 7 | 2 | 5 | 0 | 7 | 0 | 0.0% | -7.00 | -10.48 | 0.211% | 7 |
| ALL COINS | November | 19 | 9 | 10 | 4 | 15 | 0 | 21.1% | +25.00 | +19.26 | 0.396% | 4 |
| ALL COINS | All 3 months | 29 | 13 | 16 | 5 | 24 | 0 | 17.2% | +26.00 | +16.08 | 0.358% | 11 |

### Setups detected, cancelled and ignored

| Coin | Month | Setups detected | Became a signal | Cancelled: no entry in 4 hours | Cancelled: 1H close back beyond CISD level | Cancelled: month ended while waiting | Cancelled total | Skipped: SL distance under 0.15% | Ignored setups (coin busy) |
|---|---|---|---|---|---|---|---|---|---|
| NEARUSDT | June | 1 | 0 | 0 | 1 | 0 | 1 | 0 | 0 |
| NEARUSDT | July | 2 | 1 | 0 | 0 | 0 | 0 | 1 | 0 |
| NEARUSDT | November | 4 | 4 | 0 | 0 | 0 | 0 | 0 | 0 |
| LINKUSDT | June | 3 | 0 | 0 | 0 | 0 | 0 | 3 | 0 |
| LINKUSDT | July | 6 | 2 | 0 | 1 | 0 | 1 | 3 | 0 |
| LINKUSDT | November | 3 | 1 | 0 | 0 | 0 | 0 | 2 | 0 |
| ENAUSDT | June | 4 | 3 | 0 | 1 | 0 | 1 | 0 | 0 |
| ENAUSDT | July | 2 | 1 | 0 | 1 | 0 | 1 | 0 | 0 |
| ENAUSDT | November | 10 | 9 | 0 | 0 | 0 | 0 | 1 | 0 |
| PENGUUSDT | June | 2 | 0 | 0 | 1 | 0 | 1 | 1 | 0 |
| PENGUUSDT | July | 3 | 3 | 0 | 0 | 0 | 0 | 0 | 0 |
| PENGUUSDT | November | 7 | 5 | 0 | 1 | 0 | 1 | 1 | 0 |
| ALL COINS | All 3 months | 47 | 29 | 0 | 6 | 0 | 6 | 12 | 0 |

### Effect of the 0.15% minimum SL filter

| Coin | Month | Run A signals | Run A signals removed (SL distance under 0.15%) | Run A signals kept in Run B | Extra Run B signals (coin was free because Run A's trade was skipped) | Run A signals lost for other reasons (coin busy with an extra Run B setup/trade) | Run B signals |
|---|---|---|---|---|---|---|---|
| NEARUSDT | June | 0 | 0 | 0 | 0 | 0 | 0 |
| NEARUSDT | July | 2 | 1 | 1 | 0 | 0 | 1 |
| NEARUSDT | November | 4 | 0 | 4 | 0 | 0 | 4 |
| LINKUSDT | June | 3 | 3 | 0 | 0 | 0 | 0 |
| LINKUSDT | July | 5 | 3 | 2 | 0 | 0 | 2 |
| LINKUSDT | November | 3 | 2 | 1 | 0 | 0 | 1 |
| ENAUSDT | June | 3 | 0 | 3 | 0 | 0 | 3 |
| ENAUSDT | July | 1 | 0 | 1 | 0 | 0 | 1 |
| ENAUSDT | November | 10 | 1 | 9 | 0 | 0 | 9 |
| PENGUUSDT | June | 1 | 1 | 0 | 0 | 0 | 0 |
| PENGUUSDT | July | 3 | 0 | 3 | 0 | 0 | 3 |
| PENGUUSDT | November | 6 | 1 | 5 | 0 | 0 | 5 |
| ALL COINS | All 3 months | 41 | 12 | 29 | 0 | 0 | 29 |

## Assumptions and data notes

- Data: real Binance SPOT candles from data.binance.vision monthly archives (1H and 1m) plus 48 hourly warm-up candles per coin and month from the Binance API. 524,160 one-minute candles, 8,736 hourly candles, 576 warm-up candles; no gaps, every candle passes the OHLC check. All times are UTC.
- Each month is run on its own. A CISD candle must open inside the month (its 8-candle window may reach into the warm-up), so the setup, entry and outcome all lie in that month's data. Setups whose CISD candle closed before the month started are not known and not counted.
- Weak pullback (1H): body <= 60% of the average body AND range <= 75% of the average range of the trend-direction candles in the window (Plan-56 definition). A candle with close = open is neither bullish nor bearish and is not tested as a pullback.
- "Price clearly lower/higher at the end" is coded as written in the pseudo-code: last window close < first window open (LONG), > (SHORT).
- 1m watching starts with the first 1m candle after the CISD candle closes and covers 240 one-minute candles (4 hours). A 1H close back beyond the CISD level cancels the setup. Expiry or failure is handled before a new CISD candle closing at the same moment is checked, so that candle can start a new setup.
- Entry time = the moment the entry candle closes. Exit time = the open time of the 1m candle that touched the level. Outcome checks start with the 1m candle after the entry candle.
- "Touch" = Low <= SL (LONG) / High >= SL (SHORT), and High >= TP / Low <= TP. SL and TP in the same 1m candle = SL.
- "No wick" on the entry candle = its Low equals its Open (LONG) or its High equals its Open (SHORT); then the previous 1m candle's Low/High is the SL. An entry candle with Risk <= 0 is not a valid entry candle and the setup keeps waiting (Run A: 0 cases, Run B: 0).
- SL taken from the previous candle: Run A 30 of 41 signals, Run B 22 of 29.
- Run B is a separate run, not a filtered copy of Run A: when the first strong candle has an SL distance under 0.15% the setup ends without a trade (one trade per setup) and the coin is free again, so Run B can contain signals that Run A ignored.
- Fees: fee_R = 0.10% x Entry / R, subtracted from every closed trade (TP = 10 - fee_R, SL = -1 - fee_R). OPEN trades stay at 0. No slippage.
- Longest losing streak counts SL results in a row by entry time; an OPEN trade neither adds to nor ends a streak.
- A setup detected in the last hour of a month, or still waiting when the month's data ends, is listed as "month ended while waiting". Trades still running at month end are OPEN.
- TP prices are Entry +/- 10 x R exactly; they are not rounded to the exchange price step.
- Results are historical signal counts only. No orders, no account, nothing tuned.

## Full signal table — Run A (41 signals)

| Coin | Direction | 1H CISD candle time (UTC) | Entry time (UTC) | Entry price | SL price | TP price | Risk % | Result | Exit time (UTC) | R result | R result after fees |
|---|---|---|---|---|---|---|---|---|---|---|---|
| ENAUSDT | LONG | 2026-06-05 07:00 | 2026-06-05 08:02 | 0.0887 | 0.0882 | 0.0937 | 0.5637 | SL | 2026-06-05 08:05 | -1.00 | -1.18 |
| ENAUSDT | SHORT | 2026-06-13 15:00 | 2026-06-13 16:03 | 0.0852 | 0.0856 | 0.0812 | 0.4695 | SL | 2026-06-13 16:45 | -1.00 | -1.21 |
| PENGUUSDT | LONG | 2026-06-14 18:00 | 2026-06-14 19:01 | 0.00652 | 0.006514 | 0.00658 | 0.0920 | TP | 2026-06-14 20:34 | +10.00 | +8.91 |
| LINKUSDT | LONG | 2026-06-14 19:00 | 2026-06-14 20:01 | 7.824 | 7.821 | 7.854 | 0.0383 | SL | 2026-06-14 20:02 | -1.00 | -3.61 |
| LINKUSDT | SHORT | 2026-06-19 02:00 | 2026-06-19 03:03 | 7.992 | 8.002 | 7.892 | 0.1251 | TP | 2026-06-19 03:15 | +10.00 | +9.20 |
| ENAUSDT | LONG | 2026-06-22 00:00 | 2026-06-22 01:03 | 0.0899 | 0.0896 | 0.0929 | 0.3337 | TP | 2026-06-22 01:56 | +10.00 | +9.70 |
| LINKUSDT | LONG | 2026-06-23 01:00 | 2026-06-23 02:05 | 7.886 | 7.877 | 7.976 | 0.1141 | SL | 2026-06-23 02:09 | -1.00 | -1.88 |
| LINKUSDT | SHORT | 2026-07-01 05:00 | 2026-07-01 06:02 | 7.27 | 7.281 | 7.16 | 0.1513 | SL | 2026-07-01 13:46 | -1.00 | -1.66 |
| PENGUUSDT | SHORT | 2026-07-01 05:00 | 2026-07-01 06:02 | 0.006178 | 0.006196 | 0.005998 | 0.2914 | SL | 2026-07-01 09:02 | -1.00 | -1.34 |
| LINKUSDT | LONG | 2026-07-02 23:00 | 2026-07-03 00:14 | 7.755 | 7.744 | 7.865 | 0.1418 | SL | 2026-07-03 00:21 | -1.00 | -1.71 |
| NEARUSDT | LONG | 2026-07-05 07:00 | 2026-07-05 08:01 | 1.96 | 1.958 | 1.98 | 0.1020 | SL | 2026-07-05 08:03 | -1.00 | -1.98 |
| LINKUSDT | SHORT | 2026-07-14 15:00 | 2026-07-14 16:18 | 8.27 | 8.28 | 8.17 | 0.1209 | SL | 2026-07-14 16:20 | -1.00 | -1.83 |
| NEARUSDT | LONG | 2026-07-17 13:00 | 2026-07-17 14:05 | 1.94 | 1.935 | 1.99 | 0.2577 | SL | 2026-07-17 14:18 | -1.00 | -1.39 |
| ENAUSDT | SHORT | 2026-07-22 03:00 | 2026-07-22 05:29 | 0.0864 | 0.0866 | 0.0844 | 0.2315 | SL | 2026-07-22 05:34 | -1.00 | -1.43 |
| LINKUSDT | SHORT | 2026-07-26 17:00 | 2026-07-26 18:05 | 8.585 | 8.599 | 8.445 | 0.1631 | SL | 2026-07-26 18:53 | -1.00 | -1.61 |
| PENGUUSDT | LONG | 2026-07-28 06:00 | 2026-07-28 07:04 | 0.005963 | 0.005952 | 0.006073 | 0.1845 | SL | 2026-07-28 07:11 | -1.00 | -1.54 |
| PENGUUSDT | SHORT | 2026-07-30 22:00 | 2026-07-30 23:01 | 0.006051 | 0.006063 | 0.005931 | 0.1983 | SL | 2026-07-30 23:05 | -1.00 | -1.50 |
| LINKUSDT | LONG | 2026-07-31 16:00 | 2026-07-31 17:02 | 8.162 | 8.152 | 8.262 | 0.1225 | SL | 2026-07-31 17:03 | -1.00 | -1.82 |
| NEARUSDT | LONG | 2026-11-02 21:00 | 2026-11-02 22:01 | 3.923 | 3.908 | 4.073 | 0.3824 | SL | 2026-11-02 22:04 | -1.00 | -1.26 |
| ENAUSDT | LONG | 2026-11-05 18:00 | 2026-11-05 19:14 | 0.1636 | 0.1624 | 0.1756 | 0.7335 | SL | 2026-11-05 21:04 | -1.00 | -1.14 |
| ENAUSDT | LONG | 2026-11-07 17:00 | 2026-11-07 18:01 | 0.1585 | 0.1584 | 0.1595 | 0.0631 | SL | 2026-11-07 18:01 | -1.00 | -2.58 |
| PENGUUSDT | LONG | 2026-11-07 17:00 | 2026-11-07 18:03 | 0.006442 | 0.006439 | 0.006472 | 0.0466 | SL | 2026-11-07 18:06 | -1.00 | -3.15 |
| LINKUSDT | SHORT | 2026-11-09 16:00 | 2026-11-09 17:01 | 10.673 | 10.689 | 10.513 | 0.1499 | SL | 2026-11-09 19:38 | -1.00 | -1.67 |
| ENAUSDT | SHORT | 2026-11-09 16:00 | 2026-11-09 17:08 | 0.1545 | 0.1549 | 0.1505 | 0.2589 | SL | 2026-11-09 17:09 | -1.00 | -1.39 |
| LINKUSDT | LONG | 2026-11-10 14:00 | 2026-11-10 15:01 | 10.561 | 10.494 | 11.231 | 0.6344 | SL | 2026-11-10 15:15 | -1.00 | -1.16 |
| PENGUUSDT | SHORT | 2026-11-13 01:00 | 2026-11-13 02:03 | 0.006189 | 0.006212 | 0.005959 | 0.3716 | TP | 2026-11-13 03:22 | +10.00 | +9.73 |
| ENAUSDT | LONG | 2026-11-13 05:00 | 2026-11-13 06:02 | 0.1348 | 0.134 | 0.1428 | 0.5935 | SL | 2026-11-13 15:37 | -1.00 | -1.17 |
| NEARUSDT | SHORT | 2026-11-18 01:00 | 2026-11-18 02:03 | 3.345 | 3.355 | 3.245 | 0.2990 | SL | 2026-11-18 02:04 | -1.00 | -1.33 |
| LINKUSDT | LONG | 2026-11-18 17:00 | 2026-11-18 18:13 | 9.064 | 9.057 | 9.134 | 0.0772 | SL | 2026-11-18 18:17 | -1.00 | -2.29 |
| PENGUUSDT | SHORT | 2026-11-19 14:00 | 2026-11-19 15:15 | 0.004765 | 0.004781 | 0.004605 | 0.3358 | TP | 2026-11-19 16:58 | +10.00 | +9.70 |
| ENAUSDT | LONG | 2026-11-21 06:00 | 2026-11-21 07:10 | 0.0952 | 0.0948 | 0.0992 | 0.4202 | SL | 2026-11-21 07:12 | -1.00 | -1.24 |
| NEARUSDT | SHORT | 2026-11-23 15:00 | 2026-11-23 16:02 | 3.131 | 3.147 | 2.971 | 0.5110 | SL | 2026-11-23 16:12 | -1.00 | -1.20 |
| NEARUSDT | LONG | 2026-11-23 23:00 | 2026-11-24 00:14 | 2.989 | 2.982 | 3.059 | 0.2342 | SL | 2026-11-24 00:36 | -1.00 | -1.43 |
| ENAUSDT | LONG | 2026-11-23 23:00 | 2026-11-24 00:18 | 0.1016 | 0.1013 | 0.1046 | 0.2953 | SL | 2026-11-24 00:32 | -1.00 | -1.34 |
| ENAUSDT | LONG | 2026-11-25 16:00 | 2026-11-25 17:02 | 0.0937 | 0.0932 | 0.0987 | 0.5336 | TP | 2026-11-25 19:10 | +10.00 | +9.81 |
| ENAUSDT | SHORT | 2026-11-26 04:00 | 2026-11-26 05:03 | 0.1029 | 0.1031 | 0.1009 | 0.1944 | SL | 2026-11-26 05:05 | -1.00 | -1.51 |
| PENGUUSDT | SHORT | 2026-11-26 04:00 | 2026-11-26 05:03 | 0.004408 | 0.004418 | 0.004308 | 0.2269 | SL | 2026-11-26 05:10 | -1.00 | -1.44 |
| ENAUSDT | SHORT | 2026-11-27 12:00 | 2026-11-27 13:01 | 0.107 | 0.1072 | 0.105 | 0.1869 | SL | 2026-11-27 13:01 | -1.00 | -1.53 |
| PENGUUSDT | LONG | 2026-11-29 11:00 | 2026-11-29 12:10 | 0.004217 | 0.004206 | 0.004327 | 0.2608 | SL | 2026-11-29 12:20 | -1.00 | -1.38 |
| ENAUSDT | SHORT | 2026-11-29 19:00 | 2026-11-29 20:06 | 0.101 | 0.1013 | 0.098 | 0.2970 | TP | 2026-11-29 21:32 | +10.00 | +9.66 |
| PENGUUSDT | SHORT | 2026-11-29 20:00 | 2026-11-29 21:01 | 0.004379 | 0.004412 | 0.004049 | 0.7536 | SL | 2026-11-30 22:09 | -1.00 | -1.13 |

## Full signal table — Run B (29 signals)

| Coin | Direction | 1H CISD candle time (UTC) | Entry time (UTC) | Entry price | SL price | TP price | Risk % | Result | Exit time (UTC) | R result | R result after fees |
|---|---|---|---|---|---|---|---|---|---|---|---|
| ENAUSDT | LONG | 2026-06-05 07:00 | 2026-06-05 08:02 | 0.0887 | 0.0882 | 0.0937 | 0.5637 | SL | 2026-06-05 08:05 | -1.00 | -1.18 |
| ENAUSDT | SHORT | 2026-06-13 15:00 | 2026-06-13 16:03 | 0.0852 | 0.0856 | 0.0812 | 0.4695 | SL | 2026-06-13 16:45 | -1.00 | -1.21 |
| ENAUSDT | LONG | 2026-06-22 00:00 | 2026-06-22 01:03 | 0.0899 | 0.0896 | 0.0929 | 0.3337 | TP | 2026-06-22 01:56 | +10.00 | +9.70 |
| LINKUSDT | SHORT | 2026-07-01 05:00 | 2026-07-01 06:02 | 7.27 | 7.281 | 7.16 | 0.1513 | SL | 2026-07-01 13:46 | -1.00 | -1.66 |
| PENGUUSDT | SHORT | 2026-07-01 05:00 | 2026-07-01 06:02 | 0.006178 | 0.006196 | 0.005998 | 0.2914 | SL | 2026-07-01 09:02 | -1.00 | -1.34 |
| NEARUSDT | LONG | 2026-07-17 13:00 | 2026-07-17 14:05 | 1.94 | 1.935 | 1.99 | 0.2577 | SL | 2026-07-17 14:18 | -1.00 | -1.39 |
| ENAUSDT | SHORT | 2026-07-22 03:00 | 2026-07-22 05:29 | 0.0864 | 0.0866 | 0.0844 | 0.2315 | SL | 2026-07-22 05:34 | -1.00 | -1.43 |
| LINKUSDT | SHORT | 2026-07-26 17:00 | 2026-07-26 18:05 | 8.585 | 8.599 | 8.445 | 0.1631 | SL | 2026-07-26 18:53 | -1.00 | -1.61 |
| PENGUUSDT | LONG | 2026-07-28 06:00 | 2026-07-28 07:04 | 0.005963 | 0.005952 | 0.006073 | 0.1845 | SL | 2026-07-28 07:11 | -1.00 | -1.54 |
| PENGUUSDT | SHORT | 2026-07-30 22:00 | 2026-07-30 23:01 | 0.006051 | 0.006063 | 0.005931 | 0.1983 | SL | 2026-07-30 23:05 | -1.00 | -1.50 |
| NEARUSDT | LONG | 2026-11-02 21:00 | 2026-11-02 22:01 | 3.923 | 3.908 | 4.073 | 0.3824 | SL | 2026-11-02 22:04 | -1.00 | -1.26 |
| ENAUSDT | LONG | 2026-11-05 18:00 | 2026-11-05 19:14 | 0.1636 | 0.1624 | 0.1756 | 0.7335 | SL | 2026-11-05 21:04 | -1.00 | -1.14 |
| ENAUSDT | SHORT | 2026-11-09 16:00 | 2026-11-09 17:08 | 0.1545 | 0.1549 | 0.1505 | 0.2589 | SL | 2026-11-09 17:09 | -1.00 | -1.39 |
| LINKUSDT | LONG | 2026-11-10 14:00 | 2026-11-10 15:01 | 10.561 | 10.494 | 11.231 | 0.6344 | SL | 2026-11-10 15:15 | -1.00 | -1.16 |
| PENGUUSDT | SHORT | 2026-11-13 01:00 | 2026-11-13 02:03 | 0.006189 | 0.006212 | 0.005959 | 0.3716 | TP | 2026-11-13 03:22 | +10.00 | +9.73 |
| ENAUSDT | LONG | 2026-11-13 05:00 | 2026-11-13 06:02 | 0.1348 | 0.134 | 0.1428 | 0.5935 | SL | 2026-11-13 15:37 | -1.00 | -1.17 |
| NEARUSDT | SHORT | 2026-11-18 01:00 | 2026-11-18 02:03 | 3.345 | 3.355 | 3.245 | 0.2990 | SL | 2026-11-18 02:04 | -1.00 | -1.33 |
| PENGUUSDT | SHORT | 2026-11-19 14:00 | 2026-11-19 15:15 | 0.004765 | 0.004781 | 0.004605 | 0.3358 | TP | 2026-11-19 16:58 | +10.00 | +9.70 |
| ENAUSDT | LONG | 2026-11-21 06:00 | 2026-11-21 07:10 | 0.0952 | 0.0948 | 0.0992 | 0.4202 | SL | 2026-11-21 07:12 | -1.00 | -1.24 |
| NEARUSDT | SHORT | 2026-11-23 15:00 | 2026-11-23 16:02 | 3.131 | 3.147 | 2.971 | 0.5110 | SL | 2026-11-23 16:12 | -1.00 | -1.20 |
| NEARUSDT | LONG | 2026-11-23 23:00 | 2026-11-24 00:14 | 2.989 | 2.982 | 3.059 | 0.2342 | SL | 2026-11-24 00:36 | -1.00 | -1.43 |
| ENAUSDT | LONG | 2026-11-23 23:00 | 2026-11-24 00:18 | 0.1016 | 0.1013 | 0.1046 | 0.2953 | SL | 2026-11-24 00:32 | -1.00 | -1.34 |
| ENAUSDT | LONG | 2026-11-25 16:00 | 2026-11-25 17:02 | 0.0937 | 0.0932 | 0.0987 | 0.5336 | TP | 2026-11-25 19:10 | +10.00 | +9.81 |
| ENAUSDT | SHORT | 2026-11-26 04:00 | 2026-11-26 05:03 | 0.1029 | 0.1031 | 0.1009 | 0.1944 | SL | 2026-11-26 05:05 | -1.00 | -1.51 |
| PENGUUSDT | SHORT | 2026-11-26 04:00 | 2026-11-26 05:03 | 0.004408 | 0.004418 | 0.004308 | 0.2269 | SL | 2026-11-26 05:10 | -1.00 | -1.44 |
| ENAUSDT | SHORT | 2026-11-27 12:00 | 2026-11-27 13:01 | 0.107 | 0.1072 | 0.105 | 0.1869 | SL | 2026-11-27 13:01 | -1.00 | -1.53 |
| PENGUUSDT | LONG | 2026-11-29 11:00 | 2026-11-29 12:10 | 0.004217 | 0.004206 | 0.004327 | 0.2608 | SL | 2026-11-29 12:20 | -1.00 | -1.38 |
| ENAUSDT | SHORT | 2026-11-29 19:00 | 2026-11-29 20:06 | 0.101 | 0.1013 | 0.098 | 0.2970 | TP | 2026-11-29 21:32 | +10.00 | +9.66 |
| PENGUUSDT | SHORT | 2026-11-29 20:00 | 2026-11-29 21:01 | 0.004379 | 0.004412 | 0.004049 | 0.7536 | SL | 2026-11-30 22:09 | -1.00 | -1.13 |
