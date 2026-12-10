import { describe, it, expect } from "vitest";
import { DEFAULT_SETTINGS, sizeTrade, applyClose, bracketFor, liquidationPrice, freeMargin, lockedMargin, circuitBreakers, type AccountState, type SymbolFilters } from "@/lib/futures-bot/risk";
import { BotEngine, reconcile, type Signal } from "@/lib/futures-bot/engine";
import { PaperExchange } from "@/lib/futures-bot/paper-exchange";
// Sizing-math fixtures below were written for 2% risk; the owner default (Plan-24) is checked separately.
const C = { ...DEFAULT_SETTINGS, riskPct: 0.02 };

const F: SymbolFilters = { stepSize: 0.001, minQty: 0.001, maxQty: 1e9, tickSize: 0.01, minNotional: 0 };
const acct = (b = 20, open: AccountState["open"] = []): AccountState => ({ realizedBalance: b, peakBalance: b, dayStartBalance: b, consecutiveLosses: 0, pausedUntil: null, open });
const NOW = 1_800_000_000_000;
const sig = (id: string, symbol = "BTCUSDT", entry = 100, stop = 96): Signal => ({ id, symbol, side: "LONG", entry, stop, time: NOW });
const engine = (s: AccountState, ex = new PaperExchange(() => 100, async () => F), on = true, cfg = C) => ({ e: new BotEngine(s, cfg, ex, () => on), ex });

describe("futures bot sizing", () => {
  it("$20 balance, 4% stop -> $0.40 risk, $10 position, $2 margin", () => {
    const r = sizeTrade(acct(), C, { symbol: "X", side: "LONG", entry: 100, stop: 96, filters: F }, NOW);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.riskAmount).toBeCloseTo(0.4, 10);
    expect(r.notional).toBeCloseTo(10, 10);
    expect(r.margin).toBeCloseTo(2, 10);
    expect(r.slot).toBe(1);
  });
  it("winning trade +$1.74 net -> $21.74, next trade sized from new balance", () => {
    const s0 = acct(20, [{ id: "t1", slot: 1, symbol: "X", side: "LONG", entry: 100, stop: 96, qty: 0.1, margin: 2, riskAmount: 0.4 }]);
    const s1 = applyClose(s0, "t1", 1.74, NOW, C);
    expect(s1.realizedBalance).toBeCloseTo(21.74, 10);
    expect(applyClose(s1, "t1", 1.74, NOW, C).realizedBalance).toBeCloseTo(21.74, 10); // never double counted
    const r = sizeTrade(s1, C, { symbol: "X", side: "LONG", entry: 100, stop: 96, filters: { ...F, stepSize: 1e-6, minQty: 1e-6 } }, NOW);
    expect(r.ok && r.riskAmount).toBeCloseTo(0.4348, 10);
  });
  it("multiple open positions do not double count margin", () => {
    const s = acct(20, [
      { id: "a", slot: 1, symbol: "A", side: "LONG", entry: 1, stop: 0.96, qty: 10, margin: 2, riskAmount: 0.4 },
      { id: "b", slot: 2, symbol: "B", side: "LONG", entry: 1, stop: 0.96, qty: 5, margin: 1, riskAmount: 0.2 },
    ]);
    expect(lockedMargin(s)).toBe(3); expect(freeMargin(s)).toBe(17);
    const r = sizeTrade(s, C, { symbol: "C", side: "LONG", entry: 100, stop: 96, filters: F }, NOW);
    expect(r.ok && r.slot).toBe(3);
  });
  it("minimum exchange size: used when risk <= 5%, skipped otherwise", () => {
    const big: SymbolFilters = { ...F, stepSize: 0.01, minQty: 0.01 };
    const ok = sizeTrade(acct(), C, { symbol: "X", side: "LONG", entry: 50, stop: 1, filters: { ...big, minQty: 0.02 } }, NOW);
    expect(ok.ok).toBe(false); // 0.02*49 = 0.98 > 5% of 20
    const used = sizeTrade(acct(), C, { symbol: "X", side: "LONG", entry: 100, stop: 96, filters: { ...big, minQty: 0.2 } }, NOW);
    expect(used.ok && used.notes).toContain("Minimum size used; actual risk above target");
  });
  it("insufficient free margin limits size and records Margin Limited", () => {
    const s = acct(20, [{ id: "a", slot: 1, symbol: "A", side: "LONG", entry: 1, stop: 0.5, qty: 1, margin: 19, riskAmount: 0 }]);
    const r = sizeTrade(s, C, { symbol: "X", side: "LONG", entry: 100, stop: 96, filters: F }, NOW);
    expect(r.ok && r.notes).toContain("Margin Limited");
    expect(r.ok && r.margin).toBeLessThanOrEqual(1 + 1e-9);
  });
});

