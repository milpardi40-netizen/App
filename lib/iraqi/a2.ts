import type { IraqiLesson } from './content';
import { IRAQI_A2_PART1 } from './a2Part1';
import { IRAQI_A2_PART2 } from './a2Part2';

export const IRAQI_A2_LESSONS: IraqiLesson[] = [
  ...IRAQI_A2_PART1,
  ...IRAQI_A2_PART2,
].sort((a, b) => a.order - b.order);
