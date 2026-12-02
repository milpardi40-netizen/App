import { ARABIC_C1_SKILLS } from './c1Skills.generated';

/** Exact Emirati C1 scope: the 14 authored lessons of the committed level. */
export const ARABIC_C1_IDS = Object.keys(ARABIC_C1_SKILLS) as readonly string[];
const ids = new Set<string>(ARABIC_C1_IDS);
export const isArabicC1Core = (id: string): boolean => ids.has(id);
export const ARABIC_C1_CONTENT_REVISION = 'ar-c1-authored-content-v1';
export const ARABIC_C1_ASSESSMENT_REVISION = 'ar-c1-sequenced-assessment-v1';
export const ARABIC_C1_ROOM_REVISION = 'ar-c1-scene-and-coverage-v1';
export const arabicC1SentenceRevision = (id: string): string | undefined =>
  isArabicC1Core(id) ? ARABIC_C1_CONTENT_REVISION : undefined;
