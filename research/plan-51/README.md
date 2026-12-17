# Plan-51 / Plan-52 — ICT CRT + CISD backtester (signals and reports only)

Owner's brief: `Plan-51.txt` (`../plan-52/Plan-52.txt` is byte-identical). Replaces the SMC + Volume page on the site; those records stay stored.

    bun test research/plan-51/engine.test.ts
    bun research/plan-51/backtest.ts          # PLAN51_FROM / PLAN51_TO (exclusive), default June–July 2026 → /tmp/plan51/out
    bun research/plan-51/report.ts            # summary.json + Markdown reports + CSV → /tmp/plan51/report
    PLAN51_APP_URL=http://localhost:8080 ENGINE_SHARED_SECRET=… bun research/plan-51/save.ts

`engine.ts` holds the fixed rules (`RULES`), the verified news times (`NEWS`) and `CrtEngine` (anchor candle → sweep → reference → CISD → entry array → outcome). Candles come from `../plan-44/data.ts`.
