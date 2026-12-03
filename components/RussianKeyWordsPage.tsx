import { useLocalSearchParams } from 'expo-router';
import { useCallback, useMemo } from 'react';
import { SentenceVocabularyScreen } from '@/components/SentenceVocabularyScreen';
import { buildCourseVocabulary } from '@/lib/lessonVocabulary';
import { RussianBottomNav } from '@/components/RussianBottomNav';
import { useCourseSnapshot } from '@/hooks/useCourseSnapshot';
import { playRussianSpeech } from '@/lib/russianSpeech';
import { RUSSIAN_PRE_A1_LESSONS, RUSSIAN_PRE_A1_SUBTITLES, russianPreA1ModuleForLesson } from '@/lib/languages/russianPreA1';

/**
 * Russian «واژه‌های شاخص» — sentence-first vocabulary destination.
 *
 * Loaded on demand (the route lazy-imports this module) because it reads the shipped Pre-A1 lessons
 * and builds the course vocabulary before the first paint. Keeping it out of the initial bundle means
 * opening the app never waits for a page the learner has not asked for yet.
 */
export default function RussianKeyWordsPage() {
  const { data: snapshot } = useCourseSnapshot('ru');
  const { lesson: lessonParam, word: wordParam } = useLocalSearchParams<{ language: string; lesson?: string; word?: string }>();

  // Course order is teaching order: it is what decides «جدید در این درس» versus «از قبل».
  const course = useMemo(
    () =>
      buildCourseVocabulary({
        language: 'ru',
        languageName: 'روسی',
        levelLabel: 'Pre-A1',
        lessons: RUSSIAN_PRE_A1_LESSONS.map(lesson => ({
          id: lesson.id,
          title: lesson.title,
          situation: RUSSIAN_PRE_A1_SUBTITLES[lesson.id] ?? lesson.situation,
          kicker: russianPreA1ModuleForLesson(lesson.id),
          sentences: lesson.sentences.map(sentence => ({
            text: sentence.text,
            fa: sentence.fa,
            vocabulary: sentence.vocabulary,
          })),
        })),
      }),
    [],
  );

  const onSpeak = useCallback((text: string) => {
    void playRussianSpeech(text, 1);
  }, []);

  const lessonHref = useCallback(
    (lessonId: string) => `/learn/ru/lesson?id=${encodeURIComponent(lessonId)}`,
    [],
  );

  return (
    <SentenceVocabularyScreen
      course={course}
      completedLessonIds={snapshot?.progress?.completedLessonIds}
      onSpeak={onSpeak}
      lessonHref={lessonHref}
      initialLessonId={typeof lessonParam === 'string' ? lessonParam : undefined}
      initialWordKey={typeof wordParam === 'string' ? wordParam : undefined}
      bottomNav={<RussianBottomNav />}
    />
  );
}
