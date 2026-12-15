# Plan-46 — Smart Money Concepts + Volume backtester (signals and reports only)

Owner's brief: `Plan-46.txt`. Replaces the Market Profile page (Plan-44/45) on the site; those records stay stored.

    bun test research/plan-46/engine.test.ts
    bun research/plan-46/backtest.ts          # PLAN46_FROM / PLAN46_TO (exclusive), default June–July 2026 → /tmp/plan46/out
    bun research/plan-46/report.ts            # summary.json + Markdown reports + CSV → /tmp/plan46/report
    PLAN46_APP_URL=http://localhost:8080 ENGINE_SHARED_SECRET=… bun research/plan-46/save.ts

`engine.ts` holds the fixed rules (`RULES`), the structure reader (`Tf`) and the setup/outcome engine (`SmcEngine`).
