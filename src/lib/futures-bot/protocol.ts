// Worker -> app payload for the futures bot. Validated on the server before the atomic bot_commit.
import { z } from "zod";

const num = z.number().finite();
const side = z.enum(["LONG", "SHORT"]);
const mode = z.enum(["PAPER", "REAL"]);
export const OUTCOMES = ["Executed", "Exchange Rejected", "Safety Restricted", "Technical Error"] as const;

export const botSignalSchema = z.object({
  signal_id: z.string().min(5).max(80), mode, symbol: z.string().max(30), direction: side, signal_time: z.string().datetime(),
  entry: num.positive(), stop: num.positive().nullable(), target: num.positive().nullable(), stop_pct: num.nullable(), balance: num, open_trades: z.number().int().min(0).max(10),
  locked: num, free: num, result: z.enum(["OPENED", "SKIPPED", "FAILED"]), skip_reason: z.string().max(300).nullable(), outcome: z.enum(OUTCOMES),
  trade: z.object({ slot: z.number().int().min(1).max(10), entry: num.positive(), stop: num.positive().nullable(), target: num.positive().nullable(), qty: num.positive(),
    notional: num.positive(), margin: num.positive(), risk: num.nonnegative(), leverage: z.number().int().min(1).max(125), liquidation: num,
    notes: z.array(z.string().max(120)).max(10), entry_order_id: z.string().max(80), stop_order_id: z.string().max(80), fees: num.nonnegative(),
    opened_at: z.string().datetime() }).optional(),
});
export const botCloseSchema = z.object({
  trade_id: z.number().int().positive(), exit: num.positive(), gross: num, fees: num.nonnegative(), funding: num, net: num,
  reason: z.enum(["Stop loss", "Take profit", "Emergency close", "Manual close", "Liquidation", "Opposite signal"]), closed_at: z.string().datetime(),
});
export const botAlertSchema = z.object({ kind: z.string().max(40), detail: z.string().max(600), event_id: z.string().max(120), notify: z.boolean() });
export const botCommitSchema = z.object({
  instance_id: z.string().uuid(), mode,
  signals: z.array(botSignalSchema).max(200).default([]), closes: z.array(botCloseSchema).max(20).default([]),
  alerts: z.array(botAlertSchema).max(50).default([]),
  snapshot: z.object({ reason: z.string().max(80) }).optional(),
  scanner: z.object({ status: z.enum(["STARTING", "SCANNING", "WAITING", "ERROR"]), last_scan_at: z.string().datetime().nullable(),
    last_bar_close: z.string().datetime().nullable(), scanned: z.number().int().min(0), failed: z.number().int().min(0),
    scan_ms: z.number().int().min(0).nullable(), error: z.string().max(400).nullable() }).optional(),
  /** Plan-17: real Binance Futures wallet (source of truth for the balance) and the service's own key check + outbound IP. */
  wallet: z.object({ balance: num.nonnegative(), available: num }).optional(),
  link: z.object({ ok: z.boolean(), checkedAt: z.string().datetime(), futuresEnabled: z.boolean().nullable(), withdrawalsDisabled: z.boolean().nullable(),
    canTrade: z.boolean().nullable(), walletBalance: num.nullable(), availableBalance: num.nullable(), openPositions: z.number().int().nullable(),
    error: z.string().max(300).nullable(), ipRestricted: z.boolean().nullable().optional(), oneWayMode: z.boolean().nullable().optional(),
    checkedFrom: z.string().max(60).nullable().optional() }).optional(),
  symbols: z.array(z.object({ symbol: z.string().max(30), requested: z.string().max(30), supported: z.boolean(), reason: z.string().max(200).nullable(),
    tick: num.nullable(), step: num.nullable(), min_qty: num.nullable(), max_qty: num.nullable(), min_notional: num.nullable() })).max(300).optional(),
});
export type BotCommit = z.infer<typeof botCommitSchema>;
export type BotSignalRow = z.infer<typeof botSignalSchema>;
export type BotClose = z.infer<typeof botCloseSchema>;

export interface BotStateResponse {
  settings: { mode: "PAPER" | "REAL"; trading_enabled: boolean; emergency_stop: boolean; real_authorized_at: string | null; risk_pct: number; leverage: number;
    max_slots: number; max_open_risk_pct: number; max_notional: number; min_qty_max_risk_pct: number; drawdown_reduce_pct: number; drawdown_halt_pct: number };
  account: { realized_balance: number; peak_balance: number; consecutive_losses: number };
  open: { id: number; signal_id: string; slot: number; symbol: string; direction: "LONG" | "SHORT"; entry_price: number; stop_price: number | null;
    target_price: number | null; qty: number; margin: number; risk_amount: number; fees: number; leverage: number | null; entry_order_id: string | null; opened_at: string }[];
  last_bar_close: string | null;
}

/** Real orders are allowed only while the owner's switch is ON with recorded authorization and Emergency STOP is off. */
export function isLiveOn(st: Pick<BotStateResponse, "settings">): boolean {
  const s = st.settings;
  return s.mode === "REAL" && s.trading_enabled && !!s.real_authorized_at && !s.emergency_stop;
}
