import { Redirect } from 'expo-router';
import { isLanguageEnabled } from '@/lib/features';
import LessonRealAssessmentLibrary from '@/components/LessonRealAssessmentLibrary';
import { IraqiBottomNav } from '@/components/iraqi/IraqiBottomNav';
import { IRAQI_LEVELS, IRAQI_LESSONS } from '@/lib/iraqi/content';
import { getIraqiProgress } from '@/lib/iraqi/progress';

/** «سنجش واقعی درس‌های عراقی» — a full per-lesson assessment index; opens only for completed lessons. */
export default function IraqiRealAssessmentLibraryRoute() {
  if (!isLanguageEnabled('iq')) return <Redirect href={'/languages' as never} />;
  return (
    <LessonRealAssessmentLibrary
      language="iq"
      courseNameFa="عراقی"
      levels={IRAQI_LEVELS.map(level => ({ id: level.id, title: level.title, cefr: level.cefr, color: level.accent }))}
      lessons={[...IRAQI_LESSONS].sort((a, b) => a.levelId - b.levelId || a.order - b.order).map(lesson => ({ id: lesson.id, title: lesson.title, levelId: lesson.levelId }))}
      readCompleted={async () => (await getIraqiProgress()).completedLessonIds}
      BottomNav={IraqiBottomNav}
      backFallback="/learn/iq"
      assessmentPath="/learn/iq/assessment"
    />
  );
}
