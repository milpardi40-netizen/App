import type { IraqiLesson } from './content';
import type { A1SkillTask } from '@/lib/languages/a1Skills';
import type { ProductionPrompt } from '@/lib/productionPrompt';
import { lessonDialoguePairs, type LessonDialoguePair } from '../lessonDialoguePairs';

/**
 * Iraqi practice adapter: every lesson uses the generic sentence-based room pairs
 * (no A1-core echo mode — see lib/iraqi/a1Scope.ts).
 */
export function iraqiLessonRoomPairs(lesson: Pick<IraqiLesson, 'id' | 'sentences' | 'dialogue'>): LessonDialoguePair[] {
  return lessonDialoguePairs(
    lesson.sentences,
    lesson.dialogue.map(line => ({ text: line.ar, fa: line.fa })),
  );
}

export const iraqiA1RoomScene = (_lesson: Pick<IraqiLesson, 'id' | 'dialogue'>): undefined => undefined;
export const iraqiA1Production = (_id: string): ProductionPrompt | undefined => undefined;
export const iraqiA1Skills = (_id: string): readonly A1SkillTask[] | undefined => undefined;
