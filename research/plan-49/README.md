# Plan-49 — Strict EMA Volume Buy Filter v6 backtest (offline research only)
- `Strict_EMA_Volume_Buy_Filter_v6.pine`: the owner's upload, byte-intact (SHA-256 c3a9aa1c56e014c8e3053c7ba129a7aaeb49c3dc7c82ef6ce9fd08052068b4b4). `Plan-49.txt`: the brief.
- `indicator.ts`: line-by-line port with default inputs (BUY only; entry = real candle close, SL = LinReg close, TP 1:3). `indicator.test.ts`: `bun test research/plan-49/indicator.test.ts`.
- `backtest.ts`: Binance USDT-M futures 5m + 1m candles from data.binance.vision (cached in /tmp/plan49), June–August 2026, NEAR/LINK/PENGU; price, intrabar and repaint checks; $10 / 10 slots / 10% risk / 1x account with fees, slippage, funding. `report.ts` writes the Markdown report.
- `results/`: summary JSON, report, trades / signals / skipped CSVs from the 16 Dec 2026 run.
- Never imported by the live bot, the website, the database or Telegram.
