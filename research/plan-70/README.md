# Plan-70 — CISD Strategy, 15M entry only inside 4H order blocks — offline, signal report only

Owner's brief: `Plan-70.txt` + `BOS_Retest_Strategy_2.pdf` (the Plan-69 PDF with one change: the 15M sweep candle must trade inside or into a valid 4H order block). Never wired into the worker, database, Telegram or website.

- `fetch.py <dir> [endMs]`: Binance USDT-M futures 15m / 4h (from 1 Dec 2022) and 1m (from 1 Jan 2023; complete months from data.binance.vision) for NEAR / LINK.
- `engine.ts`: re-exports the unchanged Plan-69 engine and adds `orderBlocks` (4H) and `blockFor` (sweep candle test). `bun test engine.test.ts`.
- `backtest.ts <dir>` → `results/`: new version (OB) and previous version (PREV = Plan-69 rules) on the same candles, each month detected with 30 earlier days, one open trade per pair carried across months.
- `check.py <dir> results/plan70-trades-all-variants.csv`: separate recalculation of every order.
