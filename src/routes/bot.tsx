import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { readBot, requestLiveTrading, saveBinanceKeys, setBotFlags } from "@/lib/bot.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { HOLD_SLOTS } from "@/lib/futures-bot/symbols";

export const Route = createFileRoute("/bot")({
  head: () => ({ meta: [
    { title: "Futures Bot — NAHID Signal Terminal" },
    { name: "description", content: "Binance Futures bot using Sniper Hold Until Next Signal on spot 5m candles: BCH, NEAR and LINK, one slot each, 30% margin at 2x isolated." },
    { property: "og:title", content: "Sniper Hold Until Next Signal — NAHID Futures Bot" },
    { property: "og:description", content: "Spot 5m Sniper signals held until the next signal, with real Binance Futures execution." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: BotPage,
});

const usd = (n: unknown) => `$${Number(n ?? 0).toFixed(2)}`;
const signed = (n: unknown) => `${Number(n) >= 0 ? "+" : "−"}$${Math.abs(Number(n ?? 0)).toFixed(2)}`;
const tone = (n: unknown) => (Number(n) > 0 ? "text-long" : Number(n) < 0 ? "text-short" : "text-muted-foreground");
const time = (s: string | null | undefined) => (s ? new Date(s).toISOString().replace("T", " ").slice(0, 16) + " UTC" : "—");
const px = (n: unknown) => (n === null || n === undefined ? "—" : Number(Number(n).toPrecision(8)).toString());
const slotCoin = (n: number) => Object.entries(HOLD_SLOTS).find(([, v]) => v === n)?.[0] ?? null;

function Card({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return <section className={cn("rounded-md border border-border bg-card p-4", className)}><h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{title}</h2>{children}</section>;
}
function Stat({ label, value, className }: { label: string; value: React.ReactNode; className?: string }) {
  return <div className="min-w-0"><div className="text-[11px] uppercase text-muted-foreground">{label}</div><div className={cn("truncate font-mono text-lg", className)}>{value}</div></div>;
}

function BotPage() {
  const qc = useQueryClient();
  const read = useServerFn(readBot);
  const q = useQuery({ queryKey: ["bot"], queryFn: () => read(), refetchInterval: 15_000 });
  const flags = useMutation({ mutationFn: useServerFn(setBotFlags), onSuccess: () => qc.invalidateQueries({ queryKey: ["bot"] }), onError: (e) => toast.error(e.message) });
  const saveKeys = useMutation({ mutationFn: useServerFn(saveBinanceKeys), onSuccess: (r: { ok: boolean; error?: string | null }) => { qc.invalidateQueries({ queryKey: ["bot"] }); r.ok ? toast.success("Binance key saved and verified") : toast.error(`Key saved, but check failed: ${r.error}`); }, onError: (e) => toast.error(e.message) });
  const live = useMutation({ mutationFn: useServerFn(requestLiveTrading), onSuccess: (r: { ok: boolean; checks: { name: string; ok: boolean; detail?: string | undefined }[] }) => { qc.invalidateQueries({ queryKey: ["bot"] }); if (!r.ok) toast.error("Live Trading stays OFF — see the failed checks"); }, onError: (e) => toast.error(e.message) });
  const [apiKey, setApiKey] = useState(""); const [apiSecret, setApiSecret] = useState("");

  if (q.isLoading) return <p className="p-6 text-sm text-muted-foreground">Loading bot…</p>;
  if (q.error || !q.data) return <p className="p-6 text-sm text-short">Could not load the bot: {q.error?.message}</p>;
  const d = q.data; const s = d.settings; const a = d.account;
  const locked = d.open.reduce((x, t) => x + Number(t.margin), 0);
  const openRisk = d.open.reduce((x, t) => x + Number(t.risk_amount), 0);
  const bal = Number(a?.realized_balance ?? 0); const peak = Number(a?.peak_balance ?? 0);
  const dd = peak > 0 ? (peak - bal) / peak : 0;
  const wins = d.closed.filter((t) => Number(t.net_pnl) > 0).length;
  const months = Object.entries(d.closed.reduce<Record<string, { n: number; w: number; net: number }>>((m, t) => {
    const k = (t.closed_at ?? "").slice(0, 7); const r = (m[k] ??= { n: 0, w: 0, net: 0 }); r.n++; if (Number(t.net_pnl) > 0) r.w++; r.net += Number(t.net_pnl); return m; }, {}));
  const unsupported = d.symbols.filter((x) => !x.supported);
  const check = d.credentials?.check_result as { ok?: boolean; error?: string | null; walletBalance?: number | null; futuresEnabled?: boolean | null; withdrawalsDisabled?: boolean | null;
    ipRestricted?: boolean | null; oneWayMode?: boolean | null; checkedFrom?: string | null; checkedAt?: string } | null;
  const liveOn = s.mode === "REAL" && s.trading_enabled && !!s.real_authorized_at;
  const scanFresh = !!d.scanner.last_scan_at && Date.now() - Date.parse(d.scanner.last_scan_at) < 20 * 60_000;

  return (
    <div className="space-y-4 p-4 md:p-6">
      <header className="grid grid-cols-1 items-center gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
        <div className="min-w-0"><h1 className="text-xl font-semibold">Binance Futures Bot</h1>
          <p className="text-xs text-muted-foreground">Sniper Hold Until Next Signal · Spot 5m · 12h open/close · no stop-loss / take-profit · {d.symbols.filter((x) => x.supported).map((x) => x.symbol).join(", ") || "BCHUSDT, NEARUSDT, LINKUSDT"}</p></div>
        <span className={cn("justify-self-start rounded px-2 py-1 font-mono text-xs sm:justify-self-end", liveOn ? "bg-short/20 text-short" : "bg-waiting/20 text-waiting")}>{liveOn ? "LIVE TRADING ON" : "LIVE TRADING OFF"}</span>
      </header>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card title="Account" className="lg:col-span-2">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Stat label="Binance wallet" value={usd(bal)} />
            <Stat label="Locked margin" value={usd(locked)} />
            <Stat label="Free margin" value={usd(bal - locked)} />
            <Stat label="Open risk" value={`${usd(openRisk)} (${bal ? ((openRisk / bal) * 100).toFixed(1) : 0}%)`} />
            <Stat label="Peak balance" value={usd(peak)} />
            <Stat label="Drawdown" value={`${(dd * 100).toFixed(1)}%`} className={dd >= 0.1 ? "text-short" : ""} />
            <Stat label="Margin per slot" value={`${(Number(s.risk_pct) * 100).toFixed(0)}% · ${s.leverage}x`} />
            <Stat label="Closed trades" value={`${d.closed.length} (${wins} won)`} />
          </div>
          <p className="mt-3 text-xs text-muted-foreground">Each slot trades one coin with {(Number(s.risk_pct) * 100).toFixed(0)}% of the main balance as margin at {s.leverage}x isolated. A trade stays open until its coin gives the next signal, which closes it and opens the new one. Signals use Binance spot 5m candles; real orders fill at Binance Futures prices.</p>
        </Card>
        <Card title="Controls">
          <div className="space-y-3">
            <Button variant={s.emergency_stop ? "default" : "destructive"} className="w-full" disabled={flags.isPending} onClick={() => flags.mutate({ data: { emergency_stop: !s.emergency_stop } })}>
              {s.emergency_stop ? "Turn off Emergency STOP" : "EMERGENCY STOP"}</Button>
            <p className="text-xs text-muted-foreground">{s.emergency_stop ? "STOP is on: new signals are recorded but no trades open." : "STOP blocks new trades at once. Scanning continues."}</p>
            <div className="border-t border-border pt-3">
              <div className="mb-2 text-sm">Live Trading: <b className={liveOn ? "text-short" : "text-waiting"}>{liveOn ? "ON — real orders" : "OFF"}</b></div>
              <Button variant={liveOn ? "outline" : "destructive"} className="w-full" disabled={live.isPending}
                onClick={() => { if (!liveOn && !window.confirm("Turn Live Trading ON? New signals will place REAL orders with your Binance money.")) return; live.mutate({ data: { on: !liveOn } }); }}>
                {liveOn ? "Turn Live Trading OFF" : "Turn Live Trading ON"}</Button>
              <p className="mt-2 text-xs text-muted-foreground">{liveOn ? "OFF stops new real orders at once. A position already open stays open until its coin's next signal closes it." : "ON runs the safety checks first. Until then signals are recorded and sent to Telegram, but no orders are placed."}</p>
              {live.data && !live.data.ok && live.data.checks.length > 0 && (
                <ul className="mt-2 space-y-1 text-xs">{live.data.checks.map((c) => <li key={c.name} className={c.ok ? "text-long" : "text-short"}>{c.ok ? "✓" : "✗"} {c.name}{c.detail ? ` — ${c.detail}` : ""}</li>)}
                  <li className="text-muted-foreground">Live Trading stays OFF until every check passes.</li></ul>)}
            </div>
          </div>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Scanner">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Stat label="Always-on service" value={d.workerAlive ? "Running" : "Not running"} className={d.workerAlive ? "text-long" : "text-short"} />
            <Stat label="Status" value={d.scanner.status} className={d.scanner.status === "ERROR" ? "text-short" : scanFresh ? "text-long" : "text-waiting"} />
            <Stat label="Last bar scanned" value={time(d.scanner.last_bar_close)} className="text-sm" />
            <Stat label="Coins checked" value={`${d.scanner.scanned}${d.scanner.failed ? ` (${d.scanner.failed} failed)` : ""}`} />
            <Stat label="Scan time" value={d.scanner.scan_ms ? `${Math.round(d.scanner.scan_ms / 1000)}s` : "—"} />
            <Stat label="Last scan" value={time(d.scanner.last_scan_at)} className="text-sm" />
          </div>
          {d.scanner.error && <p className="mt-2 text-xs text-short">{d.scanner.error}</p>}
          {unsupported.length > 0 && <div className="mt-3 text-xs"><div className="mb-1 text-muted-foreground">Not scanned ({unsupported.length}):</div>
            {unsupported.map((x) => <div key={x.symbol}><span className="font-mono">{x.requested}</span> — {x.reason}</div>)}</div>}
        </Card>
        <Card title="Binance connection">
          <div className="mb-3 text-sm">
            {d.keyConfigured ? <>Binance key stored privately · {!d.credentials?.check_result ? <span className="text-muted-foreground">not checked yet</span> : check?.ok ? <span className="text-long">verified {time(d.credentials.verified_at)}</span> : <span className="text-short">{check?.error ?? "not verified"}</span>}
              {check?.walletBalance != null && <> · Futures wallet {usd(check.walletBalance)}</>}</> : <span className="text-muted-foreground">No Binance key saved.</span>}
          </div>
          {d.keyConfigured ? <div className="space-y-2 text-xs">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <Stat label="Futures" value={check?.futuresEnabled == null ? "—" : check.futuresEnabled ? "On" : "Off"} className={check?.futuresEnabled ? "text-long text-sm" : "text-short text-sm"} />
              <Stat label="Withdrawals" value={check?.withdrawalsDisabled == null ? "—" : check.withdrawalsDisabled ? "Off" : "On"} className={check?.withdrawalsDisabled ? "text-long text-sm" : "text-short text-sm"} />
              <Stat label="Trusted IPs only" value={check?.ipRestricted == null ? "—" : check.ipRestricted ? "Yes" : "No"} className="text-sm" />
              <Stat label="Position mode" value={check?.oneWayMode == null ? "—" : check.oneWayMode ? "One-way" : "Hedge"} className={check?.oneWayMode === false ? "text-short text-sm" : "text-sm"} />
            </div>
            <div className="rounded border border-border p-2">
              <div className="text-muted-foreground">Always-on service IP (what Binance sees)</div>
              <div className="font-mono text-base">{check?.checkedFrom ?? "not reported yet"}</div>
              <p className="mt-1 text-muted-foreground">If your key uses "Restrict access to trusted IPs only", this IP must be on the list. Your home Wi-Fi IP alone is not enough — the bot trades from this server. This IP is re-read every 2 minutes, so after a Railway redeploy the new IP appears here within about 2 minutes — then update it on your Binance key.</p>
            </div>
            <p className="text-muted-foreground">Checked automatically every 2 minutes from the always-on service{check?.checkedAt ? ` · last ${time(check.checkedAt)}` : ""}. The key is never shown on this site; checks place no orders.</p>
          </div> : <form className="space-y-2" onSubmit={(e) => { e.preventDefault(); saveKeys.mutate({ data: { apiKey, apiSecret } }, { onSettled: () => { setApiKey(""); setApiSecret(""); } }); }}>
            <label className="block text-xs" htmlFor="bk">Binance API Key</label>
            <Input id="bk" autoComplete="off" value={apiKey} onChange={(e) => setApiKey(e.target.value)} placeholder="Paste API Key" />
            <label className="block text-xs" htmlFor="bs">Binance API Secret</label>
            <Input id="bs" type="password" autoComplete="off" value={apiSecret} onChange={(e) => setApiSecret(e.target.value)} placeholder="Paste API Secret" />
            <div className="flex flex-wrap gap-2">
              <Button type="submit" disabled={saveKeys.isPending || !apiKey || !apiSecret}>Save & verify key</Button>
            </div>
            <p className="text-xs text-muted-foreground">Turn on Futures and turn off Withdrawals for this key on Binance. The key is encrypted and never shown again. Checking it places no orders.</p>
          </form>}
        </Card>
      </div>

      <Card title={`Slots (${s.max_slots})`}>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {Array.from({ length: s.max_slots }, (_, i) => i + 1).map((n) => { const t = d.open.find((x) => x.slot === n);
            return <div key={n} className={cn("rounded border p-2 text-xs", t ? (t.direction === "LONG" ? "border-long/50" : "border-short/50") : "border-border text-muted-foreground")}>
              <div className="font-semibold">Slot {n}{slotCoin(n) ? ` · ${slotCoin(n)}` : ""}</div>{t ? <><div className={t.direction === "LONG" ? "text-long" : "text-short"}>{t.symbol} {t.direction}</div><div>Margin {usd(t.margin)} · {t.leverage ?? "—"}x</div></> : <div>Free</div>}</div>; })}
        </div>
      </Card>

      <Card title="Open positions">
        {d.open.length === 0 ? <p className="text-sm text-muted-foreground">No open positions.</p> :
          <div className="overflow-x-auto"><table className="w-full text-xs"><thead className="text-left text-muted-foreground"><tr><th>Slot</th><th>Coin</th><th>Side</th><th>Entry</th><th>Stop</th><th>Target</th><th>Qty</th><th>Lev</th><th>Margin</th><th>Risk</th><th>Liq.</th><th>Opened</th></tr></thead>
            <tbody>{d.open.map((t) => <tr key={t.id} className="border-t border-border font-mono"><td>{t.slot}</td><td>{t.symbol}</td><td className={t.direction === "LONG" ? "text-long" : "text-short"}>{t.direction}</td><td>{px(t.entry_price)}</td><td>{px(t.stop_price)}</td><td>{px(t.target_price)}</td><td>{Number(t.qty)}</td><td>{t.leverage}x</td><td>{usd(t.margin)}</td><td>{usd(t.risk_amount)}</td><td>{t.liquidation_price ? px(t.liquidation_price) : "—"}</td><td>{time(t.opened_at)}</td></tr>)}</tbody></table></div>}
      </Card>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card title="Trade history" className="lg:col-span-2">
          {d.closed.length === 0 ? <p className="text-sm text-muted-foreground">No closed trades yet.</p> :
            <div className="max-h-96 overflow-auto"><table className="w-full text-xs"><thead className="text-left text-muted-foreground"><tr><th>Closed</th><th>Coin</th><th>Side</th><th>Entry</th><th>Exit</th><th>Reason</th><th>Fees</th><th>Net</th><th>Balance</th></tr></thead>
              <tbody>{d.closed.map((t) => <tr key={t.id} className="border-t border-border font-mono"><td>{time(t.closed_at)}</td><td>{t.symbol}</td><td className={t.direction === "LONG" ? "text-long" : "text-short"}>{t.direction}</td><td>{px(t.entry_price)}</td><td>{px(t.exit_price)}</td><td>{t.close_reason}</td><td>{usd(t.fees)}</td><td className={tone(t.net_pnl)}>{signed(t.net_pnl)}</td><td>{usd(t.balance_after)}</td></tr>)}</tbody></table></div>}
        </Card>
        <Card title="Monthly report">
          {months.length === 0 ? <p className="text-sm text-muted-foreground">No closed trades yet.</p> :
            <table className="w-full text-xs"><thead className="text-left text-muted-foreground"><tr><th>Month</th><th>Trades</th><th>Win rate</th><th>Net</th></tr></thead>
              <tbody>{months.map(([m, r]) => <tr key={m} className="border-t border-border font-mono"><td>{m}</td><td>{r.n}</td><td>{((r.w / r.n) * 100).toFixed(0)}%</td><td className={tone(r.net)}>{signed(r.net)}</td></tr>)}</tbody></table>}
        </Card>
      </div>

      <Card title="Signal log (every signal and its outcome)">
        {d.signals.length === 0 ? <p className="text-sm text-muted-foreground">No signals yet. The first scan runs at the next closed 5-minute bar.</p> :
          <div className="max-h-96 overflow-auto"><table className="w-full text-xs"><thead className="text-left text-muted-foreground"><tr><th>Signal time</th><th>Coin</th><th>Side</th><th>Entry</th><th>Stop</th><th>Outcome</th><th>Reason</th></tr></thead>
            <tbody>{d.signals.map((x) => <tr key={x.id} className="border-t border-border font-mono"><td>{time(x.signal_time)}</td><td>{x.symbol}</td><td className={x.direction === "LONG" ? "text-long" : "text-short"}>{x.direction}</td><td>{px(x.entry_price)}</td><td>{px(x.stop_price)}</td>
              <td className={x.outcome === "Executed" ? "text-long" : x.outcome ? "text-waiting" : "text-muted-foreground"}>{x.outcome ?? x.result}</td><td className="font-sans">{x.skip_reason ?? ""}</td></tr>)}</tbody></table></div>}
      </Card>

      {d.incidents.length > 0 && <Card title="Alerts & incidents">
        <ul className="space-y-1 text-xs">{d.incidents.map((i) => <li key={i.id}><span className="text-muted-foreground">{time(i.created_at)}</span> · <b>{i.kind}</b> · <span className="whitespace-pre-line">{i.detail}</span></li>)}</ul></Card>}
    </div>
  );
}
