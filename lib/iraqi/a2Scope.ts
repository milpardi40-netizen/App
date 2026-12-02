/**
 * Iraqi A2 scope: the 14 committed A2 lessons carry sentence-level practice, independent
 * listening/reading tasks and production prompts. Revision stamps keep stale samples apart.
 */
import { IRAQI_A2_SKILLS } from './a2Skills.generated';

export const IRAQI_A2_IDS = Object.keys(IRAQI_A2_SKILLS) as readonly string[];
const ids = new Set<string>(IRAQI_A2_IDS);
export const isIraqiA2Core = (id: string): boolean => ids.has(id);
export const IRAQI_A2_CONTENT_REVISION = 'iq-a2-skills-and-scenes-v1';
export const IRAQI_A2_ASSESSMENT_REVISION = 'iq-a2-skills-and-scenes-v1';
export const IRAQI_A2_ROOM_REVISION = 'iq-a2-skills-and-scenes-v1';
export const iraqiA2SentenceRevision = (id: string): string | undefined =>
  isIraqiA2Core(id) ? IRAQI_A2_CONTENT_REVISION : undefined;
