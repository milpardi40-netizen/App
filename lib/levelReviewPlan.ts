import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { notifyLearningChange } from './learningChanges';
import { buildLevelReview, LEVEL_REVIEW_ITEMS_PER_LESSON, type LevelReviewRecord } from './levelAssessment';
import { buildLessonPractice, WARM_UP_KINDS, type PracticeItem, type PracticeKind } from './lessonPractice';
import type { LearningLesson } from './languages/types';

/**
 * «مرور فصل» — the end-of-level consolidation pass, planned as stations.
 *
 * The paper itself is unchanged: `buildLevelReview` still deals exactly
 * LEVEL_REVIEW_ITEMS_PER_LESSON hits per lesson, in the level's registry order.
 * This module only slices that same paper into stations, remembers how far the
 * learner got, and turns the per-lesson outcomes into the chapter map.
 */

type LevelLesson = Pick<LearningLesson, 'id' | 'title' | 'sentences'> & { levelId: number };

/** Lessons per station. A station is the natural stopping point of a long pass. */
export const REVIEW_STATION_LESSONS = 5;

export interface ReviewStation {
  index: number;
  lessons: ReadonlyArray<{ id: string; title: string }>;
  /** Item range inside the full level paper. */
  from: number;
  to: number;
}

export function levelLessonsOf(allLessons: readonly LevelLesson[], levelId: number): LevelLesson[] {
  return allLessons.filter(lesson => lesson.levelId === levelId);
}

/** Station plan of a level; the last station may be shorter. */
export function reviewStations(allLessons: readonly LevelLesson[], levelId: number): ReviewStation[] {
  const lessons = levelLessonsOf(allLessons, levelId);
  const stations: ReviewStation[] = [];
  for (let index = 0; index * REVIEW_STATION_LESSONS < lessons.length; index += 1) {
    const slice = lessons.slice(index * REVIEW_STATION_LESSONS, (index + 1) * REVIEW_STATION_LESSONS);
    stations.push({
      index,
      lessons: slice.map(lesson => ({ id: lesson.id, title: lesson.title })),
      from: index * REVIEW_STATION_LESSONS * LEVEL_REVIEW_ITEMS_PER_LESSON,
      to: (index * REVIEW_STATION_LESSONS + slice.length) * LEVEL_REVIEW_ITEMS_PER_LESSON,
    });
  }
  return stations;
}

/**
 * Exactly the same items the single-pass review would show for these lessons —
 * sliced out of the full paper, so a resumed station never deals a different paper.
 */
export function buildStationItems(allLessons: readonly LevelLesson[], levelId: number, attempt: number, stationIndex: number): PracticeItem[] {
  const stations = reviewStations(allLessons, levelId);
  const station = stations[stationIndex];
  if (!station) return [];
  return buildLevelReview(allLessons, levelId, attempt).slice(station.from, station.to);
}

/** The formats a lesson already saw in the main pass, so the second round changes them. */
const MAIN_KINDS: readonly PracticeKind[] = WARM_UP_KINDS;
const SECOND_ROUND_KINDS: readonly PracticeKind[] = ['order', 'listen'];

/**
 * «دور دوم» — only the lessons that had a miss, in a different format.
 * Lessons whose main pass was a matching task get the warm-up formats instead,
 * so the second round is never the same exercise again.
 */
export function buildSecondRoundItems(allLessons: readonly LevelLesson[], levelId: number, weakLessonIds: readonly string[], attempt: number): PracticeItem[] {
  const lessons = levelLessonsOf(allLessons, levelId);
  const weak = new Set(weakLessonIds);
  return lessons.flatMap((lesson, index) => {
    if (!weak.has(lesson.id)) return [];
    const kinds = index % 4 === 3 ? MAIN_KINDS : SECOND_ROUND_KINDS;
    return buildLessonPractice(lesson, { count: LEVEL_REVIEW_ITEMS_PER_LESSON, kinds: [...kinds], seedSalt: `level-review-second-${attempt}` });
  });
}

// ---------- durable station progress ----------

export interface ReviewHit { sentenceId: string; correct: boolean }
export interface LessonHits { correct: number; total: number }

