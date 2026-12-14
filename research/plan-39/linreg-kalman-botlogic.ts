// Plan-39 offline port of "LinReg Candles + Kalman Buy (Entry=Signal Close, SL=2nd Candle Wick, RR 1:3)"
// (research/plan-39/linreg_kalman_buy_botlogic.pine, SHA-256 d9298d82…) with its DEFAULT inputs. The LinReg / Kalman series are the
// unchanged Plan-36 port. Differences from Plan-36, exactly as in the Pine source:
//   candle 1 (setup) = Kalman flip up + LinReg candle touches the white signal line + no Kalman sell in the last 5 candles;
//   candle 2 (the next candle) prints the signal at its close: Entry = candle 1 LinReg close, SL = candle 2 LinReg low,
//   TP = Entry + 3 × (Entry − SL); skipped unless Entry > SL and candle 2's LinReg high is still below TP.
// One indicator trade at a time, SL checked before TP on a shared candle, exits only from the candle after the signal.
// Research only — never imported by the live bot.
import { series, LK, type Bar, type LkTrade } from "../plan-36/linreg-kalman";

export interface BlTrade extends LkTrade { setupAt: number } // setupAt = candle 1 open time
export function runBotLogic(symbol: string, bars: Bar[]): BlTrade[] {
  const s = series(bars); const trades: BlTrade[] = []; let open: BlTrade | null = null; let lastDn = -1; let setupPrev = false;
  for (let i = 0; i < bars.length; i++) {
    if (s.flipDn[i]) lastDn = i;
    const cH = s.lrHigh[i]!, cL = s.lrLow[i]!, sig = s.lrSignal[i]!;
    if (open && i > open.signalBar) {
      if (cL <= open.stop) { open.result = "SL"; open.exitPrice = open.stop; }
      else if (cH >= open.target) { open.result = "TP"; open.exitPrice = open.target; }
      if (open.result !== "OPEN") { open.exitBar = i; open.exitAt = bars[i]!.openTime + LK.barMs; open.movePct = (open.exitPrice! - open.entry) / open.entry * 100; open = null; }
    }
    const touch = !Number.isNaN(sig) && cL <= sig && cH >= sig;
    const sellRecent = LK.sellLookback > 0 && lastDn >= 0 && i - lastDn <= LK.sellLookback;
    const setup = s.flipUp[i]! && touch && !sellRecent;
    const entry = i > 0 ? s.lrClose[i - 1]! : NaN, stop = cL, target = entry + LK.rr * (entry - stop);
    const base = setupPrev && !Number.isNaN(entry) && entry > stop && cH < target;
    if (base && !open) {
      open = { symbol, signalBar: i, signalAt: bars[i]!.openTime + LK.barMs, setupAt: bars[i - 1]!.openTime, entry, stop, target, exitBar: null, exitAt: null, result: "OPEN", exitPrice: null, movePct: null };
      trades.push(open);
    }
    setupPrev = setup;
  }
  return trades;
}
