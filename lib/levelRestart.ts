import { lessonRestartTarget } from './lessonRestart';
import { resetLessonsChunks } from './lessonChunks';
import { assertRestartLanguage, restartCourseFor, restartLanguageOf } from './restartCourse';

/**
 * «شروع از ابتدای این سطح» — start the selected band again from nothing.
 *
 * For every lesson of that band this clears the practice attempt, the sentence
 * chunks, the completion tick and the review schedule, then points the course at
 * the band's first lesson. Other bands, other languages, streaks and study
 * minutes are never touched. The caller must confirm with the learner first.
 */
export async function prepareLevelRestart(pathname: string, firstId: string) {
  const language = restartLanguageOf(pathname);
  assertRestartLanguage(language);
  const course = await restartCourseFor(language);
  const first = course.lessons.find(item => item.id === firstId);
  if (!first) throw new Error('Unknown lesson');
  const band = course.lessons.filter(item => item.levelId === first.levelId).map(item => item.id);
  await course.resetSessions(band);
  await resetLessonsChunks(band);
  await course.resetProgress(band);
  await course.setCurrentLesson(band[0]);
  return lessonRestartTarget(pathname, band[0]);
}

/** How many lessons and ticks a level restart will clear, for the confirmation text. */
export async function levelRestartSummary(pathname: string, firstId: string) {
  const language = restartLanguageOf(pathname);
  const course = await restartCourseFor(language);
  const first = course.lessons.find(item => item.id === firstId);
  if (!first) throw new Error('Unknown lesson');
  return { lessons: course.lessons.filter(item => item.levelId === first.levelId).length };
}
