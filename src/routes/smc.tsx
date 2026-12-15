import type * as React from "react";
import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { readSmc } from "@/lib/smc.functions";
import { cn } from "@/lib/utils";

const COINS = ["NEARUSDT", "LINKUSDT", "PENGUUSDT"] as const, STATUSES = ["TP HIT", "SL HIT", "ACTIVE", "MISSED ENTRY", "INVALIDATED", "AMBIGUOUS"] as const, SIDES = ["LONG", "SHORT"] as const;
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

export const Route = createFileRoute("/smc")({
  validateSearch: validate,
  head: () => ({ meta: [
    { title: "SMC + Volume Backtest — NAHID Signal Terminal" },
    { name: "description", content: "Historical backtest of a Smart Money Concepts + volume confirmation strategy with a fixed 1:3 Take Profit on NEAR, LINK and PENGU for June and July 2026: signals, TP and SL hits, missed entries and costs. No trades are placed." },
    { property: "og:title", content: "Smart Risk SMC + Volume — fixed 1:3 backtest" },
    { property: "og:description", content: "1h structure and Order Blocks, 15m CHoCH with volume spike, and every signal's real outcome. Reports only." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: SmcPage,
});

type Stats = { total: number; long: number; short: number; reached: number; filled: number; tp: number; sl: number; active: number; missed: number; invalidated: number; ambiguous: number; win_rate: number | null; avg_rr: number | null;
  gross_r: number; net_r: number; net_pct: number; cost_r: number; avg_r?: number | null; avg_win_r?: number | null; avg_loss_r?: number | null; avg_duration_min: number | null; max_consecutive_losses: number; max_drawdown_r: number };
type Count = { reason: string; n: number };
type Funnel = { pois: number; order_blocks: number; fvgs: number; setups_evaluated: number; signals: number; skipped_setups: number; skip_reasons: Count[]; with_sweep: number; with_inducement: number; divergence_detected: number; divergence_not_applicable: number; avg_spike: number | null; false_choch: number };
type Named = { name: string; stats: Stats };
type Rules = { pivot1h: number; pivot15: number; chopBars: number; chopFlips: number; poiMaxAgeH: number; fvgMinAtr: number; watchBars: number; divMinCandles: number; divMaxRatio: number; spikeLen: number; spikeMin: number; bufferPct: number; minRiskPct: number; maxRiskPct: number; minRR: number; pendingBars: number };
type Summary = { fixed_rr?: number; fixed_rr_exact?: number; from: number; to: number; combined: Stats; funnel: Funnel; sides: Named[]; poi_kinds: Named[]; rules: Rules; two_level_minutes: number; two_level_minutes_resolved: number;
  months: { month: string; name: string; stats: Stats; funnel: Funnel; sides: Named[]; coins: { symbol: string; stats: Stats }[] }[]; per_coin: { symbol: string; stats: Stats; funnel: Funnel; sides: Named[] }[];
  coins: Record<string, { candles_in_range: number; candles_expected: number; missing_candles: number; history_from: string }> };
type Signal = { id: string; symbol: string; direction: "LONG" | "SHORT"; generated_at: string; htf_trend: string; confirmation: string; poi: string; liquidity: string; divergence: string; spike_ratio: number; details: Record<string, number | string>; entry: number; stop: number; target: number; rr: number;
  target_basis: string; explanation: string; status: string; reached: boolean; fill_price: number | null; filled_at: string | null; exit_at: string | null; exit_price: number | null; exit_reason: string | null; gross_r: number | null; net_r: number | null; net_pct: number | null; cost_r: number | null };
type Prev = { id: string; summary: { combined: Stats; months: { name: string; stats: Stats }[]; per_coin: { symbol: string; stats: Stats }[] } | null };
type Data = { run: { id: string; summary: Summary } | null; previous?: Prev | null; page: number; pageSize: number; matching: number; signals: Signal[]; skips: { symbol: string; at: string; direction: string; reason: string; detail: string }[] };

const px = (n: unknown) => (n === null || n === undefined || Number.isNaN(Number(n)) ? "—" : Number(Number(n).toPrecision(7)).toString());
const stamp = (t: number | string | null | undefined) => (t ? new Date(t).toISOString().slice(0, 16).replace("T", " ") : "—");
const pct = (n: number | null) => (n === null ? "—" : `${n.toFixed(1)}%`);
const rr = (n: number) => `${n > 0 ? "+" : ""}${n.toFixed(1)}R`;
const sign = (n: number) => (n > 0 ? "text-long" : n < 0 ? "text-short" : "");
const tone = (s: string) => (s === "TP HIT" ? "text-long" : s === "SL HIT" ? "text-short" : s === "ACTIVE" ? "text-active" : "text-waiting");
const avgR = (s: Stats) => s.avg_r ?? (s.filled ? s.net_r / s.filled : null); // reports saved before the fixed 1:3 run carry no average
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
  return <div className="overflow-x-auto"><table className="w-full min-w-[1320px] text-xs">
    <thead className="border-b border-border text-muted-foreground"><tr><th className={th}>Report</th><th className={th}>Signals</th><th className={th}>Long</th><th className={th}>Short</th><th className={th}>Entry reached</th><th className={th}>Entry filled</th><th className={th}>TP hit</th><th className={th}>SL hit</th><th className={th}>Missed</th><th className={th}>Invalidated</th><th className={th}>Ambiguous</th><th className={th}>Active</th><th className={th}>Win rate</th><th className={th}>R:R</th><th className={th}>Avg R / trade</th><th className={th}>Net R</th><th className={th}>Net %</th><th className={th}>Avg duration</th><th className={th}>Max losses in a row</th><th className={th}>Max drawdown</th></tr></thead>
    <tbody>{rows.map(({ name, stats: s, bold }) => (
      <tr key={name} className={cn("border-b border-border/50", bold && "font-semibold")}><td className={td}>{name}</td><td className={td}>{s.total}</td><td className={cn(td, "text-long")}>{s.long}</td><td className={cn(td, "text-short")}>{s.short}</td><td className={td}>{s.reached}</td><td className={td}>{s.filled}</td><td className={cn(td, "text-long")}>{s.tp}</td><td className={cn(td, "text-short")}>{s.sl}</td>
        <td className={td}>{s.missed}</td><td className={td}>{s.invalidated}</td><td className={td}>{s.ambiguous}</td><td className={td}>{s.active}</td><td className={td}>{pct(s.win_rate)}</td><td className={td}>{s.avg_rr === null ? "—" : `1:${s.avg_rr.toFixed(2)}`}</td><td className={cn(td, sign(avgR(s) ?? 0))}>{avgR(s) === null ? "—" : `${avgR(s)! > 0 ? "+" : ""}${avgR(s)!.toFixed(2)}R`}</td>
        <td className={cn(td, sign(s.net_r))}>{rr(s.net_r)}</td><td className={cn(td, sign(s.net_pct))}>{s.net_pct > 0 ? "+" : ""}{s.net_pct.toFixed(2)}%</td><td className={td}>{s.avg_duration_min === null ? "—" : `${Math.round(s.avg_duration_min)} min`}</td><td className={td}>{s.max_consecutive_losses}</td><td className={td}>{s.max_drawdown_r.toFixed(1)}R</td></tr>))}</tbody>
  </table></div>;
}
function Details({ s }: { s: Signal }) {
  const row = (label: string, value: React.ReactNode) => <div><span className="text-foreground">{label}:</span> {value}</div>;
  return <div className="mt-2 max-w-[760px] space-y-1 whitespace-normal font-sans text-[11px] text-muted-foreground">
    {row("Reason for the signal", s.explanation)}
    {row("Higher-timeframe trend (1h)", s.htf_trend)}
    {row("BOS / CHoCH confirmation", s.confirmation)}
    {row("Order Block / FVG / POI", `${s.poi}; touched ${stamp(Number(s.details["poi_touched"]))} UTC`)}
    {row("Liquidity sweep", s.liquidity)}
    {row("Volume divergence", s.divergence)}
    {row("Volume spike", `${Number(s.spike_ratio).toFixed(2)} × the 20-candle average (${String(s.details["spike_side_share_pct"])}% aggressive ${s.direction === "LONG" ? "buying" : "selling"}, candle ${stamp(Number(s.details["spike_candle"]))} UTC)`)}
    {row("Entry zone", String(s.details["entry_zone"]))}
    {row("Take Profit basis", s.target_basis)}
    {row("Entry", s.fill_price === null ? (s.reached ? "touched, but not traded through — not counted as filled" : "not reached") : `filled at ${px(s.fill_price)} at ${stamp(s.filled_at)} UTC`)}
    {s.exit_reason && row("Outcome", `${s.exit_reason}${s.exit_price !== null ? ` (exit ${px(s.exit_price)})` : ""}`)}
    {s.net_r !== null && row("Result", `${Number(s.gross_r).toFixed(2)}R before costs, modelled costs ${Number(s.cost_r).toFixed(2)}R, ${Number(s.net_r).toFixed(2)}R after costs (${Number(s.net_pct).toFixed(3)}% of price)`)}
  </div>;
}

function SmcPage() {
  const search = Route.useSearch(), navigate = Route.useNavigate(), read = useServerFn(readSmc), [text, setText] = useState(search.q ?? "");
  const q = useQuery({ queryKey: ["smc", search], queryFn: () => read({ data: search }), placeholderData: keepPreviousData });
  const set = (patch: Record<string, string | number | undefined>) => { void navigate({ to: ".", search: (prev) => validate({ ...prev, ...patch }) }); };
  const fixed = (q.data as Data | undefined)?.run?.summary.fixed_rr;
  const head = (
    <div>
      <h1 className="text-lg font-semibold">{fixed ? `SMART RISK SMC + VOLUME — FIXED 1:${fixed} RRR` : "Smart Money Concepts + Volume — backtest"}</h1>
      <p className="text-sm text-muted-foreground">{fixed && <span className="text-foreground">Every Take Profit is exactly {fixed} × the risk between Entry and Stop Loss. </span>}1-hour trend, Order Blocks and Fair Value Gaps; 15-minute CHoCH confirmed by a volume spike; volume divergence on the retracement. NEAR, LINK and PENGU (Binance USDT-M futures). <span className="text-foreground">Historical signals and reports only: no orders, no account, no notifications.</span></p>
    </div>
  );
  if (q.isLoading) return <div className="space-y-4">{head}<p className="text-sm text-muted-foreground">Loading the backtest report…</p></div>;
  if (q.error || !q.data) return <div className="space-y-4">{head}<p className="text-sm text-short">Could not load the backtest report: {q.error?.message}</p></div>;
  const d = q.data as Data;
  if (!d.run) return <div className="space-y-4">{head}<p className="text-sm text-muted-foreground">No backtest has been saved yet.</p></div>;
  const s = d.run.summary, fx = s.fixed_rr, prev = d.previous?.summary ?? null, c = s.combined, f = s.funnel, R = s.rules, pages = Math.max(1, Math.ceil(d.matching / d.pageSize));
  const period = `${stamp(s.from).slice(0, 10)} to ${stamp(s.to - 86_400_000).slice(0, 10)}`, label = s.months.map((m) => m.name.split(" ")[0]).join("–");
  return (
    <div className="space-y-4">
      {head}

      <div>
        <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Combined {label} 2026 report <span className="font-normal normal-case">· {period} UTC</span></div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Tile big label="Total signals" value={c.total} /><Tile big label="Total Take Profit hit" value={c.tp} className="text-long" /><Tile big label="Total Stop Loss hit" value={c.sl} className="text-short" />
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <Tile label="Active signals" value={c.active} className="text-active" /><Tile label="LONG signals" value={c.long} className="text-long" /><Tile label="SHORT signals" value={c.short} className="text-short" /><Tile label="Missed entries" value={c.missed} className="text-waiting" /><Tile label="Invalidated signals" value={c.invalidated} className="text-waiting" /><Tile label="Ambiguous signals" value={c.ambiguous} />
        </div>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Tile label="Win rate (TP vs SL)" value={pct(c.win_rate)} /><Tile label={fx ? "Fixed risk-to-reward" : "Average risk-to-reward"} value={fx ? `1:${fx}` : c.avg_rr === null ? "—" : `1:${c.avg_rr.toFixed(2)}`} /><Tile label="Net theoretical PnL after costs" value={`${rr(c.net_r)} · ${c.net_pct > 0 ? "+" : ""}${c.net_pct.toFixed(2)}%`} className={sign(c.net_r)} />
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <Tile label="Average R-multiple" value={avgR(c) === null ? "—" : `${avgR(c)! > 0 ? "+" : ""}${avgR(c)!.toFixed(2)}R`} className={sign(avgR(c) ?? 0)} /><Tile label="Net R" value={`${c.net_r > 0 ? "+" : ""}${c.net_r.toFixed(2)}R`} className={sign(c.net_r)} /><Tile label="Maximum drawdown" value={`${c.max_drawdown_r.toFixed(1)}R`} /><Tile label="Max consecutive losses" value={c.max_consecutive_losses} /><Tile label="Average trade duration" value={c.avg_duration_min === null ? "—" : `${Math.round(c.avg_duration_min)} min`} />
        </div>
        {fx && <p className="mt-2 text-xs text-foreground">Checked: {s.fixed_rr_exact} of {c.total} signals are exactly 1:{fx} (Take Profit = Entry ± {fx} × the distance to the Stop Loss). No market level is used as a target.</p>}
        <p className="mt-2 text-[11px] text-muted-foreground">Generated signals {c.total} · entry reached {c.reached} · theoretical entries filled {c.filled} (price traded at least one tick through the limit entry) · missed entries {c.missed}. Win rate counts Take Profit against Stop Loss only. PnL is in R (each trade's own risk) and in % of price without leverage.</p>
      </div>

      <Card title="Honest evaluation">
        <ul className="list-disc space-y-1 pl-4 text-sm">
          <li>{c.total} signals in the period; {c.filled} filled: <span className="text-long">{c.tp} Take Profit</span> and <span className="text-short">{c.sl} Stop Loss</span> ({pct(c.win_rate)} win rate). <span className="text-muted-foreground">{c.missed} never filled, {c.invalidated} invalidated before entry, {c.ambiguous} ambiguous, {c.active} still active.</span></li>
          <li>Net result after modelled costs: <span className={cn("font-mono", sign(c.net_r))}>{rr(c.net_r)}</span> <span className="text-muted-foreground">({rr(c.gross_r)} before costs; costs {c.cost_r.toFixed(1)}R). Worst run {c.max_consecutive_losses} losses in a row; maximum drawdown {c.max_drawdown_r.toFixed(1)}R.</span></li>
          {fx && c.avg_win_r != null && c.avg_loss_r != null && <li>Why 1:{fx} was not enough: a winner paid {rr(c.avg_win_r)} and a loser cost {rr(c.avg_loss_r)} after costs, so more than {((-c.avg_loss_r / (c.avg_win_r - c.avg_loss_r)) * 100).toFixed(1)}% of filled trades must win to break even. <span className="text-muted-foreground">It had {pct(c.win_rate)}.</span></li>}
          {fx && prev && <li>Same {c.total} signals, same Entry and Stop Loss as the previous report; only the target moved. <span className="text-muted-foreground">Previous: {prev.combined.tp} TP / {prev.combined.sl} SL / {prev.combined.missed} missed, {rr(prev.combined.net_r)}. Fixed 1:{fx}: {c.tp} TP / {c.sl} SL / {c.missed} missed, {rr(c.net_r)}.</span></li>}
          <li className="text-muted-foreground">{c.net_r > 0 ? `The total is positive only because the winners are large (planned R:R 1:${c.avg_rr?.toFixed(2)}); ${c.sl > c.tp ? "more filled trades lost than won" : "a few trades decide the total"}.` : "The strategy did not make money in this period under these rules."} By month: {s.months.map((m) => `${m.name.split(" ")[0]} ${rr(m.stats.net_r)} (${m.stats.tp} TP / ${m.stats.sl} SL)`).join(", ")}.</li>
          <li className="text-muted-foreground">Only {c.filled} filled trades: too few to prove an edge in either direction. No win rate is claimed beyond these counts.</li>
        </ul>
      </Card>

      {fx && prev && <Card title="Previous report kept for comparison" note="Previous = Take Profit at the nearest opposing liquidity">
        <StatsTable rows={[{ name: "Previous · Combined", stats: prev.combined }, { name: `Fixed 1:${fx} · Combined`, stats: c, bold: true },
          ...s.months.flatMap((m) => { const o = prev.months.find((x) => x.name === m.name); return [...(o ? [{ name: `Previous · ${m.name.split(" ")[0]}`, stats: o.stats }] : []), { name: `Fixed 1:${fx} · ${m.name.split(" ")[0]}`, stats: m.stats, bold: true }]; }),
          ...s.per_coin.flatMap((p) => { const o = prev.per_coin.find((x) => x.symbol === p.symbol); return [...(o ? [{ name: `Previous · ${p.symbol.replace("USDT", "")}`, stats: o.stats }] : []), { name: `Fixed 1:${fx} · ${p.symbol.replace("USDT", "")}`, stats: p.stats, bold: true }]; })]} />
        <p className="mt-3 text-[11px] text-muted-foreground">The previous signals and report files are still stored. Signal history below shows the fixed 1:{fx} run only.</p>
      </Card>}

      <Card title="Monthly reports" note="Each month and the combined period"><StatsTable rows={[...s.months.map((m) => ({ name: m.name, stats: m.stats })), { name: "Combined", stats: c, bold: true }]} /></Card>
      <Card title="Per-coin reports" note={`${label} 2026`}><StatsTable rows={s.per_coin.map((p) => ({ name: p.symbol, stats: p.stats }))} /></Card>
      <Card title="Month by coin"><StatsTable rows={s.months.flatMap((m) => m.coins.map((x) => ({ name: `${m.name.split(" ")[0]} · ${x.symbol.replace("USDT", "")}`, stats: x.stats })))} /></Card>
      <Card title="LONG vs SHORT, and by POI type"><StatsTable rows={[...s.sides.map((x) => ({ name: x.name, stats: x.stats })), ...s.poi_kinds.map((x) => ({ name: `1h ${x.name}`, stats: x.stats }))]} />
        <p className="mt-3 text-[11px] text-muted-foreground">Net R = result in units of each trade's own risk after modelled costs (limit entry 0.02% fee; target as a limit order 0.02%; stop as a market order 0.05% fee + 0.02% slippage + one tick of spread). Net % = sum of price returns after costs, no leverage, no compounding. Drawdown and losing runs follow closed trades in order of exit.</p>
      </Card>

      <Card title="Setups and filters" note="Every POI touch is recorded as a signal or a skipped setup">
        <div className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4 lg:grid-cols-8">
          <Stat label="POIs formed (1h)" value={f.pois} /><Stat label="Order Blocks" value={f.order_blocks} /><Stat label="Fair Value Gaps" value={f.fvgs} /><Stat label="Setups evaluated" value={f.setups_evaluated} /><Stat label="Signals" value={f.signals} className="text-active" /><Stat label="Skipped setups" value={f.skipped_setups} className="text-waiting" />
          <Stat label="Signals after a sweep" value={`${f.with_sweep} of ${f.signals}`} /><Stat label="False CHoCH (stopped)" value={f.false_choch} className="text-short" />
        </div>
        <div className="mt-4 grid gap-6 lg:grid-cols-2">
          <div><div className="mb-1 text-[11px] uppercase text-muted-foreground">Skipped setups — reasons</div><ul className="space-y-1 text-xs">{f.skip_reasons.map((r) => <li key={r.reason} className="grid grid-cols-[3rem_minmax(0,1fr)] gap-2"><span className="font-mono text-foreground">{r.n}</span><span className="min-w-0 text-muted-foreground">{r.reason}</span></li>)}</ul></div>
          <div className="space-y-1 text-xs text-muted-foreground">
            <div className="mb-1 text-[11px] uppercase">Confluence on the signals</div>
            <p>Volume divergence detected on {f.divergence_detected} signals; not applicable on {f.divergence_not_applicable} (retracement shorter than {R.divMinCandles} candles).</p>
            <p>Average volume spike {f.avg_spike === null ? "—" : `${f.avg_spike.toFixed(2)} ×`} the 20-candle average (minimum {R.spikeMin} ×).</p>
            <p>Liquidity sweep before the CHoCH on {f.with_sweep} signals, {f.with_inducement} of them with inducement before the POI.</p>
          </div>
        </div>
      </Card>

      <Card title="Signal history" note={`${d.matching} signal${d.matching === 1 ? "" : "s"} match`}>
        <form className="mb-3 flex flex-wrap items-center gap-2" onSubmit={(e) => { e.preventDefault(); set({ q: text.trim() || undefined, page: undefined }); }}>
          <label className="sr-only" htmlFor="smc-search">Search signals</label>
          <input id="smc-search" className="w-56 rounded border border-border bg-background px-2 py-1 text-xs" placeholder="Search ID, coin, outcome, POI" value={text} onChange={(e) => setText(e.target.value)} />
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
        {!d.signals.length ? <p className="text-sm text-muted-foreground">No signals match.</p> : <div className="overflow-x-auto"><table className="w-full min-w-[1320px] text-xs">
          <thead className="border-b border-border text-muted-foreground"><tr><th className={th}>Signal ID</th><th className={th}>Coin</th><th className={th}>Time (UTC)</th><th className={th}>Side</th><th className={th}>1h trend</th><th className={th}>POI</th><th className={th}>Sweep</th><th className={th}>Divergence</th><th className={th}>Spike</th><th className={th}>Entry</th><th className={th}>Stop Loss</th><th className={th}>Take Profit</th><th className={th}>R:R</th><th className={th}>Outcome</th><th className={th}>TP/SL hit time</th><th className={th}>Duration</th><th className={th}>Net R</th></tr></thead>
          <tbody>{d.signals.map((x) => (
            <tr key={x.id} className="border-b border-border/50 align-top">
              <td className={td}><details><summary className="cursor-pointer">{x.id}</summary><Details s={x} /></details></td>
              <td className={td}>{x.symbol.replace("USDT", "")}</td><td className={td}>{stamp(x.generated_at)}</td><td className={cn(td, x.direction === "LONG" ? "text-long" : "text-short")}>{x.direction}</td><td className={td}>{x.htf_trend.split(" ")[0]}</td>
              <td className={td}>{String(x.details["poi_kind"])}</td><td className={td}>{Number(x.details["sweeps"]) > 0 ? "yes" : "no"}</td><td className={td}>{x.details["divergence_ratio"] === "n/a" ? "n/a" : `${Number(x.details["divergence_ratio"]).toFixed(2)}×`}</td><td className={td}>{Number(x.spike_ratio).toFixed(2)}×</td>
              <td className={td}>{px(x.entry)}</td><td className={td}>{px(x.stop)}</td><td className={td}>{px(x.target)}</td><td className={td}>1:{fx ? Number(Number(x.rr).toFixed(6)) : Number(x.rr).toFixed(2)}</td><td className={cn(td, tone(x.status))}>{x.status}</td>
              <td className={td}>{x.status === "TP HIT" || x.status === "SL HIT" ? stamp(x.exit_at).slice(5) : "—"}</td><td className={td}>{dur(x.filled_at, x.exit_at)}</td>
              <td className={cn(td, x.net_r === null ? "" : sign(Number(x.net_r)))}>{x.net_r === null ? "—" : `${Number(x.net_r).toFixed(2)}R`}</td>
            </tr>))}</tbody>
        </table></div>}
        <p className="mt-2 text-[11px] text-muted-foreground">Open a Signal ID for the full record: trend, BOS / CHoCH, Order Block / FVG, liquidity sweep, volume divergence, volume spike, entry zone, outcome and the reason for the signal.</p>
        {pages > 1 && <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
          <button type="button" className={btn} disabled={d.page <= 1} onClick={() => set({ page: d.page - 1 })}>Previous</button><span>Page {d.page} of {pages}</span><button type="button" className={btn} disabled={d.page >= pages} onClick={() => set({ page: d.page + 1 })}>Next</button>
        </div>}
      </Card>

      <Card title="Most recent skipped setups" note="Follows the month and coin filters above">
        {!d.skips.length ? <p className="text-sm text-muted-foreground">None in this selection.</p> : <ul className="space-y-1 text-xs">{d.skips.map((k, i) => <li key={i} className="grid grid-cols-[auto_auto_minmax(0,1fr)] gap-3"><span className="font-mono text-muted-foreground">{stamp(k.at)}</span><span className="font-mono">{k.symbol.replace("USDT", "")} {k.direction}</span><span className="min-w-0 text-muted-foreground"><span className="text-foreground">{k.reason}:</span> {k.detail}</span></li>)}</ul>}
      </Card>

      <Card title="Rules, data and limitations">
        <ul className="list-disc space-y-1 pl-4 text-xs text-muted-foreground">
          <li><span className="text-foreground">Data:</span> real Binance USDT-M futures 1-minute candles from Binance's public archive, built into 15-minute and 1-hour candles. {Object.entries(s.coins).map(([k, x]) => `${k.replace("USDT", "")} ${x.candles_in_range} of ${x.candles_expected} candles (${x.missing_candles} missing)`).join("; ")}. History from {Object.values(s.coins)[0]?.history_from.slice(0, 10)} builds the first structure, Order Blocks, FVGs and liquidity levels.</li>
          <li><span className="text-foreground">Trend and structure (1h):</span> a swing needs {R.pivot1h} closed candles on each side. A candle close beyond the last swing is a BOS (with the trend) or CHoCH (against it); a wick alone is recorded as a liquidity sweep. {R.chopFlips} or more CHoCH in {R.chopBars} hours = choppy, no trade.</li>
          <li><span className="text-foreground">Points of Interest (1h):</span> Order Block = last opposite candle before the leg that broke structure; Fair Value Gap = three-candle gap of at least {R.fvgMinAtr} × ATR. Each exists only from the close that completes it, is used once (first touch), and is invalidated by a 15-minute close through it.</li>
          <li><span className="text-foreground">Volume divergence:</span> on the retracement into the POI, average 15-minute volume of the second half must be at most {R.divMaxRatio} × the first half; not applicable under {R.divMinCandles} candles.</li>
          <li><span className="text-foreground">CHoCH + volume spike (15m):</span> within {R.watchBars} candles of the touch, a close beyond the last confirmed 15-minute swing of the retracement, with a candle of that move at {R.spikeMin} × the average volume of the {R.spikeLen} completed candles before it.</li>
          <li><span className="text-foreground">Entry, SL, TP:</span> limit entry one tick in front of the 15-minute CHoCH Order Block (or the broken swing level as a Flip Zone); stop {(R.bufferPct * 100).toFixed(2)}% beyond the far side of that zone; {fx ? `Take Profit = Entry + ${fx} × (Entry − Stop Loss) for a LONG and Entry − ${fx} × (Stop Loss − Entry) for a SHORT, on every signal — the only rule that changed. Opposing liquidity is still measured for analysis and the earlier no-trade condition is unchanged (no untaken liquidity at least 1:${R.minRR} away = no signal), but it never moves the target.` : `target = nearest untaken opposing liquidity giving at least 1:${R.minRR}, otherwise no signal.`} Fixed at signal creation. The order expires after {R.pendingBars} 15-minute candles.</li>
          <li><span className="text-foreground">Liquidity sweeps and inducement</span> are evaluated and reported on every signal; a sweep is not required for a signal.</li>
          <li><span className="text-foreground">Measured:</span> prices, volume and aggressive buy/sell volume. <span className="text-foreground">Inferred:</span> swings, BOS/CHoCH, Order Blocks, FVGs, sweeps and inducement (rule-based readings of candles).</li>
          <li><span className="text-foreground">Costs are a model:</span> no historical bid/ask or order book exists, so spread is one price tick, slippage 0.02% on market exits, and a limit entry counts as filled only on a one-tick trade-through. A Take Profit counts on touch. No funding fees, no leverage, no account.</li>
          <li><span className="text-foreground">Two levels inside one minute:</span> ordered from Binance's trade-by-trade archive, otherwise AMBIGUOUS; {s.two_level_minutes} case(s), {s.two_level_minutes_resolved} resolved.</li>
          <li>The video's method is discretionary. These fixed rules are one objective reading of it, sanity-checked on May data, then run once on June–July with nothing tuned. They are not Smart Risk's own trades.</li>
        </ul>
      </Card>
    </div>
  );
}
