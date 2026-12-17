import { createServerFn } from '@tanstack/react-start';
import { crtQuery, readCrtDashboard } from './crt-signals.server';

/** ICT CRT + CISD backtest (Plan-51): read-only report and signal history for the chosen filters. Historical signals only; nothing here can trade. */
export const readCrt = createServerFn({ method: 'GET' }).inputValidator((d) => crtQuery.parse(d)).handler(async ({ data }) => readCrtDashboard(data));
