import { isEnglishLessonAvailable } from './englishLessonAvailability';
import {mergeEnglishReviewCards, isEnglishA1Core, englishA1SentenceRevision, reviseEnglishA1ReviewCard, type PreviousEnglishA1ReviewContent} from './englishA1Scope';
import { resumeAt, validResumePoints, courseResumeLesson } from './courseResume';
import { addRating, validHistory, type RatingHistory } from './reviewHistory';
import { notifyLearningChange, positionTimestamp } from './learningChanges';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { EVERYDAY_EXPANSION_LESSON_IDS, FOUNDATION_EXPANSION_LESSON_IDS, ENGLISH_LEARNER_LESSONS, SENTENCE_LESSONS, SURVIVAL_EXPANSION_LESSON_IDS } from './courseContent';
import { mergeCourseProgress as mergeSharedCourseProgress, validLessonResets } from './createCourseProgressStore';
import { supabase } from './supabase';

export const COURSE_PROGRESS_STORAGE_KEY = 'sentence_course_progress_v1';
const KEY = COURSE_PROGRESS_STORAGE_KEY;
const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;

export type ReviewRating = 'again' | 'hard' | 'good' | 'easy';

export interface SentenceReviewCard {
  contentRevision?: string;
  previousContent?: PreviousEnglishA1ReviewContent;
  id: string;
  lessonId: string;
  sentenceId: string;
  dueAt: string;
  intervalDays: number;
  ease: number;
  repetitions: number;
  lapses: number;
  lastReviewedAt?: string;
  ratingHistory?: RatingHistory;
}

export interface CourseProgress {
  completedLessonIds: string[];
  currentLessonId: string;
  resumeUpdatedAt?: string;
  resumePoints?: Record<string, string>;
  /**
   * Explicit restart tombstones: lessonId → when the learner confirmed «از اول».
   * A sync or backup merge must not resurrect evidence that is older than its tombstone.
   */
  lessonResets?: Record<string, string>;
  /**
   * When each lesson was last completed. A confirmed restart only erases evidence that
   * predates it, so studying the lesson again is never lost to an old tombstone.
   */
  lessonCompletedAt?: Record<string, string>;
  /** Kept for backward compatibility with early preview installs. */
  reviewSentenceIds: string[];
  reviewCards: SentenceReviewCard[];
  /** Historical, unverified coverage from older versions; never a mastery score. */
  learnedEssential504Words: string[];
  dailyGoalMinutes: number;
  todayMinutes: number;
  activityDate: string;
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string | null;
  totalMinutes: number;
  updatedAt: string;
}

const localDateKey = (date = new Date()) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

function initialProgress(): CourseProgress {
  return {
    completedLessonIds: [],
    currentLessonId: SENTENCE_LESSONS[0]?.id ?? 'foundation-introducing-yourself',
    reviewSentenceIds: [],
    reviewCards: [],
    learnedEssential504Words: [],
    dailyGoalMinutes: 10,
    todayMinutes: 0,
    activityDate: localDateKey(),
    currentStreak: 0,
    longestStreak: 0,
    lastActiveDate: null,
    totalMinutes: 0,
    updatedAt: new Date(0).toISOString(),
  };
}

const reviewCardId = (lessonId: string, sentenceId: string) => `${lessonId}:${sentenceId}`;
const FOUNDATION_EXPANSION_IDS = new Set<string>(FOUNDATION_EXPANSION_LESSON_IDS);
const SURVIVAL_EXPANSION_IDS = new Set<string>(SURVIVAL_EXPANSION_LESSON_IDS);
const EVERYDAY_EXPANSION_IDS = new Set<string>(EVERYDAY_EXPANSION_LESSON_IDS);

