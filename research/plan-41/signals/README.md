# Plan-42 — research signal generator and tracker (signals only)

No orders, no account, no Binance API key. Separate from the futures bot.

- `engine.ts` — one coin's signal generator + tracker (fixed 1:3), shared by the backtest and the live runner. Uses `../orderflow.ts`.
- `backtest.ts` — June 2026 replay of Binance trade archives. `report.ts` — report and CSV files.
- `live.ts` — live runner: Binance public WebSockets (`/market`: trades + 5m/15m/1h/4h candles, `/public`: best bid/ask), latency measurement, gap filling, stale-data pause, signal tracking.
- `save-backtest.ts` — saves the June signals to the AI Signal Lab page (source BACKTEST).

Run live (always-on needs its own service): `bun research/plan-41/signals/live.ts` with `ENGINE_APP_URL` and `ENGINE_SHARED_SECRET` set so results appear on `/research`.
As a separate Railway service: use `research/plan-41/signals/railway.json` as the service's config file and set the same two variables.
