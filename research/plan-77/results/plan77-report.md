# Plan-77 — Volume Candle Strategy: signal-only historical backtest

**Period:** June, July and November **2026**, Binance USDT-M futures LAST-price candles. LINKUSDT, NEARUSDT and PENGUUSDT only. Months reset independently; no live orders, account balances, portfolio growth or money-management simulation.

## Conclusion

**All 32 primary configurations have negative realized net R and profit factor below 1.** The largest descriptive net PF was 0.89 (B_V2.0_ADX0_E25_HOLD): 202 triggered signals, 48 TP, 146 SL, 8 unresolved, -17.68 net R. This is a hindsight comparison, not selection or out-of-sample validation. The video’s 90% claim is not supported by these operational definitions/data.

## Coverage and interpretation
**Audit:** 137,496 setup evaluations and 40,998 triggered evaluations checked; **0 differences**. Configurations reuse events; these are not distinct market signals.

- 32 primary configurations × 3 coins × 3 months = **288 primary cells**, plus 16 separate A_BREAKOUT configurations × 9 = **144 diagnostic cells**. Every cell is reported, including zeros.
- All 15 monthly one-minute archives (May/June/July/October/November for each coin) passed published Binance SHA-256 checksums, chronological OHLCV validation and exact candle-count/gap checks. May/October preload and June preload July. Required 2026 data existed in Binance archives; earlier studies’ temporary raw files were not retained here, so the same public historical source was re-downloaded.
- Aggregate complete 1m bars into 5m/30m/1h; volume SMA excludes current bar. Exact minute path is not known. Trigger timestamps identify a **one-minute interval**, not measured millisecond fills.
- “Signals” means triggered entries. Untriggered rows include expiry, month-end pending, ADX rejection and overlap-blocked attempts; reason counts are exported separately. Multiple configurations reuse historical events; **do not sum rows as unique signals**.
- TP/SL/Early are resolved outcomes. Ambiguous and unresolved have no invented realized R and are excluded from realized PF, average and win-rate. The extra average-per-triggered column treats unknown contributions as zero and is explicitly not a complete expectancy estimate.
- Win rate = positive net R / resolved signals; TP rate is separate. DD = peak-to-trough cumulative realized R, batched by exit timestamp; no percent/balance curve. Unknown outcomes mean DD/PF are incomplete, not guarantees.

## Reference configurations (1.8x / ADX OFF / 20-candle expiry / HOLD)

| Mode | Signals | TP | SL | Early | Untriggered | Ambiguous | Unresolved | Net win % | PF gross | PF net | Gross R | Net R | Avg net R/resolved | Max DD R |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A | 1780 | 380 | 1347 | 0 | 4527 | 46 | 7 | 22.0 | 0.85 | 0.61 | -207.05 | -671.73 | -0.389 | 690.09 |
| B | 246 | 50 | 187 | 0 | 1308 | 0 | 9 | 21.1 | 0.80 | 0.72 | -37.00 | -57.32 | -0.242 | 77.27 |

## All primary configurations

A = 5m contrarian, B = 30m continuation. V = volume multiple; E = completed-candle expiry. H = Hold to TP/SL; X = Early defense. A/U = ambiguous/unresolved. R is realized, excludes unknown outcomes.

