# Plan-57 — CISD LONG Only Strategy v2, signals-only backtest (offline research)

Owner's brief: `Plan-57.txt`; strategy: `CISD_LONG_Only_Strategy_Guide_v2.pdf`. LONG only: 16-candle 1H downtrend window (>= 12 red, <= 4 weak green, last red, clear fall, low in the last 2), ONE green 1H candle with open <= CISD level and close > it, first strong 1m candle closing above the zone line, SL = its low (or the previous low), TP = 10R, no minimum SL filter.

- Data: `../plan-56/fetch.py` (real Binance SPOT 1H/1m archives + 48h hourly warm-up, validated; `data-audit.json`).
- `engine.ts` — pure rules (`windowFail`, `check`, `strong`, `runMonth`); `engine.test.ts` — one test per rule (`bun test research/plan-57`).
- `backtest.ts` — report + CSVs in `results/`, with an independent re-check of every signal against the raw candles.

Reproduce: `python3 research/plan-56/fetch.py /tmp/plan57/data && bun research/plan-57/backtest.ts /tmp/plan57/data`

Result: 0 signals in June, July and November 2026 on the four coins; 1,060 one-candle crossings, all after a window that failed (1,010 with fewer than 12 red candles, 50 with a green candle that was not weak).

Never import this into the worker, the bot or Telegram; it signs nothing and places no orders.
