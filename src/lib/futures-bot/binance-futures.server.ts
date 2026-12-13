// Server-only Binance USDT-M Futures adapter. Keys come from server secrets; never logged or returned.
import { createHmac } from "node:crypto";
import type { Exchange, Fill } from "./engine";
import type { SymbolFilters } from "./risk";

const BASE = "https://fapi.binance.com";

export class BinanceApiError extends Error {
  constructor(public status: number, public code: number | null, msg: string) { super(msg); }
}

export class BinanceFuturesExchange implements Exchange {
  readonly mode = "REAL" as const;
  private filterCache = new Map<string, SymbolFilters>();
  constructor(private key: string, private secret: string, private realEnabled: () => boolean, private fetchImpl: typeof fetch = fetch) {}

  static fromEnv(realEnabled: () => boolean) {
    const k = process.env["BINANCE_API_KEY"], s = process.env["BINANCE_API_SECRET"];
    if (!k || !s) throw new Error("Binance API key/secret not configured");
    return new BinanceFuturesExchange(k, s, realEnabled);
  }

  private async call(method: "GET" | "POST" | "DELETE", path: string, params: Record<string, string | number | boolean> = {}, signed = true) {
    const q = new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)]));
    if (signed) {
      q.set("recvWindow", "5000"); q.set("timestamp", String(Date.now()));
      q.set("signature", createHmac("sha256", this.secret).update(q.toString()).digest("hex"));
    }
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 10_000);
    try {
      const r = await this.fetchImpl(`${BASE}${path}?${q}`, { method, headers: { "X-MBX-APIKEY": this.key }, signal: ctl.signal });
      const body = await r.json().catch(() => ({}));
      if (!r.ok) throw new BinanceApiError(r.status, (body as { code?: number }).code ?? null, (body as { msg?: string }).msg ?? `HTTP ${r.status}`);
      return body as any;
    } finally { clearTimeout(t); }
  }

  private guard() { if (!this.realEnabled()) throw new Error("Real trading is disabled"); }

  async filters(symbol: string): Promise<SymbolFilters> {
    const c = this.filterCache.get(symbol); if (c) return c;
    const info = await this.call("GET", "/fapi/v1/exchangeInfo", {}, false);
    for (const s of info.symbols as any[]) {
      const g = (t: string) => s.filters.find((f: any) => f.filterType === t) ?? {};
      const m = g("MARKET_LOT_SIZE"), l = g("LOT_SIZE");
      this.filterCache.set(s.symbol, {
        stepSize: Math.max(Number(m.stepSize ?? 0), Number(l.stepSize ?? 0)),
        minQty: Math.max(Number(m.minQty ?? 0), Number(l.minQty ?? 0)),
        maxQty: Math.min(Number(m.maxQty ?? Infinity), Number(l.maxQty ?? Infinity)),
        tickSize: Number(g("PRICE_FILTER").tickSize),
        minNotional: Number(g("MIN_NOTIONAL").notional ?? 5),
      });
    }
    const f = this.filterCache.get(symbol); if (!f) throw new Error(`Unknown symbol ${symbol}`); return f;
  }

  account() { return this.call("GET", "/fapi/v3/account"); }
  positions() { return this.call("GET", "/fapi/v3/positionRisk"); }
  income(params: Record<string, string | number>) { return this.call("GET", "/fapi/v1/income", params); }
  apiRestrictions() { return this.call("GET", "/sapi/v1/account/apiRestrictions"); }

  async prepareSymbol(symbol: string, leverage: number) {
    this.guard();
    await this.call("POST", "/fapi/v1/marginType", { symbol, marginType: "ISOLATED" }).catch((e: BinanceApiError) => { if (e.code !== -4046) throw e; });
    await this.call("POST", "/fapi/v1/leverage", { symbol, leverage });
  }

  /** Looks up an order by client id so a timed-out submission is never re-sent blindly. */
  private async byClientId(symbol: string, clientId: string) {
    return this.call("GET", "/fapi/v1/order", { symbol, origClientOrderId: clientId }).catch(() => null);
  }
  private toFill(o: any): Fill {
    const qty = Number(o.executedQty);
    const avg = Number(o.avgPrice) > 0 ? Number(o.avgPrice) : qty > 0 && Number(o.cumQuote) > 0 ? Number(o.cumQuote) / qty : 0;
    return { orderId: String(o.orderId), status: o.status, executedQty: qty, avgPrice: avg };
  }

  async marketOpen(symbol: string, side: "LONG" | "SHORT", qty: number, clientId: string): Promise<Fill> {
    this.guard();
    const existing = await this.byClientId(symbol, clientId);
    if (existing) return this.toFill(existing);
    try {
      const o = await this.call("POST", "/fapi/v1/order", { symbol, side: side === "LONG" ? "BUY" : "SELL", type: "MARKET", quantity: qty, newClientOrderId: clientId, newOrderRespType: "RESULT" });
      return this.toFill(o);
    } catch (e) {
      const o = await this.byClientId(symbol, clientId); // confirm with Binance before deciding
      if (o) return this.toFill(o);
      throw e;
    }
  }

  /** Conditional orders live in Binance's Algo service since 2025-12 (/fapi/v1/order answers -4120 for STOP_MARKET). */
  private async placeConditional(type: "STOP_MARKET" | "TAKE_PROFIT_MARKET", symbol: string, side: "LONG" | "SHORT", qty: number, trigger: number, clientId: string) {
    const f = await this.filters(symbol);
    const px = Number((Math.round(trigger / f.tickSize) * f.tickSize).toFixed(10));
    try {
      await this.call("POST", "/fapi/v1/algoOrder", { algoType: "CONDITIONAL", symbol, side: side === "LONG" ? "SELL" : "BUY", type, triggerPrice: px, quantity: qty,
        reduceOnly: true, workingType: "MARK_PRICE", priceProtect: true, clientAlgoId: clientId });
    } catch { /* confirm with Binance below: a timed-out request may still have been accepted */ }
    const check = await this.algoOrder(clientId);
    return check && check.algoStatus === "NEW" ? { orderId: String(check.algoId) } : null;
  }
  /** Stop-loss for the filled quantity, verified as live on Binance; null means the position is unprotected. */
  async placeStop(symbol: string, side: "LONG" | "SHORT", qty: number, stop: number, clientId: string) {
    this.guard(); return this.placeConditional("STOP_MARKET", symbol, side, qty, stop, clientId);
  }
  async placeTakeProfit(symbol: string, side: "LONG" | "SHORT", qty: number, target: number, clientId: string) {
    this.guard(); return this.placeConditional("TAKE_PROFIT_MARKET", symbol, side, qty, target, clientId);
  }
  async algoOrder(clientAlgoId: string): Promise<{ algoId: number; algoStatus: string } | null> {
    return this.call("GET", "/fapi/v1/algoOrder", { clientAlgoId }).catch(() => null);
  }
  /** Removes leftover stop/target orders once a position is gone (allowed even with entries off). */
  cancelAllAlgo(symbol: string) { return this.call("DELETE", "/fapi/v1/algoOpenOrders", { symbol }); }
  userTrades(symbol: string, startTime: number) { return this.call("GET", "/fapi/v1/userTrades", { symbol, startTime, limit: 1000 }) as Promise<{ orderId: number; side: string; price: string; qty: string; realizedPnl: string; commission: string; commissionAsset: string; time: number }[]>; }
  forceOrders(symbol: string, startTime: number) { return this.call("GET", "/fapi/v1/forceOrders", { symbol, startTime }) as Promise<unknown[]>; }
  lastPrice(symbol: string) { return this.call("GET", "/fapi/v1/ticker/price", { symbol }, false).then((r: { price: string }) => Number(r.price)); }

  async marketClose(symbol: string, side: "LONG" | "SHORT", qty: number, clientId: string): Promise<Fill> {
    // Closing is allowed even when new entries are disabled: protection must never be blocked.
    const o = await this.call("POST", "/fapi/v1/order", { symbol, side: side === "LONG" ? "SELL" : "BUY", type: "MARKET", quantity: qty, reduceOnly: true, newClientOrderId: clientId, newOrderRespType: "RESULT" });
    return this.toFill(o);
  }

  async positionQty(symbol: string, side: "LONG" | "SHORT") {
    const p = (await this.call("GET", "/fapi/v3/positionRisk", { symbol })) as any[];
    const amt = p.reduce((a, x) => a + Number(x.positionAmt), 0);
    return side === "LONG" ? Math.max(0, amt) : Math.max(0, -amt);
  }
}
