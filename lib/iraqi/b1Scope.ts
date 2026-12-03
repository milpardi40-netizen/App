import { IRAQI_B1_SKILLS } from './b1Sequenced.generated';

/** Exact Iraqi B1 scope: the 14 sequenced (Baghdadi) lessons of the committed level. */
export const IRAQI_B1_IDS = Object.keys(IRAQI_B1_SKILLS) as readonly string[];
const ids = new Set<string>(IRAQI_B1_IDS);
export const isIraqiB1Core = (id: string): boolean => ids.has(id);
export const IRAQI_B1_CONTENT_REVISION = 'iq-b1-skills-and-scenes-v1';
export const IRAQI_B1_ASSESSMENT_REVISION = 'iq-b1-skills-and-scenes-v1';
export const IRAQI_B1_ROOM_REVISION = 'iq-b1-skills-and-scenes-v1';
export const iraqiB1SentenceRevision = (id: string): string | undefined =>
  isIraqiB1Core(id) ? IRAQI_B1_CONTENT_REVISION : undefined;
