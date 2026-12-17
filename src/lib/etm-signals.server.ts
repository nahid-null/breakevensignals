import { z } from 'zod';
import type { Json } from '@/integrations/supabase/types';

/**
 * ETM FX (Daily Candle Delivery + AMD/PO3 + FTB Inducement + Extreme Order Block) backtest storage: Plan-53 (limit entry at the Order Block edge, ids ETM-…) and Plan-54 (entry only after a closed 1-minute confirmation, ids ETM1-…).
 * Historical signals and reports only; nothing here can trade. Written once by the separate research backtester through the shared-secret route, read by the ETM FX page.
 */
export const ETM_COINS = ['LINKUSDT', 'NEARUSDT', 'PENGUUSDT', 'ENAUSDT', 'INJUSDT'] as const;
export const ETM_STATUSES = ['TP HIT', 'SL HIT', 'ACTIVE', 'MISSED ENTRY', 'INVALIDATED', 'AMBIGUOUS'] as const;
const SYMBOL = z.enum(ETM_COINS);
const price = z.number().positive().finite(), time = z.number().int().positive(), side = z.enum(['LONG', 'SHORT']), run = z.string().min(5).max(40);
type Levels = { direction: 'LONG' | 'SHORT'; daily_open: number; acc_low: number; acc_high: number; sweep_price: number; ind_low: number; ind_high: number; ob_low: number; ob_high: number; entry: number; stop: number; target: number; rr: number; acc_to: number; sweep_at: number; ob_at: number; generated_at: number };
/**
 * The owner's sequence: a LONG needs the accumulation underneath the Daily Open, a sweep below it, an entry at the Extreme Order Block under the Daily Open with the inducement above it,
 * the Stop Loss beyond the Order Block and the sweep, and a target whose stated R:R is the real one. A SHORT is the mirror. Accumulation → sweep → signal in time order.
 */
