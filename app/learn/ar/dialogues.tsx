import { Redirect } from 'expo-router';
import { isLanguageEnabled } from '@/lib/features';
import LessonDialogueLibrary from '@/components/LessonDialogueLibrary';
import { ArabicBottomNav } from '@/components/arabic/ArabicBottomNav';
import { ARABIC_LEVELS, ARABIC_LESSONS } from '@/lib/arabic/content';
import { getArabicProgress } from '@/lib/arabic/progress';

/** «گفت‌وگوهای درس‌های عربی» — every lesson's closing dialogue, one tap away, unlocked by completing the lesson. */
export default function ArabicDialoguesRoute() {
  if (!isLanguageEnabled('ar')) return <Redirect href={'/languages' as never} />;
  return (
    <LessonDialogueLibrary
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
