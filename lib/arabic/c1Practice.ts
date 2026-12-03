import type {ArabicLesson} from './content';
import {ARABIC_C1_SKILLS} from './c1Skills.generated';
import {ARABIC_C1_PRODUCTION} from './c1Production.generated';
import {isArabicC1Core} from './c1Scope';
import {lessonDialoguePairs, type LessonDialoguePair} from '../lessonDialoguePairs';

export function arabicC1LessonRoomPairs(lesson: Pick<ArabicLesson,'id'|'sentences'|'dialogue'>): LessonDialoguePair[] {
  if(!isArabicC1Core(lesson.id)) return lessonDialoguePairs(lesson.sentences,lesson.dialogue.map(l=>({text:l.ar,fa:l.fa})));
  return lesson.sentences.map(s=>{
    const learner={text:s.ar,fa:s.fa};
    return {sentenceId:s.id,operator:{text:`كرّر: ${s.ar}`,fa:`تکرار کنید: ${s.fa}`},learner,learnerFirst:[learner,learner] as const,kind:'echo',section:'review'};
  });
}
export const arabicC1RoomScene=(lesson: Pick<ArabicLesson,'id'|'dialogue'>)=>isArabicC1Core(lesson.id)?lesson.dialogue.map(l=>({speaker:l.speaker,text:l.ar,fa:l.fa})):undefined;
export const arabicC1Production=(id:string)=>isArabicC1Core(id)?ARABIC_C1_PRODUCTION[id]:undefined;
export const arabicC1Skills=(id:string)=>isArabicC1Core(id)?ARABIC_C1_SKILLS[id]:undefined;
