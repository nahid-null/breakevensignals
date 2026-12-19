# Plan-59 — CISD LONG Only v2, minimum 12 red candles, TP 10R, 75-coin list, with a chart per signal (offline research)

Owner's brief: `Plan-59.txt` (strategy PDF byte-identical to `../plan-57`). Exactly two variants, never tuned, never ranked: V1 "screenshot-match" (WB 0.6 / WR 0.8) and V2 "relaxed green" (WB 0.8 / WR 1.0); both 16 candles, >= 12 red, <= 4 green. June/July/November 2026, Binance spot.

- `fetch.py` — real Binance SPOT 1H/1m archives + 48h hourly warm-up for the 75 coins, validated (`data-audit.json`); missing coin-months are skipped and listed.
- `engine.ts` — the two variants on the unchanged `../plan-58/engine` rules; `engine.test.ts`.
- `backtest.ts` — report + CSVs + `signals.json` in `results/`; checks V1 equals the Plan-57 engine and re-derives every signal from raw candles.
- `charts.py` — one two-panel PNG per signal row (`results/charts/`) and `results/plan59-contact-sheet.pdf` (4 per page).

Reproduce: `python3 research/plan-59/fetch.py /tmp/plan59/data && bun research/plan-59/backtest.ts /tmp/plan59/data && python3 research/plan-59/charts.py /tmp/plan59/data`

Result: V1 4 signals (0 TP / 4 SL, −4R, −5.82R with fees); V2 13 signals (0 TP / 13 SL, −13R, −20.43R with fees). 216 of 225 coin-months loaded (MKRUSDT, TONUSDT, EOSUSDT have no complete Binance spot data).

Never import this into the worker, the bot or Telegram; it signs nothing and places no orders.
