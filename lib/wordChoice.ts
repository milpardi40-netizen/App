/**
 * One rule that decides when a lesson item is practised as «انتخاب واژه» instead of sentence building.
 *
 * This is the rule the German/French/Spanish foundation lessons have always used, lifted out so
 * English, Russian, Arabic and Iraqi follow it exactly rather than each inventing their own:
 *
 *   • a word-track lesson (standalone words) always uses the choice page;
 *   • anywhere else, an item of one word — two at Pre-A1 — is too short to scramble into a sentence,
 *     so it uses the choice page too;
 *   • everything longer keeps the sentence builder.
 *
 * Punctuation is glued to the word before counting, so «Hello, Sara.» is two words, not three.
 */

/** Words in an item, with trailing punctuation attached to the word it belongs to. */
export function choiceWordCount(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.replace(/\s+([!?.;,:،؛؟])/g, '$1').split(/\s+/).length;
}

/**
 * `wordLesson` is the course's own notion of a standalone-word lesson (the Russian/Arabic/Iraqi word
 * track, or a starter course's `learningMode`). English has no word track, so it passes false and
 * relies on the length rule alone.
 */
export function usesWordChoice({ text, levelId, wordLesson = false }: { text: string; levelId: number; wordLesson?: boolean }): boolean {
  if (wordLesson) return true;
  return choiceWordCount(text) <= (levelId === 0 ? 2 : 1);
}
