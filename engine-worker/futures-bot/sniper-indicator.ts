// Plan-34: the live bot's ONLY signal source is the owner's "Sniper Signal (Hold Until Next Signal)" on Binance SPOT 5m candles.
// The uploaded source is hash-locked; the calculation is the pure port in src/lib/engine/sniper-hold.ts.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const SNIPER_SOURCE_PATH = fileURLToPath(new URL("../../research/plan-34/sniper_hold_until_next_signal.pine", import.meta.url));
export const SNIPER_SOURCE_SHA256 = "7aaf81e28ee4793f2efb0513b9d221a2d066603322e941aed1a9bfe6924d98fe";

/** The port implements these exact defaults; any other source or default refuses to start (no fallback). */
const REQUIRED_DEFAULTS = [
  'indicator("Sniper Signal (Hold Until Next Signal)"', 'tfSig   = input.timeframe("720"', 'matchOriginal = input.bool(true',
  "buySig  = ta.crossover(ch2, ch1)", "sellSig = ta.crossunder(ch2, ch1)", "if (buySig or sellSig) and barstate.isconfirmed",
  "// close the previous trade at this candle's close", "entry := close",
];

export function loadSniperSource(): string {
  const src = readFileSync(SNIPER_SOURCE_PATH, "utf8");
  if (createHash("sha256").update(src).digest("hex") !== SNIPER_SOURCE_SHA256) throw new Error("Sniper indicator source changed or missing — refusing to trade (no fallback)");
  for (const d of REQUIRED_DEFAULTS) if (!src.includes(d)) throw new Error(`Sniper indicator default missing: ${d}`);
  return src;
}
