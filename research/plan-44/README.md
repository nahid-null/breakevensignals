# Plan-44 — Market Profile PBD / P-Setup backtester (historical signals and reports only)

No orders, no account, no Binance API key, no Telegram or email. Separate from the futures bot.

- `data.ts` — real Binance USD-M futures 1m candles from Binance's public archive (data.binance.vision).
- `engine.ts` — the rules: weekly/daily volume profiles, context, micro-balance breakout, tracking. `engine.test.ts` — `bun test research/plan-44/engine.test.ts`.
- `backtest.ts` — one continuous replay: `PLAN44_FROM=2026-06-01 PLAN44_TO=2026-09-01 bun research/plan-44/backtest.ts` (TO exclusive).
- `report.ts` — frozen report (`summary.json`), Markdown reports per month + combined, CSV files.
- `save.ts` — saves the finished backtest to the Market Profile page (`PLAN44_APP_URL` or `ENGINE_APP_URL`, `ENGINE_SHARED_SECRET`).

## Plan-45 — Take Profit fixed at exactly 1:3 (owner's only change)

`PLAN44_STUDY=plan-45` (default) sets every Take Profit to Entry ± 3 × (Entry − Stop Loss); Entry, Stop Loss, conditions, costs and outcome rules are unchanged. `PLAN44_STUDY=plan-44` reproduces the earlier profile-level target. Use a separate `PLAN44_OUT` folder per study. The owner's text is in `research/plan-45/Plan-45.txt`.
