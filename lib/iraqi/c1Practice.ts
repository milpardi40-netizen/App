import type {IraqiLesson} from './content';
import {IRAQI_C1_SKILLS} from './c1Skills.generated';
import {IRAQI_C1_PRODUCTION} from './c1Production.generated';
import {isIraqiC1Core} from './c1Scope';
import {lessonDialoguePairs, type LessonDialoguePair} from '../lessonDialoguePairs';

/** Every C1 sentence is practised on its own; the continuous scene is shown beside it, not instead of it. */
export function iraqiC1LessonRoomPairs(lesson: Pick<IraqiLesson,'id'|'sentences'|'dialogue'>): LessonDialoguePair[] {
  if(!isIraqiC1Core(lesson.id)) return lessonDialoguePairs(lesson.sentences,lesson.dialogue.map(l=>({text:l.ar,fa:l.fa})));
  return lesson.sentences.map(s=>{
    const learner={text:s.ar,fa:s.fa};
    return {sentenceId:s.id,operator:{text:`كرّر: ${s.ar}`,fa:`تکرار کنید: ${s.fa}`},learner,learnerFirst:[learner,learner] as const,kind:'echo',section:'review'};
  });
}
export const iraqiC1RoomScene=(lesson: Pick<IraqiLesson,'id'|'dialogue'>)=>isIraqiC1Core(lesson.id)?lesson.dialogue.map(l=>({speaker:l.speaker,text:l.ar,fa:l.fa})):undefined;
export const iraqiC1Production=(id:string)=>isIraqiC1Core(id)?IRAQI_C1_PRODUCTION[id]:undefined;
export const iraqiC1Skills=(id:string)=>isIraqiC1Core(id)?IRAQI_C1_SKILLS[id]:undefined;