### Mode A
| V | ADX | E | Exit | Signals | TP | SL | Early | Untriggered | A/U | Win % | PF | Gross R | Net R | Avg R | DD R |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1.8 | OFF | 20 | X | 3807 | 93 | 1574 | 2050 | 2500 | 87/3 | 34.0 | 0.46 | -235.64 | -1284.25 | -0.346 | 1288.52 |
| 1.8 | OFF | 20 | H | 1780 | 380 | 1347 | 0 | 4527 | 46/7 | 22.0 | 0.61 | -207.05 | -671.73 | -0.389 | 690.09 |
| 1.8 | OFF | 25 | X | 3922 | 95 | 1605 | 2126 | 2385 | 93/3 | 33.8 | 0.46 | -246.41 | -1317.64 | -0.344 | 1321.05 |
| 1.8 | OFF | 25 | H | 1801 | 383 | 1360 | 0 | 4506 | 51/7 | 22.0 | 0.61 | -211.05 | -675.60 | -0.388 | 693.66 |
| 1.8 | ON | 20 | X | 480 | 14 | 182 | 277 | 5827 | 7/0 | 35.9 | 0.51 | -6.53 | -135.10 | -0.286 | 141.15 |
| 1.8 | ON | 20 | H | 417 | 78 | 333 | 0 | 5890 | 6/0 | 19.0 | 0.50 | -99.13 | -211.70 | -0.515 | 211.96 |
| 1.8 | ON | 25 | X | 510 | 14 | 195 | 292 | 5797 | 9/0 | 35.3 | 0.49 | -17.36 | -151.78 | -0.303 | 156.53 |
| 1.8 | ON | 25 | H | 440 | 81 | 351 | 0 | 5867 | 8/0 | 18.8 | 0.50 | -108.13 | -225.15 | -0.521 | 225.15 |
| 2.0 | OFF | 20 | X | 3066 | 91 | 1338 | 1574 | 1934 | 60/3 | 33.8 | 0.48 | -206.28 | -1026.18 | -0.342 | 1035.32 |
| 2.0 | OFF | 20 | H | 1541 | 326 | 1170 | 0 | 3459 | 39/6 | 21.8 | 0.60 | -192.00 | -586.49 | -0.392 | 596.29 |
| 2.0 | OFF | 25 | X | 3166 | 93 | 1369 | 1636 | 1834 | 65/3 | 33.6 | 0.48 | -218.05 | -1058.17 | -0.342 | 1066.58 |
| 2.0 | OFF | 25 | H | 1573 | 330 | 1195 | 0 | 3427 | 42/6 | 21.6 | 0.60 | -205.00 | -603.34 | -0.396 | 612.79 |
| 2.0 | ON | 20 | X | 367 | 12 | 151 | 200 | 4633 | 4/0 | 35.3 | 0.51 | -12.11 | -108.76 | -0.300 | 112.05 |
| 2.0 | ON | 20 | H | 318 | 59 | 256 | 0 | 4682 | 3/0 | 18.7 | 0.50 | -79.13 | -163.04 | -0.518 | 165.92 |
| 2.0 | ON | 25 | X | 395 | 13 | 163 | 213 | 4605 | 6/0 | 34.4 | 0.49 | -19.93 | -122.02 | -0.314 | 126.80 |
| 2.0 | ON | 25 | H | 342 | 64 | 273 | 0 | 4658 | 5/0 | 19.0 | 0.51 | -81.13 | -169.87 | -0.504 | 170.07 |

