import type { IraqiLesson } from './content';
import { IRAQI_B2_PART1 } from './b2Part1';
import { IRAQI_B2_PART2 } from './b2Part2';

export const IRAQI_B2_LESSONS: IraqiLesson[] = [
  ...IRAQI_B2_PART1,
  ...IRAQI_B2_PART2,
].sort((a, b) => a.order - b.order);
