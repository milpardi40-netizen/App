import type { IraqiLesson } from './content';
import { IRAQI_A1_PART1 } from './a1Part1';
import { IRAQI_A1_PART2 } from './a1Part2';

export const IRAQI_A1_LESSONS: IraqiLesson[] = [
  ...IRAQI_A1_PART1,
  ...IRAQI_A1_PART2,
].sort((a, b) => a.order - b.order);
