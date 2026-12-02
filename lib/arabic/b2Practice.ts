import type {ArabicLesson} from './content';
import {ARABIC_B2_SKILLS, ARABIC_B2_PRODUCTION} from './b2Sequenced.generated';
import {isArabicB2Core} from './b2Scope';
import {lessonDialoguePairs, type LessonDialoguePair} from '../lessonDialoguePairs';

/** Every B2 sentence is practised on its own; the continuous scene is shown beside it, not instead of it. */
export function arabicB2LessonRoomPairs(lesson: Pick<ArabicLesson,'id'|'sentences'|'dialogue'>): LessonDialoguePair[] {
  if(!isArabicB2Core(lesson.id)) return lessonDialoguePairs(lesson.sentences,lesson.dialogue.map(l=>({text:l.ar,fa:l.fa})));
  return lesson.sentences.map(s=>{
    const learner={text:s.ar,fa:s.fa};
    return {sentenceId:s.id,operator:{text:`كَرِّرْ: ${s.ar}`,fa:`تکرار کنید: ${s.fa}`},learner,learnerFirst:[learner,learner] as const,kind:'echo',section:'review'};
  });
}
export const arabicB2RoomScene=(lesson: Pick<ArabicLesson,'id'|'dialogue'>)=>isArabicB2Core(lesson.id)?lesson.dialogue.map(l=>({speaker:l.speaker,text:l.ar,fa:l.fa})):undefined;
export const arabicB2Production=(id:string)=>isArabicB2Core(id)?ARABIC_B2_PRODUCTION[id]:undefined;
export const arabicB2Skills=(id:string)=>isArabicB2Core(id)?ARABIC_B2_SKILLS[id]:undefined;
