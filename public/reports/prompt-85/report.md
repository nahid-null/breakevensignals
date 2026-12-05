# CRT + HTF Zones — 1-Year Binance USD-M Backtest

**Period:** 2025-12-05T09:15:00Z to 2026-12-05T09:15:00Z UTC

**Chart:** 15-minute USD-M perpetual candles

**Status:** Historical research only; no live strategy, orders, worker, Telegram, or stored trade history was changed.

## Results

| Metric | Result |
| --- | ---: |
| Starting main balance | $10.0000 |
| Final main balance (cash) | $-0.09206940 |
| Final equity (includes open P&L) | $-0.09206940 |
| Total confirmed signals | 391 |
| Trades opened | 6 |
| Signals queued at cutoff | 0 |
| Signals skipped because the main balance was non-positive | 385 |
| Winning / losing / breakeven closed trades | 4 / 2 / 0 |
| Stop-loss / take-profit exits | 0 / 4 |
| Liquidated positions / liquidation events | 2 / 2 |
| LONG / SHORT entries | 4 / 2 |
| Win rate | 66.6667% |
| Gross profit / gross loss | $2.700869 / $12.226936 |
| Trading fees (entry + exit) | $0.564319 |
| Net funding received / paid | $-0.001683 |
| Net P&L at cutoff | $-10.09206940 |
| Maximum drawdown | 100.799077% |
| Longest win / loss streak | 4 / 1 |
| Average net per closed trade | $-1.682012 |
| Average closed-trade duration | 172.7821 minutes |
| Open positions at cutoff | 0 |

**Important:** The plan says 15 coins but lists 14 symbols; all 14 listed symbols were tested, with no 15th invented.

**Closeout caveat:** The 1m mark-close assumption left $0.09206940 of negative paper cash after liquidation. No bankruptcy-price or insurance-fund cap is modeled; this is not real debt.

## Account settings

| Setting | Value |
| --- | --- |
| Starting main balance | $10.00 |
| Margin per entry | 10.00% of current main balance |
| Simulated leverage | 300x |
| Maximum simultaneous trades | 2 |
| Cross collateral | Full main balance shared across open trades |
| Taker fee assumption | 0.050% per side |
| Synthetic maintenance rate | 0.50% of marked notional |

## Coin-by-coin results

| Coin | Binance contract | Signals | Trades | Wins | Losses | Stops | Targets | Liquidated | Queued | Win rate | Net P&L |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| SOLUSDT | SOLUSDT | 39 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — | $0.0000 |
| ADAUSDT | ADAUSDT | 19 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — | $0.0000 |
| SUIUSDT | SUIUSDT | 31 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — | $0.0000 |
| DOTUSDT | DOTUSDT | 27 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — | $0.0000 |
| SEIUSDT | SEIUSDT | 22 | 2 | 1 | 1 | 0 | 1 | 1 | 0 | 50% | $-8.8748 |
| TIAUSDT | TIAUSDT | 25 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — | $0.0000 |
| INJUSDT | INJUSDT | 31 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — | $0.0000 |
| LINKUSDT | LINKUSDT | 35 | 1 | 1 | 0 | 0 | 1 | 0 | 0 | 100% | $0.3633 |
| TAOUSDT | TAOUSDT | 21 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — | $0.0000 |
| OPUSDT | OPUSDT | 23 | 1 | 0 | 1 | 0 | 0 | 1 | 0 | 0% | $-3.3427 |
| WLDUSDT | WLDUSDT | 20 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — | $0.0000 |
| DOGEUSDT | DOGEUSDT | 37 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | — | $0.0000 |
| PEPEUSDT | 1000PEPEUSDT | 31 | 1 | 1 | 0 | 0 | 1 | 0 | 0 | 100% | $1.0490 |
| SHIBUSDT | 1000SHIBUSDT | 30 | 1 | 1 | 0 | 0 | 1 | 0 | 0 | 100% | $0.7131 |

## Indicator settings used

- **chartTimeframe:** 15m
- **higherTimeframe:** 4h
- **higherTimeframeCandleSize:** Big (2.1 × ATR)
- **entryMode:** FVGs
- **requireRetracement:** false
- **zoneTimeframe1:** 4h
- **zoneTimeframe2:** 1h
- **useOrderBlocks:** true
- **useFvgs:** true
- **tpSlMethod:** Dynamic
- **dynamicRisk:** High (8 × ATR(50) stop; target = 0.39 × stop distance)

## Trade ledger

| ID | Coin | Side | Signal UTC | Signal price | Fill UTC | Fill price | SL | TP | Exit | Exit UTC | Exit price | Net |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| P85-00001 | SEIUSDT | SHORT | 2025-12-07T14:45:00Z | 0.1256 | 2025-12-07T14:45:00Z | 0.1256 | 0.1317624288 | 0.123196652768 | LIQUIDATED | 2025-12-07T15:56:00Z | 0.12935969 | $-9.28464 |
| P85-00002 | SEIUSDT | LONG | 2025-12-09T15:30:00Z | 0.1345 | 2025-12-09T15:30:00Z | 0.1345 | 0.127565816 | 0.13720433176 | TAKE PROFIT | 2025-12-09T15:51:39.993Z | 0.13720433176 | $0.40983 |
| P85-00003 | LINKUSDT | LONG | 2025-12-09T15:30:00Z | 13.948 | 2025-12-09T15:30:00Z | 13.948 | 13.2972234736 | 14.201802845296 | TAKE PROFIT | 2025-12-09T15:45:02.491Z | 14.201802845296 | $0.36332 |
| P85-00004 | PEPEUSDT | LONG | 2025-12-09T16:00:00Z | 0.0000048385 | 2025-12-09T16:00:00Z | 0.0000048385 | 0.000004536347 | 0.00000495634 | TAKE PROFIT | 2025-12-09T16:15:46.038Z | 0.00000495634 | $1.04903 |
| P85-00005 | SHIBUSDT | SHORT | 2025-12-13T17:30:00Z | 0.000008328 | 2025-12-13T17:30:00Z | 0.000008328 | 0.000008551609 | 0.000008240793 | TAKE PROFIT | 2025-12-14T06:31:13.027Z | 0.000008240793 | $0.71307 |
| P85-00006 | OPUSDT | LONG | 2025-12-15T12:45:00Z | 0.3138 | 2025-12-15T12:45:00Z | 0.3138 | 0.299262136 | 0.31946976696 | LIQUIDATED | 2025-12-15T14:57:00Z | 0.30335231 | $-3.34268 |

## Signals and queued entries

