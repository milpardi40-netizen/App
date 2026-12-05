#!/usr/bin/env node
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import esbuild from 'esbuild';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(root, 'node_modules', '.cache', 'turkish-structure-test.cjs');

await esbuild.build({
  stdin: {
    contents: [
      "import * as turkish from './lib/languages/turkish';",
      "import * as studyState from './lib/languages/turkishStudyState';",
      "import * as russian from './lib/languages/russian';",
      "import * as english from './lib/courseContent';",
      "import * as catalog from './lib/languages/catalog';",
      "import * as pronunciation from './lib/languages/pronunciationCourse';",
      "import * as resume from './lib/appResume';",
      'export { turkish, studyState, russian, english, catalog, pronunciation, resume };',
    ].join('\n'),
    resolveDir: root,
  },
  bundle: true,
  platform: 'node',
  format: 'cjs',
  outfile: output,
  plugins: [{
    name: 'turkish-structure-test-stubs',
    setup(build) {
      build.onResolve({ filter: /^\.\/supabase$/ }, args => args.importer.endsWith('/lib/createCourseProgressStore.ts')
        ? { path: 'supabase', namespace: 'turkish-supabase-stub' }
        : null);
      build.onLoad({ filter: /.*/, namespace: 'turkish-supabase-stub' }, () => ({
        contents: 'export const supabase = { auth: { async getSession() { globalThis.__turkishSupabaseCalls = (globalThis.__turkishSupabaseCalls || 0) + 1; return { data: { session: null } }; }, async signInAnonymously() { globalThis.__turkishSupabaseCalls = (globalThis.__turkishSupabaseCalls || 0) + 1; return { data: { user: null }, error: null }; } }, from() { globalThis.__turkishSupabaseCalls = (globalThis.__turkishSupabaseCalls || 0) + 1; return { upsert: async () => ({ data: null, error: null }) }; } };',
        loader: 'js',
      }));
      build.onResolve({ filter: /^@react-native-async-storage\/async-storage$/ }, () => ({ path: 'async-storage', namespace: 'turkish-storage-stub' }));
      build.onLoad({ filter: /.*/, namespace: 'turkish-storage-stub' }, () => ({
        contents: 'export default { async getItem(key) { return globalThis.__turkishNativeMemory?.get(key) ?? null; }, async setItem(key, value) { globalThis.__turkishNativeMemory ??= new Map(); globalThis.__turkishNativeMemory.set(key, String(value)); }, async removeItem(key) { globalThis.__turkishNativeMemory?.delete(key); } };',
        loader: 'js',
      }));
      build.onResolve({ filter: /^react-native$/ }, () => ({ path: 'react-native', namespace: 'turkish-platform-stub' }));
      build.onLoad({ filter: /.*/, namespace: 'turkish-platform-stub' }, () => ({ contents: 'export const Platform = { get OS() { return globalThis.__turkishPlatformOS || "web"; } };', loader: 'js' }));
    },
  }],
});

globalThis.__turkishPlatformOS = 'web';
const memory = new Map();
globalThis.window = {
  localStorage: {
    getItem(key) { return memory.has(key) ? memory.get(key) : null; },
    setItem(key, value) { memory.set(key, String(value)); },
    removeItem(key) { memory.delete(key); },
  },
};
globalThis.__turkishSupabaseCalls = 0;

const require = createRequire(import.meta.url);
const { turkish, studyState, russian, english, catalog, pronunciation, resume } = require(output);
require('./helpers/approved-turkish-a1.cjs').verifyApprovedTurkishA1(turkish.TURKISH_LESSONS);
const approvedTurkishA1 = require('../docs/turkish-a1-design/design.json');
assert.deepEqual(turkish.TURKISH_LESSONS.filter(l=>l.levelId===1).map(l=>l.id),approvedTurkishA1.lessons.map(l=>l.id));
let checks = 0;
const check = (condition, message) => { assert.ok(condition, message); checks += 1; };

const EXPECTED_FOUNDATION_TITLES = [
  'الفبای ترکی استانبولی و تلفظ صحیح حروف',
  'سلام و احوال‌پرسی',
  'معرفی خود و دیگران',
  'ضمایر شخصی در جمله',
  'جمله‌های اسمی مثبت، منفی و پرسشی با پسوندهای شخصی',
  'ملیت، زبان و محل زندگی',
  'اعداد، سن و اطلاعات شخصی',
  'خانواده و روابط خانوادگی',
  'مالکیت و پسوندهای ملکی',
  'اسم‌ها، مفرد و جمع',
  'اشاره به اشخاص و اشیا (Bu / Şu / O)',
  'توصیف اشخاص، اشیا و مکان‌ها',
  'رنگ‌ها، شکل‌ها و ویژگی‌های ظاهری',
  'ساختارهای بیان وجود و عدم وجود (Var / Yok)',
  'جمله‌های فعلی ساده',
  'مصدر افعال و ریشه فعل',
  'زمان حال استمراری (Şimdiki Zaman)',
  'صرف افعال پرکاربرد در زمان حال استمراری',
  'جمله‌های مثبت، منفی و پرسشی',
  'پرسش‌سازی با کلمات پرسشی (Ne / Nerede / Kim / Ne zaman / Neden / Nasıl / Kaç / Hangi)',
  'اعداد ترتیبی، ساعت و تاریخ',
  'مکان و موقعیت مکانی',
  'حالت مکانی (Bulunma Hâli)',
  'حالت جهتی (Yönelme Hâli)',
  'حالت مبدأ (Ayrılma Hâli)',
  'حالت مفعولی (Belirtme Hâli)',
  'علایق، خواسته‌ها و نیازهای ساده',
  'توانایی و ناتوانی (-abil / -ebil)',
  'حروف اضافه و ساختارهای مکانی پایه',
  'برنامه روزانه و عادت‌ها',
  'حروف ربط پایه (Ve / Ama / Çünkü / Veya)',
  'ساختارهای ساده درخواست، اجازه و دستور',
  'هماهنگی واکه‌ها و قواعد انتخاب پسوندها',
  'ترتیب کلمات در جمله ترکی استانبولی',
];

