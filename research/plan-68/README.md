# Plan-68 — 15M BOS + Origin Break + Retest (1H filter) — offline, signal report only

Owner's brief: `Plan-68.txt` + `BOS_Retest_Strategy.pdf`. Never wired into the worker, database, Telegram or website.

- `fetch.py <dir>`: Binance USDT-M futures 15m / 1h (from 1 Apr 2026) and 1m (from 1 Jun 2026) for NEAR / LINK / PENGU.
- `engine.ts`: PDF rules (`RULES`), `zones1h`, `detect` (closed 15m candles in order), `follow` (1m entry / SL / TP). `bun test engine.test.ts`.
- `backtest.ts <dir>` → `results/`. `check.py <dir> results/plan68-signals.csv`: separate recalculation of every result.
