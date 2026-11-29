// Storage compatibility metadata only; never import lesson text into shared assessment code.
export const RUSSIAN_PRE_A1_LIGHT_VERBS_ID = 'ru-pre-12-verbs';
export const RUSSIAN_PRE_A1_LIGHT_CHECKS_REVISION = 'ru-pre-a1-light-verbs-checks-v1';
export const RUSSIAN_PRE_A1_LIGHT_SENTENCE_REVISION = 'ru-pre-a1-light-verbs-sentences-v1';
export const RUSSIAN_PRE_A1_LIGHT_ROOM_REVISION = 'ru-pre-a1-light-verbs-room-v1';

export const RUSSIAN_PRE_A1_CONTEXT_CHECK_IDS = [
  'ru-pre-03-family-home','ru-pre-08-animals-colors','ru-pre-10-days-places','ru-pre-11-adjectives',
] as const;
export const RUSSIAN_PRE_A1_CONTEXT_CHECKS_REVISION = 'ru-pre-a1-self-contained-contexts-v1';
export function russianPreA1ContextChecksRevisionFor(id:string):string|undefined {
  return (RUSSIAN_PRE_A1_CONTEXT_CHECK_IDS as readonly string[]).includes(id) ? RUSSIAN_PRE_A1_CONTEXT_CHECKS_REVISION : undefined;
}
