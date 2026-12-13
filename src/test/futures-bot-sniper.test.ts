// @vitest-environment node
// Plan-32: Sniper RR Strategy (5m, 12h open/close cross, 10% stop, TP = 3 x ATR14 x 1.5) and 20%-margin / 5-slot sizing.
import { describe, expect, it } from "vitest";
import { exitInBar, runSniper, SNIPER, type Bar5 } from "@/lib/engine/sniper";
import { DEFAULT_SETTINGS, sizeTrade, type AccountState, type BotSettings } from "@/lib/futures-bot/risk";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

const M5 = SNIPER.chartMs, H12 = SNIPER.signalTfMs, T0 = Date.UTC(2026, 5, 1);
/** Flat bars (range 1 around the close) so ATR(14) = 1 exactly. */
const bar = (i: number, close: number, open = close): Bar5 => ({ openTime: T0 + i * M5, open, high: Math.max(open, close) + 0.5, low: Math.min(open, close) - 0.5, close, volume: 1 });

describe("Archived Plan-32 Sniper RR Strategy port (offline research only since Plan-34)", () => {
  it("keeps the archived uploaded source byte-identical", () => {
    const src = readFileSync(new URL("../../research/plan-32/sniper_strategy.pine", import.meta.url));
    expect(createHash("sha256").update(src).digest("hex")).toBe("db8da63c2ca5317ea0a5f6f57238d1a06340159b0ea53f3765b3d16e30751f13");
  });

  it("goes LONG when a 5m close crosses above the 12h open: entry = close, stop -10%, target +3 x ATR x 1.5", () => {
    const bars = Array.from({ length: 30 }, (_, i) => bar(i, 100, i === 0 ? 100.2 : 100)); // 12h open 100.2, closes below it
    bars.push(bar(30, 101, 100));
    const [t] = runSniper("TESTUSDT", bars, "LIVE");
    expect(t?.signal).toMatchObject({ side: "LONG", entry: 101, barOpen: T0 + 30 * M5, confirmedAt: T0 + 31 * M5 });
    expect(t?.signal.stop).toBeCloseTo(90.9, 9);
    // Wilder ATR(14): seed = mean of the first 14 ranges (bar 0 = 1.2, then 1), 16 bars of range 1, then bar 30's range 2.
    const atr29 = 1 + (14.2 / 14 - 1) * (13 / 14) ** 16, atr30 = (atr29 * 13 + 2) / 14;
    expect(t?.signal.target).toBeCloseTo(101 + 3 * 1.5 * atr30, 9);
  });

  it("ignores new signals while the strategy's own trade is open and takes the next one after its target", () => {
    const bars = Array.from({ length: 20 }, (_, i) => bar(i, 100, i === 0 ? 100.2 : 100));
    bars.push(bar(20, 100.5, 100)); // LONG
    bars.push(bar(21, 100, 100.5)); bars.push(bar(22, 100.5, 100)); // cross again while open: ignored
    for (let i = 23; i < 30; i++) bars.push(bar(i, 100, 100));
    bars.push({ ...bar(30, 100, 100), high: 110 }); // target hit intrabar, closes back below the 12h open
    bars.push(bar(31, 100, 100)); bars.push(bar(32, 101, 100)); // next cross after the close: new LONG
    const trades = runSniper("TESTUSDT", bars, "LIVE");
    expect(trades.map((t) => [t.signal.barOpen, t.result])).toEqual([[T0 + 20 * M5, "TAKE PROFIT"], [T0 + 32 * M5, "OPEN"]]);
  });

  it("history mode uses each 12h candle's final close, so signals appear only where the 12h colour flips", () => {
    const n = H12 / M5; // 144 bars per 12h candle
    const bars: Bar5[] = [];
    for (let i = 0; i < n; i++) bars.push(bar(i, i === n - 1 ? 99 : 100.5, i === 0 ? 100 : 100.5)); // red 12h candle
    for (let i = n; i < 2 * n; i++) bars.push(bar(i, i === 2 * n - 1 ? 102 : 99.5, i === n ? 99 : 99.5)); // green 12h candle
    const history = runSniper("TESTUSDT", bars, "HISTORY").map((t) => [t.signal.side, t.signal.barOpen]);
    expect(history[0]).toEqual(["LONG", T0 + n * M5]);
    const live = runSniper("TESTUSDT", bars, "LIVE").map((t) => [t.signal.side, t.signal.barOpen]);
    expect(live).not.toContainEqual(["LONG", T0 + n * M5]); // live, that bar closed below the new 12h open
  });

  it("resolves a bar touching both levels by TradingView's nearer-to-open rule", () => {
    const b = { openTime: 0, open: 100, high: 101, low: 95, close: 100, volume: 1 };
    expect(exitInBar("LONG", b, 96, 100.8)).toEqual({ result: "TAKE PROFIT", price: 100.8 });
    expect(exitInBar("LONG", { ...b, high: 106, low: 99 }, 99.5, 105)).toEqual({ result: "STOP LOSS", price: 99.5 });
    expect(exitInBar("SHORT", { ...b, open: 112, high: 112.5, low: 111 }, 110, 90)).toEqual({ result: "STOP LOSS", price: 112 });
  });
});

describe("Plan-32 sizing: 20% of the balance as margin, five slots, dynamic leverage", () => {
  const cfg: BotSettings = { ...DEFAULT_SETTINGS, sizing: "MARGIN", riskPct: 0.2, maxSlots: 5, leverage: 5 };
  const filters = { stepSize: 0.001, minQty: 0.001, maxQty: 1e9, tickSize: 0.01, minNotional: 5 };
  const brackets = [{ notionalCap: 50_000, mmr: 0.005, maxLeverage: 20 }];
  const account = (open: AccountState["open"] = []): AccountState => ({ realizedBalance: 100, peakBalance: 100, dayStartBalance: 100, consecutiveLosses: 0, pausedUntil: null, open });
  const trade = (s: AccountState, symbol: string) => sizeTrade(s, cfg, { symbol, side: "LONG", entry: 100, stop: 90, filters, brackets }, 0);

  it("commits 20% of the balance as margin at the highest leverage whose liquidation is at least 3x the 10% stop away", () => {
    const r = trade(account(), "AUSDT");
    expect(r.ok && { margin: r.margin, leverage: r.leverage, notional: r.notional, risk: r.riskAmount }).toEqual({ margin: 20, leverage: 3, notional: 60, risk: 6 });
  });

  it("fits five trades at once and refuses a sixth for lack of a free slot", () => {
    let s = account();
    for (let i = 1; i <= 5; i++) {
      const r = trade(s, `C${i}USDT`);
      expect(r.ok && r.slot).toBe(i);
      if (r.ok) s = { ...s, open: [...s.open, { id: `${i}`, slot: r.slot, symbol: `C${i}USDT`, side: "LONG", entry: 100, stop: 90, qty: r.qty, margin: r.margin, riskAmount: r.riskAmount }] };
    }
    expect(trade(s, "C6USDT")).toMatchObject({ ok: false, reason: "No free slot" });
  });
});