### Mode B
| V | ADX | E | Exit | Signals | TP | SL | Early | Untriggered | A/U | Win % | PF | Gross R | Net R | Avg R | DD R |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1.8 | OFF | 20 | X | 890 | 36 | 323 | 526 | 664 | 0/5 | 36.9 | 0.67 | -68.92 | -150.90 | -0.171 | 152.86 |
| 1.8 | OFF | 20 | H | 246 | 50 | 187 | 0 | 1308 | 0/9 | 21.1 | 0.72 | -37.00 | -57.32 | -0.242 | 77.27 |
| 1.8 | OFF | 25 | X | 899 | 36 | 322 | 536 | 655 | 0/5 | 37.1 | 0.68 | -64.41 | -146.32 | -0.164 | 147.14 |
| 1.8 | OFF | 25 | H | 235 | 52 | 175 | 0 | 1319 | 0/8 | 22.9 | 0.80 | -19.00 | -38.46 | -0.169 | 60.94 |
| 1.8 | ON | 20 | X | 267 | 8 | 92 | 166 | 1287 | 0/1 | 35.7 | 0.59 | -30.56 | -53.11 | -0.200 | 56.17 |
| 1.8 | ON | 20 | H | 141 | 27 | 110 | 0 | 1413 | 0/4 | 19.7 | 0.66 | -29.00 | -40.92 | -0.299 | 59.75 |
| 1.8 | ON | 25 | X | 270 | 8 | 92 | 169 | 1284 | 0/1 | 35.7 | 0.59 | -30.96 | -53.40 | -0.199 | 55.99 |
| 1.8 | ON | 25 | H | 137 | 27 | 106 | 0 | 1417 | 0/4 | 20.3 | 0.68 | -25.00 | -36.51 | -0.274 | 56.41 |
| 2.0 | OFF | 20 | X | 744 | 32 | 269 | 439 | 511 | 0/4 | 36.5 | 0.71 | -45.16 | -110.09 | -0.149 | 111.18 |
| 2.0 | OFF | 20 | H | 204 | 45 | 150 | 0 | 1051 | 0/9 | 23.1 | 0.81 | -15.00 | -30.67 | -0.157 | 51.49 |
| 2.0 | OFF | 25 | X | 755 | 32 | 270 | 449 | 500 | 0/4 | 36.6 | 0.71 | -42.77 | -107.93 | -0.144 | 111.69 |
| 2.0 | OFF | 25 | H | 202 | 48 | 146 | 0 | 1053 | 0/8 | 24.7 | 0.89 | -2.00 | -17.68 | -0.091 | 46.81 |
| 2.0 | ON | 20 | X | 235 | 7 | 81 | 147 | 1020 | 0/0 | 37.0 | 0.60 | -26.70 | -45.21 | -0.192 | 48.56 |
| 2.0 | ON | 20 | H | 127 | 26 | 97 | 0 | 1128 | 0/4 | 21.1 | 0.73 | -19.00 | -28.72 | -0.233 | 43.61 |
| 2.0 | ON | 25 | X | 238 | 7 | 81 | 150 | 1017 | 0/0 | 37.0 | 0.60 | -27.10 | -45.50 | -0.191 | 48.38 |
| 2.0 | ON | 25 | H | 124 | 26 | 94 | 0 | 1131 | 0/4 | 21.7 | 0.75 | -16.00 | -25.41 | -0.212 | 41.37 |

## Coin × month results (both reference configurations)

| Coin | Month | Mode | Signals | TP | SL | Untriggered | A/U | Win % | PF net | Gross R | Net R | DD R |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LINKUSDT | 2026-06 | A | 233 | 50 | 169 | 476 | 13/1 | 22.8 | 0.60 | -19.05 | -88.31 | 95.38 |
| LINKUSDT | 2026-06 | B | 28 | 4 | 23 | 146 | 0/1 | 14.8 | 0.47 | -11.00 | -13.34 | 13.34 |
| LINKUSDT | 2026-07 | A | 227 | 49 | 173 | 535 | 4/1 | 22.1 | 0.51 | -26.00 | -121.06 | 125.17 |
| LINKUSDT | 2026-07 | B | 27 | 4 | 22 | 160 | 0/1 | 15.4 | 0.45 | -10.00 | -13.69 | 18.36 |
| LINKUSDT | 2026-11 | A | 194 | 42 | 147 | 418 | 4/1 | 22.2 | 0.60 | -21.00 | -76.07 | 80.46 |
| LINKUSDT | 2026-11 | B | 27 | 7 | 19 | 143 | 0/1 | 26.9 | 0.99 | 2.00 | -0.17 | 7.11 |
| NEARUSDT | 2026-06 | A | 125 | 23 | 100 | 531 | 1/1 | 18.7 | 0.57 | -31.00 | -49.80 | 54.68 |
| NEARUSDT | 2026-06 | B | 23 | 6 | 16 | 139 | 0/1 | 27.3 | 1.05 | 2.00 | 0.88 | 9.80 |
| NEARUSDT | 2026-07 | A | 164 | 32 | 128 | 586 | 3/1 | 20.0 | 0.56 | -32.00 | -69.18 | 79.26 |
| NEARUSDT | 2026-07 | B | 33 | 6 | 26 | 142 | 0/1 | 18.8 | 0.61 | -8.00 | -11.01 | 17.84 |
| NEARUSDT | 2026-11 | A | 176 | 47 | 128 | 444 | 1/0 | 26.9 | 0.88 | 13.00 | -18.49 | 34.32 |
| NEARUSDT | 2026-11 | B | 24 | 10 | 13 | 131 | 0/1 | 43.5 | 2.12 | 17.00 | 15.49 | 5.32 |
| PENGUUSDT | 2026-06 | A | 202 | 40 | 156 | 489 | 5/1 | 20.4 | 0.59 | -36.00 | -77.67 | 81.72 |
| PENGUUSDT | 2026-06 | B | 43 | 7 | 35 | 127 | 0/1 | 16.7 | 0.54 | -14.00 | -17.24 | 23.47 |
| PENGUUSDT | 2026-07 | A | 207 | 44 | 156 | 601 | 6/1 | 22.0 | 0.62 | -24.00 | -74.19 | 86.71 |
| PENGUUSDT | 2026-07 | B | 17 | 1 | 15 | 158 | 0/1 | 6.2 | 0.18 | -12.00 | -13.33 | 16.28 |
| PENGUUSDT | 2026-11 | A | 252 | 53 | 190 | 447 | 9/0 | 21.8 | 0.60 | -31.00 | -96.96 | 104.49 |
| PENGUUSDT | 2026-11 | B | 24 | 5 | 18 | 162 | 0/1 | 21.7 | 0.75 | -3.00 | -4.91 | 9.47 |