| Coin | Side | Signal UTC | Signal price | Fill UTC | Fill price | SL | TP | Status | Reason |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| SEIUSDT | SHORT | 2025-12-07T14:45:00Z | 0.1256 | 2025-12-07T14:45:00Z | 0.1256 | 0.1317624288 | 0.123196652768 | OPENED | — |
| LINKUSDT | LONG | 2025-12-09T15:30:00Z | 13.948 | 2025-12-09T15:30:00Z | 13.948 | 13.2972234736 | 14.201802845296 | OPENED | — |
| SEIUSDT | LONG | 2025-12-09T15:30:00Z | 0.1345 | 2025-12-09T15:30:00Z | 0.1345 | 0.127565816 | 0.13720433176 | OPENED | — |
| PEPEUSDT | LONG | 2025-12-09T16:00:00Z | 0.0000048385 | 2025-12-09T16:00:00Z | 0.0000048385 | 0.000004536347 | 0.00000495634 | OPENED | — |
| SHIBUSDT | SHORT | 2025-12-13T17:30:00Z | 0.000008328 | 2025-12-13T17:30:00Z | 0.000008328 | 0.000008551609 | 0.000008240793 | OPENED | — |
| OPUSDT | LONG | 2025-12-15T12:45:00Z | 0.3138 | 2025-12-15T12:45:00Z | 0.3138 | 0.299262136 | 0.31946976696 | OPENED | — |
| TAOUSDT | SHORT | 2025-12-18T17:30:00Z | 225.2 | — | — | 241.9015097048 | 218.686411215128 | SKIPPED | Main balance was non-positive |
| SHIBUSDT | SHORT | 2025-12-21T11:00:00Z | 0.000007386 | — | — | 0.000007554092 | 0.000007320444 | SKIPPED | Main balance was non-positive |
| WLDUSDT | SHORT | 2025-12-21T11:00:00Z | 0.5168 | — | — | 0.5336400952 | 0.510232362872 | SKIPPED | Main balance was non-positive |
| ADAUSDT | SHORT | 2025-12-22T02:30:00Z | 0.363 | — | — | 0.3800575224 | 0.356347566264 | SKIPPED | Main balance was non-positive |
| PEPEUSDT | SHORT | 2025-12-22T02:30:00Z | 0.0000039601 | — | — | 0.00000416135 | 0.000003881612 | SKIPPED | Main balance was non-positive |
| TAOUSDT | SHORT | 2025-12-22T02:30:00Z | 221.28 | — | — | 232.060030744 | 217.07578800984 | SKIPPED | Main balance was non-positive |
| TIAUSDT | SHORT | 2025-12-22T02:30:00Z | 0.4561 | — | — | 0.4823424248 | 0.445865454328 | SKIPPED | Main balance was non-positive |
| OPUSDT | SHORT | 2025-12-22T09:15:00Z | 0.2751 | — | — | 0.2887928968 | 0.269759770248 | SKIPPED | Main balance was non-positive |
| SEIUSDT | SHORT | 2025-12-22T09:15:00Z | 0.1116 | — | — | 0.1171791048 | 0.109424149128 | SKIPPED | Main balance was non-positive |
| DOGEUSDT | LONG | 2025-12-22T12:00:00Z | 0.1328 | — | — | 0.1282415256 | 0.134577805016 | SKIPPED | Main balance was non-positive |
| TAOUSDT | LONG | 2025-12-26T02:45:00Z | 226.88 | — | — | 215.7712266656 | 231.212421600416 | SKIPPED | Main balance was non-positive |
| WLDUSDT | LONG | 2025-12-26T17:45:00Z | 0.4898 | — | — | 0.4674856552 | 0.498502594472 | SKIPPED | Main balance was non-positive |
| SHIBUSDT | LONG | 2025-12-27T11:15:00Z | 0.000007199 | — | — | 0.000007045459 | 0.000007258881 | SKIPPED | Main balance was non-positive |
| DOTUSDT | LONG | 2025-12-28T05:45:00Z | 1.89 | — | — | 1.8065708632 | 1.922537363352 | SKIPPED | Main balance was non-positive |
| INJUSDT | SHORT | 2025-12-28T13:00:00Z | 4.774 | — | — | 4.924812012 | 4.71518331532 | SKIPPED | Main balance was non-positive |
| DOGEUSDT | LONG | 2025-12-29T02:00:00Z | 0.12571 | — | — | 0.1225240032 | 0.126952538752 | SKIPPED | Main balance was non-positive |
| OPUSDT | SHORT | 2025-12-31T09:00:00Z | 0.2683 | — | — | 0.2782969296 | 0.264401197456 | SKIPPED | Main balance was non-positive |
| SUIUSDT | LONG | 2026-01-01T17:30:00Z | 1.4427 | — | — | 1.4018545296 | 1.458629733456 | SKIPPED | Main balance was non-positive |
| SHIBUSDT | LONG | 2026-01-02T13:00:00Z | 0.000007754 | — | — | 0.000007427202 | 0.000007881451 | SKIPPED | Main balance was non-positive |
| DOGEUSDT | LONG | 2026-01-03T21:00:00Z | 0.14226 | — | — | 0.1366605832 | 0.144443772552 | SKIPPED | Main balance was non-positive |
| INJUSDT | LONG | 2026-01-04T03:30:00Z | 5.007 | — | — | 4.7624143688 | 5.102388396168 | SKIPPED | Main balance was non-positive |
| TAOUSDT | LONG | 2026-01-04T15:30:00Z | 267.32 | — | — | 251.0115044848 | 273.680313250928 | SKIPPED | Main balance was non-positive |
| WLDUSDT | SHORT | 2026-01-05T04:45:00Z | 0.5893 | — | — | 0.6322303008 | 0.572557182688 | SKIPPED | Main balance was non-positive |
| SOLUSDT | SHORT | 2026-01-07T14:30:00Z | 137.18 | — | — | 142.207746876 | 135.21917871836 | SKIPPED | Main balance was non-positive |
| SHIBUSDT | SHORT | 2026-01-07T15:30:00Z | 0.000008855 | — | — | 0.000009363224 | 0.000008656793 | SKIPPED | Main balance was non-positive |
| DOTUSDT | SHORT | 2026-01-07T20:30:00Z | 2.125 | — | — | 2.2514474536 | 2.075685493096 | SKIPPED | Main balance was non-positive |
| INJUSDT | SHORT | 2026-01-07T20:30:00Z | 5.246 | — | — | 5.593754836 | 5.11037561396 | SKIPPED | Main balance was non-positive |
| ADAUSDT | LONG | 2026-01-08T01:15:00Z | 0.403 | — | — | 0.3821479896 | 0.411132284056 | SKIPPED | Main balance was non-positive |
| SOLUSDT | SHORT | 2026-01-08T06:30:00Z | 135.01 | — | — | 140.350167536 | 132.92733466096 | SKIPPED | Main balance was non-positive |
| SOLUSDT | SHORT | 2026-01-09T17:45:00Z | 137.59 | — | — | 144.2140748504 | 135.006610808344 | SKIPPED | Main balance was non-positive |
| SUIUSDT | LONG | 2026-01-11T05:00:00Z | 1.8127 | — | — | 1.7542753496 | 1.835485613656 | SKIPPED | Main balance was non-positive |
| SOLUSDT | LONG | 2026-01-12T15:45:00Z | 142.15 | — | — | 136.7417129792 | 144.259231938112 | SKIPPED | Main balance was non-positive |
| ADAUSDT | LONG | 2026-01-13T14:45:00Z | 0.4013 | — | — | 0.3844786312 | 0.407860333832 | SKIPPED | Main balance was non-positive |
| DOGEUSDT | LONG | 2026-01-13T14:45:00Z | 0.14147 | — | — | 0.1364832672 | 0.143414825792 | SKIPPED | Main balance was non-positive |
| SHIBUSDT | LONG | 2026-01-13T14:45:00Z | 0.000008769 | — | — | 0.000008439174 | 0.000008897632 | SKIPPED | Main balance was non-positive |
| SUIUSDT | LONG | 2026-01-13T14:45:00Z | 1.8257 | — | — | 1.7468851504 | 1.856437791344 | SKIPPED | Main balance was non-positive |
| SEIUSDT | SHORT | 2026-01-15T18:30:00Z | 0.12 | — | — | 0.1262125768 | 0.117577095048 | SKIPPED | Main balance was non-positive |
| TIAUSDT | SHORT | 2026-01-16T03:45:00Z | 0.5576 | — | — | 0.586549652 | 0.54630963572 | SKIPPED | Main balance was non-positive |
| PEPEUSDT | SHORT | 2026-01-18T23:30:00Z | 0.0000055638 | — | — | 0.00000581793 | 0.000005464689 | SKIPPED | Main balance was non-positive |
| SUIUSDT | SHORT | 2026-01-21T12:15:00Z | 1.4607 | — | — | 1.5318213784 | 1.432962662424 | SKIPPED | Main balance was non-positive |
| INJUSDT | SHORT | 2026-01-25T16:30:00Z | 4.339 | — | — | 4.5116783704 | 4.271655435544 | SKIPPED | Main balance was non-positive |
| SUIUSDT | LONG | 2026-01-28T23:00:00Z | 1.416 | — | — | 1.3486125872 | 1.442281090992 | SKIPPED | Main balance was non-positive |
| DOTUSDT | SHORT | 2026-02-01T07:00:00Z | 1.542 | — | — | 1.6512756904 | 1.499382480744 | SKIPPED | Main balance was non-positive |
| PEPEUSDT | SHORT | 2026-02-01T11:00:00Z | 0.000004221 | — | — | 0.00000455945 | 0.000004089004 | SKIPPED | Main balance was non-positive |
| SUIUSDT | SHORT | 2026-02-01T11:00:00Z | 1.1346 | — | — | 1.22165066 | 1.1006502426 | SKIPPED | Main balance was non-positive |
| SOLUSDT | SHORT | 2026-02-01T14:45:00Z | 102.35 | — | — | 109.5749997008 | 99.532250116688 | SKIPPED | Main balance was non-positive |
| SEIUSDT | LONG | 2026-02-02T00:45:00Z | 0.0864 | — | — | 0.0793473864 | 0.089150519304 | SKIPPED | Main balance was non-positive |
| OPUSDT | SHORT | 2026-02-03T16:15:00Z | 0.2178 | — | — | 0.2337989352 | 0.211560415272 | SKIPPED | Main balance was non-positive |
| DOTUSDT | SHORT | 2026-02-03T16:45:00Z | 1.492 | — | — | 1.5876159016 | 1.454709798376 | SKIPPED | Main balance was non-positive |
| LINKUSDT | SHORT | 2026-02-03T16:45:00Z | 9.535 | — | — | 10.1355159544 | 9.300798777784 | SKIPPED | Main balance was non-positive |
| INJUSDT | SHORT | 2026-02-04T14:00:00Z | 3.55 | — | — | 3.758234664 | 3.46878848104 | SKIPPED | Main balance was non-positive |
| DOTUSDT | LONG | 2026-02-04T23:45:00Z | 1.466 | — | — | 1.3484393696 | 1.511848645856 | SKIPPED | Main balance was non-positive |
| SHIBUSDT | SHORT | 2026-02-05T11:15:00Z | 0.000006288 | — | — | 0.000006747013 | 0.000006108985 | SKIPPED | Main balance was non-positive |
| WLDUSDT | SHORT | 2026-02-05T15:30:00Z | 0.3688 | — | — | 0.4061942032 | 0.354216260752 | SKIPPED | Main balance was non-positive |
| OPUSDT | SHORT | 2026-02-06T00:30:00Z | 0.1665 | — | — | 0.1996182984 | 0.153583863624 | SKIPPED | Main balance was non-positive |
| SOLUSDT | LONG | 2026-02-07T12:30:00Z | 86.17 | — | — | 79.2526905512 | 88.867750685032 | SKIPPED | Main balance was non-positive |
| TIAUSDT | LONG | 2026-02-07T12:30:00Z | 0.3428 | — | — | 0.3159759872 | 0.353261364992 | SKIPPED | Main balance was non-positive |
| LINKUSDT | LONG | 2026-02-08T11:30:00Z | 8.921 | — | — | 8.4813793608 | 9.092452049288 | SKIPPED | Main balance was non-positive |
| INJUSDT | SHORT | 2026-02-10T18:45:00Z | 3.026 | — | — | 3.1812162528 | 2.965465661408 | SKIPPED | Main balance was non-positive |
| OPUSDT | SHORT | 2026-02-10T18:45:00Z | 0.1815 | — | — | 0.1918767352 | 0.177453073272 | SKIPPED | Main balance was non-positive |
| PEPEUSDT | SHORT | 2026-02-12T12:30:00Z | 0.0000037058 | — | — | 0.000003922286 | 0.00000362137 | SKIPPED | Main balance was non-positive |
| LINKUSDT | LONG | 2026-02-14T08:00:00Z | 8.882 | — | — | 8.5868364896 | 8.997113769056 | SKIPPED | Main balance was non-positive |
| SHIBUSDT | LONG | 2026-02-16T00:00:00Z | 0.000006543 | — | — | 0.000006173038 | 0.000006687285 | SKIPPED | Main balance was non-positive |
| TIAUSDT | LONG | 2026-02-16T12:45:00Z | 0.3448 | — | — | 0.328145804 | 0.35129513644 | SKIPPED | Main balance was non-positive |
| INJUSDT | SHORT | 2026-02-17T09:00:00Z | 3.109 | — | — | 3.2395262536 | 3.058094761096 | SKIPPED | Main balance was non-positive |
| WLDUSDT | SHORT | 2026-02-17T09:00:00Z | 0.3958 | — | — | 0.4133903704 | 0.388939755544 | SKIPPED | Main balance was non-positive |
| OPUSDT | SHORT | 2026-02-20T03:15:00Z | 0.1292 | — | — | 0.1461170552 | 0.122602348472 | SKIPPED | Main balance was non-positive |
| INJUSDT | SHORT | 2026-02-23T14:15:00Z | 3.459 | — | — | 3.6848528352 | 3.370917394272 | SKIPPED | Main balance was non-positive |
| DOTUSDT | SHORT | 2026-02-24T09:30:00Z | 1.243 | — | — | 1.3048171 | 1.218891331 | SKIPPED | Main balance was non-positive |
| SHIBUSDT | SHORT | 2026-02-25T06:00:00Z | 0.000005925 | — | — | 0.000006176286 | 0.000005826998 | SKIPPED | Main balance was non-positive |
| SHIBUSDT | SHORT | 2026-02-27T10:15:00Z | 0.000005928 | — | — | 0.000006191113 | 0.000005825386 | SKIPPED | Main balance was non-positive |
| ADAUSDT | SHORT | 2026-03-01T17:15:00Z | 0.2763 | — | — | 0.2927289104 | 0.269892724944 | SKIPPED | Main balance was non-positive |
| DOGEUSDT | SHORT | 2026-03-01T17:15:00Z | 0.0927 | — | — | 0.0979989776 | 0.090633398736 | SKIPPED | Main balance was non-positive |
| INJUSDT | SHORT | 2026-03-01T17:15:00Z | 3.027 | — | — | 3.2088591312 | 2.956074938832 | SKIPPED | Main balance was non-positive |
| OPUSDT | SHORT | 2026-03-01T17:15:00Z | 0.1212 | — | — | 0.1303433408 | 0.117634097088 | SKIPPED | Main balance was non-positive |
| SHIBUSDT | SHORT | 2026-03-01T17:15:00Z | 0.000005567 | — | — | 0.000005868538 | 0.0000054494 | SKIPPED | Main balance was non-positive |
| WLDUSDT | SHORT | 2026-03-01T17:15:00Z | 0.3868 | — | — | 0.4099357384 | 0.377777062024 | SKIPPED | Main balance was non-positive |
| PEPEUSDT | SHORT | 2026-03-01T19:30:00Z | 0.0000034479 | — | — | 0.000003688111 | 0.000003354218 | SKIPPED | Main balance was non-positive |
| ADAUSDT | LONG | 2026-03-02T01:00:00Z | 0.2763 | — | — | 0.2599431944 | 0.282679154184 | SKIPPED | Main balance was non-positive |
| SOLUSDT | LONG | 2026-03-02T01:00:00Z | 84.95 | — | — | 79.7229192728 | 86.988561483608 | SKIPPED | Main balance was non-positive |
| PEPEUSDT | LONG | 2026-03-03T16:00:00Z | 0.0000034674 | — | — | 0.000003216272 | 0.00000356534 | SKIPPED | Main balance was non-positive |
| LINKUSDT | LONG | 2026-03-03T16:30:00Z | 8.891 | — | — | 8.3927041392 | 9.085335385712 | SKIPPED | Main balance was non-positive |
| SUIUSDT | LONG | 2026-03-03T16:30:00Z | 0.9226 | — | — | 0.8608216904 | 0.946693540744 | SKIPPED | Main balance was non-positive |
| SOLUSDT | LONG | 2026-03-03T22:30:00Z | 85.82 | — | — | 80.0464049432 | 88.071702072152 | SKIPPED | Main balance was non-positive |
| SHIBUSDT | LONG | 2026-03-04T15:45:00Z | 0.000005722 | — | — | 0.000005416238 | 0.000005841247 | SKIPPED | Main balance was non-positive |
| PEPEUSDT | SHORT | 2026-03-05T12:00:00Z | 0.0000035428 | — | — | 0.000003773511 | 0.000003452823 | SKIPPED | Main balance was non-positive |
| DOGEUSDT | LONG | 2026-03-06T07:45:00Z | 0.09406 | — | — | 0.0899481568 | 0.095663618848 | SKIPPED | Main balance was non-positive |
| SOLUSDT | SHORT | 2026-03-06T09:30:00Z | 87.27 | — | — | 91.3864273256 | 85.664593343016 | SKIPPED | Main balance was non-positive |
| LINKUSDT | SHORT | 2026-03-06T12:00:00Z | 9.068 | — | — | 9.4430146008 | 8.921744305688 | SKIPPED | Main balance was non-positive |
| ADAUSDT | SHORT | 2026-03-07T13:00:00Z | 0.2572 | — | — | 0.2649585952 | 0.254174147872 | SKIPPED | Main balance was non-positive |
| PEPEUSDT | SHORT | 2026-03-07T14:30:00Z | 0.0000032658 | — | — | 0.000003406163 | 0.000003211058 | SKIPPED | Main balance was non-positive |
| SOLUSDT | SHORT | 2026-03-07T18:15:00Z | 83.26 | — | — | 85.9151171128 | 82.224504326008 | SKIPPED | Main balance was non-positive |
| SUIUSDT | SHORT | 2026-03-08T00:45:00Z | 0.891 | — | — | 0.9202721064 | 0.879583878504 | SKIPPED | Main balance was non-positive |
| OPUSDT | LONG | 2026-03-08T19:30:00Z | 0.1171 | — | — | 0.1113349104 | 0.119348384944 | SKIPPED | Main balance was non-positive |
| TAOUSDT | LONG | 2026-03-09T03:00:00Z | 188.78 | — | — | 173.7452264104 | 194.643561699944 | SKIPPED | Main balance was non-positive |
| ADAUSDT | LONG | 2026-03-10T00:45:00Z | 0.2581 | — | — | 0.2450416408 | 0.263192760088 | SKIPPED | Main balance was non-positive |
| SHIBUSDT | LONG | 2026-03-10T03:00:00Z | 0.000005543 | — | — | 0.00000528691 | 0.000005642875 | SKIPPED | Main balance was non-positive |
| SOLUSDT | SHORT | 2026-03-10T04:00:00Z | 85.52 | — | — | 89.7758497392 | 83.860218601712 | SKIPPED | Main balance was non-positive |
| PEPEUSDT | LONG | 2026-03-10T09:45:00Z | 0.0000033893 | — | — | 0.00000320689 | 0.00000346044 | SKIPPED | Main balance was non-positive |
| ADAUSDT | LONG | 2026-03-10T15:00:00Z | 0.2719 | — | — | 0.2568898696 | 0.277753950856 | SKIPPED | Main balance was non-positive |
| LINKUSDT | SHORT | 2026-03-11T08:00:00Z | 8.884 | — | — | 9.2330127704 | 8.747885019544 | SKIPPED | Main balance was non-positive |
| PEPEUSDT | LONG | 2026-03-12T22:15:00Z | 0.0000033596 | — | — | 0.000003188446 | 0.00000342635 | SKIPPED | Main balance was non-positive |
| ADAUSDT | LONG | 2026-03-13T00:30:00Z | 0.2693 | — | — | 0.2577604536 | 0.273800423096 | SKIPPED | Main balance was non-positive |
| SEIUSDT | LONG | 2026-03-14T11:30:00Z | 0.06619 | — | — | 0.0632961136 | 0.067318615696 | SKIPPED | Main balance was non-positive |
| LINKUSDT | LONG | 2026-03-14T22:00:00Z | 9.084 | — | — | 8.8666810512 | 9.168754390032 | SKIPPED | Main balance was non-positive |
| DOGEUSDT | LONG | 2026-03-15T22:00:00Z | 0.09582 | — | — | 0.0927825752 | 0.097004595672 | SKIPPED | Main balance was non-positive |
| PEPEUSDT | LONG | 2026-03-15T22:00:00Z | 0.0000033858 | — | — | 0.000003268809 | 0.000003431427 | SKIPPED | Main balance was non-positive |
| WLDUSDT | LONG | 2026-03-15T22:00:00Z | 0.3639 | — | — | 0.350531304 | 0.36911379144 | SKIPPED | Main balance was non-positive |
| ADAUSDT | LONG | 2026-03-15T23:00:00Z | 0.2706 | — | — | 0.2607788752 | 0.274430238672 | SKIPPED | Main balance was non-positive |
| LINKUSDT | LONG | 2026-03-15T23:00:00Z | 9.479 | — | — | 9.1637421504 | 9.601950561344 | SKIPPED | Main balance was non-positive |
| SUIUSDT | LONG | 2026-03-15T23:00:00Z | 1.029 | — | — | 0.9895050336 | 1.044403036896 | SKIPPED | Main balance was non-positive |
| TAOUSDT | SHORT | 2026-03-19T11:15:00Z | 247.19 | — | — | 268.365958996 | 238.93137599156 | SKIPPED | Main balance was non-positive |
| PEPEUSDT | LONG | 2026-03-21T15:45:00Z | 0.0000034333 | — | — | 0.00000333665 | 0.000003470994 | SKIPPED | Main balance was non-positive |
| DOGEUSDT | LONG | 2026-03-21T16:00:00Z | 0.09458 | — | — | 0.0922933936 | 0.095471776496 | SKIPPED | Main balance was non-positive |
| DOGEUSDT | LONG | 2026-03-25T16:45:00Z | 0.09684 | — | — | 0.0930167368 | 0.098331072648 | SKIPPED | Main balance was non-positive |
| TAOUSDT | LONG | 2026-03-26T13:30:00Z | 343.17 | — | — | 305.1613829824 | 357.993360636864 | SKIPPED | Main balance was non-positive |
| LINKUSDT | SHORT | 2026-03-28T13:00:00Z | 8.512 | — | — | 8.7270245408 | 8.428140429088 | SKIPPED | Main balance was non-positive |
| SEIUSDT | SHORT | 2026-04-02T18:00:00Z | 0.05084 | — | — | 0.053675456 | 0.04973417216 | SKIPPED | Main balance was non-positive |
| INJUSDT | SHORT | 2026-04-02T18:15:00Z | 2.745 | — | — | 2.8596759616 | 2.700276374976 | SKIPPED | Main balance was non-positive |
| SHIBUSDT | SHORT | 2026-04-02T18:15:00Z | 0.000005813 | — | — | 0.000006044147 | 0.000005722853 | SKIPPED | Main balance was non-positive |
| DOTUSDT | SHORT | 2026-04-04T14:15:00Z | 1.247 | — | — | 1.2803692912 | 1.233985976432 | SKIPPED | Main balance was non-positive |
| TIAUSDT | SHORT | 2026-04-05T17:15:00Z | 0.2812 | — | — | 0.2903816296 | 0.277619164456 | SKIPPED | Main balance was non-positive |
| WLDUSDT | SHORT | 2026-04-06T21:30:00Z | 0.2488 | — | — | 0.2632973776 | 0.243146022736 | SKIPPED | Main balance was non-positive |
| SHIBUSDT | LONG | 2026-04-07T05:00:00Z | 0.000005882 | — | — | 0.000005710066 | 0.000005949054 | SKIPPED | Main balance was non-positive |
| SUIUSDT | SHORT | 2026-04-07T10:45:00Z | 0.8712 | — | — | 0.90422424 | 0.8583205464 | SKIPPED | Main balance was non-positive |
| DOGEUSDT | LONG | 2026-04-07T20:15:00Z | 0.09232 | — | — | 0.089525504 | 0.09340985344 | SKIPPED | Main balance was non-positive |
| PEPEUSDT | SHORT | 2026-04-08T19:00:00Z | 0.0000035355 | — | — | 0.00000371827 | 0.00000346422 | SKIPPED | Main balance was non-positive |
| PEPEUSDT | LONG | 2026-04-09T20:15:00Z | 0.0000035455 | — | — | 0.00000338265 | 0.000003609012 | SKIPPED | Main balance was non-positive |
| DOGEUSDT | LONG | 2026-04-11T19:00:00Z | 0.09392 | — | — | 0.0916751848 | 0.094795477928 | SKIPPED | Main balance was non-positive |
| DOTUSDT | LONG | 2026-04-11T19:00:00Z | 1.301 | — | — | 1.2524774008 | 1.319923813688 | SKIPPED | Main balance was non-positive |
| INJUSDT | LONG | 2026-04-11T19:00:00Z | 3.057 | — | — | 2.9671093672 | 3.092057346792 | SKIPPED | Main balance was non-positive |
| SOLUSDT | LONG | 2026-04-11T19:00:00Z | 85.45 | — | — | 83.3266690864 | 86.278099056304 | SKIPPED | Main balance was non-positive |
| LINKUSDT | SHORT | 2026-04-12T22:30:00Z | 8.733 | — | — | 8.9723962424 | 8.639635465464 | SKIPPED | Main balance was non-positive |
| PEPEUSDT | SHORT | 2026-04-12T22:30:00Z | 0.000003464 | — | — | 0.000003603845 | 0.000003409461 | SKIPPED | Main balance was non-positive |
| ADAUSDT | SHORT | 2026-04-13T18:15:00Z | 0.2379 | — | — | 0.2469725856 | 0.234361691616 | SKIPPED | Main balance was non-positive |
| TIAUSDT | LONG | 2026-04-13T19:45:00Z | 0.2996 | — | — | 0.2876484656 | 0.304261098416 | SKIPPED | Main balance was non-positive |
| INJUSDT | LONG | 2026-04-13T21:45:00Z | 2.98 | — | — | 2.881698104 | 3.01833773944 | SKIPPED | Main balance was non-positive |
| TIAUSDT | SHORT | 2026-04-14T15:30:00Z | 0.3076 | — | — | 0.3197331496 | 0.302868071656 | SKIPPED | Main balance was non-positive |
| SUIUSDT | SHORT | 2026-04-15T07:45:00Z | 0.9273 | — | — | 0.959834624 | 0.91461149664 | SKIPPED | Main balance was non-positive |
| INJUSDT | LONG | 2026-04-15T16:30:00Z | 3.135 | — | — | 3.0166961264 | 3.181138510704 | SKIPPED | Main balance was non-positive |
| SOLUSDT | LONG | 2026-04-15T16:30:00Z | 84.49 | — | — | 81.5837789272 | 85.623426218392 | SKIPPED | Main balance was non-positive |
| SHIBUSDT | LONG | 2026-04-16T02:45:00Z | 0.000006087 | — | — | 0.000005887786 | 0.000006164694 | SKIPPED | Main balance was non-positive |
| INJUSDT | LONG | 2026-04-16T15:30:00Z | 3.364 | — | — | 3.1256182952 | 3.456968864872 | SKIPPED | Main balance was non-positive |
| LINKUSDT | LONG | 2026-04-16T15:30:00Z | 9.303 | — | — | 8.93822754 | 9.4452612594 | SKIPPED | Main balance was non-positive |
| SOLUSDT | SHORT | 2026-04-19T01:45:00Z | 85.63 | — | — | 87.8158220032 | 84.777529418752 | SKIPPED | Main balance was non-positive |
| ADAUSDT | SHORT | 2026-04-19T07:30:00Z | 0.2445 | — | — | 0.2533826792 | 0.241035755112 | SKIPPED | Main balance was non-positive |
| DOGEUSDT | SHORT | 2026-04-19T07:30:00Z | 0.09365 | — | — | 0.0965670584 | 0.092512347224 | SKIPPED | Main balance was non-positive |
| SUIUSDT | SHORT | 2026-04-19T22:15:00Z | 0.9257 | — | — | 0.9650530632 | 0.910352305352 | SKIPPED | Main balance was non-positive |
| SUIUSDT | LONG | 2026-04-22T11:00:00Z | 0.9719 | — | — | 0.9385027864 | 0.984924913304 | SKIPPED | Main balance was non-positive |
| SOLUSDT | SHORT | 2026-04-23T17:30:00Z | 84.97 | — | — | 87.4630559176 | 83.997708192136 | SKIPPED | Main balance was non-positive |
| DOGEUSDT | LONG | 2026-04-24T21:15:00Z | 0.09893 | — | — | 0.0959451488 | 0.100094091968 | SKIPPED | Main balance was non-positive |
| LINKUSDT | LONG | 2026-04-26T18:30:00Z | 9.493 | — | — | 9.3217154784 | 9.559800963424 | SKIPPED | Main balance was non-positive |
| PEPEUSDT | SHORT | 2026-04-27T15:30:00Z | 0.0000038065 | — | — | 0.000003977338 | 0.000003739873 | SKIPPED | Main balance was non-positive |
| SOLUSDT | SHORT | 2026-04-29T12:30:00Z | 84.1 | — | — | 86.0401581344 | 83.343338327584 | SKIPPED | Main balance was non-positive |
| SOLUSDT | LONG | 2026-05-01T00:30:00Z | 83.22 | — | — | 81.3366590976 | 83.954502951936 | SKIPPED | Main balance was non-positive |
| LINKUSDT | LONG | 2026-05-01T08:30:00Z | 9.178 | — | — | 8.984314036 | 9.25353752596 | SKIPPED | Main balance was non-positive |
| DOGEUSDT | SHORT | 2026-05-03T23:45:00Z | 0.10832 | — | — | 0.1114896344 | 0.107083842584 | SKIPPED | Main balance was non-positive |
| PEPEUSDT | SHORT | 2026-05-03T23:45:00Z | 0.0000039502 | — | — | 0.000004081753 | 0.000003898894 | SKIPPED | Main balance was non-positive |
| TIAUSDT | SHORT | 2026-05-03T23:45:00Z | 0.3474 | — | — | 0.3603262232 | 0.342358772952 | SKIPPED | Main balance was non-positive |
| TIAUSDT | LONG | 2026-05-04T15:15:00Z | 0.3529 | — | — | 0.3343402736 | 0.360138293296 | SKIPPED | Main balance was non-positive |
| WLDUSDT | LONG | 2026-05-04T15:15:00Z | 0.239 | — | — | 0.2278520032 | 0.243347718752 | SKIPPED | Main balance was non-positive |
| SUIUSDT | LONG | 2026-05-10T14:15:00Z | 1.1519 | — | — | 1.0733027336 | 1.182552933896 | SKIPPED | Main balance was non-positive |
| WLDUSDT | SHORT | 2026-05-12T08:30:00Z | 0.2733 | — | — | 0.2906715984 | 0.266525076624 | SKIPPED | Main balance was non-positive |
| SOLUSDT | SHORT | 2026-05-12T10:45:00Z | 95.11 | — | — | 98.4597080536 | 93.803613859096 | SKIPPED | Main balance was non-positive |
| DOGEUSDT | LONG | 2026-05-13T10:00:00Z | 0.11422 | — | — | 0.110241436 | 0.11577163996 | SKIPPED | Main balance was non-positive |
| SOLUSDT | SHORT | 2026-05-13T10:30:00Z | 95.08 | — | — | 97.7482880552 | 94.039367658472 | SKIPPED | Main balance was non-positive |
| SHIBUSDT | SHORT | 2026-05-13T12:45:00Z | 0.00000634 | — | — | 0.000006559822 | 0.00000625427 | SKIPPED | Main balance was non-positive |
| OPUSDT | SHORT | 2026-05-15T14:00:00Z | 0.1353 | — | — | 0.1423102576 | 0.132565999536 | SKIPPED | Main balance was non-positive |
| TAOUSDT | SHORT | 2026-05-17T13:30:00Z | 271.64 | — | — | 281.7774126784 | 267.686409055424 | SKIPPED | Main balance was non-positive |
| SUIUSDT | SHORT | 2026-05-19T22:30:00Z | 1.0512 | — | — | 1.1044246448 | 1.030442388528 | SKIPPED | Main balance was non-positive |
| LINKUSDT | LONG | 2026-05-20T01:00:00Z | 9.468 | — | — | 9.1607463848 | 9.587828909928 | SKIPPED | Main balance was non-positive |
| WLDUSDT | LONG | 2026-05-21T01:00:00Z | 0.2519 | — | — | 0.2379738904 | 0.257331182744 | SKIPPED | Main balance was non-positive |
| OPUSDT | LONG | 2026-05-21T17:30:00Z | 0.1313 | — | — | 0.1252056616 | 0.133676791976 | SKIPPED | Main balance was non-positive |
| TIAUSDT | LONG | 2026-05-21T17:45:00Z | 0.4217 | — | — | 0.39630526 | 0.4316039486 | SKIPPED | Main balance was non-positive |
| DOGEUSDT | LONG | 2026-05-22T02:15:00Z | 0.10608 | — | — | 0.1027803808 | 0.107366851488 | SKIPPED | Main balance was non-positive |
| SOLUSDT | LONG | 2026-05-22T02:15:00Z | 87.07 | — | — | 84.4628068456 | 88.086805330216 | SKIPPED | Main balance was non-positive |
| PEPEUSDT | SHORT | 2026-05-22T18:15:00Z | 0.0000037474 | — | — | 0.000003883143 | 0.00000369446 | SKIPPED | Main balance was non-positive |
| SOLUSDT | LONG | 2026-05-23T18:30:00Z | 84.81 | — | — | 82.2660660904 | 85.802134224744 | SKIPPED | Main balance was non-positive |
| LINKUSDT | LONG | 2026-05-24T22:30:00Z | 9.406 | — | — | 9.1078334776 | 9.522284943736 | SKIPPED | Main balance was non-positive |
| SOLUSDT | LONG | 2026-05-25T05:00:00Z | 85.79 | — | — | 83.1290711672 | 86.827762244792 | SKIPPED | Main balance was non-positive |
| SEIUSDT | LONG | 2026-05-26T08:15:00Z | 0.06395 | — | — | 0.0610502888 | 0.065080887368 | SKIPPED | Main balance was non-positive |
| TAOUSDT | LONG | 2026-05-27T00:45:00Z | 283.55 | — | — | 262.820283628 | 291.63458938508 | SKIPPED | Main balance was non-positive |
| DOTUSDT | SHORT | 2026-05-27T13:45:00Z | 1.242 | — | — | 1.3060269768 | 1.217029479048 | SKIPPED | Main balance was non-positive |
| INJUSDT | LONG | 2026-05-29T05:30:00Z | 5.804 | — | — | 5.2551650336 | 6.018045636896 | SKIPPED | Main balance was non-positive |
| PEPEUSDT | SHORT | 2026-05-29T12:00:00Z | 0.0000033629 | — | — | 0.00000349061 | 0.000003313093 | SKIPPED | Main balance was non-positive |
| TIAUSDT | SHORT | 2026-06-05T18:45:00Z | 0.2957 | — | — | 0.3349342472 | 0.280398643592 | SKIPPED | Main balance was non-positive |
| PEPEUSDT | SHORT | 2026-06-08T01:30:00Z | 0.0000027726 | — | — | 0.00000296115 | 0.000002699065 | SKIPPED | Main balance was non-positive |
| SOLUSDT | SHORT | 2026-06-09T14:30:00Z | 64.73 | — | — | 67.8162146352 | 63.526376292272 | SKIPPED | Main balance was non-positive |
| SUIUSDT | SHORT | 2026-06-09T14:30:00Z | 0.7386 | — | — | 0.7815194808 | 0.721861402488 | SKIPPED | Main balance was non-positive |
| DOTUSDT | SHORT | 2026-06-09T14:45:00Z | 0.946 | — | — | 0.9965750544 | 0.926275728784 | SKIPPED | Main balance was non-positive |
| SEIUSDT | SHORT | 2026-06-09T14:45:00Z | 0.04693 | — | — | 0.0496693096 | 0.045861669256 | SKIPPED | Main balance was non-positive |
| TAOUSDT | SHORT | 2026-06-10T14:45:00Z | 208.72 | — | — | 222.8553239128 | 203.207223674008 | SKIPPED | Main balance was non-positive |
| SOLUSDT | SHORT | 2026-06-10T17:45:00Z | 63.71 | — | — | 67.2772407368 | 62.318776112648 | SKIPPED | Main balance was non-positive |
| DOGEUSDT | LONG | 2026-06-11T18:00:00Z | 0.08669 | — | — | 0.0834711248 | 0.087945361328 | SKIPPED | Main balance was non-positive |
| SUIUSDT | LONG | 2026-06-11T18:00:00Z | 0.7681 | — | — | 0.7283732008 | 0.783593451688 | SKIPPED | Main balance was non-positive |
| INJUSDT | LONG | 2026-06-13T22:00:00Z | 5.243 | — | — | 4.884909092 | 5.38265545412 | SKIPPED | Main balance was non-positive |
| SUIUSDT | SHORT | 2026-06-16T04:45:00Z | 0.7811 | — | — | 0.8197820688 | 0.766013993168 | SKIPPED | Main balance was non-positive |
| LINKUSDT | SHORT | 2026-06-17T19:45:00Z | 8.029 | — | — | 8.4764886944 | 7.854479409184 | SKIPPED | Main balance was non-positive |
| OPUSDT | SHORT | 2026-06-18T03:45:00Z | 0.1071 | — | — | 0.1145904568 | 0.104178721848 | SKIPPED | Main balance was non-positive |
| SOLUSDT | SHORT | 2026-06-18T15:45:00Z | 69 | — | — | 72.4295427736 | 67.662478318296 | SKIPPED | Main balance was non-positive |
| TIAUSDT | LONG | 2026-06-19T13:15:00Z | 0.3835 | — | — | 0.3547017168 | 0.394731330448 | SKIPPED | Main balance was non-positive |
| LINKUSDT | LONG | 2026-06-22T05:30:00Z | 7.938 | — | — | 7.6728903904 | 8.041392747744 | SKIPPED | Main balance was non-positive |
| DOTUSDT | LONG | 2026-06-22T07:30:00Z | 0.964 | — | — | 0.9245959744 | 0.979367569984 | SKIPPED | Main balance was non-positive |
| LINKUSDT | SHORT | 2026-06-23T08:30:00Z | 7.495 | — | — | 7.8041599904 | 7.374427603744 | SKIPPED | Main balance was non-positive |
| DOGEUSDT | SHORT | 2026-06-23T15:15:00Z | 0.07877 | — | — | 0.0815403008 | 0.077689582688 | SKIPPED | Main balance was non-positive |
| TIAUSDT | SHORT | 2026-06-24T13:30:00Z | 0.3621 | — | — | 0.3908944504 | 0.350870164344 | SKIPPED | Main balance was non-positive |
| ADAUSDT | SHORT | 2026-06-25T14:00:00Z | 0.1388 | — | — | 0.1470749344 | 0.135572775584 | SKIPPED | Main balance was non-positive |
| SEIUSDT | SHORT | 2026-06-25T23:00:00Z | 0.05643 | — | — | 0.0606622008 | 0.054779441688 | SKIPPED | Main balance was non-positive |
| SOLUSDT | LONG | 2026-06-26T14:15:00Z | 70.96 | — | — | 66.4278676888 | 72.727531601368 | SKIPPED | Main balance was non-positive |
| ADAUSDT | LONG | 2026-06-26T15:45:00Z | 0.1479 | — | — | 0.1382400432 | 0.151667383152 | SKIPPED | Main balance was non-positive |
| PEPEUSDT | LONG | 2026-06-28T11:15:00Z | 0.0000023876 | — | — | 0.000002304343 | 0.00000242007 | SKIPPED | Main balance was non-positive |
| DOGEUSDT | SHORT | 2026-06-29T13:00:00Z | 0.07292 | — | — | 0.075944748 | 0.07174034828 | SKIPPED | Main balance was non-positive |
| DOTUSDT | LONG | 2026-06-29T17:30:00Z | 0.837 | — | — | 0.789116676 | 0.85567449636 | SKIPPED | Main balance was non-positive |
| SUIUSDT | LONG | 2026-06-29T17:30:00Z | 0.7063 | — | — | 0.6674830376 | 0.721438615336 | SKIPPED | Main balance was non-positive |
| SEIUSDT | SHORT | 2026-06-30T12:45:00Z | 0.04846 | — | — | 0.0505721552 | 0.047636259472 | SKIPPED | Main balance was non-positive |
| TAOUSDT | SHORT | 2026-07-04T09:45:00Z | 211.49 | — | — | 219.889736428 | 208.21410279308 | SKIPPED | Main balance was non-positive |
| DOTUSDT | LONG | 2026-07-05T12:45:00Z | 0.874 | — | — | 0.8402874152 | 0.887147908072 | SKIPPED | Main balance was non-positive |
| OPUSDT | LONG | 2026-07-05T12:45:00Z | 0.1066 | — | — | 0.102050528 | 0.10837429408 | SKIPPED | Main balance was non-positive |
| SEIUSDT | SHORT | 2026-07-06T12:15:00Z | 0.04815 | — | — | 0.0503586944 | 0.047288609184 | SKIPPED | Main balance was non-positive |
| INJUSDT | LONG | 2026-07-07T16:00:00Z | 4.867 | — | — | 4.6126506112 | 4.966196261632 | SKIPPED | Main balance was non-positive |
| TIAUSDT | SHORT | 2026-07-11T22:30:00Z | 0.41 | — | — | 0.433866328 | 0.40069213208 | SKIPPED | Main balance was non-positive |
| SHIBUSDT | SHORT | 2026-07-12T21:45:00Z | 0.000004253 | — | — | 0.000004343302 | 0.000004217782 | SKIPPED | Main balance was non-positive |
| SUIUSDT | LONG | 2026-07-14T13:00:00Z | 0.7483 | — | — | 0.7240823496 | 0.757744883656 | SKIPPED | Main balance was non-positive |
| INJUSDT | LONG | 2026-07-14T13:45:00Z | 5.062 | — | — | 4.7621808296 | 5.178929476456 | SKIPPED | Main balance was non-positive |
| SEIUSDT | SHORT | 2026-07-14T17:15:00Z | 0.04831 | — | — | 0.0500711248 | 0.047623161328 | SKIPPED | Main balance was non-positive |
| WLDUSDT | LONG | 2026-07-15T06:15:00Z | 0.4146 | — | — | 0.3884028104 | 0.424816903944 | SKIPPED | Main balance was non-positive |
| ADAUSDT | SHORT | 2026-07-19T03:30:00Z | 0.1667 | — | — | 0.1719659544 | 0.164646277784 | SKIPPED | Main balance was non-positive |
| LINKUSDT | LONG | 2026-07-19T11:00:00Z | 8.365 | — | — | 8.2114764112 | 8.424874199632 | SKIPPED | Main balance was non-positive |
| SOLUSDT | SHORT | 2026-07-19T18:30:00Z | 75.54 | — | — | 77.1956849488 | 74.894282869968 | SKIPPED | Main balance was non-positive |
| INJUSDT | SHORT | 2026-07-20T01:00:00Z | 5.095 | — | — | 5.2965242272 | 5.016405551392 | SKIPPED | Main balance was non-positive |
| OPUSDT | SHORT | 2026-07-20T05:30:00Z | 0.0931 | — | — | 0.097344308 | 0.09144471988 | SKIPPED | Main balance was non-positive |
| SEIUSDT | SHORT | 2026-07-20T05:30:00Z | 0.04555 | — | — | 0.0470222976 | 0.044975803936 | SKIPPED | Main balance was non-positive |
| LINKUSDT | LONG | 2026-07-20T23:30:00Z | 8.592 | — | — | 8.3030568568 | 8.704687825848 | SKIPPED | Main balance was non-positive |
| LINKUSDT | LONG | 2026-07-23T09:15:00Z | 8.623 | — | — | 8.4072414656 | 8.707145828416 | SKIPPED | Main balance was non-positive |
| SUIUSDT | SHORT | 2026-07-24T09:30:00Z | 0.7338 | — | — | 0.7563406928 | 0.725009129808 | SKIPPED | Main balance was non-positive |
| LINKUSDT | SHORT | 2026-07-24T13:15:00Z | 8.354 | — | — | 8.5872447936 | 8.263034530496 | SKIPPED | Main balance was non-positive |
| DOTUSDT | LONG | 2026-07-25T09:45:00Z | 0.8178 | — | — | 0.7956322112 | 0.826445437632 | SKIPPED | Main balance was non-positive |
| SHIBUSDT | LONG | 2026-07-26T02:15:00Z | 0.00000522 | — | — | 0.000004691964 | 0.000005425934 | SKIPPED | Main balance was non-positive |
| LINKUSDT | SHORT | 2026-07-26T06:30:00Z | 8.404 | — | — | 8.5442339536 | 8.349308758096 | SKIPPED | Main balance was non-positive |
| TIAUSDT | LONG | 2026-07-26T12:45:00Z | 0.3441 | — | — | 0.333113716 | 0.34838465076 | SKIPPED | Main balance was non-positive |
| SEIUSDT | LONG | 2026-07-27T13:15:00Z | 0.04558 | — | — | 0.0442394776 | 0.046102803736 | SKIPPED | Main balance was non-positive |
| DOGEUSDT | SHORT | 2026-07-27T14:45:00Z | 0.07088 | — | — | 0.073221272 | 0.06996690392 | SKIPPED | Main balance was non-positive |
| DOTUSDT | SHORT | 2026-07-27T14:45:00Z | 0.7898 | — | — | 0.8145012592 | 0.780166508912 | SKIPPED | Main balance was non-positive |
| WLDUSDT | SHORT | 2026-07-27T14:45:00Z | 0.3378 | — | — | 0.357640368 | 0.33006225648 | SKIPPED | Main balance was non-positive |
| DOTUSDT | LONG | 2026-07-28T15:45:00Z | 0.7635 | — | — | 0.7348835696 | 0.774660407856 | SKIPPED | Main balance was non-positive |
| SEIUSDT | LONG | 2026-07-28T15:45:00Z | 0.04327 | — | — | 0.0414157592 | 0.043993153912 | SKIPPED | Main balance was non-positive |
| SOLUSDT | SHORT | 2026-07-28T23:00:00Z | 73.4 | — | — | 75.5384573776 | 72.566001622736 | SKIPPED | Main balance was non-positive |
| ADAUSDT | SHORT | 2026-07-28T23:15:00Z | 0.1609 | — | — | 0.1676588288 | 0.158264056768 | SKIPPED | Main balance was non-positive |
| WLDUSDT | SHORT | 2026-07-29T00:45:00Z | 0.316 | — | — | 0.332900344 | 0.30940886584 | SKIPPED | Main balance was non-positive |
| PEPEUSDT | SHORT | 2026-07-29T03:45:00Z | 0.0000027471 | — | — | 0.000002876026 | 0.000002696819 | SKIPPED | Main balance was non-positive |
| DOGEUSDT | SHORT | 2026-07-29T19:45:00Z | 0.07008 | — | — | 0.0723661952 | 0.069188383872 | SKIPPED | Main balance was non-positive |
| SUIUSDT | LONG | 2026-08-01T12:00:00Z | 0.6844 | — | — | 0.6702541448 | 0.689916883528 | SKIPPED | Main balance was non-positive |
| SOLUSDT | LONG | 2026-08-04T02:00:00Z | 73.74 | — | — | 72.0215134488 | 74.410209754968 | SKIPPED | Main balance was non-positive |
| TIAUSDT | LONG | 2026-08-04T04:00:00Z | 0.3392 | — | — | 0.3270986656 | 0.343919520416 | SKIPPED | Main balance was non-positive |
| INJUSDT | LONG | 2026-08-08T00:30:00Z | 4.528 | — | — | 4.3778532096 | 4.586557248256 | SKIPPED | Main balance was non-positive |
| SUIUSDT | LONG | 2026-08-08T09:00:00Z | 0.6932 | — | — | 0.6761531664 | 0.699848265104 | SKIPPED | Main balance was non-positive |
| DOTUSDT | SHORT | 2026-08-08T13:45:00Z | 0.8137 | — | — | 0.831126932 | 0.80690349652 | SKIPPED | Main balance was non-positive |
| DOGEUSDT | LONG | 2026-08-09T07:00:00Z | 0.07016 | — | — | 0.0690042144 | 0.070610756384 | SKIPPED | Main balance was non-positive |
| LINKUSDT | LONG | 2026-08-11T20:15:00Z | 8.679 | — | — | 8.352155564 | 8.80646933004 | SKIPPED | Main balance was non-positive |
| OPUSDT | SHORT | 2026-08-12T06:15:00Z | 0.0906 | — | — | 0.0944457896 | 0.089100142056 | SKIPPED | Main balance was non-positive |
| SEIUSDT | LONG | 2026-08-12T12:00:00Z | 0.04027 | — | — | 0.0393426832 | 0.040631653552 | SKIPPED | Main balance was non-positive |
| DOTUSDT | SHORT | 2026-08-12T14:30:00Z | 0.7852 | — | — | 0.8048106488 | 0.777551846968 | SKIPPED | Main balance was non-positive |
| SHIBUSDT | SHORT | 2026-08-12T14:30:00Z | 0.00000447 | — | — | 0.000004607093 | 0.000004416534 | SKIPPED | Main balance was non-positive |
| SOLUSDT | LONG | 2026-08-13T00:30:00Z | 75.76 | — | — | 74.1255268848 | 76.397444514928 | SKIPPED | Main balance was non-positive |
| TAOUSDT | LONG | 2026-08-14T23:45:00Z | 199 | — | — | 192.3263326712 | 201.602730258232 | SKIPPED | Main balance was non-positive |
| LINKUSDT | SHORT | 2026-08-17T08:00:00Z | 9.404 | — | — | 9.697248756 | 9.28963298516 | SKIPPED | Main balance was non-positive |
| PEPEUSDT | LONG | 2026-08-17T14:00:00Z | 0.0000025859 | — | — | 0.000002516672 | 0.000002612899 | SKIPPED | Main balance was non-positive |
| TIAUSDT | SHORT | 2026-08-17T22:30:00Z | 0.3028 | — | — | 0.3121051752 | 0.299170981672 | SKIPPED | Main balance was non-positive |
| WLDUSDT | SHORT | 2026-08-17T22:30:00Z | 0.3445 | — | — | 0.3644192152 | 0.336731506072 | SKIPPED | Main balance was non-positive |
| DOTUSDT | SHORT | 2026-08-18T01:45:00Z | 0.7557 | — | — | 0.772135108 | 0.74929030788 | SKIPPED | Main balance was non-positive |
| DOGEUSDT | SHORT | 2026-08-18T02:15:00Z | 0.06993 | — | — | 0.0709715056 | 0.069523812816 | SKIPPED | Main balance was non-positive |
| SEIUSDT | SHORT | 2026-08-18T20:00:00Z | 0.03879 | — | — | 0.039676732 | 0.03844417452 | SKIPPED | Main balance was non-positive |
| SOLUSDT | LONG | 2026-08-21T20:45:00Z | 91.85 | — | — | 87.0004148232 | 93.741338218952 | SKIPPED | Main balance was non-positive |
| DOGEUSDT | SHORT | 2026-08-25T07:00:00Z | 0.09188 | — | — | 0.0973554328 | 0.089744581208 | SKIPPED | Main balance was non-positive |
| DOTUSDT | SHORT | 2026-08-25T07:00:00Z | 0.9063 | — | — | 0.9568444744 | 0.886587654984 | SKIPPED | Main balance was non-positive |
| SUIUSDT | SHORT | 2026-08-25T07:00:00Z | 0.8155 | — | — | 0.8778272808 | 0.791192360488 | SKIPPED | Main balance was non-positive |
| SOLUSDT | LONG | 2026-08-28T15:00:00Z | 106.22 | — | — | 100.1874804288 | 108.572682632768 | SKIPPED | Main balance was non-positive |
| OPUSDT | SHORT | 2026-08-28T16:15:00Z | 0.0898 | — | — | 0.0959967408 | 0.087383271088 | SKIPPED | Main balance was non-positive |
| SHIBUSDT | SHORT | 2026-08-28T16:15:00Z | 0.000005136 | — | — | 0.000005407123 | 0.000005030262 | SKIPPED | Main balance was non-positive |
| PEPEUSDT | LONG | 2026-08-30T14:00:00Z | 0.0000036783 | — | — | 0.000003573017 | 0.00000371936 | SKIPPED | Main balance was non-positive |
| OPUSDT | SHORT | 2026-08-30T20:00:00Z | 0.08855 | — | — | 0.0919828 | 0.087211208 | SKIPPED | Main balance was non-positive |
| INJUSDT | SHORT | 2026-08-30T23:45:00Z | 4.969 | — | — | 5.2658629368 | 4.853223454648 | SKIPPED | Main balance was non-positive |
| TAOUSDT | SHORT | 2026-08-30T23:45:00Z | 225.8 | — | — | 237.5882110792 | 221.202597679112 | SKIPPED | Main balance was non-positive |
| DOTUSDT | LONG | 2026-08-31T22:00:00Z | 0.8402 | — | — | 0.803304348 | 0.85458930428 | SKIPPED | Main balance was non-positive |
| TAOUSDT | SHORT | 2026-09-02T19:45:00Z | 216.17 | — | — | 225.5285134632 | 212.520179749352 | SKIPPED | Main balance was non-positive |
| DOTUSDT | LONG | 2026-09-06T11:00:00Z | 0.9721 | — | — | 0.921823584 | 0.99170780224 | SKIPPED | Main balance was non-positive |
| ADAUSDT | LONG | 2026-09-06T20:45:00Z | 0.2207 | — | — | 0.2113872176 | 0.224331985136 | SKIPPED | Main balance was non-positive |
| DOGEUSDT | LONG | 2026-09-06T20:45:00Z | 0.09008 | — | — | 0.086517724 | 0.09146928764 | SKIPPED | Main balance was non-positive |
| PEPEUSDT | LONG | 2026-09-06T20:45:00Z | 0.0000036171 | — | — | 0.000003474463 | 0.000003672728 | SKIPPED | Main balance was non-positive |
| OPUSDT | SHORT | 2026-09-08T13:45:00Z | 0.10614 | — | — | 0.1138361768 | 0.103138491048 | SKIPPED | Main balance was non-positive |
| PEPEUSDT | SHORT | 2026-09-09T20:00:00Z | 0.000003531 | — | — | 0.00000374321 | 0.000003448238 | SKIPPED | Main balance was non-positive |
| TIAUSDT | SHORT | 2026-09-11T08:00:00Z | 0.3678 | — | — | 0.3869364512 | 0.360336784032 | SKIPPED | Main balance was non-positive |
| INJUSDT | SHORT | 2026-09-11T16:15:00Z | 5.911 | — | — | 6.3704573584 | 5.731811630224 | SKIPPED | Main balance was non-positive |
| SEIUSDT | LONG | 2026-09-13T14:15:00Z | 0.04511 | — | — | 0.0436445592 | 0.045681521912 | SKIPPED | Main balance was non-positive |
| TAOUSDT | LONG | 2026-09-14T10:00:00Z | 236.6 | — | — | 226.2688500544 | 240.629148478784 | SKIPPED | Main balance was non-positive |
| DOTUSDT | SHORT | 2026-09-14T13:00:00Z | 1.0089 | — | — | 1.0529347016 | 0.991726466376 | SKIPPED | Main balance was non-positive |
| SHIBUSDT | SHORT | 2026-09-15T15:00:00Z | 0.00000508 | — | — | 0.000005266887 | 0.000005007114 | SKIPPED | Main balance was non-positive |
| DOTUSDT | LONG | 2026-09-16T20:15:00Z | 1.0123 | — | — | 0.9516020168 | 1.035972213448 | SKIPPED | Main balance was non-positive |
| SHIBUSDT | LONG | 2026-09-16T23:45:00Z | 0.00000498 | — | — | 0.000004725139 | 0.000005079396 | SKIPPED | Main balance was non-positive |
| TIAUSDT | LONG | 2026-09-16T23:45:00Z | 0.341 | — | — | 0.320101404 | 0.34915045244 | SKIPPED | Main balance was non-positive |
| WLDUSDT | SHORT | 2026-09-17T10:15:00Z | 0.3727 | — | — | 0.393931304 | 0.36441979144 | SKIPPED | Main balance was non-positive |
| LINKUSDT | LONG | 2026-09-18T14:00:00Z | 11.999 | — | — | 11.4796223224 | 12.201557294264 | SKIPPED | Main balance was non-positive |
| OPUSDT | LONG | 2026-09-19T02:30:00Z | 0.1221 | — | — | 0.1111261 | 0.126379821 | SKIPPED | Main balance was non-positive |
| PEPEUSDT | LONG | 2026-09-19T10:45:00Z | 0.0000038022 | — | — | 0.000003619244 | 0.000003873553 | SKIPPED | Main balance was non-positive |
| SOLUSDT | LONG | 2026-09-21T00:30:00Z | 112.34 | — | — | 108.018183772 | 114.02550832892 | SKIPPED | Main balance was non-positive |
| DOGEUSDT | LONG | 2026-09-21T08:30:00Z | 0.09104 | — | — | 0.08648844 | 0.0928151084 | SKIPPED | Main balance was non-positive |
| SHIBUSDT | LONG | 2026-09-21T09:00:00Z | 0.000005708 | — | — | 0.000005413308 | 0.00000582293 | SKIPPED | Main balance was non-positive |
| OPUSDT | LONG | 2026-09-21T12:45:00Z | 0.13136 | — | — | 0.1197724552 | 0.135879142472 | SKIPPED | Main balance was non-positive |
| PEPEUSDT | LONG | 2026-09-21T14:45:00Z | 0.0000044899 | — | — | 0.000004152066 | 0.000004621655 | SKIPPED | Main balance was non-positive |
| SOLUSDT | LONG | 2026-09-25T16:30:00Z | 121.28 | — | — | 114.8650369984 | 123.781835570624 | SKIPPED | Main balance was non-positive |
| PEPEUSDT | LONG | 2026-09-27T02:15:00Z | 0.0000043651 | — | — | 0.000004168374 | 0.000004441823 | SKIPPED | Main balance was non-positive |
| TAOUSDT | LONG | 2026-09-27T02:15:00Z | 323.1 | — | — | 301.0831998008 | 331.686552077688 | SKIPPED | Main balance was non-positive |
| DOGEUSDT | SHORT | 2026-09-27T05:00:00Z | 0.09549 | — | — | 0.0985383688 | 0.094301136168 | SKIPPED | Main balance was non-positive |
| SUIUSDT | LONG | 2026-09-27T05:30:00Z | 1.1683 | — | — | 1.1016286928 | 1.194301809808 | SKIPPED | Main balance was non-positive |
| SOLUSDT | LONG | 2026-09-27T18:45:00Z | 122.95 | — | — | 119.0727471152 | 124.462128625072 | SKIPPED | Main balance was non-positive |
| INJUSDT | SHORT | 2026-09-28T06:45:00Z | 7.43 | — | — | 8.0040359568 | 7.206125976848 | SKIPPED | Main balance was non-positive |
| TIAUSDT | SHORT | 2026-09-28T14:45:00Z | 0.4471 | — | — | 0.485093644 | 0.43228247884 | SKIPPED | Main balance was non-positive |
| DOGEUSDT | LONG | 2026-09-30T01:30:00Z | 0.09394 | — | — | 0.0898488096 | 0.095535564256 | SKIPPED | Main balance was non-positive |
| DOGEUSDT | SHORT | 2026-09-30T14:00:00Z | 0.09623 | — | — | 0.1009113048 | 0.094404291128 | SKIPPED | Main balance was non-positive |
| SOLUSDT | SHORT | 2026-09-30T14:00:00Z | 120.99 | — | — | 126.0435409992 | 119.019119010312 | SKIPPED | Main balance was non-positive |
| TIAUSDT | SHORT | 2026-09-30T14:45:00Z | 0.4396 | — | — | 0.474779164 | 0.42588012604 | SKIPPED | Main balance was non-positive |
| DOTUSDT | SHORT | 2026-10-02T18:45:00Z | 1.15 | — | — | 1.2319634168 | 1.118034267448 | SKIPPED | Main balance was non-positive |
| SHIBUSDT | SHORT | 2026-10-02T18:45:00Z | 0.000005567 | — | — | 0.000005860241 | 0.000005452636 | SKIPPED | Main balance was non-positive |
| LINKUSDT | SHORT | 2026-10-05T23:30:00Z | 13.859 | — | — | 14.2775894304 | 13.695750122144 | SKIPPED | Main balance was non-positive |
| SUIUSDT | SHORT | 2026-10-05T23:30:00Z | 1.2112 | — | — | 1.2764937536 | 1.185735436096 | SKIPPED | Main balance was non-positive |
| DOGEUSDT | SHORT | 2026-10-06T19:30:00Z | 0.0937 | — | — | 0.0964954168 | 0.092609787448 | SKIPPED | Main balance was non-positive |
| TIAUSDT | LONG | 2026-10-08T18:45:00Z | 0.4905 | — | — | 0.4220683088 | 0.517188359568 | SKIPPED | Main balance was non-positive |
| DOGEUSDT | LONG | 2026-10-09T12:00:00Z | 0.08497 | — | — | 0.081983652 | 0.08613467572 | SKIPPED | Main balance was non-positive |
| LINKUSDT | LONG | 2026-10-09T12:00:00Z | 12.912 | — | — | 12.4070901904 | 13.108914825744 | SKIPPED | Main balance was non-positive |
| SHIBUSDT | LONG | 2026-10-09T12:00:00Z | 0.00000538 | — | — | 0.00000519303 | 0.000005452918 | SKIPPED | Main balance was non-positive |
| WLDUSDT | LONG | 2026-10-10T02:15:00Z | 0.5236 | — | — | 0.4902189128 | 0.536618624008 | SKIPPED | Main balance was non-positive |
| ADAUSDT | LONG | 2026-10-10T14:45:00Z | 0.2582 | — | — | 0.246140068 | 0.26290337348 | SKIPPED | Main balance was non-positive |
| WLDUSDT | LONG | 2026-10-11T23:45:00Z | 0.5604 | — | — | 0.523939264 | 0.57461968704 | SKIPPED | Main balance was non-positive |
| DOGEUSDT | LONG | 2026-10-12T05:00:00Z | 0.08794 | — | — | 0.0857507896 | 0.088793792056 | SKIPPED | Main balance was non-positive |
| INJUSDT | LONG | 2026-10-12T05:15:00Z | 8.049 | — | — | 7.5108598104 | 8.258874673944 | SKIPPED | Main balance was non-positive |
| INJUSDT | SHORT | 2026-10-15T03:45:00Z | 7.334 | — | — | 7.9600271208 | 7.089849422888 | SKIPPED | Main balance was non-positive |
| INJUSDT | SHORT | 2026-10-17T08:15:00Z | 8.785 | — | — | 9.4992767408 | 8.506432071088 | SKIPPED | Main balance was non-positive |
| TIAUSDT | LONG | 2026-10-20T18:00:00Z | 0.6349 | — | — | 0.5658778088 | 0.661818654568 | SKIPPED | Main balance was non-positive |
| LINKUSDT | LONG | 2026-10-20T21:00:00Z | 12.308 | — | — | 11.7897720296 | 12.510108908456 | SKIPPED | Main balance was non-positive |
| SUIUSDT | LONG | 2026-10-20T21:00:00Z | 1.0315 | — | — | 0.9734571912 | 1.054136695432 | SKIPPED | Main balance was non-positive |
| LINKUSDT | LONG | 2026-10-21T15:15:00Z | 12.601 | — | — | 12.1569987664 | 12.774160481104 | SKIPPED | Main balance was non-positive |
| SHIBUSDT | LONG | 2026-10-21T15:15:00Z | 0.000005254 | — | — | 0.000005101134 | 0.000005313618 | SKIPPED | Main balance was non-positive |
| WLDUSDT | SHORT | 2026-10-21T19:15:00Z | 0.5681 | — | — | 0.6095571032 | 0.551931729752 | SKIPPED | Main balance was non-positive |
| INJUSDT | SHORT | 2026-10-23T19:15:00Z | 7.777 | — | — | 8.2586867208 | 7.589142178888 | SKIPPED | Main balance was non-positive |
| SEIUSDT | SHORT | 2026-10-24T15:30:00Z | 0.05249 | — | — | 0.055184864 | 0.05143900304 | SKIPPED | Main balance was non-positive |
| TAOUSDT | SHORT | 2026-10-24T15:30:00Z | 243.79 | — | — | 254.298641692 | 239.69162974012 | SKIPPED | Main balance was non-positive |
| SUIUSDT | LONG | 2026-10-26T15:15:00Z | 0.9248 | — | — | 0.87963442 | 0.9424145762 | SKIPPED | Main balance was non-positive |
| SHIBUSDT | LONG | 2026-10-27T00:00:00Z | 0.000004892 | — | — | 0.000004739101 | 0.000004951631 | SKIPPED | Main balance was non-positive |
| LINKUSDT | LONG | 2026-10-28T03:45:00Z | 11.794 | — | — | 11.4199885096 | 11.939864481256 | SKIPPED | Main balance was non-positive |
| INJUSDT | LONG | 2026-10-28T20:15:00Z | 8.084 | — | — | 7.6184487456 | 8.265564989216 | SKIPPED | Main balance was non-positive |
| INJUSDT | SHORT | 2026-10-31T17:15:00Z | 7.343 | — | — | 7.7833667992 | 7.171256948312 | SKIPPED | Main balance was non-positive |
| DOTUSDT | LONG | 2026-11-02T03:45:00Z | 0.9634 | — | — | 0.9303575144 | 0.976286569384 | SKIPPED | Main balance was non-positive |
| INJUSDT | SHORT | 2026-11-02T14:30:00Z | 7.133 | — | — | 7.513124524 | 6.98475143564 | SKIPPED | Main balance was non-positive |
| OPUSDT | SHORT | 2026-11-02T14:30:00Z | 0.11293 | — | — | 0.1182719152 | 0.110846653072 | SKIPPED | Main balance was non-positive |
| TAOUSDT | SHORT | 2026-11-02T16:15:00Z | 226.8 | — | — | 235.2750911528 | 223.494714450408 | SKIPPED | Main balance was non-positive |
| SUIUSDT | SHORT | 2026-11-02T17:45:00Z | 0.8736 | — | — | 0.9089805728 | 0.859801576608 | SKIPPED | Main balance was non-positive |
| TIAUSDT | SHORT | 2026-11-03T15:30:00Z | 0.4342 | — | — | 0.456529856 | 0.42549135616 | SKIPPED | Main balance was non-positive |
| DOGEUSDT | LONG | 2026-11-04T15:00:00Z | 0.07664 | — | — | 0.0737522376 | 0.077766227336 | SKIPPED | Main balance was non-positive |
| SHIBUSDT | LONG | 2026-11-04T15:00:00Z | 0.000004742 | — | — | 0.00000456285 | 0.000004811869 | SKIPPED | Main balance was non-positive |
| DOGEUSDT | SHORT | 2026-11-07T09:45:00Z | 0.0719 | — | — | 0.0736466 | 0.071218826 | SKIPPED | Main balance was non-positive |
| SOLUSDT | SHORT | 2026-11-08T14:00:00Z | 89.19 | — | — | 90.8766433848 | 88.532209079928 | SKIPPED | Main balance was non-positive |
| SUIUSDT | SHORT | 2026-11-08T14:00:00Z | 0.8496 | — | — | 0.870227076 | 0.84155544036 | SKIPPED | Main balance was non-positive |
| OPUSDT | LONG | 2026-11-09T08:45:00Z | 0.09887 | — | — | 0.0932214296 | 0.101072942456 | SKIPPED | Main balance was non-positive |
| DOGEUSDT | SHORT | 2026-11-10T15:45:00Z | 0.06687 | — | — | 0.0697582536 | 0.065743581096 | SKIPPED | Main balance was non-positive |
| LINKUSDT | SHORT | 2026-11-10T15:45:00Z | 10.14 | — | — | 10.661660028 | 9.93655258908 | SKIPPED | Main balance was non-positive |
| SEIUSDT | SHORT | 2026-11-10T15:45:00Z | 0.04265 | — | — | 0.0450236432 | 0.041724279152 | SKIPPED | Main balance was non-positive |
| DOGEUSDT | SHORT | 2026-11-13T03:45:00Z | 0.06407 | — | — | 0.0670644408 | 0.062902168088 | SKIPPED | Main balance was non-positive |
| TAOUSDT | SHORT | 2026-11-13T15:45:00Z | 210.84 | — | — | 223.0260195344 | 206.087452381584 | SKIPPED | Main balance was non-positive |
| SEIUSDT | LONG | 2026-11-17T22:45:00Z | 0.0398 | — | — | 0.0377222392 | 0.040610326712 | SKIPPED | Main balance was non-positive |
| TIAUSDT | SHORT | 2026-11-19T15:45:00Z | 0.3399 | — | — | 0.358196624 | 0.33276431664 | SKIPPED | Main balance was non-positive |
| TAOUSDT | SHORT | 2026-11-24T15:30:00Z | 180.25 | — | — | 190.9915615552 | 176.060790993472 | SKIPPED | Main balance was non-positive |
| INJUSDT | LONG | 2026-11-26T05:30:00Z | 6.165 | — | — | 5.750624324 | 6.32660651364 | SKIPPED | Main balance was non-positive |
| LINKUSDT | SHORT | 2026-11-29T10:45:00Z | 9.052 | — | — | 9.3721721656 | 8.927132855416 | SKIPPED | Main balance was non-positive |
| OPUSDT | LONG | 2026-12-02T04:15:00Z | 0.07275 | — | — | 0.0691797816 | 0.074142385176 | SKIPPED | Main balance was non-positive |
| SOLUSDT | LONG | 2026-12-02T08:00:00Z | 72.77 | — | — | 70.3274694144 | 73.722586928384 | SKIPPED | Main balance was non-positive |
| TAOUSDT | LONG | 2026-12-02T08:15:00Z | 183.04 | — | — | 175.0258729328 | 186.165509556208 | SKIPPED | Main balance was non-positive |
| ADAUSDT | LONG | 2026-12-02T08:30:00Z | 0.1498 | — | — | 0.1436569688 | 0.152195782168 | SKIPPED | Main balance was non-positive |
| SOLUSDT | LONG | 2026-12-02T19:30:00Z | 72.61 | — | — | 70.0399461792 | 73.612320990112 | SKIPPED | Main balance was non-positive |
| DOGEUSDT | SHORT | 2026-12-02T22:00:00Z | 0.0584 | — | — | 0.0605569904 | 0.057558773744 | SKIPPED | Main balance was non-positive |
| SUIUSDT | SHORT | 2026-12-02T23:30:00Z | 0.6597 | — | — | 0.6883724664 | 0.648517738104 | SKIPPED | Main balance was non-positive |
| DOTUSDT | SHORT | 2026-12-03T10:00:00Z | 0.611 | — | — | 0.6536776568 | 0.594355713848 | SKIPPED | Main balance was non-positive |
| LINKUSDT | SHORT | 2026-12-03T10:00:00Z | 8.316 | — | — | 8.771661008 | 8.13829220688 | SKIPPED | Main balance was non-positive |
| WLDUSDT | LONG | 2026-12-04T12:45:00Z | 0.2303 | — | — | 0.2092561224 | 0.238507112264 | SKIPPED | Main balance was non-positive |
| SHIBUSDT | SHORT | 2026-12-04T23:00:00Z | 0.000002971 | — | — | 0.000003271391 | 0.000002853847 | SKIPPED | Main balance was non-positive |
| PEPEUSDT | SHORT | 2026-12-04T23:15:00Z | 0.0000026981 | — | — | 0.000003116283 | 0.000002535009 | SKIPPED | Main balance was non-positive |

