import { IRAQI_B2_CONTENT } from './b2Sequenced.generated';
import type { IraqiLesson } from './content';
import { IRAQI_B2_PART1 } from './b2Part1';
import { IRAQI_B2_PART2 } from './b2Part2';

export const IRAQI_B2_LESSONS: IraqiLesson[] = [
  ...IRAQI_B2_PART1,
  ...IRAQI_B2_PART2,
].map(lesson => {
  const content = IRAQI_B2_CONTENT[lesson.id];
  if (!content || lesson.sentences.length !== 8 || lesson.sentences.some((s, i) => s.id !== content.sentences[i].id) || lesson.dialogue.length !== content.dialogue.length) throw Error(`Iraqi B2 stable inventory changed: ${lesson.id}`);
  return { ...lesson, ...content };
}).sort((a, b) => a.order - b.order);
