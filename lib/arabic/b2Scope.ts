import { ARABIC_B2_SKILLS } from './b2Sequenced.generated';

/** Exact Emirati B2 scope: the 14 sequenced lessons of the committed level. */
export const ARABIC_B2_IDS = Object.keys(ARABIC_B2_SKILLS) as readonly string[];
const ids = new Set<string>(ARABIC_B2_IDS);
export const isArabicB2Core = (id: string): boolean => ids.has(id);
export const ARABIC_B2_CONTENT_REVISION = 'ar-b2-sequenced-content-v1';
export const ARABIC_B2_ASSESSMENT_REVISION = 'ar-b2-sequenced-assessment-v1';
export const ARABIC_B2_ROOM_REVISION = 'ar-b2-scene-and-coverage-v1';
export const arabicB2SentenceRevision = (id: string): string | undefined =>
  isArabicB2Core(id) ? ARABIC_B2_CONTENT_REVISION : undefined;
