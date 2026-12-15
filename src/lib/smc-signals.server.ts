import { z } from 'zod';
import type { Json } from '@/integrations/supabase/types';

/**
 * Plan-46 Smart Money Concepts + Volume backtest storage (historical signals and reports only; nothing here can trade).
 * Written once by the separate research backtester through the shared-secret route, read by the SMC + Volume page.
 */
const SYMBOL = z.enum(['NEARUSDT', 'LINKUSDT', 'PENGUUSDT']);
export const SMC_STATUSES = ['TP HIT', 'SL HIT', 'ACTIVE', 'MISSED ENTRY', 'INVALIDATED', 'AMBIGUOUS'] as const;
export const SMC_MIN_RR = 1.5;
/** plan-46 = Take Profit at the nearest opposing liquidity (kept for comparison); plan-47 = Take Profit fixed at exactly 1:3. */
export const SMC_STUDIES = ['plan-46', 'plan-47'] as const;
export const SMC_FIXED_RR = 3;
const price = z.number().positive().finite(), time = z.number().int().positive(), side = z.enum(['LONG', 'SHORT']), run = z.string().min(5).max(40);
/** A saved signal must have its stop and target on the correct sides of the entry. plan-46: at least 1:1.5 (the strategy's own minimum). plan-47: exactly 1:3, nothing else. */
export function validSmcSignal(s: { direction: 'LONG' | 'SHORT'; entry: number; stop: number; target: number }, study: (typeof SMC_STUDIES)[number] = 'plan-46') {
  const sign = s.direction === 'LONG' ? 1 : -1, risk = sign * (s.entry - s.stop), reward = sign * (s.target - s.entry);
  if (!(risk > 0 && reward > 0)) return false;
  return study === 'plan-47' ? Math.abs(reward - SMC_FIXED_RR * risk) <= s.entry * 1e-9 : reward / risk >= SMC_MIN_RR - 1e-9;
}
const signal = z.object({
  study: z.enum(SMC_STUDIES).default('plan-46'), id: z.string().min(8).max(60), symbol: SYMBOL, direction: side, generated_at: time, htf_trend: z.string().max(300), confirmation: z.string().max(300), poi: z.string().max(300), liquidity: z.string().max(900), divergence: z.string().max(300), spike_ratio: z.number().positive().finite(),
  details: z.record(z.string(), z.union([z.number(), z.string()])), entry: price, stop: price, target: price, target_basis: z.string().max(300), explanation: z.string().max(2000), status: z.enum(SMC_STATUSES), reached: z.boolean(),
  fill_price: price.nullable(), filled_at: time.nullable(), exit_at: time.nullable(), exit_price: price.nullable(), exit_reason: z.string().max(500).nullable(), gross_r: z.number().nullable(), net_r: z.number().nullable(), net_pct: z.number().nullable(), cost_r: z.number().nullable(),
});
export const smcRequest = z.discriminatedUnion('action', [
  z.object({ action: z.literal('signals'), run, data: z.array(signal).min(1).max(80) }),
  z.object({ action: z.literal('skips'), run, data: z.array(z.object({ id: z.string().min(5).max(60), symbol: SYMBOL, at: time, direction: side, reason: z.string().max(60), detail: z.string().max(700) })).min(1).max(300) }),
  z.object({ action: z.literal('run'), run, data: z.object({ id: z.string().min(5).max(40), from: time, to: time }).passthrough() }),
]).superRefine((v, ctx) => {
  if (v.action === 'run' && v.data.id !== v.run) ctx.addIssue({ code: 'custom', path: ['run'], message: 'run id mismatch' });
  if (v.action !== 'signals') return;
  v.data.forEach((s, i) => {
    if (!validSmcSignal(s, s.study)) ctx.addIssue({ code: 'custom', path: ['data', i], message: s.study === 'plan-47' ? `Take Profit must be exactly 1:${SMC_FIXED_RR} of the entry and stop` : `Stop and target must be on the correct sides of the entry, with at least 1:${SMC_MIN_RR}` });
    // A fixed 1:3 signal carries the SMC3- id and the earlier study the SMC- id, so one study can never overwrite or pose as the other.
    if (s.id.startsWith('SMC3-') !== (s.study === 'plan-47')) ctx.addIssue({ code: 'custom', path: ['data', i, 'id'], message: 'Signal id does not match its study' });
    // An outcome that needs a fill must have one, and an unfilled signal cannot carry a result.
    if ((s.status === 'TP HIT' || s.status === 'SL HIT') !== (s.net_r !== null) || (s.net_r !== null && s.fill_price === null)) ctx.addIssue({ code: 'custom', path: ['data', i], message: 'Only a filled TP or SL outcome carries a result' });
  });
});

