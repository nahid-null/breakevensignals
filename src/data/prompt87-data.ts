import type { Prompt87Summary } from './prompt87-types';
import { prompt87Dashboard } from './prompt87-snapshot';

export { prompt87Dashboard };
export const prompt87Summary: Prompt87Summary | null = prompt87Dashboard?.summary ?? null;