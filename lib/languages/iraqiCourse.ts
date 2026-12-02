/**
 * «عربی عراقی» — Iraqi Arabic starter course (v1, pilot).
 *
 * Authentic Baghdadi colloquial phrases chosen for a Persian-speaking visitor whose
 * trip is زیارت (نجف و کربلاء) and the surrounding practical situations: greeting,
 * introductions, numbers and prices, essential politeness, taxi/food/hotel, and a
 * pilgrimage scene. Sentences are written in common Iraqi orthography (ش/چ/گ used
 * as Iraqis write them: «چاي», «شگد», «شكو ماكو») with Persian translation,
 * approximate Persian-script transliteration, and one key vocabulary item each.
 *
 * This is an ORIGINAL course — not derived from the MSA Arabic corpus. Content is
 * machine-drafted and should be spot-checked by a native Iraqi speaker before it is
 * marketed as production-ready. More levels (A2+) will grow the same module.
 */
import type { CourseLevelId } from '../courseContent';
import type { LearningLesson } from './types';
import { createCourseProgressStore } from '../createCourseProgressStore';
import { createStarterSessions } from './starterSessions';

export type IraqiLesson = LearningLesson & { levelId: CourseLevelId; order: number; subtitle: string };

type SentenceSeed = { t: string; fa: string; pron: string; word: string; wordFa: string };
type CheckSeed = { promptFa: string; target: number; explanationFa: string };
type LessonSeed = {
  slug: string;
  levelId: CourseLevelId;
  title: string;
  subtitle: string;
  situation: string;
  teachingFa: string;
  minutes: number;
  sentences: SentenceSeed[];
  dialogue: number[];
  checks: CheckSeed[];
};

const s = (t: string, fa: string, pron: string, word: string, wordFa: string): SentenceSeed =>
  ({ t, fa, pron, word, wordFa });

