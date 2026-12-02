import { Redirect } from 'expo-router';
import { FEATURES } from '@/lib/features';
import LessonRealAssessmentLibrary from '@/components/LessonRealAssessmentLibrary';
import { RussianBottomNav } from '@/components/RussianBottomNav';
import { RUSSIAN_LEVELS, RUSSIAN_LESSONS, russianProgress } from '@/lib/languages/russian';

/** «سنجش واقعی درس‌های روسی» — a full per-lesson assessment index; opens only for completed lessons. */
export default function RussianRealAssessmentLibraryRoute() {
  if (!FEATURES.russianCourse) return <Redirect href={'/languages' as never} />;
  return (
    <LessonRealAssessmentLibrary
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
