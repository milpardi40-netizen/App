import type { IraqiLesson } from './content';
import { IRAQI_C1_PART1 } from './c1Part1';
import { IRAQI_C1_PART2 } from './c1Part2';

export const IRAQI_C1_LESSONS: IraqiLesson[] = [
  ...IRAQI_C1_PART1,
  ...IRAQI_C1_PART2,
].sort((a, b) => a.order - b.order);
