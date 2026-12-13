// Pure, deterministic trading-bot rules (no I/O). Shared by paper and real execution.

export interface BotSettings {
  /** RISK: riskPct = loss at the stop as a share of the balance. MARGIN (Plan-32): riskPct = margin committed per trade as a share of the balance. */
  sizing: "RISK" | "MARGIN";
  riskPct: number; // Plan-32 owner setting 0.20 (margin share, 5 slots)
  leverage: number; // 5
  maxSlots: number; // Plan-32 owner setting 5
  /** @deprecated Plan-22 removed aggregate risk admission; retained for old stored settings. */
  maxOpenRiskPct: number;
  maxNotional: number; // 20000
  minQtyMaxRiskPct: number; // 0.05
  liqSafetyMultiple: number; // 3
  drawdownReducePct: number; // 0.10 -> risk halved
  drawdownHaltPct: number; // 0.20 -> critical alert + review (risk stays reduced)
  /** @deprecated Plan-13 removed daily-loss and losing-streak shutdowns; kept only for stored-row compatibility. */
  dailyLossLimitPct: number;
  maxConsecutiveLosses: number;
  lossPauseMs: number;
  maintenanceMarginRate: number; // conservative fallback when bracket unknown
}

export const DEFAULT_SETTINGS: BotSettings = {
  sizing: "RISK",
  riskPct: 0.05,
  leverage: 5,
  maxSlots: 10,
  maxOpenRiskPct: 0,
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

export type CircuitState = { allowed: boolean; reason?: string; riskMultiplier: number; critical?: boolean };

/** Plan-13: no daily-loss stop and no losing-streak pause; scanning never stops. Drawdown from peak only adapts risk:
 * >= 10% halves risk (5% -> 2.5%); >= 20% keeps 1% and raises a critical review flag. */
export function circuitBreakers(s: AccountState, cfg: BotSettings, _now: number): CircuitState {
  const dd = s.peakBalance > 0 ? (s.peakBalance - s.realizedBalance) / s.peakBalance : 0;
  if (dd >= cfg.drawdownHaltPct - EPS) return { allowed: true, riskMultiplier: 0.5, critical: true };
  if (dd >= cfg.drawdownReducePct - EPS) return { allowed: true, riskMultiplier: 0.5 };
  return { allowed: true, riskMultiplier: 1 };
}

/** Binance leverage bracket: positions up to notionalCap use mmr and allow at most maxLeverage. */
export interface Bracket { notionalCap: number; mmr: number; maxLeverage: number }
export function bracketFor(brackets: Bracket[] | undefined, notional: number): Bracket | null {
  if (!brackets?.length) return null;
  return [...brackets].sort((a, b) => a.notionalCap - b.notionalCap).find((b) => notional <= b.notionalCap) ?? null;
}

export interface SizingInput {
  symbol: string;
  side: "LONG" | "SHORT";
  entry: number;
  stop: number;
  filters: SymbolFilters;
  mmr?: number;
  brackets?: Bracket[] | undefined;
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
      leverage: number;
    };

function sizeAt(s: AccountState, cfg: BotSettings, inp: SizingInput, now: number, lev: number): SizingResult {
  const slot = lowestFreeSlot(s, cfg.maxSlots);
  if (slot === null) return { ok: false, reason: "No free slot", slot: null };
  const cb = circuitBreakers(s, cfg, now);
  if (!cb.allowed) return { ok: false, reason: cb.reason ?? "Trading restricted", slot };
  if (!(inp.entry > 0) || !(inp.stop > 0) || inp.entry === inp.stop) return { ok: false, reason: "Invalid entry/stop", slot };
  if ((inp.side === "LONG" && inp.stop >= inp.entry) || (inp.side === "SHORT" && inp.stop <= inp.entry))
    return { ok: false, reason: "Stop on wrong side of entry", slot };

  const bal = s.realizedBalance;
  const notes: string[] = [];
  const stopPct = Math.abs(inp.entry - inp.stop) / inp.entry;
  if (cb.riskMultiplier < 1) notes.push("Drawdown risk reduction");
  const free = freeMargin(s);
  let notional: number;
  if (cfg.sizing === "MARGIN") {
    // Plan-32: each trade commits its share of the main balance as margin; leverage sets the position size.
    let margin = bal * cfg.riskPct * cb.riskMultiplier;
    if (margin > free + EPS) { margin = free; notes.push("Margin Limited"); }
    notional = margin * lev;
    if (notional > cfg.maxNotional) { notional = cfg.maxNotional; notes.push("Max notional cap"); }
  } else {
    notional = (bal * cfg.riskPct * cb.riskMultiplier) / stopPct;
    if (notional > cfg.maxNotional) { notional = cfg.maxNotional; notes.push("Max notional cap"); }
    if (notional / lev > free + EPS) { notional = free * lev; notes.push("Margin Limited"); }
  }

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
    if ((q * inp.entry) / lev > free + EPS) return { ok: false, reason: "Insufficient free margin", slot };
    qty = q;
    notes.push("Minimum size used; actual risk above target");
  }
  if (qty <= 0) return { ok: false, reason: "Insufficient free margin", slot };
  const finalNotional = qty * inp.entry;
  const margin = finalNotional / lev;
  const riskAmount = qty * Math.abs(inp.entry - inp.stop);
  // Plan-22: every slot may be used; aggregate open risk is reported, not capped.
  const br = bracketFor(inp.brackets, finalNotional);
  if (inp.brackets?.length && (!br || lev > br.maxLeverage)) return { ok: false, reason: "Leverage not allowed by Binance bracket", slot };
  const liq = liquidationPrice(inp.side, inp.entry, qty, margin, br?.mmr ?? inp.mmr ?? cfg.maintenanceMarginRate);
  const liqDist = Math.abs(inp.entry - liq);
  if (liqDist < cfg.liqSafetyMultiple * Math.abs(inp.entry - inp.stop) - EPS) return { ok: false, reason: "Liquidation too close to stop", slot };
  return { ok: true, slot, qty, notional: finalNotional, margin, riskAmount, stopPct, notes, liquidation: liq, leverage: lev };
}

