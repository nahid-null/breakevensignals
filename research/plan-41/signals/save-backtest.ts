// Plan-42 — RESEARCH ONLY. Saves the June backtest signals to the AI Signal Lab (source = BACKTEST, kept apart from live signals).
import type { Sig } from "./engine";
const APP = (process.env["PLAN42_APP_URL"] ?? process.env["ENGINE_APP_URL"] ?? "").replace(/\/$/, ""), SECRET = process.env["ENGINE_SHARED_SECRET"] ?? "";
const { signals } = (await Bun.file(`${process.env["PLAN42_OUT"] ?? "/tmp/plan42/backtest"}/signals.json`).json()) as { signals: Sig[] };
const row = (s: Sig) => ({ id: s.id, source: s.source, symbol: s.sym, direction: s.dir, generated_at: s.t, market_price: s.marketPrice, entry: s.entry, stop: s.stop, target: s.target, quality: s.quality, score: s.score, score_needed: s.need,
  setup: s.setup, level: s.level, htf_context: s.regime, evidence: s.evidence, status: s.status, exit_at: s.exitT ? Math.round(s.exitT) : null, exit_price: s.exitPrice ?? null, exit_reason: s.exitReason ?? null, result_r: s.resultR ?? null, later_outcome: s.laterOutcome ?? null, latency: null });
let saved = 0;
for (let i = 0; i < signals.length; i += 25) {
  const r = await fetch(`${APP}/api/public/research-signals`, { method: "POST", headers: { authorization: `Bearer ${SECRET}`, "content-type": "application/json" }, body: JSON.stringify({ action: "signals", data: signals.slice(i, i + 25).map(row) }) });
  if (!r.ok) throw new Error(`save failed ${r.status} ${(await r.text()).slice(0, 300)}`);
  saved += ((await r.json()) as { saved: number }).saved;
}
console.log("saved", saved, "of", signals.length);