function currentLessonAfterCurriculumExpansion(value: Partial<CourseProgress>, completedLessonIds: string[], base: CourseProgress) {
  const storedId = typeof value.currentLessonId === 'string' && SENTENCE_LESSONS.some(lesson => lesson.id === value.currentLessonId)
    ? value.currentLessonId
    : base.currentLessonId;
  if (isEnglishA1Core(storedId)) return storedId;
  if (value.resumeUpdatedAt && Number.isFinite(Date.parse(value.resumeUpdatedAt))) return storedId;
  const storedIndex = SENTENCE_LESSONS.findIndex(lesson => lesson.id === storedId);
  const lastOriginalFoundationIndex = SENTENCE_LESSONS.findIndex(lesson => lesson.id === 'foundation-buying-something');
  const firstUnfinishedFoundation = FOUNDATION_EXPANSION_LESSON_IDS.find(id => !completedLessonIds.includes(id));

  // Returning learners who had moved beyond the old three-lesson Foundation block
  // are offered its new lessons before continuing, without undoing any completed work.
  if (!FOUNDATION_EXPANSION_IDS.has(storedId) && storedIndex > lastOriginalFoundationIndex && firstUnfinishedFoundation) {
    return firstUnfinishedFoundation;
  }

  const firstUnfinishedSurvival = SURVIVAL_EXPANSION_LESSON_IDS.find(id => !completedLessonIds.includes(id));
  const lastOriginalSurvivalIndex = SENTENCE_LESSONS.findIndex(lesson => lesson.id === 'survival-renting-a-home');
  const isPreviouslyPublishedLesson = !FOUNDATION_EXPANSION_IDS.has(storedId)
    && !SURVIVAL_EXPANSION_IDS.has(storedId)
    && !EVERYDAY_EXPANSION_IDS.has(storedId);

  // Existing learners are guided through inserted Survival material first.
  if (isPreviouslyPublishedLesson && storedIndex > lastOriginalSurvivalIndex && firstUnfinishedSurvival) {
    return firstUnfinishedSurvival;
  }

  const firstUnfinishedEveryday = EVERYDAY_EXPANSION_LESSON_IDS.find(id => !completedLessonIds.includes(id));
  const lastOriginalEverydayIndex = SENTENCE_LESSONS.findIndex(lesson => lesson.id === 'everyday-handling-an-emergency');
  // Learners whose saved position is beyond the five original Everyday lessons
  // complete the new modules before returning to their prior course position.
  if (isPreviouslyPublishedLesson && storedIndex > lastOriginalEverydayIndex && firstUnfinishedEveryday) {
    return firstUnfinishedEveryday;
  }
  return storedId;
}

function cardsForLesson(lessonId: string, dueAt = new Date()): SentenceReviewCard[] {
  const lesson = SENTENCE_LESSONS.find((item) => item.id === lessonId);
  if (!lesson) return [];
  return lesson.sentences.map((sentence) => ({
    id: reviewCardId(lesson.id, sentence.id),
    ...(englishA1SentenceRevision(lesson.id) ? {contentRevision: englishA1SentenceRevision(lesson.id)} : {}),
    lessonId: lesson.id,
    sentenceId: sentence.id,
    dueAt: dueAt.toISOString(),
    intervalDays: 0,
    ease: 2.3,
    repetitions: 0,
    lapses: 0,
  }));
}