Every other coin/month/configuration is in `plan77-coin-month.csv`, with all primary metrics, directional signal counts and reason subtotals. Directional TP/SL/Early/R/PF metrics for **every coin-month configuration** are in `plan77-coin-month-directions.csv`.

## LONG versus SHORT (reference configurations)

| Mode | Direction | Signals | TP | SL | Early | A/U | Win % | Gross R | Net R | PF net |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A | LONG | 934 | 182 | 717 | 0 | 30/5 | 20.2 | -171.05 | -406.21 | 0.55 |
| A | SHORT | 846 | 198 | 630 | 0 | 16/2 | 23.9 | -36.00 | -265.51 | 0.67 |
| B | LONG | 104 | 16 | 84 | 0 | 0/4 | 16.0 | -36.00 | -44.69 | 0.51 |
| B | SHORT | 142 | 34 | 103 | 0 | 0/5 | 24.8 | -1.00 | -12.63 | 0.89 |

## Configuration effects

| Mode | Change | Higher PF pairs | Higher average net R pairs | Less negative total R pairs |
| --- | --- | --- | --- | --- |
| A | ADX ON vs OFF | 4/8 | 4/8 | 8/8 |
| A | 25 vs 20 expiry | 2/8 | 4/8 | 0/8 |
| A | 2.0x vs 1.8x volume | 4/8 | 3/8 | 8/8 |
| A | Early vs Hold | 2/8 | 8/8 | 4/8 |
| B | ADX ON vs OFF | 0/8 | 0/8 | 7/8 |
| B | 25 vs 20 expiry | 6/8 | 8/8 | 6/8 |
| B | 2.0x vs 1.8x volume | 8/8 | 8/8 | 8/8 |
| B | Early vs Hold | 0/8 | 7/8 | 0/8 |

These comparisons use otherwise-matched alternatives. ADX and longer expiry change chronology and overlap, so signals need not be simple subsets. Early exits free slots and may generate more later signals. Fewer losses in total do not by themselves mean higher quality. None turns positive.

## Breakout-volume signals — separate diagnostic, never counted in A/B

A_BREAKOUT follows the clean breakout candle’s direction on 5m, with the same 3R/ADX/expiry/cost rules and its **own independent one-active-signal stream**. It is diagnostic only; not simultaneous additional entries in primary A.