describe("slots, concurrency, duplicates", () => {
  it("10 occupied slots -> 11th signal skipped with 'No free slot'", async () => {
    const { e } = engine(acct(2000));
    for (let i = 0; i < 10; i++) expect((await e.submit(sig(`s${i}`, `C${i}`), NOW)).type).toBe("OPENED");
    const r = await e.submit(sig("s10", "C10"), NOW);
    expect(r).toMatchObject({ type: "SKIPPED", reason: "No free slot" });
  });
  it("two simultaneous signals get different slots and never share margin", async () => {
    const { e } = engine(acct());
    const [a, b] = await Promise.all([e.submit(sig("x", "A"), NOW), e.submit(sig("y", "B"), NOW)]);
    expect(a.type === "OPENED" && a.trade.slot).toBe(1);
    expect(b.type === "OPENED" && b.trade.slot).toBe(2);
    expect(lockedMargin(e.state)).toBeCloseTo(4, 9);
  });
  it("duplicate signal ids never execute twice", async () => {
    const { e } = engine(acct());
    await e.submit(sig("dup"), NOW);
    expect((await e.submit(sig("dup"), NOW)).type).toBe("DUPLICATE");
    expect(e.state.open).toHaveLength(1);
  });
  it("disabled trading opens nothing", async () => {
    const { e } = engine(acct(), undefined, false);
    expect((await e.submit(sig("z"), NOW)).type).toBe("SKIPPED");
  });
});

describe("execution safety", () => {
  it("failed stop placement triggers emergency close", async () => {
    const ex = new PaperExchange(() => 100, async () => F, true);
    const { e } = engine(acct(), ex);
    const r = await e.submit(sig("f"), NOW);
    expect(r).toMatchObject({ type: "STOP_FAILED", closed: true, residualQty: 0 });
    expect(e.state.open).toHaveLength(0);
  });
  it("partial fill: stop and records use filled quantity", async () => {
    const ex = new PaperExchange(() => 100, async () => F, false, 0.5);
    const { e } = engine(acct(), ex);
    const r = await e.submit(sig("p"), NOW);
    expect(r.type === "OPENED" && r.trade.qty).toBeCloseTo(0.05, 9);
    expect(r.type === "OPENED" && r.notes).toContain("Partial fill");
  });
  it("rejected entry records failure and opens nothing", async () => {
    const ex = new PaperExchange(() => 100, async () => F);
    ex.marketOpen = async () => ({ orderId: "1", status: "REJECTED", executedQty: 0, avgPrice: 0 });
    const { e } = engine(acct(), ex);
    expect((await e.submit(sig("r"), NOW)).type).toBe("FAILED");
    expect(e.state.open).toHaveLength(0);
  });
  it("restart restores slots from exchange positions and flags mismatches", () => {
    const db = [
      { id: "a", slot: 1, symbol: "A", side: "LONG" as const, entry: 1, stop: 0.9, qty: 2, margin: 0.4, riskAmount: 0.2 },
      { id: "b", slot: 2, symbol: "B", side: "SHORT" as const, entry: 1, stop: 1.1, qty: 2, margin: 0.4, riskAmount: 0.2 },
    ];
    const r = reconcile(db, [{ symbol: "A", side: "LONG", qty: 1.5, entry: 1 }, { symbol: "Z", side: "LONG", qty: 1, entry: 1 }]);
    expect(r.open.map((t) => [t.slot, t.qty])).toEqual([[1, 1.5]]);
    expect(r.issues).toHaveLength(3);
  });
  it("synchronization failure: exchange errors produce FAILED, not a phantom trade", async () => {
    const ex = new PaperExchange(() => 100, async () => F);
    ex.marketOpen = async () => { throw new Error("timeout"); };
    const { e } = engine(acct(), ex);
    expect((await e.submit(sig("t"), NOW)).type).toBe("FAILED");
    expect(e.state.open).toHaveLength(0);
  });
});

