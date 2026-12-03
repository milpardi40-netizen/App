import type {IraqiLesson} from './content';
import {IRAQI_B2_SKILLS, IRAQI_B2_PRODUCTION} from './b2Sequenced.generated';
import {isIraqiB2Core} from './b2Scope';
import {lessonDialoguePairs, type LessonDialoguePair} from '../lessonDialoguePairs';

/** Every B2 sentence is practised on its own; the continuous scene is shown beside it, not instead of it. */
export function iraqiB2LessonRoomPairs(lesson: Pick<IraqiLesson,'id'|'sentences'|'dialogue'>): LessonDialoguePair[] {
  if(!isIraqiB2Core(lesson.id)) return lessonDialoguePairs(lesson.sentences,lesson.dialogue.map(l=>({text:l.ar,fa:l.fa})));
  return lesson.sentences.map(s=>{
    const learner={text:s.ar,fa:s.fa};
    return {sentenceId:s.id,operator:{text:`كرّر: ${s.ar}`,fa:`تکرار کنید: ${s.fa}`},learner,learnerFirst:[learner,learner] as const,kind:'echo',section:'review'};
  });
}
export const iraqiB2RoomScene=(lesson: Pick<IraqiLesson,'id'|'dialogue'>)=>isIraqiB2Core(lesson.id)?lesson.dialogue.map(l=>({speaker:l.speaker,text:l.ar,fa:l.fa})):undefined;
export const iraqiB2Production=(id:string)=>isIraqiB2Core(id)?IRAQI_B2_PRODUCTION[id]:undefined;
export const iraqiB2Skills=(id:string)=>isIraqiB2Core(id)?IRAQI_B2_SKILLS[id]:undefined;
