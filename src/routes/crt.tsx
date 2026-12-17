import type * as React from "react";
import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { readCrt } from "@/lib/crt.functions";
import { cn } from "@/lib/utils";

const COINS = ["NEARUSDT", "LINKUSDT"] as const, STATUSES = ["TP HIT", "SL HIT", "ACTIVE", "MISSED ENTRY", "INVALIDATED", "AMBIGUOUS"] as const, SIDES = ["LONG", "SHORT"] as const, WINDOWS = ["PRIORITY", "OUTSIDE"] as const;
type Search = { month?: string; coin?: (typeof COINS)[number]; status?: (typeof STATUSES)[number]; side?: (typeof SIDES)[number]; window?: (typeof WINDOWS)[number]; q?: string; page?: number };
function validate(s: Record<string, unknown>): Search {
  const out: Search = {}, month = s["month"], q = s["q"], page = Number(s["page"]);
  if (typeof month === "string" && /^\d{4}-\d{2}$/.test(month)) out.month = month;
  const c = COINS.find((x) => x === s["coin"]), st = STATUSES.find((x) => x === s["status"]), sd = SIDES.find((x) => x === s["side"]), w = WINDOWS.find((x) => x === s["window"]);
  if (c) out.coin = c; if (st) out.status = st; if (sd) out.side = sd; if (w) out.window = w;
  if (typeof q === "string" && q.trim()) out.q = q.trim().slice(0, 40);
  if (Number.isInteger(page) && page > 1) out.page = page;
  return out;
}

