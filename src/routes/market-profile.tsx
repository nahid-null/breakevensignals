import { createFileRoute, redirect } from "@tanstack/react-router";

// Plan-46: the owner replaced the Market Profile (PBD) backtest page with the SMC + Volume backtest. Old links land there; the Market Profile records stay stored.
export const Route = createFileRoute("/market-profile")({
  beforeLoad: () => { throw redirect({ to: "/smc", statusCode: 301 }); },
});
