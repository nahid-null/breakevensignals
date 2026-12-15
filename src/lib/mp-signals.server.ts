import { z } from 'zod';
import type { Json } from '@/integrations/supabase/types';

/**
 * Plan-44 Market Profile PBD / P-Setup backtest storage (historical signals and reports only; nothing here can trade).
 * Written once by the separate research backtester through the shared-secret route, read by the Market Profile page.
 */
const SYMBOL = z.enum(['NEARUSDT', 'LINKUSDT', 'PENGUUSDT']);
export const MP_STATUSES = ['TP HIT', 'SL HIT', 'ACTIVE', 'INVALIDATED', 'MISSED ENTRY', 'AMBIGUOUS'] as const;
const price = z.number().positive().finite(), time = z.number().int().positive(), side = z.enum(['LONG', 'SHORT']);
export const MP_STUDIES = ['plan-44', 'plan-45'] as const;
export type MpStudy = (typeof MP_STUDIES)[number];
const study = z.enum(MP_STUDIES).default('plan-44');
/**
 * A saved signal must have its stop and target on the correct sides of the entry.
 * Plan-45 (owner's rule): the target is exactly Entry ± 3 × risk, nothing else. Plan-44 (earlier study): a profile-level target between 1R and 4R.
 */
export function validMpSignal(s: { direction: 'LONG' | 'SHORT'; entry: number; stop: number; target: number }, of: MpStudy = 'plan-44') {
  const sign = s.direction === 'LONG' ? 1 : -1, risk = sign * (s.entry - s.stop), reward = sign * (s.target - s.entry);
  if (!(risk > 0 && reward > 0)) return false;
  if (of === 'plan-45') return Math.abs(reward - 3 * risk) <= s.entry * 1e-9; // exact to the last price digit (only floating-point noise allowed)
  return reward / risk >= 0.97 && reward / risk <= 4.03; // 3% tolerance: the target is rounded to the coin's price tick
}
const signal = z.object({
  id: z.string().min(8).max(60), symbol: SYMBOL, direction: side, generated_at: time, weekly_regime: z.string().max(40), daily_bias: z.string().max(40), vpoc_direction: z.string().max(120),
  levels: z.record(z.string(), z.number()), setup: z.record(z.string(), z.union([z.number(), z.string()])), entry: price, stop: price, target: price, target_basis: z.string().max(120), explanation: z.string().max(1500), status: z.enum(MP_STATUSES),
  fill_price: price.nullable(), filled_at: time.nullable(), exit_at: time.nullable(), exit_price: price.nullable(), exit_reason: z.string().max(500).nullable(), gross_r: z.number().nullable(), net_r: z.number().nullable(), net_pct: z.number().nullable(), cost_r: z.number().nullable(),
});
export const mpRequest = z.discriminatedUnion('action', [
  z.object({ action: z.literal('signals'), study, data: z.array(signal).min(1).max(120) }),
  z.object({ action: z.literal('sessions'), study, data: z.array(z.object({ symbol: SYMBOL, day: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), weekly_regime: z.string().max(40), daily_bias: z.string().max(40), vpoc_direction: z.string().max(120), regime: z.enum(['BALANCE', 'IMBALANCE']),
    direction: side.nullable(), reason: z.string().max(200), levels: z.record(z.string(), z.number()), signals: z.number().int().min(0), skips: z.number().int().min(0), breakouts_inside_value: z.number().int().min(0) })).min(1).max(320) }),
  z.object({ action: z.literal('skips'), study, data: z.array(z.object({ symbol: SYMBOL, at: time, direction: side, reason: z.string().max(60), detail: z.string().max(600) })).min(1).max(320) }),
  z.object({ action: z.literal('run'), data: z.object({ id: z.string().min(5).max(40), from: time, to: time }).passthrough() }),
]).superRefine((v, ctx) => {
  if (v.action !== 'signals') return;
  v.data.forEach((s, i) => { if (!validMpSignal(s, v.study)) ctx.addIssue({ code: 'custom', path: ['data', i], message: v.study === 'plan-45' ? 'Take Profit must be exactly 3 × the risk from the entry (1:3), on the correct side' : 'Stop and target must be on the correct sides of the entry, with the target between 1R and 4R' }); });
});

async function db() { return (await import('@/integrations/supabase/client.server')).supabaseAdmin; }
const iso = (ms: number | null) => (ms == null ? null : new Date(ms).toISOString());
const fail = (e: { message: string } | null) => { if (e) throw new Error(e.message); };

