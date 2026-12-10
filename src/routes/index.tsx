import { createFileRoute, redirect } from "@tanstack/react-router";

// Plan-17: the owner removed the index page; the Futures Bot is the only screen for trading. Old links land there.
export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Crypto Signal Terminal — Spot CRT Futures Bot" },
    { name: "description", content: "Personal Binance Futures terminal with spot CRT session-filter signals and ten trading slots." },
    { property: "og:title", content: "Crypto Signal Terminal — Spot CRT Futures Bot" },
    { property: "og:description", content: "Spot 15-minute CRT signals, original higher-timeframe zones and Binance Futures execution." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  beforeLoad: () => { throw redirect({ to: "/bot", statusCode: 301 }); },
});