async function db() { return (await import('@/integrations/supabase/client.server')).supabaseAdmin; }
const iso = (ms: number | null) => (ms == null ? null : new Date(ms).toISOString());
const fail = (e: { message: string } | null) => { if (e) throw new Error(e.message); };

export async function handleSmc(input: z.infer<typeof smcRequest>) {
  const client = await db();
  if (input.action === 'signals') {
    // Inserted once and never rewritten: a backtest signal's levels and outcome are frozen.
    fail((await client.from('smc_signals').upsert(input.data.map((s) => ({ ...s, run_id: input.run, generated_at: iso(s.generated_at)!, filled_at: iso(s.filled_at), exit_at: iso(s.exit_at), rr: s.study === 'plan-47' ? SMC_FIXED_RR : Math.abs(s.target - s.entry) / Math.abs(s.entry - s.stop) })), { onConflict: 'id', ignoreDuplicates: true })).error);
  } else if (input.action === 'skips') {
    fail((await client.from('smc_skips').upsert(input.data.map((k) => ({ ...k, run_id: input.run, at: iso(k.at)! })), { onConflict: 'id', ignoreDuplicates: true })).error);
  } else {
    fail((await client.from('smc_runs').upsert({ id: input.data.id, range_from: iso(input.data.from)!, range_to: iso(input.data.to)!, summary: input.data as unknown as NonNullable<Json>, created_at: new Date().toISOString() }, { onConflict: 'id' })).error);
  }
  return { ok: true };
}

export const smcQuery = z.object({ month: z.string().regex(/^\d{4}-\d{2}$/).optional(), coin: SYMBOL.optional(), status: z.enum(SMC_STATUSES).optional(), side: side.optional(), q: z.string().max(40).optional(), page: z.number().int().min(1).max(100_000).optional() });
export const SMC_PAGE = 20;

export async function readSmcDashboard(q: z.infer<typeof smcQuery>) {
  const client = await db(), page = q.page ?? 1, text = (q.q ?? '').replace(/[^A-Za-z0-9-]/g, '');
  const runs = await client.from('smc_runs').select('id,range_from,range_to,summary,created_at').order('created_at', { ascending: false }).limit(6);
  fail(runs.error);
  const run = { data: runs.data?.[0] ?? null };
  if (!run.data) return { run: null, previous: null, page, pageSize: SMC_PAGE, matching: 0, signals: [], skips: [] };
  // The page shows the newest run; the newest run of a different study is kept beside it for comparison only.
  const studyOf = (s: Json) => (s && typeof s === 'object' && !Array.isArray(s) ? s['study'] : undefined), older = runs.data!.slice(1).find((r) => studyOf(r.summary) !== studyOf(run.data!.summary));
  const pickPrev = (s: Json) => (s && typeof s === 'object' && !Array.isArray(s) ? { combined: s['combined'], months: s['months'], per_coin: s['per_coin'] } : null);
  const previous = older ? { id: older.id, summary: pickPrev(older.summary) } : null;
  const cols = 'id,symbol,direction,generated_at,htf_trend,confirmation,poi,liquidity,divergence,spike_ratio,details,entry,stop,target,rr,target_basis,explanation,status,reached,fill_price,filled_at,exit_at,exit_price,exit_reason,gross_r,net_r,net_pct,cost_r';
  let list = client.from('smc_signals').select(cols, { count: 'exact' }).eq('run_id', run.data.id), skips = client.from('smc_skips').select('symbol,at,direction,reason,detail').eq('run_id', run.data.id);
  if (q.month) {
    // A signal is stamped at the close of its candle, so a month runs from just after its first midnight to its last midnight inclusive.
    const [y, m] = q.month.split('-').map(Number) as [number, number], start = new Date(Date.UTC(y, m - 1, 1)).toISOString(), end = new Date(Date.UTC(y, m, 1)).toISOString();
    list = list.gt('generated_at', start).lte('generated_at', end); skips = skips.gt('at', start).lte('at', end);
  }
  if (q.coin) { list = list.eq('symbol', q.coin); skips = skips.eq('symbol', q.coin); }
  if (q.status) list = list.eq('status', q.status);
  if (q.side) list = list.eq('direction', q.side);
  if (text) list = list.or(`id.ilike.%${text}%,symbol.ilike.%${text}%,status.ilike.%${text}%,poi.ilike.%${text}%,confirmation.ilike.%${text}%`);
  const [signals, skipped] = await Promise.all([
    list.order('generated_at', { ascending: false }).order('id').range((page - 1) * SMC_PAGE, page * SMC_PAGE - 1),
    skips.order('at', { ascending: false }).order('id').limit(15),
  ]);
  for (const r of [signals, skipped]) fail(r.error);
  return JSON.parse(JSON.stringify({ run: run.data, previous, page, pageSize: SMC_PAGE, matching: signals.count ?? 0, signals: signals.data ?? [], skips: skipped.data ?? [] }));
}
