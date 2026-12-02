import type {IraqiLesson} from './content';
import {IRAQI_B1_SKILLS, IRAQI_B1_PRODUCTION} from './b1Sequenced.generated';
import {isIraqiB1Core} from './b1Scope';
import {lessonDialoguePairs, type LessonDialoguePair} from '../lessonDialoguePairs';

/** Every B1 sentence is practised on its own; the continuous scene is shown beside it, not instead of it. */
export function iraqiB1LessonRoomPairs(lesson: Pick<IraqiLesson,'id'|'sentences'|'dialogue'>): LessonDialoguePair[] {
  if(!isIraqiB1Core(lesson.id)) return lessonDialoguePairs(lesson.sentences,lesson.dialogue.map(l=>({text:l.ar,fa:l.fa})));
  return lesson.sentences.map(s=>{
    const learner={text:s.ar,fa:s.fa};
    return {sentenceId:s.id,operator:{text:`كَرِّرْ: ${s.ar}`,fa:`تکرار کنید: ${s.fa}`},learner,learnerFirst:[learner,learner] as const,kind:'echo',section:'review'};
  });
}
export const iraqiB1RoomScene=(lesson: Pick<IraqiLesson,'id'|'dialogue'>)=>isIraqiB1Core(lesson.id)?lesson.dialogue.map(l=>({speaker:l.speaker,text:l.ar,fa:l.fa})):undefined;
export const iraqiB1Production=(id:string)=>isIraqiB1Core(id)?IRAQI_B1_PRODUCTION[id]:undefined;
export const iraqiB1Skills=(id:string)=>isIraqiB1Core(id)?IRAQI_B1_SKILLS[id]:undefined;