function normalizeProgress(value: Partial<CourseProgress>): CourseProgress {
  const base = initialProgress();
  const completedLessonIds = Array.isArray(value.completedLessonIds) ? value.completedLessonIds : [];
  const existingCards = Array.isArray(value.reviewCards) ? value.reviewCards : [];
  const cardMap = new Map(existingCards.map((card) => [card.id, card]));

  // Preview users who finished lessons before the scheduler existed are
  // migrated automatically and do not lose their learning history.
  completedLessonIds.forEach((lessonId) => {
    cardsForLesson(lessonId).forEach((card) => {
      if (!cardMap.has(card.id)) cardMap.set(card.id, card);
    });
  });

  const isNewDay = value.activityDate !== localDateKey();
  return {
    ...base,
    ...value,
    completedLessonIds,
    resumePoints: validResumePoints(value.resumePoints, SENTENCE_LESSONS),
    ...(validLessonResets(value.lessonResets, SENTENCE_LESSONS) ? { lessonResets: validLessonResets(value.lessonResets, SENTENCE_LESSONS) } : {}),
    ...(validLessonResets(value.lessonCompletedAt, SENTENCE_LESSONS) ? { lessonCompletedAt: validLessonResets(value.lessonCompletedAt, SENTENCE_LESSONS) } : {}),
    currentLessonId: currentLessonAfterCurriculumExpansion(value, completedLessonIds, base),
    reviewSentenceIds: Array.isArray(value.reviewSentenceIds) ? value.reviewSentenceIds : [],
    reviewCards: Array.from(cardMap.values()).map(reviseEnglishA1ReviewCard),
    learnedEssential504Words: Array.isArray(value.learnedEssential504Words) ? value.learnedEssential504Words : [],
    activityDate: localDateKey(),
    todayMinutes: isNewDay ? 0 : (value.todayMinutes ?? 0),
    currentStreak: Math.max(0, Number(value.currentStreak) || 0),
    longestStreak: Math.max(0, Number(value.longestStreak) || 0),
    lastActiveDate: typeof value.lastActiveDate === 'string' ? value.lastActiveDate : null,
    totalMinutes: Math.max(0, Number(value.totalMinutes) || 0),
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function isLocalDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

/** Validate a backup payload before normalizing it; malformed imports never reach storage. */
export function parseCourseProgressBackup(value: unknown): CourseProgress {
  const lessonIds = new Set(SENTENCE_LESSONS.map(lesson => lesson.id));
  const sentenceIds = new Map(SENTENCE_LESSONS.map(lesson => [lesson.id, new Set(lesson.sentences.map(sentence => sentence.id))]));
  if (!isRecord(value)
    || (value.completedLessonIds !== undefined && (!Array.isArray(value.completedLessonIds) || value.completedLessonIds.some(id => typeof id !== 'string' || !lessonIds.has(id))))
    || (value.currentLessonId !== undefined && (typeof value.currentLessonId !== 'string' || !lessonIds.has(value.currentLessonId)))
    || (value.reviewSentenceIds !== undefined && (!Array.isArray(value.reviewSentenceIds) || value.reviewSentenceIds.some(id => typeof id !== 'string')))
    || (value.learnedEssential504Words !== undefined && (!Array.isArray(value.learnedEssential504Words) || value.learnedEssential504Words.some(word => typeof word !== 'string')))
    || (value.updatedAt !== undefined && (typeof value.updatedAt !== 'string' || !Number.isFinite(Date.parse(value.updatedAt))))
    || (value.dailyGoalMinutes !== undefined && (typeof value.dailyGoalMinutes !== 'number' || !Number.isFinite(value.dailyGoalMinutes) || value.dailyGoalMinutes <= 0 || value.dailyGoalMinutes > 1440))
    || (['todayMinutes', 'currentStreak', 'longestStreak', 'totalMinutes'] as const).some(key => value[key] !== undefined
      && (typeof value[key] !== 'number' || !Number.isFinite(value[key]) || value[key] < 0))
    || (value.activityDate !== undefined && !isLocalDate(value.activityDate))
    || (value.lastActiveDate !== undefined && value.lastActiveDate !== null && !isLocalDate(value.lastActiveDate))
    || (value.reviewCards !== undefined && (!Array.isArray(value.reviewCards) || value.reviewCards.some(card => {
      if (!isRecord(card) || typeof card.lessonId !== 'string' || typeof card.sentenceId !== 'string') return true;
      const lessonSentences = sentenceIds.get(card.lessonId);
      return !lessonSentences || !lessonSentences.has(card.sentenceId)
        || card.id !== `${card.lessonId}:${card.sentenceId}`
        || (card.contentRevision !== undefined && typeof card.contentRevision !== 'string')
        || (card.previousContent !== undefined && !isRecord(card.previousContent))
        || typeof card.dueAt !== 'string' || !Number.isFinite(Date.parse(card.dueAt))
        || typeof card.intervalDays !== 'number' || !Number.isFinite(card.intervalDays) || card.intervalDays < 0
        || typeof card.ease !== 'number' || !Number.isFinite(card.ease) || card.ease < 1.3 || card.ease > 3
        || !Number.isInteger(card.repetitions) || (card.repetitions as number) < 0
        || !Number.isInteger(card.lapses) || (card.lapses as number) < 0
        || !validHistory(card.ratingHistory as RatingHistory | undefined)
      || (card.lastReviewedAt !== undefined && (typeof card.lastReviewedAt !== 'string' || !Number.isFinite(Date.parse(card.lastReviewedAt))));
    })))) {
    throw new Error('پیشرفت انگلیسی در فایل پشتیبان معتبر نیست؛ دادهٔ فعلی تغییر نکرد.');
  }
  return normalizeProgress(value as Partial<CourseProgress>);
}

async function readRaw(): Promise<string | null> {
  if (Platform.OS === 'web') {
    return typeof window === 'undefined' ? null : window.localStorage.getItem(KEY);
  }
  return AsyncStorage.getItem(KEY);
}

async function writeRaw(value: string): Promise<void> {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined') window.localStorage.setItem(KEY, value);
    return;
  }
  await AsyncStorage.setItem(KEY, value);
}

/** The device copy is the display source of truth; the account copy may only ever refine it. */
export async function readLocalProgress(): Promise<CourseProgress> {
  const raw = await readRaw();
  const parsed = raw === null ? {} : JSON.parse(raw);
  if (!isRecord(parsed)) throw new Error('پیشرفت ذخیره‌شده خوانده نشد.');
  return normalizeProgress(parsed);
}

let courseQueue: Promise<unknown> = Promise.resolve();
/** Local read/modify/write only. Never hold the device lock waiting for the network. */
export function withCourseProgressLock<T>(job: () => Promise<T>): Promise<T> {
  const result = courseQueue.then(job);
  courseQueue = result.catch(() => undefined);
  return result;
}

/**
 * Nothing that draws a progress line may wait on the account backend. A phone on a weak
 * connection can leave `getSession()`/a select pending for minutes, which used to freeze the
 * level card at "0 of 40" with an empty track even though the lessons were finished on the device.
 */
const CLOUD_READ_TIMEOUT_MS = 1200;
const CLOUD_WRITE_TIMEOUT_MS = 8000;

function bounded<T>(task: () => Promise<T>, ms: number): Promise<T | null> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return Promise.race([
    task().catch(() => null),
    new Promise<null>((resolve) => { timer = setTimeout(() => resolve(null), ms); }),
  ]).finally(() => { if (timer) clearTimeout(timer); }) as Promise<T | null>;
}

