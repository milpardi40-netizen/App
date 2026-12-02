import { ARABIC_B1_SKILLS } from './b1Sequenced.generated';

/** Exact Emirati B1 scope: the 14 sequenced lessons of the committed level. */
export const ARABIC_B1_IDS = Object.keys(ARABIC_B1_SKILLS) as readonly string[];
const ids = new Set<string>(ARABIC_B1_IDS);
export const isArabicB1Core = (id: string): boolean => ids.has(id);
export const ARABIC_B1_CONTENT_REVISION = 'ar-b1-sequenced-content-v1';
export const ARABIC_B1_ASSESSMENT_REVISION = 'ar-b1-sequenced-assessment-v1';
export const ARABIC_B1_ROOM_REVISION = 'ar-b1-scene-and-coverage-v1';
export const arabicB1SentenceRevision = (id: string): string | undefined =>
  isArabicB1Core(id) ? ARABIC_B1_CONTENT_REVISION : undefined;
