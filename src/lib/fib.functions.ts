import { createServerFn } from '@tanstack/react-start';
import { fibQuery, readFibDashboard } from './fib-signals.server';

/** Fib Scalper (Plan-43): read-only signal reports for a chosen view, date range and filter. Signals only; nothing here can trade. */
export const readFib = createServerFn({ method: 'GET' }).inputValidator((d) => fibQuery.parse(d)).handler(async ({ data }) => readFibDashboard(data));
