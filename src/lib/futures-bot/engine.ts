// Execution engine: serializes signals, enforces idempotency, protects every fill with a stop.
import { applyClose, sizeTrade, type AccountState, type Bracket, type BotSettings, type OpenTrade, type SymbolFilters } from "./risk";

export interface Signal { id: string; symbol: string; side: "LONG" | "SHORT"; entry: number; stop: number; time: number }

export interface Fill { orderId: string; status: "FILLED" | "PARTIALLY_FILLED" | "REJECTED" | "CANCELED" | "EXPIRED"; executedQty: number; avgPrice: number }

/** Exchange adapter: implemented by PaperExchange and BinanceFuturesExchange. */
export interface Exchange {
  readonly mode: "PAPER" | "REAL";
  filters(symbol: string): Promise<SymbolFilters>;
  brackets?(symbol: string): Promise<Bracket[]>;
  /** Sets the exchange leverage before the entry; required for real orders. */
  setLeverage?(symbol: string, leverage: number): Promise<void>;
  marketOpen(symbol: string, side: "LONG" | "SHORT", qty: number, clientId: string): Promise<Fill>;
  placeStop(symbol: string, side: "LONG" | "SHORT", qty: number, stop: number, clientId: string): Promise<{ orderId: string } | null>;
  marketClose(symbol: string, side: "LONG" | "SHORT", qty: number, clientId: string): Promise<Fill>;
  positionQty(symbol: string, side: "LONG" | "SHORT"): Promise<number>;
}

export type BotEvent =
  | { type: "OPENED"; trade: OpenTrade; orderId: string; stopOrderId: string; notes: string[]; leverage: number }
  | { type: "SKIPPED"; signal: Signal; reason: string; slot: number | null }
  | { type: "FAILED"; signal: Signal; reason: string }
  | { type: "STOP_FAILED"; signal: Signal; closed: boolean; residualQty: number }
  | { type: "DUPLICATE"; signal: Signal };

export class BotEngine {
  private chain: Promise<unknown> = Promise.resolve();
  private seen = new Set<string>();
  constructor(public state: AccountState, private cfg: BotSettings, private ex: Exchange, private enabled: () => boolean, seenIds: string[] = []) {
    seenIds.forEach((i) => this.seen.add(i));
  }

  /** Signals are processed strictly one at a time so slots and free margin are never double-allocated. */
  submit(sig: Signal, now = Date.now()): Promise<BotEvent> {
    const run = this.chain.then(() => this.process(sig, now));
    this.chain = run.catch(() => undefined);
    return run;
  }

  private async process(sig: Signal, now: number): Promise<BotEvent> {
    if (this.seen.has(sig.id)) return { type: "DUPLICATE", signal: sig };
    this.seen.add(sig.id);
    if (!this.enabled()) return { type: "SKIPPED", signal: sig, reason: "Trading disabled (emergency stop)", slot: null };
    if (this.state.open.some((t) => t.symbol === sig.symbol)) return { type: "SKIPPED", signal: sig, reason: "Position already open on symbol", slot: null };
    const filters = await this.ex.filters(sig.symbol);
    const brackets = await this.ex.brackets?.(sig.symbol).catch(() => undefined);
    const sz = sizeTrade(this.state, this.cfg, { symbol: sig.symbol, side: sig.side, entry: sig.entry, stop: sig.stop, filters, brackets }, now);
    if (!sz.ok) return { type: "SKIPPED", signal: sig, reason: sz.reason, slot: sz.slot };

    try { await this.ex.setLeverage?.(sig.symbol, sz.leverage); }
    catch (e) { return { type: "FAILED", signal: sig, reason: `Leverage setup error: ${(e as Error).message}` }; }
    let fill: Fill;
    try { fill = await this.ex.marketOpen(sig.symbol, sig.side, sz.qty, `e-${sig.id}`.slice(0, 36)); }
    catch (e) { return { type: "FAILED", signal: sig, reason: `Entry error: ${(e as Error).message}` }; }
    if (fill.executedQty <= 0 || fill.status === "REJECTED") return { type: "FAILED", signal: sig, reason: `Entry ${fill.status}` };

    const qty = fill.executedQty; // protect what actually filled
    const stop = await this.ex.placeStop(sig.symbol, sig.side, qty, sig.stop, `s-${sig.id}`.slice(0, 36)).catch(() => null);
    if (!stop) {
      await this.ex.marketClose(sig.symbol, sig.side, qty, `x-${sig.id}`.slice(0, 36)).catch(() => null);
      const residual = await this.ex.positionQty(sig.symbol, sig.side).catch(() => qty);
      return { type: "STOP_FAILED", signal: sig, closed: residual <= 0, residualQty: residual };
    }
    const margin = (qty * fill.avgPrice) / sz.leverage;
    const trade: OpenTrade = { id: sig.id, slot: sz.slot, symbol: sig.symbol, side: sig.side, entry: fill.avgPrice, stop: sig.stop, qty, margin, riskAmount: qty * Math.abs(fill.avgPrice - sig.stop) };
    this.state = { ...this.state, open: [...this.state.open, trade] };
    const notes = [...sz.notes]; if (fill.status === "PARTIALLY_FILLED") notes.push("Partial fill");
    return { type: "OPENED", trade, orderId: fill.orderId, stopOrderId: stop.orderId, notes, leverage: sz.leverage };
  }

  close(tradeId: string, netPnl: number, now = Date.now()) {
    this.state = applyClose(this.state, tradeId, netPnl, now, this.cfg);
  }
}

/** Rebuild slots from exchange positions (exchange = source of truth). */
export function reconcile(db: OpenTrade[], exchange: { symbol: string; side: "LONG" | "SHORT"; qty: number; entry: number }[]) {
  const issues: string[] = [];
  const kept: OpenTrade[] = [];
  for (const t of db) {
    const p = exchange.find((e) => e.symbol === t.symbol && e.side === t.side);
    if (!p) { issues.push(`${t.symbol} ${t.side} closed on exchange; slot ${t.slot} released`); continue; }
    if (Math.abs(p.qty - t.qty) > 1e-12) issues.push(`${t.symbol} qty corrected ${t.qty}→${p.qty}`);
    kept.push({ ...t, qty: p.qty });
  }
  for (const p of exchange) if (!db.some((t) => t.symbol === p.symbol && t.side === p.side)) issues.push(`Untracked exchange position ${p.symbol} ${p.side}`);
  return { open: kept, issues };
}
