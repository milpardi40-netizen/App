/**
 * Shared computation for «واژه‌های شاخص» (the unique-word vocabulary structure).
 *
 * One deterministic engine drives BOTH surfaces:
 *  - the standalone course page (`app/learn/[language]/key-words`) — every Pre-A1 lesson, grouped, with counts;
 *  - the in-lesson stage «واژه‌های شاخص» (Russian / Iraqi lesson screens) — the current lesson's unique words.
 *
 * No word is hand-picked or hand-counted. The lists and the counts below are always exactly what the
 * shipped lessons teach, deduplicated within each lesson.
 *
 * Honesty notes (the UI surfaces these):
 *  - «کلمهٔ جدید» = this word (normalized) first occurs in this lesson, in course order. Words that
 *    already appeared in an earlier lesson stay visible, muted, labelled «دیده‌شده»/«از درس قبل».
 *  - «واژهٔ یکتا» = distinct normalized words per lesson.
 *  - Russian keys are trim/NFC/lower-case; Iraqi keys additionally strip Arabic diacritics so the same
 *    Baghdadi word written with and without تشكيل counts once.
 */
export interface KeyWord {
  word: string;
  meaning: string;
  root?: string;
  /** True when this word first occurs in this lesson in course order. */
  isNew: boolean;
  /** First sentence of the lesson in which the word occurs (as shown to the learner). */
  example: string;
  /** Persian translation of `example`, when the lesson provides one. */
  exampleFa?: string;
}

export interface KeyWordsLesson {
  id: string;
  /** 1-based position in the displayed list (course order, not the internal id). */
  index: number;
  title: string;
  situation: string;
  /** Optional kicker printed above the masthead of the issue (e.g. the unit/section the lesson belongs to). */
  kicker?: string;
  words: KeyWord[];
  newCount: number;
  uniqueCount: number;
  /** Words of this lesson that already occurred in an earlier lesson. */
  repeatCount: number;
}

export interface KeyWordsCourse {
  language: 'ru' | 'iq';
  languageName: string;
  levelLabel: string;
  lessons: KeyWordsLesson[];
  totalUnique: number;
  totalNew: number;
}

export interface NormalizableSentence {
  text: string;
  fa?: string;
  vocabulary: ReadonlyArray<{ word: string; meaning: string; root?: string }>;
}
export interface NormalizableLesson {
  id: string;
  title: string;
  situation: string;
  kicker?: string;
  sentences: ReadonlyArray<NormalizableSentence>;
}

export type WordNormalizer = (word: string) => string;

const defaultNormalize: WordNormalizer = word => word.trim().normalize('NFC').toLowerCase();

/** Builds the per-lesson comparison from an already-ordered lesson array (course order!). */
export function buildKeyWordsCourse(
  language: 'ru' | 'iq',
  orderedLessons: ReadonlyArray<NormalizableLesson>,
  languageName: string,
  normalize: WordNormalizer = defaultNormalize,
): KeyWordsCourse {
  const seen = new Set<string>();
  const lessons: KeyWordsLesson[] = [];
  let totalNew = 0;

  for (const lesson of orderedLessons) {
    const firstOccurrence = new Map<string, KeyWord>();
    for (const sentence of lesson.sentences) {
      for (const item of sentence.vocabulary) {
        const key = normalize(item.word);
        if (!key) continue;
        if (!firstOccurrence.has(key)) {
          firstOccurrence.set(key, {
            word: item.word,
            meaning: item.meaning,
            root: item.root,
            isNew: false,
            example: sentence.text,
            exampleFa: sentence.fa,
          });
        }
      }
    }

    const words = [...firstOccurrence.values()].map(entry => {
      const fresh = !seen.has(normalize(entry.word));
      return { ...entry, isNew: fresh };
    });
    for (const entry of words) seen.add(normalize(entry.word));

    const newCount = words.filter(word => word.isNew).length;
    totalNew += newCount;
    lessons.push({
      id: lesson.id,
      index: lessons.length + 1,
      title: lesson.title,
      situation: lesson.situation,
      kicker: lesson.kicker,
      words,
      newCount,
      uniqueCount: words.length,
      repeatCount: words.length - newCount,
    });
  }

  return { language, languageName, levelLabel: 'Pre-A1', lessons, totalUnique: seen.size, totalNew };
}

/** Convenience: the words of one lesson by id, or undefined when the id is outside the list. */
export function keyWordsForLesson(course: KeyWordsCourse, lessonId: string | undefined): KeyWordsLesson | undefined {
  return lessonId ? course.lessons.find(lesson => lesson.id === lessonId) : undefined;
}
