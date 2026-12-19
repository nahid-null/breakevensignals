# Plan-55 — CISD 1H / 1m signals-only research

Status: blocked on two undefined PDF rules; no backtest results generated.

Inputs: owner's Plan-55.txt and CISD_1H_1m_Strategy_Guide.pdf. No live bot, Telegram, website or database changes.

Data audit: Binance spot monthly 1H and 1m archives for NEARUSDT, LINKUSDT, ENAUSDT, PENGUUSDT for June, July and November 2026. Every archive has the full expected UTC timestamp sequence and valid OHLC bounds: 524,160 one-minute candles, 8,736 hourly candles, zero gaps. Twelve separate API requests supplied the preceding 48 hourly candles per coin/month (576 candles, no gaps). Audit URLs and counts are in data-audit.json. Raw archives were inspected in memory, not committed.

The guide specifies weak pullback bodies <= 60% of mean trend-direction bodies, but requires 'small wicks' without any numerical threshold. Section 9 gives minimum SL distance as 'Set after testing (e.g. at least 3 x trading fee)', not a default. An exact no-added-parameter run cannot resolve these two conditions. Await the owner's definitions rather than inventing them. No signals, results, fees or cancellation counts have been calculated.

Confirmed rules: previous eight closed 1H bars; at least five trend-direction bars; at most three weak pullbacks; prior bar in trend direction; CISD close beyond previous bar's open; zone at CISD close; first direction-aligned 1m close beyond zone with body >= 60% of range and >= 1.2 times previous ten bodies; wick SL with previous wick fallback; TP exactly 10R; expiry and adverse 1H CISD-level close cancel waiting setups; one signal per setup; entry at entry-bar close, exits from following bars, same-bar SL+TP counts SL; month-end open=0R; separate 0.05% entry/exit fee result. No account simulation, optimization or trading advice.