export async function handleMp(input: z.infer<typeof mpRequest>) {
  const client = await db();
  if (input.action === 'signals') {
    // Inserted once and never rewritten: a backtest signal's levels and outcome are frozen.
    fail((await client.from('mp_signals').upsert(input.data.map((s) => ({ ...s, study: input.study, generated_at: iso(s.generated_at)!, filled_at: iso(s.filled_at), exit_at: iso(s.exit_at), rr: Math.abs(s.target - s.entry) / Math.abs(s.entry - s.stop) })), { onConflict: 'id', ignoreDuplicates: true })).error);
  } else if (input.action === 'sessions') {
    fail((await client.from('mp_sessions').upsert(input.data.map((s) => ({ ...s, study: input.study })), { onConflict: 'symbol,day,study', ignoreDuplicates: true })).error);
  } else if (input.action === 'skips') {
    fail((await client.from('mp_skips').upsert(input.data.map((k) => ({ ...k, study: input.study, at: iso(k.at)! })), { onConflict: 'symbol,at,direction,reason,study', ignoreDuplicates: true })).error);
  } else {
    fail((await client.from('mp_runs').upsert({ id: input.data.id, range_from: iso(input.data.from)!, range_to: iso(input.data.to)!, summary: input.data as unknown as NonNullable<Json>, created_at: new Date().toISOString() }, { onConflict: 'id' })).error);
  }
  return { ok: true };
}

export const mpQuery = z.object({ month: z.string().regex(/^\d{4}-\d{2}$/).optional(), coin: SYMBOL.optional(), status: z.enum(MP_STATUSES).optional(), side: side.optional(), q: z.string().max(40).optional(), page: z.number().int().min(1).max(100_000).optional() });
export const MP_PAGE = 20;

export async function readMpDashboard(q: z.infer<typeof mpQuery>) {
  const client = await db(), page = q.page ?? 1, text = (q.q ?? '').replace(/[^A-Za-z0-9-]/g, '');
  const cols = 'id,symbol,direction,generated_at,weekly_regime,daily_bias,vpoc_direction,levels,setup,entry,stop,target,rr,target_basis,explanation,status,fill_price,filled_at,exit_at,exit_price,exit_reason,gross_r,net_r,net_pct,cost_r';
  // The page shows the newest saved run and only that study's rows; the earlier study's rows stay stored untouched.
  const run = await client.from('mp_runs').select('id,range_from,range_to,summary,created_at').order('created_at', { ascending: false }).limit(1).maybeSingle();
  fail(run.error);
  const saved = (run.data?.summary as { study?: string } | null)?.study, of: MpStudy = saved === 'plan-45' ? 'plan-45' : 'plan-44';
  let list = client.from('mp_signals').select(cols, { count: 'exact' }).eq('study', of), skips = client.from('mp_skips').select('symbol,at,direction,reason,detail').eq('study', of);
  if (q.month) {
    // A signal is stamped at the close of its candle, so a month runs from just after its first midnight to its last midnight inclusive.
    const [y, m] = q.month.split('-').map(Number) as [number, number], start = new Date(Date.UTC(y, m - 1, 1)).toISOString(), end = new Date(Date.UTC(y, m, 1)).toISOString();
    list = list.gt('generated_at', start).lte('generated_at', end); skips = skips.gt('at', start).lte('at', end);
  }
  if (q.coin) { list = list.eq('symbol', q.coin); skips = skips.eq('symbol', q.coin); }
  if (q.status) list = list.eq('status', q.status);
  if (q.side) list = list.eq('direction', q.side);
  if (text) list = list.or(`id.ilike.%${text}%,symbol.ilike.%${text}%,status.ilike.%${text}%,weekly_regime.ilike.%${text}%`);
  const [signals, skipped] = await Promise.all([
    list.order('generated_at', { ascending: false }).order('id').range((page - 1) * MP_PAGE, page * MP_PAGE - 1),
    skips.order('at', { ascending: false }).order('id').limit(12),
  ]);
  for (const r of [signals, skipped]) fail(r.error);
  return JSON.parse(JSON.stringify({ run: run.data, page, pageSize: MP_PAGE, matching: signals.count ?? 0, signals: signals.data ?? [], skips: skipped.data ?? [] }));
}
