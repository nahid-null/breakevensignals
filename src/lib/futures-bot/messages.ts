// Telegram receipts for the futures bot (plain text; sent only through the existing connected bot).
import type { BotClose, BotSignalRow } from "./protocol";

const f = (v: number, d = 2) => (Math.abs(v) >= 1 ? v.toFixed(d) : Number(v.toPrecision(6)).toString());
const px = (v: number) => Number(v.toPrecision(8)).toString();
const utc = (iso: string) => iso.replace("T", " ").slice(0, 16) + " UTC";
/** Plan-34 trades carry no stop-loss or take-profit: they are held until the coin's next signal. */
const levels = (stop: number | null, target: number | null) => stop === null && target === null ? "No stop-loss / no take-profit — held until the next signal on this coin"
  : `Stop: ${stop === null ? "none" : px(stop)}  Target: ${target === null ? "none" : px(target)}`;

export function openReceipt(s: BotSignalRow): string {
  const t = s.trade!;
  return [`🟢 TRADE OPENED — ${s.mode}`, `${s.symbol} ${s.direction} · Slot ${t.slot}`, `Signal: ${utc(s.signal_time)} (5m, Sniper Hold Until Next Signal)`,
    `Entry: ${px(t.entry)}`, levels(t.stop, t.target), `Qty: ${t.qty}  Notional: $${f(t.notional)}`,
    `Leverage: ${t.leverage}x isolated  Margin: $${f(t.margin)}`, `Margin share: ${((t.margin / s.balance) * 100).toFixed(1)}% of $${f(s.balance)}`,
    `Est. liquidation: ${px(t.liquidation)}`, `Free margin after: $${f(s.free - t.margin)}`, ...(t.notes.length ? [`Notes: ${t.notes.join(", ")}`] : []),
    `Signal ID: ${s.signal_id}`].join("\n");
}

export function notExecutedAlert(s: BotSignalRow): string {
  return [`⚠️ SIGNAL NOT EXECUTED — ${s.outcome}`, `${s.symbol} ${s.direction} · ${s.mode}`, `Signal: ${utc(s.signal_time)}`,
    `Entry: ${px(s.entry)}`, levels(s.stop, s.target), `Reason: ${s.skip_reason ?? "Unknown"}`,
    `Balance: $${f(s.balance)}  Open trades: ${s.open_trades}  Free margin: $${f(s.free)}`, `Signal ID: ${s.signal_id}`].join("\n");
}

export function closeReceipt(c: BotClose, t: { symbol: string; direction: string; slot: number; entry_price: number; mode: string; opened_at: string }): string {
  const icon = c.net >= 0 ? "✅" : "🔴";
  return [`${icon} TRADE CLOSED — ${t.mode}`, `${t.symbol} ${t.direction} · Slot ${t.slot} released`, `Reason: ${c.reason}`,
    `Entry: ${px(t.entry_price)}  Exit: ${px(c.exit)}`, `Gross: $${f(c.gross)}  Fees: $${f(c.fees)}  Funding: $${f(c.funding)}`,
    `Net result: ${c.net >= 0 ? "+" : ""}$${f(c.net)}`, `Opened ${utc(t.opened_at)} · Closed ${utc(c.closed_at)}`,
    `Balance now: ${"$"}{BALANCE}`].join("\n");
}