export const etmStudy = (id: string) => (id.startsWith('ETM1-') ? 'plan-54' : 'plan-53') as 'plan-53' | 'plan-54';
/** Plan-54: a signal exists only from its confirmed entry. Order Block reached → 1-minute candle closed beyond the 1-minute swing and back outside the block → entry at that close time, stored as the fill. */
export function confirmedEtmEntry(s: Levels & { status: string; fill_price: number | null; filled_at: number | null; details: Record<string, number | string> }) {
  const d = s.direction === 'LONG' ? 1 : -1, n = (k: string) => Number(s.details[k]), edge = d === 1 ? s.ob_high : s.ob_low;
  return s.fill_price === s.entry && s.filled_at === s.generated_at && s.status !== 'MISSED ENTRY' && s.status !== 'INVALIDATED'
    && n('setup_time') <= n('ob_touch_time') && n('ob_touch_time') < n('m1_confirm_close_time') && n('m1_confirm_close_time') === s.generated_at
    && d * (n('m1_confirm_close') - n('m1_level')) > 0 && d * (n('m1_confirm_close') - edge) > 0 && n('ob_edge') === edge;
}
export function validEtmSignal(s: Levels, study: 'plan-53' | 'plan-54' = 'plan-53') {
  const d = s.direction === 'LONG' ? 1 : -1, risk = d * (s.entry - s.stop), reward = d * (s.target - s.entry);
  if (!(risk > 0 && reward > 0 && Math.abs(reward / risk - s.rr) < 1e-3)) return false;
  if (!(s.acc_high > s.acc_low && s.ob_high > s.ob_low && s.acc_to <= s.sweep_at && s.ob_at <= s.sweep_at && s.sweep_at < s.generated_at)) return false;
  // The inducement sits in front of the limit entry (Plan-53) or in front of the Order Block edge (Plan-54, where the entry comes later at the market).
  const front = study === 'plan-54' ? (d === 1 ? s.ob_high : s.ob_low) : s.entry;
  return d === 1
    ? (s.acc_low + s.acc_high) / 2 < s.daily_open && s.sweep_price < s.acc_low && s.entry < s.daily_open && s.ind_low > front && s.stop < s.ob_low && s.stop < s.sweep_price
    : (s.acc_low + s.acc_high) / 2 > s.daily_open && s.sweep_price > s.acc_high && s.entry > s.daily_open && s.ind_high < front && s.stop > s.ob_high && s.stop > s.sweep_price;
}
const signal = z.object({
  id: z.string().min(8).max(60).regex(/^ETM1?-/), symbol: SYMBOL, direction: side, generated_at: time, daily_open: price, day_high: price, day_low: price, prev_high: price, prev_low: price, bias: z.string().max(300), thesis: z.string().max(200),
  acc_low: price, acc_high: price, acc_from: time, acc_to: time, manipulation: z.string().max(400), sweep_price: price, sweep_at: time, structure_level: price, ind_low: price, ind_high: price, inducement: z.string().max(400),
  ob_low: price, ob_high: price, ob_at: time, ob_validation: z.string().max(600), target_basis: z.string().max(300), details: z.record(z.string(), z.union([z.number(), z.string()])), entry: price, stop: price, target: price, rr: z.number().positive().finite(),
  explanation: z.string().max(3500), status: z.enum(ETM_STATUSES), reached: z.boolean(), after_signal: z.string().max(400).nullable(),
  fill_price: price.nullable(), filled_at: time.nullable(), exit_at: time.nullable(), exit_price: price.nullable(), exit_reason: z.string().max(500).nullable(), gross_r: z.number().nullable(), net_r: z.number().nullable(), net_pct: z.number().nullable(), cost_r: z.number().nullable(), peak_r: z.number().nullable(),
});
export const etmRequest = z.discriminatedUnion('action', [
  z.object({ action: z.literal('signals'), run, data: z.array(signal).min(1).max(80) }),
  z.object({ action: z.literal('skips'), run, data: z.array(z.object({ id: z.string().min(5).max(60), symbol: SYMBOL, at: time, direction: z.enum(['LONG', 'SHORT', 'NONE']), reason: z.string().max(60), detail: z.string().max(700), day: time.optional() })).min(1).max(300) }),
  z.object({ action: z.literal('run'), run, data: z.object({ id: z.string().min(5).max(40), from: time, to: time }).passthrough() }),
]).superRefine((v, ctx) => {
  if (v.action === 'run' && v.data.id !== v.run) ctx.addIssue({ code: 'custom', path: ['run'], message: 'run id mismatch' });
  if (v.action !== 'signals') return;
  v.data.forEach((s, i) => {
    const study = etmStudy(s.id);
    if (study === 'plan-54' && !confirmedEtmEntry(s)) ctx.addIssue({ code: 'custom', path: ['data', i], message: 'A Plan-54 signal needs a closed 1-minute confirmation and an entry at its actual price and time' });
    if (!validEtmSignal(s, study)) ctx.addIssue({ code: 'custom', path: ['data', i], message: 'Accumulation, sweep, Order Block, entry, stop and target are not in the required order or on the required sides' });
    // An outcome that needs a fill must have one, and an unfilled signal cannot carry a result.
    if ((s.status === 'TP HIT' || s.status === 'SL HIT') !== (s.net_r !== null) || (s.net_r !== null && s.fill_price === null)) ctx.addIssue({ code: 'custom', path: ['data', i], message: 'Only a filled TP or SL outcome carries a result' });
  });
});

async function db() { return (await import('@/integrations/supabase/client.server')).supabaseAdmin; }
const iso = (ms: number | null) => (ms == null ? null : new Date(ms).toISOString());
const fail = (e: { message: string } | null) => { if (e) throw new Error(e.message); };

export async function handleEtm(input: z.infer<typeof etmRequest>) {
  const client = await db();
  if (input.action === 'signals') {
    // Inserted once and never rewritten: a backtest signal's levels and outcome are frozen.
    fail((await client.from('etm_signals').upsert(input.data.map((s) => ({ ...s, study: etmStudy(s.id), run_id: input.run, generated_at: iso(s.generated_at)!, acc_from: iso(s.acc_from)!, acc_to: iso(s.acc_to)!, sweep_at: iso(s.sweep_at)!, ob_at: iso(s.ob_at)!, filled_at: iso(s.filled_at), exit_at: iso(s.exit_at) })), { onConflict: 'id', ignoreDuplicates: true })).error);
  } else if (input.action === 'skips') {
    fail((await client.from('etm_skips').upsert(input.data.map(({ day, ...k }) => ({ ...k, run_id: input.run, at: iso(k.at)!, ...(day === undefined ? {} : { day: iso(day)!.slice(0, 10) }) })), { onConflict: 'id', ignoreDuplicates: true })).error);
  } else {
    fail((await client.from('etm_runs').upsert({ id: input.data.id, range_from: iso(input.data.from)!, range_to: iso(input.data.to)!, summary: input.data as unknown as NonNullable<Json>, created_at: new Date().toISOString() }, { onConflict: 'id' })).error);
  }
  return { ok: true };
}

