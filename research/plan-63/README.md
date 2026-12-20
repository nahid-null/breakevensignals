# Plan-63 — TEST 1 "BTC market filter" on the Plan-62 CISD baseline (offline research)

Owner's brief: `Plan-63.txt` (PDF byte-identical to `../plan-62/CISD_1H_1m_Strategy_Guide.pdf`). Signals only: no orders, no live bot, Telegram, settings, website, database or package change.

- `fetch.py <dir>` — runs the unchanged Plan-62 downloader, then BTCUSDT 1H + exchange 4H candles from 45 days before 1 June 2026 to DATA_END.
- `filters.ts` — EMA50 (SMA seed), BTC values at an entry time from closed candles only, F1 (4H close vs EMA50), F2 (24h change ±3.0%), F3 (both). `filters.test.ts`: one test per rule.
- `backtest.ts <dir>` — baseline through `../plan-62/engine.ts` unchanged; filters only remove baseline signals; compares the signal list with `../plan-62/results/signals.json`; writes `results/`.
- `charts.py <dir> <out>` — re-derives every signal's BTC values separately, then one PNG per baseline STILL OPEN signal + PDF contact sheet (Files/plan63 only).

Run of 20 Dec 2026, DATA_END 07:00 UTC: baseline identical to Plan-62 (885 signals, 861 TP HIT, 24 STILL OPEN, no status change). Total mark-to-market without fees: BASE +573.66%, F1 +484.55% (359 signals, 1 open), F2 +418.03% (742, 22 open), F3 +459.05% (342, 1 open).
