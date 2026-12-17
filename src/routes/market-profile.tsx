import { createFileRoute, redirect } from "@tanstack/react-router";

// Plan-53: the owner replaced the earlier backtest pages with the ETM FX backtest. Old links land there; the earlier backtests' records stay stored.
export const Route = createFileRoute("/market-profile")({
  beforeLoad: () => { throw redirect({ to: "/etm", statusCode: 301 }); },
});