function previousLocalDateKey(date = new Date()): string {
  const previous = new Date(date);
  previous.setDate(previous.getDate() - 1);
  return localDateKey(previous);
}

function addDailyActivity(progress: CourseProgress, minutes: number, now = new Date()): CourseProgress {
  const today = localDateKey(now);
  const alreadyActiveToday = progress.lastActiveDate === today;
  const nextStreak = alreadyActiveToday
    ? progress.currentStreak
    : progress.lastActiveDate === previousLocalDateKey(now)
      ? progress.currentStreak + 1
      : 1;
  return {
    ...progress,
    activityDate: today,
    todayMinutes: Math.min(progress.dailyGoalMinutes, progress.todayMinutes + minutes),
    totalMinutes: progress.totalMinutes + minutes,
    currentStreak: nextStreak,
    longestStreak: Math.max(progress.longestStreak, nextStreak),
    lastActiveDate: today,
    updatedAt: now.toISOString(),
  };
}

async function progressUserId(): Promise<string | null> {
  const { data: session } = await supabase.auth.getSession();
  // Do not silently create an anonymous identity for personal learning data.
  // Existing authenticated sessions (including a user who deliberately joined
  // an education workspace) continue to use their own RLS-protected row.
  return session.session?.user.id ?? null;
}

/** Update only the row version actually read. A racing write is re-merged on the next sync. */
async function publishMerged(userId: string, previousVersion: string | null, progress: CourseProgress) {
  await bounded(async () => {
    const updated_at = new Date(Math.max(Date.now(), (Date.parse(previousVersion ?? '') || 0) + 1)).toISOString();
    if (previousVersion) await supabase.from('learning_progress').update({ progress, updated_at })
      .eq('user_id', userId).eq('updated_at', previousVersion);
    else await supabase.from('learning_progress').insert({ user_id: userId, progress, updated_at });
  }, CLOUD_WRITE_TIMEOUT_MS);
}

async function saveProgress(progress: CourseProgress): Promise<CourseProgress> {
  // Device first: lessons must be recorded even when the account backend is unreachable.
  await writeRaw(JSON.stringify(progress));
  notifyLearningChange();
  void getCourseProgress().catch(() => undefined);
  void import('./personalLearningSync')
    .then(({ schedulePersonalLearningSync }) => schedulePersonalLearningSync())
    .catch(() => undefined);
  return progress;
}

/**
 * Local progress answers immediately; the account copy is merged only if it arrives inside a short
 * window. The previous implementation awaited the session and the row, so a slow network left the
 * course map showing an empty progress line for lessons that were already finished.
 */
