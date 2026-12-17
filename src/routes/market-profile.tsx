import { createFileRoute, redirect } from "@tanstack/react-router";

// Plan-46 replaced the Market Profile (PBD) backtest page and Plan-51 replaced its successor: old links land on the CRT + CISD backtest; the Market Profile records stay stored.
export const Route = createFileRoute("/market-profile")({
  beforeLoad: () => { throw redirect({ to: "/crt", statusCode: 301 }); },
});
