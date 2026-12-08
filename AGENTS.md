<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- Run market calculations in the separate always-on `engine-worker`, never web requests or browser components, because the web runtime cannot guarantee continuous subscriptions.
- Keep pure candle calculations in `src/lib/engine`; persist checkpoints, events and notification outbox atomically through the shared-secret engine API to prevent replay and concurrency drift.
- Tag warmup adoption and recovery separately, suppress their notifications, and keep replayed closed trades out of live history so historical events cannot masquerade as live execution.
- Browser roles get no table or function access; dashboard reads go through fixed read-only server functions in `src/lib/dashboard.functions.ts` and all writes through server code, because the site is private and the data must not be reachable with the browser key; retained legacy receipts must never receive new signal traffic.
- Telegram goes through the connector gateway (`src/lib/telegram.server.ts`); chat target comes from the `TELEGRAM_CHAT_ID` secret.
- Queue only confirmed native live entry signals for Telegram; keep warmup, recovery, and adopted history silent to prevent replay alerts.
- Test transaction behavior against migrations in isolated PostgreSQL, never production test trades, because persistent history must remain genuine.
- Persist service runtime identity and release only the owning lease on shutdown so temporary checks cannot be mistaken for production or block restarts.
- Derive displayed trade trigger levels from original risk and signal timestamps from entry/breakeven/exit times so replay processing time cannot masquerade as detection time.
- Keep Pine-language verification in `engine-worker/verify-pine.ts` using intact sources and identical candles; isolate documented interpreter corrections in `pine-runtime.ts`, and never treat local agreement as independently exported TradingView certification.
- Apply Pine's documented nine-fractional-digit operand comparison through `src/lib/engine/pine-numbers.ts`, without quantizing stored indicator values, because raw JavaScript noise can invent momentum on unchanged closes.
- Verify real worker restart/reconnect against disk-isolated PostgreSQL through `engine-worker/verify-worker.ts`; never direct fixture signals to the hosted database or real Telegram chat.
- Keep the Docker worker compatible with Railway and existing Render settings: one instance, bind PORT with content-free /healthz, and retain the writer lease because cloud liveness must never imply successful scanning or lawful market access.
- Worker telemetry is outbound through the authenticated engine API; the public /healthz returns only liveness, and detailed health requires the separate health key, never database keys or write controls.
- Derive public cloud connectivity from production hosted identity plus a fresh server-received heartbeat; uptime is last reported and scan time is the slowest durable configured feed, never a poll timestamp.
- Count successful per-symbol closed-candle commits atomically in market state, excluding warmup; never count browser polls or duplicate revisions as scans.
- Derive RUNNING and the next expected candle close from fresh heartbeats, validated per-feed messages and closed/live-committed candles for every available symbol; socket-open or REST recovery alone cannot certify live scanning.
- Keep the browser setup reference as a public/private discriminated list with no private value fields; copy only public values or key names because the dashboard is public and must never expose credentials.
- Acquire the owning lease and report heartbeat before market startup; keep health alive but halt market traffic on typed 451/418 errors until restart, because provider restrictions must not be hidden by a startup crash or bypassed by retry routing.
- Share stable market-access error codes between worker and health projection using existing ERROR telemetry, because distinct public restriction status must remain compatible with the deployed heartbeat schema.
- Enforce the recorded restriction at commit, price-update and signal-delivery boundaries as well as the worker; exempt explicitly labelled test deliveries, because concurrent or manual paths must not bypass the pause or alter sent history.
- Use shared per-feed freshness and saved-state notices across market screens, because a healthy global heartbeat cannot make an individual stale price or recorded trade live.
- Use Binance's documented same-host market candle path; Bun's native socket hides rejection status, so inspect a same-path HTTP upgrade on errors and hold reconnects until restriction classification completes.
- Keep bounded validated feed telemetry in owning heartbeats; show oldest saved recovery progress separately from a completed live scan, because startup commits are genuine but not live-message evidence.
- Apply only original Pine entry/management conditions; legacy checkpoint MTF metadata is inert, because extra approval must not change source signals.
- Keep Simulator entries, independent cost-adjusted targets, next-bar Pine stop moves, results and capital audits inside atomic candle commits; preserve legacy trades and reject balance adjustments while open to prevent accounting drift.
- Restart restores account defaults; all performance tiles use the reset session cutoff, while lifetime deposits and trades remain intact to preserve financial evidence.
- Retire RobotService from worker startup and remove robot/chart routes without dropping their stored records, because feature retirement must preserve financial evidence.
- Fail closed for hosted balance controls until Invite-only access is verified; localhost checks never authorize remote callers.
- Ship both pure engine trees in the worker Docker image and smoke-test that COPY set; audit unused initial-capital corrections separately from deposits to preserve ledger history.
- Retained parity tools reuse `processCandle` and intact Pine fixtures; retired chart modules remain unrouted to preserve verification evidence.
- The Simulator's only entry source is the CSTF 30m service (`engine-worker/cstf-service.ts` → `cstf-commit` → `cstf_commit` SQL, one shared cross account in `cstf_account`/`cstf_trades`/`cstf_signals`); the engine route strips OB STRONG/OB+VP `simulator_entries`, while legacy `sim_trades` still settle on their old rules via `spot_candle`, so retired strategies cannot open trades but their history stays intact.
- Keep prompt-68 Smart Filter backtest offline (research/prompt-68); its results are stored read-only in `filter_backtest_runs`/`filter_backtest_signals` (server-only access) and shown on `/backtest`, never fed to the live Simulator, so research trades cannot enter live history.
- CSTF live processing polls closed Binance USD-M 1m last/mark and 30m candles for all 22 coins and advances `processCstfAccount` minute by minute only on complete frames; each batch commits atomically with lease, revision, contiguous-minute and open-set checks, and entries are allowed only for frames processed within 3 minutes of close, because shared cross collateral and backtest ordering cannot be reproduced per symbol or after the fact. `verify-cstf.ts` and `dry-run-cstf.ts` stay offline. Since prompt-79 `cstf_account.stopped_at` stops it: `cstf_commit`/`cstf_report_status` become no-ops and the worker halts on `stopped`, so a stopped Simulator cannot trade or message.
- Keep the Forex Simulator's pure logic in `src/lib/forex` (CPES port, binary account, candles) and verify the CPES port against the intact Pine source with `engine-worker/verify-cpes.ts`; backtests are frozen JSON generated by `research/prompt-78/backtest.ts` from saved candles, so results stay reproducible and separate from live trading.
- Keep AI Forex decisions server-only and frozen under research/prompt-80 with causal candle inputs; display historical output separately from archived CPES results and live execution, because AI latency and retrospective knowledge prevent a backtest from certifying live performance.
- Active Simulator: `engine-worker/st-service.ts` → `st_commit`; pure logic in `src/lib/engine/{supertrend,st-account,st-live}.ts`, parity `engine-worker/verify-supertrend.ts`, backtest `research/prompt-81/backtest-st.ts`: one calculation for live and history.
- Futures bot (Plan: real-money transition): the ONLY signal source is `research/latest-indicator/CRT_HTF_Zones_Latest_Version.pine` (hash-locked in `engine-worker/futures-bot/latest-indicator.ts`, 15m chart + exact 1h/4h security data); pure rules in `src/lib/futures-bot/risk.ts`, serialized idempotent execution in `engine.ts`, paper adapter `paper-exchange.ts`, server-only Binance adapter `binance-futures.server.ts`; real orders require mode REAL plus recorded authorization, because no fallback indicator or accidental live order is acceptable.
- Plan-15: the futures bot (`engine-worker/futures-bot/service.ts` → `bot-commit` → `bot_commit` SQL) is the ONLY active trading system; the worker's SignalService runs with `legacyMarket=false` (lease/heartbeat only) and the engine route answers 410 to `commit`/`market`/`robot-commit`/`cstf-commit`/`st-commit`, so retired scanners/Simulators can read history but never save new signals, trades or messages.
- Plan-17: REAL-only bot. Real orders only while `isLiveOn` (protocol.ts: mode REAL + trading_enabled + real_authorized_at + no Emergency STOP); `requestLiveTrading` sets that only after every pre-flight passes. Stops/targets use Binance's Algo API (`/fapi/v1/algoOrder`), because `/fapi/v1/order` rejects conditional types since 2025-12.
- Plan-17: the owner's key is IP-restricted, so all signed Binance calls (orders, key check, wallet sync) run in the worker, which gets the key via the authenticated `bot-keys` engine action (or Railway env) and reports check/IP/wallet through `bot-commit`; website servers must not sign Binance calls.
- Plan-16: header status in bot mode comes from `bot_scanner` + the bot's own Binance evidence (REST reply < 90s, `!miniTicker@arr` stream message < 60s) reported through the existing heartbeat fields; worker startup waits up to 150s for a redeploying predecessor's lease instead of crashing, because retired 1m feeds must not define bot health.
- The owner's Binance key lives in project secrets `BINANCE_API_KEY`/`BINANCE_API_SECRET` (preferred over the encrypted `bot_credentials` row); no part of it is ever returned to the browser, because the owner asked that nobody can see or track it.
