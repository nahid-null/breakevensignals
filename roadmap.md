# Independent Crypto Signal Terminal

## Plan-12 — Telegram live signal delivery
- [x] Format and queue only new native LONG/SHORT entry signals through the existing durable Telegram outbox; keep recovery and historical events silent.
- [x] Enable the existing LONG/SHORT entry notification switches without changing other trading or notification settings.
- [x] Update the Settings button label, verify Telegram channel permissions, and send one real test message through the app.
- [x] Run focused notification tests and confirm the integration remains separate from strategy and Simulator behavior.
- [x] Confirm production publication and send a labeled test message through the published Settings page; database delivery status is SENT.
- [ ] Observe a genuine native live entry signal after publication and verify it is posted; do not fabricate a production signal.

## prompt-88 — fresh CRT + HTF Zones 1-month Spot research
- [x] Preserve the uploaded Plan-11 and Pine source byte-for-byte; isolate the $50, 10x, 10-slot, 3% dynamic-margin rules and add focused tests.
- [x] Download and validate fresh Binance Spot 15m/1m candles for all 14 named coins; replay the latest complete 30-day window with exact 1h/4h contexts.
- [x] Verify ledgers, shared-collateral accounting, liquidation/target ordering, and the final frozen report; update the existing research dashboard only.
- [x] Run focused tests, verify the report in the app, and commit the completed research/dashboard update without touching live trading.

## prompt-86 — CRT + HTF Zones 1-year USD-M research at 10x
- [x] Preserve the newly uploaded plan and byte-identical Pine source; test every explicitly listed coin (14 are named although the plan claims 15).
- [x] Re-run the full 15m Binance USD-M study with the prior $10 shared cross account, two slots, dynamic 10% margin, fees/funding and liquidation assumptions; change leverage to exactly 10x.
- [x] Verify the indicator's confirmed signal/entry/SL/TP stream matches prompt-85 while recalculating all account outcomes and costs from fresh 10x trades.
- [x] Publish the frozen research snapshot, report, trade/signal ledgers and dashboard summary without connecting research to live trading, storage, worker or Telegram.

## prompt-87 — CRT + HTF Zones updated filter, 1-month Binance Spot research
- [x] Preserve Plan-10 and the updated Pine source byte-for-byte; use the updated strong-zone dominance rules and the 14 explicitly listed coins (the plan says 15).
- [x] Freeze the last complete 30-day window of Binance Spot 15m candles with a 10,000-bar analysis input, plus lower-timeframe data for exits.
- [x] Simulate $10 shared cross collateral, two slots, 15% of current balance per entry, 10x, exact confirmed Pine entry/SL/TP, fees, and a documented synthetic maintenance assumption.
- [x] Resolve stop/target ordering with Binance Spot 1m history; conservatively resolve any same-minute tie and audit liquidations against prior target touches.
- [x] Publish the frozen report, ledgers, manifest and read-only dashboard snapshot; do not connect research to live trading, worker, Telegram, or stored trade history.

## prompt-87 correction — TradingView screenshot mismatch audit
- [x] Reproduce the first LINK, SEI, and DOT stop-loss discrepancies from the uploaded charts.
- [x] Route exact Binance Spot 15m and UTC-aligned 1h/4h OHLC data to PineTS so `request.security` never reuses 15m candles in higher-timeframe contexts; preserve the original Pine and study settings.
- [x] Add regression checks for correct 1h/4h candles and reject missing lower-timeframe data instead of silently reusing the chart series.
- [x] Rerun the full 30-day study and update the preview only after validation while preserving the original report as audit evidence.

## prompt-85 — CRT + HTF Zones 1-year USD-M research
- [x] Preserve the uploaded Pine source and plan byte-for-byte; use the 14 explicitly listed assets and map PEPE/SHIB to Binance's 1000-unit perpetual contracts.
- [x] Freeze and validate one year of Binance USD-M 15m candles, then execute only the uploaded indicator's confirmed 15m entries and original ATR-based exits.
- [x] Simulate $10 shared Cross Margin, two slots, dynamic 10% balance allocation, 300x synthetic leverage, taker fees, funding, and shared liquidation using documented assumptions.
- [x] Resolve 15m stop/target conflicts with Binance 1m data and aggregate-trade order; report blocked signals and unresolved data explicitly.
- [x] Deliver detailed metrics, per-coin results, full ledgers, and a read-only dashboard report; never connect research trades to the live worker, Simulator, database, or Telegram.

