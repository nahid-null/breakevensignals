# Plan-53 — ETM FX Daily Candle Delivery + AMD/PO3 + FTB Inducement + Extreme Order Block backtester

Historical signals and reports only (owner's brief: `Plan-53.txt`). No orders, account, API key, leverage or Telegram.

- `engine.ts` — the fixed rules (`RULES`) and `EtmEngine`: UTC daily bias from closed candles → Daily Open → 5m accumulation on the wick side of the open → liquidity sweep → decisive 5m structure break → Extreme Order Block (unmitigated) with a weak Order Block as inducement in front of it → limit entry, stop beyond the block/sweep, target at a real daily High/Low → outcome on 1m candles.
- `backtest.ts` — replays real Binance USDT-M 1m candles (public archive, via `../plan-44/data.ts`) for LINK, NEAR, PENGU, ENA, INJ; audits every signal; writes `/tmp/plan53/out`.
- `report.ts` — summary.json, monthly / per-coin / combined reports, rejected-setup and 15:1+/20:1+ audit reports, CSV files.
- `save.ts` — saves the run to the `/etm` page (`etm_runs`, `etm_signals`, `etm_skips`).
- `engine.test.ts` — rule tests (`bun test research/plan-53`); `src/test/plan53-etm-signals.test.ts` — save-check tests.

    bun research/plan-53/backtest.ts && bun research/plan-53/report.ts
    PLAN53_APP_URL=http://localhost:8080 ENGINE_SHARED_SECRET=… bun research/plan-53/save.ts

Result (1 June – 31 August 2026, rules checked for function on May 2026 first, then run once): 63 signals (38 long / 25 short), 46 filled, 5 TP, 41 SL, 17 missed entries; win rate 10.9%; +35.3R before costs, +22.86R after; 2 winners of 15:1+, 1 of 20:1+ (41.8R); without the largest winner −18.98R; max 15 losses in a row; max drawdown 23.3R. 2,196 rejected setups recorded. Frozen copies: `results/`.
