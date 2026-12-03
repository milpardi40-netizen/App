import type {ArabicLesson} from './content';
import {ARABIC_A2_SKILLS, ARABIC_A2_PRODUCTION} from './a2Sequenced.generated';
import {isArabicA2Core} from './a2Scope';
import {lessonDialoguePairs, type LessonDialoguePair} from '../lessonDialoguePairs';

/** Every A2 sentence is practised on its own; the continuous scene is shown beside it, not instead of it. */
export function arabicA2LessonRoomPairs(lesson: Pick<ArabicLesson,'id'|'sentences'|'dialogue'>): LessonDialoguePair[] {
  if(!isArabicA2Core(lesson.id)) return lessonDialoguePairs(lesson.sentences,lesson.dialogue.map(l=>({text:l.ar,fa:l.fa})));
  return lesson.sentences.map(s=>{
    const learner={text:s.ar,fa:s.fa};
    return {sentenceId:s.id,operator:{text:`كَرِّرْ: ${s.ar}`,fa:`تکرار کنید: ${s.fa}`},learner,learnerFirst:[learner,learner] as const,kind:'echo',section:'review'};
  });
}
export const arabicA2RoomScene=(lesson: Pick<ArabicLesson,'id'|'dialogue'>)=>isArabicA2Core(lesson.id)?lesson.dialogue.map(l=>({speaker:l.speaker,text:l.ar,fa:l.fa})):undefined;
export const arabicA2Production=(id:string)=>isArabicA2Core(id)?ARABIC_A2_PRODUCTION[id]:undefined;
export const arabicA2Skills=(id:string)=>isArabicA2Core(id)?ARABIC_A2_SKILLS[id]:undefined;
