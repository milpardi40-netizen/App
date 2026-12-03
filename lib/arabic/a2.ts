import {ARABIC_A2_CONTENT} from './a2Sequenced.generated';
import type { ArabicLesson } from './content';
import { ARABIC_A2_PART1 } from './a2Part1';
import { ARABIC_A2_PART2 } from './a2Part2';

export const ARABIC_A2_LESSONS: ArabicLesson[] = [
  ...ARABIC_A2_PART1,
  ...ARABIC_A2_PART2,
].map(lesson => {
  const content=ARABIC_A2_CONTENT[lesson.id];
  if(!content || lesson.sentences.length!==8 || lesson.sentences.some((s,i)=>s.id!==content.sentences[i].id) || lesson.dialogue.length!==content.dialogue.length) throw Error(`Arabic A2 stable inventory changed: ${lesson.id}`);
  return {...lesson,...content};
}).sort((a,b)=>a.order-b.order);