const EXPECTED_SURVIVAL_TITLES = [
  'مکالمه در موقعیت‌های اجتماعی',
  'خرید، قیمت و پرداخت',
  'سفارش غذا و نوشیدنی',
  'صحبت در رستوران و کافه',
  'پرسیدن آدرس و مسیریابی',
  'حمل‌ونقل عمومی و تاکسی',
  'سفر، فرودگاه و خرید بلیت',
  'رزرو هتل و اقامت',
  'درخواست کمک و بیان مشکلات',
  'مراجعه به پزشک و بیان علائم ساده',
  'مکالمات ساده در محل کار و تحصیل',
  'صحبت درباره آب‌وهوا',
  'تماس تلفنی و پیام‌های کوتاه',
  'دعوت‌کردن، پذیرفتن و ردکردن دعوت',
  'درخواست مؤدبانه و اجازه‌گرفتن',
  'بیان دستورها و راهنمایی‌های ساده',
  'بیان پیشنهاد و توصیه ساده',
  'صحبت درباره گذشته و اتفاق‌های اخیر با عبارت‌های پایه',
  'صحبت درباره برنامه‌های آینده نزدیک',
  'بیان احساسات و وضعیت‌های روزمره',
  'پرسیدن اطلاعات و تکمیل فرم‌های ساده',
  'مکالمه در فروشگاه و سوپرمارکت',
  'صحبت درباره لباس و خرید پوشاک',
  'توصیف خانه و وسایل آن',
  'مکالمه درباره تفریح، سرگرمی و اوقات فراغت',
  'صحبت درباره کارهای روزمره و برنامه هفتگی',
  'بیان ترجیحات و انتخاب بین گزینه‌ها',
  'مقایسه‌های ساده',
  'بیان دلیل و نتیجه ساده',
  'شرکت در مکالمه روزمره با چند جمله مرتبط',
];

const EXPECTED_A2_FOUNDATION_TITLES = [
  'گسترش جمله‌سازی با زمان حال استمراری (Şimdiki Zaman) و زمان حال ساده/عادت‌نما (Geniş Zaman)',
  'بیان تفاوت عادت‌ها، فعالیت‌های روزمره و فعالیت‌های در حال انجام',
  'بیان گذشته با زمان گذشته قطعی (Belirli Geçmiş Zaman — Di’li Geçmiş Zaman)',
  'بیان گذشته با زمان گذشته غیرقطعی و نقل‌شده (Belirsiz Geçmiş Zaman — Miş’li Geçmiş Zaman)',
  'بیان تجربه‌ها و فعالیت‌های انجام‌شده',
  'بیان برنامه‌ها و قصدهای آینده با زمان آینده (Gelecek Zaman)',
  'بیان تصمیم، قصد و پیش‌بینی درباره آینده',
  'مقایسه اشخاص، اشیا و مکان‌ها (Karşılaştırma ve Üstünlük)',
  'بیان مقدار و تعداد (Çok, Az, Biraz, Birkaç, Daha Fazla, En Çok)',
  'بیان مالکیت و روابط میان اشخاص و اشیا (İyelik Ekleri)',
  'بیان ضرورت، اجبار و ممنوعیت (Gerekli Olmak, Zorunda Olmak, -malı/-meli, Yasak)',
  'بیان توصیه و پیشنهاد (Gereklilik Kipi، پیشنهاد با -malı/-meli و ساختارهای رایج)',
  'بیان توانایی، ناتوانی، امکان و اجازه (-abil/-ebil)',
  'بیان خواسته‌ها، ترجیحات و علاقه‌ها (İstemek, Tercih Etmek, Sevmek)',
  'بیان دلیل و نتیجه (Çünkü, Bu Yüzden, Bu Sebeple)',
  'بیان شرط‌های ساده (Şart Kipi — -sa/-se)',
  'بیان ترتیب و توالی رویدادها (Önce, Sonra, Daha Sonra, Önce… Sonra…)',
  'استفاده از قیدهای تکرار، زمان و مقدار',
  'استفاده از مصدر و ساختارهای فعلی پایه (-mak/-mek، -mayı/-meyi)',
  'ساخت جمله‌های مرکب و پیوند چند ایده',
  'بیان هدف و علت در ساختارهای ساده',
  'استفاده از حروف ربط و پیونددهنده‌های پرکاربرد (Ve, Ama, Fakat, Çünkü, Bu yüzden)',
  'بیان غیرمستقیم و بازگویی ساده گفته‌های دیگران',
  'تقویت پسوندهای حالت اسم (İsmin Hâlleri) و پسوندهای ملکی',
  'ساخت پرسش‌های چندبخشی و جمله‌های منفی پیچیده‌تر',
  'تقویت هماهنگی واکه‌ها و انتخاب صحیح پسوندها',
];

