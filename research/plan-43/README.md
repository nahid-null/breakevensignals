# Plan-43 — 1-Minute Fibonacci Scalping Strategy: signal backtester and live monitor (signals only)

No orders, no account, no Binance API key, no Telegram. Separate from the futures bot.

- `fib.ts` — the rules (one coin per engine), shared by the backtest and the live monitor. `fib.test.ts` — `bun test research/plan-43/fib.test.ts`.
- `backtest.ts` — replay of real Binance futures 1m candles: `PLAN43_FROM=2026-06-01 PLAN43_TO=2026-07-01 PLAN43_OUT=/tmp/plan43/jun bun research/plan-43/backtest.ts` (TO exclusive).
- `save.ts` — saves a backtest folder to the Fib Scalper page (`PLAN43_OUT`, `PLAN43_APP_URL` or `ENGINE_APP_URL`, `ENGINE_SHARED_SECRET`). A new month appears on `/fib` after backtest + save.
- `report.ts` — Markdown report + CSV files from one or more backtest folders.
- `live.ts` — live monitor (WebSocket `kline_1m`). As its own Railway service: config file `research/plan-43/railway.json`, variables `ENGINE_APP_URL` and `ENGINE_SHARED_SECRET`.
