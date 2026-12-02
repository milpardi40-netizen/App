import LessonDialogueLibrary from '@/components/LessonDialogueLibrary';
import { AppBottomNav } from '@/components/AppBottomNav';
import { COURSE_LEVELS, ENGLISH_LEARNER_LESSONS } from '@/lib/courseContent';
import { readLocalProgress } from '@/lib/courseProgress';

/** «گفت‌وگوهای درس‌های انگلیسی» — every lesson's closing dialogue, one tap away, unlocked by completing the lesson. */
export default function EnglishDialoguesRoute() {
  return (
    <LessonDialogueLibrary
      language="en"
      courseNameFa="انگلیسی"
      levels={COURSE_LEVELS}
      lessons={ENGLISH_LEARNER_LESSONS}
      readCompleted={async () => (await readLocalProgress()).completedLessonIds}
      BottomNav={AppBottomNav}
      backFallback="/lang"
      assessmentPath="/lang/assessment"
    />
  );
}
