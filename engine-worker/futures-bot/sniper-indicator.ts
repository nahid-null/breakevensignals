// Plan-32: the live bot's ONLY signal source is the owner's Sniper RR Strategy on Binance SPOT 5m candles.
// The uploaded source is hash-locked; the calculation is the pure port in src/lib/engine/sniper.ts.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const SNIPER_SOURCE_PATH = fileURLToPath(new URL("../../research/plan-32/sniper_strategy.pine", import.meta.url));
export const SNIPER_SOURCE_SHA256 = "db8da63c2ca5317ea0a5f6f57238d1a06340159b0ea53f3765b3d16e30751f13";

/** The port implements these exact defaults; any other source or default refuses to start (no fallback). */
const REQUIRED_DEFAULTS = [
  'tfSig   = input.timeframe("720"', 'matchOriginal = input.bool(true', 'waitTrade = input.bool(true', 'rr      = input.float(3.0',
  'useSL   = input.bool(true', 'slPct   = input.float(10.0', 'tpFromSL = input.bool(false', 'slMode  = input.string("ATR"',
  'atrLen  = input.int(14', 'atrMult = input.float(1.5', "buySig  = ta.crossover(ch2, ch1)", "sellSig = ta.crossunder(ch2, ch1)",
];

export function loadSniperSource(): string {
  const src = readFileSync(SNIPER_SOURCE_PATH, "utf8");
  if (createHash("sha256").update(src).digest("hex") !== SNIPER_SOURCE_SHA256) throw new Error("Sniper indicator source changed or missing — refusing to trade (no fallback)");
  for (const d of REQUIRED_DEFAULTS) if (!src.includes(d)) throw new Error(`Sniper indicator default missing: ${d}`);
  return src;
}
