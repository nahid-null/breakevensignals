# Plan-66 — CISD (Smart Risk method) 15m, BTC market-bias filter, fixed 1:3 — offline, signal report only

Owner's brief: `Plan-66.txt`. Never wired into the worker, database, Telegram or website.

- `fetch.py <dir>`: Binance USDT-M futures 15m / 4h / 1d for the 16 pairs + BTCUSDT, last 365 days + 60 days warm-up.
- `engine.ts`: rules (`P`); zone, tap, FVG, entry-price and BTC-bias code is imported from `../plan-65/engine.ts`, so do not change those there.
- `engine.test.ts`: `bun test engine.test.ts`. `backtest.ts <dir>`: all runs and comparisons → `results/`.
- `check.py <dir> results/plan66-trades-all-runs.csv`: separate recalculation of every trade outcome.