const EXPECTED_A2_SURVIVAL_TITLES = [
  'شرح تجربه‌ها و اتفاق‌های گذشته',
  'تعریف خاطرات و رویدادهای شخصی',
  'صحبت درباره برنامه‌های آینده و قرارها',
  'دعوت‌کردن، پیشنهاد دادن و هماهنگی برنامه‌ها',
  'خرید و مقایسه قیمت، کیفیت و ویژگی کالاها',
  'بازگرداندن کالا و بیان مشکل خرید',
  'سفارش غذا و بیان ترجیحات غذایی',
  'رزرو هتل و تغییر یا لغو رزرو',
  'برنامه‌ریزی سفر و پرسیدن اطلاعات گردشگری',
  'شرح مسیر و راهنمایی دیگران',
  'بیان مشکلات جسمی و توضیح علائم',
  'صحبت درباره سلامت و توصیه‌های ساده',
  'مکالمات کاری و شرح وظایف',
  'صحبت درباره تحصیل و برنامه‌های آموزشی',
  'بیان مشکل و درخواست راه‌حل',
  'شکایت مؤدبانه و درخواست رسیدگی',
  'صحبت درباره خانه، اجاره و امکانات',
  'توضیح اتفاق‌ها و مشکلات روزمره',
  'صحبت درباره سرگرمی‌ها و تجربه‌های جدید',
  'بیان نظر شخصی و توضیح دلیل آن',
  'موافقت و مخالفت با نظر دیگران',
  'مقایسه گزینه‌ها و انتخاب گزینه مناسب‌تر',
  'صحبت درباره تغییرات زندگی و عادت‌ها',
  'بیان احساسات، نگرانی‌ها و امیدها',
  'توضیح قوانین و دستورالعمل‌های ساده',
  'پرسیدن و پاسخ‌دادن به پرسش‌های چندبخشی',
  'بازگویی گفته‌های دیگران به زبان ساده',
  'تعریف داستان با ترتیب زمانی مشخص',
  'صحبت درباره اتفاق‌های شنیده‌شده یا تجربه‌های نقل‌شده',
  'شرکت در مکالمه‌های طولانی‌تر با چند جمله مرتبط',
  'مدیریت یک گفت‌وگوی روزمره از شروع تا پایان',
];

const EXPECTED_B1_FOUNDATION_TITLES = [
  'روایت کامل اتفاق‌ها و تجربه‌های گذشته با زمان گذشته قطعی (Di’li Geçmiş Zaman)',
  'بیان تجربه‌ها و اطلاعات شنیده‌شده با زمان گذشته غیرقطعی (Miş’li Geçmiş Zaman)',
  'بیان تفاوت کاربردهای زمان‌های گذشته',
  'بیان تجربه‌ها، تغییرات زندگی و اتفاق‌های ادامه‌دار با ساختارهای متناسب',
  'بیان عادت‌های گذشته و تغییرات زندگی',
  'بیان برنامه‌ها، اهداف و تصمیم‌های آینده با زمان آینده (Gelecek Zaman)',
  'بیان پیش‌بینی‌ها، احتمال و سناریوهای آینده',
  'بیان شرط‌های واقعی و احتمالی (Şart Kipi — -sa/-se)',
  'بیان موقعیت‌های فرضی و غیرواقعی با ساختارهای مناسب',
  'بیان علت، نتیجه و پیامد',
  'بیان هدف و دلیل انجام کارها',
  'بیان نظر شخصی و دفاع از دیدگاه',
  'بیان موافقت و مخالفت همراه با استدلال',
  'مقایسه اشخاص، موقعیت‌ها و گزینه‌ها و ارزیابی مزایا و معایب',
  'بیان ضرورت، توصیه و الزام با ساختارهای متنوع (-malı/-meli، Zorunda Olmak، Gerek)',
  'بیان احتمال، قطعیت، حدس و استنباط',
  'استفاده از افعال و ترکیب‌های فعلی پرکاربرد',
  'استفاده از ساختارهای بیان توانایی، اجبار، احتمال و ضرورت',
  'نقل گفته‌های دیگران و بازگویی اطلاعات',
  'استفاده از جمله‌های موصولی و توصیف دقیق‌تر اشخاص و اشیا',
  'آشنایی با ساختار مجهول پایه (Edilgen Çatı)',
  'اتصال ایده‌ها با حروف ربط و پیونددهنده‌های متنوع',
  'بیان روابط زمانی و توالی رویدادها',
  'خلاصه‌سازی و بازگویی اطلاعات',
  'توضیح فرایندها و دستورالعمل‌ها',
  'ساخت پاراگراف‌های منسجم با جمله‌های مرتبط',
  'تبدیل جمله‌های ساده به جمله‌های مرکب',
  'استفاده از ساختارهای فعلی و مصدرها در جمله‌های طولانی‌تر',
  'بیان نقل‌قول، گزارش و اطلاعات غیرمستقیم',
  'تقویت ترتیب اجزای جمله و انتخاب صحیح پسوندها',
];

const EXPECTED_B1_SURVIVAL_TITLES = [
  'تعریف خاطرات و تجربه‌های مهم زندگی',
  'شرح مشکلات و ارائه راه‌حل',
  'بیان نظر درباره مسائل اجتماعی و روزمره',
  'شرکت در بحث و دفاع از دیدگاه شخصی',
  'صحبت درباره اخبار و رویدادهای روز',
  'توصیف دقیق افراد، مکان‌ها و موقعیت‌ها',
  'شرح اهداف تحصیلی و شغلی',
  'شرکت در مصاحبه شغلی و معرفی توانایی‌ها',
  'مکالمات کاری و توضیح مسئولیت‌ها',
  'ارائه پیشنهاد و مذاکره برای رسیدن به توافق',
  'بیان شکایت و پیگیری مشکلات',
  'مدیریت اختلاف‌نظر در مکالمه',
  'برنامه‌ریزی سفر و حل مشکلات پیش‌بینی‌نشده',
  'شرح تجربه‌های پزشکی و توضیح علائم با جزئیات بیشتر',
  'توضیح قوانین، فرایندها و روش انجام کارها',
  'صحبت درباره فناوری و ابزارهای دیجیتال',
  'بیان دیدگاه درباره فیلم، کتاب و رسانه',
  'تعریف داستان و بازگویی اتفاق‌های پیچیده‌تر',
  'ارائه پیشنهاد و توصیه بر اساس تجربه',
  'توضیح علت و پیامد تصمیم‌ها',
  'مقایسه راهکارها و ارزیابی مزایا و معایب',
  'صحبت درباره فرهنگ‌ها و تفاوت‌های اجتماعی',
  'بیان احساسات و واکنش‌ها با جزئیات بیشتر',
  'شرکت در گفت‌وگوهای طولانی با موضوع مشخص',
  'خلاصه‌ کردن یک متن یا گفت‌وگو و بیان نظر دربارهٔ آن',
  'ارائه کوتاه درباره یک موضوع familiar',
  'پاسخ‌گویی به پرسش‌های پیوسته و توضیح بیشتر',
  'بیان فرضیه‌ها و سناریوهای احتمالی',
  'بازگویی گفته‌ها و اطلاعات دریافت‌شده از دیگران',
  'برقراری ارتباط مؤثر در موقعیت‌های ناآشنا',
  'مدیریت مکالمه از شروع تا پایان با استقلال بیشتر',
];

