// Plan-59 — CISD LONG Only v2 with the 16-candle / >= 12 red / <= 4 green window on the owner's 75-coin list.
// Only the two variants of the owner's brief exist; the rules themselves are the Plan-57/58 engine, unchanged. No SHORT side.
import { runMonth, windowOk, crosses, H1, M1, type Candle, type MonthResult, type Signal, type Variant } from "../plan-58/engine";
export { runMonth, windowOk, crosses, H1, M1, type Candle, type MonthResult, type Signal, type Variant };

export const VARIANTS: Variant[] = [
  { id: "V1", n: 16, rMin: 12, gMax: 4, wb: 0.6, wr: 0.8 }, // "screenshot-match"
  { id: "V2", n: 16, rMin: 12, gMax: 4, wb: 0.8, wr: 1.0 }, // "relaxed green"
];
export const LABEL: Record<string, string> = { V1: "screenshot-match", V2: "relaxed green" };