## prompt-84 — new-indicator 30-day Binance Spot cross-margin research (offline only)
- [x] Preserve the newly attached Q-Trend ZigZag Big Swings v9 source and screenshot as immutable research evidence; use only this indicator's confirmed 30m Spot signals.
- [x] Re-run 2026-10-29 13:33–2026-11-28 13:33 UTC on the same 10 Binance Spot pairs, with $10 start, six slots, 5% current-balance margin, 75x, 200% of each trade's initial margin target, fees, no early exits, and full shared-account Cross Margin.
- [x] Audit every target and liquidation at timestamped Spot aggregate-trade resolution; test target-price math and event ordering so a liquidation cannot precede a target already reached.
- [x] Deliver deterministic signals, full trade ledger, target/liquidation reconciliation, and report; leave the live website, Simulator, balances, Telegram, worker, database, and deployment untouched.
- [x] Clarify LINKUSDT's backdated 11.695 label versus its confirmed 10.730 entry in the report and generator; verify no app/worker/database path uses this research indicator.

## prompt-83 — Q-Trend Binance Spot 30-day cross-margin research (offline only)
- [x] Preserve the newly attached plan and the byte-identical Q-Trend Pine source in a separate research run; use Binance Spot data only.
- [x] Freeze and validate complete 30m signal and 1m execution candles for all 10 requested pairs over the latest 30 days through 2026-11-28 12:03 UTC.
- [x] Replay confirmed alerts with six slots, 5% dynamic sizing, 75x synthetic leverage, full shared account collateral, 200% gross-margin targets, fees, and explicit maintenance/liquidation assumptions.
- [x] Deliver reproducible trade history and a detailed report; verify no live site, Simulator, balances, Telegram, worker, or deployment changed.

## prompt-83 follow-up — verify TradingView label and entry parity
- [x] Reconcile the intact Pine source against the five visible LINK/NEAR screenshot labels; 14,472 warmup bars reproduce all five exact sides and displayed prices, and the shorter prior history caused a false NEAR LONG and missed SELL.
- [x] Record label candle/price separately from confirmed alert and 1m entry; rerun the full 30-day study (38 signals, 35 opened, 17 targets, 14 liquidated positions) and verify consecutive output files are byte-identical.
- [x] Preserve research-only scope; document history-start sensitivity and lack of an exported TradingView alert list. No app surfaces, Simulator, persistence, Telegram, worker, or deployment changes.

## prompt-82 — Q-Trend 30-day Futures backtest (research only)
- [x] Preserve the attached Pine source and default confirmed Big Swings settings; execute only when the alert becomes knowable, never on its backdated label bar.
- [x] Freeze complete Binance USD-M Futures 30m, 1m, mark-price and funding data for the latest 30 full days across the 10 requested pairs; validate gaps and hashes.
- [x] Simulate six slots, 5% of updated main balance per trade, 75x, 200% gross-margin target, costs and exchange liquidations separately from indicator exits.
- [x] Deliver the full report and trade ledger; verify the live site, Simulator, balances and deployment remain unchanged.

## prompt-80 — AI Forex Simulator
- [x] Replace the active historical Forex test with real causal AI decisions; preserve CPES history separately.
- [x] Audit Nov19–25: 230 reviews/64 calls, 29 funded trades, 11 wins/18 losses, −$9.53 net, $0.47 remaining; 16 tests and desktop/mobile replay checks pass. Hook already imports React; build OK. AI SDK gateway workflow used; no live deployment.
- [ ] Live AI Forex execution — blocked by a reliable free live price feed; do not claim live operation or deploy.

