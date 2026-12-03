import type { ArabicLesson } from './content';
import { ARABIC_C1_PART1 } from './c1Part1';
import { ARABIC_C1_PART2 } from './c1Part2';

/** The Emirati C1 inventory is asserted at import time: 14 lessons, 8 glossed sentences, an authored scene. */
export const ARABIC_C1_LESSONS: ArabicLesson[] = [
  ...ARABIC_C1_PART1,
  ...ARABIC_C1_PART2,
].map((lesson, index) => {
  if (lesson.order !== index + 1) throw Error(`Arabic C1 order changed: ${lesson.id}`);
  if (lesson.sentences.length !== 8) throw Error(`Arabic C1 sentence count changed: ${lesson.id}`);
  lesson.sentences.forEach((sentence, at) => {
    if (!sentence.id.endsWith(`-s${at + 1}`)) throw Error(`Arabic C1 sentence id changed: ${lesson.id}`);
    if (!sentence.pronunciation || !sentence.vocabulary.length) throw Error(`Arabic C1 sentence lost its gloss: ${sentence.id}`);
  });
  if (lesson.dialogue.length < 4) throw Error(`Arabic C1 scene changed: ${lesson.id}`);
  return lesson;
});
