// @vitest-environment node
// Plan-31: the live bot runs each coin's indicator in its own short-lived process to keep memory flat.
// That move must never change a signal: same UNI 4.404 SHORT, same zone stop and 1:2 target.
import { execFile } from "node:child_process";
import { resolve } from "node:path";
import { promisify } from "node:util";
import { expect, it } from "vitest";

const run = promisify(execFile);

it("finds the same UNI 4.404 SHORT in a separate process as in-process", async () => {
  const root = resolve(import.meta.dirname, "../..");
  const { stdout } = await run("bun", ["-e", `
    import { readFileSync } from "node:fs";
    import { runIndicatorIsolated } from "./engine-worker/futures-bot/isolated-indicator.ts";
    import { runLatestIndicator } from "./engine-worker/futures-bot/latest-indicator.ts";
    const bars = JSON.parse(readFileSync("./src/test/fixtures/plan22-uni-spot-15m.json", "utf8"));
    const isolated = await runIndicatorIsolated("UNIUSDT", 0.001, bars);
    const direct = await runLatestIndicator("UNIUSDT", 0.001, bars);
    console.log(JSON.stringify({ same: JSON.stringify(isolated) === JSON.stringify(direct), signal: isolated.find((s) => s.barOpen === Date.UTC(2026, 11, 3, 18, 15)) ?? null }));
  `], { cwd: root, maxBuffer: 10_000_000 });
  const result = JSON.parse(stdout.trim().split("\n").at(-1) ?? "{}") as { same: boolean; signal: { side: string; entry: number; stop: number; target: number } | null };
  expect(result.same).toBe(true);
  expect(result.signal?.side).toBe("SHORT");
  expect(result.signal?.entry).toBe(4.404);
  expect(result.signal?.stop).toBeCloseTo(5.075, 10);
  expect(result.signal?.target).toBeCloseTo(3.062, 10);
}, 90_000);

it("reports a broken indicator run as a coin failure instead of crashing the worker", async () => {
  const root = resolve(import.meta.dirname, "../..");
  const { stdout } = await run("bun", ["-e", `
    import { runIndicatorIsolated } from "./engine-worker/futures-bot/isolated-indicator.ts";
    try { await runIndicatorIsolated("UNIUSDT", 0.001, []); console.log("no error"); }
    catch (error) { console.log("failed: " + (error instanceof Error ? error.message : String(error))); }
  `], { cwd: root });
  expect(stdout.trim()).toBe("failed: UNIUSDT: no closed spot candles");
}, 30_000);
