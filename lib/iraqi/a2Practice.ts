import type { IraqiLesson } from './content';
import type { A1SkillTask } from '@/lib/languages/a1Skills';
import type { ProductionPrompt } from '@/lib/productionPrompt';
import { lessonDialoguePairs, type LessonDialoguePair } from '../lessonDialoguePairs';
import { IRAQI_A2_SKILLS, IRAQI_A2_PRODUCTION } from './a2Skills.generated';
import { isIraqiA2Core } from './a2Scope';

/** Every A2 sentence is practised on its own; the continuous scene stays beside it. */
export function iraqiA2LessonRoomPairs(lesson: Pick<IraqiLesson, 'id' | 'sentences' | 'dialogue'>): LessonDialoguePair[] {
  if (!isIraqiA2Core(lesson.id)) {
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

export const iraqiA2RoomScene = (lesson: Pick<IraqiLesson, 'id' | 'dialogue'>) =>
  isIraqiA2Core(lesson.id) ? lesson.dialogue.map(line => ({ speaker: line.speaker, text: line.ar, fa: line.fa })) : undefined;

export const iraqiA2Production = (id: string): ProductionPrompt | undefined =>
  isIraqiA2Core(id) ? IRAQI_A2_PRODUCTION[id] : undefined;

export const iraqiA2Skills = (id: string): readonly A1SkillTask[] | undefined =>
  isIraqiA2Core(id) ? IRAQI_A2_SKILLS[id] : undefined;
