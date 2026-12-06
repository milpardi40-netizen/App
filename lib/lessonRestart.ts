import { resetLessonChunks } from './lessonChunks';
import { restartCourseFor, restartLanguageOf } from './restartCourse';

let restartSequence = 0;
/** Token forces a clean lesson component, even when restarting the currently visible route. */
export function lessonRestartTarget(pathname: string, id: string) {
  if (!id.trim()) throw new Error('درس معتبر نیست.');
  return { pathname, params: { id, fromStart: '1', restartToken: `${Date.now()}-${++restartSequence}` } };
}

/**
 * «شروع از ابتدای این درس» — this lesson only, from nothing.
 *
 * Clears the sentence chunks, the practice attempt, the completion tick and the
 * review cards of this one lesson, then opens it at sentence one. Other lessons
 * keep their ticks and their schedule. The caller confirms with the learner first.
 */
export async function prepareLessonRestart(pathname: string, id: string) {
  if (!id.trim()) throw new Error('درس معتبر نیست.');
  const course = await restartCourseFor(restartLanguageOf(pathname));
  if (!course.lessons.some(lesson => lesson.id === id)) throw new Error('Unknown lesson');
  await resetLessonChunks(id);
  await course.resetSessions([id]);
  await course.resetProgress([id]);
  await course.setCurrentLesson(id);
  return lessonRestartTarget(pathname, id);
}

/** Select the first authored lesson of the active/selected band, never hard-code Pre-A1. */
export function firstLessonInLevel<T extends { id: string; levelId: number }>(lessons: readonly T[], levelId: number) {
  return lessons.find(lesson => lesson.levelId === levelId);
}
