import type {ArabicLesson} from './content';
import {ARABIC_B1_SKILLS, ARABIC_B1_PRODUCTION} from './b1Sequenced.generated';
import {isArabicB1Core} from './b1Scope';
import {lessonDialoguePairs, type LessonDialoguePair} from '../lessonDialoguePairs';

/** Every B1 sentence is practised on its own; the continuous scene is shown beside it, not instead of it. */
export function arabicB1LessonRoomPairs(lesson: Pick<ArabicLesson,'id'|'sentences'|'dialogue'>): LessonDialoguePair[] {
  if(!isArabicB1Core(lesson.id)) return lessonDialoguePairs(lesson.sentences,lesson.dialogue.map(l=>({text:l.ar,fa:l.fa})));
  return lesson.sentences.map(s=>{
    const learner={text:s.ar,fa:s.fa};
    return {sentenceId:s.id,operator:{text:`كَرِّرْ: ${s.ar}`,fa:`تکرار کنید: ${s.fa}`},learner,learnerFirst:[learner,learner] as const,kind:'echo',section:'review'};
  });
}
export const arabicB1RoomScene=(lesson: Pick<ArabicLesson,'id'|'dialogue'>)=>isArabicB1Core(lesson.id)?lesson.dialogue.map(l=>({speaker:l.speaker,text:l.ar,fa:l.fa})):undefined;
export const arabicB1Production=(id:string)=>isArabicB1Core(id)?ARABIC_B1_PRODUCTION[id]:undefined;
export const arabicB1Skills=(id:string)=>isArabicB1Core(id)?ARABIC_B1_SKILLS[id]:undefined;
