import {
  createCourseProgressStore,
  type CourseProgress,
  type ReviewRating,
  type SentenceReviewCard,
} from '@/lib/createCourseProgressStore';
import { IRAQI_LESSONS } from './content';

export const IRAQI_PROGRESS_STORAGE_KEY = 'iraqi_course_progress_v1';

const store = createCourseProgressStore({
  key: IRAQI_PROGRESS_STORAGE_KEY,
  lessons: IRAQI_LESSONS,
  cloudSync: false,
  recordEstimatedTime: false,
  markVocabularyOnCompletion: false,
  allowEmpty: true,
});

export type IraqiCourseProgress = CourseProgress;
export type IraqiReviewCard = SentenceReviewCard;
export type IraqiReviewRating = ReviewRating;

export const getIraqiProgress = store.getCourseProgress;
export const syncIraqiProgress = store.syncCourseProgress;
export const completeIraqiLesson = store.completeSentenceLesson;
export const setIraqiCurrentLesson = store.setCurrentLesson;
/** Explicit, user-confirmed restart of the selected lessons only. */
export const resetIraqiLessonsProgress = store.resetLessonsProgress;
export const addIraqiSentenceToReview = store.addSentenceToReview;
export const getIraqiDueReviewCards = store.getDueReviewCards;
export const rateIraqiReviewCard = store.rateReviewCard;
export const exportIraqiProgress = store.exportProgress;
export const restoreIraqiProgress = store.restoreProgress;
