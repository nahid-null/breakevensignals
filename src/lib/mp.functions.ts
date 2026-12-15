import { createServerFn } from '@tanstack/react-start';
import { mpQuery, readMpDashboard } from './mp-signals.server';

/** Market Profile PBD backtest (Plan-44): read-only report and signal history for the chosen filters. Historical signals only; nothing here can trade. */
export const readMp = createServerFn({ method: 'GET' }).inputValidator((d) => mpQuery.parse(d)).handler(async ({ data }) => readMpDashboard(data));
