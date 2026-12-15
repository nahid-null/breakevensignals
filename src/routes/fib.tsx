import type * as React from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { readFib } from "@/lib/fib.functions";
import { cn } from "@/lib/utils";

const COINS = ["NEARUSDT", "LINKUSDT", "PENGUUSDT"] as const, STATUSES = ["TP HIT", "SL HIT", "ACTIVE", "MISSED ENTRY", "INVALIDATED", "AMBIGUOUS"] as const;
type Coin = (typeof COINS)[number]; type Status = (typeof STATUSES)[number];
type Search = { view?: "live"; from?: string; to?: string; coin?: Coin; status?: Status; page?: number };
const DAY = /^\d{4}-\d{2}-\d{2}$/;
function validate(s: Record<string, unknown>): Search {
  const out: Search = {}, from = s["from"], to = s["to"], coin = s["coin"], status = s["status"], page = Number(s["page"]);
  if (s["view"] === "live") out.view = "live";
  if (typeof from === "string" && DAY.test(from)) out.from = from;
  if (typeof to === "string" && DAY.test(to)) out.to = to;
  const c = COINS.find((x) => x === coin), st = STATUSES.find((x) => x === status);
  if (c) out.coin = c; if (st) out.status = st;
  if (Number.isInteger(page) && page > 1) out.page = page;
  return out;
}

