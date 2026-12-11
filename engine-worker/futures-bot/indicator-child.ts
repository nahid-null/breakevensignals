// Plan-31: runs the hash-locked indicator for ONE coin in a short-lived process, then exits.
// The full 10,000-bar run needs ~400 MB while it works; a separate process gives all of it back
// when it exits, so the always-on worker no longer grows until the host kills it.
// Input (stdin): {"symbol","tick","bars":[[openTime,open,high,low,close,volume],...]}
// Output (stdout): {"ok":true,"signals":[...]} or {"ok":false,"error":"..."}
import { runLatestIndicator, type Bar15 } from "./latest-indicator";

try {
  const input = JSON.parse(await Bun.stdin.text()) as { symbol: string; tick: number; bars: number[][] };
  const bars: Bar15[] = input.bars.map((b) => ({ openTime: b[0] ?? NaN, open: b[1] ?? NaN, high: b[2] ?? NaN, low: b[3] ?? NaN, close: b[4] ?? NaN, volume: b[5] ?? NaN }));
  const signals = await runLatestIndicator(input.symbol, input.tick, bars);
  process.stdout.write(JSON.stringify({ ok: true, signals }));
  process.exit(0);
} catch (error) {
  process.stdout.write(JSON.stringify({ ok: false, error: (error instanceof Error ? error.message : String(error)).slice(0, 400) }));
  process.exit(0);
}
