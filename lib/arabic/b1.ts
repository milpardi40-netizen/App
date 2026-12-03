import { ARABIC_B1_CONTENT } from './b1Sequenced.generated';
import type { ArabicLesson } from './content';
import { ARABIC_B1_PART1 } from './b1Part1';
import { ARABIC_B1_PART2 } from './b1Part2';

export const ARABIC_B1_LESSONS: ArabicLesson[] = [
  ...ARABIC_B1_PART1,
  ...ARABIC_B1_PART2,
].map(lesson => {
  const content = ARABIC_B1_CONTENT[lesson.id];
  if (!content || lesson.sentences.length !== 8 || lesson.sentences.some((s, i) => s.id !== content.sentences[i].id) || lesson.dialogue.length !== content.dialogue.length) throw Error(`Arabic B1 stable inventory changed: ${lesson.id}`);
  return { ...lesson, ...content };
}).sort((a, b) => a.order - b.order);
