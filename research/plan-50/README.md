# Plan-50 — Final Optimized BUY Indicator v6 backtest (offline research only)
- `Final_Optimized_BUY_Indicator_v6.pine`: the owner's upload, byte-intact (SHA-256 88fb6d93937c915be9ae011651ec51e49ce809b1ed30b2fc38a21eeaf7ab2b53). `Plan-50.txt`: the brief (byte-identical to Plan-49.txt).
- Difference from the Plan-49 indicator: the always-on volume filter is replaced by three optional extra BUY filters (ADX + DI, 15m trend, Volume), all OFF by default; entry / SL / TP / exit logic is unchanged. Default signal = original setup AND strict EMA filter.
- `indicator.ts`: line-by-line port with default inputs, plus the three extra filters for the "if switched on" table. `indicator.test.ts`: `bun test research/plan-50/indicator.test.ts`.
- `backtest.ts`: Binance USDT-M futures 5m + 1m candles from data.binance.vision (cached in /tmp/plan50), June–August 2026, NEAR/LINK/PENGU; price, intrabar and repaint checks; $10 / 10 slots / 10% risk / 1x account with fees, slippage, funding. `report.ts` writes the Markdown report.
- `results/`: summary JSON, report, trades / signals / skipped CSVs from the 16 Dec 2026 run.
- Never imported by the live bot, the website, the database or Telegram.