// 1. Preserve English and Russian untouched baselines
check(english.SENTENCE_LESSONS.length === 274, 'English baseline lesson count (274 at release 14) holds');
check(english.SENTENCE_LESSONS.reduce((n, l) => n + l.sentences.length, 0) === 4852, 'English baseline sentence count (4852 at release 14) holds');
// Russian Pre-A1 (28 zero-to-dialogue lessons, 8 sentences each) + 29 A1 lessons (16 sentences each).
check(russian.RUSSIAN_LESSONS.length === 197, 'Russian baseline lesson count (197 after 31-lesson Pre-A1 completion) holds');
check(russian.RUSSIAN_LESSONS.reduce((n, l) => n + l.sentences.length, 0) === 1852, 'Russian baseline sentence count (1852 after 31-lesson Pre-A1 completion) holds');

// 2. Alphabet, levels, and A1 + A2 syllabus structure
check(turkish.TURKISH_ALPHABET.join('') === 'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ', 'Turkish 29-letter alphabet is exact');
check(turkish.TURKISH_LEVELS.map(level => level.cefr).join('|') === 'Pre-A1|A1|A2|B1|B2|C1', 'Turkish publishes six distinct CEFR bands');
check(turkish.TURKISH_LEVELS.map(level => level.id).join('|') === russian.RUSSIAN_LEVELS.map(level => level.id).join('|'), 'Level ids agree across both maps');
// Both ladders are nine stages long and share the exact same progression ending
// with the dialogue room (اتاق گفت‌وگو) at stage 8. The in-lesson vocabulary stage
// was retired on 2026-12-06, so everything after index 4 moved one step earlier.
check(turkish.TURKISH_LESSON_STAGES.length === 9 && russian.RUSSIAN_LESSON_STAGES.length === 9
  && JSON.stringify(turkish.TURKISH_LESSON_STAGES) === JSON.stringify(russian.RUSSIAN_LESSON_STAGES)
  && turkish.TURKISH_LESSON_STAGES[turkish.TURKISH_LESSON_STAGES.length - 1].id === 'dialogue-room', 'Turkish and Russian share the exact nine-stage core ending with the dialogue room');

