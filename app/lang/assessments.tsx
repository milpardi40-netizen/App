import LessonRealAssessmentLibrary from '@/components/LessonRealAssessmentLibrary';
import { AppBottomNav } from '@/components/AppBottomNav';
import { COURSE_LEVELS, ENGLISH_LEARNER_LESSONS } from '@/lib/courseContent';
import { readLocalProgress } from '@/lib/courseProgress';

/** «سنجش واقعی درس‌های انگلیسی» — a full per-lesson assessment index; opens only for completed lessons. */
export default function EnglishRealAssessmentLibraryRoute() {
  return (
    <LessonRealAssessmentLibrary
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
