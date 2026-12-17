# Plan-54 — ETM FX backtester with the fixed 1D + 5M + 1M structure (1-minute entry confirmation)

Historical signals and reports only (owner's brief: `Plan-54.txt`). No orders, account, API key, leverage or Telegram.

Same engine and same 1D / 5M rules as Plan-53 (`../plan-53/engine.ts`, `RULES` untouched). The one change: a complete 5m setup is no longer a signal. Price must reach the Extreme Order Block, a 1-minute candle must CLOSE beyond the last 1-minute swing with a decisive move and back outside the block (`M1_RULES`), and the entry is the open of the next 1-minute candle (market order). Stop and target stay the setup's own levels; planned R:R is computed from the actual entry. Setups without an entry are recorded as missed or invalidated setups, never as signals.

    bun research/plan-53/backtest.ts && bun research/plan-53/report.ts          # ETM_STUDY=plan-54 is the default; writes /tmp/plan54
    ETM_STUDY=plan-53 bun research/plan-53/backtest.ts                           # the earlier limit-entry study, byte-identical to its frozen result
    PLAN53_APP_URL=http://localhost:8080 ENGINE_SHARED_SECRET=… bun research/plan-53/save.ts

Tests: `bun test research/plan-53` (9), `bunx vitest run src/test/plan53-etm-signals.test.ts` (4).

Result (1 June – 31 August 2026; the 1m rule was checked for function on May 2026 first, then run once, nothing tuned): 63 complete 5m setups → 16 confirmed entries (10 long / 6 short), 2 TP, 14 SL, win rate 12.5%; +15.96R before costs, +11.68R after; 1 winner of 15R+ (ENA long 30 Jun, +19.80R), none of 20R+; without the largest winner −8.12R; max 7 losses in a row; max drawdown 9.17R. 19 missed setups, 22 invalidated setups, 6 confirmed but not entered. 2,241 rejected setups recorded. Frozen copies: `results/`.

Also fixed for this study only: a rejection is recorded under the UTC day it belongs to (`Skip.day`), so the last day of the period is kept and the day before the period is not. The frozen Plan-53 record keeps its old boundary (it lists 31 May's day-end rejections and not 31 August's).
