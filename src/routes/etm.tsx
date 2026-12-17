import type * as React from "react";
import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { readEtm } from "@/lib/etm.functions";
import { cn } from "@/lib/utils";

const COINS = ["LINKUSDT", "NEARUSDT", "PENGUUSDT", "ENAUSDT", "INJUSDT"] as const, STATUSES = ["TP HIT", "SL HIT", "ACTIVE", "MISSED ENTRY", "INVALIDATED", "AMBIGUOUS"] as const, SIDES = ["LONG", "SHORT"] as const;
type Search = { month?: string; coin?: (typeof COINS)[number]; status?: (typeof STATUSES)[number]; side?: (typeof SIDES)[number]; reason?: string; q?: string; page?: number; skipPage?: number };
function validate(s: Record<string, unknown>): Search {
  const out: Search = {}, month = s["month"], q = s["q"], reason = s["reason"], page = Number(s["page"]), skipPage = Number(s["skipPage"]);
  if (typeof month === "string" && /^\d{4}-\d{2}$/.test(month)) out.month = month;
  const c = COINS.find((x) => x === s["coin"]), st = STATUSES.find((x) => x === s["status"]), sd = SIDES.find((x) => x === s["side"]);
  if (c) out.coin = c; if (st) out.status = st; if (sd) out.side = sd;
  if (typeof reason === "string" && reason.trim()) out.reason = reason.trim().slice(0, 60);
  if (typeof q === "string" && q.trim()) out.q = q.trim().slice(0, 40);
  if (Number.isInteger(page) && page > 1) out.page = page;
  if (Number.isInteger(skipPage) && skipPage > 1) out.skipPage = skipPage;
  return out;
}