export const etmQuery = z.object({ month: z.string().regex(/^\d{4}-\d{2}$/).optional(), coin: SYMBOL.optional(), status: z.enum(ETM_STATUSES).optional(), side: side.optional(), reason: z.string().max(60).optional(), q: z.string().max(40).optional(), page: z.number().int().min(1).max(100_000).optional(), skipPage: z.number().int().min(1).max(100_000).optional() });
export const ETM_PAGE = 20, ETM_SKIP_PAGE = 25;

export async function readEtmDashboard(q: z.infer<typeof etmQuery>) {
  const client = await db(), page = q.page ?? 1, skipPage = q.skipPage ?? 1, text = (q.q ?? '').replace(/[^A-Za-z0-9-]/g, '');
  const run = await client.from('etm_runs').select('id,range_from,range_to,summary,created_at').order('created_at', { ascending: false }).limit(1).maybeSingle();
  fail(run.error);
  if (!run.data) return { run: null, page, pageSize: ETM_PAGE, matching: 0, signals: [], skipPage, skipPageSize: ETM_SKIP_PAGE, skipsMatching: 0, skips: [] };
  const cols = 'id,symbol,direction,generated_at,daily_open,day_high,day_low,prev_high,prev_low,bias,thesis,acc_low,acc_high,acc_from,acc_to,manipulation,sweep_price,sweep_at,structure_level,ind_low,ind_high,inducement,ob_low,ob_high,ob_at,ob_validation,target_basis,details,entry,stop,target,rr,explanation,status,reached,after_signal,fill_price,filled_at,exit_at,exit_price,exit_reason,gross_r,net_r,net_pct,cost_r,peak_r';
  let list = client.from('etm_signals').select(cols, { count: 'exact' }).eq('run_id', run.data.id), skips = client.from('etm_skips').select('symbol,at,direction,reason,detail', { count: 'exact' }).eq('run_id', run.data.id);
  if (q.month) {
    const [y, m] = q.month.split('-').map(Number) as [number, number], start = new Date(Date.UTC(y, m - 1, 1)).toISOString(), end = new Date(Date.UTC(y, m, 1)).toISOString();
    // A rejection recorded when a daily candle closes carries the first instant of the next day; it belongs to the day that just ended.
    // Plan-54 stores that day with each rejection; Plan-53 rows only have the timestamp.
    list = list.gte('generated_at', start).lt('generated_at', end);
    skips = (run.data.summary as { study?: string } | null)?.study === 'plan-54' ? skips.gte('day', start.slice(0, 10)).lt('day', end.slice(0, 10)) : skips.gt('at', start).lte('at', end);
  }
  if (q.coin) { list = list.eq('symbol', q.coin); skips = skips.eq('symbol', q.coin); }
  if (q.reason) skips = skips.eq('reason', q.reason);
  if (q.status) list = list.eq('status', q.status);
  if (q.side) list = list.eq('direction', q.side);
  if (text) list = list.or(`id.ilike.%${text}%,symbol.ilike.%${text}%,status.ilike.%${text}%,direction.ilike.%${text}%`);
  const [signals, skipped] = await Promise.all([
    list.order('generated_at', { ascending: false }).order('id').range((page - 1) * ETM_PAGE, page * ETM_PAGE - 1),
    skips.order('at', { ascending: false }).order('id').range((skipPage - 1) * ETM_SKIP_PAGE, skipPage * ETM_SKIP_PAGE - 1),
  ]);
  for (const r of [signals, skipped]) fail(r.error);
  return JSON.parse(JSON.stringify({ run: run.data, page, pageSize: ETM_PAGE, matching: signals.count ?? 0, signals: signals.data ?? [], skipPage, skipPageSize: ETM_SKIP_PAGE, skipsMatching: skipped.count ?? 0, skips: skipped.data ?? [] }));
}
