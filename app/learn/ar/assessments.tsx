import { Redirect } from 'expo-router';
import { isLanguageEnabled } from '@/lib/features';
import LessonRealAssessmentLibrary from '@/components/LessonRealAssessmentLibrary';
import { ArabicBottomNav } from '@/components/arabic/ArabicBottomNav';
import { ARABIC_LEVELS, ARABIC_LESSONS } from '@/lib/arabic/content';
import { getArabicProgress } from '@/lib/arabic/progress';

/** «سنجش واقعی درس‌های عربی» — a full per-lesson assessment index; opens only for completed lessons. */
export default function ArabicRealAssessmentLibraryRoute() {
  if (!isLanguageEnabled('ar')) return <Redirect href={'/languages' as never} />;
  return (
    <LessonRealAssessmentLibrary
      language="ar"
      courseNameFa="عربی"
      levels={ARABIC_LEVELS.map(level => ({ id: level.id, title: level.title, cefr: level.cefr, color: level.accent }))}
      lessons={[...ARABIC_LESSONS].sort((a, b) => a.levelId - b.levelId || a.order - b.order).map(lesson => ({ id: lesson.id, title: lesson.title, levelId: lesson.levelId }))}
      readCompleted={async () => (await getArabicProgress()).completedLessonIds}
      BottomNav={ArabicBottomNav}
      backFallback="/learn/ar"
      assessmentPath="/learn/ar/assessment"
    />
  );
}
