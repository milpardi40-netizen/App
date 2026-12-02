import { Redirect } from 'expo-router';
import { FEATURES } from '@/lib/features';
import LessonDialogueLibrary from '@/components/LessonDialogueLibrary';
import { RussianBottomNav } from '@/components/RussianBottomNav';
import { RUSSIAN_LEVELS, RUSSIAN_LESSONS, russianProgress } from '@/lib/languages/russian';

/** «گفت‌وگوهای درس‌های روسی» — every lesson's closing dialogue, one tap away, unlocked by completing the lesson. */
export default function RussianDialoguesRoute() {
  if (!FEATURES.russianCourse) return <Redirect href={'/languages' as never} />;
  return (
    <LessonDialogueLibrary
      language="ru"
      courseNameFa="روسی"
      levels={RUSSIAN_LEVELS}
      lessons={RUSSIAN_LESSONS}
      readCompleted={async () => (await russianProgress.getCourseProgress()).completedLessonIds}
      BottomNav={RussianBottomNav}
      backFallback="/learn/ru"
      assessmentPath="/learn/ru/assessment"
    />
  );
}
