# Roadmap — Binance USDT-M Futures bot (REAL-only, Live Trading switch starts OFF)
Done: latest indicator scanner (15m + 1h/4h) on 135 coins, risk/slot rules, Telegram receipts, /bot dashboard, Plan-17: new key saved privately, paper mode removed, Live Trading ON/OFF switch with pre-flight, real order execution in the worker (entry, Binance Algo stop-loss + take-profit, stop watchdog, close records from Binance fills, wallet sync), worker IP shown on /bot, Dashboard/Simulator/Forex pages removed and their old records deleted.
Open:
- Plan-22: replace the active indicator with the intact session-filter source, using spot 15m signals and futures execution; retain historical sources as unrouted research evidence.
- Plan-22: remove the aggregate open-risk cap for ten slots, preserve exchange/margin/protection checks, and test the changed rules.
- Plan-22: verify the UNI screenshot and produce a one-month offline signal CSV, bot-trade CSV and report with honest parity limitations.
- Redeploy the always-on service on Railway with this commit (waits on the owner) and publish the site.
- Binance key accepts only the owner's Wi-Fi IP: the Railway service IP (shown on /bot after redeploy) must be added to the key's trusted IPs; a permanent IP needs Railway Pro Static Outbound IPs (owner's choice/cost).
- After that: confirm the service's key check is green on /bot, then the owner turns Live Trading ON.
- Untracked Binance positions (opened by hand) are not yet alerted.
