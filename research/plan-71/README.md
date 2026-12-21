# Plan-71 — Plan-70 rules on the Plan-67 pairs: filters and entries tested alone, chosen on 2023-2024, tested once on 2025 to now — offline only

Owner's brief: `Plan-71.txt`. Never wired into the worker, database, Telegram or website.

- `fetch.py <dir> <endMs>`: Binance USDT-M futures 15m / 4h / 1m and funding history for the 16 Plan-67 pairs (AISHBUSDT is not listed); re-uses candle files already in `<dir>`.
- `engine.ts`: re-exports the unchanged Plan-70 engine; adds the five filters, the 5M CISD entry, strict fills (price must trade beyond a limit) and funding. `bun test engine.test.ts`.
- `backtest.ts <dir>` → `results/`: every version alone, automatic choice from 2023-2024 signals, the chosen combination on 2025 to now.
- `check.py <dir> results/plan71-trades.csv`: separate recalculation of every order.
