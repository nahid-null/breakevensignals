// Pre-flight checks before Live Trading may be switched on. All must pass; nothing here places orders.
export async function preflight(): Promise<{ name: string; ok: boolean; detail?: string | undefined }[]> {
  const { supabaseAdmin: a } = await import("@/integrations/supabase/client.server");
  const [cred, scanner, control, settings] = await Promise.all([
    a.from("bot_credentials").select("check_result, verified_at").eq("id", 1).maybeSingle(),
    a.from("bot_scanner").select("status, last_scan_at, failed").eq("id", 1).single(),
    a.from("engine_control").select("lease_until").eq("id", 1).maybeSingle(),
    a.from("bot_settings").select("emergency_stop").eq("id", 1).single(),
  ]);
  const check = (cred.data?.check_result ?? null) as { ok?: boolean; error?: string } | null;
  const fresh = !!scanner.data?.last_scan_at && Date.now() - Date.parse(scanner.data.last_scan_at) < 20 * 60_000;
  return [
    { name: "Binance key saved and verified (Futures on, withdrawals off)", ok: !!cred.data?.verified_at && check?.ok === true, detail: check?.error ?? undefined },
    { name: "Always-on service running", ok: !!control.data?.lease_until && Date.parse(control.data.lease_until) > Date.now() },
    { name: "Scanner completed a 15m scan in the last 20 minutes", ok: fresh },
    { name: "Emergency STOP is off", ok: settings.data?.emergency_stop === false },
    { name: "Real order execution enabled in the always-on service", ok: false, detail: "Not switched on in this release; paper trading only" },
  ];
}
