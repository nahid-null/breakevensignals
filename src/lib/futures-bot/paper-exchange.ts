import type { Exchange, Fill } from "./engine";
import type { SymbolFilters } from "./risk";

/** Simulated fills at a supplied price; never contacts Binance order endpoints. */
export class PaperExchange implements Exchange {
  readonly mode = "PAPER" as const;
  private pos = new Map<string, number>();
  private n = 0;
  constructor(private price: (s: string) => number, private f: (s: string) => Promise<SymbolFilters>, public failStops = false, public fillRatio = 1) {}
  filters(s: string) { return this.f(s); }
  async marketOpen(symbol: string, side: "LONG" | "SHORT", qty: number): Promise<Fill> {
    const q = qty * this.fillRatio;
    this.pos.set(`${symbol}:${side}`, (this.pos.get(`${symbol}:${side}`) ?? 0) + q);
    return { orderId: `PAPER-${++this.n}`, status: this.fillRatio < 1 ? "PARTIALLY_FILLED" : "FILLED", executedQty: q, avgPrice: this.price(symbol) };
  }
  async placeStop() { return this.failStops ? null : { orderId: `PAPER-SL-${++this.n}` }; }
  async marketClose(symbol: string, side: "LONG" | "SHORT", qty: number): Promise<Fill> {
    const k = `${symbol}:${side}`; this.pos.set(k, Math.max(0, (this.pos.get(k) ?? 0) - qty));
    return { orderId: `PAPER-${++this.n}`, status: "FILLED", executedQty: qty, avgPrice: this.price(symbol) };
  }
  async positionQty(symbol: string, side: "LONG" | "SHORT") { return this.pos.get(`${symbol}:${side}`) ?? 0; }
}
