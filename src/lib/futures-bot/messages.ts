// Telegram receipts for the futures bot (plain text; sent only through the existing connected bot).
import type { BotClose, BotSignalRow } from "./protocol";

const f = (v: number, d = 2) => (Math.abs(v) >= 1 ? v.toFixed(d) : Number(v.toPrecision(6)).toString());
const px = (v: number) => Number(v.toPrecision(8)).toString();
const utc = (iso: string) => iso.replace("T", " ").slice(0, 16) + " UTC";

export function openReceipt(s: BotSignalRow): string {
  const t = s.trade!;
  return [`🟢 TRADE OPENED — ${s.mode}`, `${s.symbol} ${s.direction} · Slot ${t.slot}/10`, `Signal: ${utc(s.signal_time)} (15m, latest indicator)`,
    `Entry: ${px(t.entry)}  Stop: ${px(t.stop)}  Target: ${px(t.target)}`, `Qty: ${t.qty}  Notional: $${f(t.notional)}`,
    `Leverage: ${t.leverage}x isolated  Margin: $${f(t.margin)}`, `Risk: $${f(t.risk)} (${((t.risk / s.balance) * 100).toFixed(2)}% of $${f(s.balance)})`,
    `Est. liquidation: ${px(t.liquidation)}`, `Free margin after: $${f(s.free - t.margin)}`, ...(t.notes.length ? [`Notes: ${t.notes.join(", ")}`] : []),
    `Signal ID: ${s.signal_id}`].join("\n");
}

export function notExecutedAlert(s: BotSignalRow): string {
  return [`⚠️ SIGNAL NOT EXECUTED — ${s.outcome}`, `${s.symbol} ${s.direction} · ${s.mode}`, `Signal: ${utc(s.signal_time)}`,
    `Entry: ${px(s.entry)}  Stop: ${px(s.stop)}  Target: ${px(s.target)}`, `Reason: ${s.skip_reason ?? "Unknown"}`,
    `Balance: $${f(s.balance)}  Open trades: ${s.open_trades}  Free margin: $${f(s.free)}`, `Signal ID: ${s.signal_id}`].join("\n");
}

export function closeReceipt(c: BotClose, t: { symbol: string; direction: string; slot: number; entry_price: number; mode: string; opened_at: string }): string {
  const icon = c.net >= 0 ? "✅" : "🔴";
  return [`${icon} TRADE CLOSED — ${t.mode}`, `${t.symbol} ${t.direction} · Slot ${t.slot} released`, `Reason: ${c.reason}`,
    `Entry: ${px(t.entry_price)}  Exit: ${px(c.exit)}`, `Gross: $${f(c.gross)}  Fees: $${f(c.fees)}  Funding: $${f(c.funding)}`,
    `Net result: ${c.net >= 0 ? "+" : ""}$${f(c.net)}`, `Opened ${utc(t.opened_at)} · Closed ${utc(c.closed_at)}`,
    `Balance now: ${"$"}{BALANCE}`].join("\n");
}
