import { z } from 'zod';
import type { Json } from '@/integrations/supabase/types';

/**
 * Plan-42 research signal tracker storage (signals only; nothing here can trade).
 * Written by the separate research runner through the shared-secret route, read by the AI Signal Lab page.
 */
const SYMBOL = z.enum(['NEARUSDT', 'LINKUSDT', 'PENGUUSDT']);
const price = z.number().positive().finite();
const signal = z.object({
  id: z.string().min(5).max(60), source: z.enum(['LIVE', 'BACKTEST']), symbol: SYMBOL, direction: z.enum(['LONG', 'SHORT']),
  generated_at: z.number().int().positive(), market_price: price, entry: price, stop: price, target: price,
  quality: z.string().max(40), score: z.number(), score_needed: z.number(), setup: z.string().max(80), level: z.string().max(160), htf_context: z.string().max(500),
  evidence: z.array(z.string().max(700)).max(20),
  status: z.enum(['ACTIVE', 'TP HIT', 'SL HIT', 'INVALIDATED', 'AMBIGUOUS']),
  exit_at: z.number().int().positive().nullable(), exit_price: price.nullable(), exit_reason: z.string().max(500).nullable(), result_r: z.number().nullable(),
  later_outcome: z.string().max(200).nullable(), latency: z.record(z.string(), z.union([z.number(), z.string()])).nullable(),
}).refine((s) => {
  // Every signal must be exactly 1:3 and on the correct side of its entry.
  const d = Math.abs(s.entry - s.stop), up = s.direction === 'LONG';
  return d > 0 && (up ? s.stop < s.entry && s.target > s.entry : s.stop > s.entry && s.target < s.entry) && Math.abs(Math.abs(s.target - s.entry) / d - 3) < 1e-6;
}, 'Signal is not an exact 1:3 setup');
export const researchRequest = z.discriminatedUnion('action', [
  z.object({ action: z.literal('signals'), data: z.array(signal).min(1).max(60) }),
  z.object({ action: z.literal('feed'), data: z.record(z.string(), z.unknown()) }),
  z.object({ action: z.literal('events'), data: z.array(z.object({ at: z.number().int().positive(), kind: z.string().max(40), symbol: SYMBOL.nullable(), detail: z.string().max(400) })).min(1).max(100) }),
  z.object({ action: z.literal('active'), data: z.unknown().optional() }),
]);

async function db() { return (await import('@/integrations/supabase/client.server')).supabaseAdmin; }
const iso = (ms: number | null) => (ms == null ? null : new Date(ms).toISOString());

export async function handleResearch(input: z.infer<typeof researchRequest>) {
  const client = await db();
  if (input.action === 'signals') {
    for (const s of input.data) {
      const d = Math.abs(s.entry - s.stop);
      // A new signal is inserted once; its Entry, Stop Loss and Take Profit are never rewritten afterwards.
      const created = await client.from('research_signals').upsert({
        id: s.id, source: s.source, symbol: s.symbol, direction: s.direction, generated_at: iso(s.generated_at)!, market_price: s.market_price, entry: s.entry, stop: s.stop, target: s.target,
        rr: Math.abs(s.target - s.entry) / d, quality: s.quality, score: s.score, score_needed: s.score_needed, setup: s.setup, level: s.level, htf_context: s.htf_context,
        evidence: s.evidence, status: s.status, exit_at: iso(s.exit_at), exit_price: s.exit_price, exit_reason: s.exit_reason, result_r: s.result_r, later_outcome: s.later_outcome, latency: s.latency as Json,
      }, { onConflict: 'id', ignoreDuplicates: true });
      if (created.error) throw new Error(created.error.message);
      const updated = await client.from('research_signals').update({ status: s.status, exit_at: iso(s.exit_at), exit_price: s.exit_price, exit_reason: s.exit_reason, result_r: s.result_r, later_outcome: s.later_outcome, updated_at: new Date().toISOString() })
        .eq('id', s.id).eq('source', s.source);
      if (updated.error) throw new Error(updated.error.message);
    }
    return { ok: true, saved: input.data.length };
  }
  if (input.action === 'feed') {
    const r = await client.from('research_feed').upsert({ id: 'live', payload: input.data as NonNullable<Json>, updated_at: new Date().toISOString() }, { onConflict: 'id' });
    if (r.error) throw new Error(r.error.message);
    return { ok: true };
  }
  if (input.action === 'events') {
    const r = await client.from('research_feed_events').insert(input.data.map((e) => ({ at: iso(e.at)!, kind: e.kind, symbol: e.symbol, detail: e.detail })));
    if (r.error) throw new Error(r.error.message);
    return { ok: true };
  }
  const r = await client.from('research_signals').select('*').eq('source', 'LIVE').eq('status', 'ACTIVE').order('generated_at', { ascending: true }).limit(20);
  if (r.error) throw new Error(r.error.message);
  return { ok: true, active: r.data };
}

const STATUSES = ['ACTIVE', 'TP HIT', 'SL HIT', 'INVALIDATED', 'AMBIGUOUS'] as const;
async function stats(source: 'LIVE' | 'BACKTEST') {
  const client = await db();
  const count = async (col: 'status' | 'direction' | null, value?: string) => {
    let q = client.from('research_signals').select('id', { count: 'exact', head: true }).eq('source', source);
    if (col && value) q = q.eq(col, value);
    const r = await q; if (r.error) throw new Error(r.error.message); return r.count ?? 0;
  };
  const [total, long, short, ...by] = await Promise.all([count(null), count('direction', 'LONG'), count('direction', 'SHORT'), ...STATUSES.map((s) => count('status', s))]);
  const [active = 0, tp = 0, sl = 0, invalidated = 0, ambiguous = 0] = by;
  return { total, long, short, active, tp, sl, invalidated, ambiguous };
}

export async function readResearchDashboard() {
  const client = await db();
  const cols = 'id,source,symbol,direction,generated_at,market_price,entry,stop,target,rr,quality,score,score_needed,setup,level,htf_context,evidence,status,exit_at,exit_price,exit_reason,result_r,later_outcome,latency';
  const [feed, events, live, backtest, liveStats, backtestStats] = await Promise.all([
    client.from('research_feed').select('payload,updated_at').eq('id', 'live').maybeSingle(),
    client.from('research_feed_events').select('at,kind,symbol,detail').order('at', { ascending: false }).limit(40),
    client.from('research_signals').select(cols).eq('source', 'LIVE').order('generated_at', { ascending: false }).order('id').limit(200),
    client.from('research_signals').select(cols).eq('source', 'BACKTEST').order('generated_at', { ascending: false }).order('id').limit(400),
    stats('LIVE'), stats('BACKTEST'),
  ]);
  for (const r of [feed, events, live, backtest]) if (r.error) throw new Error(r.error.message);
  return JSON.parse(JSON.stringify({ serverTime: Date.now(), feed: feed.data, events: events.data ?? [], live: live.data ?? [], backtest: backtest.data ?? [], liveStats, backtestStats }));
}
