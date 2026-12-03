import { useLocalSearchParams, Redirect } from 'expo-router';
import { Suspense, lazy, useCallback, useMemo } from 'react';
import { KeyWordsScreen, type KeyWordsCoverage } from '@/components/KeyWordsScreen';
import ScreenLoading from '@/components/ScreenLoading';
import { buildKeyWordsCourse, type KeyWordsCourse } from '@/lib/keyWords';
import { IRAQI_PRE_A1_LESSONS } from '@/lib/iraqi/preA1';
import { stripIraqiDiacritics } from '@/lib/iraqi/text';
import { IRAQI_LEVELS } from '@/lib/iraqi/content';
import { playIraqiSpeech } from '@/lib/iraqi/speech';
import { IraqiBottomNav } from '@/components/iraqi/IraqiBottomNav';
import { useCourseSnapshot } from '@/hooks/useCourseSnapshot';

/**
 * «واژه‌های شاخص» — every unique word of every lesson, derived from the shipped content.
 *
 * Russian uses the redesigned vocabulary destination (`LessonVocabularyScreen`): a course index
 * plus a per-lesson word hub with search, filters, every sentence a word appears in, audio and the
 * learner's own «بلدم / نیاز به مرور / نشان‌شده» marks.
 *
 * Iraqi keeps its existing newspaper-style page untouched.
 */

/** The Russian page is code-split: opening the app must not pay for a screen nobody asked for. */
const RussianKeyWordsPage = lazy(() => import('@/components/RussianKeyWordsPage'));

export default function KeyWordsRoute() {
  const { language } = useLocalSearchParams<{ language: string }>();
  if (language === 'ru') {
    return (
      <Suspense fallback={<ScreenLoading />}>
        <RussianKeyWordsPage />
      </Suspense>
    );
  }
  if (language === 'iq') return <IraqiKeyWordsRoute />;
  return <Redirect href={'/languages' as never} />;
}

function IraqiKeyWordsRoute() {
  const { data: snapshot } = useCourseSnapshot('iq');

  const course = useMemo<KeyWordsCourse | null>(() => {
    const ordered = [...IRAQI_PRE_A1_LESSONS].sort((a, b) => a.order - b.order);
    return buildKeyWordsCourse('iq', ordered.map(lesson => ({
      id: lesson.id,
      title: lesson.title,
      situation: lesson.subtitle ?? lesson.situation,
      kicker: lesson.unitTitle,
      sentences: lesson.sentences.map(sentence => ({ text: sentence.ar, fa: sentence.fa, vocabulary: sentence.vocabulary })),
    })), 'عربی عراقی', w => stripIraqiDiacritics(w).trim().toLowerCase());
  }, []);

  const onSpeakWord = useCallback((word: string) => {
    playIraqiSpeech(word, { rate: 0.95 });
  }, []);

  // Real coverage: how many of the course-unique NEW words the learner has already met in the lessons
  // they completed. Hidden entirely until the progress snapshot loads — never a made-up 0%.
  const coverage = useMemo<KeyWordsCoverage | null>(() => {
    if (!course || !snapshot?.progress?.completedLessonIds) return null;
    const completed = new Set(snapshot.progress.completedLessonIds);
    const suggested = course.lessons.find(lesson => !completed.has(lesson.id))?.id ?? null;
    if (completed.size === 0) return { percent: 0, completedNewWords: 0, suggestedLessonId: suggested };
    const completedNewWords = course.lessons.reduce((sum, lesson) => (completed.has(lesson.id) ? sum + lesson.newCount : sum), 0);
    const percent = course.totalNew > 0 ? Math.round((completedNewWords / course.totalNew) * 100) : 0;
    return { percent, completedNewWords, suggestedLessonId: suggested };
  }, [course, snapshot]);

  if (!course) return <Redirect href={'/languages' as never} />;

  return (
    <KeyWordsScreen
      course={course}
      accent={IRAQI_LEVELS[0].accent}
      accentSoft={IRAQI_LEVELS[0].accentSoft}
      coverage={coverage}
      onSpeakWord={onSpeakWord}
      lessonHref={lessonId => `/learn/iq/lesson?id=${encodeURIComponent(lessonId)}`}
      bottomNav={<IraqiBottomNav />}
    />
  );
}
