import { z } from 'zod';
import type { Json } from '@/integrations/supabase/types';

/**
 * Plan-51 ICT CRT + CISD backtest storage (historical signals and reports only; nothing here can trade).
 * Written once by the separate research backtester through the shared-secret route, read by the CRT + CISD page.
 */
const SYMBOL = z.enum(['NEARUSDT', 'LINKUSDT']);
export const CRT_STATUSES = ['TP HIT', 'SL HIT', 'ACTIVE', 'MISSED ENTRY', 'INVALIDATED', 'AMBIGUOUS'] as const;
export const CRT_WINDOWS = ['PRIORITY', 'OUTSIDE'] as const;
export const CRT_FIXED_RR = 3;
const price = z.number().positive().finite(), time = z.number().int().positive(), side = z.enum(['LONG', 'SHORT']), run = z.string().min(5).max(40), win = z.enum(CRT_WINDOWS);
/** The owner's rule: stop and target on the correct sides of the entry and the Take Profit exactly 3 × the risk. */
export function validCrtSignal(s: { direction: 'LONG' | 'SHORT'; entry: number; stop: number; target: number }) {
  const sign = s.direction === 'LONG' ? 1 : -1, risk = sign * (s.entry - s.stop), reward = sign * (s.target - s.entry);
  return risk > 0 && reward > 0 && Math.abs(reward - CRT_FIXED_RR * risk) <= s.entry * 1e-9;
}
/** The owner's sequence: a SHORT follows a CRT High sweep and a body close below the reference; a LONG follows a CRT Low sweep and a body close above it; the Safe Stop Loss sits beyond the sweep. */
export function validCrtSequence(s: { direction: 'LONG' | 'SHORT'; sweep_side: 'HIGH' | 'LOW'; crt_high: number; crt_low: number; sweep_price: number; cisd_level: number; cisd_price: number; stop: number; sweep_at: number; cisd_at: number; generated_at: number }) {
  if (!(s.crt_high > s.crt_low && s.sweep_at < s.cisd_at && s.cisd_at <= s.generated_at)) return false;
  return s.direction === 'SHORT' ? s.sweep_side === 'HIGH' && s.sweep_price > s.crt_high && s.cisd_price < s.cisd_level && s.stop > s.sweep_price : s.sweep_side === 'LOW' && s.sweep_price < s.crt_low && s.cisd_price > s.cisd_level && s.stop < s.sweep_price;
}
const signal = z.object({
  id: z.string().min(8).max(60).startsWith('CRT-'), symbol: SYMBOL, direction: side, generated_at: time, crt_high: price, crt_low: price, sweep_side: z.enum(['HIGH', 'LOW']), sweep_price: price, sweep_at: time, reference: z.string().max(300), cisd_level: price, cisd_price: price, cisd_at: time,
  displacement: z.string().max(400), pd_array: z.string().max(40), validation: z.string().max(900), alignment: z.string().max(300), priority_window: win, news: z.string().max(200),
  details: z.record(z.string(), z.union([z.number(), z.string()])), entry: price, stop: price, target: price, explanation: z.string().max(2500), status: z.enum(CRT_STATUSES), reached: z.boolean(),
  fill_price: price.nullable(), filled_at: time.nullable(), exit_at: time.nullable(), exit_price: price.nullable(), exit_reason: z.string().max(500).nullable(), gross_r: z.number().nullable(), net_r: z.number().nullable(), net_pct: z.number().nullable(), cost_r: z.number().nullable(),
});
export const crtRequest = z.discriminatedUnion('action', [
  z.object({ action: z.literal('signals'), run, data: z.array(signal).min(1).max(80) }),
  z.object({ action: z.literal('skips'), run, data: z.array(z.object({ id: z.string().min(5).max(60), symbol: SYMBOL, at: time, direction: z.enum(['LONG', 'SHORT', 'BOTH']), priority_window: win, reason: z.string().max(60), detail: z.string().max(700) })).min(1).max(300) }),
  z.object({ action: z.literal('run'), run, data: z.object({ id: z.string().min(5).max(40), from: time, to: time }).passthrough() }),
]).superRefine((v, ctx) => {
  if (v.action === 'run' && v.data.id !== v.run) ctx.addIssue({ code: 'custom', path: ['run'], message: 'run id mismatch' });
  if (v.action !== 'signals') return;
  v.data.forEach((s, i) => {
    if (!validCrtSignal(s)) ctx.addIssue({ code: 'custom', path: ['data', i], message: `Take Profit must be exactly 1:${CRT_FIXED_RR} of the entry and stop` });
    if (!validCrtSequence(s)) ctx.addIssue({ code: 'custom', path: ['data', i], message: 'Sweep, CISD and stop are not in the required order or on the required sides' });
    // An outcome that needs a fill must have one, and an unfilled signal cannot carry a result.
    if ((s.status === 'TP HIT' || s.status === 'SL HIT') !== (s.net_r !== null) || (s.net_r !== null && s.fill_price === null)) ctx.addIssue({ code: 'custom', path: ['data', i], message: 'Only a filled TP or SL outcome carries a result' });
  });
});

