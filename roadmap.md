# Roadmap — Binance USDT-M Futures bot (REAL-only, Live Trading switch starts OFF)
Done: latest indicator scanner (15m + 1h/4h) on 135 coins, risk/slot rules, Telegram receipts, /bot dashboard, Plan-17: new key saved privately, paper mode removed, Live Trading ON/OFF switch with pre-flight, real order execution in the worker (entry, Binance Algo stop-loss + take-profit, stop watchdog, close records from Binance fills, wallet sync), worker IP shown on /bot, Dashboard/Simulator/Forex pages removed and their old records deleted.
Plan-22 done: session-filter source and spot 15m signals implemented; ten slots with no aggregate open-risk cap, exchange/margin/protection checks retained; 40 focused tests and desktop/mobile checks passed. One-month offline report and both CSV exports completed: 132 eligible coins checked without failures, 39 signals, 15 simulated trades (14 targets, one stop), hypothetical $100 to $158.486834. UNI entry/stop match; target and zone-count parity remain unconfirmed. Full-suite failures in retired Simulator tests remain outside this task.
Plan-23: target set to 1:1.5; live scans now see the same 1h/4h zones as a full replay (forming-candle fix). FLUX 29 Nov long traced: with the uploaded default inputs it is a genuine signal; TradingView skipped it ("bigger bearish zone above"), so the owner's TradingView inputs likely differ.
Plan-23 one-month rerun at 1:1.5 done ($100 to $141.92).
Plan-24: updated indicator installed (old one removed), FLUX 29 Nov long no longer appears, risk 5% saved in live settings. Two-month offline backtest and exports done: 46 signals (43 targets, 3 stops), 18 simulated trades (16 targets, 2 stops), no estimated liquidations; $100 to $241.461899. 28 opportunities skipped for insufficient free margin. Reports delivered in Files/plan24.
Open:
- Plan-34: Sniper Hold Until Next Signal live in code: 3 fixed slots (BCHUSDT, NEARUSDT, LINKUSDT), 30% margin, 2x isolated, no SL/TP, reversal on each signal. Railway worker has been down since 10 Dec 16:22 UTC: owner must redeploy Railway; Live Trading stays OFF until the owner presses ON.

