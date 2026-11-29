import { russianPreA1ContextChecksRevisionFor } from './russianRevisionMetadata';
import { RUSSIAN_PRE_A1_LIGHT_VERBS_ID } from './russianRevisionMetadata';
import { notifyLearningChange, positionTimestamp } from '../learningChanges';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { LESSON_STAGE_VERSION, resumeStage } from '../lessonStages';
import { assessmentRevisionFor, expandedChoiceChecks } from '../lessonAssessment';
import { russianChecksRevisionFor as previousChecksRevisionFor } from './russianPreA1';
const russianChecksRevisionFor = (id: string) => assessmentRevisionFor('ru', id);
import { RUSSIAN_LESSONS, RUSSIAN_LESSON_STAGES } from './russian';

export const RUSSIAN_STUDY_STORAGE_KEY = 'russian_lesson_sessions_v1';

export interface RussianLessonSession {
  stage: number;
  updatedAt?: string;
  checksRevision?: string;
  /** 2 = the current ladder without the removed blitz round; absent on legacy saves. */
  stageVersion?: number;
  sentenceIndex: number;
  revealed: boolean;
  answers: Record<string, number>;
  showCheckAnswers: boolean;
}

interface RussianStudyState {
  schema: 1;
  sessions: Record<string, RussianLessonSession>;
}

export function freshRussianLessonSession(): RussianLessonSession {
  return { stage: 0, stageVersion: LESSON_STAGE_VERSION, sentenceIndex: 0, revealed: false, answers: {}, showCheckAnswers: false };
}

async function readRaw(): Promise<string | null> {
  if (Platform.OS === 'web') return typeof window === 'undefined' ? null : window.localStorage.getItem(RUSSIAN_STUDY_STORAGE_KEY);
  return AsyncStorage.getItem(RUSSIAN_STUDY_STORAGE_KEY);
}

async function writeRaw(value: string): Promise<void> {
  if (Platform.OS === 'web') {
    if (typeof window === 'undefined') throw new Error('ذخیرهٔ محلی در دسترس نیست.');
    window.localStorage.setItem(RUSSIAN_STUDY_STORAGE_KEY, value);
    return;
  }
  await AsyncStorage.setItem(RUSSIAN_STUDY_STORAGE_KEY, value);
}

function parseState(raw: string | null): RussianStudyState {
  if (raw === null) return { schema: 1, sessions: {} };
  const value: unknown = JSON.parse(raw);
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('دادهٔ جلسهٔ روسی ساختار معتبری ندارد.');
  const state = value as Partial<RussianStudyState>;
  if (state.schema !== 1 || !state.sessions || typeof state.sessions !== 'object' || Array.isArray(state.sessions)) throw new Error('نسخهٔ دادهٔ جلسهٔ روسی شناخته‌شده نیست.');
  return { schema: 1, sessions: state.sessions as Record<string, RussianLessonSession> };
}

function validateSession(lessonId: string, value: unknown): RussianLessonSession {
  const lesson = RUSSIAN_LESSONS.find(item => item.id === lessonId);
  if (!lesson || !value || typeof value !== 'object' || Array.isArray(value)) throw new Error('جلسهٔ روسی برای این درس معتبر نیست.');
  const session = value as Partial<RussianLessonSession>;
  const stage = resumeStage(Number(session.stage), session.stageVersion, session.stageVersion === LESSON_STAGE_VERSION ? RUSSIAN_LESSON_STAGES.length : 10);
  if (stage === null
    || !Number.isInteger(session.sentenceIndex) || session.sentenceIndex! < 0 || session.sentenceIndex! >= lesson.sentences.length
    || typeof session.revealed !== 'boolean' || typeof session.showCheckAnswers !== 'boolean'
    || !session.answers || typeof session.answers !== 'object' || Array.isArray(session.answers)) {
    throw new Error('وضعیت ذخیره‌شدهٔ درس روسی معتبر نیست؛ دادهٔ اصلی تغییر نکرده است.');
  }
  // Validate the stored shape even for retired questions, but never grade a previous meaning.
  const expanded = session.checksRevision !== russianChecksRevisionFor(lessonId);
  const retiredChecks = expanded && (!!russianPreA1ContextChecksRevisionFor(lesson.id) || lesson.id === 'ru-pre-29-numbers-teens' || lesson.id === RUSSIAN_PRE_A1_LIGHT_VERBS_ID || lesson.levelId === 1 || (session.checksRevision !== previousChecksRevisionFor(lessonId) && !(lesson.levelId > 1 && !session.checksRevision)));
  const answers: Record<string, number> = {};
  let checks: ReturnType<typeof expandedChoiceChecks> | undefined;
  for (const [key, answer] of Object.entries(session.answers)) {
    const checkIndex = Number(key);
    const check = (checks ??= expandedChoiceChecks(lesson))[checkIndex];
    if (!Number.isInteger(checkIndex) || !check || !Number.isInteger(answer) || answer! < 0 || answer! >= (retiredChecks ? 4 : check.choices.length)) {
      throw new Error('پاسخ ذخیره‌شدهٔ تمرین روسی معتبر نیست؛ دادهٔ اصلی تغییر نکرده است.');
    }
    if (!retiredChecks && (!expanded || checkIndex < (lesson.checks?.length ?? 0))) answers[key] = answer!;
  }
  return {
    checksRevision: russianChecksRevisionFor(lessonId),
    stage,
    ...(typeof session.updatedAt === 'string' && Number.isFinite(Date.parse(session.updatedAt)) ? { updatedAt: session.updatedAt } : {}),
    stageVersion: LESSON_STAGE_VERSION,
    sentenceIndex: session.sentenceIndex!,
    revealed: session.revealed,
    answers,
    showCheckAnswers: !expanded && session.showCheckAnswers,
  };
}

