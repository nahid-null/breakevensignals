import type { Prompt87Summary } from './prompt87-types';
import { prompt87V2Dashboard } from './prompt87-v2-snapshot';

export { prompt87V2Dashboard };
export const prompt87V2Summary: Prompt87Summary | null = prompt87V2Dashboard.summary;