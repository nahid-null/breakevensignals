import type * as React from "react";
import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { readResearch } from "@/lib/research.functions";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/research")({
  head: () => ({ meta: [
    { title: "AI Signal Lab — NAHID Signal Terminal" },
    { name: "description", content: "Research-only order-flow signal tracker for NEAR, LINK and PENGU: live Binance data latency, 1:3 signals and their TP/SL results. No trades are placed." },
    { property: "og:title", content: "AI Signal Lab — research signal tracker" },
    { property: "og:description", content: "Live Binance feed latency, order-flow signals with fixed 1:3 targets, and TP/SL tracking. Signals only." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: ResearchPage,
});

type Lat = { samples: number; avg_ms?: number; min_ms?: number; max_ms?: number; p95_ms?: number; last_ms?: number };
type Candle = { open_time: number; exchange_ms: number; recv_ms: number; closed: boolean };
type Coin = { phase: string; in_sync: boolean; last_price: number | null; best_bid: number | null; best_ask: number | null; last_trade_exchange_ms: number | null; last_trade_received_ms: number | null;
  candles: Record<string, Candle>; trade_latency: Lat; book_latency: Lat; processing: Lat; missed_events: number; sequence_gaps: number; delayed_events: number; stale_warnings: number;
  candle_checks_ok: number; candle_checks_failed: number; candle_closes_evaluated: number; active_signal: string | null };
type Feed = { phase: string; websocket: string; started_at_ms: number; reported_at_local_ms: number; last_message_received_ms: number | null; messages: number; connections: number; disconnections: number; reconnections: number;
  clock_offset_ms: number; clock_round_trip_ms: number | null; trade_latency_all: Lat; signals_generated: number; last_signal_at_ms: number | null; signal_delay_after_close: Lat; decision_processing: Lat; symbols: Record<string, Coin> };
type Signal = { id: string; source: string; symbol: string; direction: "LONG" | "SHORT"; generated_at: string; market_price: number; entry: number; stop: number; target: number; rr: number; quality: string; score: number; score_needed: number;
  setup: string; level: string; htf_context: string; evidence: string[]; status: string; exit_at: string | null; exit_price: number | null; exit_reason: string | null; result_r: number | null; later_outcome: string | null; latency: Record<string, number | string> | null };
type Stats = { total: number; long: number; short: number; active: number; tp: number; sl: number; invalidated: number; ambiguous: number };
type Dashboard = { serverTime: number; feed: { payload: Feed; updated_at: string } | null; events: { at: string; kind: string; symbol: string | null; detail: string }[]; live: Signal[]; backtest: Signal[]; liveStats: Stats; backtestStats: Stats };

const px = (n: unknown) => (n === null || n === undefined || Number.isNaN(Number(n)) ? "—" : Number(Number(n).toPrecision(7)).toString());
const ms = (n: number | undefined | null) => (n === undefined || n === null ? "—" : `${n < 10 ? n.toFixed(1) : Math.round(n)} ms`);
const clock = (t: number | string | null | undefined) => (t ? new Date(t).toISOString().slice(11, 19) : "—");
const stamp = (t: number | string | null | undefined) => (t ? `${new Date(t).toISOString().slice(0, 16).replace("T", " ")} UTC` : "—");
const short = (t: number | string | null | undefined) => (t ? `${new Date(t).toISOString().slice(5, 16).replace("T", " ")} UTC` : "—");
const ago = (from: number, to: number) => { const s = Math.max(0, Math.round((to - from) / 1000)); return s < 90 ? `${s}s` : s < 5400 ? `${Math.round(s / 60)} min` : s < 172_800 ? `${(s / 3600).toFixed(1)} h` : `${Math.round(s / 86_400)} d`; };
const statusTone = (s: string) => (s === "TP HIT" || s === "LIVE" || s === "OPEN" ? "text-long" : s === "SL HIT" || s === "OFFLINE" || s === "STOPPED" || s === "DISCONNECTED" ? "text-short" : s === "ACTIVE" ? "text-active" : "text-waiting");
const winRate = (s: Stats) => (s.tp + s.sl > 0 ? `${((s.tp / (s.tp + s.sl)) * 100).toFixed(1)}%` : "—");

function Card({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return <section className="rounded-md border border-border bg-card p-4"><div className="mb-3 flex flex-wrap items-baseline justify-between gap-2"><h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{title}</h2>{note && <span className="text-[11px] text-muted-foreground">{note}</span>}</div>{children}</section>;
}
function Stat({ label, value, className }: { label: string; value: React.ReactNode; className?: string }) {
  return <div className="min-w-0"><div className="text-[11px] uppercase text-muted-foreground">{label}</div><div className={cn("truncate font-mono text-base", className)}>{value}</div></div>;
}
const th = "px-2 py-1.5 text-left font-medium", td = "px-2 py-1.5 font-mono";

function StatsBlock({ title, s }: { title: string; s: Stats }) {
  return <div><div className="mb-2 text-xs font-semibold">{title}</div>
    <div className="grid grid-cols-3 gap-x-4 gap-y-3 sm:grid-cols-5">
      <Stat label="Total signals" value={s.total} /><Stat label="Long" value={s.long} className="text-long" /><Stat label="Short" value={s.short} className="text-short" />
      <Stat label="TP wins" value={s.tp} className="text-long" /><Stat label="SL losses" value={s.sl} className="text-short" /><Stat label="Active" value={s.active} className="text-active" />
      <Stat label="Invalidated" value={s.invalidated} className="text-waiting" /><Stat label="Ambiguous" value={s.ambiguous} /><Stat label="Win rate (TP vs SL)" value={winRate(s)} />
    </div></div>;
}

function SignalTable({ rows, label }: { rows: Signal[]; label: string }) {
  const [page, setPage] = useState(0); const size = 15, pages = Math.max(1, Math.ceil(rows.length / size)), p = Math.min(page, pages - 1);
  if (!rows.length) return <p className="text-sm text-muted-foreground">No {label} yet.</p>;
  return <div>
    <div className="overflow-x-auto"><table className="w-full min-w-[900px] text-xs">
      <thead className="border-b border-border text-muted-foreground"><tr><th className={th}>Signal</th><th className={th}>Side</th><th className={th}>Signal time</th><th className={th}>Entry</th><th className={th}>Stop Loss</th><th className={th}>Take Profit</th><th className={th}>R/R</th><th className={th}>Quality</th><th className={th}>Result</th><th className={th}>Exit</th></tr></thead>
      <tbody>{rows.slice(p * size, p * size + size).map((s) => (
        <tr key={s.id} className="border-b border-border/50 align-top">
          <td className={td}><details><summary className="cursor-pointer">{s.id}</summary>
            <div className="mt-2 max-w-[640px] space-y-1 whitespace-normal font-sans text-[11px] text-muted-foreground">
              <div><span className="text-foreground">Setup:</span> {s.setup} — {s.level} (evidence {s.score} of {s.score_needed} needed)</div>
              <div><span className="text-foreground">Market price at signal:</span> {px(s.market_price)}</div>
              <div><span className="text-foreground">Higher timeframe:</span> {s.htf_context}</div>
              <ul className="list-disc pl-4">{s.evidence.map((e, i) => <li key={i}>{e}</li>)}</ul>
              {s.exit_reason && <div><span className="text-foreground">Outcome:</span> {s.exit_reason}</div>}
              {s.later_outcome && <div><span className="text-foreground">After invalidation:</span> {s.later_outcome}</div>}
              {s.latency && <div><span className="text-foreground">Timing:</span> signal {String(s.latency["signal_delay_after_candle_close_ms"])} ms after the candle close; feed latency {String(s.latency["last_trade_feed_latency_ms"])} ms; decision {String(s.latency["decision_processing_ms"])} ms</div>}
            </div></details></td>
          <td className={cn(td, s.direction === "LONG" ? "text-long" : "text-short")}>{s.direction}</td>
          <td className={td}>{stamp(s.generated_at)}</td><td className={td}>{px(s.entry)}</td><td className={td}>{px(s.stop)}</td><td className={td}>{px(s.target)}</td><td className={td}>1:{Number(s.rr).toFixed(2)}</td>
          <td className={td}>{s.quality.slice(0, 1)}</td><td className={cn(td, statusTone(s.status))}>{s.status}</td><td className={td}>{s.exit_at ? `${stamp(s.exit_at)} @ ${px(s.exit_price)}` : "—"}</td>
        </tr>))}</tbody>
    </table></div>
    {pages > 1 && <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
      <button type="button" className="rounded border border-border px-2 py-1 disabled:opacity-40" disabled={p === 0} onClick={() => setPage(p - 1)}>Previous</button>
      <span>Page {p + 1} of {pages}</span>
      <button type="button" className="rounded border border-border px-2 py-1 disabled:opacity-40" disabled={p >= pages - 1} onClick={() => setPage(p + 1)}>Next</button>
    </div>}
  </div>;
}

function ResearchPage() {
  const read = useServerFn(readResearch);
  const q = useQuery({ queryKey: ["research"], queryFn: () => read(), refetchInterval: 5000 });
  if (q.isLoading) return <p className="p-6 text-sm text-muted-foreground">Loading the signal lab…</p>;
  if (q.error || !q.data) return <p className="p-6 text-sm text-short">Could not load the signal lab: {q.error?.message}</p>;
  const d = q.data as Dashboard, f = d.feed?.payload, now = d.serverTime;
  const reportAge = d.feed ? now - Date.parse(d.feed.updated_at) : Infinity;
  const running = !!f && f.phase !== "STOPPED" && reportAge < 45_000;
  const conn = !f ? "NOT STARTED" : running ? (f.websocket === "OPEN" ? "CONNECTED" : f.websocket) : "OFFLINE";
  const msgAge = f?.last_message_received_ms && running ? f.reported_at_local_ms - f.last_message_received_ms + reportAge : null;
  const active = d.live.filter((s) => s.status === "ACTIVE"), done = d.live.filter((s) => s.status !== "ACTIVE");
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-semibold">AI Signal Lab</h1>
        <p className="text-sm text-muted-foreground">Research only. Order-flow signals for NEAR, LINK and PENGU with a fixed 1:3 target, tracked to Take Profit or Stop Loss. <span className="text-foreground">No orders are placed and no account is used.</span></p>
      </div>

      <Card title="Live market status" note={d.feed ? `Last report ${ago(Date.parse(d.feed.updated_at), now)} ago` : "The live tracker has not reported yet"}>
        {!running && <p className="mb-3 rounded border border-waiting/40 bg-waiting/10 p-2 text-xs text-waiting">The live tracker is not running right now, so the figures below are its last saved readings, not live data. No new live signals are generated while it is off.</p>}
        <div className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4 lg:grid-cols-6">
          <Stat label="Binance connection" value={conn} className={conn === "CONNECTED" ? "text-long" : "text-short"} />
          <Stat label="WebSocket" value={running ? f?.websocket : f ? "STOPPED" : "—"} className={running && f?.websocket === "OPEN" ? "text-long" : "text-short"} />
          <Stat label="Data freshness" value={msgAge === null ? "—" : `${(msgAge / 1000).toFixed(1)}s old`} className={msgAge !== null && msgAge < 20_000 ? "text-long" : "text-waiting"} />
          <Stat label="Latency (average)" value={ms(f?.trade_latency_all.avg_ms)} />
          <Stat label="Latency (min / max)" value={f?.trade_latency_all.samples ? `${ms(f.trade_latency_all.min_ms)} / ${ms(f.trade_latency_all.max_ms)}` : "—"} />
          <Stat label="Last market update" value={f?.last_message_received_ms ? `${clock(f.last_message_received_ms)} UTC` : "—"} />
          <Stat label="Last signal generated" value={f?.last_signal_at_ms ? short(f.last_signal_at_ms) : "none yet"} />
          <Stat label="Signal delay after candle close" value={ms(f?.signal_delay_after_close.avg_ms)} />
          <Stat label="Decision time" value={ms(f?.decision_processing.avg_ms)} />
          <Stat label="Reconnections" value={f?.reconnections ?? "—"} />
          <Stat label="Clock difference to Binance" value={f ? `${ms(f.clock_offset_ms)} (±${ms((f.clock_round_trip_ms ?? 0) / 2)})` : "—"} />
          <Stat label="Running since" value={f ? short(f.started_at_ms) : "—"} />
        </div>
        {f && <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[980px] text-xs">
          <thead className="border-b border-border text-muted-foreground"><tr><th className={th}>Coin</th><th className={th}>Status</th><th className={th}>Last price</th><th className={th}>Bid / Ask</th><th className={th}>Last trade</th><th className={th}>Latency now</th><th className={th}>Average</th><th className={th}>95th pct</th><th className={th}>Min / Max</th><th className={th}>Processing</th><th className={th}>5m / 15m / 1h / 4h candle update</th><th className={th}>Missed</th><th className={th}>Delayed</th><th className={th}>Stale</th><th className={th}>Candle check</th></tr></thead>
          <tbody>{Object.entries(f.symbols).map(([sym, c]) => { const st = running ? c.phase : "OFFLINE"; return (
            <tr key={sym} className="border-b border-border/50">
              <td className={td}>{sym}</td><td className={cn(td, statusTone(st))}>{st}</td><td className={td}>{px(c.last_price)}</td><td className={td}>{px(c.best_bid)} / {px(c.best_ask)}</td><td className={td}>{clock(c.last_trade_exchange_ms)}</td>
              <td className={td}>{ms(c.trade_latency.last_ms)}</td><td className={td}>{ms(c.trade_latency.avg_ms)}</td><td className={td}>{ms(c.trade_latency.p95_ms)}</td><td className={td}>{ms(c.trade_latency.min_ms)} / {ms(c.trade_latency.max_ms)}</td><td className={td}>{ms(c.processing.avg_ms)}</td>
              <td className={td}>{["5m", "15m", "1h", "4h"].map((k) => clock(c.candles[k]?.exchange_ms)).join(" / ")}</td>
              <td className={td}>{c.missed_events}</td><td className={td}>{c.delayed_events}</td><td className={td}>{c.stale_warnings}</td><td className={cn(td, c.candle_checks_failed ? "text-short" : "")}>{c.candle_checks_ok} ok / {c.candle_checks_failed} off</td>
            </tr>); })}</tbody>
        </table></div>}
        <p className="mt-3 text-[11px] text-muted-foreground">Latency = time between Binance stamping a trade event and this tracker receiving it, corrected for the clock difference. "Delayed" counts events that took over 1 second. "Candle check" compares each 5-minute candle built from the trade stream with Binance's own candle.</p>
      </Card>

      <Card title="Signal statistics">
        <div className="grid gap-6 lg:grid-cols-2"><StatsBlock title="Live signals (real-time)" s={d.liveStats} /><StatsBlock title="June 2026 backtest (historical)" s={d.backtestStats} /></div>
      </Card>

      <Card title="Active signal monitoring" note="Signal tracking only — not an account position">
        {!active.length ? <p className="text-sm text-muted-foreground">No live signal is active.</p> : <div className="overflow-x-auto"><table className="w-full min-w-[900px] text-xs">
          <thead className="border-b border-border text-muted-foreground"><tr><th className={th}>Coin</th><th className={th}>Side</th><th className={th}>Entry</th><th className={th}>Current price</th><th className={th}>Stop Loss</th><th className={th}>Take Profit</th><th className={th}>To TP</th><th className={th}>To SL</th><th className={th}>Theoretical PnL</th><th className={th}>Age</th><th className={th}>Status</th></tr></thead>
          <tbody>{active.map((s) => { const cur = f?.symbols[s.symbol]?.last_price ?? null, sign = s.direction === "LONG" ? 1 : -1, risk = Math.abs(s.entry - s.stop);
            const pnl = cur === null ? null : (sign * (cur - s.entry)) / s.entry, r = cur === null ? null : (sign * (cur - s.entry)) / risk; return (
            <tr key={s.id} className="border-b border-border/50">
              <td className={td}>{s.symbol}</td><td className={cn(td, sign > 0 ? "text-long" : "text-short")}>{s.direction}</td><td className={td}>{px(s.entry)}</td><td className={td}>{px(cur)}{!running && cur !== null ? " (saved)" : ""}</td><td className={td}>{px(s.stop)}</td><td className={td}>{px(s.target)}</td>
              <td className={td}>{cur === null ? "—" : `${((Math.abs(s.target - cur) / cur) * 100).toFixed(2)}%`}</td><td className={td}>{cur === null ? "—" : `${((Math.abs(cur - s.stop) / cur) * 100).toFixed(2)}%`}</td>
              <td className={cn(td, pnl === null ? "" : pnl >= 0 ? "text-long" : "text-short")}>{pnl === null || r === null ? "—" : `${pnl >= 0 ? "+" : ""}${(pnl * 100).toFixed(2)}% (${r >= 0 ? "+" : ""}${r.toFixed(2)}R)`}</td>
              <td className={td}>{ago(Date.parse(s.generated_at), now)}</td><td className={cn(td, "text-active")}>OPEN / ACTIVE</td>
            </tr>); })}</tbody>
        </table></div>}
      </Card>

      <Card title="Live signal history" note="Real-time signals that have finished"><SignalTable rows={done} label="finished live signals" /></Card>
      <Card title="June 2026 backtest signals" note="Historical replay of Binance trade data — not live"><SignalTable rows={d.backtest} label="backtest signals" /></Card>

      <Card title="Live feed log" note="Connections, missed data and stale-data warnings">
        {!d.events.length ? <p className="text-sm text-muted-foreground">Nothing logged yet.</p> : <ul className="max-h-72 space-y-1 overflow-y-auto text-xs">{d.events.map((e, i) => (
          <li key={i} className="grid grid-cols-[auto_auto_minmax(0,1fr)] gap-3"><span className="font-mono text-muted-foreground">{stamp(e.at)}</span><span className="font-mono">{e.kind}{e.symbol ? ` ${e.symbol.replace("USDT", "")}` : ""}</span><span className="min-w-0 text-muted-foreground">{e.detail}</span></li>))}</ul>}
      </Card>
    </div>
  );
}
