# Roadmap — Binance USDT-M Futures bot (Plan-13; PAPER first, Live switch off)
Done: latest indicator runner (15m + 1h/4h), sizing/slots/margin rules, idempotent engine, stop-failure emergency close, paper exchange, server-only Binance adapter, bot tables, 19 rule tests.
Open (Plan-13, research/latest-indicator/Plan-13.txt):
- Rules update: remove daily-loss and loss-streak pauses; drawdown 10%->1% risk, 20% alert + review; dynamic leverage from real brackets; signal outcome states.
- Symbol check of the ~140 coins against Binance exchange info; supported/unsupported lists.
- Worker loop: scan all supported coins every closed 15m bar, record every signal, execute, reconcile.
- Telegram receipts/alerts via existing bot.
- Dashboard + secure Binance key form, connection health, Live Trading ON/OFF, emergency STOP.
- Retire previous Simulator from worker startup (needs user authorization).
- Real mode: user enters Binance key/secret (Futures on, withdrawals off), pre-flight, user turns Live on.
