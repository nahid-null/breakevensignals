import { describe, expect, it } from "vitest";
import { isLiveOn, type BotStateResponse } from "@/lib/futures-bot/protocol";
import { BinanceFuturesExchange } from "@/lib/futures-bot/binance-futures.server";

const settings = (o: Partial<BotStateResponse["settings"]>) => ({ settings: { mode: "REAL", trading_enabled: true, emergency_stop: false, real_authorized_at: "2026-12-08T17:00:00Z",
  risk_pct: 0.02, leverage: 5, max_slots: 10, max_open_risk_pct: 0.12, max_notional: 20000, min_qty_max_risk_pct: 0.05, drawdown_reduce_pct: 0.1, drawdown_halt_pct: 0.2, ...o } as BotStateResponse["settings"] });

describe("Plan-17 Live Trading switch", () => {
  it("places real orders only when the switch is ON, authorized, and Emergency STOP is off", () => {
    expect(isLiveOn(settings({}))).toBe(true);
    expect(isLiveOn(settings({ trading_enabled: false }))).toBe(false);
    expect(isLiveOn(settings({ real_authorized_at: null }))).toBe(false);
    expect(isLiveOn(settings({ emergency_stop: true }))).toBe(false);
  });
});

function fakeBinance() {
  const calls: { method: string; path: string; q: URLSearchParams }[] = [];
  const algo = new Map<string, { algoId: number; algoStatus: string }>();
  const f = (async (url: string, init?: RequestInit) => {
    const u = new URL(url); const method = init?.method ?? "GET"; calls.push({ method, path: u.pathname, q: u.searchParams });
    const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status });
    if (u.pathname === "/fapi/v1/exchangeInfo") return json({ symbols: [{ symbol: "LINKUSDT", filters: [{ filterType: "LOT_SIZE", stepSize: "0.01", minQty: "0.01", maxQty: "1000" }, { filterType: "PRICE_FILTER", tickSize: "0.001" }, { filterType: "MIN_NOTIONAL", notional: "5" }] }] });
    if (u.pathname === "/fapi/v1/order" && method === "POST") {
      if (u.searchParams.get("type") !== "MARKET") return json({ code: -4120, msg: "Order type not supported for this endpoint. Please use the Algo Order API endpoints instead." }, 400);
      return json({ orderId: 1, status: "FILLED", executedQty: u.searchParams.get("quantity"), avgPrice: "0", cumQuote: "20" });
    }
    if (u.pathname === "/fapi/v1/order") return json({ code: -2013, msg: "Order does not exist." }, 400);
    if (u.pathname === "/fapi/v1/algoOrder" && method === "POST") { algo.set(u.searchParams.get("clientAlgoId")!, { algoId: 7, algoStatus: "NEW" }); return json({ algoId: 7 }); }
    if (u.pathname === "/fapi/v1/algoOrder") { const o = algo.get(u.searchParams.get("clientAlgoId")!); return o ? json(o) : json({ code: -2013, msg: "not found" }, 400); }
    return json({});
  }) as unknown as typeof fetch;
  return { calls, f };
}

describe("Real Binance adapter", () => {
  it("refuses entries while the switch is OFF but still allows protective closes", async () => {
    const b = fakeBinance(); const ex = new BinanceFuturesExchange("k", "s", () => false, b.f);
    await expect(ex.marketOpen("LINKUSDT", "LONG", 1, "e-1")).rejects.toThrow("Real trading is disabled");
    await expect(ex.marketClose("LINKUSDT", "LONG", 1, "x-1")).resolves.toMatchObject({ status: "FILLED" });
  });
  it("places the stop-loss through Binance's Algo service for the filled quantity and confirms it is live", async () => {
    const b = fakeBinance(); const ex = new BinanceFuturesExchange("k", "s", () => true, b.f);
    const fill = await ex.marketOpen("LINKUSDT", "LONG", 2, "e-1");
    expect(fill.avgPrice).toBe(10);   // derived from cumQuote when Binance reports avgPrice 0
    const stop = await ex.placeStop("LINKUSDT", "LONG", 2, 9.5004, "s-1");
    expect(stop).toEqual({ orderId: "7" });
    const sent = b.calls.find((c) => c.path === "/fapi/v1/algoOrder" && c.method === "POST")!;
    expect(sent.q.get("type")).toBe("STOP_MARKET"); expect(sent.q.get("quantity")).toBe("2"); expect(sent.q.get("reduceOnly")).toBe("true");
    expect(sent.q.get("side")).toBe("SELL"); expect(sent.q.get("triggerPrice")).toBe("9.5");
  });
});