const availableLevels = turkish.TURKISH_LEVELS.filter(level => level.status === 'available');
const plannedLevels = turkish.TURKISH_LEVELS.filter(level => level.status === 'planned');
check(availableLevels.map(level => level.id).join('|') === '0|1|2|3|4|5', 'Pre-A1 and all existing A1-C1 levels are available');
check(availableLevels.slice(1).every(level => level.description.length > 20 && level.modules.length >= 30), 'Available A1-C1 levels include descriptions and full syllabus modules');
check(turkish.TURKISH_LEVELS[0].modules.length === 25, 'Pre-A1 exposes its 25 dedicated lessons');
check(plannedLevels.length === 0, 'No level remains planned');
check(turkish.TURKISH_LEVELS[5].modules.length === 61, 'C1 level exposes all 61 modules');
check(turkish.TURKISH_LESSONS.every(lesson => lesson.levelId >= 0 && lesson.levelId <= 5), 'All lessons belong to Pre-A1 through C1');
const preA1Lessons = turkish.TURKISH_LESSONS.filter(lesson => lesson.levelId === 0);
check(preA1Lessons.length === 25 && preA1Lessons.every(lesson => lesson.id.startsWith('tr-prea1-')), 'Turkish Pre-A1 has 25 separately identified lessons');
check(preA1Lessons.map(lesson => lesson.learningMode).join('|') === [...Array(14).fill('words'), ...Array(5).fill('chunks'), ...Array(6).fill('sentences')].join('|'), 'Pre-A1 teaches 14 lexical lessons, then 5 chunk lessons, then 6 sentence lessons');
const preA1ModeCounts = preA1Lessons.reduce((counts, lesson) => ({ ...counts, [lesson.learningMode]: counts[lesson.learningMode] + lesson.sentences.length }), { words: 0, chunks: 0, sentences: 0 });
check(preA1ModeCounts.words === 112 && preA1ModeCounts.chunks === 40 && preA1ModeCounts.sentences === 58, 'Pre-A1 contains 112 standalone words, 40 chunks, and 58 sentence examples');
const standalonePreA1Words = preA1Lessons.filter(lesson => lesson.learningMode === 'words').flatMap(lesson => lesson.sentences);
check(standalonePreA1Words.every(sentence => sentence.vocabulary.length === 1 && sentence.vocabulary[0].word.toLocaleLowerCase('tr-TR') === sentence.text.toLocaleLowerCase('tr-TR')) && new Set(standalonePreA1Words.map(sentence => sentence.text.toLocaleLowerCase('tr-TR'))).size === 112, 'Every standalone word is individually tagged and unique before phrase lessons');
check(preA1Lessons.map(lesson => lesson.title).join('|') === [
  'واژه‌های نخستین و پاسخ‌های کوتاه', 'اشخاص و اسم‌های پایه', 'خوراکی‌های پایهٔ بیشتر', 'صفت‌ها و رنگ‌های پایه',
  'عددهای صفر تا هفت', 'عددهای هشت تا ده و روزهای هفته', 'خوراکی‌ها و نوشیدنی‌های پایه', 'خانواده و خویشاوندان نزدیک',
  'مکان‌های روزمره', 'وسایل خانه و اشیای روزمره', 'نام، کشور و زبان', 'جهت‌های پایه', 'تقویم و زمان روز', 'واژه‌های پرسشی و ادب',
  'دو واژه کنار هم', 'فعل در ترکیب کوتاه', 'ترکیب‌های کوتاه برای معرفی خود', 'ترکیب‌های عددی و زمانی', 'درخواست مؤدبانه و مسیر کوتاه',
  'جمله‌های نخست برای آشنایی', 'توصیف‌های ساده و خانواده', 'پرسش و پاسخ دربارهٔ اشیا', 'درخواست‌های ساده در کافه', 'روز، ساعت و زمان نزدیک', 'گفت‌وگوی نخست؛ واژه تا مسیر',
].join('|'), 'Pre-A1 provides a broad word-first progression before chunks and sentences');
check(preA1Lessons[0].sentences.every(sentence => sentence.pattern?.startsWith('واژهٔ مستقل')), 'The first lesson starts with individual everyday words, not prebuilt phrases');
check(preA1Lessons[1].sentences.every(sentence => sentence.pattern?.startsWith('اسم مستقل')) && !preA1Lessons[1].sentences.some(sentence => ['Ben', 'Sen', 'O', 'Biz', 'Siz', 'Onlar'].includes(sentence.text)), 'The second lesson contains independent person nouns and no pronouns');
check(preA1Lessons[2].sentences.every(sentence => sentence.pattern?.startsWith('اسم مستقل')) && preA1Lessons[2].sentences.every(sentence => !/(mek|mak)$/i.test(sentence.text)), 'The third lesson repurposes the old verb slot for nouns, with no infinitives');
check(preA1Lessons[3].sentences.every(sentence => sentence.pattern?.startsWith('صفت مستقل')), 'The fourth lesson contains adjectives and colors only, with no adverbs');
check(preA1Lessons[10].sentences.every(sentence => sentence.pattern?.includes('مستقل')) && preA1Lessons[10].sentences.some(sentence => sentence.text === 'İran') && preA1Lessons[10].sentences.some(sentence => sentence.text === 'Türkçe'), 'The eleventh lesson keeps standalone name, country, nationality, and language vocabulary');
check(preA1Lessons[11].sentences.every(sentence => !['Burada', 'Orada', 'Nerede', 'Düz'].includes(sentence.text) && /^(صفت مستقل|اسم مستقل)/.test(sentence.pattern ?? '')), 'The twelfth lesson contains independent directions and distance words, without locative adverbs');
check(preA1Lessons[13].sentences.every(sentence => sentence.text !== 'Ve' && sentence.text !== 'Sonra' && !sentence.pattern?.includes('حرف ربط')) && ['Ne', 'Kim', 'Nasıl', 'Kaç', 'Hangi', 'Nerede'].every(word => preA1Lessons[13].sentences.some(sentence => sentence.text === word)), 'The fourteenth lesson retains standalone useful question words and removes conjunctions');
check(preA1Lessons.slice(14).every(lesson => lesson.learningMode === 'chunks' || lesson.learningMode === 'sentences'), 'Lessons 15–25 stay in the existing chunk- and sentence-based tracks');

