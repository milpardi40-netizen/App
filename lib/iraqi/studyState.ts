import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import type { Skill } from '@/lib/englishSupplement/content';
import { LESSON_STAGE_VERSION, resumeStage } from '@/lib/lessonStages';
import { IRAQI_ENGINE_STEPS } from './engine';

export const IRAQI_STUDY_KEY = 'iraqi_study_state_v1';

export interface IraqiLessonAttempt {
  generation: number;
  id: string;
}

export interface IraqiLessonSession {
  stage: number;
  updatedAt?: string;
  stageVersion?: number;
  sentenceIndex: number;
  revealed: boolean;
  evidencePassed: boolean;
  attempt?: IraqiLessonAttempt;
  attemptEvidence?: Record<string, boolean>;
}

export interface IraqiCourseLessonEvidence {
  skill: Skill;
  correct: boolean;
  attempts: number;
  heard: boolean;
}

export interface IraqiStudyState {
  version: 1;
  sessions: Record<string, IraqiLessonSession>;
  days: Record<string, number>;
  lessonEvidence: Record<string, Record<string, IraqiCourseLessonEvidence>>;
}

export const iraqiStudyDay = (date = new Date()) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

export const freshIraqiSession = (lessonId?: string): IraqiLessonSession => ({
  ...(lessonId ? {} : {}),
  stage: 0,
  stageVersion: LESSON_STAGE_VERSION,
  sentenceIndex: 0,
  revealed: false,
  evidencePassed: false,
});

const validSkills = new Set<Skill>(['reading', 'listening', 'writing', 'grammar']);

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

export function parseIraqiStudy(raw: string | null): IraqiStudyState {
  if (raw === null) return { version: 1, sessions: {}, days: {}, lessonEvidence: {} };
  const parsed = JSON.parse(raw) as Partial<IraqiStudyState> | null;
  if (
    !parsed ||
    parsed.version !== 1 ||
    !isRecord(parsed.sessions) ||
    !isRecord(parsed.days) ||
    Object.values(parsed.days).some(v => typeof v !== 'number' || !Number.isFinite(v) || v < 0) ||
    Object.values(parsed.sessions).some(
      value =>
        !value ||
        resumeStage(Number(value.stage), (value as { stageVersion?: unknown }).stageVersion, IRAQI_ENGINE_STEPS.length) === null ||
        !Number.isInteger(value.sentenceIndex) ||
        value.sentenceIndex < 0 ||
        typeof value.revealed !== 'boolean' ||
        typeof value.evidencePassed !== 'boolean' ||
        (value.attempt !== undefined &&
          (!isRecord(value.attempt) ||
            !Number.isSafeInteger(value.attempt.generation) ||
            value.attempt.generation < 1 ||
            typeof value.attempt.id !== 'string' ||
            !value.attempt.id ||
            value.attempt.id.length > 128)) ||
        (value.attemptEvidence !== undefined &&
          (!value.attempt || !isRecord(value.attemptEvidence) || Object.values(value.attemptEvidence).some(r => typeof r !== 'boolean'))),
    )
  ) {
    throw Error('اطلاعات جلسهٔ عراقی معتبر نیست؛ داده‌های قبلی حفظ شدند.');
  }

  const lessonEvidence = parsed.lessonEvidence ?? {};
  if (
    !isRecord(lessonEvidence) ||
    Object.values(lessonEvidence).some(
      results =>
        !isRecord(results) ||
        Object.values(results).some(
          result =>
            !result ||
            !validSkills.has(result.skill as Skill) ||
            typeof result.correct !== 'boolean' ||
            typeof result.heard !== 'boolean' ||
            !Number.isSafeInteger(result.attempts) ||
            result.attempts < 1,
        ),
    )
  ) {
    throw Error('سنجش درس عراقی معتبر نیست؛ داده‌های قبلی حفظ شدند.');
  }

  return {
    version: 1,
    sessions: parsed.sessions as Record<string, IraqiLessonSession>,
    days: parsed.days as Record<string, number>,
    lessonEvidence: lessonEvidence as Record<string, Record<string, IraqiCourseLessonEvidence>>,
  };
}