## prompt-77 — recheck entry-filter isolation and reported hook error
- [x] Inspect the hook: React is explicitly imported; the reported UMD text does not occur in the file.
- [x] Re-audit CSTF indicator → worker → account → engine API → SQL; genuine hosted records show 9 OPENED signals (2 LONG, 7 SHORT), no rejected decisions, despite disabled legacy entry switches.
- [x] Extend isolated database tests to enable every adverse legacy filter together for both directions; all 60 CSTF tests pass. Simulator page at 626×585 shows 6 genuine open trades, both directions, 3 TP results and no page errors.
- [x] Save the audit findings in .lovable/reviews/prompt-77-entry-audit.md; indicator logic, hosted settings, history and deployment unchanged. Latest automatic check: build OK.

## prompt-76 — verify CSTF entry independence
- [x] Audit indicator → worker → account → engine API → database admission against old trend/score/confirmation settings.
- [x] Add regression checks for immediate LONG/SHORT admission despite old settings; inspect genuine hosted decisions without creating trades.
- [x] Report findings and unchanged safety limits; no deployment or restart needed unless an active old filter is found.

## Current prompt-74 — activate exact CSTF 30m Simulator (authorized)
- [x] Attached indicator byte-identical to the verified prompt-71 file; live worker service, atomic database commit, Telegram results, website page; OB STRONG entries stopped; old ETH trade finishes separately.
- [x] Tests: 6 database + 6 live-wiring + 23 rule tests; real-Binance dry run (24h catch-up + live minutes) with no database writes.
- [x] Confirm hosted CSTF commits and genuine LONG/SHORT trades: RUNNING revision 998 and 9 entries observed in the prompt-77 read-only audit.

## Previous prompt-72 — exact CSTF 30m Simulator replacement (authorized)
- [x] Port original defaults and verify 332/332 signals against Python and intact Pine interpreter on the tested week; no TradingView certification claimed.
- [x] Reuse exact fixed-margin, fees/slippage/funding, cross-maintenance and minute ordering: 205 trades, 203 TP, 2 open, all 10080 wallet/equity minutes identical; 23 rule tests and 22 regression tests pass.
- [x] Integrate durable shared-account batch commits, deduplication, recovery and result Telegram outbox (done in prompt-74).
- [x] Update Simulator presentation (done in prompt-74).
- [x] Activate $10 session (prompt-74; starts when the hosted scanner runs the new code).
- [ ] Diagnose Railway crash and verify deployed scanner/real result-to-Telegram (Railway logs/access unavailable).
- [x] Deliver staged-implementation verification report and update chat.md; no activation/deployment or runtime change claimed.

## Current prompt-50 — AI Analyst research test, no live changes
- [x] Hook already imports React; TS2686 not reproduced. Build multi-evidence analyst (1m-4h trend, structure, pools, real order-book depth, OI, taker flow, FVG/OB, VWAP, POC, BTC), no fixed SL, 0.5% emergency risk, isolated margin, account halts.
- [x] Freeze rules, test 10-17 Nov + unseen 3-10 Nov on 20 project and 51 liquid coins; 30/day never reached (0-17 trades/week), no positive expectancy shown, 0 liquidations. Report/CSVs saved to Simulator Performance Reports; nothing activated.

## Current prompt-38 — entry-quality investigation, no live changes
- [x] Hook already imports React; no fix needed. Diagnose 34241 dev + 22804 untouched-holdout Pine events: costs vs tight stops are the main loss cause, breakeven timing adds lateness/fast reversals; trend/momentum tags alone ≤3pt effect.
- [x] Register one retest/rejection/trend/momentum/structure-stop/cost/room rule (sha 5d2d8e88…) before evaluation; dev −0.056R/115 trades, Oct13–Nov10 holdout −0.124R/55 trades, beats coin-flip but FAILS; 13 rule tests pass.
- [x] Save report, trade CSV and evidence ZIP to Simulator Performance Reports. No Simulator/settings/history/Telegram/publish change.

