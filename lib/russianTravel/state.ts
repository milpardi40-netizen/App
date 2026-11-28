import { TRAVEL_LESSONS, TRAVEL_REVISION } from './content';

// Never use course progress, placement, streak, telemetry or personal-sync keys.
export const TRAVEL_STORAGE_KEY = 'milo:russian-travel:v1';
export type TravelSession = { stage: number; answers: [number | null, number | null]; recalled: boolean; completedAt?: number; dueAt?: number; reviews: number };
export type TravelProgress = { schema: 1; revision: number; lessons: Record<string, TravelSession> };
export const emptyTravelProgress = (): TravelProgress => ({ schema: 1, revision: TRAVEL_REVISION, lessons: {} });
export const newTravelSession = (): TravelSession => ({ stage: 0, answers: [null, null], recalled: false, reviews: 0 });
const lessonById = new Map(TRAVEL_LESSONS.map(lesson => [lesson.id, lesson]));
const natural = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0;
export function parseTravelProgress(raw: string | null): TravelProgress {
  if (raw === null) return emptyTravelProgress();
  const value = JSON.parse(raw);
  if (!value || value.schema !== 1 || value.revision !== TRAVEL_REVISION || !value.lessons || typeof value.lessons !== 'object' || Array.isArray(value.lessons)) throw new Error('Unsupported travel progress');
  const clean = emptyTravelProgress();
  for (const [id, input] of Object.entries(value.lessons)) {
    const lesson = lessonById.get(id);
    if (!lesson) continue;
    const s = input as TravelSession;
    if (!s || !natural(s.stage) || s.stage > 4 || !Array.isArray(s.answers) || s.answers.length !== 2 ||
      !s.answers.every(a => a === null || (natural(a) && a < lesson.phrases.length)) ||
      typeof s.recalled !== 'boolean' || !natural(s.reviews) || s.reviews > 100000 ||
      (s.completedAt !== undefined && (!natural(s.completedAt) || s.completedAt === 0)) ||
      (s.dueAt !== undefined && (!natural(s.dueAt) || s.dueAt === 0))) throw new Error('Invalid travel session');
    if ((s.completedAt !== undefined) !== (s.dueAt !== undefined) ||
      (s.completedAt !== undefined && (s.reviews < 1 || s.dueAt! <= s.completedAt))) throw new Error('Invalid review schedule');
    clean.lessons[id] = { stage: s.stage, answers: [...s.answers], recalled: s.recalled, reviews: s.reviews,
      ...(s.completedAt !== undefined ? { completedAt: s.completedAt, dueAt: s.dueAt } : {}) };
  }
  return clean;
}
export function travelQuizAnswers(id: string): [number, number] {
  const lesson = lessonById.get(id);
  if (!lesson) throw new Error('Unknown travel lesson');
  return [lesson.answer, (lesson.answer + 1) % lesson.phrases.length];
}
export function travelCanFinish(id: string, session: TravelSession): boolean {
  const answers = travelQuizAnswers(id);
  return session.stage === 4 && session.recalled && session.answers.every((answer, index) => answer === answers[index]);
}
export function finishTravelLesson(progress: TravelProgress, id: string, now: number): TravelProgress {
  const s = progress.lessons[id];
  if (!s || !travelCanFinish(id, s) || !natural(now) || now === 0) throw new Error('Travel assessment incomplete');
  const reviews = Math.min(s.reviews + 1, 100000);
  const delayDays = [1, 3, 7, 14, 30][Math.min(reviews - 1, 4)];
  return { ...progress, lessons: { ...progress.lessons, [id]: { ...s, reviews, completedAt: now, dueAt: now + delayDays * 86400000 } } };
}
export function restartTravelLesson(progress: TravelProgress, id: string): TravelProgress {
  if (!lessonById.has(id)) throw new Error('Unknown travel lesson');
  const old = progress.lessons[id];
  return { ...progress, lessons: { ...progress.lessons, [id]: { ...newTravelSession(), reviews: old?.reviews ?? 0,
    ...(old?.completedAt ? { completedAt: old.completedAt, dueAt: old.dueAt } : {}) } } };
}
export type TravelStorage = { getItem(key: string): Promise<string | null>; setItem(key: string, value: string): Promise<void> };
export function createTravelStore(storage: TravelStorage) {
  let queue = Promise.resolve();
  return {
    async read() { await queue; return parseTravelProgress(await storage.getItem(TRAVEL_STORAGE_KEY)); },
    save(progress: TravelProgress): Promise<void> {
      const serialized = JSON.stringify(progress);
      // Validate before writing, including restoration of untrusted/corrupt state.
      parseTravelProgress(serialized);
      const write = queue.catch(() => undefined).then(() => storage.setItem(TRAVEL_STORAGE_KEY, serialized));
      queue = write.catch(() => undefined);
      return write;
    },
  };
}
