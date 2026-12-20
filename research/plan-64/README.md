# Plan-64 — CISD (Smart Risk method) 15m backtest, offline, signals only
Owner's brief: `Plan-64.txt`. Real Binance USDT-M futures candles, last 90 days; never wired to the bot, database, Telegram or website.
Run: `python3 fetch.py /tmp/plan64/data && bun backtest.ts /tmp/plan64/data` · tests: `bun test engine.test.ts`.
The fixed readings of the brief's worded rules are the `RULES` constants in `engine.ts` and are listed at the end of the report.