- Redeploy the always-on service on Railway with this commit (waits on the owner) and publish the site.
- Binance key accepts only the owner's Wi-Fi IP: the Railway service IP (shown on /bot after redeploy) must be added to the key's trusted IPs; a permanent IP needs Railway Pro Static Outbound IPs (owner's choice/cost).
- After that: confirm the service's key check is green on /bot, then the owner turns Live Trading ON.
- Untracked Binance positions (opened by hand) are not yet alerted.

- [x] Plan-25: June–November report delivered; 35 signals, 34 simulated trades, hypothetical $100 → $199.00.
- [x] Plan-28/29: ZoneSL/RR2 indicator installed (Plan-29 upload is byte-identical), previous source removed.
- [x] Plan-29 five-month backtest done (49 signals, 43 trades, $173.74)
- [x] Change the terminal heading to NAHID SIGNAL TERMINAL.
- [x] Plan-30: Sniper 5m report done (7,116 signals, 7,004 TP, 112 SL)
- [x] Plan-32: June–July backtest on the 40 coins done (1,892 signals, 274 trades, $100 → $55.82)
- [x] Plan-33: Sniper TP/SL % 5m report on 5 coins, June–July (320 trades, 254 TP, 66 SL)
- [x] Plan-34: June–July backtest per slot delivered (Files/plan34)
- [x] Plan-35: 15m signal-timeframe June–July backtest + repaint check (Files/plan35)
- [x] Plan-36: LinReg + Kalman Buy June–July backtest on NEAR/LINK/PENGU (Files/plan36); not added to the live bot
- [x] Plan-37: LinReg + Kalman Buy (Instant) June–July backtest, price/delay/repaint checks (Files/plan37); not added to the live bot
- [x] Plan-38: LinReg + Kalman Buy next-candle entry June–July backtest (Files/plan38); not added to the live bot
- [x] Plan-39: LinReg + Kalman Bot Logic backtest with 5-candle entry window and delayed SL (Files/plan39); not added to the live bot
- [x] Plan-40: LinReg + Kalman Bot Logic backtest with 3-candle entry window and SL delayed 2 candles (Files/plan40); not added to the live bot
- [x] Plan-41: own order-flow/footprint strategy, full June backtest on NEAR/LINK/PENGU at 1x (Files/plan41); $10 → $8.13; not added to the live bot
- [x] Plan-42: research signal tracker + AI Signal Lab page (June: 202 signals, 43 TP / 100 SL); live tracker not running continuously
- [x] Plan-43: 1-Minute Fibonacci Scalping signal backtester + Fib Scalper page (June: 3,020 signals, 450 TP / 726 SL, −475.6R net); live monitor built and verified
- Plan-43 live monitor needs its own always-on service to run continuously (waits on the owner: research/plan-43/railway.json + ENGINE_APP_URL + ENGINE_SHARED_SECRET).
- [x] Plan-44: Market Profile PBD / P-Setup backtest June–August 2026 + Market Profile page (67 signals, 19 TP / 9 SL / 39 invalidated, −12.6R net); reports in Files/plan44
- [x] Plan-45: Market Profile PBD backtest re-run with Take Profit fixed at exactly 1:3 (58 signals, 11 TP / 10 SL / 37 invalidated, −12.7R net); reports in Files/plan45
- [x] Plan-47: SMC + Volume re-run with Take Profit fixed at exactly 1:3 (38 signals, 5 TP / 17 SL / 16 missed, −5.80R net); previous report kept for comparison; reports in Files/plan47
- [x] Plan-46: SMC + Volume backtest June–July 2026 + SMC + Volume page replacing Market Profile (38 signals, 9 TP / 15 SL / 14 missed, +6.75R net); reports in Files/plan46
- [x] Plan-49: Strict EMA Volume Buy Filter v6 5m backtest June–August on NEAR/LINK/PENGU (34 signals, 11 TP / 23 SL; 22 trades, $10 → $10.34 at 1x); reports in Files/plan49; not added to the live bot
- [x] Plan-50: Final Optimized BUY Indicator v6 5m backtest June–August on NEAR/LINK/PENGU (59 signals, 21 TP / 38 SL; 36 trades, $10 → $10.55 at 1x); reports in Files/plan50; not added to the live bot
- [x] Plan-51/52: ICT CRT + CISD backtest June–July 2026 on NEAR/LINK + CRT + CISD page replacing SMC + Volume (309 signals, 52 TP / 171 SL / 86 missed, −59.25R net); reports in Files/plan51
- [x] Plan-53: ETM FX Daily Candle Delivery + Extreme Order Block backtest June–August 2026 on LINK/NEAR/PENGU/ENA/INJ + ETM FX Backtest page replacing CRT + CISD (63 signals, 5 TP / 41 SL / 17 missed, +22.86R net, −18.98R without the largest winner); reports in Files/plan53
- [x] Plan-54: ETM FX backtest with 1D + 5M + 1M entry confirmation, June–August 2026 on LINK/NEAR/PENGU/ENA/INJ; ETM FX page with month tabs (63 setups → 16 signals, 2 TP / 14 SL, +11.68R net, −8.12R without the largest winner; 19 missed / 22 invalidated setups); reports in Files/plan54
- [x] Plan-55/56: CISD 1H/1m signals-only spot backtest, June/July/November on NEAR/LINK/ENA/PENGU with the owner's Plan-56 definitions (Run A: 41 signals, 7 TP / 34 SL, +36R, +11.69R after fees; Run B: 29 signals, 5 TP / 24 SL, +26R, +16.08R after fees); reports in Files/plan56
- [x] Plan-57: CISD LONG Only v2 signals-only spot backtest, June/July/November on NEAR/LINK/ENA/PENGU (0 signals; 1,060 one-candle crossings, all rejected by the 16-candle downtrend rule); reports in Files/plan57
- [x] Plan-58: CISD LONG Only v2 window sensitivity study, 8 fixed variants on 24 spot coins, June/July/November (1 to 63 signals per variant; every variant negative after fees); reports in Files/plan58
- [x] Plan-59: CISD LONG Only v2, minimum 12 red candles, TP 10R, 75 spot coins, June/July/November, with a chart per signal (V1 4 signals 0 TP / 4 SL; V2 13 signals 0 TP / 13 SL); report, CSVs, charts and PDF contact sheet in Files/plan59
- [x] Plan-60: CISD Reversal Strategy LONG + SHORT, 1H setup / 1m entry, TP 1:10, 10 spot coins, June/July/November (9 setups, 8 trades, 1 TP / 7 SL, +3R before fees, −16.01R after); report and CSVs in Files/plan60
- [x] Plan-61: CISD Reversal five variants (A, B, B2, C, D) on 20 spot coins, 1 Jan – 18 Dec 2026, three cost versions (A 100 trades 9 TP / 91 SL −1R; C 263 trades 24 / 239 +1R; every variant negative after fees); report and CSVs in Files/plan61
- [x] Plan-62: CISD 1H/1m original PDF with no Stop Loss and TP 1.5%, 75 spot coins, June/July/November, followed to 19 Dec 13:00 UTC (885 signals, 861 TP HIT, 24 still open at −9% to −57%; +589.66% mark-to-market, +501.16% with fees); report, CSVs, charts and PDF contact sheet in Files/plan62
- [x] Plan-63: TEST 1 "BTC market filter" (F1 trend, F2 24h shock, F3 both) on the Plan-62 baseline, followed to 20 Dec 07:00 UTC (BASE 885 signals +573.66%; F1 359 +484.55%; F2 742 +418.03%; F3 342 +459.05%); report, CSVs, charts and PDF contact sheet in Files/plan63
- [x] Plan-64: CISD (Smart Risk method) 15m backtest, last 90 days on LINK/NEAR/PENGU futures (AISHB not available): 5 trades, 2 wins / 3 losses, +0.65R after costs; report and CSVs in Files/plan64
- [x] Plan-65: CISD (Smart Risk method) 15m with BTC filter, last 180 days on 11 futures pairs (AISHB not available): A without filter 123 trades −3.43R; B with filter 36 trades +1.83R after costs; report and CSVs in Files/plan65
- [x] Plan-66: CISD (Smart Risk method) 15m, BTC filter, fixed 1:3, last 365 days on 15 futures pairs (AISHB not available): with filter 76 trades PF 1.27 +15.33R; without 277 trades PF 0.95; out-of-sample only 19 trades, so not called profitable; report and CSVs in Files/plan66
- [x] Plan-68: 15M BOS + Origin Break + Retest (1H filter) futures backtest, June/July/November on NEAR/LINK/PENGU (473 signals, 71 TP / 263 SL / 139 not filled, −50R before fees); report and CSV in Files/plan68
- [x] Plan-69: CISD Strategy 15M entry / 4H filter futures backtest, June/July/November on NEAR/LINK (86 signals, 51 trades, 17 TP / 34 SL, PF 1.39, +14.14R after costs; sample too small to call profitable); report and CSVs in Files/plan69
- [x] Plan-70: CISD 15M entry only inside 4H order blocks, January 2023 to now on NEAR/LINK, compared with the previous version (new: 638 signals, 461 trades, 141 TP / 320 SL, PF 1.23, +77.26R after costs; previous: 952 trades, PF 1.04, +31.99R); report and CSVs in Files/plan70
- [x] Plan-71: Plan-70 rules on 15 futures pairs (AISHB not available), 5 filters and 3 entries tested alone, chosen on 2023-2024, tested once on 2025 to now (base 3,347 trades PF 0.95 −124.07R; only "first tap" helped; chosen combination on 2025 to now 372 trades PF 1.06 +17.14R: not called profitable); report and CSVs in Files/plan71
- [x] Plan-72: Supply & Demand (1H Flux Charts zones) + 5M FVG, RR 1:5 futures backtest, June/July/November on NEAR/LINK/PENGU (26 signal candles, 7 signals, 1 TP / 6 SL, −1R before costs, −5.90R after); report and CSV in Files/plan72
- [x] Plan-73: 4H Supply & Demand (Flux Charts zones, 4H only), entry at the signal candle close, RR 1:5 futures backtest, June/July/November on NEAR/LINK/PENGU (34 candles closed in a zone, 4 signals, 0 TP / 4 SL, −4R before costs, −4.95R after); report and CSV in Files/plan73
- [ ] Plan-67: Order Block + lower-timeframe CISD study (16 pairs, 2023 to now, comparisons A–L): brief read, not started

- [x] Plan-77: Volume Candle signal-only study completed, all 32 primary configurations × three coins × June/July/November 2026 and 16 separate breakout diagnostics. All primary variants negative net; best descriptive PF 0.89, −17.68R (B, 2x, ADX OFF, 25 candles, HOLD). 17 tests passed; independent check of 137,496 setup evaluations / 40,998 triggered evaluations / 432 cells: zero differences. Files/plan77 report, configurations CSV and full audit ZIP. Live systems untouched.
