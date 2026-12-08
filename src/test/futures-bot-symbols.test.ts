import { describe, expect, it } from "vitest";
import { normalizeSymbol, verifySymbols, type ExchangeSymbol } from "@/lib/futures-bot/symbols";

const ex = (symbol: string, status = "TRADING"): ExchangeSymbol => ({ symbol, status, contractType: "PERPETUAL", quoteAsset: "USDT",
  filters: [{ filterType: "PRICE_FILTER", tickSize: "0.001" }, { filterType: "LOT_SIZE", stepSize: "0.1", minQty: "0.1", maxQty: "1000" },
    { filterType: "MARKET_LOT_SIZE", stepSize: "0.1", minQty: "0.1", maxQty: "500" }, { filterType: "MIN_NOTIONAL", notional: "5" }] });

describe("coin list check", () => {
  it("fixes only obvious incomplete names when that exact contract exists", () => {
    const known = new Set(["JTOUSDT", "NEARUSDT"]);
    expect(normalizeSymbol("JTOUSD", known)).toBe("JTOUSDT");
    expect(normalizeSymbol("NEARUS", known)).toBe("NEARUSDT");
    expect(normalizeSymbol("FOOUS", known)).toBe("FOOUS");
  });
  it("never substitutes the 1000x contract and flags non-trading coins", () => {
    const r = verifySymbols(["PEPEUSDT", "RAYUSDT", "LINKUSDT", "LINKUSDT"], [ex("1000PEPEUSDT"), ex("RAYUSDT", "SETTLING"), ex("LINKUSDT")]);
    expect(r).toHaveLength(3);
    expect(r.find((x) => x.symbol === "PEPEUSDT")).toMatchObject({ supported: false });
    expect(r.find((x) => x.symbol === "RAYUSDT")).toMatchObject({ supported: false, reason: "Binance status SETTLING" });
    expect(r.find((x) => x.symbol === "LINKUSDT")).toMatchObject({ supported: true, step: 0.1, tick: 0.001, max_qty: 500, min_notional: 5 });
  });
});
