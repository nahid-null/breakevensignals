// Plan-32: pure port of the owner's "Sniper RR Strategy (TP + SL%)" (research/plan-32/sniper_strategy.pine) with its
// default inputs, on a 5-minute chart. No I/O. The live bot and the offline backtest share this one calculation.
//
// Signal:  ta.crossover / ta.crossunder of request.security("720", close) against request.security("720", open).
// LIVE:    what the strategy computes as each realtime 5m bar closes: the 12h open of the bar's bucket against the
//          12h close so far, which is that 5m bar's own close. This never changes after the bar closes.
// HISTORY: what TradingView shows on reloaded history with lookahead ON: every 5m bar sees its 12h bucket's FINAL
//          close (future data). Offline comparison only; it can never be traded live.
// Entry = signal bar close. Stop = entry -/+ 10%. Target = entry +/- 3 x (ATR(14) x 1.5). New signals are ignored while
// the strategy's own trade on that coin is open (waitTrade), until its target or stop is hit.

export interface Bar5 { openTime: number; open: number; high: number; low: number; close: number; volume: number }
export type SniperMode = "LIVE" | "HISTORY";
export interface SniperSignal { id: string; symbol: string; side: "LONG" | "SHORT"; barOpen: number; confirmedAt: number; entry: number; stop: number; target: number }
export interface SniperTrade { signal: SniperSignal; result: "TAKE PROFIT" | "STOP LOSS" | "OPEN"; exitAt: number | null; exitPrice: number | null }

export const SNIPER = { chartMs: 300_000, signalTfMs: 720 * 60_000, rr: 3, slPct: 10, atrLen: 14, atrMult: 1.5 } as const;

/** Intrabar order of TradingView's broker emulator: high first when the high is nearer the open, otherwise low first. */
export function intrabarPath(b: Pick<Bar5, "open" | "high" | "low">): [number, number, number] {
  return Math.abs(b.high - b.open) < Math.abs(b.open - b.low) ? [b.open, b.high, b.low] : [b.open, b.low, b.high];
}

/** First touch of a stop or limit inside one bar. A gap through a level fills at the open. */
export function exitInBar(side: "LONG" | "SHORT", b: Bar5, stop: number, target: number): { result: "TAKE PROFIT" | "STOP LOSS"; price: number } | null {
  const path = intrabarPath(b);
  for (let p = 0; p < path.length; p++) {
    const v = path[p]!;
    const hitStop = side === "LONG" ? v <= stop : v >= stop, hitTarget = side === "LONG" ? v >= target : v <= target;
    if (hitStop || hitTarget) return { result: hitStop ? "STOP LOSS" : "TAKE PROFIT", price: p === 0 ? v : hitStop ? stop : target };
  }
  return null;
}

/** Bars must be CLOSED, contiguous 5m candles, oldest first. Returns every strategy trade (signal + outcome so far). */
export function runSniper(symbol: string, bars: Bar5[], mode: SniperMode = "LIVE"): SniperTrade[] {
  const { chartMs, signalTfMs, rr, slPct, atrLen, atrMult } = SNIPER;
  for (let i = 1; i < bars.length; i++) if (bars[i]!.openTime - bars[i - 1]!.openTime !== chartMs) throw new Error(`${symbol}: 5m bar gap at ${new Date(bars[i]!.openTime).toISOString()}`);
  // 12h buckets are UTC-aligned (00:00 / 12:00). A bucket whose first 5m bar is not in the data has no known open.
  const open12 = new Map<number, number>(), close12 = new Map<number, number>();
  for (const b of bars) {
    const k = Math.floor(b.openTime / signalTfMs);
    if (!open12.has(k) && b.openTime % signalTfMs === 0) open12.set(k, b.open);
    close12.set(k, b.close);
  }
  const ch = (i: number): [number, number] | null => {
    const b = bars[i]!, k = Math.floor(b.openTime / signalTfMs), o = open12.get(k);
    if (o === undefined) return null;
    return [o, mode === "LIVE" ? b.close : close12.get(k)!];
  };
  const trades: SniperTrade[] = [];
  let atr = NaN, trSum = 0;
  let pos: { i: number; trade: SniperTrade } | null = null;
  for (let i = 0; i < bars.length; i++) {
    const b = bars[i]!, prev = bars[i - 1];
    const tr = prev ? Math.max(b.high - b.low, Math.abs(b.high - prev.close), Math.abs(b.low - prev.close)) : b.high - b.low;
    if (i < atrLen) { trSum += tr; if (i === atrLen - 1) atr = trSum / atrLen; } else atr = (atr * (atrLen - 1) + tr) / atrLen;
    // Exits fill intrabar on bars after the entry bar.
    if (pos && i > pos.i) {
      const s = pos.trade.signal, hit = exitInBar(s.side, b, s.stop, s.target);
      if (hit) { pos.trade.result = hit.result; pos.trade.exitPrice = hit.price; pos.trade.exitAt = b.openTime + chartMs; pos = null; }
    }
    if (i === 0 || !Number.isFinite(atr)) continue;
    const now = ch(i), before = ch(i - 1);
    if (!now || !before) continue;
    const buy = now[1] > now[0] && before[1] <= before[0], sell = now[1] < now[0] && before[1] >= before[0];
    if (!(buy || sell) || pos) continue;
    const side = buy ? "LONG" : "SHORT", entry = b.close, d = atr * atrMult;
    const stop = buy ? entry * (1 - slPct / 100) : entry * (1 + slPct / 100);
    // TP from the ATR risk distance (default mode); the script falls back to the same ATR distance when needed.
    const target = buy ? entry + rr * d : entry - rr * d;
    const trade: SniperTrade = { signal: { id: `S5-${symbol}-${b.openTime}-${side}`, symbol, side, barOpen: b.openTime, confirmedAt: b.openTime + chartMs, entry, stop, target },
      result: "OPEN", exitAt: null, exitPrice: null };
    trades.push(trade); pos = { i, trade };
  }
  return trades;
}
