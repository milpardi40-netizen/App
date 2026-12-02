// Builds docs/iraqi-prea1-cefr/alignment.json from the live Iraqi Pre-A1 inventory.
const fs = require('fs');
const path = require('path');
const { buildSync } = require('esbuild');

const root = path.resolve(__dirname, '..');

function load(entry, name) {
  const bundle = buildSync({ entryPoints: [path.join(root, entry)], bundle: true, format: 'cjs', platform: 'node', write: false, logLevel: 'silent' });
  const mod = { exports: {} };
  new Function('module', 'exports', 'require', bundle.outputFiles[0].text)(mod, mod.exports, () => ({}));
  return mod.exports[name];
}

const strip = (value) => value.replace(/[\u064b-\u065f\u0670\u0640]/g, '');
const lessons = load('lib/iraqi/preA1.ts', 'IRAQI_PRE_A1_LESSONS').filter((lesson) => lesson.levelId === 0).sort((a, b) => a.order - b.order);
const at = (order) => lessons[order - 1].id;

const DESCRIPTORS = [
  { code: 'L.PRE.1', skill: 'listening', status: 'covered', orders: [1, 6, 7, 12, 13, 17, 18, 20],
    fa: 'درک پرسش‌ها و گفته‌های کوتاه و بسیار ساده به لهجهٔ عراقی، وقتی آهسته و روشن گفته شود و در صورت نیاز تکرار شود.',
    evidence: ['۴۰ آزمون شنیداری در ۲۰ درس؛ گزینه‌ها از جمله‌های همان درس ساخته می‌شوند', 'جمله‌های شنیداری ۱ تا ۶ واژه‌اند و پخش آهسته/عادی دارند'] },
  { code: 'R.PRE.1', skill: 'reading', status: 'covered', orders: [1, 3, 8, 9, 12, 13, 17, 19, 20],
    fa: 'شناختن واژه و عبارت نوشتهٔ عراقی و دریافتن معنای جملهٔ کوتاه با کمک ترجمه و آوانویسی.',
    evidence: ['۴۰ آزمون خواندن در ۲۰ درس؛ هر درس دو آزمون خواندن دارد', 'هر جمله ترجمهٔ فارسی و آوانویسی لاتین دارد'] },
  { code: 'SI.PRE.1', skill: 'spoken-interaction', status: 'covered', orders: [1, 6, 7, 16, 18],
    fa: 'سلام و احوال‌پرسی، معرفی خود و پاسخ به پرسش‌های سادهٔ طرف مقابل.',
    evidence: ['سلام و احوال‌پرسی عراقی (شلونك، عافیه) در درس ۱ و ۶', 'صحنهٔ چهار نوبته با آوانویسی در هر درس'] },
  { code: 'SI.PRE.2', skill: 'spoken-interaction', status: 'covered', orders: [2, 10, 11, 16, 18],
    fa: 'درخواست ساده، پرسیدن نام و شماره و پاسخ کوتاه با واژه‌های روزمرهٔ عراقی.',
    evidence: ['جمله‌های هویتی و درخواستی درس ۱۰ و ۱۱', 'آزمون گرامر برای تشخیص ساختار درست'] },
  { code: 'SI.PRE.3', skill: 'spoken-interaction', status: 'covered', orders: [7, 13, 17, 19],
    fa: 'خرید و سفارش ساده، پرسیدن قیمت و مکان، و واکنش کوتاه مؤدبانه.',
    evidence: ['درس ۱۷ و ۱۹: بازار، کافه و مغازه', 'آزمون‌های خواندن همان درس با گزینه‌های محلی'] },
  { code: 'SI.PRE.4', skill: 'spoken-interaction', status: 'partial', orders: [18, 19, 20],
    fa: 'ادامه دادن گفت‌وگوی کوتاه و واکنش به گفتهٔ طرف مقابل بیش از یک نوبت.',
    evidence: ['صحنهٔ authored چهار نوبته در هر درس', 'بازخورد گفتار فقط از موتور دستگاه می‌آید'] },
  { code: 'SP.PRE.1', skill: 'spoken-production', status: 'covered', orders: [2, 4, 5, 10, 20],
    fa: 'گفتن واژه و جملهٔ حفظ‌شده دربارهٔ خود، خانواده و وسایل خانه با تلفظ قابل فهم.',
    evidence: ['جمله‌های الگویی هر درس با آوانویسی', 'مرحلهٔ تکرار در اتاق تمرین'] },
  { code: 'SP.PRE.2', skill: 'spoken-production', status: 'out-of-scope', orders: [],
    fa: 'تولید گفتار آزاد دربارهٔ موضوع ناآشنا؛ در Pre-A1 سنجیده نمی‌شود.',
    evidence: ['نیاز به ارزیاب انسانی دارد؛ در این سطح طراحی نشده است'] },
  { code: 'W.PRE.1', skill: 'writing', status: 'covered', orders: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20],
    fa: 'نوشتن واژه یا جملهٔ کوتاه با حروف عربی و کامل کردن جملهٔ ناقص.',
    evidence: ['۲۱ آزمون نوشتاری؛ هر درس دست‌کم یک آزمون نوشتاری دارد', 'درس ۲۰ دو آزمون نوشتاری دارد'] },
  { code: 'W.PRE.2', skill: 'writing', status: 'out-of-scope', orders: [],
    fa: 'نوشتن متن پیوسته یا نامه؛ در Pre-A1 سنجیده نمی‌شود.',
    evidence: ['پیش‌نیاز آن جمله‌سازی A1 است؛ عمداً بیرون از دامنه ماند'] },
  { code: 'MED.PRE.1', skill: 'mediation', status: 'partial', orders: [11, 16, 20],
    fa: 'رساندن یک واژه یا جملهٔ کوتاه عراقی به فارسی برای شخص سوم.',
    evidence: ['ترجمهٔ فارسی هر جمله به‌عنوان پشتیبان میانجی‌گری', 'تکلیف میانجی‌گری مستقل وجود ندارد'] },
  { code: 'PHON.PRE', skill: 'phonology', status: 'out-of-scope', orders: [],
    fa: 'سنجش آوایی مستقل (تکیه، آهنگ)؛ در Pre-A1 سنجیده نمی‌شود و فقط آوانویسی راهنما هست.',
    evidence: ['آوانویسی لاتین روی هر جمله هست، اما سنجش آوایی مستقل نیست'] },
];

