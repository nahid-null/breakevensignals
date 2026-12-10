# Roadmap — Binance USDT-M Futures bot (REAL-only, Live Trading switch starts OFF)
Done: latest indicator scanner (15m + 1h/4h) on 135 coins, risk/slot rules, Telegram receipts, /bot dashboard, Plan-17: new key saved privately, paper mode removed, Live Trading ON/OFF switch with pre-flight, real order execution in the worker (entry, Binance Algo stop-loss + take-profit, stop watchdog, close records from Binance fills, wallet sync), worker IP shown on /bot, Dashboard/Simulator/Forex pages removed and their old records deleted.
Plan-22 done: session-filter source and spot 15m signals implemented; ten slots with no aggregate open-risk cap, exchange/margin/protection checks retained; 40 focused tests and desktop/mobile checks passed. One-month offline report and both CSV exports completed: 132 eligible coins checked without failures, 39 signals, 15 simulated trades (14 targets, one stop), hypothetical $100 to $158.486834. UNI entry/stop match; target and zone-count parity remain unconfirmed. Full-suite failures in retired Simulator tests remain outside this task.
Plan-23: target set to 1:1.5; live scans now see the same 1h/4h zones as a full replay (forming-candle fix). FLUX 29 Nov long traced: with the uploaded default inputs it is a genuine signal; TradingView skipped it ("bigger bearish zone above"), so the owner's TradingView inputs likely differ.
Open:
- Plan-23 one-month report at 1:1.5 (running) — deliver signals TP/SL file and trades file.
- Owner's TradingView indicator Inputs screenshot needed to match every other setting.
- Redeploy the always-on service on Railway with this commit (waits on the owner) and publish the site.
- Binance key accepts only the owner's Wi-Fi IP: the Railway service IP (shown on /bot after redeploy) must be added to the key's trusted IPs; a permanent IP needs Railway Pro Static Outbound IPs (owner's choice/cost).
- After that: confirm the service's key check is green on /bot, then the owner turns Live Trading ON.
- Untracked Binance positions (opened by hand) are not yet alerted.