export interface LevelReviewProgress {
  attempt: number;
  /** Index of the station the learner has NOT finished yet. */
  stationIndex: number;
  hits: ReviewHit[];
  lessonHits: Record<string, LessonHits>;
  seconds: number;
  updatedAt: string;
}

const progressKey = (courseId: string) => `milo.${courseId}.levelReviewProgress.v1`;
type ProgressState = Partial<Record<number, LevelReviewProgress>>;

function readRaw(key: string): Promise<string | null> {
  if (Platform.OS === 'web') return Promise.resolve(typeof window === 'undefined' ? null : window.localStorage.getItem(key));
  return AsyncStorage.getItem(key);
}
function writeRaw(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') { if (typeof window !== 'undefined') window.localStorage.setItem(key, value); return Promise.resolve(); }
  return AsyncStorage.setItem(key, value);
}
function removeRaw(key: string): Promise<void> {
  if (Platform.OS === 'web') { if (typeof window !== 'undefined') window.localStorage.removeItem(key); return Promise.resolve(); }
  return AsyncStorage.removeItem(key);
}

function parseState(raw: string | null): ProgressState {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const out: ProgressState = {};
    for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
      const levelId = Number(key);
      const item = value as Partial<LevelReviewProgress> | null;
      if (!Number.isInteger(levelId) || levelId < 0 || !item || typeof item !== 'object') continue;
      if (!Number.isInteger(item.attempt) || !Number.isInteger(item.stationIndex) || item.stationIndex! < 0) continue;
      if (!Array.isArray(item.hits) || !item.lessonHits || typeof item.lessonHits !== 'object') continue;
      const hits = item.hits.filter(hit => hit && typeof hit.sentenceId === 'string' && typeof hit.correct === 'boolean');
      const lessonHits: Record<string, LessonHits> = {};
      for (const [id, tally] of Object.entries(item.lessonHits as Record<string, LessonHits>)) {
        if (tally && Number.isFinite(tally.correct) && Number.isFinite(tally.total) && tally.total > 0) lessonHits[id] = { correct: tally.correct, total: tally.total };
      }
      out[levelId] = {
        attempt: item.attempt!, stationIndex: item.stationIndex!, hits, lessonHits,
        seconds: Number.isFinite(item.seconds) ? Math.max(0, item.seconds!) : 0,
        updatedAt: typeof item.updatedAt === 'string' ? item.updatedAt : new Date(0).toISOString(),
      };
    }
    return out;
  } catch { return {}; }
}

export async function loadReviewProgress(courseId: string, levelId: number): Promise<LevelReviewProgress | null> {
  try { return (parseState(await readRaw(progressKey(courseId))))[levelId] ?? null; } catch { return null; }
}

export async function saveReviewProgress(courseId: string, levelId: number, progress: LevelReviewProgress): Promise<void> {
  try {
    const state = parseState(await readRaw(progressKey(courseId)));
    await writeRaw(progressKey(courseId), JSON.stringify({ ...state, [levelId]: progress }));
    notifyLearningChange();
  } catch { /* local only; the pass can always be restarted */ }
}

export async function clearReviewProgress(courseId: string, levelId: number): Promise<void> {
  try {
    const state = parseState(await readRaw(progressKey(courseId)));
    if (!(levelId in state)) return;
    delete state[levelId];
    if (Object.keys(state).length) await writeRaw(progressKey(courseId), JSON.stringify(state));
    else await removeRaw(progressKey(courseId));
    notifyLearningChange();
  } catch { /* local only */ }
}

