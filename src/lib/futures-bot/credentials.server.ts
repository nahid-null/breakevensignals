// Binance API credentials: AES-256-GCM encrypted at rest with BOT_CREDENTIALS_KEY; never returned to the browser.
import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes } from "node:crypto";

function key() {
  const k = process.env["BOT_CREDENTIALS_KEY"];
  if (!k || k.length < 32) throw new Error("Credential encryption key is not configured");
  return createHash("sha256").update(k).digest();
}
export function encrypt(plain: string): string {
  const iv = randomBytes(12); const c = createCipheriv("aes-256-gcm", key(), iv);
  const body = Buffer.concat([c.update(plain, "utf8"), c.final()]);
  return [iv, c.getAuthTag(), body].map((b) => b.toString("base64")).join(".");
}
export function decrypt(enc: string): string {
  const [iv, tag, body] = enc.split(".").map((p) => Buffer.from(p, "base64"));
  const d = createDecipheriv("aes-256-gcm", key(), iv!); d.setAuthTag(tag!);
  return Buffer.concat([d.update(body!), d.final()]).toString("utf8");
}

async function signed(base: string, path: string, apiKey: string, secret: string) {
  const q = new URLSearchParams({ recvWindow: "5000", timestamp: String(Date.now()) });
  q.set("signature", createHmac("sha256", secret).update(q.toString()).digest("hex"));
  const r = await fetch(`${base}${path}?${q}`, { headers: { "X-MBX-APIKEY": apiKey }, signal: AbortSignal.timeout(10_000) });
  const body = (await r.json().catch(() => ({}))) as Record<string, unknown>;
  if (!r.ok) throw new Error(`Binance ${r.status}: ${String(body["msg"] ?? "request failed")}`);
  return body;
}

export interface ConnectionCheck { ok: boolean; checkedAt: string; futuresEnabled: boolean | null; withdrawalsDisabled: boolean | null;
  canTrade: boolean | null; walletBalance: number | null; availableBalance: number | null; openPositions: number | null; error: string | null }

/** Read-only checks: account, permissions and balances. Places no orders. */
export async function checkBinance(apiKey: string, secret: string): Promise<ConnectionCheck> {
  const out: ConnectionCheck = { ok: false, checkedAt: new Date().toISOString(), futuresEnabled: null, withdrawalsDisabled: null, canTrade: null,
    walletBalance: null, availableBalance: null, openPositions: null, error: null };
  try {
    const acct = await signed("https://fapi.binance.com", "/fapi/v2/account", apiKey, secret);
    out.canTrade = acct["canTrade"] === true;
    const usdt = (acct["assets"] as { asset: string; walletBalance: string; availableBalance: string }[] | undefined)?.find((a) => a.asset === "USDT");
    out.walletBalance = usdt ? Number(usdt.walletBalance) : 0; out.availableBalance = usdt ? Number(usdt.availableBalance) : 0;
    out.openPositions = ((acct["positions"] as { positionAmt: string }[] | undefined) ?? []).filter((p) => Number(p.positionAmt) !== 0).length;
    const r = await signed("https://api.binance.com", "/sapi/v1/account/apiRestrictions", apiKey, secret);
    out.futuresEnabled = r["enableFutures"] === true; out.withdrawalsDisabled = r["enableWithdrawals"] === false;
    out.ok = out.canTrade && out.futuresEnabled && out.withdrawalsDisabled;
    if (!out.ok) out.error = !out.futuresEnabled ? "Futures permission is not enabled on this key" : !out.withdrawalsDisabled ? "Withdrawals are enabled on this key — turn them off" : "Account cannot trade";
  } catch (e) { out.error = e instanceof Error ? e.message.slice(0, 300) : "Connection failed"; }
  return out;
}