/** Smart dynamic leverage (Plan-13): risk is fixed by the stop, so leverage only changes margin and liquidation distance.
 * Try every allowed leverage; prefer a full-size (not margin-limited) result, then the one closest to the preferred
 * leverage (lower on ties). Higher leverage never increases dollar risk. */
export function sizeTrade(s: AccountState, cfg: BotSettings, inp: SizingInput, now: number): SizingResult {
  const max = Math.max(1, ...(inp.brackets ?? []).map((b) => b.maxLeverage), inp.brackets?.length ? 1 : cfg.leverage);
  let best: Extract<SizingResult, { ok: true }> | null = null; let firstFail: SizingResult | null = null;
  // MARGIN sizing: higher leverage raises dollar risk, so keep the preferred leverage when it passes the safety checks,
  // otherwise the nearest leverage that does (lower on ties).
  const score = (r: Extract<SizingResult, { ok: true }>) => cfg.sizing === "MARGIN"
    ? [r.notes.includes("Margin Limited") ? 1 : 0, Math.abs(r.leverage - cfg.leverage), r.leverage]
    : [r.notes.includes("Margin Limited") ? 1 : 0, -r.riskAmount, Math.abs(r.leverage - cfg.leverage), r.leverage];
  const better = (a: number[], b: number[]) => { for (let i = 0; i < a.length; i++) { const av = a[i], bv = b[i]; if (av !== undefined && bv !== undefined && Math.abs(av - bv) > 1e-12) return av < bv; } return false; };
  for (let lev = 1; lev <= max; lev++) {
    const r = sizeAt(s, cfg, inp, now, lev);
    if (!r.ok) { if (!firstFail || lev === Math.min(cfg.leverage, max)) firstFail = r; if (r.reason === "No free slot") return r; continue; }
    if (!best || better(score(r), score(best))) best = r;
  }
  if (!best) return firstFail ?? { ok: false, reason: "No leverage passes safety checks", slot: lowestFreeSlot(s, cfg.maxSlots) };
  if (best.leverage !== cfg.leverage) best.notes.push(`Dynamic leverage ${best.leverage}x`);
  return best;
}

/** Apply a confirmed close. netPnl already includes fees and funding. */
export function applyClose(s: AccountState, tradeId: string, netPnl: number, now: number, cfg: BotSettings): AccountState {
  const open = s.open.filter((t) => t.id !== tradeId);
  if (open.length === s.open.length) return s; // already applied: never double count
  const realizedBalance = s.realizedBalance + netPnl;
  // Plan-13: losing streaks are only counted for reporting; they never pause trading.
  const consecutiveLosses = netPnl < 0 ? s.consecutiveLosses + 1 : 0;
  void now; void cfg;
  return {
    ...s,
    open,
    realizedBalance,
    peakBalance: Math.max(s.peakBalance, realizedBalance),
    consecutiveLosses,
    pausedUntil: null,
  };
}

/** Plan-34 sizing: one fixed slot per coin, margin = marginPct of the main balance (capped by free margin), fixed leverage,
 * isolated margin, no stop-loss. Quantity is rounded down to Binance's step; an order below Binance's minimum is skipped, never enlarged. */
export type HoldSizing = { ok: false; reason: string } | { ok: true; qty: number; notional: number; margin: number; liquidation: number; notes: string[] };
export function sizeHoldTrade(inp: { balance: number; free: number; marginPct: number; leverage: number; maxNotional: number; side: "LONG" | "SHORT"; entry: number;
  filters: SymbolFilters; brackets?: Bracket[] | undefined; fallbackMmr?: number }): HoldSizing {
  const notes: string[] = [];
  if (!(inp.balance > 0)) return { ok: false, reason: "No balance" };
  if (!(inp.entry > 0)) return { ok: false, reason: "Invalid entry price" };
  let margin = inp.balance * inp.marginPct;
  if (margin > inp.free + EPS) { margin = Math.max(0, inp.free); notes.push("Margin Limited"); }
  let notional = margin * inp.leverage;
  if (notional > inp.maxNotional) { notional = inp.maxNotional; notes.push("Max notional cap"); }
  const f = inp.filters;
  const qty = floorToStep(Math.min(notional / inp.entry, f.maxQty), f.stepSize);
  if (qty <= 0 || qty < f.minQty - EPS || qty * inp.entry < f.minNotional - EPS)
    return { ok: false, reason: `Below Binance minimum order size (${Math.round(inp.marginPct * 100)}% margin at ${inp.leverage}x is $${(notional).toFixed(2)})` };
  const finalNotional = qty * inp.entry;
  const br = bracketFor(inp.brackets, finalNotional);
  if (inp.brackets?.length && (!br || inp.leverage > br.maxLeverage)) return { ok: false, reason: "Leverage not allowed by Binance bracket" };
  const finalMargin = finalNotional / inp.leverage;
  return { ok: true, qty, notional: finalNotional, margin: finalMargin, liquidation: liquidationPrice(inp.side, inp.entry, qty, finalMargin, br?.mmr ?? inp.fallbackMmr ?? 0.005), notes };
}