export function loadRussianPositions() {
  return serial(async () => {
    const state = parseState(await readRaw());
    const sessions: Record<string, RussianLessonSession> = {};
    let unreadable = false;
    for (const [id, raw] of Object.entries(state.sessions)) {
      if (!RUSSIAN_LESSONS.some(lesson => lesson.id === id)) continue; // retired lesson
      try { sessions[id] = validateSession(id, raw); } catch { unreadable = true; }
    }
    return { sessions, unreadable };
  });
}

export function loadRussianLessonSessionWithPresence(lessonId: string): Promise<{ session: RussianLessonSession; hasSavedSession: boolean }> {
  return serial(async () => {
    if (!RUSSIAN_LESSONS.some(item => item.id === lessonId)) throw new Error('درس روسی پیدا نشد.');
    const state = parseState(await readRaw());
    const saved = state.sessions[lessonId];
    return { session: saved === undefined ? freshRussianLessonSession() : validateSession(lessonId, saved), hasSavedSession: saved !== undefined };
  });
}

export async function loadRussianLessonSession(lessonId: string): Promise<RussianLessonSession> {
  return (await loadRussianLessonSessionWithPresence(lessonId)).session;
}

let queue: Promise<unknown> = Promise.resolve();
function serial<T>(job: () => Promise<T>): Promise<T> {
  const next = queue.then(job, job);
  queue = next.catch(() => undefined);
  return next;
}

export function saveRussianLessonSession(lessonId: string, value: RussianLessonSession): Promise<void> {
  return serial(async () => {
    // New writes come from the current UI. Migration applies on read of old persisted attempts.
    const checksRevision = russianChecksRevisionFor(lessonId);
    const safe = validateSession(lessonId, { ...value, checksRevision });
    const state = parseState(await readRaw());
    await writeRaw(JSON.stringify({ ...state, sessions: { ...state.sessions, [lessonId]: { ...safe, checksRevision, updatedAt: positionTimestamp() } } }));
    notifyLearningChange();
  });
}

/** One serialized state write for the selected band; no other session changes. */
export function resetRussianLessonSessions(ids: readonly string[]): Promise<void> {
  return serial(async () => {
    const state = parseState(await readRaw()), sessions = {...state.sessions};
    for(const id of new Set(ids)) {
      const checksRevision=russianChecksRevisionFor(id);
      sessions[id]={...validateSession(id,{...freshRussianLessonSession(),checksRevision}),checksRevision,updatedAt:positionTimestamp()};
    }
    await writeRaw(JSON.stringify({...state,sessions}));
    notifyLearningChange();
  });
}

/** Replace only this lesson's attempt, after any earlier queued saves. */
export async function resetRussianLessonSession(lessonId: string): Promise<RussianLessonSession> {
  const fresh = freshRussianLessonSession();
  await saveRussianLessonSession(lessonId, fresh);
  return fresh;
}

export function clearRussianLessonSession(lessonId: string): Promise<void> {
  return serial(async () => {
    if (!RUSSIAN_LESSONS.some(item => item.id === lessonId)) throw new Error('درس روسی پیدا نشد.');
    const state = parseState(await readRaw());
    const sessions = { ...state.sessions };
    delete sessions[lessonId];
    if (Object.keys(sessions).length) await writeRaw(JSON.stringify({ ...state, sessions }));
    else if (Platform.OS === 'web') {
      if (typeof window !== 'undefined') window.localStorage.removeItem(RUSSIAN_STUDY_STORAGE_KEY);
    } else await AsyncStorage.removeItem(RUSSIAN_STUDY_STORAGE_KEY);
    notifyLearningChange();
  });
}