| V | ADX | E | Exit | Signals | TP | SL | Early | Untriggered | A/U | PF net | Gross R | Net R | DD R |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1.8 | OFF | 20 | EARLY | 1475 | 16 | 401 | 1057 | 178 | 1/0 | 0.51 | -15.24 | -310.76 | 312.68 |
| 1.8 | OFF | 20 | HOLD | 780 | 165 | 611 | 0 | 873 | 1/3 | 0.63 | -116.00 | -267.48 | 270.34 |
| 1.8 | OFF | 25 | EARLY | 1485 | 16 | 403 | 1065 | 168 | 1/0 | 0.51 | -13.01 | -310.80 | 313.39 |
| 1.8 | OFF | 25 | HOLD | 786 | 166 | 616 | 0 | 867 | 1/3 | 0.63 | -118.00 | -271.11 | 273.97 |
| 1.8 | ON | 20 | EARLY | 441 | 3 | 119 | 319 | 1212 | 0/0 | 0.47 | -20.18 | -96.03 | 97.62 |
| 1.8 | ON | 20 | HOLD | 322 | 60 | 261 | 0 | 1331 | 0/1 | 0.56 | -81.00 | -135.01 | 142.66 |
| 1.8 | ON | 25 | EARLY | 444 | 3 | 119 | 322 | 1209 | 0/0 | 0.48 | -17.95 | -94.21 | 96.82 |
| 1.8 | ON | 25 | HOLD | 322 | 61 | 260 | 0 | 1331 | 0/1 | 0.57 | -77.00 | -130.91 | 138.55 |
| 2.0 | OFF | 20 | EARLY | 1275 | 14 | 356 | 904 | 143 | 1/0 | 0.54 | -5.74 | -253.76 | 256.30 |
| 2.0 | OFF | 20 | HOLD | 698 | 152 | 542 | 0 | 720 | 1/3 | 0.66 | -86.03 | -216.40 | 216.40 |
| 2.0 | OFF | 25 | EARLY | 1284 | 14 | 358 | 911 | 134 | 1/0 | 0.54 | -4.91 | -255.00 | 258.39 |
| 2.0 | OFF | 25 | HOLD | 704 | 154 | 546 | 0 | 714 | 1/3 | 0.67 | -84.03 | -216.03 | 216.03 |
| 2.0 | ON | 20 | EARLY | 384 | 2 | 105 | 277 | 1034 | 0/0 | 0.46 | -21.81 | -85.66 | 85.71 |
| 2.0 | ON | 20 | HOLD | 287 | 53 | 233 | 0 | 1131 | 0/1 | 0.56 | -74.00 | -120.74 | 123.86 |
| 2.0 | ON | 25 | EARLY | 386 | 2 | 105 | 279 | 1032 | 0/0 | 0.47 | -20.84 | -84.97 | 85.02 |
| 2.0 | ON | 25 | HOLD | 286 | 54 | 231 | 0 | 1132 | 0/1 | 0.57 | -69.00 | -115.51 | 118.63 |

## Five worst losing primary signals

Deduplicated by coin/mode/setup/trigger; each shown with its worst evaluated configuration. Minute timestamps are interval-start/close bounds, not exact tick execution times.

| Coin | Config | Direction | Setup UTC | Trigger minute UTC | Exit bound UTC | Entry | SL | TP | Exit reference | Reason | Gross R | Net R |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LINKUSDT | A_V1.8_ADX0_E20_EARLY | SHORT | 2026-07-31 23:45:00 UTC | 2026-07-31 23:51:00 UTC | 2026-07-31 23:53:00 UTC | 8.15386880 | 8.16200000 | 8.12947520 | 8.16200000 | STOP | -1.00 | -2.27 |
| LINKUSDT | A_V2.0_ADX0_E20_HOLD | LONG | 2026-11-07 00:05:00 UTC | 2026-11-07 00:10:00 UTC | 2026-11-07 00:30:00 UTC | 10.84566860 | 10.83300000 | 10.88367440 | 10.83300000 | STOP | -1.00 | -2.07 |
| LINKUSDT | A_V1.8_ADX0_E20_EARLY | LONG | 2026-07-26 10:30:00 UTC | 2026-07-26 10:40:00 UTC | 2026-07-26 10:51:00 UTC | 8.42618480 | 8.41600000 | 8.45673920 | 8.41600000 | STOP | -1.00 | -2.04 |
| PENGUUSDT | A_V1.8_ADX0_E20_HOLD | SHORT | 2026-11-01 01:10:00 UTC | 2026-11-01 01:25:00 UTC | 2026-11-01 01:35:00 UTC | 0.00729004 | 0.00729900 | 0.00726317 | 0.00729900 | STOP | -1.00 | -2.03 |
| LINKUSDT | A_V1.8_ADX0_E20_EARLY | LONG | 2026-07-25 03:05:00 UTC | 2026-07-25 03:12:00 UTC | 2026-07-25 05:15:00 UTC | 8.33716700 | 8.32700000 | 8.36766800 | 8.32700000 | STOP | -1.00 | -2.03 |

