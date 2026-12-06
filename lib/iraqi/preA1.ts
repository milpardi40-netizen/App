import { enrichIraqiPreA1 } from '../languages/preA1Practical/iraqi';
import type { IraqiLesson } from './content';
import { IRAQI_PRE_A1_PART1 } from './preA1Part1';
import { IRAQI_PRE_A1_PART2 } from './preA1Part2';

export const IRAQI_PRE_A1_LESSONS: IraqiLesson[] = [
  ...IRAQI_PRE_A1_PART1.map(enrichIraqiPreA1),
  ...IRAQI_PRE_A1_PART2.map(enrichIraqiPreA1),
].sort((a, b) => a.order - b.order);