export async function getCourseProgress(): Promise<CourseProgress> {
  const local = await readLocalProgress();
  const account = await bounded(async () => {
    const userId = await progressUserId();
    if (!userId) return null;
    const { data, error } = await supabase
      .from('learning_progress')
      .select('progress,updated_at')
      .eq('user_id', userId)
      .maybeSingle();
    if (error) return null;
    return {
      userId, version: data?.updated_at ?? null,
      remote: data?.progress ? parseCourseProgressBackup(data.progress) : null,
    };
  }, CLOUD_READ_TIMEOUT_MS);

  // No answer in time (or no session): the device copy is shown as it is.
  if (!account || !account.userId) return local;

  const remote = account.remote;
  if (!remote) {
    // First read for this account: publish what this device already knows, without blocking.
    void publishMerged(account.userId, account.version, local);
    return local;
  }

  // A newly linked email account may already have progress from another device. Union
  // completion/review evidence with this device instead of replacing one side by timestamp.
  return withCourseProgressLock(async () => {
    const latest = await readLocalProgress();
    const merged = mergeSharedCourseProgress(latest, remote, mergeEnglishReviewCards);
    if (JSON.stringify(merged) !== JSON.stringify(latest)) {
      await writeRaw(JSON.stringify(merged));
      notifyLearningChange();
    }
    if (JSON.stringify(merged) !== JSON.stringify(remote)) void publishMerged(account.userId, account.version, merged);
    return merged;
  });
}

/** Reset the resume point to a lesson without touching any content (used by "start over from the beginner level"). */
/**
 * Merge progress that came back from the account's own row (restore on a new install) instead of a
 * fetch for this identity. Same union merge as the sync read, so a device that already learned
 * more keeps every lesson and only gains what the account knows.
 */
export async function mergeRemoteEnglishProgress(value: unknown): Promise<CourseProgress> {
  const incoming = parseCourseProgressBackup(value);
  return withCourseProgressLock(async () => {
    const local = await readLocalProgress();
    const merged = mergeSharedCourseProgress(local, incoming);
    if (JSON.stringify(merged) !== JSON.stringify(local)) {
      await writeRaw(JSON.stringify(merged));
      notifyLearningChange();
    }
    return merged;
  });
}

export async function setCurrentLesson(lessonId: string): Promise<CourseProgress> {
  return withCourseProgressLock(async () => {
    if (!ENGLISH_LEARNER_LESSONS.some(lesson => lesson.id === lessonId)) throw new Error('Unknown lesson for this course');
    const current = await readLocalProgress();
    return saveProgress({ ...current, ...resumeAt(current, lessonId, positionTimestamp()), updatedAt: new Date().toISOString() });
  });
}

export async function completeSentenceLesson(lessonId: string, nextLessonId?: string): Promise<CourseProgress> {
  return withCourseProgressLock(async () => {
    if (!ENGLISH_LEARNER_LESSONS.some(l => l.id === lessonId)) throw new Error('Unknown lesson for this course');
    const current = await readLocalProgress();
    const cardMap = new Map(current.reviewCards.map((card) => [card.id, card]));
    cardsForLesson(lessonId).forEach((card) => {
      if (!cardMap.has(card.id)) cardMap.set(card.id, card);
    });
    const completedLessonIds = Array.from(new Set([...current.completedLessonIds, lessonId]));
    const completedSet = new Set(completedLessonIds);
    const currentIndex = SENTENCE_LESSONS.findIndex(lesson => lesson.id === current.currentLessonId);
    const requestedNextIndex = nextLessonId ? SENTENCE_LESSONS.findIndex(lesson => lesson.id === nextLessonId) : -1;
    const levelId = SENTENCE_LESSONS.find(lesson => lesson.id === lessonId)!.levelId;
    const replaying = current.completedLessonIds.includes(lessonId)
      && courseResumeLesson(ENGLISH_LEARNER_LESSONS.filter(lesson => lesson.levelId === levelId), current, {})?.id === lessonId;
    const advancesPath = requestedNextIndex >= 0 && (requestedNextIndex > currentIndex || replaying);
    const nextUncompletedLesson = advancesPath && !replaying
      ? SENTENCE_LESSONS.slice(requestedNextIndex).find(lesson => isEnglishLessonAvailable(lesson) && !completedSet.has(lesson.id))
      : undefined;
    const next = addDailyActivity({
      ...current,
      completedLessonIds,
      lessonCompletedAt: { ...(current.lessonCompletedAt ?? {}), [lessonId]: new Date().toISOString() },
      reviewCards: Array.from(cardMap.values()),
      // Historical coverage is retained, but page completion is not evidence of word mastery.
      learnedEssential504Words: current.learnedEssential504Words,
      ...(advancesPath ? resumeAt(current, nextUncompletedLesson?.id ?? nextLessonId!, positionTimestamp()) : {}),
    }, 0);
    return saveProgress(next);
  });
}