## Reproducibility and live-execution limits

- **17 rule tests passed.** Independent raw-candle recheck validates volume, signal-close timing, expiry, actual entry/3R levels, first exit, costs and overlap, plus all 432 cell counts. See verification.json for counts. It does not independently reconstruct every pivot/ADX eligibility or skipped setup.
- All ambiguous one-minute entry/stop or TP/SL orders remain AMBIGUOUS. No optimistic TP-first assumption. Trigger-bar SL may precede entry, so ambiguity is retained. Unknown R excluded rather than assigned a fake loss/win.
- Hourly traditional pivots use previous closed 1H HLC and the set available at setup **open**. Inside range=S3..R3. Near support/resistance=0.25× preceding ATR14. Clean breakout=60% body, outer-20% close and 0.25ATR close through a pivot. These are frozen operational choices, not numeric rules supplied by the video.
- ADX/DMI14: ADX>=25 and DI direction aligned with the signal at trigger, computed from previously closed mode bars. No future/forming candles.
- Expiry after exactly 20/25 subsequent mode bars. Oldest pending qualifying setup has priority; crossed-but-busy/ADX-rejected setups are logged and never silently resurrected.
- Early defense: volume threshold plus opposite **volume-candle setup color** (Mode A green for LONG/red for SHORT; Mode B red for LONG/green for SHORT) or >=3x climax. Entry-enclosing bar may cause defense only once it closes. This defines the brief’s otherwise subjective “opposing/climax”; not claimed as the only possible interpretation.
- Entry LONG high+tick / SHORT low-tick, gap-adjusted observed 1m open. Entry adds adverse half-spread +2bp slippage. SL outside the opposite wick by one tick. TP exactly 3× actual initial risk. Exits model market execution with half-spread+2bp slippage, including targets; 5bp taker fee per side. Tick spread is a model, **not historical measured bid/ask**; fixed tick assumptions from the saved Plan-73 audit. Gross R is based on executable entry and reference exit, net additionally deducts exit friction and two fees. Entry slippage is already embedded in risk/target, not deducted twice.
- No depth, subminute prints, historical bid/ask, measured latency, mark-price triggers or funding in this study. At early defense a confirmed close is a reference price, not a guarantee a live order fills there. A genuine live bot would need tick/book/latency verification.
- Month-end open signals are marked UNRESOLVED, not forcibly closed; mark R is exported separately. No capital deposits, risk sizing, portfolio simulation or live execution.
- Public video page description and transcript read; no independent chart-export parity. The owner’s fixed 3R and numeric volume tests override the video’s variable RR/subjective appearance. See protocol.md for all frozen definitions.
- **Do not deploy this strategy based on this run.** It failed every primary tested alternative after the stated costs; the study cannot establish live reliability.

## Files and project changes

Offline code and frozen brief/protocol: research/plan-77/{fetch.py,engine.py,test_engine.py,backtest.py,check.py,report.py,Plan-77.txt,protocol.md}. No app/worker/Telegram/database/order code changed. chat.md and roadmap.md updated. Prior research artifacts preserved. Raw candles remain temporary; published archive URLs and hashes support exact re-download.
