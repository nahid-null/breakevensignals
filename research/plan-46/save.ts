// Plan-46 — RESEARCH ONLY. Saves a finished backtest (signals, skipped setups, report) to the SMC + Volume page.
import type { Sig, Skip } from "./engine";
const STUDY = process.env["PLAN46_STUDY"] === "plan-46" ? "plan-46" : "plan-47", OUT = process.env["PLAN46_OUT"] ?? `/tmp/${STUDY.replace("-", "")}/out`, APP = (process.env["PLAN46_APP_URL"] ?? process.env["ENGINE_APP_URL"] ?? "").replace(/\/$/, ""), SECRET = process.env["ENGINE_SHARED_SECRET"] ?? "";
const signals = (await Bun.file(`${OUT}/signals.json`).json()) as Sig[], skips = (await Bun.file(`${OUT}/skips.json`).json()) as Skip[], summary = await Bun.file(`${OUT}/summary.json`).json();
async function post(action: string, data: unknown) {
  const r = await fetch(`${APP}/api/public/smc-signals`, { method: "POST", headers: { authorization: `Bearer ${SECRET}`, "content-type": "application/json" }, body: JSON.stringify({ action, run: summary.id, data }), signal: AbortSignal.timeout(30_000) });
  if (!r.ok) throw new Error(`save ${action} failed: HTTP ${r.status} ${(await r.text()).slice(0, 300)}`);
}
if (summary.study !== STUDY) throw new Error(`report holds ${summary.study}, expected ${STUDY}`);
const rows = signals.map((s) => ({ study: STUDY, id: s.id, symbol: s.sym, direction: s.dir, generated_at: s.t, htf_trend: s.htf, confirmation: s.confirm, poi: s.poi, liquidity: s.liquidity, divergence: s.divergence, spike_ratio: s.spike, details: s.details, entry: s.entry, stop: s.stop, target: s.target, target_basis: s.targetBasis, explanation: s.why, status: s.status, reached: s.reached,
  fill_price: s.fill ?? null, filled_at: s.filledAt ?? null, exit_at: s.exitT ?? null, exit_price: s.exitPrice ?? null, exit_reason: s.exitReason ?? null, gross_r: s.grossR ?? null, net_r: s.netR ?? null, net_pct: s.netPct ?? null, cost_r: s.costR ?? null }));
for (let i = 0; i < rows.length; i += 60) await post("signals", rows.slice(i, i + 60));
const sk = skips.map((k, i) => ({ id: `${summary.id}-${i + 1}`, symbol: k.sym, at: k.t, direction: k.dir, reason: k.reason, detail: k.detail.slice(0, 700) }));
for (let i = 0; i < sk.length; i += 250) await post("skips", sk.slice(i, i + 250));
await post("run", summary);
console.log("saved", rows.length, "signals,", sk.length, "skipped setups, run", summary.id);