## Current prompt-37 — independent profitability study, no live changes
- [x] Hook already imports React, build OK; freeze Sep1–22 development, Sep22–29 validation, Sep29–Oct13 final holdout before evaluation; 1353600 contiguous validated candles/20coins, actual funding, WILD unavailable.
- [x] 144 base runs (24 configs×$5/$1000×3periods), 4 frozen-selection stress runs; 10x/20x, 5%/10%, independent sides, net1/1.5/2, closed15m Trend Identify/5mEMA9/21/next1mconfirmation→next-open fills. 34accounting/trend tests pass; every10087breakeven reconciles; max balance residual1.14e-12.
- [x] No profitable run: $5 traded losses or exchange-minimum rejection; all72$1000runs negative. Neither side qualifies on development; diagnostic10x/5%/net1:2 final LONG−10.49%/80trades, SHORT−7.62%/80trades, no modeled liquidations; stress also negative.
- [x] Save detailed report,144-runCSV,160final-tradeCSV and inspected189-entry evidence ZIP in existing Simulator Performance Reports collection (membership returned pending); no live code/settings/history/publish changes. Existing unrelated approval/deployment blockers remain deferred, not authorized by prompt37.
- [x] Final Files readback: all4v1members ready; all144metricrows/160finaltrades and archive hashes verified. Fix report-only post-exit candle marks; recompute148runs with original selection retained and all non-drawdown values/trades identical;19drawdown summaries corrected, headline holdout unchanged.35focused tests pass; v2report/CSV/evidence preserve v1 history.

## Current prompt-36 — read-only Simulator audit
- [x] Hook already imports React; automatic check OK. Separate genuine $2.10626 account/18 trades from replay; old report contained26zero-margin phantom closes+1open;37older native skip outcomes absent from saved ledger and explicitly disclosed.
- [x] Run60fee/slippage-inclusive configurations on201600verified real candles, same Nov10 10:15→Nov17 10:15UTC;52complete/8dust failures; best completed20x/10%/net20 ends$3.28127,still negative; no alternatives applied.
- [x] Save detailed v2 report,13-tab workbook and86-entry evidence ZIP; current50x/80%/net10/trend rules already configured; settings/history untouched; no publish/deploy.
- [x] 64targeted accounting/trend/Pine tests pass; zero-balance skips and positive-dust SQL rollback reproduced in isolated PostgreSQL; real Simulator UI shows$2.11and18retained trades,no runtime errors; spreadsheet formulas reconcile to0.
- [ ] Correct positive-dust rounded-margin division only after user approval; current practice strategy remains unchanged as requested.

## Current prompt-25 — Simulator 2
- [x] Add independent 1m candle-breakout practice account: 50x, 80% margin, 10% net balance target, 5% modeled balance risk and one-candle exit; leave existing Simulator/Pine/Telegram unchanged.
- [x] Build Simulator 2 $5 reset with empty visible session history and retained archived financial audit records; tested in isolated PostgreSQL, hosted controls remain locked.
- [x] Verify isolated settlement/reset/replay/permission rules and desktop/current/phone navigation; 260 tests pass, central notes updated.
- [x] Request-by-request audit: all7genuine Simulator2 rows, every column via horizontal scroll, LONG/SHORT examples, reset cancel and all15original Simulator rows at1280/550/390 in the sole dark theme;46targeted tests pass,0runtime errors/overflow.
- [x] Observe genuine hosted Simulator 2 results through preview: TAO LONG/SHORT 08:10–08:14 one-minute trades, costs and modeled stop loss reconcile; no synthetic hosted trades or agent account mutations.
- [x] Simulator 2 publication superseded by prompt-35 retirement; do not restore it.

## Current prompt-23 verification and reset
- [x] Reopen affected pages through navigation at1280/602/390 in dark theme: all21coins BOTH/LONG/SHORT/search, all7practice records,544completedPinepositions,86Telegramreceipts, both500barlocalparityreports, reset confirmation/cancel and downloadable verification. Published reset remains locked; published daily P&L uses old source and awaits republishing.
- [x] Verify removal of the added trend gate, original LONG/SHORT parity, current hosted feed count and why fewer alerts appear: 20/20 fresh feeds, all saved MTF fields null, four native entries since worker restart; one genuine50x UNI practice trade, no new breakeven yet.
- [x] Make restart restore default enabled Simulator state and zero all current-session P&L/counters including today's without deleting lifetime history; migration0025 and isolated PostgreSQL tests pass. No live reset submitted.
- [x] Check the reported mobile-hook diagnostic (absent), desktop/current/phone Simulator/dashboard/markets/health, and update chat.md with results and remaining deployment/privacy blockers;227tests pass/buildOK.

