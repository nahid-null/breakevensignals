import { z } from 'zod';
import type { Json } from '@/integrations/supabase/types';

/**
 * Plan-43 Fibonacci scalping signal tracker storage (signals and reports only; nothing here can trade).
 * Written by the separate research runner through the shared-secret route, read by the Fib Scalper page.
 */
const SYMBOL = z.enum(['NEARUSDT', 'LINKUSDT', 'PENGUUSDT']);
export const FIB_STATUSES = ['TP HIT', 'SL HIT', 'ACTIVE', 'MISSED ENTRY', 'INVALIDATED', 'AMBIGUOUS'] as const;
const price = z.number().positive().finite(), time = z.number().int().positive(), facts = z.record(z.string(), z.union([z.number(), z.string()]));
type Shape = { direction: 'LONG' | 'SHORT'; entry: number; stop: number; target: number; fib: Record<string, number> };
/** A saved signal must be the strategy's own setup: entry inside the 0.50–0.618 retracement zone, target at the impulse extreme, stop beyond the 1.0 level. */
export function validFibSignal(s: Shape) {
  const end = s.fib['0'], start = s.fib['1'], sign = s.direction === 'LONG' ? 1 : -1;
  if (end === undefined || start === undefined) return false;
  const range = sign * (end - start);
  if (!(range > 0)) return false;
  // The entry is rounded to the coin's price tick, so on a small impulse it can land anywhere from the 0.50 level to just past 0.618 — never outside the golden zone.
  const depth = (sign * (end - s.entry)) / range;
  return s.target === end && depth >= 0.5 - 1e-9 && depth <= 0.668 && sign * (s.stop - start) < 0 && sign * (s.entry - s.stop) > 0;
}
const signal = z.object({
  id: z.string().min(8).max(60), source: z.enum(['LIVE', 'BACKTEST']), symbol: SYMBOL, direction: z.enum(['LONG', 'SHORT']), generated_at: time, market_price: price, entry: price, stop: price, target: price,
  fib: z.record(z.string(), z.number()), bos: facts, anchors: facts, reasoning: z.string().max(1500), after_sl_flip: z.boolean(), status: z.enum(FIB_STATUSES),
  filled_at: time.nullable(), exit_at: time.nullable(), exit_price: price.nullable(), exit_reason: z.string().max(500).nullable(), gross_r: z.number().nullable(), net_r: z.number().nullable(), latency: facts.nullable(),
}).refine(validFibSignal, 'Signal entry is not in the 0.50–0.618 retracement zone with its target at the impulse extreme and its stop beyond the 1.0 level');
export const fibRequest = z.discriminatedUnion('action', [
  z.object({ action: z.literal('signals'), data: z.array(signal).min(1).max(120) }),
  z.object({ action: z.literal('skips'), data: z.array(z.object({ source: z.enum(['LIVE', 'BACKTEST']), symbol: SYMBOL, at: time, direction: z.enum(['LONG', 'SHORT']), reason: z.string().max(60), detail: z.string().max(600) })).min(1).max(320) }),
  z.object({ action: z.literal('run'), data: z.object({ id: z.string().min(5).max(40), from: time, to: time }).passthrough() }),
  z.object({ action: z.literal('feed'), data: z.record(z.string(), z.unknown()) }),
  z.object({ action: z.literal('active'), data: z.unknown().optional() }),
]);

async function db() { return (await import('@/integrations/supabase/client.server')).supabaseAdmin; }
const iso = (ms: number | null) => (ms == null ? null : new Date(ms).toISOString());
const fail = (e: { message: string } | null) => { if (e) throw new Error(e.message); };

