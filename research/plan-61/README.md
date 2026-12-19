# Plan-61 — CISD Reversal Strategy, five variants, 20 spot coins, 1 Jan – 18 Dec 2026 (offline research)

Owner's brief: `Plan-61.txt` (follow-up to Plan-60; PDF in `../plan-60/CISD_Strategy_Guide_EN.pdf`). Signals only; nothing here is used by the live bot.

- Rules: `../plan-60/engine.ts`, unchanged except two optional settings added for this study (`bodyMult`, `minRiskPct`; defaults = Plan-60).
- `variants.ts` — A (baseline), B (min SL 0.15%), B2 (min SL 0.30%), C (small body < 1.5x), D (C + 0.15%); costs, Wilson interval, verdict line. `variants.test.ts` — 4 tests.
- `fetch.py` — Binance SPOT archives, 20 coins, 1H (Dec 2025 warm-up + 2026) and full 1m for 1 Jan – 18 Dec 2026, validated. `data-audit.json` is its output.
- `backtest.ts` — runs all variants, re-derives every setup row separately, checks variant A against the saved Plan-60 trades, writes `results/`.

Run: `python3 fetch.py /tmp/plan61/data && bun backtest.ts /tmp/plan61/data && bun test research/plan-61 research/plan-60`

Result (2026-12-19), signals / TP / SL / total R / net R fees / net R stressed: A 100/9/91/−1/−181.70/−290.12; B 43/2/41/−21/−36.88/−46.41; B2 18/1/17/−7/−11.04/−13.47; C 263/24/239/+1/−398.72/−638.54; D 113/7/106/−36/−80.68/−107.49.