## Current prompt-22 delivery
- [x] Read full uploaded LONG/SHORT scripts and screenshots; original sources byte-identical. Reported mobile-hook UMD text/error absent; no workaround added.
- [x] User clarified original confirmed Pine entry, exactly50x,80%balance,10%NET margin ROI after costs,5USDT default/restart; retain Pine stop/target conditions and financial history.
- [x] Remove added MTF approval and bootstrap from Pine worker; remove RobotService startup and active Robot/Coins/Backtest/Chart pages; preserve source/calculation/history references and Parity Report.
- [x] Disable robot with zero open positions; database retirement guard blocks old resume/settings paths. No real trading.
- [x] Atomic versioned Simulator net-target/stop/liquidation accounting, breakeven+result notifications, legacy trade preservation, audited balance adjustment/reset with open-trade protection.
- [x] Add isolated rule/accounting/permission tests; verify real Binance20-feed reconnect, candle advance, durable disk recovery and restart without production fixture trades/Telegram.
- [x] Check genuine account/history, edit/reset dialog cancellation, all remaining pages, retired404pages and desktop/mobile layout; no runtime errors or overflow.
- [x] Update architecture, confirmed preference memory and central chat.md.
- [x] Final request audit: all10pages,21coins LONG/SHORT/BOTH,6Simulator trades and543Pine records on desktop/phone/dark-only; fix unavailable-data figures, unify reset-session totals, mark legacy rules and saved per-feed prices. No live balance edits or new financial records.

## Blocking follow-up
- [ ] User chooses Publish→Invite only and names themselves; current site isPUBLIC. Verify actual hosted privacy and implement secure hosted account authorization before unlocking deposit/pause/edit/reset. Controls currently localhost-only; visibility change alone does not unlock them.
- [ ] Publish current reset display updates. Website was published05:12 outside this turn and hosted worker restarted05:13 with20livefeeds/noMTF; exact Railway source/commit remains unverified without service access. No deployment performed this turn.
- [x] Verify genuine new50x original-Pine practice result→Telegram: UNI LONG opened05:30 at5.277,4USDTmargin/50x, naturally closed05:36 at5.29483991995998;exact0.40net/10%marginROI,balance5.40. SENTTelegram94readback in UI atdesktop/current/phone. No forced/sample trade or agent delivery.
- [ ] Upload identical-candle TradingView output to Parity Report for independent certification; local PineTS/native agreement is not TradingView certification.
- [ ] Verify unattended hosted recovery/uptime, lawful Binance access and zero-cost hosting eligibility; sandbox results do not establish these.

## Retired requirements
Paper Robot30-trade collection, SMC/sweep rollout, chart rollout and MTF-filter rollout are superseded by prompt-22 retirement/removal; source, prior results and financial history remain intact in project/database and chat.md. Windows/Render deployment preparation remains reference-only; Railway is the reported host. No real orders, paid resources or restriction bypasses.
- [x] prompt-35: Simulator 2 + training removed; Simulator trades breakeven only with 15m/5m/1m trend gate; trend watch + decision log on page; 7-day report.
- [ ] Redeploy Railway worker so live breakevens carry trend readings (until then every breakeven is skipped as "Trend not ready").
- [x] prompt-36 requests the currently configured strategy unchanged; no experimental configuration may be activated.

