import { linearTravelFor, newLinearTravelSession, validateLinearTravelSession, type LinearTravelSession, type LinearOutcome } from './linear';
import { experienceCanFinish, experienceFor, newExperienceSession, validateExperienceSession, type ExperienceSession } from './experience';
import { newEnglishTravelSession, usesEnglishTravelTemplate, validateEnglishTravelSession, type EnglishTravelSession } from './englishTemplate';
import { TRAVEL_LESSONS, TRAVEL_REVISION } from './content';
import { builderParts, travelMissionFor } from './missions';
import { newPilotSession, pilotCanFinish, travelPilotFor, validatePilotSession, type PilotSession } from './pilot';

// Never use course progress, placement, streak, telemetry or personal-sync keys.
export const TRAVEL_STORAGE_KEY = 'milo:russian-travel:v1';
export type MissionSession = {
  version: 1; stage: number; furthest: number;
  listeningAnswer: number | null; listeningMode: 'audio' | 'text';
  built: number[]; builderAccepted: boolean; builderHint: boolean;
  roleTurn: 0 | 1; roleAnswers: [number | null, number | null];
  transferAnswer: number | null; recalled: boolean; mistakes: number[]; attempts: number;
  completedAt?: number;
};
export type TravelSession = { linear?: LinearTravelSession; experience?: ExperienceSession; englishTemplate?: EnglishTravelSession; pilot?: PilotSession; mission?: MissionSession; difficult?: number[]; stage: number; answers: [number | null, number | null]; recalled: boolean; completedAt?: number; dueAt?: number; reviews: number };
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
    if (s.linear !== undefined) validateLinearTravelSession(id, s.linear);
    if (s.experience !== undefined) validateExperienceSession(id, s.experience);
    if (s.englishTemplate !== undefined) validateEnglishTravelSession(id, s.englishTemplate);
    if (s.pilot !== undefined) validatePilotSession(id, s.pilot);
    if (s.mission !== undefined) validateMissionSession(id, s.mission);
    if (s.difficult !== undefined && (!Array.isArray(s.difficult) || new Set(s.difficult).size !== s.difficult.length || !s.difficult.every(i => natural(i) && i < lesson.phrases.length))) throw new Error('Invalid difficult-item queue');
    clean.lessons[id] = { ...(s.linear ? { linear: s.linear } : {}), ...(s.experience ? { experience: s.experience } : {}), ...(s.englishTemplate ? { englishTemplate: s.englishTemplate } : {}), ...(s.pilot ? { pilot: s.pilot } : {}), ...(s.mission ? { mission: s.mission } : {}), ...(s.difficult ? { difficult: [...s.difficult] } : {}), stage: s.stage, answers: [...s.answers], recalled: s.recalled, reviews: s.reviews,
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
      const serialized = JSON.stringify(parseTravelProgress(JSON.stringify(progress)));
      const write = queue.catch(() => undefined).then(() => storage.setItem(TRAVEL_STORAGE_KEY, serialized));
      queue = write.catch(() => undefined);
      return write;
    },
  };
}