const LESSON_SEEDS: LessonSeed[] = [
  {
    slug: 'pre-01-salam', levelId: 0, title: 'سلام و احوال‌پرسی', subtitle: 'نخستین برخورد',
    situation: 'نخستین برخورد با یک عراقی در خیابان، هتل یا مغازه.',
    teachingFa: '«شلونك؟» احوال‌پرسی غیررسمی است و برای زن «شلونچ؟» گفته می‌شود. «زين» در عراقی یعنی «خوب». صدای «چ» در عراقی خیلی رایج است (مثل «چاي»).',
    minutes: 8,
    sentences: [
      s('سلام عليكم!', 'سلام علیکم!', 'سَلام عَلَيْكُم', 'عليكم', 'بر شما'),
      s('وعليكم السلام!', 'وعلیکم السلام!', 'وَعَلَيْكُمُ السَّلام', 'وعليكم', 'و بر شما'),
      s('صباح الخير!', 'صبح بخیر!', 'صَباحْ الخَير', 'صباح', 'صبح'),
      s('شلونك؟', 'چطوری؟ (مذکر)', 'شِلوُنَك', 'شلون', 'چگونه/چطور'),
      s('شكو ماكو؟', 'چه خبر؟', 'شِكو ماكو', 'ماكو', 'نیست/خبری نیست'),
      s('زين، الحمد لله', 'خوبم، الحمدلله', 'زَيْن، الحَمْد لِلّه', 'زين', 'خوب'),
    ],
    dialogue: [0, 1, 3, 5, 4, 5],
    checks: [
      { promptFa: '«شلونك؟» یعنی چه؟', target: 3, explanationFa: 'شلونك یعنی «چطوری؟»؛ برای زن: «شلونچ؟»' },
      { promptFa: '«زين» یعنی چه؟', target: 5, explanationFa: '«زين» در عراقی یعنی خوب/بسیار خوب.' },
    ],
  },
  {
    slug: 'pre-02-introduce', levelId: 0, title: 'معرفی خودتان', subtitle: 'نام و ملیت',
    situation: 'در تاکسی یا حین زیارت، خودتان را به یک عراقی معرفی می‌کنید.',
    teachingFa: '«شنو» در عراقی یعنی «چه/چی»؛ پس «شنو اسمك؟» یعنی «اسمت چیه؟» و «منين» یعنی «از کجا».',
    minutes: 8,
    sentences: [
      s('شنو اسمك؟', 'اسمت چیست؟', 'شِنو اِسْمَك', 'شنو', 'چه/چی'),
      s('اسمي رضا', 'اسم من رضا است', 'اِسْمي رِضا', 'اسمي', 'اسم من'),
      s('أنا من إيران', 'من از ایران هستم', 'أنا مِن إيران', 'أنا', 'من'),
      s('منين أنت؟', 'اهل کجا هستی؟', 'مِنْيْن أَنْتَ', 'منين', 'از کجا'),
      s('أنا من النجف', 'من از نجف هستم', 'أنا مِن النَّجَف', 'النجف', 'نجف'),
      s('أهلين وسهلين!', 'خوش آمدید!', 'أهْلَين وسَهْلَين', 'أهلين', 'خوش آمدید'),
    ],
    dialogue: [0, 1, 3, 4, 2, 5],
    checks: [
      { promptFa: '«منين أنت؟» یعنی چه؟', target: 3, explanationFa: 'منين = از کجا؛ «أنت» = تو.' },
      { promptFa: '«شنو اسمك؟» کدام است؟', target: 0, explanationFa: 'شنو = چه/چی؛ اسمك = اسم تو.' },
    ],
  },
  {
    slug: 'pre-03-numbers', levelId: 0, title: 'اعداد و خرید', subtitle: 'مغازه و چانه‌زنی',
    situation: 'در مغازه یا بازار: اعداد، پرسیدن قیمت و واکنش به گرانی.',
    teachingFa: '«شگد» یعنی «چه‌قدر» و «واجد» یعنی «خیلی/زیاد». «واجد غالي!» یعنی «خیلی گرونه!»',
    minutes: 9,
    sentences: [
      s('واحد، اثنان، ثلاثة', 'یک، دو، سه', 'واحِد، اِثْنَيْن، ثَلاثة', 'واحد', 'یک'),
      s('أربعة، خمسة، ستة', 'چهار، پنج، شش', 'أَرْبَعة، خَمْسة، سِتّة', 'أربعة', 'چهار'),
      s('شگد سعره؟', 'قیمتش چقدر است؟', 'شِگَد سِعْرُه', 'شگد', 'چه‌قدر'),
      s('واجد غالي!', 'خیلی گران است!', 'واجِد غالي', 'واجد', 'خیلی/زیاد'),
      s('هذا رخيص', 'این ارزان است', 'هذا رَخيص', 'رخيص', 'ارزان'),
      s('أريد هذا', 'این را می‌خواهم', 'أُريد هذا', 'أريد', 'می‌خواهم'),
    ],
    dialogue: [5, 2, 3, 4, 5, 2],
    checks: [
      { promptFa: '«شگد سعره؟» یعنی چه؟', target: 2, explanationFa: 'شگد = چه‌قدر؛ سعره = قیمتش.' },
      { promptFa: '«واجد غالي» یعنی چه؟', target: 3, explanationFa: 'واجد = خیلی؛ غالي = گران.' },
    ],
  },
  {
    slug: 'pre-04-essentials', levelId: 0, title: 'عبارت‌های ضروری', subtitle: 'لطف، تشکر، نه‌گفتن مودبانه',
    situation: 'در هر موقعیت؛ وقتی چیزی می‌خواهید، تشکر می‌کنید یا مطمئن نیستید.',
    teachingFa: '«مشكور» کلمهٔ بسیار رایج عراقی برای «ممنون» است (به زن: «مشكورة»). «ماكو مشكلة» یعنی «مشکلی نیست».',
    minutes: 8,
    sentences: [
      s('مشكور!', 'دستت درد نکنه! (مذکر)', 'مَشْكور', 'مشكور', 'ممنون/سپاسگزار'),
      s('لو سمحت', 'لطفاً', 'لَو سَمَحْتَ', 'لو سمحت', 'اگر امکانش باشد'),
      s('ماكو مشكلة', 'مشکلی نیست', 'ماكو مُشْكِلة', 'ماكو', 'نیست'),
      s('إي، أكيد', 'بله، حتماً', 'إي، أَكيد', 'أكيد', 'حتماً'),
      s('لا أعرف', 'نمی‌دانم', 'لا أعْرِف', 'أعرف', 'می‌دانم'),
      s('شكراً هواية!', 'خیلی ممنون!', 'شُكْراً هَوايَة', 'هواية', 'خیلی/زیاد'),
    ],
    dialogue: [1, 0, 2, 3, 5, 4],
    checks: [
      { promptFa: '«ماكو مشكلة» یعنی چه؟', target: 2, explanationFa: 'ماكو = نیست؛ مشكلة = مشکل.' },
      { promptFa: '«شكراً هواية» یعنی چه؟', target: 5, explanationFa: 'هواية = خیلی؛ «خیلی ممنون».' },
    ],
  },
  {
    slug: 'a1-01-taxi', levelId: 1, title: 'تاکسی و مسیر', subtitle: 'رسیدن به مقصد',
    situation: 'از هتل یا حرم تا مقصد بعدی؛ در تاکسی به راننده می‌گویید کجا بروید.',
    teachingFa: '«وين» یعنی «کجا» و «هسه» یعنی «الان». «على اليمين» = سمت راست، «على اليسار» = سمت چپ.',
    minutes: 10,
    sentences: [
      s('أريد تاكسي', 'تاکسی می‌خواهم', 'أُريد تاكْسي', 'تاكسي', 'تاکسی'),
      s('وين الفندق؟', 'هتل کجاست؟', 'وِين الفُنْدُق', 'وين', 'کجا'),
      s('على اليمين', 'سمت راست', 'عَلى اليَمين', 'يمين', 'راست'),
      s('على اليسار', 'سمت چپ', 'عَلى اليَسار', 'يسار', 'چپ'),
      s('مستقيم، لو سمحت', 'مستقیم، لطفاً', 'مُسْتَقيم', 'مستقيم', 'مستقیم'),
      s('هسه وصلنا', 'الان رسیدیم', 'هَسَّه وَصَلْنا', 'هسه', 'الان'),
    ],
    dialogue: [0, 1, 4, 5, 2, 0],
    checks: [
      { promptFa: '«وين الفندق؟» یعنی چه؟', target: 1, explanationFa: 'وين = کجا؛ الفندق = هتل.' },
      { promptFa: '«هسه وصلنا» یعنی چه؟', target: 5, explanationFa: 'هسه = الان؛ وصلنا = رسیدیم.' },
    ],
  },
  {
    slug: 'a1-02-restaurant', levelId: 1, title: 'رستوران و غذا', subtitle: 'غذاهای عراقی',
    situation: 'در رستوران عراقی: سفارش غذا، خوراکی‌های معروف و حساب.',
    teachingFa: 'غذاهای عراقی: «مجبوس» برنج با گوشت، «سمك مسگوف» ماهی کبابی، «دلمة» برگ مو. «چاي» یعنی چای.',
    minutes: 11,
    sentences: [
      s('أريد آكل', 'می‌خواهم غذا بخورم', 'أُريد آكُل', 'آكل', 'می‌خورم'),
      s('هاي مجبوس', 'این مجبوس است', 'هاي مَجْبوس', 'مجبوس', 'مجبوس'),
      s('سمك مسگوف', 'ماهی کبابی', 'سَمَك مَسْگوف', 'مسگوف', 'کبابی'),
      s('چاي عراقي لو سمحت', 'چایی عراقی لطفاً', 'چاي عِراقي', 'چاي', 'چای'),
      s('القائمة لو سمحت', 'منو لطفاً', 'القائِمة لَو سَمَحْت', 'القائمة', 'منو'),
      s('الحساب لو سمحت', 'صورت‌حساب لطفاً', 'الحِساب لَو سَمَحْت', 'الحساب', 'صورت‌حساب'),
    ],
    dialogue: [0, 4, 1, 3, 5, 2],
    checks: [
      { promptFa: '«مسگوف» در عراقی یعنی چه؟', target: 2, explanationFa: 'سمك مسگوف = ماهی کبابی، غذای ملی عراق.' },
      { promptFa: '«الحساب لو سمحت» یعنی چه؟', target: 5, explanationFa: 'الحساب = صورت‌حساب؛ لو سمحت = لطفاً.' },
    ],
  },
  {
    slug: 'a1-03-hotel', levelId: 1, title: 'هتل و پذیرش', subtitle: 'رزرو و اتاق',
    situation: 'در پذیرش هتل: اعلام رزرو، پرسیدن قیمت و امکانات.',
    teachingFa: '«عندي حجز» یعنی «رزرو دارم». «شگد السعر؟» یعنی «قیمتش چقدره؟» و «لليلة» یعنی «برای یک شب».',
    minutes: 11,
    sentences: [
      s('عندي حجز', 'رزرو دارم', 'عِندي حَجْز', 'حجز', 'رزرو'),
      s('أريد غرفة لشخصين', 'اتاق دو نفره می‌خواهم', 'أُريد غُرفة لِشَخْصَين', 'غرفة', 'اتاق'),
      s('شگد السعر لليلة؟', 'قیمت هر شب چقدر است؟', 'شِگَد السِّعِر لِلَّيلة', 'ليلة', 'شب'),
      s('الواي فاي موجود؟', 'وای‌فای هست؟', 'الواي فاي مَوْجود', 'موجود', 'هست/موجود'),
      s('هذا جواز سفري', 'این پاسپورت من است', 'هذا جَواز سَفَري', 'جواز', 'پاسپورت'),
      s('أريد مفتاح الغرفة', 'کلید اتاق را می‌خواهم', 'أُريد مِفْتاح الغُرفة', 'مفتاح', 'کلید'),
    ],
    dialogue: [0, 1, 2, 3, 5, 4],
    checks: [
      { promptFa: '«عندي حجز» یعنی چه؟', target: 0, explanationFa: 'عندي = دارم؛ حجز = رزرو.' },
      { promptFa: '«شگد السعر لليلة؟» یعنی چه؟', target: 2, explanationFa: 'شگد = چقدر؛ السعر = قیمت؛ لليلة = برای یک شب.' },
    ],
  },
  {
    slug: 'a1-04-ziyarah', levelId: 1, title: 'زیارت؛ نجف و کربلاء', subtitle: 'زیارت مرقدها',
    situation: 'سفر زیارتی به نجف و کربلاء؛ دربارهٔ زیارت صحبت می‌کنید.',
    teachingFa: 'عراقی‌ها به زائران ایرانی بسیار خوش‌برخوردند. «المرقد» یعنی «حرم/مزار» و «نشوفك» یعنی «تو را می‌بینیم».',
    minutes: 12,
    sentences: [
      s('نريد نزور المرقد', 'می‌خواهیم حرم را زیارت کنیم', 'نُريد نَزور المَرقَد', 'المرقد', 'حرم/مزار'),
      s('النجف وكربلاء', 'نجف و کربلا', 'النَّجَف وكَرْبَلاء', 'النجف', 'نجف'),
      s('مرقد الإمام علي', 'حرم حضرت علی', 'مَرقَد الإمام عَلِيّ', 'مرقد', 'حرم'),
      s('شگد المسافة للنجف؟', 'فاصله تا نجف چقدر است؟', 'شِگَد المَسافة لِلنَّجَف', 'المسافة', 'فاصله'),
      s('بخاطرك!', 'با اجازه / خداحافظ (گوینده می‌رود)', 'بِخاطْرَك', 'بخاطرك', 'با اجازه/خاطر'),
      s('إن شاء الله نشوفك مرة ثانية', 'ان‌شاءالله دوباره می‌بینمت', 'إن شاء الله نَشوفَك مَرّة ثانِية', 'نشوف', 'می‌بینیم'),
    ],
    dialogue: [0, 1, 3, 4, 2, 5],
    checks: [
      { promptFa: '«نشوفك» یعنی چه؟', target: 5, explanationFa: 'نشوف = می‌بینیم؛ در عراقی به معنی «شما را می‌بینم» است.' },
      { promptFa: '«المرقد» یعنی چه؟', target: 0, explanationFa: 'المرقد = حرم/مزار؛ در زیارت نجف و کربلا پرتکرار است.' },
    ],
  },
];

