/**
 * Iraqi A1 scope: the 14 committed A1 lessons carry their own sentence-level practice,
 * independent listening/reading tasks and production prompts. Revisions stamp the same
 * content generation so stale samples and old completions are handled consistently.
 */
import { IRAQI_A1_SKILLS } from './a1Skills.generated';

export const IRAQI_A1_IDS = Object.keys(IRAQI_A1_SKILLS) as readonly string[];
const ids = new Set<string>(IRAQI_A1_IDS);
export const isIraqiA1Core = (id: string): boolean => ids.has(id);
export const IRAQI_A1_CONTENT_REVISION = 'iq-a1-skills-and-scenes-v1';
export const IRAQI_A1_ASSESSMENT_REVISION = 'iq-a1-skills-and-scenes-v1';
export const IRAQI_A1_ROOM_REVISION = 'iq-a1-skills-and-scenes-v1';
export const iraqiA1SentenceRevision = (id: string): string | undefined =>
  isIraqiA1Core(id) ? IRAQI_A1_CONTENT_REVISION : undefined;

export function resumeIraqiA1Samples<T extends { sampleRevision?: string; revealed: boolean }>(id: string, session: T): T {
  const revision = iraqiA1SentenceRevision(id);
  return revision && session.sampleRevision !== revision ? { ...session, sampleRevision: revision, revealed: false } : session;
}

export interface IraqiA1CompletionHistory {
  iraqiA1CompletionRevisions?: Record<string, string>;
  previousIraqiA1CompletedLessonIds?: string[];
}

export const validIraqiA1CompletionHistory = (value: IraqiA1CompletionHistory): boolean => {
  const revisions = value.iraqiA1CompletionRevisions;
  const previous = value.previousIraqiA1CompletedLessonIds;
  return (
    (revisions === undefined ||
      (!!revisions && typeof revisions === 'object' && !Array.isArray(revisions) && Object.entries(revisions).every(([id, r]) => isIraqiA1Core(id) && typeof r === 'string'))) &&
    (previous === undefined || (Array.isArray(previous) && previous.every(id => typeof id === 'string' && isIraqiA1Core(id))))
  );
};

/** A1 text was not rewritten in this pass, so committed completions stay valid and are stamped once. */
export function reviseIraqiA1Completions<T extends IraqiA1CompletionHistory & { completedLessonIds: string[] }>(value: T): T {
  const revisions: Record<string, string> = { ...(value.iraqiA1CompletionRevisions ?? {}) };
  for (const id of value.completedLessonIds) if (isIraqiA1Core(id)) revisions[id] = IRAQI_A1_CONTENT_REVISION;
  if (!Object.keys(revisions).length && !value.previousIraqiA1CompletedLessonIds) return value;
  return { ...value, iraqiA1CompletionRevisions: revisions };
}

export function mergeIraqiA1Completions<T extends IraqiA1CompletionHistory & { completedLessonIds: string[] }>(a: T, b: T): IraqiA1CompletionHistory {
  const x = reviseIraqiA1Completions(a);
  const y = reviseIraqiA1Completions(b);
  if (!x.iraqiA1CompletionRevisions && !y.iraqiA1CompletionRevisions) return {};
  return {
    iraqiA1CompletionRevisions: { ...x.iraqiA1CompletionRevisions, ...y.iraqiA1CompletionRevisions },
    previousIraqiA1CompletedLessonIds: [...new Set([...(x.previousIraqiA1CompletedLessonIds ?? []), ...(y.previousIraqiA1CompletedLessonIds ?? [])])].sort(),
  };
}
