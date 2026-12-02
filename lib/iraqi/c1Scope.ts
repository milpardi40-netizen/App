import { IRAQI_C1_SKILLS } from './c1Skills.generated';

/** Exact Iraqi C1 scope: the 14 sequenced lessons of the committed level. */
export const IRAQI_C1_IDS = Object.keys(IRAQI_C1_SKILLS) as readonly string[];
const ids = new Set<string>(IRAQI_C1_IDS);
export const isIraqiC1Core = (id: string): boolean => ids.has(id);
export const IRAQI_C1_CONTENT_REVISION = 'iq-c1-sequenced-content-v1';
export const IRAQI_C1_ASSESSMENT_REVISION = 'iq-c1-sequenced-assessment-v1';
export const IRAQI_C1_ROOM_REVISION = 'iq-c1-scene-and-coverage-v1';
export const iraqiC1SentenceRevision = (id: string): string | undefined =>
  isIraqiC1Core(id) ? IRAQI_C1_CONTENT_REVISION : undefined;