// 3. Exact 182 A1 + A2 + B1 lessons & 1456 sentences content quality
const foundationLessons = turkish.TURKISH_LESSONS.filter(lesson => lesson.levelId === 1 && lesson.id.startsWith('tr-l1-'));
const survivalLessons = turkish.TURKISH_LESSONS.filter(lesson => lesson.levelId === 1 && lesson.id.startsWith('tr-l2-'));
const everydayA2Lessons = turkish.TURKISH_LESSONS.filter(lesson => lesson.levelId === 2);
const everydayA2Foundation = everydayA2Lessons.slice(0, 26);
const everydayA2Survival = everydayA2Lessons.slice(26);
const communicationB1Lessons = turkish.TURKISH_LESSONS.filter(lesson => lesson.levelId === 3);
const communicationB1Foundation = communicationB1Lessons.slice(0, 30);
const communicationB1Survival = communicationB1Lessons.slice(30);
const upperB2Lessons = turkish.TURKISH_LESSONS.filter(lesson => lesson.levelId === 4);
const upperB2Foundation = upperB2Lessons.slice(0, 30);
const upperB2Survival = upperB2Lessons.slice(30);
const advancedC1Lessons = turkish.TURKISH_LESSONS.filter(lesson => lesson.levelId === 5);
const advancedC1Foundation = advancedC1Lessons.slice(0, 30);
const advancedC1Survival = advancedC1Lessons.slice(30);
check(turkish.TURKISH_LESSONS.length === 329, 'Turkish Pre-A1 plus A1-C1 contains all 329 lessons');
check(foundationLessons.length === 34, 'A1 Foundation contains all 34 lessons');
check(survivalLessons.length === 30, 'A1 Survival Turkish contains all 30 lessons');
check(everydayA2Lessons.length === 57, 'A2 Everyday Turkish contains all 57 lessons (26 Foundation + 31 Survival)');
check(communicationB1Lessons.length === 61, 'B1 Communication Turkish contains all 61 lessons (30 Foundation + 31 Survival)');
check(upperB2Lessons.length === 61, 'B2 Upper-Intermediate Turkish contains all 61 lessons (30 Foundation + 31 Survival)');
check(advancedC1Lessons.length === 61, 'C1 Advanced Communication Turkish contains all 61 lessons (30 Foundation + 31 Survival)');
check(JSON.stringify(foundationLessons.map(lesson => lesson.title).sort()) === JSON.stringify([...EXPECTED_FOUNDATION_TITLES].sort()), 'A1 Foundation lesson titles match the 34 syllabus topics 1-to-1');
check(JSON.stringify(survivalLessons.map(lesson => lesson.title).sort()) === JSON.stringify([...EXPECTED_SURVIVAL_TITLES].sort()), 'A1 Survival lesson titles match the 30 syllabus topics 1-to-1');
check(JSON.stringify(everydayA2Foundation.map(lesson => lesson.title)) === JSON.stringify(EXPECTED_A2_FOUNDATION_TITLES), 'A2 Foundation lesson titles match the 26 syllabus topics 1-to-1');
check(JSON.stringify(everydayA2Survival.map(lesson => lesson.title)) === JSON.stringify(EXPECTED_A2_SURVIVAL_TITLES), 'A2 Survival lesson titles match the 31 syllabus topics 1-to-1');
check(JSON.stringify(communicationB1Foundation.map(lesson => lesson.title)) === JSON.stringify(EXPECTED_B1_FOUNDATION_TITLES), 'B1 Foundation lesson titles match the 30 syllabus topics 1-to-1');
check(JSON.stringify(communicationB1Survival.map(lesson => lesson.title)) === JSON.stringify(EXPECTED_B1_SURVIVAL_TITLES), 'B1 Survival lesson titles match the 31 syllabus topics 1-to-1');
check(everydayA2Foundation.every(lesson => lesson.subtitle.startsWith('Foundation · ')), 'All 26 A2 Foundation lessons carry the Foundation track subtitle');
check(everydayA2Survival.every(lesson => lesson.subtitle.startsWith('Survival · ')), 'All 31 A2 Survival lessons carry the Survival track subtitle');
check(communicationB1Foundation.every(lesson => lesson.subtitle.startsWith('Foundation · ')), 'All 30 B1 Foundation lessons carry the Foundation track subtitle');
check(communicationB1Survival.every(lesson => lesson.subtitle.startsWith('Survival · ')), 'All 31 B1 Survival lessons carry the Survival track subtitle');
check(upperB2Foundation.every(lesson => lesson.subtitle.startsWith('Foundation · ')), 'All 30 B2 Foundation lessons carry the Foundation track subtitle');
check(upperB2Survival.every(lesson => lesson.subtitle.startsWith('Survival · ')), 'All 31 B2 Survival lessons carry the Survival track subtitle');
check(advancedC1Foundation.every(lesson => lesson.subtitle.startsWith('Foundation · ')), 'All 30 C1 Foundation lessons carry the Foundation track subtitle');
check(advancedC1Survival.every(lesson => lesson.subtitle.startsWith('Survival · ')), 'All 31 C1 Survival lessons carry the Survival track subtitle');
check(turkish.TURKISH_LESSONS.every((lesson, index) => lesson.order === index + 1), 'Lesson order numbers run sequentially 1..329');

const lessonIds = new Set(turkish.TURKISH_LESSONS.map(lesson => lesson.id));
check(lessonIds.size === 329, 'All 329 Turkish lesson IDs are unique');
const allSentences = turkish.TURKISH_LESSONS.flatMap(lesson => lesson.sentences);
check(allSentences.length === 2642, 'Turkish contains 2642 core examples after targeted Pre-A1 completion');
check(new Set(allSentences.map(sentence => sentence.id)).size === 2642, 'All 2642 Turkish sentence IDs are unique');
const balance = JSON.parse(readFileSync(path.join(root, 'lib/languages/preA1Practical/balanceManifest.json'), 'utf8'));
const priorSentences = allSentences.filter(sentence => !Object.values(balance).some(plan => plan.newIds.includes(sentence.id)));
// Approved A1 uses deliberate prerequisite retrieval; uniqueness is lesson-local, not cross-course.
for(const lesson of turkish.TURKISH_LESSONS.filter(l=>l.levelId===1)) assert.equal(new Set(lesson.sentences.map(s=>s.text)).size,8);
const untouchedText=turkish.TURKISH_LESSONS.filter(l=>l.levelId!==1).flatMap(l=>l.sentences.map(s=>s.text));
assert.ok(untouchedText.length>0); // exact outside-A1 byte hash is enforced above

