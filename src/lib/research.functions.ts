import { createServerFn } from '@tanstack/react-start';
import { readResearchDashboard } from './research-signals.server';

/** AI Signal Lab (Plan-42): read-only, fixed query; signals and live-feed measurements only. */
export const readResearch = createServerFn({ method: 'GET' }).handler(async () => readResearchDashboard());
