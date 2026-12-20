# Plan-65 — CISD (Smart Risk method) 15m with a BTC market-bias filter, offline, signal report only

Owner's brief: `Plan-65.txt`. Never wired into the worker, database, Telegram or website.

- `fetch.py <dir>`: Binance USDT-M futures 15m / 4h / 1d for the 12 pairs + BTCUSDT, last 180 days + 60 days warm-up.
- `engine.ts`: the rules (`P` holds every fixed number); `engine.test.ts`: `bun test engine.test.ts`.
- `backtest.ts <dir>`: runs A (no BTC filter) and B (BTC filter) and writes `results/`.