async function db() { return (await import('@/integrations/supabase/client.server')).supabaseAdmin; }
const iso = (ms: number | null) => (ms == null ? null : new Date(ms).toISOString());
const fail = (e: { message: string } | null) => { if (e) throw new Error(e.message); };

export async function handleCrt(input: z.infer<typeof crtRequest>) {
  const client = await db();
  if (input.action === 'signals') {
    // Inserted once and never rewritten: a backtest signal's levels and outcome are frozen.
    fail((await client.from('crt_signals').upsert(input.data.map((s) => ({ ...s, run_id: input.run, generated_at: iso(s.generated_at)!, sweep_at: iso(s.sweep_at)!, cisd_at: iso(s.cisd_at)!, filled_at: iso(s.filled_at), exit_at: iso(s.exit_at), rr: CRT_FIXED_RR })), { onConflict: 'id', ignoreDuplicates: true })).error);
  } else if (input.action === 'skips') {
    fail((await client.from('crt_skips').upsert(input.data.map((k) => ({ ...k, run_id: input.run, at: iso(k.at)! })), { onConflict: 'id', ignoreDuplicates: true })).error);
  } else {
    fail((await client.from('crt_runs').upsert({ id: input.data.id, range_from: iso(input.data.from)!, range_to: iso(input.data.to)!, summary: input.data as unknown as NonNullable<Json>, created_at: new Date().toISOString() }, { onConflict: 'id' })).error);
  }
  return { ok: true };
}

export const crtQuery = z.object({ month: z.string().regex(/^\d{4}-\d{2}$/).optional(), coin: SYMBOL.optional(), status: z.enum(CRT_STATUSES).optional(), side: side.optional(), window: win.optional(), q: z.string().max(40).optional(), page: z.number().int().min(1).max(100_000).optional() });
export const CRT_PAGE = 20;

export async function readCrtDashboard(q: z.infer<typeof crtQuery>) {
  const client = await db(), page = q.page ?? 1, text = (q.q ?? '').replace(/[^A-Za-z0-9-]/g, '');
  const run = await client.from('crt_runs').select('id,range_from,range_to,summary,created_at').order('created_at', { ascending: false }).limit(1).maybeSingle();
  fail(run.error);
  if (!run.data) return { run: null, page, pageSize: CRT_PAGE, matching: 0, signals: [], skips: [] };
  const cols = 'id,symbol,direction,generated_at,crt_high,crt_low,sweep_side,sweep_price,sweep_at,reference,cisd_level,cisd_price,cisd_at,displacement,pd_array,validation,alignment,priority_window,news,details,entry,stop,target,rr,explanation,status,reached,fill_price,filled_at,exit_at,exit_price,exit_reason,gross_r,net_r,net_pct,cost_r';
  let list = client.from('crt_signals').select(cols, { count: 'exact' }).eq('run_id', run.data.id), skips = client.from('crt_skips').select('symbol,at,direction,priority_window,reason,detail').eq('run_id', run.data.id);
  if (q.month) {
    const [y, m] = q.month.split('-').map(Number) as [number, number], start = new Date(Date.UTC(y, m - 1, 1)).toISOString(), end = new Date(Date.UTC(y, m, 1)).toISOString();
    list = list.gte('generated_at', start).lt('generated_at', end); skips = skips.gte('at', start).lt('at', end);
  }
  if (q.coin) { list = list.eq('symbol', q.coin); skips = skips.eq('symbol', q.coin); }
  if (q.window) { list = list.eq('priority_window', q.window); skips = skips.eq('priority_window', q.window); }
  if (q.status) list = list.eq('status', q.status);
  if (q.side) list = list.eq('direction', q.side);
  if (text) list = list.or(`id.ilike.%${text}%,symbol.ilike.%${text}%,status.ilike.%${text}%,pd_array.ilike.%${text}%,sweep_side.ilike.%${text}%`);
  const [signals, skipped] = await Promise.all([
    list.order('generated_at', { ascending: false }).order('id').range((page - 1) * CRT_PAGE, page * CRT_PAGE - 1),
    skips.order('at', { ascending: false }).order('id').limit(25),
  ]);
  for (const r of [signals, skipped]) fail(r.error);
  return JSON.parse(JSON.stringify({ run: run.data, page, pageSize: CRT_PAGE, matching: signals.count ?? 0, signals: signals.data ?? [], skips: skipped.data ?? [] }));
}
