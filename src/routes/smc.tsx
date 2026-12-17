import { createFileRoute, redirect } from "@tanstack/react-router";

// Plan-51: the owner replaced the SMC + Volume backtest page with the CRT + CISD backtest. Old links land there; the SMC + Volume records stay stored.
export const Route = createFileRoute("/smc")({
  beforeLoad: () => { throw redirect({ to: "/crt", statusCode: 301 }); },
});