export async function handleFib(input: z.infer<typeof fibRequest>) {
  const client = await db();
  if (input.action === 'signals') {
    const result = (s: (typeof input.data)[number]) => ({ status: s.status, filled_at: iso(s.filled_at), exit_at: iso(s.exit_at), exit_price: s.exit_price, exit_reason: s.exit_reason, gross_r: s.gross_r, net_r: s.net_r });
    // A new signal is inserted once; its Entry, Stop Loss and Take Profit are never rewritten afterwards — only the outcome fields are updated.
    const created = await client.from('fib_signals').upsert(input.data.map((s) => ({
      id: s.id, source: s.source, symbol: s.symbol, direction: s.direction, generated_at: iso(s.generated_at)!, market_price: s.market_price, entry: s.entry, stop: s.stop, target: s.target,
      rr: Math.abs(s.target - s.entry) / Math.abs(s.entry - s.stop), fib: s.fib, bos: s.bos, anchors: s.anchors, reasoning: s.reasoning, after_sl_flip: s.after_sl_flip, latency: s.latency as Json, ...result(s),
    })), { onConflict: 'id', ignoreDuplicates: true }).select('id');
    fail(created.error);
    const fresh = new Set((created.data ?? []).map((r) => r.id));
    for (const s of input.data) if (!fresh.has(s.id)) fail((await client.from('fib_signals').update({ ...result(s), updated_at: new Date().toISOString() }).eq('id', s.id).eq('source', s.source)).error);
    return { ok: true, saved: input.data.length };
  }
  if (input.action === 'skips') {
    fail((await client.from('fib_skips').upsert(input.data.map((k) => ({ ...k, at: iso(k.at)! })), { onConflict: 'source,symbol,at,direction,reason', ignoreDuplicates: true })).error);
    return { ok: true, saved: input.data.length };
  }
  if (input.action === 'run') {
    fail((await client.from('fib_runs').upsert({ id: input.data.id, range_from: iso(input.data.from)!, range_to: iso(input.data.to)!, summary: input.data as unknown as NonNullable<Json>, created_at: new Date().toISOString() }, { onConflict: 'id' })).error);
    return { ok: true };
  }
  if (input.action === 'feed') {
    fail((await client.from('fib_feed').upsert({ id: 'live', payload: input.data as NonNullable<Json>, updated_at: new Date().toISOString() }, { onConflict: 'id' })).error);
    return { ok: true };
  }
  const r = await client.from('fib_signals').select('*').eq('source', 'LIVE').eq('status', 'ACTIVE').order('generated_at', { ascending: true }).limit(20);
  fail(r.error);
  return { ok: true, active: r.data };
}

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
export const fibQuery = z.object({ view: z.enum(['backtest', 'live']), from: day.optional(), to: day.optional(), coin: SYMBOL.optional(), status: z.enum(FIB_STATUSES).optional(), page: z.number().int().min(1).max(100_000).optional() });
export const FIB_PAGE = 25;

export async function readFibDashboard(q: z.infer<typeof fibQuery>) {
  const client = await db(), source = q.view === 'live' ? 'LIVE' : 'BACKTEST', live = source === 'LIVE';
  // Backtest view defaults to the June 2026 study; the live view to everything recorded. "to" is inclusive on screen.
  const from = q.from ?? (live ? '2026-01-01' : '2026-06-01'), to = q.to ?? (live ? '2099-12-31' : '2026-06-30');
  const start = `${from}T00:00:00Z`, end = new Date(Date.parse(`${to}T00:00:00Z`) + 86_400_000).toISOString(), page = q.page ?? 1;
  const cols = 'id,source,symbol,direction,generated_at,market_price,entry,stop,target,rr,fib,bos,anchors,reasoning,after_sl_flip,status,filled_at,exit_at,exit_price,exit_reason,gross_r,net_r,latency';
  let list = client.from('fib_signals').select(cols, { count: 'exact' }).eq('source', source).gte('generated_at', start).lt('generated_at', end);
  if (q.coin) list = list.eq('symbol', q.coin);
  if (q.status) list = list.eq('status', q.status);
  const [report, signals, skips, runs, feed, active, latest] = await Promise.all([
    client.rpc('fib_report', { p_source: source, p_from: start, p_to: end }),
    list.order('generated_at', { ascending: false }).order('id').range((page - 1) * FIB_PAGE, page * FIB_PAGE - 1),
    client.from('fib_skips').select('symbol,at,direction,reason,detail').eq('source', source).gte('at', start).lt('at', end).order('at', { ascending: false }).order('id').limit(15),
    client.from('fib_runs').select('id,range_from,range_to,summary,created_at').order('range_from', { ascending: true }).limit(60),
    live ? client.from('fib_feed').select('payload,updated_at').eq('id', 'live').maybeSingle() : Promise.resolve({ data: null, error: null }),
    live ? client.from('fib_signals').select(cols).eq('source', 'LIVE').eq('status', 'ACTIVE').order('generated_at', { ascending: false }).limit(10) : Promise.resolve({ data: [], error: null }),
    live ? client.from('fib_signals').select(cols).eq('source', 'LIVE').order('generated_at', { ascending: false }).order('id').limit(1) : Promise.resolve({ data: [], error: null }),
  ]);
  for (const r of [report, signals, skips, runs, feed, active, latest]) fail(r.error);
  return JSON.parse(JSON.stringify({ serverTime: Date.now(), view: q.view, from, to, page, pageSize: FIB_PAGE, matching: signals.count ?? 0, report: report.data, signals: signals.data ?? [], skips: skips.data ?? [], runs: runs.data ?? [],
    feed: feed.data, active: active.data ?? [], latest: latest.data?.[0] ?? null }));
}
