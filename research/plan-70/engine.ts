// Plan-70: the owner's changed PDF ("BOS_Retest_Strategy_2.pdf"): a signal counts ONLY when the 15M sweep candle trades inside or into a valid 4H order block.
// Everything else (sweep, delivery leg, origin zone, CISD candle, order, exits, costs) is the unchanged Plan-69 code, so both versions run on one detection. Offline research only.
import { flip, H4, type C, type Side, type Sig } from "../plan-69/engine";
export * from "../plan-69/engine";

export type Block = { side: Side; lo: number; hi: number; candleT: number; knownAt: number; brokenAt: number };
const swingLow = (h: C[], i: number) => {
  for (let d = 1; d <= 2; d++) for (const j of [i - d, i + d]) if (j < 0 || j >= h.length || h[j].l <= h[i].l) return false;
  return true;
};
/** Bearish 4H order blocks: the last bullish candle before a down move that CLOSES below a confirmed 4H swing low. Zone = high to low of that candle.
 *  Known only when the structure-breaking candle has closed; invalid once a 4H candle closes above its high (the far side). */
function bearish(h: C[]): Omit<Block, "side">[] {
  const z: Omit<Block, "side">[] = [], lows: number[] = [], seen = new Set<number>();
  for (let i = 0; i < h.length; i++) {
    if (i >= 4 && swingLow(h, i - 2)) lows.push(h[i - 2].l); // confirmed by the close of candle i
    let broke = false;
    for (let q = lows.length - 1; q >= 0; q--) if (h[i].c < lows[q]) { lows.splice(q, 1); broke = true; }
    if (!broke) continue;
    for (let k = i - 1; k >= 0; k--) if (h[k].c > h[k].o) {
      if (!seen.has(k)) { seen.add(k); z.push({ lo: h[k].l, hi: h[k].h, candleT: h[k].t, knownAt: h[i].t + H4, brokenAt: Infinity }); }
      break;
    }
  }
  for (const q of z) for (const x of h) if (x.t + H4 > q.knownAt && x.c > q.hi) { q.brokenAt = x.t + H4; break; }
  return z;
}
/** Bearish blocks (for SELL) and bullish blocks (for BUY, the exact mirror), in real prices. */
export function orderBlocks(h4: C[]): Block[] {
  return [...bearish(h4).map((b) => ({ ...b, side: "SELL" as Side })), ...bearish(flip(h4)).map((b) => ({ ...b, side: "BUY" as Side, lo: -b.hi, hi: -b.lo }))];
}
/** Rule 1: the 15M sweep candle trades inside or into (touching counts) a block of the signal's side that was already known when that candle opened
 *  and is still valid when the signal is given. */
export function blockFor(s: Sig, sweep: C | undefined, blocks: Block[]): Block | null {
  if (!s.sweep || !sweep) return null;
  for (const b of blocks) if (b.side === s.side && b.knownAt <= sweep.t && b.brokenAt > s.sigT && sweep.h >= b.lo && sweep.l <= b.hi) return b;
  return null;
}
