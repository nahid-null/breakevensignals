import { createFileRoute, redirect } from "@tanstack/react-router";

// Plan-17: the owner removed the index page; the Futures Bot is the only screen for trading. Old links land there.
export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "NAHID Signal Terminal — Sniper Futures Bot" },
    { name: "description", content: "Personal Binance Futures terminal: Sniper Hold Until Next Signal on spot 5m for BCH, NEAR and LINK, one slot each." },
    { property: "og:title", content: "NAHID Signal Terminal — Sniper Futures Bot" },
    { property: "og:description", content: "Spot 5-minute Sniper signals held until the next signal, with Binance Futures execution." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  beforeLoad: () => { throw redirect({ to: "/bot", statusCode: 301 }); },
});
