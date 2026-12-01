import type { Skill } from '@/lib/englishSupplement/content';
import { IRAQI_PRE_A1_LESSONS } from './preA1';
import { IRAQI_A1_LESSONS } from './a1';
import { IRAQI_A2_LESSONS } from './a2';
import { IRAQI_B1_LESSONS } from './b1';
import { IRAQI_B2_LESSONS } from './b2';
import { IRAQI_C1_LESSONS } from './c1';

export type IraqiLevelId = 0 | 1 | 2 | 3 | 4 | 5;

export interface IraqiVocabularyItem {
  word: string;
  meaning: string;
  root?: string;
  core?: true;
}

export interface IraqiSentence {
  id: string;
  /** Full Iraqi (Baghdadi) sentence with light harakat for reading support — case endings do not exist in colloquial Iraqi, so glyphs only mark stem vowels. */
  ar: string;
  /** Optional plain unvowelled form if different from stripped harakat. */
  arPlain?: string;
  /** Persian translation. */
  fa: string;
  /** Persian phonetic transcription/transliteration. */
  pronunciation: string;
  /** Sentence grammar or structure pattern label. */
  pattern?: string;
  vocabulary: IraqiVocabularyItem[];
}

export interface IraqiDialogueLine {
  speaker: 'partner' | 'learner';
  name?: string;
  ar: string;
  fa: string;
  pronunciation?: string;
}

export interface IraqiCheck {
  id: string;
  skill: Skill;
  prompt: string;
  audio?: string;
  source?: string;
  options?: string[];
  answers: string[];
  explanation: string;
}

export interface IraqiLesson {
  id: string;
  levelId: IraqiLevelId;
  order: number;
  section?: 'foundation' | 'survival' | 'everyday' | 'fluency';
  title: string;
  subtitle: string;
  situation: string;
  teachingFa?: string;
  durationMinutes: number;
  sentences: IraqiSentence[];
  dialogue: IraqiDialogueLine[];
  checks?: IraqiCheck[];
  unitId?: string;
  unitTitle?: string;
  unitTitleAr?: string;
  goal?: string;
}

export interface IraqiLevel {
  id: IraqiLevelId;
  cefr: 'Pre-A1' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1';
  title: string;
  iraqiTitle: string;
  subtitle: string;
  accent: string;
  accentSoft: string;
}

export const IRAQI_LEVELS: readonly IraqiLevel[] = [
  {
    id: 0,
    cefr: 'Pre-A1',
    title: 'سطح ۰ · پیش‌نیاز و پایه‌های عراقی بغدادی',
    iraqiTitle: 'المستوى التمهيدي العراقي',
    subtitle: 'احوال‌پرسی بغدادی، معرفی کوتاه و الفبای گفتار عراقی برای زائر و مسافر',
    accent: '#0F766E',
    accentSoft: '#CCFBF1',
  },
  {
    id: 1,
    cefr: 'A1',
    title: 'سطح ۱ · ارتباط‌های روزمرهٔ بقا در عراق',
    iraqiTitle: 'المستوى المبتدئ الأول العراقي',
    subtitle: 'سفارش غذا و چدری، آدرس و مسیر، عددها، خرید در بازار بغداد و کربلا',
    accent: '#0284C7',
    accentSoft: '#E0F2FE',
  },
  {
    id: 2,
    cefr: 'A2',
    title: 'سطح ۲ · زندگی روزمره و کارهای واقعی در عراق',
    iraqiTitle: 'المستوى المبتدئ الثاني العراقي',
    subtitle: 'سفر و زیارت، هتل، پزشک، کار و فعل‌های ماضی و مضارع عراقی',
    accent: '#2563EB',
    accentSoft: '#DBEAFE',
  },
  {
    id: 3,
    cefr: 'B1',
    title: 'سطح ۳ · روانی و بیان نظر به عراقی',
    iraqiTitle: 'المستوى المتوسط الأول العراقي',
    subtitle: 'دلیل‌آوری، مقایسه، روایت سفر و گفت‌وگوی پیوسته با عراقی‌ها',
    accent: '#7C3AED',
    accentSoft: '#EDE9FE',
  },
  {
    id: 4,
    cefr: 'B2',
    title: 'سطح ۴ · مکالمهٔ دقیق و حرفه‌ای عراقی',
    iraqiTitle: 'المستوى المتوسط الثاني العراقي',
    subtitle: 'مناظره، تجارت ایران و عراق، رسانهٔ عراق و مکاتبات سازمانی',
    accent: '#B45309',
    accentSoft: '#FEF3C7',
  },
  {
    id: 5,
    cefr: 'C1',
    title: 'سطح ۵ · تسلط و ظرافت بیان عراقی-فصیح',
    iraqiTitle: 'المستوى المتقدم العراقي',
    subtitle: 'متون تخصصی عراق، اقناع، تحلیل رسانه و بیانی فصیح با رنگ بغداد',
    accent: '#BE123C',
    accentSoft: '#FFE4E6',
  },
] as const;

/**
 * Iraqi (Baghdadi) curriculum lessons — exclusive, not a translation of the Arabic track:
 * - Pre-A1 (levelId 0): 20 graded colloquial-first lessons across 10 modules
 * - A1 (levelId 1): 14 functional lessons across 5 units
 * - A2 (levelId 2): 14 intermediate lessons across 4 units (travel/ziyarah/work in Iraq)
 * - B1 (levelId 3): 14 independent lessons across 5 units
 * - B2 (levelId 4): 14 upper-intermediate analytical lessons across 4 units
 * - C1 (levelId 5): 14 advanced academic/executive/literary lessons across 5 units
 */
export const IRAQI_LESSONS: IraqiLesson[] = [
  ...IRAQI_PRE_A1_LESSONS,
  ...IRAQI_A1_LESSONS,
  ...IRAQI_A2_LESSONS,
  ...IRAQI_B1_LESSONS,
  ...IRAQI_B2_LESSONS,
  ...IRAQI_C1_LESSONS,
];

export function getIraqiLesson(id?: string): IraqiLesson | undefined {
  if (!id) return IRAQI_LESSONS[0];
  return IRAQI_LESSONS.find(lesson => lesson.id === id);
}

export function getIraqiLessonsByLevel(levelId: IraqiLevelId): IraqiLesson[] {
  return IRAQI_LESSONS
    .filter(lesson => lesson.levelId === levelId)
    .sort((a, b) => a.order - b.order);
}
