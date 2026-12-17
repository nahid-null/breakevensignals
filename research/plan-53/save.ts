// Plan-53 / Plan-54 — RESEARCH ONLY. Saves a finished backtest (ETM_STUDY=plan-54 by default) (signals, rejected setups, report) to the ETM FX page.
import type { Sig, Skip } from "./engine";
const OUT = process.env["PLAN53_OUT"] ?? (process.env["ETM_STUDY"] === "plan-53" ? "/tmp/plan53/out" : "/tmp/plan54/out"), APP = (process.env["PLAN53_APP_URL"] ?? process.env["ENGINE_APP_URL"] ?? "").replace(/\/$/, ""), SECRET = process.env["ENGINE_SHARED_SECRET"] ?? "";
const signals = (await Bun.file(`${OUT}/signals.json`).json()) as Sig[], skips = (await Bun.file(`${OUT}/skips.json`).json()) as Skip[], summary = await Bun.file(`${OUT}/summary.json`).json();
async function post(action: string, data: unknown) {
  const r = await fetch(`${APP}/api/public/etm-signals`, { method: "POST", headers: { authorization: `Bearer ${SECRET}`, "content-type": "application/json" }, body: JSON.stringify({ action, run: summary.id, data }), signal: AbortSignal.timeout(30_000) });
  if (!r.ok) throw new Error(`save ${action} failed: HTTP ${r.status} ${(await r.text()).slice(0, 300)}`);
}
const rows = signals.map((s) => ({ id: s.id, symbol: s.sym, direction: s.dir, generated_at: s.t, daily_open: s.dailyOpen, day_high: s.dayHigh, day_low: s.dayLow, prev_high: s.prevHigh, prev_low: s.prevLow, bias: s.bias, thesis: s.thesis, acc_low: s.accLow, acc_high: s.accHigh, acc_from: s.accFrom, acc_to: s.accTo, manipulation: s.manipulation,
  sweep_price: s.sweepPrice, sweep_at: s.sweepT, structure_level: s.bosLevel, ind_low: s.indLow, ind_high: s.indHigh, inducement: s.inducement, ob_low: s.obLow, ob_high: s.obHigh, ob_at: s.obT, ob_validation: s.obValidation, target_basis: s.targetBasis,
  details: s.details, entry: s.entry, stop: s.stop, target: s.target, rr: s.rr, explanation: s.why, status: s.status, reached: s.reached, after_signal: s.ftb ?? null,
  fill_price: s.fill ?? null, filled_at: s.filledAt ?? null, exit_at: s.exitT ?? null, exit_price: s.exitPrice ?? null, exit_reason: s.exitReason ?? null, gross_r: s.grossR ?? null, net_r: s.netR ?? null, net_pct: s.netPct ?? null, cost_r: s.costR ?? null, peak_r: s.peakR ?? null }));
for (let i = 0; i < rows.length; i += 40) await post("signals", rows.slice(i, i + 40));
const sk = skips.map((k, i) => ({ id: `${summary.id}-${i + 1}`, symbol: k.sym, at: k.t, direction: k.dir, reason: k.reason, detail: k.detail.slice(0, 700), ...(summary.study === "plan-54" && k.day !== undefined ? { day: k.day } : {}) }));
for (let i = 0; i < sk.length; i += 250) await post("skips", sk.slice(i, i + 250));
await post("run", summary);
console.log("saved", rows.length, "signals,", sk.length, "rejected setups, run", summary.id);
