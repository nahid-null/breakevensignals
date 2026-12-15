// Plan-44 — RESEARCH ONLY. Saves a finished backtest (signals, daily sessions, skipped setups, report) to the Market Profile page.
import type { Session, Sig, Skip } from "./engine";
const OUT = process.env["PLAN44_OUT"] ?? "/tmp/plan44/out", APP = (process.env["PLAN44_APP_URL"] ?? process.env["ENGINE_APP_URL"] ?? "").replace(/\/$/, ""), SECRET = process.env["ENGINE_SHARED_SECRET"] ?? "";
async function post(action: string, data: unknown) {
  const r = await fetch(`${APP}/api/public/mp-signals`, { method: "POST", headers: { authorization: `Bearer ${SECRET}`, "content-type": "application/json" }, body: JSON.stringify({ action, study: summary.study ?? "plan-44", data }), signal: AbortSignal.timeout(30_000) });
  if (!r.ok) throw new Error(`save ${action} failed: HTTP ${r.status} ${(await r.text()).slice(0, 300)}`);
}
const signals = (await Bun.file(`${OUT}/signals.json`).json()) as Sig[], skips = (await Bun.file(`${OUT}/skips.json`).json()) as Skip[], sessions = (await Bun.file(`${OUT}/sessions.json`).json()) as Session[], summary = await Bun.file(`${OUT}/summary.json`).json();
const rows = signals.map((s) => ({ id: s.id, symbol: s.sym, direction: s.dir, generated_at: s.t, weekly_regime: s.weekly, daily_bias: s.bias, vpoc_direction: s.vpocDir, levels: s.levels, setup: s.setup, entry: s.entry, stop: s.stop, target: s.target, target_basis: s.targetBasis, explanation: s.why, status: s.status,
  fill_price: s.fill ?? null, filled_at: s.filledAt ?? null, exit_at: s.exitT ?? null, exit_price: s.exitPrice ?? null, exit_reason: s.exitReason ?? null, gross_r: s.grossR ?? null, net_r: s.netR ?? null, net_pct: s.netPct ?? null, cost_r: s.costR ?? null }));
for (let i = 0; i < rows.length; i += 100) await post("signals", rows.slice(i, i + 100));
const days = sessions.map((s) => ({ symbol: s.sym, day: new Date(s.day).toISOString().slice(0, 10), weekly_regime: s.weekly, daily_bias: s.bias, vpoc_direction: s.vpocDir, regime: s.regime, direction: s.direction, reason: s.reason, levels: s.levels, signals: s.signals, skips: s.skips, breakouts_inside_value: s.breakoutsInsideValue }));
for (let i = 0; i < days.length; i += 150) await post("sessions", days.slice(i, i + 150));
const sk = skips.map((k) => ({ symbol: k.sym, at: k.t, direction: k.dir, reason: k.reason, detail: k.detail.slice(0, 600) }));
for (let i = 0; i < sk.length; i += 300) await post("skips", sk.slice(i, i + 300));
await post("run", summary);
console.log("saved", rows.length, "signals,", days.length, "sessions,", sk.length, "skipped setups, run", summary.id);
