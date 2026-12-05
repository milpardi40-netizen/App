import { isCourseIncluded as isLanguageEnabled, IS_MANAGER_DISTRIBUTION as MANAGEMENT_BUILD } from './distributionScope';

/**
 * One restart wiring per language, used by both «شروع از ابتدای این درس» and
 * «شروع از ابتدای این سطح».
 *
 * Every entry points at the course the learner actually studies. Iraqi in
 * particular must resolve to the real IRAQI_LESSONS course, never the
 * eight-lesson starter bundle in NEW_COURSES: the starter has different lesson
 * ids, so a restart there failed with «Unknown lesson».
 */

export type RestartLesson = { id: string; levelId: number };

export type RestartCourse = {
  lessons: readonly RestartLesson[];
  /** Zero the practice attempts (stage, sentence position, answers) of these lessons. */
  resetSessions: (ids: readonly string[]) => Promise<unknown>;
  /** Forget completion ticks and the review schedule of these lessons. */
  resetProgress: (ids: readonly string[]) => Promise<unknown>;
  setCurrentLesson: (id: string) => Promise<unknown>;
};

/** '/course/lesson' is English; every other course lives under /learn/<id>/lesson. */
export function restartLanguageOf(pathname: string): string {
  return pathname === '/course/lesson' ? 'en' : pathname.split('/')[2] ?? '';
}

export function assertRestartLanguage(language: string): void {
  if (MANAGEMENT_BUILD || !isLanguageEnabled(language)) {
    throw new Error('Course is not included in this distribution');
  }
}

/** Resolve the restart wiring, loading only the requested language's course. */
export async function restartCourseFor(language: string): Promise<RestartCourse> {
  assertRestartLanguage(language);
  if (language === 'en') {
    const [{ ENGLISH_LEARNER_LESSONS }, study, progress] = await Promise.all([
      import('./courseContent'), import('./englishStudyState'), import('./courseProgress'),
    ]);
    return {
      lessons: ENGLISH_LEARNER_LESSONS,
      resetSessions: study.resetLessonSessions,
      resetProgress: progress.resetLessonsProgress,
      setCurrentLesson: progress.setCurrentLesson,
    };
  }
  if (language === 'ru') {
    const [course, study] = await Promise.all([import('./languages/russian'), import('./languages/russianStudyState')]);
    return {
      lessons: course.RUSSIAN_LESSONS,
      resetSessions: study.resetRussianLessonSessions,
      resetProgress: course.russianProgress.resetLessonsProgress,
      setCurrentLesson: course.russianProgress.setCurrentLesson,
    };
  }
  if (language === 'tr') {
    const [course, study] = await Promise.all([import('./languages/turkish'), import('./languages/turkishStudyState')]);
    return {
      lessons: course.TURKISH_LESSONS,
      resetSessions: study.resetTurkishLessonSessions,
      resetProgress: course.turkishProgress.resetLessonsProgress,
      setCurrentLesson: course.turkishProgress.setCurrentLesson,
    };
  }
  if (language === 'ar') {
    const [content, study, progress] = await Promise.all([
      import('./arabic/content'), import('./arabic/studyState'), import('./arabic/progress'),
    ]);
    return {
      lessons: content.ARABIC_LESSONS,
      resetSessions: study.resetArabicLessonSessions,
      resetProgress: progress.resetArabicLessonsProgress,
      setCurrentLesson: progress.setArabicCurrentLesson,
    };
  }
  if (language === 'iq') {
    const [content, study, progress] = await Promise.all([
      import('./iraqi/content'), import('./iraqi/studyState'), import('./iraqi/progress'),
    ]);
    return {
      lessons: content.IRAQI_LESSONS,
      resetSessions: study.resetIraqiLessonSessions,
      resetProgress: progress.resetIraqiLessonsProgress,
      setCurrentLesson: progress.setIraqiCurrentLesson,
    };
  }
  const { NEW_COURSES, isNewLanguage } = await import('./languages/newCourses');
  if (!isNewLanguage(language)) throw new Error('Unknown course');
  const course = NEW_COURSES[language];
  return {
    lessons: course.lessons,
    resetSessions: course.sessions.resetStarterLessonSessions,
    resetProgress: course.progress.resetLessonsProgress,
    setCurrentLesson: course.progress.setCurrentLesson,
  };
}