const sentences = lessons.flatMap((lesson) => lesson.sentences);
const lengths = sentences.map((sentence) => (sentence.text ?? sentence.ar).split(/\s+/).filter(Boolean).length);
const checks = {};
for (const lesson of lessons) for (const check of lesson.checks ?? []) checks[check.skill] = (checks[check.skill] ?? 0) + 1;
const targets = [...new Set(sentences.flatMap((sentence) => sentence.vocabulary.map((item) => strip(item.word))))];
const texts = sentences.map((sentence) => strip(sentence.text ?? sentence.ar));
const exposures = targets.map((word) => texts.filter((text) => text.includes(word)).length);
const mean = (values) => Math.round((values.reduce((a, b) => a + b, 0) / values.length) * 100) / 100;

const descriptorRows = DESCRIPTORS.map((descriptor) => ({
  code: descriptor.code,
  skill: descriptor.skill,
  fa: descriptor.fa,
  status: descriptor.status,
  lessons: descriptor.orders.map(at),
  evidence: descriptor.evidence ?? [],
}));

const matrix = {
  revision: 'iq-prea1-cefr-v1',
  date: '2026-12-02',
  language: 'iq',
  courseLabel: 'عربی عراقی — Pre-A1',
  variety: 'عربی عراقی (بغدادی) با آوانویسی لاتین آموزشی',
  cefrBand: 'Pre-A1',
  descriptorBasis: 'CEFR (2020) Pre-A1 illustrative descriptors و Companion Volume؛ متن‌های فارسی بازنویسی برای طراحی برنامه‌اند، نه نقل‌قول رسمی.',
  alignmentType: 'internal-alignment',
  certification: 'none',
  nonClaims: [
    'این ماتریس گواهی CEFR نیست و هیچ نهاد بیرونی آن را تأیید نکرده است.',
    'هم‌ترازی روی مهارت (Pre-A1) است، نه روی یک گونهٔ استاندارد؛ برای لهجهٔ بغدادی استاندارد یا آزمون بین‌المللی وجود ندارد.',
    'صدای دوره از موتور گفتار دستگاه می‌آید؛ بستهٔ صوتی ضبط‌شده و بازبینی گویشور بومی وجود ندارد.',
    'آزمون‌های اپ خودارزیابی تک‌پاسخی‌اند و جای آزمون معتبر یا تعدیل‌کننده بیرون را نمی‌گیرند.',
  ],
  descriptors: descriptorRows,
  coverage: {
    lessons: lessons.length,
    sentences: sentences.length,
    targets: targets.length,
    checks,
    checkTotal: Object.values(checks).reduce((a, b) => a + b, 0),
    dialogueLines: lessons.reduce((n, lesson) => n + lesson.dialogue.length, 0),
    maxSentenceTokens: Math.max(...lengths),
    minAvgTokens: 3,
    minAvgExposures: 2,
    declaredMinutes: lessons.reduce((n, lesson) => n + (lesson.durationMinutes || 0), 0),
  },
  bands: [
    { band: 'درس ۱ تا ۵ — واژه و آشنایی', maxTokens: 4, descriptors: ['L.PRE.1', 'R.PRE.1', 'SI.PRE.1', 'SP.PRE.1', 'W.PRE.1'] },
    { band: 'درس ۶ تا ۱۴ — عبارت و جملهٔ کوتاه', maxTokens: 6, descriptors: ['SI.PRE.1', 'SI.PRE.2', 'SI.PRE.3', 'SP.PRE.1', 'W.PRE.1'] },
    { band: 'درس ۱۵ تا ۲۰ — گفت‌وگوی کوتاه و جمع‌بندی', maxTokens: 6, descriptors: ['SI.PRE.3', 'SI.PRE.4', 'MED.PRE.1', 'W.PRE.1'] },
  ],
  openGaps: [
    { id: 'VOL-1', status: 'open', fa: 'حجم Pre-A1 عراقی ۱۷۲ جمله است؛ مرجع داخلی روسی ۲۵۲ جمله دارد.', targetFa: 'رساندن به ۲۲۰+ جمله بدون کاهش تنوع واژه.' },
    { id: 'AUD-1', status: 'open', fa: 'صوت انسانی ضبط‌شده وجود ندارد؛ شنیدن با TTS است.', targetFa: 'یک نمونهٔ صوتی انسانی برای هر درس.' },
    { id: 'R-1', status: 'open', fa: 'خواندن عراقی ۴۰ آزمون دارد اما هیچ آزمون خواندنِ متن پیوسته (بیش از یک جمله) نیست.', targetFa: 'افزودن یک متن دو جمله‌ای در درس ۱۸ تا ۲۰.' },
    { id: 'REC-1', status: 'open', fa: 'میانگین رویارویی واژه در جمله‌ها ۲٫۰۱ است؛ هدف ۲٫۳۴ مثل مسیر اماراتی.', targetFa: 'افزودن تکرار در جمله‌های موجود، نه جملهٔ تازه.' },
    { id: 'SI-2', status: 'open', fa: 'گفت‌وگوی بیش از یک نوبت با بازخورد واقعی سنجیده نمی‌شود؛ فقط صحنهٔ authored هست.', targetFa: 'افزودن یک تکلیف پاسخ‌گویی به نوبت دوم صحنه.' },
    { id: 'MED-1', status: 'open', fa: 'میانجی‌گری سنجیده نمی‌شود؛ فقط ترجمهٔ فارسی به‌عنوان پشتیبان هست.', targetFa: 'یک تکلیف «این جمله را برای دوستت فارسی بگو» در درس ۲۰.' },
  ],
  closedInThisPass: [
    { id: 'MAP-0', status: 'closed', fa: 'Pre-A1 عراقی هیچ ماتریس هم‌ترازی نداشت؛ این سند ساخته شد و در گیت `validate:arabic-prea1-cefr` بررسی می‌شود.' },
    { id: 'CHK-0', status: 'closed', fa: 'شمار آزمون‌های عراقی ۱۲۲ است و هر ۲۰ درس آزمون شنیداری و نوشتاری دارد؛ این شرط در گیت قفل شده است.' },
    { id: 'IDS-0', status: 'closed', fa: 'شناسهٔ همهٔ ۲۰ درس در ماتریس به محتوای زنده وصل است؛ تغییر شناسه گیت را قرمز می‌کند.' },
  ],
};

fs.mkdirSync(path.join(root, 'docs/iraqi-prea1-cefr'), { recursive: true });
fs.writeFileSync(path.join(root, 'docs/iraqi-prea1-cefr/alignment.json'), JSON.stringify(matrix, null, 2) + '\n');
console.log(
  `iraqi pre-a1 matrix: ${matrix.revision} — ${descriptorRows.length} descriptors ` +
  `(${descriptorRows.filter((d) => d.status === 'covered').length} covered, ${descriptorRows.filter((d) => d.status === 'partial').length} partial, ${descriptorRows.filter((d) => d.status === 'out-of-scope').length} out of scope), ` +
  `${lessons.length} lessons / ${sentences.length} sentences / ${targets.length} targets / ${matrix.coverage.checkTotal} checks, avg ${mean(lengths)} tokens, exposures ${mean(exposures)}.`,
);
