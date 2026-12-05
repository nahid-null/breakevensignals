import type { Prompt86Summary } from './prompt86-types';
import { prompt86Dashboard } from './prompt86-snapshot';

export { prompt86Dashboard };
export const prompt86Summary: Prompt86Summary | null = prompt86Dashboard?.summary ?? null;