export const Route = createFileRoute("/crt")({
  validateSearch: validate,
  head: () => ({ meta: [
    { title: "CRT + CISD Backtest — NAHID Signal Terminal" },
    { name: "description", content: "Historical backtest of the ICT Candle Range Theory + CISD strategy with a fixed 1:3 Take Profit on NEARUSDT and LINKUSDT for June and July 2026: signals, TP and SL hits, missed entries, rejected setups and costs. No trades are placed." },
    { property: "og:title", content: "ICT CRT + CISD — fixed 1:3 backtest" },
    { property: "og:description", content: "21:00–01:00 UTC range, 3-minute liquidity sweep, body-close CISD and every signal's real outcome. Reports only." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: CrtPage,
});

type Stats = { total: number; long: number; short: number; reached: number; filled: number; tp: number; sl: number; active: number; missed: number; invalidated: number; ambiguous: number; win_rate: number | null;
  gross_r: number; net_r: number; net_pct: number; cost_r: number; avg_r: number | null; avg_win_r: number | null; avg_loss_r: number | null; avg_duration_min: number | null; max_consecutive_losses: number; max_drawdown_r: number };
type Count = { reason: string; n: number };
type Funnel = { crt_ranges: number; setups_evaluated: number; signals: number; rejected_setups: number; skip_reasons: Count[]; rejected_priority: number; priority_signals: number; outside_signals: number; news_signals: number; aligned_5m: number; reference_updated: number };
type Named = { name: string; stats: Stats };
type Rules = { refLookback: number; cisdBars: number; dispLen: number; dispMult: number; dispShare: number; bprLookback: number; ote: number; bufferPct: number; minRiskPct: number; maxRiskPct: number; rr: number; maker: number; taker: number; slip: number };
type Summary = { fixed_rr: number; fixed_rr_exact: number; audit_passed: number; from: number; to: number; combined: Stats; funnel: Funnel; sides: Named[]; windows: Named[]; pd_kinds: Named[]; alignment: Named[]; rules: Rules; news: { t: number; name: string }[]; two_level_minutes: number; two_level_minutes_resolved: number;
  months: { month: string; name: string; stats: Stats; funnel: Funnel; sides: Named[]; windows: Named[]; coins: { symbol: string; stats: Stats }[] }[]; per_coin: { symbol: string; stats: Stats; funnel: Funnel; sides: Named[]; windows: Named[] }[];
  coins: Record<string, { candles_in_range: number; candles_expected: number; missing_candles: number; history_from: string }> };
type Signal = { id: string; symbol: string; direction: "LONG" | "SHORT"; generated_at: string; crt_high: number; crt_low: number; sweep_side: string; sweep_price: number; sweep_at: string; reference: string; cisd_level: number; cisd_price: number; cisd_at: string; displacement: string; pd_array: string; validation: string; alignment: string; priority_window: string; news: string;
  details: Record<string, number | string>; entry: number; stop: number; target: number; rr: number; explanation: string; status: string; reached: boolean; fill_price: number | null; filled_at: string | null; exit_at: string | null; exit_price: number | null; exit_reason: string | null; gross_r: number | null; net_r: number | null; net_pct: number | null; cost_r: number | null };
type Data = { run: { id: string; summary: Summary } | null; page: number; pageSize: number; matching: number; signals: Signal[]; skips: { symbol: string; at: string; direction: string; priority_window: string; reason: string; detail: string }[] };

const px = (n: unknown) => (n === null || n === undefined || Number.isNaN(Number(n)) ? "—" : Number(Number(n).toPrecision(7)).toString());
const stamp = (t: number | string | null | undefined) => (t ? new Date(t).toISOString().slice(0, 16).replace("T", " ") : "—");
const pct = (n: number | null) => (n === null ? "—" : `${n.toFixed(1)}%`);
const rr = (n: number) => `${n > 0 ? "+" : ""}${n.toFixed(1)}R`;
const r2 = (n: number | null) => (n === null ? "—" : `${n > 0 ? "+" : ""}${n.toFixed(2)}R`);
const sign = (n: number) => (n > 0 ? "text-long" : n < 0 ? "text-short" : "");
const tone = (s: string) => (s === "TP HIT" ? "text-long" : s === "SL HIT" ? "text-short" : s === "ACTIVE" ? "text-active" : "text-waiting");
const dur = (a: string | null, b: string | null) => (a && b ? `${Math.round((Date.parse(b) - Date.parse(a)) / 60_000)} min` : "—");
const mins = (n: number | null) => (n === null ? "—" : `${Math.round(n)} min`);
const winName = (w: string) => (w === "PRIORITY" ? "Priority window 01:00–05:00 UTC" : "Outside the window (lower priority)");

function Card({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return <section className="rounded-md border border-border bg-card p-4"><div className="mb-3 flex flex-wrap items-baseline justify-between gap-2"><h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{title}</h2>{note && <span className="text-[11px] text-muted-foreground">{note}</span>}</div>{children}</section>;
}
function Stat({ label, value, className }: { label: string; value: React.ReactNode; className?: string }) {
  return <div className="min-w-0"><div className="text-[11px] uppercase text-muted-foreground">{label}</div><div className={cn("truncate font-mono text-base", className)}>{value}</div></div>;
}
function Tile({ label, value, className, big }: { label: string; value: React.ReactNode; className?: string; big?: boolean }) {
  return <div className={cn("min-w-0 rounded-md border bg-card p-3", big ? "border-active/50" : "border-border")}><div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</div><div className={cn("mt-1 truncate font-mono", big ? "text-3xl" : "text-2xl", className)}>{value}</div></div>;
}
const th = "px-2 py-1.5 text-left font-medium", td = "px-2 py-1.5 font-mono", btn = "rounded border border-border px-2 py-1 text-xs disabled:opacity-40", on = "border-active text-active";

function StatsTable({ rows }: { rows: { name: string; stats: Stats; bold?: boolean }[] }) {
  return <div className="overflow-x-auto"><table className="w-full min-w-[1320px] text-xs">
    <thead className="border-b border-border text-muted-foreground"><tr><th className={th}>Report</th><th className={th}>Signals</th><th className={th}>Long</th><th className={th}>Short</th><th className={th}>Entry reached</th><th className={th}>Entry filled</th><th className={th}>TP hit</th><th className={th}>SL hit</th><th className={th}>Missed</th><th className={th}>Invalidated</th><th className={th}>Ambiguous</th><th className={th}>Active</th><th className={th}>Win rate</th><th className={th}>Avg R / trade</th><th className={th}>Net R</th><th className={th}>Costs</th><th className={th}>Net %</th><th className={th}>Avg duration</th><th className={th}>Max losses in a row</th><th className={th}>Max drawdown</th></tr></thead>
    <tbody>{rows.map(({ name, stats: s, bold }) => (
      <tr key={name} className={cn("border-b border-border/50", bold && "font-semibold")}><td className={td}>{name}</td><td className={td}>{s.total}</td><td className={cn(td, "text-long")}>{s.long}</td><td className={cn(td, "text-short")}>{s.short}</td><td className={td}>{s.reached}</td><td className={td}>{s.filled}</td><td className={cn(td, "text-long")}>{s.tp}</td><td className={cn(td, "text-short")}>{s.sl}</td>
        <td className={td}>{s.missed}</td><td className={td}>{s.invalidated}</td><td className={td}>{s.ambiguous}</td><td className={td}>{s.active}</td><td className={td}>{pct(s.win_rate)}</td><td className={cn(td, sign(s.avg_r ?? 0))}>{r2(s.avg_r)}</td>
        <td className={cn(td, sign(s.net_r))}>{rr(s.net_r)}</td><td className={td}>{s.cost_r.toFixed(1)}R</td><td className={cn(td, sign(s.net_pct))}>{s.net_pct > 0 ? "+" : ""}{s.net_pct.toFixed(2)}%</td><td className={td}>{mins(s.avg_duration_min)}</td><td className={td}>{s.max_consecutive_losses}</td><td className={td}>{s.max_drawdown_r.toFixed(1)}R</td></tr>))}</tbody>
  </table></div>;
}
function Details({ s }: { s: Signal }) {
  const row = (label: string, value: React.ReactNode) => <div><span className="text-foreground">{label}:</span> {value}</div>;
  return <div className="mt-2 max-w-[760px] space-y-1 whitespace-normal font-sans text-[11px] text-muted-foreground">
    {row("Reason for the signal", s.explanation)}
    {row("CRT range", `High ${px(s.crt_high)}, Low ${px(s.crt_low)}`)}
    {row("Liquidity sweep", `CRT ${s.sweep_side} swept to ${px(s.sweep_price)}, 3-minute candle ${stamp(s.sweep_at)} UTC`)}
    {row("Pre-sweep reference candle", s.reference)}
    {row("CISD", `reference body-close level ${px(s.cisd_level)}; confirmed by a close at ${px(s.cisd_price)} at ${stamp(s.cisd_at)} UTC`)}
    {row("Displacement", s.displacement)}
    {row("PD Array", `${s.pd_array} — ${String(s.details["entry_zone"])}`)}
    {row("FVG / BPR validation", s.validation)}
    {row("3m / 5m alignment", s.alignment)}
    {row("Trading window", s.priority_window === "PRIORITY" ? "inside the 01:00–05:00 UTC priority window" : "outside the priority window (lower priority)")}
    {row("High-impact news", s.news)}
    {row("Entry", s.fill_price === null ? (s.reached ? "touched, but not traded through — not counted as filled" : "not reached") : `filled at ${px(s.fill_price)} at ${stamp(s.filled_at)} UTC`)}
    {s.exit_reason && row("Outcome", `${s.exit_reason}${s.exit_price !== null ? ` (exit ${px(s.exit_price)})` : ""}`)}
    {s.net_r !== null && row("Result", `${Number(s.gross_r).toFixed(2)}R before costs, modelled costs ${Number(s.cost_r).toFixed(2)}R, ${Number(s.net_r).toFixed(2)}R after costs (${Number(s.net_pct).toFixed(3)}% of price)`)}
  </div>;
}

function CrtPage() {
  const search = Route.useSearch(), navigate = Route.useNavigate(), read = useServerFn(readCrt), [text, setText] = useState(search.q ?? "");
  const q = useQuery({ queryKey: ["crt", search], queryFn: () => read({ data: search }), placeholderData: keepPreviousData });
  const set = (patch: Record<string, string | number | undefined>) => { void navigate({ to: ".", search: (prev) => validate({ ...prev, ...patch }) }); };
  const head = (
    <div>
      <h1 className="text-lg font-semibold">ICT CRT + CISD — FIXED 1:3 RRR BACKTEST</h1>
      <p className="text-sm text-muted-foreground">Candle Range Theory: the 21:00–01:00 UTC candle sets the range, a 3-minute sweep of its High or Low, a body-close CISD with displacement, then a BPR-filtered entry array. NEARUSDT and LINKUSDT (Binance USDT-M futures), all times UTC. <span className="text-foreground">Historical signals and reports only: no orders, no account, no notifications.</span></p>
    </div>
  );
  if (q.isLoading) return <div className="space-y-4">{head}<p className="text-sm text-muted-foreground">Loading the backtest report…</p></div>;
  if (q.error || !q.data) return <div className="space-y-4">{head}<p className="text-sm text-short">Could not load the backtest report: {q.error?.message}</p></div>;
  const d = q.data as Data;
  if (!d.run) return <div className="space-y-4">{head}<p className="text-sm text-muted-foreground">No backtest has been saved yet.</p></div>;
  const s = d.run.summary, fx = s.fixed_rr, c = s.combined, f = s.funnel, R = s.rules, pages = Math.max(1, Math.ceil(d.matching / d.pageSize)), pri = s.windows.find((w) => w.name === "PRIORITY")?.stats, outw = s.windows.find((w) => w.name === "OUTSIDE")?.stats;
  const period = `${stamp(s.from).slice(0, 10)} to ${stamp(s.to - 86_400_000).slice(0, 10)}`, label = s.months.map((m) => m.name.split(" ")[0]).join("–"), short = (x: string) => x.replace("USDT", "");
  const breakEven = c.avg_win_r !== null && c.avg_loss_r !== null ? (-c.avg_loss_r / (c.avg_win_r - c.avg_loss_r)) * 100 : null;
  return (
    <div className="space-y-4">
      {head}

      <div>
        <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Combined report · NEARUSDT + LINKUSDT · {label} 2026 <span className="font-normal normal-case">· {period} UTC</span></div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Tile big label="Total signals" value={c.total} /><Tile big label="Total TP hit" value={c.tp} className="text-long" /><Tile big label="Total Stop Loss hit" value={c.sl} className="text-short" />
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <Tile label="Active signals" value={c.active} className="text-active" /><Tile label="Missed entries" value={c.missed} className="text-waiting" /><Tile label="Invalidated signals" value={c.invalidated} className="text-waiting" /><Tile label="Ambiguous signals" value={c.ambiguous} /><Tile label="LONG signals" value={c.long} className="text-long" /><Tile label="SHORT signals" value={c.short} className="text-short" />
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          <Tile label="Win rate (TP vs SL)" value={pct(c.win_rate)} /><Tile label="Net R" value={r2(c.net_r)} className={sign(c.net_r)} /><Tile label="Average R-multiple" value={r2(c.avg_r)} className={sign(c.avg_r ?? 0)} /><Tile label="Maximum drawdown" value={`${c.max_drawdown_r.toFixed(1)}R`} />
          <Tile label="Max consecutive losses" value={c.max_consecutive_losses} /><Tile label="Average trade duration" value={mins(c.avg_duration_min)} /><Tile label="Modelled trading costs" value={`${c.cost_r.toFixed(1)}R`} /><Tile label="Fixed risk-to-reward" value={`1:${fx}`} />
        </div>
        <p className="mt-2 text-xs text-foreground">Checked: {s.fixed_rr_exact} of {c.total} signals are exactly 1:{fx} (Take Profit = Entry ± {fx} × the distance to the Safe Stop Loss), and {s.audit_passed} of {c.total} passed the sequence audit.</p>
        <p className="mt-2 text-[11px] text-muted-foreground">Generated signals {c.total} · entry reached {c.reached} · entries filled {c.filled} (price traded at least one tick through the limit entry) · missed entries {c.missed}. Win rate counts Take Profit against Stop Loss only. Results are in R (each trade's own risk) after modelled costs.</p>
      </div>

      <Card title="Honest performance verdict">
        <ul className="list-disc space-y-1 pl-4 text-sm">
          <li>{c.total} signals in the period; {c.filled} filled: <span className="text-long">{c.tp} Take Profit</span> and <span className="text-short">{c.sl} Stop Loss</span> ({pct(c.win_rate)} win rate). <span className="text-muted-foreground">{c.missed} never filled, {c.invalidated} invalidated, {c.ambiguous} ambiguous, {c.active} still active.</span></li>
          <li>Net result after modelled costs: <span className={cn("font-mono", sign(c.net_r))}>{rr(c.net_r)}</span> <span className="text-muted-foreground">({rr(c.gross_r)} before costs; costs {c.cost_r.toFixed(1)}R). Worst run {c.max_consecutive_losses} losses in a row; maximum drawdown {c.max_drawdown_r.toFixed(1)}R.</span></li>
          {breakEven !== null && <li>What 1:{fx} needs: a winner paid {r2(c.avg_win_r)} and a loser cost {r2(c.avg_loss_r)} after costs, so more than {breakEven.toFixed(1)}% of filled trades must win to break even. <span className="text-muted-foreground">It had {pct(c.win_rate)}.</span></li>}
          {pri && outw && <li>Priority window 01:00–05:00 UTC: {pri.total} signals, {pri.tp} TP / {pri.sl} SL, <span className={cn("font-mono", sign(pri.net_r))}>{rr(pri.net_r)}</span>. Outside it (lower priority): {outw.total} signals, {outw.tp} TP / {outw.sl} SL, <span className={cn("font-mono", sign(outw.net_r))}>{rr(outw.net_r)}</span>.</li>}
          <li className="text-muted-foreground">{c.net_r > 0 ? "The total is positive in this period; it rests on a minority of large winners." : "The strategy, read as these fixed rules, did not make money on NEARUSDT and LINKUSDT in this period."} By month: {s.months.map((m) => `${m.name.split(" ")[0]} ${rr(m.stats.net_r)} (${m.stats.tp} TP / ${m.stats.sl} SL)`).join(", ")}. No win rate is claimed beyond these counts.</li>
        </ul>
      </Card>

      <Card title="Monthly reports" note="June, July and the combined period"><StatsTable rows={[...s.months.map((m) => ({ name: m.name, stats: m.stats })), { name: "Combined — NEAR + LINK", stats: c, bold: true }]} /></Card>
      <Card title="Coin reports" note="Each coin on its own; not mixed"><StatsTable rows={[...s.per_coin.map((p) => ({ name: p.symbol, stats: p.stats, bold: true })), ...s.months.flatMap((m) => m.coins.map((x) => ({ name: `${short(x.symbol)} · ${m.name.split(" ")[0]}`, stats: x.stats })))]} /></Card>
      <Card title="Priority window and lower-priority setups" note="Reported separately"><StatsTable rows={[...s.windows.map((w) => ({ name: winName(w.name), stats: w.stats, bold: true })), ...s.per_coin.flatMap((p) => p.windows.map((w) => ({ name: `${short(p.symbol)} · ${w.name === "PRIORITY" ? "priority" : "outside"}`, stats: w.stats }))), ...s.months.flatMap((m) => m.windows.map((w) => ({ name: `${m.name.split(" ")[0]} · ${w.name === "PRIORITY" ? "priority" : "outside"}`, stats: w.stats })))]} /></Card>
      <Card title="LONG vs SHORT, entry array and 5-minute alignment"><StatsTable rows={[...s.sides, ...s.pd_kinds, ...s.alignment].map((x) => ({ name: x.name, stats: x.stats }))} />
        <p className="mt-3 text-[11px] text-muted-foreground">Net R = result in units of each trade's own risk after modelled costs (limit entry {(R.maker * 100).toFixed(2)}% fee; target as a limit order {(R.maker * 100).toFixed(2)}%; stop as a market order {(R.taker * 100).toFixed(2)}% fee + {(R.slip * 100).toFixed(2)}% slippage + one tick of spread). Net % = sum of price returns after costs, no leverage. Drawdown and losing runs follow closed trades in order of exit.</p>
      </Card>

      <Card title="Setups and rejections" note="Every sweep of a CRT level ends as a signal or a rejected setup">
        <div className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4 lg:grid-cols-8">
          <Stat label="CRT ranges recorded" value={f.crt_ranges} /><Stat label="Setups evaluated" value={f.setups_evaluated} /><Stat label="Signals" value={f.signals} className="text-active" /><Stat label="Rejected setups" value={f.rejected_setups} className="text-waiting" />
          <Stat label="Signals in priority window" value={f.priority_signals} /><Stat label="Signals outside it" value={f.outside_signals} /><Stat label="During news" value={f.news_signals} /><Stat label="3m / 5m aligned" value={f.aligned_5m} />
        </div>
        <div className="mt-4"><div className="mb-1 text-[11px] uppercase text-muted-foreground">Rejected setups — rule failed</div><ul className="space-y-1 text-xs">{f.skip_reasons.map((r) => <li key={r.reason} className="grid grid-cols-[3rem_minmax(0,1fr)] gap-2"><span className="font-mono text-foreground">{r.n}</span><span className="min-w-0 text-muted-foreground">{r.reason}</span></li>)}</ul></div>
      </Card>

      <Card title="Signal history" note={`${d.matching} signal${d.matching === 1 ? "" : "s"} match`}>
        <form className="mb-3 flex flex-wrap items-center gap-2" onSubmit={(e) => { e.preventDefault(); set({ q: text.trim() || undefined, page: undefined }); }}>
          <label className="sr-only" htmlFor="crt-search">Search signals</label>
          <input id="crt-search" className="w-56 rounded border border-border bg-background px-2 py-1 text-xs" placeholder="Search ID, coin, outcome, PD Array" value={text} onChange={(e) => setText(e.target.value)} />
          <button type="submit" className={btn}>Search</button>
          {(search.q || search.month || search.coin || search.status || search.side || search.window) && <button type="button" className={btn} onClick={() => { setText(""); set({ q: undefined, month: undefined, coin: undefined, status: undefined, side: undefined, window: undefined, page: undefined }); }}>Clear filters</button>}
        </form>
        <div className="mb-3 flex flex-wrap gap-2">
          <button type="button" className={cn(btn, !search.month && on)} onClick={() => set({ month: undefined, page: undefined })}>All months</button>
          {s.months.map((m) => <button key={m.month} type="button" className={cn(btn, search.month === m.month && on)} onClick={() => set({ month: m.month, page: undefined })}>{m.name.split(" ")[0]}</button>)}
          <span className="mx-1 self-center text-muted-foreground">·</span>
          <button type="button" className={cn(btn, !search.coin && on)} onClick={() => set({ coin: undefined, page: undefined })}>Both coins</button>
          {COINS.map((x) => <button key={x} type="button" className={cn(btn, search.coin === x && on)} onClick={() => set({ coin: x, page: undefined })}>{short(x)}</button>)}
          <span className="mx-1 self-center text-muted-foreground">·</span>
          {SIDES.map((x) => <button key={x} type="button" className={cn(btn, search.side === x && on)} onClick={() => set({ side: search.side === x ? undefined : x, page: undefined })}>{x}</button>)}
          <span className="mx-1 self-center text-muted-foreground">·</span>
          {WINDOWS.map((x) => <button key={x} type="button" className={cn(btn, search.window === x && on)} onClick={() => set({ window: search.window === x ? undefined : x, page: undefined })}>{x === "PRIORITY" ? "Priority window" : "Outside window"}</button>)}
          <span className="mx-1 self-center text-muted-foreground">·</span>
          {STATUSES.map((x) => <button key={x} type="button" className={cn(btn, search.status === x && on)} onClick={() => set({ status: search.status === x ? undefined : x, page: undefined })}>{x}</button>)}
        </div>
        {!d.signals.length ? <p className="text-sm text-muted-foreground">No signals match.</p> : <div className="overflow-x-auto"><table className="w-full min-w-[1500px] text-xs">
          <thead className="border-b border-border text-muted-foreground"><tr><th className={th}>Signal ID</th><th className={th}>Coin</th><th className={th}>Time (UTC)</th><th className={th}>Side</th><th className={th}>Window</th><th className={th}>CRT High</th><th className={th}>CRT Low</th><th className={th}>Sweep</th><th className={th}>CISD level</th><th className={th}>PD Array</th><th className={th}>5m</th><th className={th}>Entry</th><th className={th}>Safe SL</th><th className={th}>TP 1:3</th><th className={th}>R:R</th><th className={th}>Outcome</th><th className={th}>TP/SL hit time</th><th className={th}>Duration</th><th className={th}>Costs</th><th className={th}>Net R</th></tr></thead>
          <tbody>{d.signals.map((x) => (
            <tr key={x.id} className="border-b border-border/50 align-top">
              <td className={td}><details><summary className="cursor-pointer">{x.id}</summary><Details s={x} /></details></td>
              <td className={td}>{short(x.symbol)}</td><td className={td}>{stamp(x.generated_at)}</td><td className={cn(td, x.direction === "LONG" ? "text-long" : "text-short")}>{x.direction}</td><td className={cn(td, x.priority_window === "PRIORITY" ? "text-active" : "text-muted-foreground")}>{x.priority_window === "PRIORITY" ? "Priority" : "Outside"}</td>
              <td className={td}>{px(x.crt_high)}</td><td className={td}>{px(x.crt_low)}</td><td className={td}>{x.sweep_side} {px(x.sweep_price)} · {stamp(x.sweep_at).slice(11)}</td><td className={td}>{px(x.cisd_level)}</td><td className={td}>{x.pd_array}</td><td className={td}>{String(x.details["aligned_5m"])}</td>
              <td className={td}>{px(x.entry)}</td><td className={td}>{px(x.stop)}</td><td className={td}>{px(x.target)}</td><td className={td}>1:{Number(Number(x.rr).toFixed(6))}</td><td className={cn(td, tone(x.status))}>{x.status}</td>
              <td className={td}>{x.status === "TP HIT" || x.status === "SL HIT" ? stamp(x.exit_at).slice(5) : "—"}</td><td className={td}>{dur(x.filled_at, x.exit_at)}</td><td className={td}>{x.cost_r === null ? "—" : `${Number(x.cost_r).toFixed(2)}R`}</td>
              <td className={cn(td, x.net_r === null ? "" : sign(Number(x.net_r)))}>{x.net_r === null ? "—" : `${Number(x.net_r).toFixed(2)}R`}</td>
            </tr>))}</tbody>
        </table></div>}
        <p className="mt-2 text-[11px] text-muted-foreground">Open a Signal ID for the full record: CRT range, sweep, pre-sweep reference candle, CISD level and confirmation, displacement, PD Array, FVG / BPR validation, 3m / 5m alignment, news, outcome, costs and the reason for the signal.</p>
        {pages > 1 && <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
          <button type="button" className={btn} disabled={d.page <= 1} onClick={() => set({ page: d.page - 1 })}>Previous</button><span>Page {d.page} of {pages}</span><button type="button" className={btn} disabled={d.page >= pages} onClick={() => set({ page: d.page + 1 })}>Next</button>
        </div>}
      </Card>

      <Card title="Rejected setups and the rule they failed" note="Most recent 25; follows the month, coin and window filters above">
        {!d.skips.length ? <p className="text-sm text-muted-foreground">None in this selection.</p> : <ul className="space-y-1 text-xs">{d.skips.map((k, i) => <li key={i} className="grid grid-cols-[auto_auto_minmax(0,1fr)] gap-3"><span className="font-mono text-muted-foreground">{stamp(k.at)}</span><span className="font-mono">{short(k.symbol)} {k.direction}</span><span className="min-w-0 text-muted-foreground"><span className="text-foreground">{k.reason}:</span> {k.detail}</span></li>)}</ul>}
      </Card>

      <Card title="Rules, data and limitations">
        <ul className="list-disc space-y-1 pl-4 text-xs text-muted-foreground">
          <li><span className="text-foreground">Data:</span> real Binance USDT-M futures 1-minute candles from Binance's public archive, built in time order into the custom 4-hour candle and into 3-minute and 5-minute candles. {Object.entries(s.coins).map(([k, x]) => `${short(k)} ${x.candles_in_range} of ${x.candles_expected} candles (${x.missing_candles} missing)`).join("; ")}. History from {Object.values(s.coins)[0]?.history_from.slice(0, 10)}.</li>
          <li><span className="text-foreground">CRT range:</span> the 21:00–01:00 UTC candle, built from its 240 one-minute candles. Its High and Low exist only after 01:00 UTC; Binance's own 4-hour candles are not used. The range stays active until 21:00 UTC.</li>
          <li><span className="text-foreground">Liquidity sweep (3m):</span> a closed 3-minute candle trading beyond the CRT High or Low. A further sweep before CISD moves the sweep extreme and the reference candle.</li>
          <li><span className="text-foreground">Reference candle and CISD:</span> the last red candle before a High sweep (green before a Low sweep), up to {R.refLookback} candles back. CISD = a 3-minute close beyond that candle's body close within {R.cisdBars} candles. A wick never counts.</li>
          <li><span className="text-foreground">Displacement:</span> CISD candle body at least {R.dispMult} × the average body of the {R.dispLen} candles before it and at least {R.dispShare * 100}% of its range, or a Fair Value Gap left in the leg. Otherwise rejected.</li>
          <li><span className="text-foreground">Entry array, in order:</span> Unicorn → clean FVG → CE → Breaker Block → Hidden Order Block → OTE {R.ote}. An FVG overlapped by an opposing FVG in the last {R.bprLookback} candles (BPR), or already filled past its midpoint, is disqualified. No valid array = no signal.</li>
          <li><span className="text-foreground">Safe Stop Loss and Take Profit:</span> stop {(R.bufferPct * 100).toFixed(2)}% (at least one tick) beyond the sweep extreme; allowed distance {(R.minRiskPct * 100).toFixed(1)}%–{(R.maxRiskPct * 100).toFixed(0)}%. Take Profit exactly 1:{fx}. Entry, SL and TP never change after the signal. One signal per coin at a time; the order is cancelled when the day's range ends.</li>
          <li><span className="text-foreground">News:</span> only US CPI, NFP and FOMC times from the published calendars are flagged ({s.news.length} events in the period). A signal inside such a period is marked, not removed. No other events are assumed.</li>
          <li><span className="text-foreground">Costs are a model:</span> no historical bid/ask or order book exists, so spread is one price tick and a limit entry counts as filled only on a one-tick trade-through. A Take Profit counts on touch. No funding fees, no leverage, no account.</li>
          <li><span className="text-foreground">Two levels inside one minute:</span> ordered from Binance's trade-by-trade archive, otherwise AMBIGUOUS; {s.two_level_minutes} case(s), {s.two_level_minutes_resolved} resolved.</li>
          <li><span className="text-foreground">Partials and breakeven are not modelled:</span> the brief gives no exact percentages, so every result is the fixed 1:{fx} target against the Safe Stop Loss.</li>
          <li>The video's method is discretionary and about NQ futures. These fixed rules are one objective reading of it, written before the June–July run and not tuned on the results. They are not Decoding NQ's own trades.</li>
        </ul>
      </Card>
    </div>
  );
}
