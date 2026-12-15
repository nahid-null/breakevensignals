# Plan-46 — Smart Money Concepts + Volume backtester (signals and reports only)

Owner's brief: `Plan-46.txt`. Replaces the Market Profile page (Plan-44/45) on the site; those records stay stored.

    bun test research/plan-46/engine.test.ts
    bun research/plan-46/backtest.ts          # PLAN46_FROM / PLAN46_TO (exclusive), default June–July 2026 → /tmp/plan46/out
    bun research/plan-46/report.ts            # summary.json + Markdown reports + CSV → /tmp/plan46/report
    PLAN46_APP_URL=http://localhost:8080 ENGINE_SHARED_SECRET=… bun research/plan-46/save.ts

Plan-47 (owner's brief: `../plan-47/Plan-47.txt`) is the same strategy with the Take Profit fixed at exactly 1:3. The commands above now run it by default (output in /tmp/plan47); add `PLAN46_STUDY=plan-46` to each to reproduce the earlier liquidity-target run (output in /tmp/plan46). The report reads the earlier summary (`PLAN46_PREV`, default /tmp/plan46/out/summary.json) for its comparison table.

`engine.ts` holds the fixed rules (`RULES`), the structure reader (`Tf`) and the setup/outcome engine (`SmcEngine`).