function choicesFor(lesson: LessonSeed, target: number, count = 4): number[] {
  const wanted = [target];
  let offset = 1;
  while (wanted.length < count && offset < lesson.sentences.length) {
    const candidate = (target + offset) % lesson.sentences.length;
    if (!wanted.includes(candidate)) wanted.push(candidate);
    offset += 1;
  }
  return wanted;
}

function buildIraqiCourse() {
  const lessons: IraqiLesson[] = LESSON_SEEDS.map((seed, order) => {
    const lessonId = `iq-${seed.slug}`;
    const sentences = seed.sentences.map((item, index) => ({
      id: `${lessonId}-s${index + 1}`,
      text: item.t,
      fa: item.fa,
      pronunciation: item.pron,
      vocabulary: [{ word: item.word, meaning: item.wordFa }],
    }));
    return {
      id: lessonId,
      levelId: seed.levelId,
      order: order + 1,
      title: seed.title,
      subtitle: seed.subtitle,
      situation: seed.situation,
      teachingFa: seed.teachingFa,
      durationMinutes: seed.minutes,
      sentences,
      dialogue: seed.dialogue.map((index, turn) => ({
        speaker: turn % 2 ? 'من' : 'همراهِ عراقی',
        text: sentences[index].text,
        fa: sentences[index].fa,
      })),
      checks: seed.checks.map(check => {
        const options = choicesFor(seed, check.target).map(index => sentences[index].text);
        return {
          promptFa: check.promptFa,
          choices: options,
          correctIndex: options.indexOf(sentences[check.target].text),
          explanationFa: check.explanationFa,
        };
      }),
    };
  });
  const levelSeeds: Array<[CourseLevelId, string, string, string, string, 'available' | 'planned']> = [
    [0, 'Absolute Beginner', 'Pre-A1 · عراقی نخستین', 'نخستین سلام، اعداد، خرید و عبارت‌های ضروری', '#94a3b8', 'available'],
    [1, 'A1 · Foundation & Survival', 'A1 · کاربرد روزمره', 'تاکسی، رستوران، هتل و زیارت؛ فارسی‌زبان برای سفر عراق', '#27A1D6', 'available'],
    [2, 'A2 · Foundation & Survival', 'A2 · ارتباط پایه', 'در حال تدوین', '#19A88B', 'planned'],
    [3, 'B1 · Foundation & Survival', 'B1 · ارتباط مستقل', 'در حال تدوین', '#E4A436', 'planned'],
    [4, 'B2 · Foundation & Survival', 'B2 · ارتباط پیشرفته', 'در حال تدوین', '#9A68E8', 'planned'],
    [5, 'Advanced Communication', 'C1 · پیشرفته', 'در حال تدوین', '#D56788', 'planned'],
  ];
  const levels = levelSeeds.map(([id, title, cefr, description, color, status]) => ({
    id,
    title,
    cefr,
    description,
    color,
    modules: lessons.filter(lesson => lesson.levelId === id).map(lesson => lesson.title),
    status,
  }));
  const progress = createCourseProgressStore({
    key: 'sentence_course_progress_iq_starter_v1',
    lessons,
    cloudSync: false,
    recordEstimatedTime: false,
    markVocabularyOnCompletion: false,
  });
  return {
    id: 'iq' as const,
    name: 'عربی عراقی',
    native: 'العراقي',
    locale: 'ar-IQ',
    brand: 'IRAQI',
    lessons,
    levels,
    progress,
    sessions: createStarterSessions('iq', lessons),
    home: '/learn/iq',
  };
}

export const IRAQI_COURSE = buildIraqiCourse();
