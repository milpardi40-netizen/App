import { lessonsOfLevel, type SharedLanguage } from './sharedLevel';
import { normalizeWord } from './conversationCorrections';

/**
 * The words a learner has actually met by the agreed level.
 *
 * The local correction engine only calls a word «outside this level» when it is
 * absent from this set, so the set must include every lower level as well — a
 * Pre-A1 word is still known inside an A2 room.
 */

const WORD_RE = /[\p{L}\p{M}\p{N}'’\-]+/gu;

const cache = new Map<string, ReadonlySet<string>>();

export function vocabularyUpToLevel(language: SharedLanguage, levelId: number): ReadonlySet<string> {
  const level = Math.max(0, Math.min(5, Math.round(levelId)));
  const key = `${language}:${level}`;
  const cached = cache.get(key);
  if (cached) return cached;
  const words = new Set<string>();
  for (let id = 0; id <= level; id += 1) {
    for (const lesson of lessonsOfLevel(id, language)) {
      for (const sentence of lesson.sentences) {
        WORD_RE.lastIndex = 0;
        let match: RegExpExecArray | null;
        while ((match = WORD_RE.exec(sentence.targetText))) {
          const word = normalizeWord(match[0]);
          if (word.length > 1) words.add(word);
        }
      }
    }
  }
  const frozen: ReadonlySet<string> = words;
  cache.set(key, frozen);
  return frozen;
}

/** Level vocabulary plus every word of the current lesson (guided rooms). */
export function vocabularyForLesson(language: SharedLanguage, levelId: number, lessonSentences: ReadonlyArray<{ targetText: string }>): ReadonlySet<string> {
  const base = vocabularyUpToLevel(language, levelId);
  const words = new Set(base);
  for (const sentence of lessonSentences) {
    WORD_RE.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = WORD_RE.exec(sentence.targetText))) {
      const word = normalizeWord(match[0]);
      if (word.length > 1) words.add(word);
    }
  }
  return words;
}

/** Test/diagnostic helper: how many words the engine knows for a level. */
export function vocabularySize(language: SharedLanguage, levelId: number): number {
  return vocabularyUpToLevel(language, levelId).size;
}
