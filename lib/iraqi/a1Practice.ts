import type { IraqiLesson } from './content';
import type { A1SkillTask } from '@/lib/languages/a1Skills';
import type { ProductionPrompt } from '@/lib/productionPrompt';
import { lessonDialoguePairs, type LessonDialoguePair } from '../lessonDialoguePairs';
import { IRAQI_A1_SKILLS, IRAQI_A1_PRODUCTION } from './a1Skills.generated';
import { isIraqiA1Core } from './a1Scope';

/** Every A1 sentence is practised on its own; the continuous scene is shown beside it, not instead of it. */
export function iraqiLessonRoomPairs(lesson: Pick<IraqiLesson, 'id' | 'sentences' | 'dialogue'>): LessonDialoguePair[] {
  if (!isIraqiA1Core(lesson.id)) {
    return lessonDialoguePairs(
      lesson.sentences,
      lesson.dialogue.map(line => ({ text: line.ar, fa: line.fa })),
    );
  }
  return lesson.sentences.map(sentence => {
    const learner = { text: sentence.ar, fa: sentence.fa };
    return {
      sentenceId: sentence.id,
      operator: { text: `كَرِّرْ: ${sentence.ar}`, fa: `تکرار کنید: ${sentence.fa}` },
      learner,
      learnerFirst: [learner, learner] as const,
      kind: 'echo' as const,
      section: 'review' as const,
    };
  });
}

export const iraqiA1RoomScene = (lesson: Pick<IraqiLesson, 'id' | 'dialogue'>) =>
  isIraqiA1Core(lesson.id) ? lesson.dialogue.map(line => ({ speaker: line.speaker, text: line.ar, fa: line.fa })) : undefined;

export const iraqiA1Production = (id: string) => (isIraqiA1Core(id) ? IRAQI_A1_PRODUCTION[id] : undefined);

export const iraqiA1Skills = (id: string): readonly A1SkillTask[] | undefined =>
  isIraqiA1Core(id) ? IRAQI_A1_SKILLS[id] : undefined;
