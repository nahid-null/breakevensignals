// Server-only persistence for the futures bot. Formats Telegram receipts and calls the atomic bot_commit.
import type { Json } from "@/integrations/supabase/types";
import { botCommitSchema, type BotStateResponse } from "./protocol";
import { closeReceipt, notExecutedAlert, openReceipt } from "./messages";

async function db() { return (await import("@/integrations/supabase/client.server")).supabaseAdmin; }

export async function readBotState(): Promise<BotStateResponse> {
  const a = await db();
  const [settings, scanner] = await Promise.all([a.from("bot_settings").select("*").eq("id", 1).single(), a.from("bot_scanner").select("last_bar_close").eq("id", 1).single()]);
  if (settings.error) throw settings.error; if (scanner.error) throw scanner.error;
  const mode = settings.data.mode as "PAPER" | "REAL";
  const [account, open] = await Promise.all([a.from("bot_account").select("*").eq("mode", mode).maybeSingle(),
    a.from("bot_trades").select("id, signal_id, slot, symbol, direction, entry_price, stop_price, target_price, qty, margin, risk_amount, fees, leverage, opened_at").eq("mode", mode).eq("status", "OPEN")]);
  if (account.error) throw account.error; if (open.error) throw open.error;
  if (!account.data) throw new Error(`No ${mode} account balance recorded`);
  return { settings: settings.data as unknown as BotStateResponse["settings"], account: account.data as unknown as BotStateResponse["account"],
    open: (open.data ?? []) as unknown as BotStateResponse["open"], last_bar_close: scanner.data.last_bar_close };
}

export async function botCommit(input: unknown) {
  const p = botCommitSchema.parse(input);
  const a = await db();
  const ids = p.closes.map((c) => c.trade_id);
  const trades = ids.length ? await a.from("bot_trades").select("id, symbol, direction, slot, entry_price, mode, opened_at").in("id", ids) : { data: [], error: null };
  if (trades.error) throw trades.error;
  const byId = new Map((trades.data ?? []).map((t) => [t.id, t]));
  const payload = {
    instance_id: p.instance_id,
    signals: p.signals.map((s) => ({ ...s, message: s.trade ? openReceipt(s) : notExecutedAlert(s) })),
    closes: p.closes.map((c) => { const t = byId.get(c.trade_id); return t ? { ...c, message: closeReceipt(c, t) } : c; }),
    alerts: p.alerts.map(({ notify, ...m }) => (notify ? { ...m, message: m.detail } : m)),
    ...(p.snapshot ? { snapshot: { mode: p.mode, reason: p.snapshot.reason, slots: [] } } : {}),
    ...(p.scanner ? { scanner: p.scanner } : {}), ...(p.symbols ? { symbols: p.symbols } : {}),
  };
  const { data, error } = await a.rpc("bot_commit", { p: payload as unknown as Json });
  if (error) throw error;
  const { drainTelegram } = await import("@/lib/telegram.server");
  await drainTelegram().catch(() => undefined);
  return data as { ok: boolean; applied?: number; closed?: number; error?: string };
}
