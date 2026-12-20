import { describe, expect, test } from "bun:test";
import { ema, btcReader, allowF1, allowF2, allowF3, H4, type Btc } from "./filters";
import { H1, type Candle } from "../plan-62/engine";

const T0 = Date.UTC(2026, 3, 17);
const flat = (n: number, step: number, close: (i: number) => number): Candle[] => Array.from({ length: n }, (_, i) => ({ t: T0 + i * step, o: close(i), h: close(i), l: close(i), c: close(i) }));
const b = (x: Partial<Btc>): Btc => ({ h4Time: 0, h4Close: 100, ema50: 100, h1Time: 0, chg24: 0, ...x });

describe("EMA 50", () => {
  test("seeded with the SMA of the first 50 values, then alpha = 2/51", () => {
    const v = Array.from({ length: 52 }, (_, i) => i + 1), e = ema(v, 50);
    expect(e[48]).toBeNull();
    expect(e[49]).toBeCloseTo(25.5, 12);
    expect(e[50]).toBeCloseTo(51 * (2 / 51) + 25.5 * (49 / 51), 12);
    expect(e[51]).toBeCloseTo(52 * (2 / 51) + e[50]! * (49 / 51), 12);
  });
});

describe("BTC values at an entry time", () => {
  const h4 = flat(60, H4, (i) => 100 + i), h1 = flat(240, H1, (i) => 1000 + i);
  const at = btcReader(h1, h4);
  test("uses the last 4H candle closed at or before T, never the forming one", () => {
    const T = T0 + 56 * H4; // candle 55 closes exactly at T
    expect(at(T).h4Close).toBe(155);
    expect(at(T - 60_000).h4Close).toBe(154);
    expect(at(T + 3 * H1).h4Close).toBe(155);
  });
  test("24h change = last closed 1H close against the close 24 hours earlier", () => {
    const T = T0 + 230 * H1 + 30 * 60_000; // last closed 1H candle is index 229
    expect(at(T).chg24).toBeCloseTo((1229 / 1205 - 1) * 100, 12);
  });
  test("throws before the EMA has 50 candles", () => {
    expect(() => at(T0 + 49 * H4)).toThrow();
  });
});

describe("filters", () => {
  test("F1: LONG only above the EMA, SHORT only below, equal blocks both", () => {
    expect(allowF1("LONG", b({ h4Close: 101 }))).toBe(true);
    expect(allowF1("LONG", b({ h4Close: 99 }))).toBe(false);
    expect(allowF1("SHORT", b({ h4Close: 99 }))).toBe(true);
    expect(allowF1("SHORT", b({ h4Close: 101 }))).toBe(false);
    expect(allowF1("LONG", b({}))).toBe(false);
    expect(allowF1("SHORT", b({}))).toBe(false);
  });
  test("F2: LONG blocked at -3.0% or lower, SHORT blocked at +3.0% or higher", () => {
    expect(allowF2("LONG", b({ chg24: -3 }))).toBe(false);
    expect(allowF2("LONG", b({ chg24: -2.99 }))).toBe(true);
    expect(allowF2("LONG", b({ chg24: 5 }))).toBe(true);
    expect(allowF2("SHORT", b({ chg24: 3 }))).toBe(false);
    expect(allowF2("SHORT", b({ chg24: 2.99 }))).toBe(true);
    expect(allowF2("SHORT", b({ chg24: -5 }))).toBe(true);
  });
  test("F3 needs both", () => {
    expect(allowF3("LONG", b({ h4Close: 101, chg24: -1 }))).toBe(true);
    expect(allowF3("LONG", b({ h4Close: 101, chg24: -4 }))).toBe(false);
    expect(allowF3("LONG", b({ h4Close: 99, chg24: -1 }))).toBe(false);
  });
});
