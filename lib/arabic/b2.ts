import { ARABIC_B2_CONTENT } from './b2Sequenced.generated';
import type { ArabicLesson } from './content';
import { ARABIC_B2_PART1 } from './b2Part1';
import { ARABIC_B2_PART2 } from './b2Part2';

export const ARABIC_B2_LESSONS: ArabicLesson[] = [
  ...ARABIC_B2_PART1,
  ...ARABIC_B2_PART2,
].map(lesson => {
  const content = ARABIC_B2_CONTENT[lesson.id];
  if (!content || lesson.sentences.length !== 8 || lesson.sentences.some((s, i) => s.id !== content.sentences[i].id) || lesson.dialogue.length !== content.dialogue.length) throw Error(`Arabic B2 stable inventory changed: ${lesson.id}`);
  return { ...lesson, ...content };
}).sort((a, b) => a.order - b.order);
