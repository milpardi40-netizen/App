/**
 * «واژه‌های شاخص» — the single, unified key-words destination for every course.
 *
 * One page replaces the old split between «واژه‌های شاخص» (a read-only dictionary) and the
 * «واژه‌ها / واژه‌خانه» word lab. It has two modes:
 *   • تمرین — a short, focused session of word cards (see → hear → mark), and
 *   • فهرست واژه‌ها — every unique word of the course, grouped by the lesson that first teaches it.
 *
 * Data honesty: words are extracted ONLY from the shipped lessons, deduplicated across the whole
 * course (first occurrence wins, in teaching order). Nothing is hand-picked. Each word keeps the
 * first real sentence that uses it as its example, with the lesson's own Persian translation and
 * respelling.
 *
 * Code-splitting: each language's lesson graph is heavy, so it is loaded with a dynamic import the
 * first time its page opens — exactly like the word lab did. The speech narrator for the language is
 * loaded in the same step and returned as a bound `speak`.
 */
import { findLanguageEntry, type LanguageId } from './languages/registry';
import { stripArabicDiacritics } from './arabic/text';
import { stripIraqiDiacritics } from './iraqi/text';

export interface UnifiedKeyWord {
  /** Stable across sessions: `${language}:${normalizedWord}`. */
  id: string;
  /** The word exactly as the lesson writes it (Russian keeps its stress mark). */
  target: string;
  /** Persian gloss from the lesson. */
  meaning: string;
  /** First sentence of the course that uses the word. */
  example: string;
  /** Persian translation of `example`. */
  exampleFa: string;
  /** Persian respelling of `example`, when the lesson ships one. */
  examplePronunciation?: string;
  /** Lesson that first teaches the word. */
  lessonId: string;
  lessonTitle: string;
  /** 1-based position of that lesson in course order. */
  lessonIndex: number;
  /** 1-based global order (first appearance across the course). */
  order: number;
}

export interface KeyWordsLessonGroup {
  id: string;
  title: string;
  index: number;
  wordIds: string[];
}

export interface KeyWordsData {
  language: LanguageId;
  languageName: string;
  accent: string;
  words: UnifiedKeyWord[];
  lessons: KeyWordsLessonGroup[];
  total: number;
  /** Speak a word or sentence in this language's narrator. */
  speak: (text: string) => void;
}

/** A lesson normalized to the one shape the builder understands. */
interface SourceLesson {
  id: string;
  title: string;
  sentences: ReadonlyArray<{
    text: string;
    fa?: string;
    pronunciation?: string;
    vocabulary: ReadonlyArray<{ word: string; meaning: string }>;
  }>;
}

type Normalizer = (word: string) => string;

const baseNormalize: Normalizer = word =>
  word.trim().normalize('NFC').toLowerCase().replace(/\s+/g, ' ');

/** Russian folds the combining stress mark so «э́то» and «это» are one word. */
const ruNormalize: Normalizer = word => baseNormalize(word.replace(/[\u0300\u0301]/g, ''));
const arNormalize: Normalizer = word => baseNormalize(stripArabicDiacritics(word));
const iqNormalize: Normalizer = word => baseNormalize(stripIraqiDiacritics(word));

function normalizerFor(language: LanguageId): Normalizer {
  if (language === 'ru') return ruNormalize;
  if (language === 'ar') return arNormalize;
  if (language === 'iq') return iqNormalize;
  return baseNormalize;
}

/** A word with no usable gloss or a single letter teaches nothing on its own — skip it. */
function usable(word: string, meaning: string): boolean {
  const clean = word.replace(/[^\p{L}\p{N} ]/gu, '').trim();
  return clean.length >= 2 && !!meaning.trim() && !/پرتکرار/.test(meaning);
}

/**
 * Deduplicate across the whole course in teaching order. The first lesson that uses a word owns it;
 * later lessons that reuse it do not create a second card.
 */
function buildWords(language: LanguageId, lessons: ReadonlyArray<SourceLesson>): {
  words: UnifiedKeyWord[];
  groups: KeyWordsLessonGroup[];
} {
  const normalize = normalizerFor(language);
  const seen = new Map<string, UnifiedKeyWord>();
  const groups: KeyWordsLessonGroup[] = [];

  lessons.forEach((lesson, lessonPosition) => {
    const wordIds: string[] = [];
    for (const sentence of lesson.sentences) {
      const text = sentence.text?.trim();
      if (!text) continue;
      for (const item of sentence.vocabulary) {
        const display = item.word?.trim();
        const meaning = item.meaning?.trim();
        if (!display || !meaning || !usable(display, meaning)) continue;
        const key = normalize(display);
        if (!key || seen.has(key)) continue;
        const id = `${language}:${key}`;
        const word: UnifiedKeyWord = {
          id,
          target: display,
          meaning,
          example: text,
          exampleFa: sentence.fa?.trim() ?? '',
          examplePronunciation: sentence.pronunciation?.trim() || undefined,
          lessonId: lesson.id,
          lessonTitle: lesson.title,
          lessonIndex: lessonPosition + 1,
          order: seen.size + 1,
        };
        seen.set(key, word);
        wordIds.push(id);
      }
    }
    if (wordIds.length) {
      groups.push({ id: lesson.id, title: lesson.title, index: lessonPosition + 1, wordIds });
    }
  });

  return { words: [...seen.values()], groups };
}

