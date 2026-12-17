import { createServerFn } from '@tanstack/react-start';
import { etmQuery, readEtmDashboard } from './etm-signals.server';

/** ETM FX backtest (Plan-53): read-only report, signal history and rejected setups for the chosen filters. Historical signals only; nothing here can trade. */
export const readEtm = createServerFn({ method: 'GET' }).inputValidator((d) => etmQuery.parse(d)).handler(async ({ data }) => readEtmDashboard(data));
