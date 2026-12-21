# Plan-69 — CISD Strategy, 15M entry, 4H filter — offline, signal report only

Owner's brief: `Plan-69.txt` + `BOS_Retest_Strategy_1.pdf`. Never wired into the worker, database, Telegram or website.

- `fetch.py <dir> [endMs]`: Binance USDT-M futures 15m / 4h (from 1 Apr 2026) and 1m (from 1 Jun 2026) for NEAR / LINK.
- `engine.ts`: PDF rules (`R`), `supplyZones` (4H), `detectSell` (closed 15m candles in order; BUY = mirror), `follow` (1m entry / SL / TP / cancels). `bun test engine.test.ts`.
- `backtest.ts <dir>` → `results/` (each month run with exactly 30 earlier days). `check.py <dir> results/plan69-trades-all-variants.csv`: separate recalculation of every order.
