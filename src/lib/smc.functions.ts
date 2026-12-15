import { createServerFn } from '@tanstack/react-start';
import { smcQuery, readSmcDashboard } from './smc-signals.server';

/** SMC + Volume backtest (Plan-46): read-only report and signal history for the chosen filters. Historical signals only; nothing here can trade. */
export const readSmc = createServerFn({ method: 'GET' }).inputValidator((d) => smcQuery.parse(d)).handler(async ({ data }) => readSmcDashboard(data));
