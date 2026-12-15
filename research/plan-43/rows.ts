// Plan-43 — RESEARCH ONLY. Shape of a signal / skipped setup as saved to the Fib Scalper page.
import type { Sig, Skip } from "./fib";
export const sigRow = (s: Sig) => ({ id: s.id, source: s.source, symbol: s.sym, direction: s.dir, generated_at: s.t, market_price: s.marketPrice, entry: s.entry, stop: s.stop, target: s.target, fib: s.fib, bos: s.bos, anchors: s.anchors,
  reasoning: s.reasoning, after_sl_flip: s.afterSlFlip, status: s.status, filled_at: s.filledAt ?? null, exit_at: s.exitT ?? null, exit_price: s.exitPrice ?? null, exit_reason: s.exitReason ?? null, gross_r: s.grossR ?? null, net_r: s.netR ?? null, latency: s.latency ?? null });
export const skipRow = (k: Skip) => ({ source: k.source, symbol: k.sym, at: k.t, direction: k.dir, reason: k.reason, detail: k.detail.slice(0, 600) });
export const APP = (process.env["PLAN43_APP_URL"] ?? process.env["ENGINE_APP_URL"] ?? "").replace(/\/$/, ""), SECRET = process.env["ENGINE_SHARED_SECRET"] ?? "";
export async function post(action: string, data: unknown): Promise<any> {
  const r = await fetch(`${APP}/api/public/fib-signals`, { method: "POST", headers: { authorization: `Bearer ${SECRET}`, "content-type": "application/json" }, body: JSON.stringify({ action, data }), signal: AbortSignal.timeout(30_000) });
  if (!r.ok) throw new Error(`save ${action} failed: HTTP ${r.status} ${(await r.text()).slice(0, 300)}`);
  return r.json();
}