/** Additive upgrade: v184 fields, IDs, completion dates and schedules stay intact. */
export function newMissionSession(legacy?: TravelSession): MissionSession {
  const stage = legacy?.completedAt ? 0 : Math.min(legacy?.stage ?? 0, 2);
  return { version: 1, stage, furthest: stage, listeningAnswer: null, listeningMode: 'audio', built: [], builderAccepted: false, builderHint: false, roleTurn: 0, roleAnswers: [null, null], transferAnswer: null, recalled: false, mistakes: [], attempts: 0 };
}
export function validateMissionSession(id: string, m: MissionSession): void {
  const lesson = lessonById.get(id);
  if (!lesson || !m || m.version !== 1) throw new Error('Unsupported mission');
  const validChoice = (v: unknown) => v === null || (natural(v) && v < lesson.phrases.length);
  const parts = builderParts(lesson.phrases[lesson.answer].ru).parts;
  if (!natural(m.stage) || m.stage > 7 || !natural(m.furthest) || m.furthest > 7 || m.stage > m.furthest ||
    !validChoice(m.listeningAnswer) || !['audio', 'text'].includes(m.listeningMode) ||
    !Array.isArray(m.built) || new Set(m.built).size !== m.built.length || !m.built.every(i => natural(i) && i < parts.length) ||
    typeof m.builderAccepted !== 'boolean' || typeof m.builderHint !== 'boolean' ||
    ![0, 1].includes(m.roleTurn) || !Array.isArray(m.roleAnswers) || m.roleAnswers.length !== 2 || !m.roleAnswers.every(validChoice) ||
    !validChoice(m.transferAnswer) || typeof m.recalled !== 'boolean' || !natural(m.attempts) || m.attempts > 100000 ||
    !Array.isArray(m.mistakes) || new Set(m.mistakes).size !== m.mistakes.length || !m.mistakes.every(i => natural(i) && i < lesson.phrases.length) ||
    (m.completedAt !== undefined && (!natural(m.completedAt) || m.completedAt === 0))) throw new Error('Invalid mission session');
  if (m.builderAccepted && !missionBuiltCorrect(id, m)) throw new Error('Invalid builder acceptance');
  if (m.completedAt && !missionCanFinish(id, { ...m, stage: 7 })) throw new Error('Unassessed mission completion');
}
export function missionBuiltCorrect(id: string, m: MissionSession): boolean {
  const lesson = lessonById.get(id);
  if (!lesson) return false;
  const { parts, joiner } = builderParts(lesson.phrases[lesson.answer].ru);
  return m.built.length === parts.length && m.built.map(i => parts[i]).join(joiner) === lesson.phrases[lesson.answer].ru;
}
export function missionCanAdvance(id: string, m: MissionSession): boolean {
  const lesson = lessonById.get(id);
  if (!lesson) return false;
  const scene = travelMissionFor(id);
  if (m.stage === 2) return m.listeningAnswer === lesson.answer;
  if (m.stage === 4) return m.builderAccepted && missionBuiltCorrect(id, m);
  if (m.stage === 5) return m.roleAnswers.every((n, i) => n === scene.replies[i]);
  if (m.stage === 6) return m.transferAnswer === scene.transfer.reply;
  return true;
}
export function missionCanFinish(id: string, m: MissionSession): boolean {
  const lesson = lessonById.get(id);
  if (!lesson) return false;
  const scene = travelMissionFor(id);
  return m.stage === 7 && m.recalled && m.listeningAnswer === lesson.answer && m.builderAccepted && missionBuiltCorrect(id, m) && m.roleAnswers.every((n, i) => n === scene.replies[i]) && m.transferAnswer === scene.transfer.reply;
}
export function missionMistake(m: MissionSession, phrase: number): MissionSession {
  return { ...m, attempts: Math.min(100000, m.attempts + 1), mistakes: [...new Set([...m.mistakes, phrase])] };
}
export function restartTravelMission(progress: TravelProgress, id: string): TravelProgress {
  if (!lessonById.has(id)) throw new Error('Unknown mission');
  const previous = progress.lessons[id] ?? newTravelSession();
  const mission = newMissionSession();
  // Unfinished mistakes remain in the review queue even when a learner restarts.
  const difficult = [...new Set([...(previous.difficult ?? []), ...(previous.mission?.mistakes ?? [])])];
  return { ...progress, lessons: { ...progress.lessons, [id]: { ...previous, mission, difficult } } };
}
export function finishTravelMission(progress: TravelProgress, id: string, now: number): TravelProgress {
  const previous = progress.lessons[id];
  const mission = previous?.mission;
  if (!mission || !missionCanFinish(id, mission) || !natural(now) || !now || mission.completedAt) throw new Error('Mission assessment incomplete or already recorded');
  const lesson = lessonById.get(id)!;
  const scene = travelMissionFor(id);
  const tested = new Set([lesson.answer, ...scene.replies, scene.transfer.reply]);
  const difficult = [...new Set([...(previous.difficult ?? []).filter(i => !tested.has(i)), ...mission.mistakes])];
  const reviews = Math.min(previous.reviews + 1, 100000);
  const delayDays = mission.attempts > 0 || mission.builderHint ? 1 : [1, 3, 7, 14, 30][Math.min(reviews - 1, 4)];
  return { ...progress, lessons: { ...progress.lessons, [id]: { ...previous, reviews, difficult, completedAt: now, dueAt: now + delayDays * 86400000, mission: { ...mission, completedAt: now } } } };
}

/** Two-lesson paginated pilot. Old mission/legacy history is deliberately retained. */
export function restartTravelPilot(progress: TravelProgress, id: string): TravelProgress {
  if (!travelPilotFor(id)) throw new Error('Unknown pilot lesson');
  const previous = progress.lessons[id] ?? newTravelSession();
  return { ...progress, lessons: { ...progress.lessons, [id]: { ...previous, pilot: newPilotSession() } } };
}
export function finishTravelPilot(progress: TravelProgress, id: string, now: number): TravelProgress {
  const previous = progress.lessons[id];
  const pilot = previous?.pilot;
  if (!pilot || pilot.completedAt || !pilotCanFinish(id, pilot) || !natural(now) || !now) throw new Error('Pilot assessment incomplete or already recorded');
  const reviews = Math.min(previous.reviews + 1, 100000);
  return { ...progress, lessons: { ...progress.lessons, [id]: { ...previous, reviews, completedAt: now, dueAt: now + 86400000, pilot: { ...pilot, completedAt: now } } } };
}