## Shared-margin liquidations

| Time UTC | Positions | Equity before | Maintenance | Balance after |
| --- | --- | ---: | ---: | ---: |
| 2025-12-07T15:56:00Z | SEIUSDT | $0.86985 | $1.54490 | $0.71536 |
| 2025-12-15T14:57:00Z | OPUSDT | $-0.04493 | $0.47136 | $-0.09207 |

## Data validation and interpreter notes

- 15m candles were sourced from Binance's official USD-M monthly archives, with the current partial month from Binance's public USD-M kline endpoint. Every expected timestamp was checked for gaps, duplicates, valid OHLC relationships, and full coverage including 2,500 warm-up bars.
- 1m trade-price and mark-price candles were fetched only while a position was open. If a 1m candle touched a stop or target, timestamped aggregate trades were checked in ID/time order; a disagreement halts the run rather than inventing event order.
- Historical aggregate trades came from Binance's official daily UM archive files because its live API restricts timestamp searches to the most recent two days. The report manifest records each archive URL and SHA-256 hash.
- Actual historical funding rates and funding mark prices were applied while positions were open.
- The original Pine upload is preserved unchanged. PineTS ran a research-only copy with the 15m chart guard bypassed inside nested `request.security` contexts and the historical cap extended to 35,040 bars. Only output plots were appended for extracting the indicator's own entry, SL and TP series.
- The Pine source sets a 3,000-bar default and a 20,000-bar maximum. The cap was widened to 40,000 in the research copy solely so the user-requested 35,040-bar year could be evaluated without resetting indicator state between chunks. All CRT, entry, SL, and TP formulas remain unchanged.
- Local PineTS execution is not independent TradingView certification. No TradingView-exported alert list was supplied to compare every signal.

