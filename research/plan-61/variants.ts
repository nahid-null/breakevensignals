// Plan-61 — the five owner-fixed variants over the unchanged Plan-60 rules (research/plan-60/engine.ts). Offline research only.
export const VARIANTS = [
  { id: "A", label: "baseline: exact PDF rules", bodyMult: 1, minRiskPct: 0 },
  { id: "B", label: "baseline + skip SL distance < 0.15%", bodyMult: 1, minRiskPct: 0.15 },
  { id: "B2", label: "baseline + skip SL distance < 0.30%", bodyMult: 1, minRiskPct: 0.3 },
  { id: "C", label: "small body relaxed to < 1.5 x average trend body", bodyMult: 1.5, minRiskPct: 0 },
  { id: "D", label: "C + skip SL distance < 0.15%", bodyMult: 1.5, minRiskPct: 0.15 },
] as const;
export const COSTS = { feePerSide: 0.0005, slippagePerSide: 0.0003 } as const;
/** Cost of one closed trade in R: (per-side rate x 2 sides) x entry / risk. */
export const costR = (ratePerSide: number, entry: number, sl: number) => (2 * ratePerSide * entry) / Math.abs(entry - sl);
/** 95% Wilson score interval for wins out of n, in %. */
export function wilson(wins: number, n: number): [number, number] | null {
  if (!n) return null;
  const z = 1.959963984540054, p = wins / n, d = 1 + (z * z) / n, c = p + (z * z) / (2 * n), h = z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n));
  return [(100 * (c - h)) / d, (100 * (c + h)) / d];
}
export function verdict(closed: number, netFees: number, netStressed: number, total: number): string {
  if (closed < 30) return "sample too small to judge";
  if (netStressed > 0) return "edge still positive after fees and after stressed costs";
  if (netFees > 0) return "edge positive after fees only; negative after stressed costs";
  return total > 0 ? "edge positive before costs only; not positive after costs" : "no edge: negative before and after costs";
}
