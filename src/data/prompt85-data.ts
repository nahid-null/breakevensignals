import type { Prompt85Summary } from './prompt85-types';
import { prompt85Dashboard } from './prompt85-snapshot';

export { prompt85Dashboard };
export const prompt85Summary: Prompt85Summary = prompt85Dashboard.summary;