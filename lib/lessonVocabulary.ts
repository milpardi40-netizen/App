/**
 * Shared vocabulary engine for «واژه‌های شاخص» — one lesson, every unique word, every sentence.
 *
 * This is the production successor to the word comparison in `lib/keyWords.ts`: it keeps the same
 * honesty guarantees (nothing is hand-picked, counts always equal what the lesson teaches) and adds
 * the part a learner needs in order to *study*: the full list of occurrences for each word.
 *
 * Rules that must never be broken:
 *  - A word appears once per lesson. Occam's razor applies to normalization only: trim, NFC and
 *    case folding (plus a per-language normalizer). Homographs are never merged speculatively and
 *    the display spelling always stays exactly as the lesson wrote it.
 *  - Multi-word expressions («в порядке», «как дела») are single entries: internal spaces are
 *    collapsed, never split.
 *  - «کلمهٔ جدید» means the word first occurs in this lesson in course order; a word already met in
 *    an earlier lesson stays in the list, muted, labelled «از قبل».
 */

export interface VocabularyOccurrence {
  /** Stable id: `lessonId#sentenceIndex`. */
  id: string;
  /** 1-based sentence number inside the lesson, in teaching order. */
  index: number;
  /** The sentence exactly as the lesson shows it. */
  text: string;
  /** Persian translation of `text`, when the lesson ships one. */
  fa?: string;
}

export interface VocabularyEntry {
  /** Normalized lookup key; unique inside one lesson. */
  wordKey: string;
  /** Spelling exactly as the lesson teaches it. */
  displayWord: string;
  /** Short Persian gloss. */
  meaning: string;
  /** Optional morphology note (e.g. Russian root) when the content provides it. */
  root?: string;
  /** True when this word has not appeared in any earlier lesson of the course. */
  isNewInCourse: boolean;
  /** 1-based position inside the lesson, in order of first appearance. */
  order: number;
  /** Every sentence of the lesson in which the word occurs, in teaching order. */
  occurrences: VocabularyOccurrence[];
}

export interface LessonVocabulary {
  id: string;
  /** 1-based position of the lesson in course order. */
  index: number;
  title: string;
  situation: string;
  /** Optional unit/section label shown above the lesson title. */
  kicker?: string;
  entries: VocabularyEntry[];
  /** Distinct words in this lesson. */
  total: number;
  /** Words that are new to the learner at this point of the course. */
  newCount: number;
  /** Words already met in an earlier lesson. */
  repeatCount: number;
}

export interface CourseVocabulary {
  language: string;
  languageName: string;
  levelLabel: string;
  lessons: LessonVocabulary[];
  /** Distinct words across the whole course. */
  totalUnique: number;
  /** Words that are introduced for the first time somewhere in the course. */
  totalNew: number;
  /** Sentences that contributed at least one word. */
  sentenceCount: number;
}

export type WordNormalizer = (word: string) => string;

/** Default key: trim, NFC, lower-case, single spaces. Keeps ё/е, accents and spelling untouched. */
export const defaultWordKey: WordNormalizer = word =>
  word.trim().normalize('NFC').toLowerCase().replace(/\s+/g, ' ');

export interface VocabularySentenceSource {
  text: string;
  fa?: string;
  vocabulary: ReadonlyArray<{ word: string; meaning: string; root?: string }>;
}

export interface VocabularyLessonSource {
  id: string;
  title: string;
  situation: string;
  kicker?: string;
  sentences: ReadonlyArray<VocabularySentenceSource>;
}

export interface VocabularyCourseSource {
  language: string;
  languageName: string;
  levelLabel: string;
  lessons: ReadonlyArray<VocabularyLessonSource>;
  normalize?: WordNormalizer;
}

/**
 * Builds the whole course vocabulary once. Lessons must arrive in course order — the «new vs.
 * already seen» label depends on it, exactly like the lesson sequence the learner follows.
 */
export function buildCourseVocabulary(source: VocabularyCourseSource): CourseVocabulary {
  const normalize = source.normalize ?? defaultWordKey;
  const seenInCourse = new Set<string>();
  let sentenceCount = 0;

  const lessons = source.lessons.map((lesson, lessonPosition) => {
    const byKey = new Map<string, VocabularyEntry>();
    let countedSentences = 0;

    lesson.sentences.forEach((sentence, sentencePosition) => {
      const text = sentence.text?.trim();
      if (!text) return;
      let contributed = false;

      sentence.vocabulary.forEach(item => {
        const display = item.word?.trim();
        if (!display) return;
        const wordKey = normalize(display);
        if (!wordKey) return;

        let entry = byKey.get(wordKey);
        if (!entry) {
          entry = {
            wordKey,
            displayWord: display,
            meaning: item.meaning?.trim() ?? '',
            root: item.root?.trim() || undefined,
            isNewInCourse: !seenInCourse.has(wordKey),
            order: byKey.size + 1,
            occurrences: [],
          };
          byKey.set(wordKey, entry);
        } else if (!entry.meaning && item.meaning?.trim()) {
          entry.meaning = item.meaning.trim();
        }

        const occurrenceId = `${lesson.id}#${sentencePosition}`;
        if (!entry.occurrences.some(occurrence => occurrence.id === occurrenceId)) {
          entry.occurrences.push({
            id: occurrenceId,
            index: sentencePosition + 1,
            text,
            fa: sentence.fa?.trim() || undefined,
          });
        }
        contributed = true;
      });

      if (contributed) countedSentences += 1;
    });

    const entries = [...byKey.values()];
    entries.forEach(entry => seenInCourse.add(entry.wordKey));
    sentenceCount += countedSentences;
    const newCount = entries.filter(entry => entry.isNewInCourse).length;

    return {
      id: lesson.id,
      index: lessonPosition + 1,
      title: lesson.title,
      situation: lesson.situation,
      kicker: lesson.kicker,
      entries,
      total: entries.length,
      newCount,
      repeatCount: entries.length - newCount,
    } satisfies LessonVocabulary;
  });

  return {
    language: source.language,
    languageName: source.languageName,
    levelLabel: source.levelLabel,
    lessons,
    totalUnique: seenInCourse.size,
    totalNew: lessons.reduce((sum, lesson) => sum + lesson.newCount, 0),
    sentenceCount,
  };
}

