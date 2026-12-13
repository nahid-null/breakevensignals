import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { Json } from "@/integrations/supabase/types";

async function db() { return (await import("@/integrations/supabase/client.server")).supabaseAdmin; }
function must<R>(r: { data: R; error: { message: string } | null }): R { if (r.error) throw new Error(r.error.message); return r.data; }
async function guard() { const { requireSimulatorControlAccess } = await import("./simulator-control.server"); requireSimulatorControlAccess(); }

/** Everything the bot dashboard shows. Read-only; the credential row contributes only its hint and check result. */
export const readBot = createServerFn({ method: "GET" }).handler(async () => {
  const a = await db();
  const settings = must(await a.from("bot_settings").select("*").eq("id", 1).single());
  if (!settings) throw new Error("Bot settings missing");
  const mode = settings.mode;
  const [account, scanner, symbols, open, closed, signals, cred, control, incidents] = await Promise.all([
    a.from("bot_account").select("*").eq("mode", mode).maybeSingle(),
    a.from("bot_scanner").select("*").eq("id", 1).single(),
    a.from("bot_symbols").select("symbol, requested, supported, reason").order("symbol"),
    a.from("bot_trades").select("*").eq("mode", mode).eq("status", "OPEN").order("slot"),
    a.from("bot_trades").select("*").eq("mode", mode).eq("status", "CLOSED").order("closed_at", { ascending: false }).limit(500),
    a.from("bot_signals").select("*").order("created_at", { ascending: false }).limit(200),
    a.from("bot_credentials").select("check_result, verified_at, updated_at").eq("id", 1).maybeSingle(),
    a.from("engine_control").select("lease_until, instance_id").eq("id", 1).maybeSingle(),
    a.from("bot_incidents").select("*").order("created_at", { ascending: false }).limit(30),
  ]);
  const sc = must(scanner); if (!sc) throw new Error("Bot scanner status missing");
  return { settings, account: must(account), scanner: sc, symbols: must(symbols) ?? [], open: must(open) ?? [], closed: must(closed) ?? [], signals: must(signals) ?? [],
    credentials: must(cred), keyConfigured: !!process.env["BINANCE_API_KEY"] && !!process.env["BINANCE_API_SECRET"] || !!cred.data, workerAlive: !!control.data?.lease_until && Date.parse(control.data.lease_until) > Date.now(), incidents: must(incidents) ?? [] };
});

export const setBotFlags = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ emergency_stop: z.boolean().optional(), trading_enabled: z.boolean().optional() }).parse(d))
  .handler(async ({ data }) => {
    await guard(); const a = await db();
    const patch: { emergency_stop?: boolean; trading_enabled?: boolean; updated_at: string } = { updated_at: new Date().toISOString() };
    if (data.emergency_stop !== undefined) patch.emergency_stop = data.emergency_stop;
    if (data.trading_enabled !== undefined) patch.trading_enabled = data.trading_enabled;
    must(await a.from("bot_settings").update(patch).eq("id", 1));
    if (data.emergency_stop !== undefined) {
      const msg = data.emergency_stop ? "🛑 EMERGENCY STOP turned ON from the dashboard. No new trades will open." : "▶️ Emergency STOP turned OFF from the dashboard. New signals can open trades again.";
      must(await a.from("telegram_logs").insert({ event_id: `bot-estop-${Date.now()}`, message: msg }));
      const { drainTelegram } = await import("./telegram.server"); await drainTelegram().catch(() => undefined);
    }
    return { ok: true };
  });

const keySchema = z.object({ apiKey: z.string().trim().regex(/^[A-Za-z0-9]{32,128}$/, "API key looks invalid"), apiSecret: z.string().trim().regex(/^[A-Za-z0-9]{32,128}$/, "API secret looks invalid") });

/** Saves the Binance key encrypted, then runs read-only checks (no orders). */
export const saveBinanceKeys = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => keySchema.parse(d))
  .handler(async ({ data }) => {
    await guard();
    const { encrypt, checkBinance } = await import("@/lib/futures-bot/credentials.server");
    const check = await checkBinance(data.apiKey, data.apiSecret);
    const a = await db();
    must(await a.from("bot_credentials").upsert({ id: 1, api_key_enc: encrypt(data.apiKey), api_secret_enc: encrypt(data.apiSecret), key_hint: `…${data.apiKey.slice(-4)}`,
      check_result: check as unknown as Json, verified_at: check.ok ? check.checkedAt : null, updated_at: new Date().toISOString() }));
    return check;
  });

/** Plan-17: the single real-trading switch. ON runs every pre-flight check, then records the owner's authorization; OFF stops new real orders at once
 * (open positions stay open until their coin's next signal closes them). The key itself is checked by the always-on service from its own IP. */
export const requestLiveTrading = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ on: z.boolean() }).parse(d))
  .handler(async ({ data }) => {
    await guard(); const a = await db(); const now = new Date().toISOString();
    const notify = async (id: string, msg: string) => {
      must(await a.from("telegram_logs").insert({ event_id: id, message: msg }));
      const { drainTelegram } = await import("./telegram.server"); await drainTelegram().catch(() => undefined);
    };
    if (!data.on) {
      must(await a.from("bot_settings").update({ mode: "REAL", trading_enabled: false, real_authorized_at: null, updated_at: now }).eq("id", 1));
      await notify(`bot-live-off-${Date.now()}`, "⏸️ LIVE TRADING turned OFF from the dashboard. No new real orders will be opened. A position that is already open stays open (no stop-loss/take-profit) and is closed when its coin gives the next signal.");
      return { ok: true, checks: [] as { name: string; ok: boolean; detail?: string | undefined }[] };
    }
    const { preflight } = await import("@/lib/futures-bot/preflight.server");
    const checks = await preflight();
    if (!checks.every((c) => c.ok)) return { ok: false, checks };
    must(await a.from("bot_settings").update({ mode: "REAL", trading_enabled: true, real_authorized_at: now, updated_at: now }).eq("id", 1));
    await notify(`bot-live-on-${Date.now()}`, "🔴 LIVE TRADING turned ON from the dashboard. New Sniper Hold Until Next Signal signals (spot 5m) will now place REAL orders on Binance USDT-M Futures: slot 1 BCHUSDT, slot 2 NEARUSDT, slot 3 LINKUSDT, 30% of the main balance as margin per slot, 2x isolated, no stop-loss or take-profit; each trade is closed by its coin's next signal.");
    return { ok: true, checks };
  });