export const Route = createFileRoute("/etm")({
  validateSearch: validate,
  head: () => ({ meta: [
    { title: "ETM FX Backtest — NAHID Signal Terminal" },
    { name: "description", content: "Historical backtest of the ETM FX Daily Candle Delivery, AMD/PO3, FTB inducement and Extreme Order Block method with a 1-minute entry confirmation on LINK, NEAR, PENGU, ENA and INJ for June to August 2026: signals, TP and SL hits, 15R and 20R wins, missed and invalidated setups and costs. No trades are placed." },
    { property: "og:title", content: "ETM FX — Daily Candle Delivery + Extreme Order Block backtest" },
    { property: "og:description", content: "Daily bias, 5-minute setup and 1-minute entry confirmation at the Extreme Order Block: every signal's real outcome and realized R. Reports only." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: EtmPage,
});

type Stats = { total: number; long: number; short: number; reached: number; filled: number; tp: number; sl: number; active: number; missed: number; invalidated: number; ambiguous: number; win_rate: number | null;
  gross_r: number; net_r: number; net_pct: number; cost_r: number; avg_r: number | null; avg_win_r: number | null; avg_loss_r: number | null; best_r: number | null; avg_duration_min: number | null; max_consecutive_losses: number; max_drawdown_r: number;
  avg_target_rr: number | null; max_target_rr: number | null; targets_15: number; targets_20: number; winners_15: number; winners_20: number; peak_5: number; peak_10: number; peak_15: number; peak_20: number };
type Count = { reason: string; n: number };
type Funnel = { coin_days: number; bullish_days: number; bearish_days: number; unclear_days: number; signals: number; rejected_setups: number; skip_reasons: Count[]; thesis_violations: number; failed_expansions: number; no_inducement: number; ob_mitigated: number; target_flags: number; false_inducements: number; never_returned: number; inducement_swept_then_entry: number; valid_setups?: number; confirmed_entries?: number; missed_setups?: number; invalidated_setups?: number; rejected_at_confirmation?: number; target_before_entry?: number; no_confirmation?: number };
type Named = { name: string; stats: Stats };
type Rules = { accBars: number; accMult: number; swing: number; bosBars: number; dispLen: number; dispMult: number; dispShare: number; obLookback: number; bufferPct: number; minRiskPct: number; liqDays: number; minRR: number; maker: number; taker: number; slip: number; m1?: { swing: number; swingLookback: number; dispLen: number; dispMult: number; dispShare: number } };
type Summary = { study?: string; previous?: { id: string; name: string; stats: Stats }; generated_at: number; audit_passed: number; from: number; to: number; combined: Stats; funnel: Funnel; sides: Named[]; bias_kinds: Named[]; rr_buckets: Named[]; rules: Rules; two_level_minutes: number; two_level_minutes_resolved: number;
  months: { month: string; name: string; stats: Stats; funnel: Funnel; sides: Named[]; coins: { symbol: string; stats: Stats }[] }[]; per_coin: { symbol: string; stats: Stats; funnel: Funnel; sides: Named[] }[];
  coins: Record<string, { candles_in_range: number; candles_expected: number; missing_candles: number; history_from: string; last_candle: string }> };
type Signal = { id: string; symbol: string; direction: "LONG" | "SHORT"; generated_at: string; daily_open: number; day_high: number; day_low: number; prev_high: number; prev_low: number; bias: string; thesis: string; acc_low: number; acc_high: number; acc_from: string; acc_to: string; manipulation: string;
  sweep_price: number; sweep_at: string; structure_level: number; ind_low: number; ind_high: number; inducement: string; ob_low: number; ob_high: number; ob_at: string; ob_validation: string; target_basis: string; details: Record<string, number | string>; entry: number; stop: number; target: number; rr: number; explanation: string; status: string; reached: boolean; after_signal: string | null;
  fill_price: number | null; filled_at: string | null; exit_at: string | null; exit_price: number | null; exit_reason: string | null; gross_r: number | null; net_r: number | null; net_pct: number | null; cost_r: number | null; peak_r: number | null };
type Data = { run: { id: string; summary: Summary } | null; page: number; pageSize: number; matching: number; signals: Signal[]; skipPage: number; skipPageSize: number; skipsMatching: number; skips: { symbol: string; at: string; direction: string; reason: string; detail: string }[] };

const px = (n: unknown) => (n === null || n === undefined || Number.isNaN(Number(n)) ? "—" : Number(Number(n).toPrecision(7)).toString());
const stamp = (t: number | string | null | undefined) => (t ? new Date(t).toISOString().slice(0, 16).replace("T", " ") : "—");
const pct = (n: number | null) => (n === null ? "—" : `${n.toFixed(1)}%`);
const rr = (n: number) => `${n > 0 ? "+" : ""}${n.toFixed(1)}R`;
const r2 = (n: number | null) => (n === null ? "—" : `${n > 0 ? "+" : ""}${n.toFixed(2)}R`);
const sign = (n: number) => (n > 0 ? "text-long" : n < 0 ? "text-short" : "");
const tone = (s: string) => (s === "TP HIT" ? "text-long" : s === "SL HIT" ? "text-short" : s === "ACTIVE" ? "text-active" : "text-waiting");
const mins = (n: number | null) => (n === null ? "—" : n >= 120 ? `${(n / 60).toFixed(1)} h` : `${Math.round(n)} min`);
const dur = (a: string | null, b: string | null) => (a && b ? mins((Date.parse(b) - Date.parse(a)) / 60_000) : "—");
const short = (x: string) => x.replace("USDT", "");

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

function StatsTable({ rows, m1 }: { rows: { name: string; stats: Stats; bold?: boolean }[]; m1: boolean }) {
  return <div className="overflow-x-auto"><table className={cn("w-full text-xs", m1 ? "min-w-[1200px]" : "min-w-[1400px]")}>
    <thead className="border-b border-border text-muted-foreground"><tr><th className={th}>Report</th><th className={th}>Signals</th><th className={th}>Long</th><th className={th}>Short</th>{!m1 && <th className={th}>Entry filled</th>}<th className={th}>TP hit</th><th className={th}>SL hit</th>{!m1 && <><th className={th}>Missed</th><th className={th}>Invalidated</th></>}<th className={th}>Ambiguous</th><th className={th}>{m1 ? "Still open" : "Active"}</th><th className={th}>Win rate</th><th className={th}>{m1 ? "Avg planned RR" : "Avg target R:R"}</th><th className={th}>Avg realized R</th><th className={th}>Total net R</th><th className={th}>Costs</th><th className={th}>15:1+ winners</th><th className={th}>20:1+ winners</th><th className={th}>Avg duration</th><th className={th}>Max losses in a row</th><th className={th}>Max drawdown</th></tr></thead>
    <tbody>{rows.map(({ name, stats: s, bold }) => (
      <tr key={name} className={cn("border-b border-border/50", bold && "font-semibold")}><td className={td}>{name}</td><td className={td}>{s.total}</td><td className={cn(td, "text-long")}>{s.long}</td><td className={cn(td, "text-short")}>{s.short}</td>{!m1 && <td className={td}>{s.filled}</td>}<td className={cn(td, "text-long")}>{s.tp}</td><td className={cn(td, "text-short")}>{s.sl}</td>
        {!m1 && <><td className={td}>{s.missed}</td><td className={td}>{s.invalidated}</td></>}<td className={td}>{s.ambiguous}</td><td className={td}>{s.active}</td><td className={td}>{pct(s.win_rate)}</td><td className={td}>{s.avg_target_rr === null ? "—" : `1:${s.avg_target_rr.toFixed(1)}`}</td><td className={cn(td, sign(s.avg_r ?? 0))}>{r2(s.avg_r)}</td>
        <td className={cn(td, sign(s.net_r))}>{rr(s.net_r)}</td><td className={td}>{s.cost_r.toFixed(1)}R</td><td className={td}>{s.winners_15}</td><td className={td}>{s.winners_20}</td><td className={td}>{mins(s.avg_duration_min)}</td><td className={td}>{s.max_consecutive_losses}</td><td className={td}>{s.max_drawdown_r.toFixed(1)}R</td></tr>))}</tbody>
  </table></div>;
}
function Details({ s }: { s: Signal }) {
  const row = (label: string, value: React.ReactNode) => <div><span className="text-foreground">{label}:</span> {value}</div>;
  return <div className="mt-2 max-w-[760px] space-y-1 whitespace-normal font-sans text-[11px] text-muted-foreground">
    {s.details["m1_confirm"] !== undefined && <>
      {row("5M setup", `completed ${stamp(Number(s.details["setup_time"]))} UTC: sweep to ${px(s.sweep_price)}, 5-minute close ${px(s.details["break_close"])} beyond ${px(s.structure_level)}, Extreme Order Block ${px(s.ob_low)}–${px(s.ob_high)} with its edge at ${px(s.details["ob_edge"])}. Not a signal yet at this point.`)}
      {row("1M entry confirmation", String(s.details["m1_confirm"]).replace(/^1M confirmation: /, ""))}
      {row("Actual entry", `market at the next 1-minute open ${px(s.entry)} at ${stamp(s.generated_at)} UTC, after the confirmation candle closed. At the Order Block edge the R:R would have been 1:${Number(s.details["setup_rr"]).toFixed(2)}; planned from the actual entry it is 1:${Number(s.rr).toFixed(2)}.`)}
    </>}
    {row("Reason for the signal", s.explanation)}
    {row("Daily Open", `${px(s.daily_open)}; day's High ${px(s.day_high)} and Low ${px(s.day_low)} at the decision time; previous day High ${px(s.prev_high)}, Low ${px(s.prev_low)}`)}
    {row("Daily directional bias", s.bias)}
    {row("Expansion thesis", s.thesis)}
    {row("AMD/PO3 accumulation zone", `${px(s.acc_low)}–${px(s.acc_high)} (${stamp(s.acc_from)}–${stamp(s.acc_to)} UTC)`)}
    {row("Wick manipulation", s.manipulation)}
    {row("Liquidity sweep", `${s.direction === "LONG" ? "sell-side" : "buy-side"}, to ${px(s.sweep_price)}, 5-minute candle ${stamp(s.sweep_at)} UTC`)}
    {row("Shift into expansion", `5-minute close ${px(s.details["break_close"])} beyond the structure level ${px(s.structure_level)}`)}
    {row("FTB / inducement level", s.inducement)}
    {row("Extreme Order Block", `${px(s.ob_low)}–${px(s.ob_high)} (5-minute candle ${stamp(s.ob_at)} UTC)`)}
    {row("Order Block validation", s.ob_validation)}
    {row("Target", `${px(s.target)} — ${s.target_basis}; planned R:R 1:${Number(s.rr).toFixed(2)}`)}
    {s.after_signal && row("After the signal", s.after_signal)}
    {s.details["m1_confirm"] === undefined && row("Entry", s.fill_price === null ? (s.reached ? "touched, but not traded through — not counted as filled" : "not reached") : `filled at ${px(s.fill_price)} at ${stamp(s.filled_at)} UTC`)}
    {s.exit_reason && row("Outcome", `${s.exit_reason}${s.exit_price !== null ? ` (exit ${px(s.exit_price)})` : ""}${s.exit_at ? ` at ${stamp(s.exit_at)} UTC` : ""}`)}
    {s.net_r !== null && row("Result", `${Number(s.gross_r).toFixed(2)}R before costs, modelled spread, slippage and fees ${Number(s.cost_r).toFixed(2)}R, ${Number(s.net_r).toFixed(2)}R achieved (${Number(s.net_pct).toFixed(3)}% of price)${s.peak_r !== null ? `; best run in its favour ${Number(s.peak_r).toFixed(2)}R` : ""}`)}
  </div>;
}

function EtmPage() {
  const search = Route.useSearch(), navigate = Route.useNavigate(), read = useServerFn(readEtm), [text, setText] = useState(search.q ?? "");
  const q = useQuery({ queryKey: ["etm", search], queryFn: () => read({ data: search }), placeholderData: keepPreviousData });
  const set = (patch: Record<string, string | number | undefined>) => { void navigate({ to: ".", search: (prev) => validate({ ...prev, ...patch }) }); };
  const head = (
    <div>
      <h1 className="text-lg font-semibold">ETM FX — DAILY CANDLE DELIVERY + AMD/PO3 + FTB INDUCEMENT + EXTREME ORDER BLOCK BACKTEST</h1>
      <p className="text-sm text-muted-foreground"><span className="text-foreground">1D</span> daily bias and Daily Open · <span className="text-foreground">5M</span> accumulation on the wick side of the open, liquidity sweep, decisive shift into expansion, Extreme Order Block behind an inducement level · <span className="text-foreground">1M</span> entry only after a closed confirmation candle at that Order Block. LINK, NEAR, PENGU, ENA and INJ (Binance USDT-M futures), all times UTC. <span className="text-foreground">Historical signals and reports only: no orders, no account, no notifications.</span></p>
    </div>
  );
  if (q.isLoading) return <div className="space-y-4">{head}<p role="status" className="text-sm text-muted-foreground">Loading the backtest report…</p></div>;
  if (q.error || !q.data) return <div className="space-y-4">{head}<p role="alert" className="text-sm text-short">Could not load the backtest report: {q.error?.message}</p><button type="button" className={btn} onClick={() => { void q.refetch(); }}>Try again</button></div>;
  const d = q.data as Data;
  if (!d.run) return <div className="space-y-4">{head}<p className="text-sm text-muted-foreground">No backtest has been saved yet.</p></div>;
  const s = d.run.summary, m1 = s.study === "plan-54", tab = s.months.find((m) => m.month === search.month), c = tab?.stats ?? s.combined, f = tab?.funnel ?? s.funnel, R = s.rules, coins = Object.values(s.coins), missing = coins.reduce((a, x) => a + x.missing_candles, 0), pages = Math.max(1, Math.ceil(d.matching / d.pageSize)), skipPages = Math.max(1, Math.ceil(d.skipsMatching / d.skipPageSize));
  const period = `${stamp(s.from).slice(0, 10)} to ${stamp(s.to - 86_400_000).slice(0, 10)}`, label = `${s.months[0]?.name.split(" ")[0]}–${s.months[s.months.length - 1]?.name.split(" ")[0]}`, view = tab ? tab.name : `Combined ${label} 2026`;
  const statuses = m1 ? STATUSES.filter((x) => x !== "MISSED ENTRY" && x !== "INVALIDATED") : STATUSES;
  const breakEven = c.avg_win_r !== null && c.avg_loss_r !== null ? (-c.avg_loss_r / (c.avg_win_r - c.avg_loss_r)) * 100 : null, withoutBest = c.best_r === null ? null : c.net_r - c.best_r;
  return (
    <div className="space-y-4">
      {head}

      <div className="rounded-md border border-border bg-card px-3 py-2 text-xs" role="status">
        <span className="font-semibold text-long">BACKTEST COMPLETE</span> <span className="text-muted-foreground">· run {d.run.id} · finished {stamp(s.generated_at)} UTC · {coins.length} of {COINS.length} coins · {missing === 0 ? "no candles missing" : `${missing} candles missing`} · {s.audit_passed} of {s.combined.total} signals passed the step-by-step check{q.isFetching ? " · updating…" : ""}</span>
      </div>

      <div role="tablist" aria-label="Report" className="flex flex-wrap gap-2">
        {s.months.map((m) => <button key={m.month} type="button" role="tab" aria-selected={search.month === m.month} className={cn("rounded border border-border px-3 py-1.5 text-sm", search.month === m.month && on)} onClick={() => set({ month: m.month, page: undefined, skipPage: undefined })}>{m.name}</button>)}
        <button type="button" role="tab" aria-selected={!tab} className={cn("rounded border border-border px-3 py-1.5 text-sm", !tab && on)} onClick={() => set({ month: undefined, page: undefined, skipPage: undefined })}>Combined {label}</button>
      </div>

      <div>
        <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{view} · five coins {!tab && <span className="font-normal normal-case">· {period} UTC</span>}</div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Tile big label="Total signals" value={c.total} /><Tile big label="Total TP hit" value={c.tp} className="text-long" /><Tile big label="Total Stop Loss hit" value={c.sl} className="text-short" />
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <Tile label="Win rate" value={pct(c.win_rate)} /><Tile label="Total LONG signals" value={c.long} className="text-long" /><Tile label="Total SHORT signals" value={c.short} className="text-short" /><Tile label="Average realized RR" value={r2(c.avg_r)} className={sign(c.avg_r ?? 0)} /><Tile label="Net realized R" value={r2(c.net_r)} className={sign(c.net_r)} />
          <Tile label="15R+ win count" value={c.winners_15} /><Tile label="20R+ win count" value={c.winners_20} /><Tile label="Maximum drawdown" value={`${c.max_drawdown_r.toFixed(1)}R`} /><Tile label="Max consecutive losses" value={c.max_consecutive_losses} /><Tile label={m1 ? "Average planned RR" : "Average target R:R"} value={c.avg_target_rr === null ? "—" : `1:${c.avg_target_rr.toFixed(1)}`} />
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {m1 ? <><Tile label="Active setups (still open)" value={c.active} className="text-active" /><Tile label="Missed setups" value={f.missed_setups ?? 0} className="text-waiting" /><Tile label="Invalidated setups" value={f.invalidated_setups ?? 0} className="text-waiting" /><Tile label="Ambiguous outcomes" value={c.ambiguous} /></>
            : <><Tile label="Active signals" value={c.active} className="text-active" /><Tile label="Missed entries" value={c.missed} className="text-waiting" /><Tile label="Invalidated signals" value={c.invalidated} className="text-waiting" /><Tile label="Ambiguous signals" value={c.ambiguous} /></>}
          <Tile label="Average trade duration" value={mins(c.avg_duration_min)} /><Tile label="Fees and slippage" value={`${c.cost_r.toFixed(1)}R`} />
        </div>
        {m1 ? <p className="mt-2 text-[11px] text-muted-foreground">A signal is counted only from its confirmed entry: {f.valid_setups} complete 5-minute setups → {f.confirmed_entries} confirmed on the 1-minute chart and entered. Missed setups ({f.missed_setups}) and invalidated setups ({f.invalidated_setups}) had no entry and no result; {f.rejected_at_confirmation} more were confirmed but not entered. Win rate counts TP against SL. Results are in R (each trade's own risk) after modelled spread, slippage and fees.</p>
          : <p className="mt-2 text-[11px] text-muted-foreground">Generated signals {c.total} · entries filled {c.filled} (price traded at least one tick through the limit entry) · missed entries {c.missed}. Win rate counts Take Profit against Stop Loss only. Results are in R (each trade's own risk) after modelled spread, slippage and fees.</p>}
      </div>

      <Card title="Honest final strategy evaluation" note={view}>
        <ul className="list-disc space-y-1 pl-4 text-sm">
          <li>{m1 ? `${c.total} confirmed entries out of ${f.valid_setups} complete 5-minute setups` : `${c.total} signals in the period; ${c.filled} filled`}: <span className="text-long">{c.tp} Take Profit</span> and <span className="text-short">{c.sl} Stop Loss</span> ({pct(c.win_rate)} win rate). <span className="text-muted-foreground">{m1 ? "" : `${c.missed} never filled, ${c.invalidated} invalidated, `}{c.ambiguous} ambiguous, {c.active} still open.</span></li>
          <li>Total after modelled costs: <span className={cn("font-mono", sign(c.net_r))}>{rr(c.net_r)}</span> <span className="text-muted-foreground">({rr(c.gross_r)} before costs; costs {c.cost_r.toFixed(1)}R). Worst run {c.max_consecutive_losses} losses in a row; maximum drawdown {c.max_drawdown_r.toFixed(1)}R.</span></li>
          <li>Large winners: <span className="font-mono">{c.winners_15}</span> paid 15:1 or more and <span className="font-mono">{c.winners_20}</span> paid 20:1 or more, out of {c.filled} filled trades. <span className="text-muted-foreground">{c.targets_15} signals had a target of 15R or more.</span></li>
          {withoutBest !== null && <li>The result rests on very few trades: the largest winner paid {r2(c.best_r)}; without it the total is <span className={cn("font-mono", sign(withoutBest))}>{rr(withoutBest)}</span>. <span className="text-muted-foreground">With {c.tp} winners the total is not reliable in either direction.</span></li>}
          {s.previous && !tab && <li>Effect of the 1-minute confirmation on the same 5-minute setups: the earlier limit entry at the Order Block edge gave {s.previous.stats.total} signals, {s.previous.stats.tp} TP / {s.previous.stats.sl} SL, <span className={cn("font-mono", sign(s.previous.stats.net_r))}>{rr(s.previous.stats.net_r)}</span>; with the confirmation {c.total} entries, {c.tp} TP / {c.sl} SL, <span className={cn("font-mono", sign(c.net_r))}>{rr(c.net_r)}</span>. <span className="text-muted-foreground">It kept out {f.invalidated_setups} setups whose Order Block simply failed, but the later entry is farther from the stop, so the planned RR is smaller (1:{c.avg_target_rr?.toFixed(1)} against 1:{s.previous.stats.avg_target_rr?.toFixed(1)}).</span></li>}
          {breakEven !== null && <li className="text-muted-foreground">A winner paid {r2(c.avg_win_r)} on average and a loser cost {r2(c.avg_loss_r)}, so about {breakEven.toFixed(1)}% of filled trades must win to break even; it had {pct(c.win_rate)}. By month: {s.months.map((m) => `${m.name.split(" ")[0]} ${rr(m.stats.net_r)} (${m.stats.tp} TP / ${m.stats.sl} SL)`).join(", ")}. No win rate or R:R is claimed beyond these counts.</li>}
        </ul>
      </Card>

      <Card title="Monthly performance" note="June, July, August and the combined period"><StatsTable m1={m1} rows={[...s.months.map((m) => ({ name: m.name, stats: m.stats, bold: m.month === search.month })), { name: "Combined — five coins", stats: s.combined, bold: !tab }]} /></Card>
      <Card title="Coin-by-coin performance" note={`${view} · each coin on its own; not mixed`}><StatsTable m1={m1} rows={tab ? tab.coins.map((x) => ({ name: x.symbol, stats: x.stats, bold: true })) : [...s.per_coin.map((p) => ({ name: p.symbol, stats: p.stats, bold: true })), ...s.months.flatMap((m) => m.coins.map((x) => ({ name: `${short(x.symbol)} · ${m.name.split(" ")[0]}`, stats: x.stats })))]} /></Card>
      <Card title={tab ? "LONG vs SHORT" : "LONG vs SHORT, daily bias type and target size"} note={view}><StatsTable m1={m1} rows={(tab ? tab.sides : [...s.sides, ...s.bias_kinds, ...s.rr_buckets]).map((x) => ({ name: x.name, stats: x.stats }))} /></Card>

      <Card title="15R+ and 20R+ audit" note={`${view} · what the historical data actually shows`}>
        <div className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4 lg:grid-cols-8">
          <Stat label="Targets of 15R or more" value={c.targets_15} /><Stat label="Targets of 20R or more" value={c.targets_20} /><Stat label="Winners 15:1+" value={c.winners_15} className="text-long" /><Stat label="Winners 20:1+" value={c.winners_20} className="text-long" />
          <Stat label="Largest target" value={c.max_target_rr === null ? "—" : `1:${c.max_target_rr.toFixed(1)}`} /><Stat label="Largest winner" value={r2(c.best_r)} /><Stat label="Ran 10R in favour" value={c.peak_10} /><Stat label="Ran 15R in favour" value={c.peak_15} />
        </div>
        <p className="mt-3 text-[11px] text-muted-foreground">"Ran in favour" counts filled trades whose price moved that far before they ended, including ones later stopped out at a full loss; the original Stop Loss is never moved. No 15R or 20R target is forced: the target is the real daily High or Low.</p>
      </Card>

      <Card title="Setups and rejections" note={`${view} · every coin-day ends as a signal or a recorded reason`}>
        <div className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4 lg:grid-cols-8">
          <Stat label="Coin-days examined" value={f.coin_days} /><Stat label="Bullish days" value={f.bullish_days} className="text-long" /><Stat label="Bearish days" value={f.bearish_days} className="text-short" /><Stat label="Unclear days (no trade)" value={f.unclear_days} className="text-waiting" />
          <Stat label="Signals" value={f.signals} className="text-active" /><Stat label="Rejected setups" value={f.rejected_setups} className="text-waiting" /><Stat label="False inducements" value={f.false_inducements} /><Stat label="Failed expansions" value={f.failed_expansions} />
          {m1 && <><Stat label="Complete 5M setups" value={f.valid_setups ?? 0} /><Stat label="Confirmed on 1M (signals)" value={f.confirmed_entries ?? 0} className="text-active" /><Stat label="Missed setups" value={f.missed_setups ?? 0} className="text-waiting" /><Stat label="Invalidated setups" value={f.invalidated_setups ?? 0} className="text-waiting" />
            <Stat label="OB reached, no 1M confirmation" value={f.no_confirmation ?? 0} /><Stat label="Target reached before entry" value={f.target_before_entry ?? 0} /><Stat label="Price never came back" value={f.never_returned} /><Stat label="Confirmed, not entered" value={f.rejected_at_confirmation ?? 0} /></>}
        </div>
        <div className="mt-4"><div className="mb-1 text-[11px] uppercase text-muted-foreground">Rejected setups — rule failed (select one to list them below)</div><ul className="space-y-1 text-xs">{f.skip_reasons.map((r) => <li key={r.reason} className="grid grid-cols-[3.5rem_minmax(0,1fr)] gap-2"><span className="font-mono text-foreground">{r.n}</span><button type="button" className={cn("min-w-0 text-left text-muted-foreground underline-offset-2 hover:underline", search.reason === r.reason && "text-active")} onClick={() => set({ reason: search.reason === r.reason ? undefined : r.reason, skipPage: undefined })}>{r.reason}</button></li>)}</ul></div>
      </Card>

      <Card title="Signal history" note={`${view} · ${d.matching} signal${d.matching === 1 ? "" : "s"} match`}>
        <form className="mb-3 flex flex-wrap items-center gap-2" onSubmit={(e) => { e.preventDefault(); set({ q: text.trim() || undefined, page: undefined }); }}>
          <label className="sr-only" htmlFor="etm-search">Search signals</label>
          <input id="etm-search" className="w-56 rounded border border-border bg-background px-2 py-1 text-xs" placeholder="Search ID, coin, side, outcome" value={text} onChange={(e) => setText(e.target.value)} />
          <button type="submit" className={btn}>Search</button>
          {(search.q || search.month || search.coin || search.status || search.side || search.reason) && <button type="button" className={btn} onClick={() => { setText(""); set({ q: undefined, month: undefined, coin: undefined, status: undefined, side: undefined, reason: undefined, page: undefined, skipPage: undefined }); }}>Clear filters</button>}
        </form>
        <div className="mb-3 flex flex-wrap gap-2">
          <label className="sr-only" htmlFor="etm-month">Month</label>
          <select id="etm-month" className="rounded border border-border bg-background px-2 py-1 text-xs" value={search.month ?? ""} onChange={(e) => set({ month: e.target.value || undefined, page: undefined, skipPage: undefined })}><option value="">All months</option>{s.months.map((m) => <option key={m.month} value={m.month}>{m.name}</option>)}</select>
          <span className="mx-1 self-center text-muted-foreground">·</span>
          <button type="button" className={cn(btn, !search.coin && on)} onClick={() => set({ coin: undefined, page: undefined, skipPage: undefined })}>All coins</button>
          {COINS.map((x) => <button key={x} type="button" className={cn(btn, search.coin === x && on)} onClick={() => set({ coin: x, page: undefined, skipPage: undefined })}>{short(x)}</button>)}
          <span className="mx-1 self-center text-muted-foreground">·</span>
          {SIDES.map((x) => <button key={x} type="button" className={cn(btn, search.side === x && on)} onClick={() => set({ side: search.side === x ? undefined : x, page: undefined })}>{x}</button>)}
          <span className="mx-1 self-center text-muted-foreground">·</span>
          {statuses.map((x) => <button key={x} type="button" className={cn(btn, search.status === x && on)} onClick={() => set({ status: search.status === x ? undefined : x, page: undefined })}>{x}</button>)}
        </div>
        {!d.signals.length ? <p className="text-sm text-muted-foreground">No signals match.</p> : <div className="overflow-x-auto"><table className="w-full min-w-[1900px] text-xs">
          <thead className="border-b border-border text-muted-foreground"><tr><th className={th}>Signal ID</th><th className={th}>Coin</th><th className={th}>{m1 ? "Entry time (UTC)" : "Time (UTC)"}</th><th className={th}>Side</th><th className={th}>Daily Open</th><th className={th}>Day High / Low then</th><th className={th}>Accumulation</th><th className={th}>Sweep</th><th className={th}>Inducement</th><th className={th}>Extreme OB</th>{m1 && <th className={th}>1M confirmation close</th>}<th className={th}>Entry</th><th className={th}>Stop Loss</th><th className={th}>Take Profit</th><th className={th}>Planned RR</th><th className={th}>Outcome</th><th className={th}>Exit time</th><th className={th}>Exit price</th><th className={th}>Duration</th><th className={th}>Fees + slippage</th><th className={th}>Realized RR</th></tr></thead>
          <tbody>{d.signals.map((x) => (
            <tr key={x.id} className="border-b border-border/50 align-top">
              <td className={td}><details><summary className="cursor-pointer">{x.id}</summary><Details s={x} /></details></td>
              <td className={td}>{short(x.symbol)}</td><td className={td}>{stamp(x.generated_at)}</td><td className={cn(td, x.direction === "LONG" ? "text-long" : "text-short")}>{x.direction}</td>
              <td className={td}>{px(x.daily_open)}</td><td className={td}>{px(x.day_high)} / {px(x.day_low)}</td><td className={td}>{px(x.acc_low)}–{px(x.acc_high)}</td><td className={td}>{px(x.sweep_price)} · {stamp(x.sweep_at).slice(11)}</td><td className={td}>{px(x.ind_low)}–{px(x.ind_high)}</td><td className={td}>{px(x.ob_low)}–{px(x.ob_high)}</td>{m1 && <td className={td}>{px(x.details["m1_confirm_close"])} › {px(x.details["m1_level"])}</td>}
              <td className={td}>{px(x.entry)}</td><td className={td}>{px(x.stop)}</td><td className={td}>{px(x.target)}</td><td className={td}>1:{Number(x.rr).toFixed(1)}</td><td className={cn(td, tone(x.status))}>{x.status}</td>
              <td className={td}>{x.status === "TP HIT" || x.status === "SL HIT" ? stamp(x.exit_at).slice(5) : "—"}</td><td className={td}>{px(x.exit_price)}</td><td className={td}>{dur(x.filled_at, x.exit_at)}</td><td className={td}>{x.cost_r === null ? "—" : `${Number(x.cost_r).toFixed(2)}R`}</td>
              <td className={cn(td, x.net_r === null ? "" : sign(Number(x.net_r)))}>{x.net_r === null ? "—" : `${Number(x.net_r).toFixed(2)}R`}</td>
            </tr>))}</tbody>
        </table></div>}
        <p className="mt-2 text-[11px] text-muted-foreground">Open a Signal ID for the full record: daily bias, Daily Open and wick area, accumulation and manipulation, liquidity sweep, inducement level, Extreme Order Block and its validation, the 5-minute setup, the 1-minute entry confirmation, actual entry, Stop Loss and Take Profit, planned and realized RR, and the outcome with its explanation.</p>
        {pages > 1 && <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
          <button type="button" className={btn} disabled={d.page <= 1} onClick={() => set({ page: d.page - 1 })}>Previous</button><span>Page {d.page} of {pages}</span><button type="button" className={btn} disabled={d.page >= pages} onClick={() => set({ page: d.page + 1 })}>Next</button>
        </div>}
      </Card>

      <Card title={m1 ? "Rejected, missed and invalidated setup history" : "Rejected setup history"} note={`${d.skipsMatching} setup${d.skipsMatching === 1 ? "" : "s"} match${search.reason ? ` · ${search.reason}` : ""}; follows the month and coin filters above`}>
        {!d.skips.length ? <p className="text-sm text-muted-foreground">None in this selection.</p> : <ul className="space-y-1 text-xs">{d.skips.map((k, i) => <li key={i} className="grid grid-cols-[auto_auto_minmax(0,1fr)] gap-3"><span className="font-mono text-muted-foreground">{stamp(k.at)}</span><span className="font-mono">{short(k.symbol)} {k.direction === "NONE" ? "—" : k.direction}</span><span className="min-w-0 text-muted-foreground"><span className="text-foreground">{k.reason}:</span> {k.detail}</span></li>)}</ul>}
        {skipPages > 1 && <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
          <button type="button" className={btn} disabled={d.skipPage <= 1} onClick={() => set({ skipPage: d.skipPage - 1 })}>Previous rejected</button><span>Page {d.skipPage} of {skipPages}</span><button type="button" className={btn} disabled={d.skipPage >= skipPages} onClick={() => set({ skipPage: d.skipPage + 1 })}>Next rejected</button>
        </div>}
      </Card>

      <Card title="Rules, data and limitations">
        <ul className="list-disc space-y-1 pl-4 text-xs text-muted-foreground">
          <li><span className="text-foreground">Data:</span> real Binance USDT-M futures 1-minute candles from Binance's public archive, built in time order into UTC daily candles and 5-minute candles. {Object.entries(s.coins).map(([k, x]) => `${short(k)} ${x.candles_in_range} of ${x.candles_expected} candles (${x.missing_candles} missing)`).join("; ")}. History from {Object.values(s.coins)[0]?.history_from.slice(0, 10)}; outcomes followed to {Object.values(s.coins)[0]?.last_candle.slice(0, 10)}.</li>
          <li><span className="text-foreground">Daily bias:</span> bullish if the previous daily candle closed above the prior day's High, or took the prior day's Low and closed back inside; bearish is the mirror. An inside day, or a day that took both sides and closed inside, is unclear and not traded. Only closed daily candles are used; the Daily Open is the first price of the UTC day.</li>
          <li><span className="text-foreground">Accumulation:</span> {R.accBars} closed 5-minute candles after the Daily Open with a total range of at most {R.accMult} × the average 5-minute range of the last 24 hours. Underneath the Daily Open on a bullish day, above it on a bearish day; one on the other side is recorded as a violation of the wick thesis, never accepted.</li>
          <li><span className="text-foreground">Sweep and shift into expansion:</span> a 5-minute candle trading beyond the accumulation, then a 5-minute close beyond the last confirmed swing within {R.bosBars} candles. The break must be decisive: body at least {R.dispMult} × the average of the {R.dispLen} candles before it and at least {R.dispShare * 100}% of its range, or a Fair Value Gap in the leg.</li>
          <li><span className="text-foreground">Extreme Order Block and inducement:</span> the last opposite-colour 5-minute candle at or before the sweep extreme, not traded back into since price left it. At least one weak Order Block must sit between the price and the Extreme Order Block; without it there is no signal.</li>
          {m1 && R.m1 && <li><span className="text-foreground">1-minute entry confirmation:</span> the 5-minute setup alone is never a signal. Price must first trade back to the Extreme Order Block. Then a 1-minute candle must close beyond the last confirmed 1-minute swing ({R.m1.swing} candles each side, at most {R.m1.swingLookback} candles before the reaction extreme), in the direction of the daily bias and back outside the Order Block, with a decisive move: body at least {R.m1.dispMult} × the average of the {R.m1.dispLen} candles before it and at least {R.m1.dispShare * 100}% of its range, or a 1-minute Fair Value Gap in the leg. The entry is the open of the next 1-minute candle: never an unfinished candle and never a backdated price. Price through the invalidation level first = invalidated setup; daily close or target first = missed setup.</li>}
          <li><span className="text-foreground">{m1 ? "Stop Loss and target" : "Entry, Stop Loss and target"}:</span> {m1 ? "" : "limit entry at the Extreme Order Block edge; "}stop {(R.bufferPct * 100).toFixed(2)}% (at least one tick) beyond the Order Block and the sweep, never moved; a stop closer than {(R.minRiskPct * 100).toFixed(1)}% is rejected. Target = the previous day's High or Low if not yet taken, else the nearest untaken daily High or Low of the last {R.liqDays} days. No level, or one closer than {R.minRR}R{m1 ? " from the actual entry" : ""}, is rejected and flagged.{m1 ? " The stop is fixed by the 5-minute setup and is not tightened by the later entry; no fixed 1:3 and no forced 15R or 20R target." : ""}</li>
          <li><span className="text-foreground">Outcome:</span> one signal per coin per day. {m1 ? "A setup without an entry expires when the daily candle closes." : "An unfilled order is cancelled when the daily candle closes."} A filled trade ends only at its target or its Stop Loss: the brief gives no other exit and none was invented, so a trade can stay open for days.</li>
          <li><span className="text-foreground">Costs are a model:</span> no historical bid/ask or order book exists. {m1 ? `Market entry ${(R.taker * 100).toFixed(2)}% fee + ${(R.slip * 100).toFixed(2)}% slippage + one price tick of spread` : `Limit entry ${(R.maker * 100).toFixed(2)}% fee`}; target as a limit order {(R.maker * 100).toFixed(2)}%; stop as a market order {(R.taker * 100).toFixed(2)}% fee + {(R.slip * 100).toFixed(2)}% slippage + one price tick of spread. {m1 ? "The entry price is the real next 1-minute open" : "A limit entry counts as filled only on a one-tick trade-through"}; a target counts on touch.</li>
          <li><span className="text-foreground">Two levels inside one minute:</span> ordered from Binance's trade-by-trade archive, otherwise AMBIGUOUS; {s.two_level_minutes} case(s), {s.two_level_minutes_resolved} resolved.</li>
          <li>The video's method is discretionary and about forex. These fixed rules are one objective reading of it, written before the June–August run and not tuned on the results. They are not ETM FX's own trades. No account, sizing, leverage or funding fees.</li>
        </ul>
      </Card>
    </div>
  );
}