export interface VocabularyCoverage {
  /** Percent of the course's new words the learner has met in completed lessons (0–100). */
  percent: number;
  completedNewWords: number;
  /** First lesson in course order that has not been completed yet. */
  suggestedLessonId: string | null;
}

/**
 * Real progress only: how much of the course vocabulary the lessons the learner actually finished
 * have introduced. Returns null when progress is unavailable, so the UI can stay silent instead of
 * showing a made-up zero.
 */
export function vocabularyCoverage(
  course: CourseVocabulary,
  completedLessonIds: ReadonlyArray<string> | null | undefined,
): VocabularyCoverage | null {
  if (!completedLessonIds) return null;
  const completed = new Set(completedLessonIds);
  const completedNewWords = course.lessons.reduce(
    (sum, lesson) => (completed.has(lesson.id) ? sum + lesson.newCount : sum),
    0,
  );
  return {
    percent: course.totalNew > 0 ? Math.round((completedNewWords / course.totalNew) * 100) : 0,
    completedNewWords,
    suggestedLessonId: course.lessons.find(lesson => !completed.has(lesson.id))?.id ?? null,
  };
}

/** Case/diacritic-insensitive-enough search used by the screen: word, meaning and root. */
export function matchesVocabularyQuery(entry: VocabularyEntry, needle: string): boolean {
  const query = needle.trim().toLowerCase();
  if (!query) return true;
  return (
    entry.displayWord.toLowerCase().includes(query) ||
    entry.meaning.toLowerCase().includes(query) ||
    (entry.root ?? '').toLowerCase().includes(query)
  );
}

/** One sentence of a lesson, with every word of the lesson it uses (in first-appearance order). */
export interface VocabularySentenceView {
  index: number;
  text: string;
  fa?: string;
  entries: VocabularyEntry[];
}

/**
 * Sentence-first view of a lesson: the sentences stay in teaching order and each one carries the
 * words it uses. This is the structure «واژگان از دل جمله» is built on — the learner reads the
 * sentence first and meets the word inside it, instead of scanning an alphabetical list.
 */
export function lessonSentences(lesson: LessonVocabulary): VocabularySentenceView[] {
  const byIndex = new Map<number, VocabularySentenceView>();
  for (const entry of lesson.entries) {
    for (const occurrence of entry.occurrences) {
      let view = byIndex.get(occurrence.index);
      if (!view) {
        view = { index: occurrence.index, text: occurrence.text, fa: occurrence.fa, entries: [] };
        byIndex.set(occurrence.index, view);
      }
      if (!view.entries.includes(entry)) view.entries.push(entry);
    }
  }
  return [...byIndex.values()].sort((a, b) => a.index - b.index);
}

export const RUSSIAN_ALPHABET = 'абвгдеёжзийклмнопрстуфхцчшщъыьэюя'.split('');

export interface VocabularyLetterGroup {
  /** Upper-case letter used as the section heading. */
  letter: string;
  entries: VocabularyEntry[];
}

/**
 * Alphabetical index of a lesson's words, in Russian alphabet order. Letters the alphabet does not
 * define (numbers, Latin, punctuation) fall into a final «#» bucket so nothing can go missing.
 */
export function groupByLetter(
  entries: ReadonlyArray<VocabularyEntry>,
  alphabet: ReadonlyArray<string> = RUSSIAN_ALPHABET,
): VocabularyLetterGroup[] {
  const buckets = new Map<string, VocabularyEntry[]>();
  const known = new Set(alphabet.map(letter => letter.toUpperCase()));
  const sorted = [...entries].sort((a, b) =>
    a.displayWord.localeCompare(b.displayWord, 'ru', { sensitivity: 'base' }),
  );
  for (const entry of sorted) {
    const first = entry.displayWord.trim().charAt(0).toUpperCase();
    const letter = known.has(first) ? first : '#';
    const bucket = buckets.get(letter) ?? [];
    bucket.push(entry);
    buckets.set(letter, bucket);
  }
  const order = alphabet.map(letter => letter.toUpperCase());
  return [...buckets.entries()]
    .sort(([a], [b]) => {
      const ia = order.indexOf(a);
      const ib = order.indexOf(b);
      return (ia < 0 ? order.length : ia) - (ib < 0 ? order.length : ib);
    })
    .map(([letter, group]) => ({ letter, entries: group }));
}