export async function loadIraqiStudy(): Promise<IraqiStudyState> {
  return parseIraqiStudy(
    Platform.OS === 'web'
      ? typeof window === 'undefined'
        ? null
        : window.localStorage.getItem(IRAQI_STUDY_KEY)
      : await AsyncStorage.getItem(IRAQI_STUDY_KEY),
  );
}

let queue: Promise<unknown> = Promise.resolve();
export function withIraqiStudyStorageLock<T>(operation: () => Promise<T>): Promise<T> {
  const job = queue.then(operation);
  queue = job.catch(() => {});
  return job;
}

export function compareIraqiLessonAttempts(left?: IraqiLessonAttempt, right?: IraqiLessonAttempt): number {
  const generation = (left?.generation ?? 0) - (right?.generation ?? 0);
  if (generation) return Math.sign(generation);
  const a = left?.id ?? '';
  const b = right?.id ?? '';
  return a === b ? 0 : a < b ? -1 : 1;
}

function update(change: (state: IraqiStudyState) => void): Promise<IraqiStudyState> {
  return withIraqiStudyStorageLock(async () => {
    const state = await loadIraqiStudy();
    change(state);
    const raw = JSON.stringify(state);
    if (Platform.OS === 'web') {
      if (typeof window === 'undefined') throw Error('ذخیره‌سازی در دسترس نیست.');
      window.localStorage.setItem(IRAQI_STUDY_KEY, raw);
    } else {
      await AsyncStorage.setItem(IRAQI_STUDY_KEY, raw);
    }
    return state;
  });
}

export async function saveIraqiLessonSession(lessonId: string, session: IraqiLessonSession): Promise<IraqiStudyState> {
  return update(state => {
    state.sessions[lessonId] = {
      ...session,
      stageVersion: LESSON_STAGE_VERSION,
      updatedAt: new Date().toISOString(),
    };
  });
}

export async function resetIraqiLessonSession(lessonId: string): Promise<IraqiStudyState> {
  return resetIraqiLessonSessions([lessonId]);
}

export async function resetIraqiLessonSessions(ids: readonly string[]): Promise<IraqiStudyState> {
  return update(state => {
    for (const lessonId of new Set(ids)) {
      const prev = state.sessions[lessonId];
      const nextGen = (prev?.attempt?.generation ?? 0) + 1;
      if (!Number.isSafeInteger(nextGen)) throw Error('شروع مجدد این جلسه ممکن نیست.');
      state.sessions[lessonId] = {
        ...freshIraqiSession(lessonId),
        updatedAt: new Date().toISOString(),
        attempt: {
          generation: nextGen,
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        },
        attemptEvidence: {},
      };
    }
  });
}

export async function recordIraqiLessonEvidence(
  lessonId: string,
  taskId: string,
  skill: Skill,
  correct: boolean,
  heard: boolean,
): Promise<IraqiStudyState> {
  return update(state => {
    if (!state.lessonEvidence[lessonId]) state.lessonEvidence[lessonId] = {};
    const prev = state.lessonEvidence[lessonId][taskId];
    state.lessonEvidence[lessonId][taskId] = {
      skill,
      correct: Boolean(prev?.correct || correct),
      attempts: (prev?.attempts ?? 0) + 1,
      heard: Boolean(prev?.heard || heard),
    };
  });
}

export async function recordIraqiStudyTime(seconds: number): Promise<IraqiStudyState> {
  if (!Number.isFinite(seconds) || seconds <= 0) return loadIraqiStudy();
  return update(state => {
    const key = iraqiStudyDay();
    state.days[key] = Math.round(((state.days[key] ?? 0) + seconds) * 10) / 10;
  });
}
