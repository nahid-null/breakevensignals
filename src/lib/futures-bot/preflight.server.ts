// Pre-flight checks before Live Trading may be switched on. All must pass; nothing here places orders.
// Plan-17: the key check comes from the always-on service, because the owner's key only accepts requests from trusted IPs.
export async function preflight(): Promise<{ name: string; ok: boolean; detail?: string | undefined }[]> {
  const { supabaseAdmin: a } = await import("@/integrations/supabase/client.server");
  const [cred, scanner, control, settings] = await Promise.all([
    a.from("bot_credentials").select("check_result, verified_at").eq("id", 1).maybeSingle(),
    a.from("bot_scanner").select("status, last_scan_at, failed").eq("id", 1).single(),
    a.from("engine_control").select("lease_until").eq("id", 1).maybeSingle(),
    a.from("bot_settings").select("emergency_stop").eq("id", 1).single(),
  ]);
  const check = (cred.data?.check_result ?? null) as { ok?: boolean; error?: string | null; checkedAt?: string; walletBalance?: number | null } | null;
  const recent = !!check?.checkedAt && Date.now() - Date.parse(check.checkedAt) < 10 * 60_000;
  const fresh = !!scanner.data?.last_scan_at && Date.now() - Date.parse(scanner.data.last_scan_at) < 20 * 60_000;
  return [
    { name: "Binance key checked by the always-on service in the last 10 minutes (Futures on, withdrawals off, One-way mode)", ok: recent && check?.ok === true,
      detail: !check ? "Not checked yet" : !recent ? "Last check is too old" : check.error ?? undefined },
    { name: "Binance Futures wallet has USDT", ok: Number(check?.walletBalance ?? 0) > 0 },
    { name: "Always-on service running", ok: !!control.data?.lease_until && Date.parse(control.data.lease_until) > Date.now() },
    { name: "Scanner completed a 15m scan in the last 20 minutes", ok: fresh },
    { name: "Emergency STOP is off", ok: settings.data?.emergency_stop === false },
  ];
}
