import { createFileRoute } from "@tanstack/react-router";

/**
 * Plan-43 Fibonacci scalping signal tracker: the separate research runner saves signals, skipped setups, backtest runs and live-feed status here.
 * Same shared-secret check as the engine API; it can only write the four fib_* tables and never touches the bot or Telegram.
 */
export const Route = createFileRoute("/api/public/fib-signals")({
  server: { handlers: { POST: async ({ request }) => {
    const { authenticateEngine } = await import("@/lib/engine/auth.server");
    const denied = await authenticateEngine(request);
    if (denied) return denied;
    let input: unknown;
    try { const text = await request.text(); if (text.length > 400_000) return new Response("Too large", { status: 413 }); input = JSON.parse(text); }
    catch { return Response.json({ error: "Invalid JSON" }, { status: 400 }); }
    const { fibRequest, handleFib } = await import("@/lib/fib-signals.server");
    const parsed = fibRequest.safeParse(input);
    if (!parsed.success) return Response.json({ error: "Invalid request", issues: parsed.error.issues.slice(0, 5).map((i) => `${i.path.join(".")}: ${i.message}`) }, { status: 422 });
    try { return Response.json(await handleFib(parsed.data), { headers: { "cache-control": "no-store" } }); }
    catch (error) { console.error("fib-signals", error instanceof Error ? error.message : error); return Response.json({ error: "Could not save" }, { status: 500 });}
  } } },
});
