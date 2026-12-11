// Plan-31: one short-lived process per coin keeps the worker's memory flat (see indicator-child.ts).
// Same source, same bars, same inputs as an in-process run; only where it runs changes.
import { fileURLToPath } from "node:url";
import type { Bar15, LatestSignal } from "./latest-indicator";

const CHILD = fileURLToPath(new URL("./indicator-child.ts", import.meta.url));
/** A single coin takes ~6 s on a fast CPU; this only stops a stuck run, never a slow one. */
export const COIN_TIMEOUT_MS = 180_000;

export async function runIndicatorIsolated(symbol: string, tick: number, bars: Bar15[], timeoutMs = COIN_TIMEOUT_MS): Promise<LatestSignal[]> {
  const payload = JSON.stringify({ symbol, tick, bars: bars.map((b) => [b.openTime, b.open, b.high, b.low, b.close, b.volume]) });
  const child = Bun.spawn([process.execPath, CHILD], { stdin: new Blob([payload]), stdout: "pipe", stderr: "pipe", env: { ...process.env, ENGINE_SHARED_SECRET: "", BINANCE_API_KEY: "", BINANCE_API_SECRET: "" } });
  let timedOut = false;
  const timer = setTimeout(() => { timedOut = true; child.kill(); }, timeoutMs);
  try {
    const [out, err, code] = await Promise.all([new Response(child.stdout).text(), new Response(child.stderr).text(), child.exited]);
    if (timedOut) throw new Error(`indicator run took longer than ${Math.round(timeoutMs / 1000)} s`);
    let parsed: { ok: boolean; signals?: LatestSignal[]; error?: string };
    try { parsed = JSON.parse(out) as typeof parsed; }
    catch { throw new Error(`indicator process exited with code ${code}${err.trim() ? `: ${err.trim().slice(-300)}` : ""}`); }
    if (!parsed.ok || !Array.isArray(parsed.signals)) throw new Error(parsed.error ?? "indicator process returned no result");
    return parsed.signals;
  } finally { clearTimeout(timer); }
}
