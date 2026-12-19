# Plan-62 — CISD 1H / 1m strategy (original PDF, LONG + SHORT), no Stop Loss, Take Profit 1.5% (offline research)

Owner's brief: `Plan-62.txt` + `CISD_1H_1m_Strategy_Guide.pdf` (byte-identical to the Plan-55/56 guide). Signals only: no orders, no live bot, Telegram, settings, website, database or package change.

- `fetch.py <dir>` — real Binance spot candles for the 75-coin list: 1H from 72h before 1 June 2026 to DATA_END, 1m for June/July/November plus the 48 hours before each month; writes `data-audit.json`.
- `engine.ts` — pure rules: 8-candle 1H window (>= 5 trend, <= 3 weak pullbacks: body <= 60%, range <= 80% of the trend averages), CISD level = open of the last window candle, zone = X close, first strong 1m candle beyond the zone within 4 hours, TP = entry ± 1.5%, no stop. One waiting setup per direction; open signals never block new ones. `engine.test.ts`: one test per rule.
- `backtest.ts <dir>` — runs every coin-month, follows each signal to DATA_END (1m to the end of the entry month, then 1H), re-derives every signal with separately written code, writes `results/` (report + CSVs + `signals.json`).
- `charts.py <dir> <out>` — PNG per signal (first 200 by entry time) and a 4-per-page PDF contact sheet; saved in Files/plan62 only (not in the repository).

Run of 19 Dec 2026, DATA_END 13:00 UTC: 216 of 225 coin-months (MKR, EOS: no data; TON: history stops before DATA_END). 885 signals (453 LONG / 432 SHORT), 861 TP HIT, 24 STILL OPEN (all LONG, 23 from November). Mark-to-market +589.66% summed over signals (+501.16% with fees); TP HIT +1,291.50%, STILL OPEN −701.84%. Max adverse move: average 5.04%, worst 117.02%; 101 signals went 10% or more against the entry.