- [x] prompt-39: Pine on 5m, trend-matched original entries, 25x, 50% of $10, one trade, Telegram results only; 7-day report saved.
- [ ] Publish site, then redeploy Railway worker so live 5-minute signals reach the Simulator (user action on Railway).
- [ ] Redeploy Railway scanner so 1m entries carry trend readings (prompt-40) — waits on user
- [x] prompt-43: 2 slots x 10%, 1-hour close, 7-day report saved.
- [x] prompt-44: no auto-close, manual Close button, 3 slots x 10%, live check, 7-day report
- [x] prompt-45: hard 24-hour close from entry time (market price, fees), slot reusable immediately; 7-day report
- [x] prompt-46: liquidity-sweep strategy (no Pine LONG/SHORT, trend filter kept) — 7- and 30-day test report only; live Simulator unchanged, waits on user approval
- [x] prompt-47/48: multi-setup (A–F) + 0–100 score, trend filter kept, no Pine LONG/SHORT — 7-day comparison + prior-week check; no config reached 100 trades profitably; live Simulator unchanged, waits on user decision
- [x] prompt-49: Pullback score 60+, no time close, 5-way risk test (100/200/300% thresholds, no forced exit, dynamic liquidity protection) with account-level cross margin — report only; live Simulator unchanged
- [x] prompt-51: OB + Weighted VP 5m indicator is the only Simulator entry source; trend filter and Pine entries removed from trading; 24h close removed; 3 slots x 10%, 50x, no SL, +25% target, manual close kept; 7-day replay
- [ ] prompt-51: publish the site and redeploy the Railway scanner so live OB + Weighted VP signals reach the Simulator — waits on user

- [x] prompt-52: investigate TradingView entry mismatch (cause: spot chart vs futures data); 6 slots x 5% (migration 0040).
- [x] prompt-52: signal candles from Binance spot (user choice).
- [x] prompt-53: only 12 coins (config + SQL allowlist), 75x new trades (leverage limit raised), INJ trade closed
- [ ] prompt-53: publish the site and redeploy the Railway scanner so it scans the 12 new coins — waits on user
- [x] prompt-57: independent entry-strategy research (offline, live untouched) — no strategy passed; report delivered

- [x] prompt-60: 7-day backtest of OB Entry Signals + report (offline, live untouched)
- [ ] prompt-60: switch live Simulator to OB Entry Signals (fixed $0.50 margin, +50 percent TP, same-coin trades) — waits on user approval
- [x] prompt-61: 7-day backtest of OB STRONG Entry Signals + report (offline, live untouched)
- [ ] prompt-61: switch live Simulator to OB STRONG Entry Signals — waits on user approval
- [x] prompt-63: OB STRONG live switch (Railway redeploy by user pending)

## prompt-75 — health check + dynamic 5% margin
- [x] Margin per new trade = 5% of current Main Balance ($10 + closed results); TP = 20% of that trade's margin net; open trades keep margin; tests for user's table
- [x] Live scanner check: CSTF account RUNNING, contiguous minute commits, 15:30 close processed, no signal on 15:00 bar (independently confirmed)
- [x] Independent signal cross-check on fresh Binance data: TS live code = Python backtest port, 2306/2306 signals
- [x] Simulator + Dashboard show Main balance, next trade margin, available margin
- [ ] Railway redeploy of the margin fix happens after push — first live trade with dynamic margin not yet observed (waits on a genuine signal)

## prompt-78/79 Forex Simulator (AUD/JPY, CPES M3, $1, 1-min expiry)
- [x] Port CPES indicator exactly; PineTS parity on intact source 102/102 signals
- [x] $1 binary rules + user's balance examples as tests
- [x] 7-day historical backtest (Nov 19–25) + daily/overall report + /forex page
- [x] Crypto Simulator stopped (user choice), history kept; database refuses new crypto trades/Telegram
- [ ] Redeploy Railway scanner so it also stops polling crypto Simulator prices (already harmless: database refuses its updates) — user action on Railway
- [ ] Live AUD/JPY trading — needs a reliable free live forex price feed
- [ ] Exact tick-level expiry prices — tick provider refused downloads; 1-minute closes used

## prompt-81 SuperTrend reversal Simulator (NEAR SUI TAO LINK WLD)
- [x] Exact SuperTrend 5/hl2/1.6 port; independent Pine check matches every Buy/Sell on all 5 coins
- [x] Signals from Binance Spot 30m candles (user's choice), trades on Futures prices
- [x] 5 slots, 5% dynamic margin, 75x cross, opposite-signal reversal only; rule tests + isolated database tests
- [x] Live scanner service + database + Telegram messages for open/reversal/close/liquidation
- [x] 7-day backtest report + Telegram summary; Simulator page and Dashboard show the new Simulator
- [ ] Railway redeploy so the live scanner starts the SuperTrend Simulator — user action on Railway after the code is saved
