# Plan-56 — CISD 1H + 1m strategy, signals-only backtest (offline research)

Owner's brief: `Plan-56.txt`; strategy: `CISD_1H_1m_Strategy_Guide.pdf` (byte-identical to the Plan-55 upload). Plan-56 supplies the two definitions Plan-55 was missing (weak pullback range limit, minimum SL distance as Run A / Run B).

- `fetch.py` — downloads and validates real Binance SPOT 1H/1m monthly archives + 48h hourly warm-up (`data-audit.json`).
- `engine.ts` — pure rules (`cisd`, `strong`, `runMonth`); `engine.test.ts` — one test per rule (`bun test research/plan-56`).
- `backtest.ts` — Run A (no minimum SL) and Run B (SL distance >= 0.15%), report + CSVs in `results/`, and a re-check of every signal against the raw 1m candles.

Reproduce: `python3 research/plan-56/fetch.py /tmp/plan56/data && bun research/plan-56/backtest.ts /tmp/plan56/data`

Never import this into the worker, the bot or Telegram; it signs nothing and places no orders.