/** Fold one station's outcome into the running progress. */
export function advanceProgress(
  previous: LevelReviewProgress | null,
  lessons: readonly { id: string }[],
  stationIndex: number,
  attempt: number,
  hits: readonly ReviewHit[],
  seconds: number,
  sentenceLesson: ReadonlyMap<string, string>,
): LevelReviewProgress {
  const base: LevelReviewProgress = previous && previous.attempt === attempt
    ? previous
    : { attempt, stationIndex: 0, hits: [], lessonHits: {}, seconds: 0, updatedAt: new Date(0).toISOString() };
  const lessonHits = { ...base.lessonHits };
  for (const hit of hits) {
    const lessonId = sentenceLesson.get(hit.sentenceId);
    if (!lessonId) continue;
    const tally = lessonHits[lessonId] ?? { correct: 0, total: 0 };
    lessonHits[lessonId] = { correct: tally.correct + (hit.correct ? 1 : 0), total: tally.total + 1 };
  }
  return {
    attempt,
    stationIndex: stationIndex + 1,
    hits: [...base.hits, ...hits],
    lessonHits,
    seconds: base.seconds + Math.max(0, seconds),
    updatedAt: new Date().toISOString(),
  };
}

// ---------- the chapter map ----------

export type ReviewLessonState = 'fresh' | 'clean' | 'weak';

/**
 * Colour of every lesson chip on the cover and on the report.
 * A finished pass wins over the stored record; before that, the last record's
 * weak list is the only honest evidence available.
 */
export function reviewLessonMap(
  lessons: ReadonlyArray<{ id: string }>,
  record: LevelReviewRecord | undefined,
  lessonHits: Record<string, LessonHits> | undefined,
): ReviewLessonState[] {
  const weak = new Set(record?.weakLessonIds ?? []);
  return lessons.map(lesson => {
    const tally = lessonHits?.[lesson.id];
    if (tally && tally.total > 0) return tally.correct === tally.total ? 'clean' : 'weak';
    if (!record) return 'fresh';
    return weak.has(lesson.id) ? 'weak' : 'clean';
  });
}

export function weakLessonIdsOf(lessons: ReadonlyArray<{ id: string }>, lessonHits: Record<string, LessonHits>): string[] {
  return lessons.filter(lesson => {
    const tally = lessonHits[lesson.id];
    return tally && tally.total > 0 && tally.correct < tally.total;
  }).map(lesson => lesson.id);
}

/**
 * Headline accuracy of a pass, read from the per-lesson scoreboard.
 * A second round REPLACES the tally of the lessons it re-tested, so a chapter that
 * was repaired reads as clean instead of being diluted by the extra hits.
 */
export function tallyAccuracy(lessonHits: Record<string, LessonHits>): { correct: number; total: number; percent: number } {
  let correct = 0; let total = 0;
  for (const tally of Object.values(lessonHits)) { correct += tally.correct; total += tally.total; }
  return { correct, total, percent: total ? Math.round((correct / total) * 100) : 0 };
}

export function accuracyOf(hits: readonly ReviewHit[]): { correct: number; total: number; percent: number } {
  const total = hits.length;
  const correct = hits.filter(hit => hit.correct).length;
  return { correct, total, percent: total ? Math.round((correct / total) * 100) : 0 };
}

/** «۱۴ ضربه مانده» on the resume button. */
export function remainingHits(allLessons: readonly LevelLesson[], levelId: number, stationIndex: number): number {
  const stations = reviewStations(allLessons, levelId);
  const first = stations[stationIndex];
  if (!first) return 0;
  return stations[stations.length - 1].to - first.from;
}
/** «۲۹ درس · ۵۸ ضربه · در ۶ ایستگاه» — the shape of a pass, for the level-end card. */
export function reviewPlanSummary(lessonCount: number): { lessons: number; hits: number; stations: number } {
  const lessons = Math.max(0, Math.floor(lessonCount));
  return { lessons, hits: lessons * LEVEL_REVIEW_ITEMS_PER_LESSON, stations: Math.ceil(lessons / REVIEW_STATION_LESSONS) };
}

/** Where a lesson sits inside its own level, for the «درس ۷ از ۲۹» spine. */
export function lessonPlaceInLevel(
  lessons: ReadonlyArray<{ id: string; levelId: number }>,
  lessonId: string,
  levelTitle?: string,
): { index: number; total: number; levelTitle?: string } | undefined {
  const lesson = lessons.find(item => item.id === lessonId);
  if (!lesson) return undefined;
  const siblings = lessons.filter(item => item.levelId === lesson.levelId);
  return { index: siblings.findIndex(item => item.id === lessonId) + 1, total: siblings.length, levelTitle };
}