/** Load one language's lessons + narrator on demand. Returns null for an unknown language. */
export async function loadKeyWordsData(language: LanguageId): Promise<KeyWordsData | null> {
  const entry = findLanguageEntry(language);
  if (!entry) return null;

  let lessons: SourceLesson[];
  let speak: (text: string) => void;

  switch (language) {
    case 'en': {
      const [{ ENGLISH_LEARNER_LESSONS }, speech] = await Promise.all([
        import('./courseContent'),
        import('./starterSpeech'),
      ]);
      lessons = ENGLISH_LEARNER_LESSONS.map(lesson => ({
        id: lesson.id,
        title: lesson.title,
        sentences: lesson.sentences.map(s => ({ text: s.en, fa: s.fa, pronunciation: s.pronunciation, vocabulary: s.vocabulary })),
      }));
      speak = text => speech.playStarterSpeech(entry.speechLocale, text, 0.95);
      break;
    }
    case 'ru': {
      const [{ RUSSIAN_LESSONS }, speech] = await Promise.all([
        import('./languages/russian'),
        import('./russianSpeech'),
      ]);
      lessons = RUSSIAN_LESSONS.map(lesson => ({
        id: lesson.id,
        title: lesson.title,
        sentences: lesson.sentences.map(s => ({ text: s.text, fa: s.fa, pronunciation: s.pronunciation, vocabulary: s.vocabulary })),
      }));
      speak = text => { void speech.playRussianSpeech(text, 0.95); };
      break;
    }
    case 'tr': {
      const [{ TURKISH_LESSONS }, speech] = await Promise.all([
        import('./languages/turkish'),
        import('./turkishSpeech'),
      ]);
      lessons = TURKISH_LESSONS.map(lesson => ({
        id: lesson.id,
        title: lesson.title,
        sentences: lesson.sentences.map(s => ({ text: s.text, fa: s.fa, pronunciation: s.pronunciation, vocabulary: s.vocabulary })),
      }));
      speak = text => { void speech.playTurkishSpeech(text, 0.95); };
      break;
    }
    case 'ar': {
      const [{ ARABIC_LESSONS }, speech] = await Promise.all([
        import('./arabic/content'),
        import('./arabic/speech'),
      ]);
      // Teaching order is level then lesson order — the same order the Arabic engine uses.
      lessons = [...ARABIC_LESSONS]
        .sort((a, b) => a.levelId - b.levelId || a.order - b.order)
        .map(lesson => ({
          id: lesson.id,
          title: lesson.title,
          sentences: lesson.sentences.map(s => ({ text: s.ar, fa: s.fa, pronunciation: s.pronunciation, vocabulary: s.vocabulary })),
        }));
      speak = text => speech.playArabicSpeech(text, { rate: 0.95 });
      break;
    }
    case 'iq': {
      const [{ IRAQI_LESSONS }, speech] = await Promise.all([
        import('./iraqi/content'),
        import('./iraqi/speech'),
      ]);
      // The full Iraqi course (Pre-A1..C1), in teaching order. Every lesson's in-context vocabulary
      // counts — the page is the whole course's unique words, not just the standalone word track.
      lessons = [...IRAQI_LESSONS]
        .sort((a, b) => a.levelId - b.levelId || a.order - b.order)
        .map(lesson => ({
          id: lesson.id,
          title: lesson.title,
          sentences: lesson.sentences.map(s => ({ text: s.ar, fa: s.fa, pronunciation: s.pronunciation, vocabulary: s.vocabulary })),
        }));
      speak = text => speech.playIraqiSpeech(text, { rate: 0.95 });
      break;
    }
    case 'de':
    case 'fr':
    case 'es': {
      const [{ NEW_COURSES }, speech] = await Promise.all([
        import('./languages/newCourses'),
        import('./starterSpeech'),
      ]);
      const course = NEW_COURSES[language];
      lessons = course.lessons.map(lesson => ({
        id: lesson.id,
        title: lesson.title,
        sentences: lesson.sentences.map(s => ({ text: s.text, fa: s.fa, pronunciation: s.pronunciation, vocabulary: s.vocabulary })),
      }));
      speak = text => speech.playStarterSpeech(entry.speechLocale, text, 0.95);
      break;
    }
    default:
      return null;
  }

  const { words, groups } = buildWords(language, lessons);
  return {
    language,
    languageName: entry.name,
    accent: entry.accent,
    words,
    lessons: groups,
    total: words.length,
    speak,
  };
}
