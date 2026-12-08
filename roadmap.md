# Roadmap — Binance USDT-M Futures bot (Plan-13/15; PAPER first, Live switch off)
Done: latest indicator runner (15m + 1h/4h), Plan-13 risk rules (no daily/streak stops, drawdown 1% risk, smart leverage from Binance brackets), coin check (135 of 138 tradable), always-on scan loop + paper execution/exits, atomic bot_commit, Telegram receipts/alerts, /bot dashboard, encrypted key form, pre-flight, emergency STOP, old systems retired (history kept).
Open:
- Plan-16: Binance key saved privately but Futures permission is OFF on it — waits on the owner enabling "Enable Futures" on Binance, then Test connection.
- Plan-16: status-bar fixes reach Railway on its next deploy of this commit; confirm SCANNER RUNNING / BINANCE + WEBSOCKET CONNECTED after it.
- Hosted worker must be redeployed with this code (waits on the user's hosting redeploy) and the app published; then confirm the first live 15m scan on the dashboard.
- Real order execution in the worker (decrypt key, place orders/stops via binance-futures.server, reconcile with Binance) — waits on the user's Binance key; Live switch stays fail-closed until then.
- Funding fees in paper results (currently 0).