### Interpreter warnings

No PineTS runtime warnings were returned.

## Assumptions and limitations

- The plan claims 15 coins but lists 14; exactly those 14 were tested. PEPEUSDT and SHIBUSDT use Binance 1000PEPEUSDT and 1000SHIBUSDT contracts, with displayed prices divided by 1,000 and all P&L calculated in native contract units.
- Signals are evaluated at confirmed 15m closes and simultaneous new signals use the plan coin order. Signals received while both slots are occupied are queued FIFO and filled at the first later 15m close with an available slot; queued fills use that later candle close while preserving the original Pine stop and target. Stop/target checks begin only after the delayed fill because the signal was not yet an open position. The plan does not define a queued fill price, so this is an explicit assumption. Any signals still queued at cutoff remain listed as pending.
- Cross liquidation uses wallet balance plus all open-position unrealized P&L at paired 1m mark-price closes; synthetic maintenance is 0.5% of open marked notional. 300x is simulated even where Binance does not permit that leverage.
- Entry and exit commissions use a standard 0.05% taker rate per side; actual historical funding rates and Binance funding mark prices are applied. No slippage, minimum-order restriction, or extra liquidation penalty is modeled.
- The indicator specifies exact stop/target prices. Any 1m candle touching either level is checked against timestamped Binance aggregate trades; historical minutes use Binance official daily archive files and recent minutes use the public API. When both levels are touched, the first qualifying aggregate trade determines the result. A missing or contradictory trade tape stops the run instead of guessing.
- Liquidation is confirmed only when shared equity at the 1m mark close is at or below maintenance. This avoids inferring an intraminute mark-price order that the available historical mark candles do not reveal; brief wick-only breaches are a known limitation.
- A fast move beyond maintenance by the 1m mark close can leave a small negative paper balance; no bankruptcy-price or insurance-fund cap is modeled. Any such residual is a simulation overrun, not real debt.
- Maximum drawdown is sampled from 1m mark closes; brief intraminute equity excursions are not included.
- Trades still open at the cutoff remain open. Final main balance is wallet cash; final equity also includes unrealized P&L on open positions.
- The provided Pine file is preserved byte-for-byte. The local PineTS execution copy removes only the chart-timeframe validation block that is incorrectly re-entered inside nested request.security contexts and widens the historical-bar cap to cover the required year; no CRT, entry, stop, or target conditions were changed.
- PineTS output is a local interpreter replay, not an independent TradingView export. No matching TradingView alert export was provided for bar-by-bar certification.

## Files

- `trades.csv`: all opened positions, levels, fees, funding, exits, and open positions at cutoff.
- `signals.csv`: every confirmed signal, including any skipped for full slots.
- `coin-summary.csv`: performance for each of the 14 listed coins.
- `account-events.csv`: timestamped entries, funding, exits, and liquidations.
- `manifest.json`: source, candle, archive, execution-page, aggregate-trade, and output hashes.
