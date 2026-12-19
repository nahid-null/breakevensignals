# Plan-60 — CISD Reversal Strategy, LONG and SHORT, 1H setup / 1m entry, TP 1:10 (offline research)

Owner's brief: `Plan-60.txt`; rules: `CISD_Strategy_Guide_EN.pdf`. Signals only: no orders, no account, nothing here is used by the live bot.

- `fetch.py` — real Binance SPOT archives for BTC, ETH, SOL, BNB, XRP, DOGE, ADA, AVAX, LINK, NEAR: 1H May–November 2026, 1m continuous from 1 June to the last complete December day; validated (exact spacing, valid OHLC). `data-audit.json` is its output.
- `engine.ts` — the pure rules (`check`, `strong`, `stop`, `findEntry`, `outcome`, `runCoin`); `engine.test.ts` — one test per rule.
- `backtest.ts` — runs June / July / November triggers, re-derives every setup separately, writes `results/` (report, trades, setups, summary, skipped).

Run: `python3 fetch.py /tmp/plan60/data && bun backtest.ts /tmp/plan60/data && bun test research/plan-60`

Result (2026-12-19): 9 setups, 8 trades, 1 TP, 7 SL, 0 unresolved; +3R before fees, −16.01R after 0.05% per side. Assumptions are listed in the report.