export async function getDueReviewCards(now = new Date()): Promise<SentenceReviewCard[]> {
  const progress = await getCourseProgress();
  const validIds = new Set(
    ENGLISH_LEARNER_LESSONS.flatMap((lesson) => lesson.sentences.map((sentence) => reviewCardId(lesson.id, sentence.id))),
  );
  return progress.reviewCards
    .filter((card) => validIds.has(card.id) && new Date(card.dueAt).getTime() <= now.getTime())
    .sort((a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime());
}

export async function rateReviewCard(
  cardId: string,
  rating: ReviewRating,
  now = new Date(),
): Promise<SentenceReviewCard | null> {
  return withCourseProgressLock(async () => {
    const progress = await readLocalProgress();
    const card = progress.reviewCards.find((item) => item.id === cardId);
    if (!card) return null;

    let intervalDays = card.intervalDays;
    let ease = card.ease;
    let repetitions = card.repetitions + 1;
    let lapses = card.lapses;
    let dueInMs: number;

    if (rating === 'again') {
      intervalDays = 0;
      ease = Math.max(1.3, ease - 0.2);
      repetitions = 0;
      lapses += 1;
      dueInMs = 10 * MINUTE;
    } else if (rating === 'hard') {
      intervalDays = intervalDays < 1 ? 1 : Math.max(1, Math.ceil(intervalDays * 1.2));
      ease = Math.max(1.3, ease - 0.1);
      dueInMs = intervalDays * DAY;
    } else if (rating === 'easy') {
      intervalDays = intervalDays < 1 ? 4 : Math.max(4, Math.round(intervalDays * (ease + 0.35)));
      ease = Math.min(3, ease + 0.1);
      dueInMs = intervalDays * DAY;
    } else {
      intervalDays = card.repetitions === 0 ? 1 : card.repetitions === 1 ? 3 : Math.max(3, Math.round(intervalDays * ease));
      dueInMs = intervalDays * DAY;
    }

    const updated: SentenceReviewCard = {
      ...card,
      intervalDays,
      ease,
      repetitions,
      lapses,
      lastReviewedAt: now.toISOString(),
      ratingHistory: addRating(card, now),
      dueAt: new Date(now.getTime() + dueInMs).toISOString(),
    };
    const next = addDailyActivity({
      ...progress,
      reviewCards: progress.reviewCards.map((item) => item.id === cardId ? updated : item),
    }, 0, now);
    await saveProgress(next);
    return updated;
  });
}

export async function addSentenceToReview(sentenceId: string, lessonId?: string): Promise<void> {
  return withCourseProgressLock(async () => {
    const lesson = lessonId
      ? SENTENCE_LESSONS.find((item) => item.id === lessonId)
      : SENTENCE_LESSONS.find((item) => item.sentences.some((sentence) => sentence.id === sentenceId));
    if (!lesson) return;
    const current = await readLocalProgress();
    const id = reviewCardId(lesson.id, sentenceId);
    if (current.reviewCards.some((card) => card.id === id)) return;
    const card = cardsForLesson(lesson.id).find((item) => item.id === id);
    if (!card) return;
    await saveProgress({
      ...current,
      reviewCards: [...current.reviewCards, card],
      updatedAt: new Date().toISOString(),
    });
  });
}

/**
 * Forget the selected English lessons completely: completion ticks, review
 * schedule and resume marks. Used only by the explicit, user-confirmed
 * «شروع از ابتدای…» actions; other bands, streaks and minutes stay untouched.
 */
export async function resetLessonsProgress(ids: readonly string[]): Promise<CourseProgress> {
  const known = new Set(SENTENCE_LESSONS.map((lesson) => lesson.id));
  const target = new Set(ids.filter((id) => known.has(id)));
  if (!target.size) return readLocalProgress();
  const sentenceIds = new Set(
    SENTENCE_LESSONS.filter((lesson) => target.has(lesson.id)).flatMap((lesson) => lesson.sentences.map((sentence) => sentence.id)),
  );
  return withCourseProgressLock(async () => {
    const current = await readLocalProgress();
    const resumePoints = { ...(current.resumePoints ?? {}) };
    const now = new Date().toISOString();
    const lessonResets = { ...(current.lessonResets ?? {}) };
    for (const id of target) { delete resumePoints[id]; lessonResets[id] = now; }
    const next: CourseProgress = {
      ...current,
      completedLessonIds: current.completedLessonIds.filter((id) => !target.has(id)),
      reviewCards: current.reviewCards.filter((card) => !target.has(card.lessonId)),
      reviewSentenceIds: current.reviewSentenceIds.filter((id) => !sentenceIds.has(id)),
      resumePoints,
      lessonResets,
      updatedAt: now,
    };
    await saveProgress(next);
    return next;
  });
}
