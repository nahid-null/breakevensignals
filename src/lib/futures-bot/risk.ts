// Pure, deterministic trading-bot rules (no I/O). Shared by paper and real execution.

export interface BotSettings {
  riskPct: number; // 0.02
  leverage: number; // 5
  maxSlots: number; // 10
  maxOpenRiskPct: number; // 0.12
  maxNotional: number; // 20000
  minQtyMaxRiskPct: number; // 0.05
  liqSafetyMultiple: number; // 3
  drawdownReducePct: number; // 0.10 -> risk halved
  drawdownHaltPct: number; // 0.20 -> new entries halted
  dailyLossLimitPct: number; // 0.06
  maxConsecutiveLosses: number; // 5
  lossPauseMs: number; // 6h
  maintenanceMarginRate: number; // conservative fallback when bracket unknown
}

export const DEFAULT_SETTINGS: BotSettings = {
  riskPct: 0.02,
  leverage: 5,
  maxSlots: 10,
  maxOpenRiskPct: 0.12,
  maxNotional: 20000,
  minQtyMaxRiskPct: 0.05,
  liqSafetyMultiple: 3,
  drawdownReducePct: 0.1,
  drawdownHaltPct: 0.2,
  dailyLossLimitPct: 0.06,
  maxConsecutiveLosses: 5,
  lossPauseMs: 6 * 3600_000,
  maintenanceMarginRate: 0.005,
};

export interface SymbolFilters {
  stepSize: number; // LOT_SIZE / MARKET_LOT_SIZE step (use market for market orders)
  minQty: number;
  maxQty: number;
  tickSize: number;
  minNotional: number;
}

export interface OpenTrade {
  id: string;
  slot: number;
  symbol: string;
  side: "LONG" | "SHORT";
  entry: number;
  stop: number;
  qty: number;
  margin: number;
  riskAmount: number;
}

export interface AccountState {
  realizedBalance: number; // wallet balance from realized results only
  peakBalance: number;
  dayStartBalance: number;
  consecutiveLosses: number;
  pausedUntil: number | null; // epoch ms
  open: OpenTrade[];
}

const EPS = 1e-12;
export function floorToStep(v: number, step: number): number {
  if (step <= 0) return v;
  const n = Math.floor(v / step + EPS);
  const dec = Math.max(0, -Math.floor(Math.log10(step) + EPS));
  return Number((n * step).toFixed(dec));
}
export function roundToTick(v: number, tick: number): number {
  const dec = Math.max(0, -Math.floor(Math.log10(tick) + EPS));
  return Number((Math.round(v / tick) * tick).toFixed(dec));
}

export const lockedMargin = (s: AccountState) => s.open.reduce((a, t) => a + t.margin, 0);
export const openRisk = (s: AccountState) => s.open.reduce((a, t) => a + t.riskAmount, 0);
export const freeMargin = (s: AccountState) => Math.max(0, s.realizedBalance - lockedMargin(s));

export function lowestFreeSlot(s: AccountState, maxSlots: number): number | null {
  const used = new Set(s.open.map((t) => t.slot));
  for (let i = 1; i <= maxSlots; i++) if (!used.has(i)) return i;
  return null;
}

/** Isolated-margin liquidation price estimate (Binance formula, single position). */
export function liquidationPrice(side: "LONG" | "SHORT", entry: number, qty: number, margin: number, mmr: number): number {
  if (side === "LONG") return (margin - qty * entry) / (qty * mmr - qty);
  return (margin + qty * entry) / (qty * mmr + qty);
}

export type CircuitState = { allowed: boolean; reason?: string; riskMultiplier: number };

export function circuitBreakers(s: AccountState, cfg: BotSettings, now: number): CircuitState {
  if (s.pausedUntil && now < s.pausedUntil) return { allowed: false, reason: "Paused after consecutive losses", riskMultiplier: 0 };
  const dd = s.peakBalance > 0 ? (s.peakBalance - s.realizedBalance) / s.peakBalance : 0;
  if (dd >= cfg.drawdownHaltPct - EPS) return { allowed: false, reason: "Maximum drawdown reached", riskMultiplier: 0 };
  const dayLoss = s.dayStartBalance > 0 ? (s.dayStartBalance - s.realizedBalance) / s.dayStartBalance : 0;
  if (dayLoss >= cfg.dailyLossLimitPct - EPS) return { allowed: false, reason: "Daily loss limit reached", riskMultiplier: 0 };
  if (dd >= cfg.drawdownReducePct - EPS) return { allowed: true, riskMultiplier: 0.5 };
  return { allowed: true, riskMultiplier: 1 };
}

