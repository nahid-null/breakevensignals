import { createFileRoute, redirect } from "@tanstack/react-router";

// Plan-17: the owner removed the simulator page; the Futures Bot is the only screen for trading. Old links land there.
export const Route = createFileRoute("/simulator")({
  beforeLoad: () => { throw redirect({ to: "/bot", statusCode: 301 }); },
});
