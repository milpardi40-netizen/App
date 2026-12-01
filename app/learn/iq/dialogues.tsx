import { Redirect } from 'expo-router';
import { isLanguageEnabled } from '@/lib/features';
import LessonDialogueLibrary from '@/components/LessonDialogueLibrary';
import { IraqiBottomNav } from '@/components/iraqi/IraqiBottomNav';
import { IRAQI_LEVELS, IRAQI_LESSONS } from '@/lib/iraqi/content';
import { getIraqiProgress } from '@/lib/iraqi/progress';

/** «گفت‌وگوهای درس‌های عراقی» — every lesson's closing dialogue, one tap away, unlocked by completing the lesson. */
export default function IraqiDialoguesRoute() {
  if (!isLanguageEnabled('iq')) return <Redirect href={'/languages' as never} />;
  return (
    <LessonDialogueLibrary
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
