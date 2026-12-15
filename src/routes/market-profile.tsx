import type * as React from "react";
import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { readMp } from "@/lib/mp.functions";
import { cn } from "@/lib/utils";

const COINS = ["NEARUSDT", "LINKUSDT", "PENGUUSDT"] as const, STATUSES = ["TP HIT", "SL HIT", "ACTIVE", "INVALIDATED", "MISSED ENTRY", "AMBIGUOUS"] as const, SIDES = ["LONG", "SHORT"] as const;
type Search = { month?: string; coin?: (typeof COINS)[number]; status?: (typeof STATUSES)[number]; side?: (typeof SIDES)[number]; q?: string; page?: number };
function validate(s: Record<string, unknown>): Search {
  const out: Search = {}, month = s["month"], q = s["q"], page = Number(s["page"]);
  if (typeof month === "string" && /^\d{4}-\d{2}$/.test(month)) out.month = month;
  const c = COINS.find((x) => x === s["coin"]), st = STATUSES.find((x) => x === s["status"]), sd = SIDES.find((x) => x === s["side"]);
  if (c) out.coin = c; if (st) out.status = st; if (sd) out.side = sd;
  if (typeof q === "string" && q.trim()) out.q = q.trim().slice(0, 40);
  if (Number.isInteger(page) && page > 1) out.page = page;
  return out;
}

