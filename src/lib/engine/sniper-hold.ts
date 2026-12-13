// Plan-34: pure port of the owner's "Sniper Signal (Hold Until Next Signal)" (research/plan-34/sniper_hold_until_next_signal.pine)
// with its default inputs, on a 5-minute chart. No I/O. The live bot and the offline backtest share this one calculation.
//
// Signal:  ta.crossover / ta.crossunder of request.security("720", close) against request.security("720", open), confirmed bars only.
// LIVE:    what the script computes as each realtime 5m bar closes: the 12h open of the bar's bucket against the 12h close so far,
//          which is that 5m bar's own close. Never changes after the bar closes.
// HISTORY: what TradingView draws on reloaded history with lookahead ON: every 5m bar sees its 12h bucket's FINAL close (future
//          data). Offline comparison only; it can never be traded live.
// No stop-loss and no take-profit: every signal closes the previous trade at that candle's close and opens the new one there.

export interface Bar5 { openTime: number; open: number; high: number; low: number; close: number; volume: number }
export type HoldMode = "LIVE" | "HISTORY";
export interface HoldSignal { id: string; symbol: string; side: "LONG" | "SHORT"; barOpen: number; confirmedAt: number; entry: number }
export interface HoldTrade { signal: HoldSignal; exitAt: number | null; exitPrice: number | null; movePct: number | null; closedBy: string | null }

export const HOLD = { chartMs: 300_000, signalTfMs: 720 * 60_000 } as const;

/** Bars must be CLOSED, contiguous 5m candles, oldest first. Returns every signal the script labels. */
/** `signalTfMs` is the script's "Signal Timeframe" input (default 720 = 12h, which the live bot uses); offline studies may pass another value. */
export function runSniperHold(symbol: string, bars: Bar5[], mode: HoldMode = "LIVE", signalTfMs: number = HOLD.signalTfMs): HoldSignal[] {
  const { chartMs } = HOLD;
  if (signalTfMs < chartMs || signalTfMs % chartMs !== 0) throw new Error(`Signal timeframe must be a multiple of the 5m chart`);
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
  const out: HoldSignal[] = [];
  for (let i = 1; i < bars.length; i++) {
    const now = ch(i), before = ch(i - 1);
    if (!now || !before) continue;
    const buy = now[1] > now[0] && before[1] <= before[0], sell = now[1] < now[0] && before[1] >= before[0];
    if (!buy && !sell) continue;
    const b = bars[i]!, side = buy ? "LONG" : "SHORT";
    out.push({ id: `SH-${symbol}-${b.openTime}-${side}`, symbol, side, barOpen: b.openTime, confirmedAt: b.openTime + chartMs, entry: b.close });
  }
  return out;
}

/** The script's own trade list: each signal's trade closes at the next signal's close; the last one stays open (marked at `lastClose`). */
export function holdTrades(signals: HoldSignal[], lastClose?: number): HoldTrade[] {
  return signals.map((s, i) => {
    const next = signals[i + 1];
    if (!next) return { signal: s, exitAt: null, exitPrice: null, movePct: lastClose === undefined ? null : (s.side === "LONG" ? 1 : -1) * (lastClose - s.entry) / s.entry * 100, closedBy: null };
    return { signal: s, exitAt: next.confirmedAt, exitPrice: next.entry, movePct: (s.side === "LONG" ? 1 : -1) * (next.entry - s.entry) / s.entry * 100, closedBy: next.id };
  });
}
