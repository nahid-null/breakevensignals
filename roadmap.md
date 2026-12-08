# Roadmap — Binance USDT-M Futures bot (PAPER first, REAL disabled)
Done: latest indicator runner (15m + 1h/4h, no-repaint check), sizing/slots/margin/circuit-breaker rules, serialized idempotent engine, stop-failure emergency close, paper exchange, server-only Binance adapter, bot database tables, 19 rule tests.
Open:
- Worker loop: poll closed 15m USDT-M bars per coin, run latest indicator, submit new signals, monitor stop/target, persist via engine API (needs coin list from user).
- Telegram open/close/alert receipts through existing bot.
- Dashboard: account, live positions, 10 slots, history, monthly report; settings + emergency STOP.
- Retire previous Simulator from worker startup (needs user authorization per memory rule).
- Real mode: BINANCE_API_KEY / BINANCE_API_SECRET secrets, permission check (no withdrawals), pre-flight checks, explicit user authorization.