export const Route = createFileRoute("/market-profile")({
  validateSearch: validate,
  head: () => ({ meta: [
    { title: "Market Profile PBD Backtest — NAHID Signal Terminal" },
    { name: "description", content: "Historical backtest of the Market Profile PBD / P-Setup breakout model on NEAR, LINK and PENGU for June–August 2026: signals, TP and SL hits, regimes and costs. No trades are placed." },
    { property: "og:title", content: "Market Profile PBD / P-Setup backtest" },
    { property: "og:description", content: "Weekly and daily volume profiles, VPOC progression and 1-minute breakout signals with their real outcomes. Reports only." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: MarketProfilePage,
});

type Stats = { total: number; long: number; short: number; filled: number; tp: number; sl: number; active: number; invalidated: number; missed: number; ambiguous: number; win_rate: number | null; closed: number; closed_profitable: number; closed_win_rate: number | null;
  avg_rr: number | null; gross_r: number; net_r: number; net_pct: number; cost_r: number; avg_duration_min: number | null; max_consecutive_losses: number; max_drawdown_r: number };
type Count = { reason: string; n: number };
type Regime = { sessions: number; imbalance: number; balance: number; imbalance_pct: number; weekly: Count[]; bias: Count[]; valid_setups: number; skipped_setups: number; failed_breakouts: number; breakouts_inside_value: number; no_trade_reasons: Count[]; skip_reasons: Count[] };
type Summary = { study?: string; fixed_rr?: number | null; rr_check?: { exact: number; total: number } | null; from: number; to: number; combined: Stats; regime: Regime; ambiguous_candles: number; ambiguous_resolved_from_trades: number; months: { month: string; name: string; stats: Stats; regime: Regime; coins: { symbol: string; stats: Stats }[] }[]; per_coin: { symbol: string; stats: Stats; regime: Regime }[];
  coins: Record<string, { candles_in_range: number; candles_expected: number; missing_candles: number; missing_periods: string[]; history_from: string; profile_bin: number }> };
type Signal = { id: string; symbol: string; direction: "LONG" | "SHORT"; generated_at: string; weekly_regime: string; daily_bias: string; vpoc_direction: string; levels: Record<string, number>; setup: Record<string, number | string>; entry: number; stop: number; target: number; rr: number;
  target_basis: string; explanation: string; status: string; fill_price: number | null; filled_at: string | null; exit_at: string | null; exit_price: number | null; exit_reason: string | null; gross_r: number | null; net_r: number | null; net_pct: number | null; cost_r: number | null };
type Data = { run: { id: string; summary: Summary } | null; page: number; pageSize: number; matching: number; signals: Signal[]; skips: { symbol: string; at: string; direction: string; reason: string; detail: string }[] };

const px = (n: unknown) => (n === null || n === undefined || Number.isNaN(Number(n)) ? "—" : Number(Number(n).toPrecision(7)).toString());
const stamp = (t: number | string | null | undefined) => (t ? new Date(t).toISOString().slice(0, 16).replace("T", " ") : "—");
const pct = (n: number | null) => (n === null ? "—" : `${n.toFixed(1)}%`);
const rr = (n: number) => `${n > 0 ? "+" : ""}${n.toFixed(1)}R`;
const sign = (n: number) => (n > 0 ? "text-long" : n < 0 ? "text-short" : "");
const tone = (s: string) => (s === "TP HIT" ? "text-long" : s === "SL HIT" ? "text-short" : s === "ACTIVE" ? "text-active" : "text-waiting");
const dur = (a: string | null, b: string | null) => (a && b ? `${Math.round((Date.parse(b) - Date.parse(a)) / 60_000)} min` : "—");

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
  return <div className="overflow-x-auto"><table className="w-full min-w-[1240px] text-xs">
    <thead className="border-b border-border text-muted-foreground"><tr><th className={th}>Report</th><th className={th}>Signals</th><th className={th}>Long</th><th className={th}>Short</th><th className={th}>Filled</th><th className={th}>TP hit</th><th className={th}>SL hit</th><th className={th}>Invalidated</th><th className={th}>Missed</th><th className={th}>Ambiguous</th><th className={th}>Active</th><th className={th}>Win rate</th><th className={th}>Profitable closed</th><th className={th}>Avg R:R</th><th className={th}>Net R</th><th className={th}>Net %</th><th className={th}>Avg duration</th><th className={th}>Max losses in a row</th><th className={th}>Max drawdown</th></tr></thead>
    <tbody>{rows.map(({ name, stats: s, bold }) => (
      <tr key={name} className={cn("border-b border-border/50", bold && "font-semibold")}><td className={td}>{name}</td><td className={td}>{s.total}</td><td className={cn(td, "text-long")}>{s.long}</td><td className={cn(td, "text-short")}>{s.short}</td><td className={td}>{s.filled}</td><td className={cn(td, "text-long")}>{s.tp}</td><td className={cn(td, "text-short")}>{s.sl}</td>
        <td className={td}>{s.invalidated}</td><td className={td}>{s.missed}</td><td className={td}>{s.ambiguous}</td><td className={td}>{s.active}</td><td className={td}>{pct(s.win_rate)}</td><td className={td}>{s.closed_profitable} of {s.closed} ({pct(s.closed_win_rate)})</td><td className={td}>{s.avg_rr === null ? "—" : `1:${s.avg_rr.toFixed(2)}`}</td>
        <td className={cn(td, sign(s.net_r))}>{rr(s.net_r)}</td><td className={cn(td, sign(s.net_pct))}>{s.net_pct > 0 ? "+" : ""}{s.net_pct.toFixed(2)}%</td><td className={td}>{s.avg_duration_min === null ? "—" : `${Math.round(s.avg_duration_min)} min`}</td><td className={td}>{s.max_consecutive_losses}</td><td className={td}>{s.max_drawdown_r.toFixed(1)}R</td></tr>))}</tbody>
  </table></div>;
}
function Reasons({ title, rows, unit }: { title: string; rows: Count[]; unit: string }) {
  return <div><div className="mb-1 text-[11px] uppercase text-muted-foreground">{title}</div>{!rows.length ? <p className="text-xs text-muted-foreground">None.</p> : <ul className="space-y-1 text-xs">{rows.map((r) => <li key={r.reason} className="grid grid-cols-[3rem_minmax(0,1fr)] gap-2"><span className="font-mono text-foreground">{r.n}</span><span className="min-w-0 text-muted-foreground">{r.reason} <span className="sr-only">{unit}</span></span></li>)}</ul>}</div>;
}
function Details({ s }: { s: Signal }) {
  const t = (k: string) => (s.setup[k] ? stamp(Number(s.setup[k])).slice(11) : "—");
  return <div className="mt-2 max-w-[720px] space-y-1 whitespace-normal font-sans text-[11px] text-muted-foreground">
    <div><span className="text-foreground">Why:</span> {s.explanation}</div>
    <div><span className="text-foreground">VPOC direction:</span> {s.vpoc_direction}</div>
    <div><span className="text-foreground">Weekly levels:</span> VPOC {px(s.levels["weekly_vpoc"])} · VAH {px(s.levels["weekly_vah"])} · VAL {px(s.levels["weekly_val"])} · high {px(s.levels["weekly_high"])} · low {px(s.levels["weekly_low"])}</div>
    <div><span className="text-foreground">Yesterday's levels:</span> VPOC {px(s.levels["day_vpoc"])} · VAH {px(s.levels["day_vah"])} · VAL {px(s.levels["day_val"])} · high {px(s.levels["day_high"])} · low {px(s.levels["day_low"])}</div>
    <div><span className="text-foreground">Setup:</span> {String(s.setup["shape"])} (VPOC at {String(s.setup["shape_poc_position_pct"])}% of the last hour's range); micro-balance {px(s.setup["balance_low"])}–{px(s.setup["balance_high"])} from {t("balance_start")} UTC; breakout candle {t("breakout_candle_open_time")} closed {px(s.setup["breakout_close"])}, range {String(s.setup["breakout_range_vs_average"])} × average, body {String(s.setup["breakout_body_pct"])}%, taker buying {String(s.setup["taker_buy_share_pct"])}%, volume {String(s.setup["volume_vs_balance"])} × balance average; single-print bins behind (approximated): {String(s.setup["single_print_bins_behind"])}</div>
    <div><span className="text-foreground">Take Profit basis:</span> {s.target_basis} · <span className="text-foreground">Theoretical fill:</span> {s.fill_price === null ? "none" : `${px(s.fill_price)} at ${stamp(s.filled_at)} UTC`}</div>
    {s.exit_reason && <div><span className="text-foreground">Outcome:</span> {s.exit_reason}{s.exit_price !== null ? ` (exit ${px(s.exit_price)})` : ""}</div>}
    {s.net_r !== null && <div><span className="text-foreground">Result:</span> {Number(s.gross_r).toFixed(2)}R before costs, modelled costs {Number(s.cost_r).toFixed(2)}R, {Number(s.net_r).toFixed(2)}R after costs ({Number(s.net_pct).toFixed(3)}% of price)</div>}
  </div>;
}

function MarketProfilePage() {
  const search = Route.useSearch(), navigate = Route.useNavigate(), read = useServerFn(readMp), [text, setText] = useState(search.q ?? "");
  const q = useQuery({ queryKey: ["market-profile", search], queryFn: () => read({ data: search }), placeholderData: keepPreviousData });
  const set = (patch: Record<string, string | number | undefined>) => { void navigate({ to: ".", search: (prev) => validate({ ...prev, ...patch }) }); };
  const head = (
    <div>
      <h1 className="text-lg font-semibold">Market Profile — PBD / P-Setup backtest</h1>
      <p className="text-sm text-muted-foreground">Weekly and daily volume profiles, VPOC progression and 1-minute micro-balance breakouts on NEAR, LINK and PENGU (Binance USDT-M futures). <span className="text-foreground">Historical signals and reports only: no orders, no account, no notifications.</span></p>
    </div>
  );
  if (q.isLoading) return <div className="space-y-4">{head}<p className="text-sm text-muted-foreground">Loading the backtest report…</p></div>;
  if (q.error || !q.data) return <div className="space-y-4">{head}<p className="text-sm text-short">Could not load the backtest report: {q.error?.message}</p></div>;
  const d = q.data as Data;
  if (!d.run) return <div className="space-y-4">{head}<p className="text-sm text-muted-foreground">No backtest has been saved yet.</p></div>;
  const s = d.run.summary, c = s.combined, r = s.regime, pages = Math.max(1, Math.ceil(d.matching / d.pageSize)), claim = c.win_rate !== null && c.win_rate >= 80;
  const fixed = s.fixed_rr ?? null;
  const period = `${stamp(s.from).slice(0, 10)} to ${stamp(s.to - 86_400_000).slice(0, 10)}`;
  return (
    <div className="space-y-4">
      {head}

      <div>
        <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Combined June–August 2026 report <span className="font-normal normal-case">· {period} UTC{fixed ? ` · Take Profit fixed 1:${fixed}` : ""}</span></div>
        {fixed && <p className="mb-3 rounded border border-border bg-card px-3 py-2 text-xs text-muted-foreground"><span className="text-foreground">Take Profit is fixed at exactly 1:{fixed} on every signal.</span> LONG: TP = Entry + (Entry − Stop Loss) × {fixed}. SHORT: TP = Entry − (Stop Loss − Entry) × {fixed}. {s.rr_check ? <span className={s.rr_check.exact === s.rr_check.total ? "text-long" : "text-short"}>Checked: {s.rr_check.exact} of {s.rr_check.total} signals are exactly 1:{fixed}.</span> : null} Entry, Stop Loss, signal conditions, costs and outcome rules are the same as before; all three months were re-run from scratch.</p>}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Tile big label="Total signals" value={c.total} /><Tile big label="Total TP hit" value={c.tp} className="text-long" /><Tile big label="Total Stop Loss hit" value={c.sl} className="text-short" />
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-5">
          <Tile label="Active signals" value={c.active} className="text-active" /><Tile label="Invalidated signals" value={c.invalidated} className="text-waiting" /><Tile label="Missed entries" value={c.missed} className="text-waiting" /><Tile label="Ambiguous signals" value={c.ambiguous} /><Tile label="Win rate (TP vs SL)" value={pct(c.win_rate)} />
        </div>
        <p className="mt-2 text-[11px] text-muted-foreground">Generated signals {c.total} · entry reached and theoretically filled {c.filled} (market order at the next 1-minute open, so "reached" and "filled" are the same here). Win rate counts TP against SL only; invalidated signals are failed breakouts that were closed early and are counted in the net result.</p>
      </div>

      <Card title="Verdict">
        <ul className="list-disc space-y-1 pl-4 text-sm">
          <li><span className={claim ? "text-waiting" : "text-short"}>The "80–90% win rate" claim is {claim ? "matched only on the narrow TP-vs-SL count" : "not supported by this backtest"}.</span> <span className="text-muted-foreground">TP vs SL: {c.tp} vs {c.sl} ({pct(c.win_rate)}). Counting every closed trade, {c.closed_profitable} of {c.closed} made money after costs ({pct(c.closed_win_rate)}).</span></li>
          <li>Net result after modelled costs: <span className={cn("font-mono", sign(c.net_r))}>{rr(c.net_r)}</span> <span className="text-muted-foreground">({rr(c.gross_r)} before costs; costs alone {c.cost_r.toFixed(1)}R), {c.net_pct.toFixed(2)}% of price without leverage. Worst run {c.max_consecutive_losses} losing trades in a row; maximum drawdown {c.max_drawdown_r.toFixed(1)}R.</span></li>
          <li className="text-muted-foreground">{c.invalidated} of {c.filled} filled signals were failed breakouts: price closed back inside the micro-balance and the trade was closed early, each time paying the full trading cost.</li>
          <li className="text-muted-foreground">Only {c.total} signals in {r.sessions} coin-days, so the percentages are a small sample and not reliable in either direction.</li>
        </ul>
      </Card>

      <Card title="Monthly reports" note="Each month and the combined period"><StatsTable rows={[...s.months.map((m) => ({ name: m.name, stats: m.stats })), { name: "Combined", stats: c, bold: true }]} /></Card>
      <Card title="Per-coin reports" note="June–August 2026"><StatsTable rows={s.per_coin.map((p) => ({ name: p.symbol, stats: p.stats }))} /></Card>
      <Card title="Month by coin"><StatsTable rows={s.months.flatMap((m) => m.coins.map((x) => ({ name: `${m.name.split(" ")[0]} · ${x.symbol.replace("USDT", "")}`, stats: x.stats })))} />
        <p className="mt-3 text-[11px] text-muted-foreground">Net R = result in units of each trade's own risk after modelled costs (market entry 0.05% fee + 0.02% slippage + one tick of spread; target as a limit order 0.02%; stop or early close as a market order 0.05% + 0.02% + one tick). Net % = sum of price returns after costs, no leverage, no compounding. "Profitable closed" counts TP, SL and invalidated trades together. Drawdown and losing runs follow closed trades in order of exit.</p>
      </Card>

      <Card title="Balance vs imbalance" note="Calculated from the data, not assumed">
        <div className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4 lg:grid-cols-7">
          <Stat label="Sessions (coin-days)" value={r.sessions} /><Stat label="Imbalance sessions" value={`${r.imbalance} (${r.imbalance_pct}%)`} className="text-active" /><Stat label="Balance sessions" value={`${r.balance} (${(100 - r.imbalance_pct).toFixed(1)}%)`} className="text-waiting" />
          <Stat label="Valid PBD / P-Setups" value={r.valid_setups} /><Stat label="Skipped setups" value={r.skipped_setups} /><Stat label="Failed breakouts" value={r.failed_breakouts} className="text-short" /><Stat label="Breakouts inside value" value={r.breakouts_inside_value} />
        </div>
        <div className="mt-3 overflow-x-auto"><table className="w-full min-w-[720px] text-xs">
          <thead className="border-b border-border text-muted-foreground"><tr><th className={th}>Period</th><th className={th}>Sessions</th><th className={th}>Imbalance</th><th className={th}>Balance</th><th className={th}>Valid setups</th><th className={th}>Skipped setups</th><th className={th}>Failed breakouts</th></tr></thead>
          <tbody>{[...s.months.map((m) => ({ name: m.name, g: m.regime })), ...s.per_coin.map((p) => ({ name: p.symbol, g: p.regime }))].map(({ name, g }) => <tr key={name} className="border-b border-border/50"><td className={td}>{name}</td><td className={td}>{g.sessions}</td><td className={td}>{g.imbalance} ({g.imbalance_pct}%)</td><td className={td}>{g.balance} ({(100 - g.imbalance_pct).toFixed(1)}%)</td><td className={td}>{g.valid_setups}</td><td className={td}>{g.skipped_setups}</td><td className={td}>{g.failed_breakouts}</td></tr>)}</tbody>
        </table></div>
        <div className="mt-4 grid gap-6 lg:grid-cols-2">
          <Reasons title="NO TRADE sessions — reasons" rows={r.no_trade_reasons} unit="sessions" />
          <div className="space-y-4"><Reasons title="Skipped setups — reasons" rows={r.skip_reasons} unit="setups" /><Reasons title="Weekly context of each session" rows={r.weekly} unit="sessions" /><Reasons title="Daily bias of each session" rows={r.bias} unit="sessions" /></div>
        </div>
        <p className="mt-3 text-[11px] text-muted-foreground">An imbalance session is a coin-day on which trading was allowed: the last three daily VPOCs and yesterday's value area moved one way, and yesterday was not inside (or against) the previous weekly value. "Failed breakouts" = signals that were stopped or closed early. "Breakouts inside value" are micro-balance breakouts that did not form beyond yesterday's value area and were therefore not monitored.</p>
      </Card>

      <Card title="Signal history" note={`${d.matching} signal${d.matching === 1 ? "" : "s"} match`}>
        <form className="mb-3 flex flex-wrap items-center gap-2" onSubmit={(e) => { e.preventDefault(); set({ q: text.trim() || undefined, page: undefined }); }}>
          <label className="sr-only" htmlFor="mp-search">Search signals</label>
          <input id="mp-search" className="w-56 rounded border border-border bg-background px-2 py-1 text-xs" placeholder="Search ID, coin, outcome, regime" value={text} onChange={(e) => setText(e.target.value)} />
          <button type="submit" className={btn}>Search</button>
          {(search.q || search.month || search.coin || search.status || search.side) && <button type="button" className={btn} onClick={() => { setText(""); set({ q: undefined, month: undefined, coin: undefined, status: undefined, side: undefined, page: undefined }); }}>Clear filters</button>}
        </form>
        <div className="mb-3 flex flex-wrap gap-2">
          <button type="button" className={cn(btn, !search.month && on)} onClick={() => set({ month: undefined, page: undefined })}>All months</button>
          {s.months.map((m) => <button key={m.month} type="button" className={cn(btn, search.month === m.month && on)} onClick={() => set({ month: m.month, page: undefined })}>{m.name.split(" ")[0]}</button>)}
          <span className="mx-1 self-center text-muted-foreground">·</span>
          <button type="button" className={cn(btn, !search.coin && on)} onClick={() => set({ coin: undefined, page: undefined })}>All coins</button>
          {COINS.map((x) => <button key={x} type="button" className={cn(btn, search.coin === x && on)} onClick={() => set({ coin: x, page: undefined })}>{x.replace("USDT", "")}</button>)}
          <span className="mx-1 self-center text-muted-foreground">·</span>
          {SIDES.map((x) => <button key={x} type="button" className={cn(btn, search.side === x && on)} onClick={() => set({ side: search.side === x ? undefined : x, page: undefined })}>{x}</button>)}
          <span className="mx-1 self-center text-muted-foreground">·</span>
          {STATUSES.map((x) => <button key={x} type="button" className={cn(btn, search.status === x && on)} onClick={() => set({ status: search.status === x ? undefined : x, page: undefined })}>{x}</button>)}
        </div>
        {!d.signals.length ? <p className="text-sm text-muted-foreground">No signals match.</p> : <div className="overflow-x-auto"><table className="w-full min-w-[1280px] text-xs">
          <thead className="border-b border-border text-muted-foreground"><tr><th className={th}>Signal ID</th><th className={th}>Coin</th><th className={th}>Time (UTC)</th><th className={th}>Side</th><th className={th}>Weekly regime</th><th className={th}>Daily bias</th><th className={th}>Entry</th><th className={th}>Stop Loss</th><th className={th}>Take Profit</th><th className={th}>R:R</th><th className={th}>Outcome</th><th className={th}>TP/SL hit time</th><th className={th}>Duration</th><th className={th}>Costs</th><th className={th}>Net R</th></tr></thead>
          <tbody>{d.signals.map((x) => (
            <tr key={x.id} className="border-b border-border/50 align-top">
              <td className={td}><details><summary className="cursor-pointer">{x.id}</summary><Details s={x} /></details></td>
              <td className={td}>{x.symbol.replace("USDT", "")}</td><td className={td}>{stamp(x.generated_at)}</td><td className={cn(td, x.direction === "LONG" ? "text-long" : "text-short")}>{x.direction}</td><td className={td}>{x.weekly_regime}</td><td className={td}>{x.daily_bias}</td>
              <td className={td}>{px(x.entry)}</td><td className={td}>{px(x.stop)}</td><td className={td}>{px(x.target)}</td><td className={td}>1:{Number(x.rr).toFixed(2)}</td><td className={cn(td, tone(x.status))}>{x.status}</td>
              <td className={td}>{x.status === "TP HIT" || x.status === "SL HIT" ? stamp(x.exit_at).slice(5) : x.exit_at ? `closed ${stamp(x.exit_at).slice(5)}` : "—"}</td><td className={td}>{dur(x.filled_at, x.exit_at)}</td><td className={td}>{x.cost_r === null ? "—" : `${Number(x.cost_r).toFixed(2)}R`}</td>
              <td className={cn(td, x.net_r === null ? "" : sign(Number(x.net_r)))}>{x.net_r === null ? "—" : `${Number(x.net_r).toFixed(2)}R`}</td>
            </tr>))}</tbody>
        </table></div>}
        {pages > 1 && <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
          <button type="button" className={btn} disabled={d.page <= 1} onClick={() => set({ page: d.page - 1 })}>Previous</button><span>Page {d.page} of {pages}</span><button type="button" className={btn} disabled={d.page >= pages} onClick={() => set({ page: d.page + 1 })}>Next</button>
        </div>}
      </Card>

      <Card title="Most recent skipped setups" note="Follows the month and coin filters above">
        {!d.skips.length ? <p className="text-sm text-muted-foreground">None in this selection.</p> : <ul className="space-y-1 text-xs">{d.skips.map((k, i) => <li key={i} className="grid grid-cols-[auto_auto_minmax(0,1fr)] gap-3"><span className="font-mono text-muted-foreground">{stamp(k.at)}</span><span className="font-mono">{k.symbol.replace("USDT", "")} {k.direction}</span><span className="min-w-0 text-muted-foreground"><span className="text-foreground">{k.reason}:</span> {k.detail}</span></li>)}</ul>}
      </Card>

      <Card title="Rules, data and limitations">
        <ul className="list-disc space-y-1 pl-4 text-xs text-muted-foreground">
          <li><span className="text-foreground">Data:</span> real Binance USDT-M futures 1-minute candles from Binance's public archive. {Object.entries(s.coins).map(([k, x]) => `${k.replace("USDT", "")} ${x.candles_in_range} of ${x.candles_expected} candles (${x.missing_candles} missing)`).join("; ")}. History from {Object.values(s.coins)[0]?.history_from.slice(0, 10)} builds the first weekly and daily profiles.</li>
          <li><span className="text-foreground">Profiles are an approximation:</span> each 1-minute candle's volume is spread evenly over the ~0.1% price bins its range covers; sessions are UTC days, weeks start Monday. No true TPO chart, footprint or order book was used.</li>
          <li><span className="text-foreground">Weekly context:</span> yesterday's completed session against the weekly value that preceded it. <span className="text-foreground">Daily bias:</span> three completed days with rising (falling) VPOCs and a higher (lower) value area. Only completed sessions are used.</li>
          <li><span className="text-foreground">Setup:</span> a 20-minute micro-balance formed entirely beyond yesterday's VAH/VAL, a P- or D-shape (b- or D-shape for shorts) in the last hour, then a decisive 1-minute close out of the balance with at least 55% aggressive volume and 1.5 × the balance's average volume.</li>
          <li><span className="text-foreground">Entry, SL, TP:</span> market order at the next 1-minute open; stop 0.02% beyond the micro-balance; {fixed ? `Take Profit always exactly ${fixed} × the risk from the signal's Entry and Stop Loss (fixed 1:${fixed}); no profile level or other target is used. The ratio is measured from the signal's Entry price, and the theoretical fill is the next open, so a TP result in R can differ slightly from ${fixed}.` : "target at the nearest profile level between 1R and 4R, otherwise 2R."} Fixed at signal creation. A 1-minute close back inside the balance beyond its point of control closes the trade as INVALIDATED.</li>
          <li><span className="text-foreground">Measured:</span> prices, volume and taker-buy volume. <span className="text-foreground">Inferred:</span> volume-at-price inside a candle, single prints (from 30-minute brackets) and P/D/b shapes. Absorption is not measured.</li>
          <li><span className="text-foreground">Costs are a model:</span> no historical bid/ask exists, so spread is one price tick and slippage 0.02% per market order; fees are Binance's default rates. News is not identified from a calendar; only extreme candles are skipped.</li>
          <li><span className="text-foreground">Same-candle TP and SL:</span> checked against Binance's trade-by-trade archive; {s.ambiguous_candles} case(s), {s.ambiguous_resolved_from_trades} resolved.</li>
          <li>The video's method is discretionary. These fixed rules are one objective reading of it, written once, checked on May data, then run once on June–August with nothing tuned. They are not Tom Vorwald's own trades.</li>
        </ul>
      </Card>
    </div>
  );
}