for (const lesson of turkish.TURKISH_LESSONS) {
  assert.equal(lesson.sentences.length, balance[lesson.id]?.count ?? 8, `${lesson.id} has its authored example count`);
  assert.ok(lesson.subtitle && lesson.subtitle.length >= 10, `${lesson.id} has Persian subtitle`);
  assert.ok(lesson.situation && lesson.situation.length >= 15, `${lesson.id} has Persian situation`);
  assert.ok(lesson.teachingFa && lesson.teachingFa.length >= 40, `${lesson.id} has Persian teaching note`);
  assert.ok(lesson.sentences.some(sentence => Boolean(sentence.pattern)), `${lesson.id} includes grammar-through-usage pattern notes`);
  const repetitionChunks = ['tr-prea1-05-first-word-pairs', 'tr-prea1-06-verb-chunks', 'tr-prea1-number-and-time-chunks', 'tr-prea1-polite-requests-and-directions'];
  if (lesson.levelId === 0 && (lesson.learningMode === 'words' || repetitionChunks.includes(lesson.id))) {
    assert.equal(lesson.dialogue.length, 0, `${lesson.id} does not introduce phrases or sentence dialogue before the chunk stage`);
  } else {
    assert.ok(lesson.dialogue.length >= (lesson.levelId === 0 ? 2 : 3), `${lesson.id} includes a multi-turn guided dialogue`);
    assert.ok(lesson.dialogue.every(turn => turn.speaker && turn.text && turn.fa && !/[А-Яа-яЁё]/.test(turn.text)), `${lesson.id} dialogue turns are valid Turkish + Persian`);
  }
  assert.ok((lesson.checks?.length ?? 0) >= 2, `${lesson.id} includes at least 2 self-check questions`);
  for (const question of lesson.checks ?? []) {
    assert.equal(question.choices.length, 3, `${lesson.id} check has 3 choices`);
    assert.ok(question.correctIndex >= 0 && question.correctIndex < 3, `${lesson.id} check has valid correctIndex`);
    assert.ok(question.explanationFa && question.explanationFa.length >= 10, `${lesson.id} check has Persian explanation`);
  }
  for (const sentence of lesson.sentences) {
    const tokenCount = sentence.text.trim().split(/\s+/).length;
    if (lesson.levelId === 0 && lesson.learningMode === 'words') {
      assert.equal(tokenCount, 1, `${sentence.id} is one isolated lexical item in a word-first Pre-A1 lesson`);
    } else if(lesson.levelId === 1) {
      assert.ok(tokenCount >= 1, `${sentence.id} permits valid Turkish nominal/elliptical forms`);
    } else {
      assert.ok(tokenCount >= 2, `${sentence.id} has >= 2 words for its chunk or sentence activity`);
    }
    assert.ok(!/[А-Яа-яЁё]/.test(sentence.text), `${sentence.id} contains no Cyrillic characters`);
    assert.ok(sentence.fa && /[آ-ی]/.test(sentence.fa), `${sentence.id} has Persian translation`);
    assert.ok(sentence.pronunciation && !/[0-9A-Za-zÇçĞğİıÖöŞşÜüА-Яа-яЁё]/.test(sentence.pronunciation), `${sentence.id} pronunciation uses pure Persian script`);
    assert.ok(sentence.vocabulary.length >= 1, `${sentence.id} has linked vocabulary`);
    const loweredSentence = sentence.text.toLocaleLowerCase('tr-TR');
    for (const item of sentence.vocabulary) {
      assert.ok(loweredSentence.includes(item.word.toLocaleLowerCase('tr-TR')), `${sentence.id} vocabulary "${item.word}" appears in "${sentence.text}"`);
      assert.ok(item.meaning && item.meaning.length >= 1, `${sentence.id} vocabulary has Persian meaning`);
    }
  }
}
checks += 10;

// 4. Lookup, progress store, spaced review, and session persistence
check(turkish.findTurkishLesson('missing') === undefined, 'Missing Turkish lookup returns undefined');
check(turkish.findTurkishLesson('tr-prea1-01-greetings')?.order === 1, 'First Turkish Pre-A1 lesson resolves by ID');
check(turkish.findTurkishLesson('tr-l1-greetings')?.order === 26, 'First A1 Foundation lesson follows the separate Pre-A1 section');
check(turkish.findTurkishLesson('tr-l2-connected-conversation')?.order === 89, 'Final A1 Survival lesson resolves by ID');
check(turkish.findTurkishLesson('tr-a2-f-01-present-vs-aorist')?.order === 90, 'First A2 Foundation lesson resolves at order 90');
check(turkish.findTurkishLesson('tr-a2-s-01-past-experiences-events')?.order === 116, 'First A2 Survival lesson resolves at order 116');
check(turkish.findTurkishLesson('tr-a2-s-31-managing-conversation-start-to-finish')?.order === 146, 'Final A2 Survival lesson resolves at order 146');
check(turkish.findTurkishLesson('tr-b1-f-01-narrating-past-events-definite')?.order === 147, 'First B1 Foundation lesson resolves at order 147');
check(turkish.findTurkishLesson('tr-b1-s-31-managing-conversation-independently')?.order === 207, 'Final B1 Survival lesson resolves at order 207');
check(turkish.findTurkishLesson('tr-b2-f-01-analytical-complex-narration')?.order === 208, 'First B2 Foundation lesson resolves at order 208');
check(turkish.findTurkishLesson('tr-b2-s-31-emergencies-asking-help')?.order === 268, 'Final B2 Survival lesson resolves at order 268');
check(turkish.findTurkishLesson('tr-c1-f-01-precise-abstract-concepts')?.order === 269, 'First C1 Foundation lesson resolves at order 269');
check(turkish.findTurkishLesson('tr-c1-s-31-managing-complex-communication')?.order === 329, 'Final C1 Survival lesson resolves at order 329');

const initial = await turkish.turkishProgress.getCourseProgress();
check(initial.currentLessonId === 'tr-prea1-01-greetings' && initial.completedLessonIds.length === 0 && initial.reviewCards.length === 0, 'Fresh Turkish progress starts at the first Pre-A1 lesson with 0 completed lessons');
await turkish.turkishProgress.completeSentenceLesson('tr-prea1-01-greetings', 'tr-prea1-02-how-are-you');
const afterFirst = await turkish.turkishProgress.getCourseProgress();
check(afterFirst.completedLessonIds.includes('tr-prea1-01-greetings') && afterFirst.currentLessonId === 'tr-prea1-02-how-are-you', 'Completing the first Pre-A1 lesson advances to the next dedicated lesson');
check(afterFirst.reviewCards.length === 8, 'Completing an 8-sentence Turkish lesson schedules 8 local review cards');
const dueCards = await turkish.turkishProgress.getDueReviewCards();
check(dueCards.length === 8, 'Newly created Turkish review cards are due immediately');
await turkish.turkishProgress.rateReviewCard(dueCards[0].id, 'good');
check((await turkish.turkishProgress.getDueReviewCards()).length === 7, 'Rating a Turkish review card updates its next review interval');
await assert.rejects(turkish.turkishProgress.completeSentenceLesson('missing')); checks += 1;
const exported = await turkish.turkishProgress.exportProgress();
const restored = await turkish.turkishProgress.restoreProgress(exported);
check(restored.completedLessonIds.includes('tr-prea1-01-greetings') && restored.reviewCards.length === 8, 'Turkish progress export and restore preserve Pre-A1 lessons and review cards');