/** English UI adaptation keeps travel history separate from English and main RU. */
export function restartEnglishTravel(progress: TravelProgress, id: string): TravelProgress {
  if (!usesEnglishTravelTemplate(id)) throw new Error('Unknown English-template travel lesson');
  const old = progress.lessons[id] ?? newTravelSession();
  return { ...progress, lessons: { ...progress.lessons, [id]: { ...old, englishTemplate: newEnglishTravelSession() } } };
}
export function finishEnglishTravel(progress: TravelProgress, id: string, now: number): TravelProgress {
  const old = progress.lessons[id];
  const session = old?.englishTemplate;
  if (!session || session.stage !== 9 || session.completedAt || !natural(now) || !now) throw new Error('Travel lesson not ready or already recorded');
  validateEnglishTravelSession(id, session);
  return { ...progress, lessons: { ...progress.lessons, [id]: { ...old, reviews: Math.min(old.reviews + 1, 100000), completedAt: now, dueAt: now + 86400000, englishTemplate: { ...session, completedAt: now } } } };
}

/** Three-lesson interactive preview. Additive; older progress is never overwritten. */
export function restartTravelExperience(progress: TravelProgress, id: string): TravelProgress {
  if (!experienceFor(id)) throw Error('Unknown travel experience');
  const old = progress.lessons[id] ?? newTravelSession();
  return {...progress,lessons:{...progress.lessons,[id]:{...old,experience:{...newExperienceSession(),difficult:old.experience?.difficult??[]}}}};
}
export function finishTravelExperience(progress: TravelProgress, id: string, now: number): TravelProgress {
  const old = progress.lessons[id];
  const session = old?.experience;
  if (!old || !session || session.completedAt || session.phase!==2 || !experienceCanFinish(id,session) || !natural(now)||now===0) throw Error('Travel experience incomplete');
  validateExperienceSession(id, session);
  const reviews = Math.min(old.reviews+1,100000);
  const days=[1,3,7,14,30][Math.min(reviews-1,4)];
  return {...progress,lessons:{...progress.lessons,[id]:{...old,reviews,completedAt:now,dueAt:now+days*86400000,experience:{...session,phase:3,completedAt:now}}}};
}

/** Linear learning is additive: earlier previews and completed reviews are retained. */
export function recordLinearTravel(progress:TravelProgress,id:string,cursor:number,outcome:LinearOutcome):TravelProgress {
 const lesson=linearTravelFor(id);const old=progress.lessons[id]??newTravelSession();const session=old.linear??newLinearTravelSession();
 if(!lesson||session.completedAt||cursor!==session.cursor)throw Error('Stale linear result');
 const item=lesson.items[cursor];const previous=session.outcomes[item.id];
 const kept=previous&&['spoken','correct'].includes(previous.status)?previous:outcome;
 const linear={...session,outcomes:{...session.outcomes,[item.id]:kept}};
 validateLinearTravelSession(id,linear);
 return {...progress,lessons:{...progress.lessons,[id]:{...old,linear}}};
}
export function advanceLinearTravel(progress:TravelProgress,id:string,fallback:LinearOutcome,now:number):TravelProgress {
 const lesson=linearTravelFor(id);const previous=progress.lessons[id]??newTravelSession();const before=previous.linear??newLinearTravelSession();
 if(!lesson||before.completedAt)throw Error('Already completed or unknown linear lesson');
 const withOutcome=before.outcomes[lesson.items[before.cursor].id]?progress:recordLinearTravel(progress,id,before.cursor,fallback);
 const old=withOutcome.lessons[id];const session=old.linear!;
 if(session.cursor<lesson.items.length-1){
  const linear={...session,cursor:session.cursor+1,furthest:Math.max(session.furthest,session.cursor+1)};validateLinearTravelSession(id,linear);
  return {...withOutcome,lessons:{...withOutcome.lessons,[id]:{...old,linear}}};
 }
 if(!Number.isSafeInteger(now)||now<=0||lesson.items.some(i=>!session.outcomes[i.id]))throw Error('Incomplete linear lesson');
 const reviews=Math.min(old.reviews+1,100000);const days=[1,3,7,14,30][Math.min(reviews-1,4)];
 return {...withOutcome,lessons:{...withOutcome.lessons,[id]:{...old,reviews,completedAt:now,dueAt:now+days*86400000,linear:{...session,completedAt:now}}}};
}
export function previousLinearTravel(progress:TravelProgress,id:string):TravelProgress {
 const old=progress.lessons[id];if(!old?.linear||old.linear.completedAt||old.linear.cursor===0)throw Error('No previous linear item');
 return {...progress,lessons:{...progress.lessons,[id]:{...old,linear:{...old.linear,cursor:old.linear.cursor-1}}}};
}
export function restartLinearTravel(progress:TravelProgress,id:string):TravelProgress {
 if(!linearTravelFor(id))throw Error('Unknown linear lesson');
 const old=progress.lessons[id]??newTravelSession();
 return {...progress,lessons:{...progress.lessons,[id]:{...old,linear:newLinearTravelSession()}}};
}
