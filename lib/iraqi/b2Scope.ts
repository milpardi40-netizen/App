import { IRAQI_B2_SKILLS } from './b2Sequenced.generated';

/** Exact Iraqi B2 scope: the 14 sequenced lessons of the committed level. */
export const IRAQI_B2_IDS = Object.keys(IRAQI_B2_SKILLS) as readonly string[];
const ids = new Set<string>(IRAQI_B2_IDS);
export const isIraqiB2Core = (id: string): boolean => ids.has(id);
export const IRAQI_B2_CONTENT_REVISION = 'iq-b2-sequenced-content-v1';
export const IRAQI_B2_ASSESSMENT_REVISION = 'iq-b2-sequenced-assessment-v1';
export const IRAQI_B2_ROOM_REVISION = 'iq-b2-scene-and-coverage-v1';
export const iraqiB2SentenceRevision = (id: string): string | undefined =>
  isIraqiB2Core(id) ? IRAQI_B2_CONTENT_REVISION : undefined;
