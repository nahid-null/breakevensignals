# Plan-58 — CISD LONG Only v2, downtrend-window sensitivity study (offline research)

Owner's brief: `Plan-58.txt`. Same strategy as `../plan-57` (PDF byte-identical), with the 1H downtrend window relaxed in the owner's fixed grid: windows A (16/12/4), B (14/10/4), C (12/8/4), D (16/10/6) x weak-green s (0.6/0.8), r (0.8/1.0). 24 spot coins, June/July/November 2026. Run only these eight; never add or tune variants, never rank them.

- `fetch.py` — real Binance SPOT 1H/1m archives + 48h hourly warm-up for the 24 coins, validated (`data-audit.json`).
- `engine.ts` — `VARIANTS`, `windowOk`, `runMonth` (entry/SL/TP/expiry reuse `../plan-57/engine`); `engine.test.ts` — one test per parameter.
- `backtest.ts` — all variants, report + CSVs in `results/`; checks A-s equals the Plan-57 engine and re-derives every signal from raw candles.

Reproduce: `python3 research/plan-58/fetch.py /tmp/plan58/data && bun research/plan-58/backtest.ts /tmp/plan58/data`

Never import this into the worker, the bot or Telegram; it signs nothing and places no orders.
