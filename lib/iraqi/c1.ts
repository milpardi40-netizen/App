import type { IraqiLesson } from './content';
import { IRAQI_C1_PART1 } from './c1Part1';
import { IRAQI_C1_PART2 } from './c1Part2';

/** C1 is the first level whose inventory is authored sentence by sentence, so the shape is asserted here. */
export const IRAQI_C1_LESSONS: IraqiLesson[] = [
  ...IRAQI_C1_PART1,
  ...IRAQI_C1_PART2,
].map((lesson, index) => {
  if (lesson.order !== index + 1) throw Error(`Iraqi C1 order changed: ${lesson.id}`);
  if (lesson.sentences.length !== 8) throw Error(`Iraqi C1 sentence count changed: ${lesson.id}`);
  lesson.sentences.forEach((sentence, at) => {
    if (!sentence.id.endsWith(`-s${at + 1}`)) throw Error(`Iraqi C1 sentence id changed: ${lesson.id}`);
    if (!sentence.pronunciation || !sentence.vocabulary.length) throw Error(`Iraqi C1 sentence lost its gloss: ${sentence.id}`);
  });
  if (lesson.dialogue.length !== 4) throw Error(`Iraqi C1 scene changed: ${lesson.id}`);
  if (!lesson.dialogue.every(turn => turn.pronunciation)) throw Error(`Iraqi C1 scene lost its reading aid: ${lesson.id}`);
  return lesson;
});