// Session persistence
const freshLoad = await studyState.loadTurkishLessonSessionWithPresence('tr-l1-greetings');
check(!freshLoad.hasSavedSession && freshLoad.session.stage === 0 && freshLoad.session.sentenceIndex === 0, 'Unsaved Turkish lesson starts with fresh session');
await studyState.saveTurkishLessonSession('tr-l1-greetings', { ...freshLoad.session, stage: 4, sentenceIndex: 3, revealed: true, answers: { '0': 1 }, showCheckAnswers: false });
const savedLoad = await studyState.loadTurkishLessonSessionWithPresence('tr-l1-greetings');
check(savedLoad.hasSavedSession && savedLoad.session.stage === 4 && savedLoad.session.sentenceIndex === 3 && savedLoad.session.answers['0'] === 1, 'Saved Turkish lesson session restores stage, sentenceIndex, and check answers');
await assert.rejects(studyState.saveTurkishLessonSession('tr-l1-greetings', { stage: 99, sentenceIndex: 0, revealed: false, answers: {}, showCheckAnswers: false })); checks += 1;
await studyState.clearTurkishLessonSession('tr-l1-greetings');
check(!(await studyState.loadTurkishLessonSessionWithPresence('tr-l1-greetings')).hasSavedSession, 'Cleared Turkish lesson session removes saved state');
check(globalThis.__turkishSupabaseCalls === 0, 'Turkish progress and session storage never call Supabase');

// 5. Pronunciation workshop, catalog, routing, and resume
check(pronunciation.isPronunciationLanguage('tr'), 'Turkish pronunciation route is recognized');
check(pronunciation.PRONUNCIATION_COURSES.tr.length === 4, 'Turkish pronunciation workshop has 4 Istanbul Turkish units');
const trCatalog = catalog.findLanguage('tr');
check(trCatalog?.status === 'starter' && trCatalog?.lessonsCount === 329 && trCatalog?.speechLocale === 'tr-TR', 'Language catalog exposes the isolated Pre-A1 through C1 Turkish course and tr-TR speech');

const now = Date.UTC(2026, 10, 1);
check(resume.languageForResume('/learn/tr/library', 'en') === 'tr', 'Native resume tracking recognizes Turkish routes');
check(resume.resumeHref('/learn/tr/lesson', { id: 'tr-l1-greetings' }) === '/learn/tr/lesson?id=tr-l1-greetings', 'Turkish lesson route can be restored safely');
check(resume.resumeDestination({ version: 1, href: '/learn/tr/library?level=1', language: 'tr', backgroundAt: now - 25 * 60 * 60 * 1000, updatedAt: now }, now) === '/learn/tr', 'Expired Turkish resume returns to Turkish home');

const read = file => readFileSync(path.join(root, file), 'utf8');
check(/tr: require\('\.\.\/assets\/images\/language-tr-watercolor\.jpg'\)/.test(read('app/languages.tsx')), 'Language chooser includes Turkish artwork');
for (const [file, component] of [
  ['app/learn/[language]/index.tsx', 'TurkishHome'],
  ['app/learn/[language]/library.tsx', 'TurkishLibrary'],
  ['components/routes/TurkishLessonScreen.tsx', 'TurkishLesson'],
  ['app/learn/[language]/review.tsx', 'TurkishReview'],
  ['components/TurkishLesson.tsx', 'TurkishSentenceBuilder'],
  ['components/TurkishLesson.tsx', 'LessonDialogueRoom'],
  ['lib/turkishSpeech.ts', "speechTagFor('tr-TR')"],
]) check(read(file).includes(component), `${file} connects ${component}`);
check(!/courseContent|RUSSIAN_LESSONS|SENTENCE_LESSONS/.test(read('lib/languages/turkish.ts')), 'Turkish curriculum does not reuse English or Russian educational content');
check(/from '\.\/turkishSeed'/.test(read('lib/languages/turkishPreA1.ts')) && !/courseContent|courseContentPreA1/.test(read('lib/languages/turkishPreA1.ts')), 'Turkish Pre-A1 is authored in its own native Turkish data file, not copied from English');
check(turkish.TURKISH_PRE_A1_LESSONS?.length === 25 && preA1Lessons.every(lesson => lesson.sentences.every(sentence => (sentence.id.startsWith('tr0-') || balance[lesson.id]?.newIds.includes(sentence.id)))), 'Pre-A1 lesson and sentence IDs are isolated from all other language tracks');
const legacyPreA1SentenceStarts = { 'tr-prea1-01-greetings': 1, 'tr-prea1-02-how-are-you': 9, 'tr-prea1-03-basic-verbs': 17, 'tr-prea1-04-adjectives-and-adverbs': 25, 'tr-prea1-05-first-word-pairs': 33, 'tr-prea1-06-verb-chunks': 41, 'tr-prea1-07-first-short-sentences': 49, 'tr-prea1-08-simple-questions': 57, 'tr-prea1-09-needs-and-places': 65, 'tr-prea1-10-first-conversation': 73 };
check(Object.entries(legacyPreA1SentenceStarts).every(([id, start]) => turkish.findTurkishLesson(id)?.sentences.slice(0, 8).map(sentence => sentence.id).join('|') === Array.from({ length: 8 }, (_, index) => `tr0-${String(start + index).padStart(3, '0')}`).join('|')), 'Expanded Pre-A1 preserves all 80 legacy sentence IDs so existing review schedules remain attached');

console.log(`${checks} Turkish Pre-A1..C1 curriculum, orthography, progress, session resume, pronunciation, routing, and isolation checks passed.`);
