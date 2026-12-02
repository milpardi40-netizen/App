import type { IraqiLesson } from './content';
import { IRAQI_B1_PART1 } from './b1Part1';
import { IRAQI_B1_PART2 } from './b1Part2';

export const IRAQI_B1_LESSONS: IraqiLesson[] = [
  ...IRAQI_B1_PART1,
  ...IRAQI_B1_PART2,
].sort((a, b) => a.order - b.order);
