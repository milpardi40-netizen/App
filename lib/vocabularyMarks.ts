import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

/**
 * Per-word study marks for «واژه‌های شاخص».
 *
 * The learner's own decisions — «بلدم», «نیاز به مرور», «نشان‌شده» — are stored separately from
 * course progress. Completing a lesson, an SRS card or a review session is untouched by this file,
 * so adding/removing a mark can never reopen or reset a lesson.
 *
 * Shape (versioned, one document per language):
 *   { version: 1, lessons: { [lessonId]: { [wordKey]: { learned?: true, review?: true, bookmark?: true } } } }
 */
export type VocabularyMark = 'learned' | 'review' | 'bookmark';

export interface VocabularyLessonMarks {
  [wordKey: string]: Partial<Record<VocabularyMark, true>>;
}

export interface VocabularyMarksDocument {
  version: 1;
  lessons: Record<string, VocabularyLessonMarks>;
}

export const EMPTY_VOCABULARY_MARKS: VocabularyMarksDocument = { version: 1, lessons: {} };

export function vocabularyMarksKey(language: string): string {
  return `vocabulary_marks_v1_${language}`;
}

export function isMarked(
  document: VocabularyMarksDocument,
  lessonId: string,
  wordKey: string,
  mark: VocabularyMark,
): boolean {
  return Boolean(document.lessons[lessonId]?.[wordKey]?.[mark]);
}

export function learnedCount(document: VocabularyMarksDocument, lessonId: string): number {
  const marks = document.lessons[lessonId];
  if (!marks) return 0;
  return Object.values(marks).filter(entry => entry.learned).length;
}

export function totalLearnedCount(document: VocabularyMarksDocument): number {
  return Object.values(document.lessons).reduce(
    (sum, marks) => sum + Object.values(marks).filter(entry => entry.learned).length,
    0,
  );
}

/**
 * Applies one toggle and keeps the two statuses mutually exclusive: a word the learner has just
 * marked as known stops asking to be reviewed, and a word sent back to review stops counting as
 * learned. Bookmarks are independent of both.
 */
export function toggleMark(
  document: VocabularyMarksDocument,
  lessonId: string,
  wordKey: string,
  mark: VocabularyMark,
): VocabularyMarksDocument {
  const lessonMarks = { ...(document.lessons[lessonId] ?? {}) };
  const current = { ...(lessonMarks[wordKey] ?? {}) };
  const wasActive = current[mark];

  if (wasActive) delete current[mark];
  else current[mark] = true;

  if (mark === 'learned' && !wasActive) delete current.review;
  if (mark === 'review' && !wasActive) delete current.learned;

  if (Object.keys(current).length === 0) delete lessonMarks[wordKey];
  else lessonMarks[wordKey] = current;

  const lessons = { ...document.lessons };
  if (Object.keys(lessonMarks).length === 0) delete lessons[lessonId];
  else lessons[lessonId] = lessonMarks;

  return { version: 1, lessons };
}

function parseDocument(raw: string | null): VocabularyMarksDocument {
  if (!raw) return EMPTY_VOCABULARY_MARKS;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return EMPTY_VOCABULARY_MARKS;
    const candidate = parsed as Partial<VocabularyMarksDocument>;
    if (candidate.version !== 1 || !candidate.lessons || typeof candidate.lessons !== 'object') {
      return EMPTY_VOCABULARY_MARKS;
    }
    return { version: 1, lessons: candidate.lessons };
  } catch {
    // A corrupted document must never block the vocabulary page; start clean instead.
    return EMPTY_VOCABULARY_MARKS;
  }
}

export async function loadVocabularyMarks(language: string): Promise<VocabularyMarksDocument> {
  try {
    return parseDocument(await AsyncStorage.getItem(vocabularyMarksKey(language)));
  } catch {
    return EMPTY_VOCABULARY_MARKS;
  }
}

export async function saveVocabularyMarks(
  language: string,
  document: VocabularyMarksDocument,
): Promise<void> {
  try {
    await AsyncStorage.setItem(vocabularyMarksKey(language), JSON.stringify(document));
  } catch {
    // Storage is best effort: the screen keeps working with in-memory marks.
  }
}

export interface UseVocabularyMarksResult {
  marks: VocabularyMarksDocument;
  /** False until the stored document has been read, so the UI can avoid flashing empty progress. */
  ready: boolean;
  toggle: (lessonId: string, wordKey: string, mark: VocabularyMark) => void;
}

/** Loads once, keeps state in memory and writes back with a short debounce. */
export function useVocabularyMarks(language: string): UseVocabularyMarksResult {
  const [marks, setMarks] = useState<VocabularyMarksDocument>(EMPTY_VOCABULARY_MARKS);
  const [ready, setReady] = useState(false);
  const latest = useRef(marks);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let active = true;
    void loadVocabularyMarks(language).then(document => {
      if (!active) return;
      latest.current = document;
      setMarks(document);
      setReady(true);
    });
    return () => {
      active = false;
    };
  }, [language]);

  useEffect(() => {
    latest.current = marks;
    if (!ready) return;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      void saveVocabularyMarks(language, latest.current);
    }, 350);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [marks, language, ready]);

  const toggle = useCallback((lessonId: string, wordKey: string, mark: VocabularyMark) => {
    setMarks(current => toggleMark(current, lessonId, wordKey, mark));
  }, []);

  return useMemo(() => ({ marks, ready, toggle }), [marks, ready, toggle]);
}
