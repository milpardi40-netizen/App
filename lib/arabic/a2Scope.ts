import { ARABIC_A2_SKILLS } from './a2Sequenced.generated';

/** Exact Emirati A2 scope: the 14 sequenced lessons of the committed level. */
export const ARABIC_A2_IDS = Object.keys(ARABIC_A2_SKILLS) as readonly string[];
const ids = new Set<string>(ARABIC_A2_IDS);
export const isArabicA2Core = (id: string): boolean => ids.has(id);
export const ARABIC_A2_CONTENT_REVISION = 'ar-a2-sequenced-content-v1';
export const ARABIC_A2_ASSESSMENT_REVISION = 'ar-a2-sequenced-assessment-v1';
export const ARABIC_A2_ROOM_REVISION = 'ar-a2-scene-and-coverage-v1';
export const arabicA2SentenceRevision = (id: string): string | undefined =>
  isArabicA2Core(id) ? ARABIC_A2_CONTENT_REVISION : undefined;
