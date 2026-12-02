/**
 * Iraqi scope: intentionally inert.
 *
 * The Arabic track gates its revised A1 curriculum behind `isArabicA1Core` and a set of
 * content-revision constants. The Iraqi (Baghdadi) course has no revised-core subsystem yet,
 * so every lesson behaves as "not core" and no revision stamps are ever written.
 * All functions mirror the Arabic module's signatures so the screens compile against either.
 */
export const isIraqiA1Core = (_id: string): boolean => false;
export const iraqiA1SentenceRevision = (_id: string): string | undefined => undefined;
export const IRAQI_A1_CONTENT_REVISION: string | undefined = undefined;
export const IRAQI_A1_ASSESSMENT_REVISION: string | undefined = undefined;
export const IRAQI_A1_ROOM_REVISION: string | undefined = undefined;

export interface IraqiA1CompletionHistory {
  iraqiA1CompletionRevisions?: Record<string, string>;
  previousIraqiA1CompletedLessonIds?: string[];
}
export const validIraqiA1CompletionHistory = (_value: IraqiA1CompletionHistory): boolean => true;
export function reviseIraqiA1Completions<T extends { completedLessonIds: string[] }>(value: T): T {
  return value;
}
export function mergeIraqiA1Completions<T extends IraqiA1CompletionHistory>(a: T, _b: T): IraqiA1CompletionHistory {
  return a;
}
export function resumeIraqiA1Samples<T extends { sampleRevision?: string; revealed: boolean }>(_id: string, session: T): T {
  return session;
}
