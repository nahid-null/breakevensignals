// Pure historical account replay. This is not a live order adapter.
import { DEFAULT_SETTINGS, applyClose, sizeTrade, type AccountState, type Bracket, type SymbolFilters } from "../../src/lib/futures-bot/risk";
import type { Bar15, LatestSignal } from "../../engine-worker/futures-bot/latest-indicator";
import type { Funding } from "./market-data";

export interface Paths { minutes: Bar15[]; marks: Bar15[]; funding: Funding[] }
export interface TradeRecord {
  signalId: string; symbol: string; side: string; slot: number; openedAt: number; signalPrice: number; entry: number; stop: number; target: number;
  quantity: number; notional: number; margin: number; leverage: number; risk: number; liquidation: number; result: string;
  closedAt: number | null; exit: number | null; gross: number; fees: number; funding: number; net: number; balanceAfter: number | null; notes: string;
}
export function replayAccount(signals: LatestSignal[], paths: ReadonlyMap<string, Paths>, filters: ReadonlyMap<string, SymbolFilters>, brackets: ReadonlyMap<string, Bracket[]>, end: number, startBalance = 100) {
  let account: AccountState = { realizedBalance: startBalance, peakBalance: startBalance, dayStartBalance: startBalance, consecutiveLosses: 0, pausedUntil: null, open: [] };
  const records: TradeRecord[] = [];
  const decisions: { signalId: string; outcome: string; reason: string }[] = [];
  const live: { record: TradeRecord; at: number; cash: number; kind: "CLOSE" | "FUNDING" }[] = [];
  const settle = (until: number) => {
    live.sort((a, b) => a.at - b.at || (a.kind === b.kind ? a.record.slot - b.record.slot : a.kind === "FUNDING" ? -1 : 1));
    while (live[0] && live[0].at <= until) {
      const closed = live.shift(); if (!closed) break;
      if (closed.kind === "FUNDING") account = { ...account, realizedBalance: account.realizedBalance + closed.cash };
      else {
        account = applyClose(account, closed.record.signalId, closed.cash, closed.at, DEFAULT_SETTINGS);
        closed.record.balanceAfter = account.realizedBalance;
      }
    }
  };
  for (const signal of signals) {
    settle(signal.confirmedAt);
    const path = paths.get(signal.symbol), filter = filters.get(signal.symbol);
    if (!path || !filter) throw new Error(`Missing replay inputs for ${signal.symbol}`);
    const firstIndex = (signal.confirmedAt - (path.minutes[0]?.openTime ?? end)) / 60_000;
    const first = path.minutes[firstIndex];
    if (!first || first.openTime !== signal.confirmedAt) throw new Error("Missing execution minute");
    const entry = first.open;
    const skip = (reason: string) => decisions.push({ signalId: signal.id, outcome: "SKIPPED", reason });
    if (account.open.some((trade) => trade.symbol === signal.symbol)) { skip("Position already open on symbol"); continue; }
    if (signal.side === "LONG" ? entry <= signal.stop || entry >= signal.target : entry >= signal.stop || entry <= signal.target) { skip("Futures price already beyond spot stop or target"); continue; }
    const size = sizeTrade(account, DEFAULT_SETTINGS, { symbol: signal.symbol, side: signal.side, entry, stop: signal.stop, filters: filter, brackets: brackets.get(signal.symbol) }, signal.confirmedAt);
    if (!size.ok) { skip(size.reason); continue; }
    let result = "OPEN", closedAt: number | null = null, exit: number | null = null;
    for (let index = firstIndex; index < path.minutes.length; index++) {
      const minute = path.minutes[index], mark = path.marks[index];
      if (!minute || !mark || minute.openTime !== mark.openTime) throw new Error("Unaligned execution and mark minutes");
      const liquidated = signal.side === "LONG" ? mark.low <= size.liquidation : mark.high >= size.liquidation;
      const stopped = signal.side === "LONG" ? mark.low <= signal.stop : mark.high >= signal.stop;
      const targeted = signal.side === "LONG" ? mark.high >= signal.target : mark.low <= signal.target;
      // Unknown intraminute ordering: adverse outcome first. Stop gaps fill at worse open.
      if (liquidated || stopped || targeted) {
        result = liquidated ? "LIQUIDATION" : stopped ? "STOP" : "TARGET";
        exit = liquidated ? size.liquidation : stopped ? (signal.side === "LONG" ? Math.min(signal.stop, minute.open) : Math.max(signal.stop, minute.open)) : signal.target;
        closedAt = minute.openTime + 60_000;
        break;
      }
    }
    const sign = signal.side === "LONG" ? 1 : -1;
    const payments = path.funding.filter((payment) => payment.time > signal.confirmedAt && payment.time <= (closedAt ?? end));
    const funding = payments.reduce((total, payment) => total - sign * size.qty * payment.mark * payment.rate, 0);
    const entryFee = size.qty * entry * 0.0005, exitFee = exit === null ? 0 : size.qty * exit * 0.0005;
    const fees = entryFee + exitFee;
    const gross = result === "LIQUIDATION" ? -size.margin : exit === null ? 0 : sign * (exit - entry) * size.qty;
    const net = gross - fees + funding;
    const record: TradeRecord = { signalId: signal.id, symbol: signal.symbol, side: signal.side, slot: size.slot, openedAt: signal.confirmedAt, signalPrice: signal.entry,
      entry, stop: signal.stop, target: signal.target, quantity: size.qty, notional: size.notional, margin: size.margin, leverage: size.leverage, risk: size.riskAmount,
      liquidation: size.liquidation, result, closedAt, exit, gross, fees, funding, net, balanceAfter: null, notes: size.notes.join("; ") };
    records.push(record); decisions.push({ signalId: signal.id, outcome: "EXECUTED", reason: "" });
    account = { ...account, realizedBalance: account.realizedBalance - entryFee, open: [...account.open, { id: signal.id, slot: size.slot, symbol: signal.symbol, side: signal.side, entry, stop: signal.stop, qty: size.qty, margin: size.margin, riskAmount: size.riskAmount }] };
    for (const payment of payments) live.push({ record, at: payment.time, cash: -sign * size.qty * payment.mark * payment.rate, kind: "FUNDING" });
    if (closedAt !== null) live.push({ record, at: closedAt, cash: gross - exitFee, kind: "CLOSE" });
  }
  settle(end);
  return { account, records, decisions };
}