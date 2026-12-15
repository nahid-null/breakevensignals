// Plan-43 — RESEARCH ONLY. Saves a finished backtest (signals, skipped setups, run summary) to the Fib Scalper page (source = BACKTEST).
import type { Sig, Skip } from "./fib";
import { post, sigRow, skipRow } from "./rows";
const OUT = process.env["PLAN43_OUT"] ?? "/tmp/plan43/out";
const signals = (await Bun.file(`${OUT}/signals.json`).json()) as Sig[], skips = (await Bun.file(`${OUT}/skips.json`).json()) as Skip[], summary = await Bun.file(`${OUT}/summary.json`).json();
for (let i = 0; i < signals.length; i += 100) await post("signals", signals.slice(i, i + 100).map(sigRow));
for (let i = 0; i < skips.length; i += 300) await post("skips", skips.slice(i, i + 300).map(skipRow));
await post("run", summary);
console.log("saved", signals.length, "signals,", skips.length, "skipped setups, run", summary.id);