export interface SizingInput {
  symbol: string;
  side: "LONG" | "SHORT";
  entry: number;
  stop: number;
  filters: SymbolFilters;
  mmr?: number;
}

export type SizingResult =
  | { ok: false; reason: string; slot: number | null }
  | {
      ok: true;
      slot: number;
      qty: number;
      notional: number;
      margin: number;
      riskAmount: number;
      stopPct: number;
      notes: string[];
      liquidation: number;
    };

export function sizeTrade(s: AccountState, cfg: BotSettings, inp: SizingInput, now: number): SizingResult {
  const slot = lowestFreeSlot(s, cfg.maxSlots);
  if (slot === null) return { ok: false, reason: "No free slot", slot: null };
  const cb = circuitBreakers(s, cfg, now);
  if (!cb.allowed) return { ok: false, reason: cb.reason!, slot };
  if (!(inp.entry > 0) || !(inp.stop > 0) || inp.entry === inp.stop) return { ok: false, reason: "Invalid entry/stop", slot };
  if ((inp.side === "LONG" && inp.stop >= inp.entry) || (inp.side === "SHORT" && inp.stop <= inp.entry))
    return { ok: false, reason: "Stop on wrong side of entry", slot };

  const bal = s.realizedBalance;
  const notes: string[] = [];
  const stopPct = Math.abs(inp.entry - inp.stop) / inp.entry;
  const targetRisk = bal * cfg.riskPct * cb.riskMultiplier;
  if (cb.riskMultiplier < 1) notes.push("Drawdown risk reduction");
  let notional = targetRisk / stopPct;
  if (notional > cfg.maxNotional) { notional = cfg.maxNotional; notes.push("Max notional cap"); }
  const free = freeMargin(s);
  if (notional / cfg.leverage > free + EPS) { notional = free * cfg.leverage; notes.push("Margin Limited"); }

  const f = inp.filters;
  let qty = floorToStep(Math.min(notional / inp.entry, f.maxQty), f.stepSize);
  const minQtyForNotional = floorToStep(f.minNotional / inp.entry, f.stepSize) < f.minNotional / inp.entry - EPS
    ? floorToStep(f.minNotional / inp.entry, f.stepSize) + f.stepSize
    : floorToStep(f.minNotional / inp.entry, f.stepSize);
  const exMin = Math.max(f.minQty, minQtyForNotional);
  if (qty < exMin - EPS) {
    const q = Number(exMin.toFixed(12));
    const r = q * Math.abs(inp.entry - inp.stop);
    if (r > bal * cfg.minQtyMaxRiskPct + EPS) return { ok: false, reason: "Below exchange minimum; minimum size risk too high", slot };
    if ((q * inp.entry) / cfg.leverage > free + EPS) return { ok: false, reason: "Insufficient free margin", slot };
    qty = q;
    notes.push("Minimum size used; actual risk above target");
  }
  if (qty <= 0) return { ok: false, reason: "Insufficient free margin", slot };
  const finalNotional = qty * inp.entry;
  const margin = finalNotional / cfg.leverage;
  const riskAmount = qty * Math.abs(inp.entry - inp.stop);
  if (openRisk(s) + riskAmount > bal * cfg.maxOpenRiskPct + 1e-9) return { ok: false, reason: "Max total open risk exceeded", slot };
  const liq = liquidationPrice(inp.side, inp.entry, qty, margin, inp.mmr ?? cfg.maintenanceMarginRate);
  const liqDist = Math.abs(inp.entry - liq);
  if (liqDist < cfg.liqSafetyMultiple * Math.abs(inp.entry - inp.stop) - EPS) return { ok: false, reason: "Liquidation too close to stop", slot };
  return { ok: true, slot, qty, notional: finalNotional, margin, riskAmount, stopPct, notes, liquidation: liq };
}

/** Apply a confirmed close. netPnl already includes fees and funding. */
export function applyClose(s: AccountState, tradeId: string, netPnl: number, now: number, cfg: BotSettings): AccountState {
  const open = s.open.filter((t) => t.id !== tradeId);
  if (open.length === s.open.length) return s; // already applied: never double count
  const realizedBalance = s.realizedBalance + netPnl;
  const consecutiveLosses = netPnl < 0 ? s.consecutiveLosses + 1 : 0;
  const pausedUntil = consecutiveLosses >= cfg.maxConsecutiveLosses ? now + cfg.lossPauseMs : s.pausedUntil;
  return {
    ...s,
    open,
    realizedBalance,
    peakBalance: Math.max(s.peakBalance, realizedBalance),
    consecutiveLosses: consecutiveLosses >= cfg.maxConsecutiveLosses ? 0 : consecutiveLosses,
    pausedUntil,
  };
}