describe("circuit breakers", () => {
  it("10% drawdown halves risk", () => {
    const s = { ...acct(18), peakBalance: 20 };
    expect(circuitBreakers(s, C, NOW).riskMultiplier).toBe(0.5);
    const r = sizeTrade({ ...s, dayStartBalance: 18 }, C, { symbol: "X", side: "LONG", entry: 100, stop: 96, filters: F }, NOW);
    expect(r.ok && r.riskAmount).toBeCloseTo(0.18, 9);
  });
  it("20% drawdown keeps trading at 1% risk and raises a critical review", () => {
    expect(circuitBreakers({ ...acct(16), peakBalance: 20 }, C, NOW)).toMatchObject({ allowed: true, riskMultiplier: 0.5, critical: true });
  });
  it("no daily loss shutdown (Plan-13)", () => {
    expect(circuitBreakers({ ...acct(18.8), peakBalance: 18.8, dayStartBalance: 20 }, C, NOW)).toMatchObject({ allowed: true, riskMultiplier: 1 });
  });
  it("losing streaks never pause trading (Plan-13)", () => {
    let s = acct(100, Array.from({ length: 6 }, (_, i) => ({ id: `l${i}`, slot: i + 1, symbol: `S${i}`, side: "LONG" as const, entry: 1, stop: 0.9, qty: 1, margin: 0.2, riskAmount: 0.1 })));
    for (let i = 0; i < 6; i++) s = applyClose(s, `l${i}`, -0.1, NOW, C);
    expect(s.pausedUntil).toBeNull();
    expect(s.consecutiveLosses).toBe(6);
    expect(circuitBreakers(s, C, NOW).allowed).toBe(true);
  });
  it("Plan-22 removes the aggregate risk cap even when legacy settings still contain 12%", () => {
    const open = Array.from({ length: 6 }, (_, i) => ({ id: `o${i}`, slot: i + 1, symbol: `S${i}`, side: "LONG" as const, entry: 1, stop: 0.96, qty: 10, margin: 1, riskAmount: 0.4 }));
    const r = sizeTrade(acct(20, open), { ...C, maxOpenRiskPct: 0.12 }, { symbol: "X", side: "LONG", entry: 100, stop: 96, filters: F }, NOW);
    expect(r.ok).toBe(true);
    if (r.ok) { expect(r.slot).toBe(7); expect(r.riskAmount).toBeCloseTo(0.4); }
  });
});

describe("smart dynamic leverage", () => {
  it("post-fill liquidation uses the actual notional's maintenance tier", () => {
    const tiers = [{ notionalCap: 1000, mmr: 0.005, maxLeverage: 50 }, { notionalCap: 5000, mmr: 0.02, maxLeverage: 20 }];
    const tier = bracketFor(tiers, 100.1 * 10);
    expect(tier?.mmr).toBe(0.02);
    if (!tier) throw new Error("Actual fill tier missing");
    expect(liquidationPrice("LONG", 100.1, 10, 200.2, tier.mmr)).toBeCloseTo(81.71428571428571, 9);
    expect(liquidationPrice("LONG", 100.1, 10, 200.2, tier.mmr)).toBeGreaterThan(liquidationPrice("LONG", 100.1, 10, 200.2, 0.005));
  });
  const B = [{ notionalCap: 50_000, mmr: 0.005, maxLeverage: 50 }];
  it("lowers leverage when 5x liquidation would be too close to a wide stop", () => {
    const r = sizeTrade(acct(1000), C, { symbol: "X", side: "SHORT", entry: 8.462, stop: 9.058, filters: F, brackets: B }, NOW);
    expect(r.ok).toBe(true);
    if (r.ok) { expect(r.leverage).toBeLessThan(5); expect(Math.abs(r.liquidation - 8.462)).toBeGreaterThanOrEqual(3 * (9.058 - 8.462)); }
  });
  it("raises leverage instead of shrinking size when margin is short, without raising dollar risk", () => {
    const open = [{ id: "o", slot: 1, symbol: "Y", side: "LONG" as const, entry: 1, stop: 0.99, qty: 1, margin: 18, riskAmount: 0.01 }];
    const r = sizeTrade(acct(20, open), C, { symbol: "X", side: "LONG", entry: 100, stop: 99, filters: F, brackets: B }, NOW);
    expect(r.ok).toBe(true);
    if (r.ok) { expect(r.leverage).toBeGreaterThan(5); expect(r.riskAmount).toBeLessThanOrEqual(0.4 + 1e-9); expect(r.margin).toBeLessThanOrEqual(2 + 1e-9); }
  });
  it("keeps preferred 5x when it passes", () => {
    const r = sizeTrade(acct(20), C, { symbol: "X", side: "LONG", entry: 100, stop: 96, filters: F, brackets: B }, NOW);
    expect(r.ok && r.leverage).toBe(5);
  });
});

describe("Plan-24 owner risk setting", () => {
  it("risks 5% of the realized balance per trade by default", () => {
    expect(DEFAULT_SETTINGS.riskPct).toBe(0.05);
  });
});