export const Route = createFileRoute("/fib")({
  validateSearch: validate,
  head: () => ({ meta: [
    { title: "Fib Scalper — NAHID Signal Terminal" },
    { name: "description", content: "Signals-only tracker for the 1-Minute Fibonacci Scalping Strategy on NEAR, LINK and PENGU: historical backtest and live signal outcomes. No trades are placed." },
    { property: "og:title", content: "Fib Scalper — 1-minute Fibonacci signal reports" },
    { property: "og:description", content: "Break of structure, 0.618 retracement entries and their TP/SL outcomes on Binance futures 1-minute data. Signals only." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: FibPage,
});

type Row = { total: number; tp: number; sl: number; active: number; missed: number; invalidated: number; ambiguous: number; long: number; short: number; filled: number; net_r: number };
type CoinRow = Row & { symbol: string; closed: number; seconds: number; gross_r: number };
type Signal = { id: string; symbol: string; direction: "LONG" | "SHORT"; generated_at: string; market_price: number; entry: number; stop: number; target: number; rr: number; fib: Record<string, number>; bos: Record<string, number | string>; anchors: Record<string, number | string>;
  reasoning: string; after_sl_flip: boolean; status: string; filled_at: string | null; exit_at: string | null; exit_price: number | null; exit_reason: string | null; gross_r: number | null; net_r: number | null; latency: Record<string, number | string> | null };
type Lat = { samples: number; avg_ms?: number; min_ms?: number; max_ms?: number; last_ms?: number };
type FeedCoin = { phase: string; last_price: number | null; last_update_received_ms: number | null; last_closed_candle_open_ms: number | null; latency: Lat; candle_close_delay: Lat; candles_processed: number; missed_candles_backfilled: number; late_candles: number; stale_warnings: number; setups_skipped_stale: number };
type Feed = { phase: string; websocket: string; started_at_ms: number; reported_at_local_ms: number; last_message_received_ms: number | null; reconnections: number; disconnections: number; clock_offset_ms: number; latency_all: Lat; signals_generated: number;
  symbols: Record<string, FeedCoin>; events: { at: number; kind: string; symbol: string | null; detail: string }[] };
type Data = { serverTime: number; view: "backtest" | "live"; from: string; to: string; page: number; pageSize: number; matching: number; report: { coins: CoinRow[]; days: (Row & { day: string })[]; skips: { reason: string; n: number }[] };
  signals: Signal[]; skips: { symbol: string; at: string; direction: string; reason: string; detail: string }[]; runs: { id: string; range_from: string; range_to: string }[]; feed: { payload: Feed; updated_at: string } | null; active: Signal[]; latest: Signal | null };

const px = (n: unknown) => (n === null || n === undefined || Number.isNaN(Number(n)) ? "—" : Number(Number(n).toPrecision(7)).toString());
const ms = (n: number | undefined | null) => (n === undefined || n === null ? "—" : `${Math.abs(n) < 10 ? n.toFixed(1) : Math.round(n)} ms`);
const stamp = (t: number | string | null | undefined) => (t ? `${new Date(t).toISOString().slice(0, 16).replace("T", " ")}` : "—");
const clock = (t: number | string | null | undefined) => (t ? `${new Date(t).toISOString().slice(11, 19)} UTC` : "—");
const rr = (n: number) => `${n >= 0 ? "+" : ""}${Number(n).toFixed(1)}R`;
const winRate = (r: { tp: number; sl: number }) => (r.tp + r.sl > 0 ? `${((r.tp / (r.tp + r.sl)) * 100).toFixed(1)}%` : "—");
const mins = (seconds: number, closed: number) => (closed > 0 ? `${(seconds / closed / 60).toFixed(1)} min` : "—");
const tone = (s: string) => (s === "TP HIT" || s === "LIVE" || s === "CONNECTED" ? "text-long" : s === "SL HIT" || s === "OFFLINE" || s === "DISCONNECTED" ? "text-short" : s === "ACTIVE" ? "text-active" : "text-waiting");
const sum = (rows: CoinRow[]): CoinRow => rows.reduce((a, r) => ({ symbol: "ALL", total: a.total + r.total, tp: a.tp + r.tp, sl: a.sl + r.sl, active: a.active + r.active, missed: a.missed + r.missed, invalidated: a.invalidated + r.invalidated, ambiguous: a.ambiguous + r.ambiguous,
  long: a.long + r.long, short: a.short + r.short, filled: a.filled + r.filled, closed: a.closed + r.closed, seconds: a.seconds + Number(r.seconds), gross_r: a.gross_r + Number(r.gross_r), net_r: a.net_r + Number(r.net_r) }),
  { symbol: "ALL", total: 0, tp: 0, sl: 0, active: 0, missed: 0, invalidated: 0, ambiguous: 0, long: 0, short: 0, filled: 0, closed: 0, seconds: 0, gross_r: 0, net_r: 0 });

function Card({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return <section className="rounded-md border border-border bg-card p-4"><div className="mb-3 flex flex-wrap items-baseline justify-between gap-2"><h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{title}</h2>{note && <span className="text-[11px] text-muted-foreground">{note}</span>}</div>{children}</section>;
}
function Stat({ label, value, className }: { label: string; value: React.ReactNode; className?: string }) {
  return <div className="min-w-0"><div className="text-[11px] uppercase text-muted-foreground">{label}</div><div className={cn("truncate font-mono text-base", className)}>{value}</div></div>;
}
function Tile({ label, value, className }: { label: string; value: React.ReactNode; className?: string }) {
  return <div className="min-w-0 rounded-md border border-border bg-card p-3"><div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</div><div className={cn("mt-1 truncate font-mono text-2xl", className)}>{value}</div></div>;
}
const th = "px-2 py-1.5 text-left font-medium", td = "px-2 py-1.5 font-mono", btn = "rounded border border-border px-2 py-1 text-xs disabled:opacity-40", on = "border-active text-active";

function Details({ s }: { s: Signal }) {
  const t = (k: string, o: Record<string, number | string>) => (o[k] ? stamp(Number(o[k])).slice(11) : "—");
  return <div className="mt-2 max-w-[680px] space-y-1 whitespace-normal font-sans text-[11px] text-muted-foreground">
    <div><span className="text-foreground">Reasoning:</span> {s.reasoning}</div>
    <div><span className="text-foreground">Break of structure:</span> level {px(s.bos["broken_level"])} (swing at {t("broken_swing_time", s.bos)}), break candle {t("break_candle_open_time", s.bos)} closed {px(s.bos["break_candle_close"])}, confirmed {t("confirmed_at", s.bos)} UTC</div>
    <div><span className="text-foreground">Impulse anchors:</span> start {px(s.anchors["impulse_start"])} ({t("impulse_start_time", s.anchors)}) → end {px(s.anchors["impulse_end"])} ({t("impulse_end_time", s.anchors)}), {String(s.anchors["impulse_pct"])}% move; previous swing {px(s.anchors["previous_swing"])} ({t("previous_swing_time", s.anchors)})</div>
    <div><span className="text-foreground">Fibonacci levels:</span> {["0", "0.382", "0.5", "0.618", "0.786", "1"].map((k) => `${k} = ${px(s.fib[k])}`).join(" · ")}</div>
    <div><span className="text-foreground">Market price at signal:</span> {px(s.market_price)} · <span className="text-foreground">Entry filled:</span> {s.filled_at ? `${stamp(s.filled_at)} UTC (candle close)` : "no"}</div>
    {s.exit_reason && <div><span className="text-foreground">Outcome:</span> {s.exit_reason}</div>}
    {s.gross_r !== null && s.net_r !== null && <div><span className="text-foreground">Theoretical result:</span> {Number(s.gross_r).toFixed(2)}R before costs, {Number(s.net_r).toFixed(2)}R after costs</div>}
    {s.latency && <div><span className="text-foreground">Timing:</span> signal {String(s.latency["signal_delay_after_candle_close_ms"])} ms after the candle close; decision {String(s.latency["decision_processing_ms"])} ms</div>}
  </div>;
}

function FibPage() {
  const search = Route.useSearch(), navigate = Route.useNavigate(), read = useServerFn(readFib);
  const live = search.view === "live";
  const input = { view: live ? "live" as const : "backtest" as const, ...(search.from ? { from: search.from } : {}), ...(search.to ? { to: search.to } : {}), ...(search.coin ? { coin: search.coin } : {}), ...(search.status ? { status: search.status } : {}), ...(search.page ? { page: search.page } : {}) };
  const q = useQuery({ queryKey: ["fib", input], queryFn: () => read({ data: input }), refetchInterval: live ? 5000 : 60_000, placeholderData: (prev) => (prev && (prev as Data).view === input.view ? prev : undefined) });
  const set = (patch: Record<string, string | number | undefined>) => { void navigate({ to: ".", search: (prev) => validate({ ...prev, ...patch }) }); };
  const head = (
    <div className="space-y-3">
      <div>
        <h1 className="text-lg font-semibold">Fib Scalper — 1-Minute Fibonacci Scalping signals</h1>
        <p className="text-sm text-muted-foreground">Break of structure → 0.50–0.618 retracement → target at the previous swing. NEAR, LINK and PENGU on Binance USDT-M futures 1-minute candles. <span className="text-foreground">Signals and reports only: no orders, no account, no Telegram.</span></p>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={cn(btn, !live && on)} onClick={() => set({ view: undefined, from: undefined, to: undefined, coin: undefined, status: undefined, page: undefined })}>Historical backtest</button>
        <button type="button" className={cn(btn, live && on)} onClick={() => set({ view: "live", from: undefined, to: undefined, coin: undefined, status: undefined, page: undefined })}>Live signals</button>
      </div>
    </div>
  );
  if (q.isLoading) return <div className="space-y-4">{head}<p className="text-sm text-muted-foreground">Loading signal reports…</p></div>;
  if (q.error || !q.data) return <div className="space-y-4">{head}<p className="text-sm text-short">Could not load the signal reports: {q.error?.message}</p></div>;
  const d = q.data as Data, all = sum(d.report.coins), pages = Math.max(1, Math.ceil(d.matching / d.pageSize)), f = d.feed?.payload, now = d.serverTime;
  const reportAge = d.feed ? now - Date.parse(d.feed.updated_at) : Infinity, running = !!f && f.phase !== "STOPPED" && reportAge < 45_000;
  const conn = !f ? "NOT STARTED" : running ? (f.websocket === "OPEN" ? "CONNECTED" : f.websocket) : "OFFLINE";
  const skipTotal = d.report.skips.reduce((a, k) => a + k.n, 0);
  return (
    <div className="space-y-4">
      {head}

      {live ? (
        <Card title="Live market data" note={d.feed ? `Last report ${Math.max(0, Math.round(reportAge / 1000))}s ago` : "The live monitor has not reported yet"}>
          {!running && <p className="mb-3 rounded border border-waiting/40 bg-waiting/10 p-2 text-xs text-waiting">The live monitor is not running right now, so the readings below are its last saved ones, not live data. No new live signals are generated while it is off.</p>}
          <div className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4 lg:grid-cols-6">
            <Stat label="Connection status" value={conn} className={tone(conn === "CONNECTED" ? "CONNECTED" : "OFFLINE")} />
            <Stat label="Last market-data update" value={f?.last_message_received_ms ? clock(f.last_message_received_ms) : "—"} />
            <Stat label="Data latency (average)" value={ms(f?.latency_all.avg_ms)} />
            <Stat label="Latency (min / max)" value={f?.latency_all.samples ? `${ms(f.latency_all.min_ms)} / ${ms(f.latency_all.max_ms)}` : "—"} />
            <Stat label="Reconnections" value={f?.reconnections ?? "—"} />
            <Stat label="Running since" value={f ? `${stamp(f.started_at_ms)} UTC` : "—"} />
          </div>
          {f && <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[860px] text-xs">
            <thead className="border-b border-border text-muted-foreground"><tr><th className={th}>Coin</th><th className={th}>Status</th><th className={th}>Last price</th><th className={th}>Last update</th><th className={th}>Last closed candle</th><th className={th}>Latency now / avg / max</th><th className={th}>Candle close delay</th><th className={th}>Candles</th><th className={th}>Backfilled</th><th className={th}>Late</th><th className={th}>Stale warnings</th><th className={th}>Setups skipped (stale)</th></tr></thead>
            <tbody>{Object.entries(f.symbols).map(([sym, c]) => { const st = running ? c.phase : "OFFLINE"; return (
              <tr key={sym} className="border-b border-border/50"><td className={td}>{sym}</td><td className={cn(td, tone(st))}>{st}</td><td className={td}>{px(c.last_price)}</td><td className={td}>{clock(c.last_update_received_ms)}</td>
                <td className={td}>{c.last_closed_candle_open_ms ? stamp(c.last_closed_candle_open_ms).slice(11) : "—"}</td><td className={td}>{ms(c.latency.last_ms)} / {ms(c.latency.avg_ms)} / {ms(c.latency.max_ms)}</td><td className={td}>{ms(c.candle_close_delay.avg_ms)}</td>
                <td className={td}>{c.candles_processed}</td><td className={td}>{c.missed_candles_backfilled}</td><td className={td}>{c.late_candles}</td><td className={td}>{c.stale_warnings}</td><td className={td}>{c.setups_skipped_stale}</td></tr>); })}</tbody>
          </table></div>}
          <p className="mt-3 text-[11px] text-muted-foreground">Latency = time between Binance stamping a candle update and this monitor receiving it, corrected for the clock difference. Signals are generated only from a closed candle that arrived on the stream within 20 seconds while the feed was fresh; backfilled or late candles can settle an open signal but never create one.</p>
        </Card>
      ) : (
        <Card title="Backtest period" note="Real Binance USDT-M futures 1-minute candles">
          <div className="flex flex-wrap items-end gap-3 text-xs">
            <label className="grid gap-1"><span className="text-muted-foreground">From (UTC)</span><input type="date" className="rounded border border-border bg-background px-2 py-1 font-mono" value={d.from} onChange={(e) => set({ from: e.target.value || undefined, page: undefined })} /></label>
            <label className="grid gap-1"><span className="text-muted-foreground">To (UTC, inclusive)</span><input type="date" className="rounded border border-border bg-background px-2 py-1 font-mono" value={d.to} onChange={(e) => set({ to: e.target.value || undefined, page: undefined })} /></label>
            <div className="flex flex-wrap gap-2">{d.runs.map((r) => { const a = r.range_from.slice(0, 10), b = new Date(Date.parse(r.range_to) - 86_400_000).toISOString().slice(0, 10); return (
              <button key={r.id} type="button" className={cn(btn, d.from === a && d.to === b && on)} onClick={() => set({ from: a, to: b, page: undefined })}>{new Date(r.range_from).toLocaleString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" })}</button>); })}</div>
          </div>
          <p className="mt-3 text-[11px] text-muted-foreground">Any dates inside the months already processed can be selected ({d.runs.length ? d.runs.map((r) => r.range_from.slice(0, 7)).join(", ") : "none yet"}). A month that has not been processed shows no signals until its candles are run through the backtester.</p>
        </Card>
      )}

      {live && <Card title="Latest live signal">
        {!d.latest ? <p className="text-sm text-muted-foreground">No live signal has been generated yet.</p> : <div className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4 lg:grid-cols-7">
          <Stat label="Coin" value={d.latest.symbol} /><Stat label="Side" value={d.latest.direction} className={d.latest.direction === "LONG" ? "text-long" : "text-short"} /><Stat label="Signal time (UTC)" value={stamp(d.latest.generated_at)} />
          <Stat label="Entry" value={px(d.latest.entry)} /><Stat label="Stop Loss" value={px(d.latest.stop)} className="text-short" /><Stat label="Take Profit" value={px(d.latest.target)} className="text-long" /><Stat label="Status" value={d.latest.status === "ACTIVE" ? (d.latest.filled_at ? "ACTIVE (entered)" : "ACTIVE (waiting)") : d.latest.status} className={tone(d.latest.status)} />
        </div>}
      </Card>}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Tile label="Total signals" value={all.total} /><Tile label="Total TP hit" value={all.tp} className="text-long" /><Tile label="Total Stop Loss hit" value={all.sl} className="text-short" /><Tile label="Active signals" value={all.active} className="text-active" />
        <Tile label="Missed entries" value={all.missed} className="text-waiting" /><Tile label="Invalidated signals" value={all.invalidated} className="text-waiting" /><Tile label="Ambiguous signals" value={all.ambiguous} /><Tile label="Win rate (TP vs SL)" value={winRate(all)} />
      </div>

      <Card title={live ? "Live results per coin" : "Results per coin"} note={`${d.from} to ${d.to} UTC · ${live ? "real-time signals only" : "historical backtest only"}`}>
        <div className="overflow-x-auto"><table className="w-full min-w-[1040px] text-xs">
          <thead className="border-b border-border text-muted-foreground"><tr><th className={th}>Coin</th><th className={th}>Signals</th><th className={th}>Long</th><th className={th}>Short</th><th className={th}>Entries filled</th><th className={th}>TP hit</th><th className={th}>SL hit</th><th className={th}>Active</th><th className={th}>Missed</th><th className={th}>Invalidated</th><th className={th}>Ambiguous</th><th className={th}>Win rate</th><th className={th}>Avg trade duration</th><th className={th}>R before costs</th><th className={th}>Net R after costs</th></tr></thead>
          <tbody>{[...d.report.coins, all].map((r) => (
            <tr key={r.symbol} className={cn("border-b border-border/50", r.symbol === "ALL" && "font-semibold")}><td className={td}>{r.symbol === "ALL" ? "Combined" : r.symbol}</td><td className={td}>{r.total}</td><td className={cn(td, "text-long")}>{r.long}</td><td className={cn(td, "text-short")}>{r.short}</td><td className={td}>{r.filled}</td>
              <td className={cn(td, "text-long")}>{r.tp}</td><td className={cn(td, "text-short")}>{r.sl}</td><td className={td}>{r.active}</td><td className={td}>{r.missed}</td><td className={td}>{r.invalidated}</td><td className={td}>{r.ambiguous}</td><td className={td}>{winRate(r)}</td><td className={td}>{mins(Number(r.seconds), r.closed)}</td>
              <td className={cn(td, Number(r.gross_r) >= 0 ? "text-long" : "text-short")}>{rr(Number(r.gross_r))}</td><td className={cn(td, Number(r.net_r) >= 0 ? "text-long" : "text-short")}>{rr(Number(r.net_r))}</td></tr>))}</tbody>
        </table></div>
        <p className="mt-3 text-[11px] text-muted-foreground">"Signals" counts every generated signal; "Entries filled" counts only those where price actually traded through the 0.618 entry. Win rate = TP ÷ (TP + SL). Net R subtracts the maker fee on entry and target (0.02% each), and on a stop the taker fee (0.05%), 0.02% slippage and one tick of spread. Ambiguous signals are left out of R.</p>
      </Card>

      {live && <Card title="Active live signals" note="Signal tracking only — not an account position">
        {!d.active.length ? <p className="text-sm text-muted-foreground">No live signal is active.</p> : <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-xs">
          <thead className="border-b border-border text-muted-foreground"><tr><th className={th}>Signal</th><th className={th}>Side</th><th className={th}>Signal time (UTC)</th><th className={th}>Entry</th><th className={th}>Stop Loss</th><th className={th}>Take Profit</th><th className={th}>Price now</th><th className={th}>State</th></tr></thead>
          <tbody>{d.active.map((s) => <tr key={s.id} className="border-b border-border/50"><td className={td}>{s.id}</td><td className={cn(td, s.direction === "LONG" ? "text-long" : "text-short")}>{s.direction}</td><td className={td}>{stamp(s.generated_at)}</td><td className={td}>{px(s.entry)}</td><td className={td}>{px(s.stop)}</td><td className={td}>{px(s.target)}</td>
            <td className={td}>{px(f?.symbols[s.symbol]?.last_price)}{!running ? " (saved)" : ""}</td><td className={cn(td, "text-active")}>{s.filled_at ? "Entry filled, waiting for TP or SL" : "Waiting for the 0.618 entry"}</td></tr>)}</tbody>
        </table></div>}
      </Card>}

      <Card title="Daily signal report" note="By signal date (UTC)">
        {!d.report.days.length ? <p className="text-sm text-muted-foreground">No signals in this period.</p> : <div className="max-h-96 overflow-auto"><table className="w-full min-w-[820px] text-xs">
          <thead className="sticky top-0 border-b border-border bg-card text-muted-foreground"><tr><th className={th}>Day</th><th className={th}>Signals</th><th className={th}>Long</th><th className={th}>Short</th><th className={th}>Filled</th><th className={th}>TP</th><th className={th}>SL</th><th className={th}>Active</th><th className={th}>Missed</th><th className={th}>Invalidated</th><th className={th}>Ambiguous</th><th className={th}>Win rate</th><th className={th}>Net R</th></tr></thead>
          <tbody>{d.report.days.map((r) => <tr key={r.day} className="border-b border-border/50"><td className={td}>{r.day}</td><td className={td}>{r.total}</td><td className={td}>{r.long}</td><td className={td}>{r.short}</td><td className={td}>{r.filled}</td><td className={cn(td, "text-long")}>{r.tp}</td><td className={cn(td, "text-short")}>{r.sl}</td><td className={td}>{r.active}</td><td className={td}>{r.missed}</td><td className={td}>{r.invalidated}</td><td className={td}>{r.ambiguous}</td><td className={td}>{winRate(r)}</td><td className={cn(td, Number(r.net_r) >= 0 ? "text-long" : "text-short")}>{rr(Number(r.net_r))}</td></tr>)}</tbody>
        </table></div>}
      </Card>

      <Card title="Signal-by-signal history" note={`${d.matching} signal${d.matching === 1 ? "" : "s"} match`}>
        <div className="mb-3 flex flex-wrap gap-2">
          <button type="button" className={cn(btn, !search.coin && on)} onClick={() => set({ coin: undefined, page: undefined })}>All coins</button>
          {COINS.map((c) => <button key={c} type="button" className={cn(btn, search.coin === c && on)} onClick={() => set({ coin: c, page: undefined })}>{c.replace("USDT", "")}</button>)}
          <span className="mx-1 self-center text-muted-foreground">·</span>
          <button type="button" className={cn(btn, !search.status && on)} onClick={() => set({ status: undefined, page: undefined })}>All outcomes</button>
          {STATUSES.map((s) => <button key={s} type="button" className={cn(btn, search.status === s && on)} onClick={() => set({ status: s, page: undefined })}>{s}</button>)}
        </div>
        {!d.signals.length ? <p className="text-sm text-muted-foreground">No signals match.</p> : <div className="overflow-x-auto"><table className="w-full min-w-[1040px] text-xs">
          <thead className="border-b border-border text-muted-foreground"><tr><th className={th}>Signal ID</th><th className={th}>Coin</th><th className={th}>Side</th><th className={th}>Signal time (UTC)</th><th className={th}>Entry</th><th className={th}>Stop Loss</th><th className={th}>Take Profit</th><th className={th}>R/R</th><th className={th}>Entry filled</th><th className={th}>Outcome</th><th className={th}>TP/SL hit time</th><th className={th}>Net R</th></tr></thead>
          <tbody>{d.signals.map((s) => (
            <tr key={s.id} className="border-b border-border/50 align-top">
              <td className={td}><details><summary className="cursor-pointer">{s.id}</summary><Details s={s} /></details></td>
              <td className={td}>{s.symbol.replace("USDT", "")}</td><td className={cn(td, s.direction === "LONG" ? "text-long" : "text-short")}>{s.direction}</td><td className={td}>{stamp(s.generated_at)}</td><td className={td}>{px(s.entry)}</td><td className={td}>{px(s.stop)}</td><td className={td}>{px(s.target)}</td><td className={td}>1:{Number(s.rr).toFixed(2)}</td>
              <td className={td}>{s.filled_at ? stamp(s.filled_at).slice(5) : "no"}</td><td className={cn(td, tone(s.status))}>{s.status}</td><td className={td}>{s.status === "TP HIT" || s.status === "SL HIT" ? stamp(s.exit_at).slice(5) : "—"}</td>
              <td className={cn(td, s.net_r === null ? "" : Number(s.net_r) >= 0 ? "text-long" : "text-short")}>{s.net_r === null ? "—" : `${Number(s.net_r).toFixed(2)}R`}</td>
            </tr>))}</tbody>
        </table></div>}
        {pages > 1 && <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
          <button type="button" className={btn} disabled={d.page <= 1} onClick={() => set({ page: d.page - 1 })}>Previous</button><span>Page {d.page} of {pages}</span><button type="button" className={btn} disabled={d.page >= pages} onClick={() => set({ page: d.page + 1 })}>Next</button>
        </div>}
      </Card>

      <Card title="Setups that did not become signals" note={`${skipTotal} recorded with a reason`}>
        {!d.report.skips.length ? <p className="text-sm text-muted-foreground">Nothing recorded in this period.</p> : <>
          <div className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3 lg:grid-cols-5">{d.report.skips.map((k) => <Stat key={k.reason} label={k.reason} value={k.n} />)}</div>
          <div className="mt-4 text-[11px] uppercase text-muted-foreground">Most recent</div>
          <ul className="mt-1 space-y-1 text-xs">{d.skips.map((k, i) => <li key={i} className="grid grid-cols-[auto_auto_minmax(0,1fr)] gap-3"><span className="font-mono text-muted-foreground">{stamp(k.at)}</span><span className="font-mono">{k.symbol.replace("USDT", "")} {k.direction}</span><span className="min-w-0 text-muted-foreground"><span className="text-foreground">{k.reason}:</span> {k.detail}</span></li>)}</ul>
        </>}
      </Card>

      {live && f && <Card title="Live feed log" note="Connections, backfilled candles and stale-data warnings">
        {!f.events.length ? <p className="text-sm text-muted-foreground">Nothing logged yet.</p> : <ul className="max-h-72 space-y-1 overflow-y-auto text-xs">{f.events.map((e, i) => <li key={i} className="grid grid-cols-[auto_auto_minmax(0,1fr)] gap-3"><span className="font-mono text-muted-foreground">{stamp(e.at)}</span><span className="font-mono">{e.kind}{e.symbol ? ` ${e.symbol.replace("USDT", "")}` : ""}</span><span className="min-w-0 text-muted-foreground">{e.detail}</span></li>)}</ul>}
      </Card>}

      <Card title="Rules used and limitations">
        <ul className="list-disc space-y-1 pl-4 text-xs text-muted-foreground">
          <li><span className="text-foreground">Swings:</span> a swing high/low is a candle whose high/low is strictly beyond the 3 candles on each side; it is only used 3 candles later, once it is known. Nothing is drawn with hindsight.</li>
          <li><span className="text-foreground">Break of structure:</span> a 1-minute candle must close beyond the latest swing; wick-only breaks are ignored. Bullish breaks need a higher low, bearish breaks a lower high, otherwise the setup is recorded as skipped.</li>
          <li><span className="text-foreground">Signal:</span> created at the close of the first candle that makes no new extreme after the break. Entry = 0.618 retracement (limit order), Stop Loss = 0.02% beyond the impulse start, Take Profit = the impulse extreme (the previous swing). These never change afterwards.</li>
          <li><span className="text-foreground">Fills:</span> an entry counts as filled only when price trades at least one tick through it; an exact touch does not. Not filled within 60 minutes, or price runs past the target first = MISSED ENTRY. An opposite confirmed break before the fill = INVALIDATED.</li>
          <li><span className="text-foreground">Ambiguous:</span> when one 1-minute candle contains both TP and SL (or the entry and TP), the order cannot be verified from 1-minute data, so it is AMBIGUOUS and never counted as a win.</li>
          <li><span className="text-foreground">Filters:</span> impulses under 0.20% of price or under 2 × ATR are skipped as chop; setups in sessions with under half the 24-hour average volume are skipped. One signal per coin at a time.</li>
          <li><span className="text-foreground">Limits:</span> the strategy is discretionary, so these fixed rules are one objective reading of it, not the author's own trades. Results are theoretical R on last-price candles: no order-book queue position, real spread is assumed to be one tick, and a TP is counted when price touches it. The rule values were fixed on 20–31 May data before June was run; May therefore contains those development days.</li>
          <li><span className="text-foreground">Historical and live results are kept apart:</span> this page never mixes them.</li>
        </ul>
      </Card>
    </div>
  );
}
