import type { Prompt87Summary } from './prompt87-types';
import { prompt88Dashboard } from './prompt88-snapshot';

export { prompt88Dashboard };
export const prompt88Summary: Prompt87Summary | null = prompt88Dashboard?.summary ?? null;