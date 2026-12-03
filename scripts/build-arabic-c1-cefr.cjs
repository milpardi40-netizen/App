// Builds docs/arabic-c1-cefr/alignment.json from the live Emirati and Iraqi C1 inventories.
const fs = require('fs');
const path = require('path');
const { buildSync } = require('esbuild');
const { computeTrackMetrics } = require('./helpers/arabic-a1-cefr.cjs');

const root = path.resolve(__dirname, '..');

function load(entry, name) {
  const bundle = buildSync({ entryPoints: [path.join(root, entry)], bundle: true, format: 'cjs', platform: 'node', write: false, logLevel: 'silent' });
  const mod = { exports: {} };
  new Function('module', 'exports', 'require', bundle.outputFiles[0].text)(mod, mod.exports, () => ({}));
  return mod.exports[name];
}

const arabicLessons = load('lib/arabic/c1.ts', 'ARABIC_C1_LESSONS');
const iraqiLessons = load('lib/iraqi/c1.ts', 'IRAQI_C1_LESSONS');
const arabicSkills = load('lib/arabic/c1Skills.generated.ts', 'ARABIC_C1_SKILLS');
const arabicProduction = load('lib/arabic/c1Production.generated.ts', 'ARABIC_C1_PRODUCTION');
const iraqiSkills = load('lib/iraqi/c1Skills.generated.ts', 'IRAQI_C1_SKILLS');
const iraqiProduction = load('lib/iraqi/c1Production.generated.ts', 'IRAQI_C1_PRODUCTION');

function countSkills(skills) {
  const byKind = { listening: 0, reading: 0 };
  for (const tasks of Object.values(skills)) for (const t of tasks) byKind[t.kind] += 1;
  return { total: byKind.listening + byKind.reading, byKind };
}

const DESCRIPTORS = [
  { id: 'L.C1.1', area: 'listening', descriptorFa: 'فهم گفتار نسبتاً طولانی و پیچیده دربارهٔ موضوع انتزاعی و تشخیص موضع، پیش‌فرض و میزان قطعیت گوینده.', evidence: { lessonOrders: [1, 6, 7, 14], checkSkills: ['listening'], independentTasks: 'listening' } },
  { id: 'L.C1.2', area: 'listening', descriptorFa: 'دنبال کردن سخنرانی، مستند و بحث چندگوینده و جدا کردن نکتهٔ اصلی از جزئیات و از نظر شخصی گوینده.', evidence: { lessonOrders: [3, 10, 11, 14], checkSkills: ['listening'], independentTasks: 'listening' }, statusOverride: 'partial', partialReasonFa: 'متن‌های شنیداری authored و تک‌گوینده‌اند؛ بحث طبیعی چندنفره در دسترس نیست.' },
  { id: 'R.C1.1', area: 'reading', descriptorFa: 'خواندن متن‌های بلند و دشوار (مقاله، گزارش، متن ادبی) و تشخیص ساختار استدلال و رابطهٔ بخش‌ها.', evidence: { lessonOrders: [2, 7, 10, 14], checkSkills: ['reading'], independentTasks: 'reading' } },
  { id: 'R.C1.2', area: 'reading', descriptorFa: 'فهم متن تخصصی و رسمی (حقوقی، اقتصادی، سیاسی) و تشخیص لحن، تعهد و مهلت.', evidence: { lessonOrders: [4, 5, 6, 12], checkSkills: ['reading'], independentTasks: 'reading' } },
  { id: 'SI.C1.1', area: 'spoken-interaction', descriptorFa: 'شرکت فعال در بحث یا مناظره و دفاع از موضع با استدلال، شاهد و پاسخ به نقد طرف مقابل.', evidence: { lessonOrders: [1, 10, 11, 14], checkSkills: ['grammar', 'writing'], production: true } },
  { id: 'SI.C1.2', area: 'spoken-interaction', descriptorFa: 'مذاکره و تغییر لحن یا سطح صراحت بر اساس مخاطب، بدون از دست دادن موضع.', evidence: { lessonOrders: [4, 12], checkSkills: ['listening', 'grammar'], production: true }, statusOverride: 'partial', partialReasonFa: 'خواستهٔ تولید هست، اما شریک گفتار برای سنجش مذاکرهٔ واقعی وجود ندارد.' },
  { id: 'SP.C1.1', area: 'spoken-production', descriptorFa: 'ارائهٔ منظم و روشن دربارهٔ موضوع پیچیده با ساختار، مثال و نتیجه‌گیری مستدل.', evidence: { lessonOrders: [5, 11, 14], checkSkills: [], production: true } },
  { id: 'SP.C1.2', area: 'spoken-production', descriptorFa: 'توضیح دقیق موضوع تخصصی و روشن کردن ابهام یا محدودیت آن برای شنوندهٔ غیرمتخصص.', evidence: { lessonOrders: [7, 9, 13], checkSkills: [], production: true } },
  { id: 'W.C1.1', area: 'written-production', descriptorFa: 'نوشتن متن تحلیلی یا گزارش با ساختار، شواهد، دیدگاه مخالف و نتیجه‌گیری.', evidence: { lessonOrders: [2, 4, 5, 14], checkSkills: ['writing'], production: true } },
  { id: 'W.C1.2', area: 'written-production', descriptorFa: 'نوشتن نامه یا مکاتبهٔ اجرایی با لحن مناسب، ارجاع دقیق و درخواست روشن.', evidence: { lessonOrders: [8, 12], checkSkills: ['writing'], production: true } },
  { id: 'WI.C1.1', area: 'written-interaction', descriptorFa: 'تبادل نوشتاری چندنوبتی با طرف مقابل و پیگیری درخواست تا رسیدن به پاسخ.', evidence: { lessonOrders: [12, 13], checkSkills: ['writing'], production: true }, statusOverride: 'partial', partialReasonFa: 'پاسخ authored هست، اما تبادل نوشتاری دوطرفه با همتا سنجیده نمی‌شود.' },
  { id: 'MED.C1.1', area: 'mediation', descriptorFa: 'خلاصه کردن متن یا بحث پیچیده برای شخص سوم و رساندن نکتهٔ اصلی به زبان روشن.', evidence: { lessonOrders: [], checkSkills: [], artifacts: ['teacher-led summary prompt'] }, statusOverride: 'out-of-scope', partialReasonFa: 'تکلیف میانجی‌گری سنجیده‌شده در این نسخه طراحی نشده است.' },
  { id: 'PHON.C1.1', area: 'phonology', descriptorFa: 'آهنگ، مکث و تکیهٔ تأکید در گفتار پیوسته به‌گونه‌ای که موضع و تردید گوینده روشن باشد.', evidence: { lessonOrders: [], checkSkills: [], artifacts: ['pronunciation field on every sentence', 'speaking checks'] }, statusOverride: 'partial', partialReasonFa: 'آوانویسی و بازخورد گفتاری هست، اما سنجش آوایی مستقل انجام نمی‌شود.' },
  { id: 'SOC.C1.1', area: 'sociolinguistic', descriptorFa: 'انتخاب آگاهانهٔ لحن رسمی، اداری، دانشگاهی یا محاوره‌ای بر اساس مخاطب و نگه داشتن آن.', evidence: { lessonOrders: [8, 10, 12], checkSkills: ['writing'], production: true }, statusOverride: 'partial', partialReasonFa: 'تفاوت لحن آموزش داده می‌شود، اما بازخورد خودکار برای انتخاب لحن وجود ندارد.' },
  { id: 'LING.C1.1', area: 'linguistic-range', descriptorFa: 'کاربرد ساختارهای پیچیده: جملهٔ چندبندی، مجهول، شرط خلاف واقع، ساخت‌های تأکیدی و پیوندهای استدلالی.', evidence: { lessonOrders: [7, 11, 13, 14], checkSkills: ['grammar'], production: true } },
  { id: 'STRAT.C1.1', area: 'strategies', descriptorFa: 'تشخیص شکاف فهم، بازپرسیدن، بازگویی به زبان خود و ادامهٔ گفتار یا نوشتار بدون شکستن انسجام.', evidence: { lessonOrders: [13, 14], checkSkills: ['grammar'], production: true }, statusOverride: 'partial', partialReasonFa: 'راهبردها آموزش داده می‌شوند، اما رفتار واقعی زبان‌آموز در گفتار آزاد سنجیده نمی‌شود.' },
];

function track({ id, language, variety, lessons, skills, production, bandNotes }) {
  const metrics = computeTrackMetrics(lessons);
  const skillCounts = countSkills(skills);
  const ordered = [...lessons].sort((a, b) => a.order - b.order);
  const descriptorRows = DESCRIPTORS.map((d) => ({
    id: d.id,
    area: d.area,
    descriptorFa: d.descriptorFa,
    status: d.statusOverride || 'covered',
    ...(d.partialReasonFa ? { noteFa: d.partialReasonFa } : {}),
    evidence: {
      lessonOrders: d.evidence.lessonOrders,
      lessonIds: d.evidence.lessonOrders.map((o) => ordered[o - 1].id),
      checkSkills: d.evidence.checkSkills,
      independentTasks: d.evidence.independentTasks ?? null,
      production: Boolean(d.evidence.production),
      artifacts: d.evidence.artifacts ?? [],
    },
  }));
  const coverage = { covered: 0, partial: 0, 'out-of-scope': 0 };
  for (const row of descriptorRows) coverage[row.status] += 1;
  return {
    id,
    language,
    variety,
    level: 'C1',
    contentRoot: language === 'ar' ? 'lib/arabic/c1.ts' : 'lib/iraqi/c1.ts',
    metrics: {
      lessons: metrics.lessons,
      sentences: metrics.sentences,
      sentencesPerLesson: metrics.sentences / metrics.lessons,
      dialogueTurns: metrics.dialogueTurns,
      authoredChecks: metrics.checks,
      checksBySkill: metrics.checksBySkill,
      independentSkillTasks: skillCounts.total,
      independentSkillsByKind: skillCounts.byKind,
      productionPrompts: Object.keys(production).length,
      vocabularyTargets: metrics.targets,
      avgSentenceTokens: metrics.avgSentenceTokens,
      maxSentenceTokens: metrics.maxSentenceTokens,
      targetExposureInSentences: metrics.targetExposureInSentences,
      targetExposureInInput: metrics.targetExposureInInput,
      targetsNeverInSentences: metrics.targetsNeverInSentences,
      totalMinutes: metrics.totalMinutes,
    },
    sentenceCeilings: bandNotes,
    coverage,
    descriptors: descriptorRows,
    lessonTitlesFa: metrics.lessonTitlesFa,
  };
}

const alignment = {
  revision: 'ar-c1-gulf-iq-cefr-v1',
  generatedAt: '2026-12-02',
  alignmentType: 'internal-alignment',
  certification: 'none',
  descriptorBasis: 'CEFR (2020) C1 illustrative descriptors and Companion Volume interaction/mediation/phonology/strategies scales; descriptor texts here are Persian paraphrases for curriculum design, not official quotes.',
  metricTool: 'scripts/helpers/arabic-a1-cefr.cjs',
  claimFa: 'این سند هم‌ترازی درونی برنامهٔ درسی C1 با توصیف‌گرهای CEFR است؛ گواهی، مدرک رسمی یا معادل آزمون نیست.',
  tracks: [
    track({
      id: 'ar-c1-gulf',
      language: 'ar',
      variety: 'Emirati (Gulf) Arabic, Abu Dhabi/Dubai spoken register',
      lessons: arabicLessons,
      skills: arabicSkills,
      production: arabicProduction,
      bandNotes: [
        { band: 'lessons 1-5', maxSentenceTokens: 23, noteFa: 'فلسفه، جامعه، روان، اقتصاد و حقوق؛ جملهٔ چندبندی با پیوند استدلالی.' },
        { band: 'lessons 6-10', maxSentenceTokens: 23, noteFa: 'سیاست، علم و هوش مصنوعی، رسانه، اقتصاد سبز و ادبیات؛ جمله تا ۲۳ واژه.' },
        { band: 'lessons 11-14', maxSentenceTokens: 23, noteFa: 'دفاع دانشگاهی، مکاتبهٔ اجرایی، گرامر پیچیده و جمع‌بندی سطح.' },
      ],
    }),
    track({
      id: 'iq-c1',
      language: 'iq',
      variety: 'Iraqi (Baghdadi) Arabic',
      lessons: iraqiLessons,
      skills: iraqiSkills,
      production: iraqiProduction,
      bandNotes: [
        { band: 'lessons 1-5', maxSentenceTokens: 19, noteFa: 'فلسفه، جامعه، روان، اقتصاد و حقوق به لهجهٔ بغدادی با چ، بس، مو، بحيث.' },
        { band: 'lessons 6-10', maxSentenceTokens: 19, noteFa: 'سیاست، إعلام، تكنولوجيا، بيئة وأدب؛ جملهٔ چندبندی تا ۱۹ واژه.' },
        { band: 'lessons 11-14', maxSentenceTokens: 19, noteFa: 'مناقشة أكاديمية، مراسلات إدارية، گرامر و جمع‌بندی پایانی.' },
      ],
    }),
  ],
  sharedOpenGaps: [
    { id: 'GAP-RECYCLE', fa: 'میانگین رویارویی هدف‌های واژگانی در جمله‌های هر مسیر پایین است؛ هدف‌های تازه یک‌بار دیده می‌شوند.', targetFa: 'رساندن میانگین رویارویی در جمله‌ها به ۲٫۰ در بازبینی بعد، بدون افزودن جملهٔ تازه.' },
    { id: 'GAP-AUDIO', fa: 'صوت انسانی ضبط‌شده برای هیچ‌کدام از دو مسیر وجود ندارد؛ شنیدن با TTS و آوانویسی تمرین می‌شود.', targetFa: 'افزودن دست‌کم یک نمونهٔ صوتی انسانی برای هر درس.' },
    { id: 'GAP-DISCUSS', fa: 'بحث چندگوینده و گفتار طبیعی برای توصیف‌گر «دنبال کردن بحث طولانی» ساخته نشده است.', targetFa: 'افزودن دو فایل گفت‌وگوی چندنفره با پرسش استدلالی.' },
    { id: 'GAP-MED', fa: 'میانجی‌گری (خلاصه کردن متن برای شخص سوم) طراحی و سنجیده نشده است.', targetFa: 'افزودن یک تکلیف میانجی‌گری در درس ۱۴.' },
    { id: 'GAP-REGISTER', fa: 'لحن رسمی/دوستانه آموزش داده می‌شود اما بازخورد خودکار برای انتخاب لحن وجود ندارد.', targetFa: 'افزودن یک بررسی انتخاب لحن برای هر مسیر.' },
    { id: 'GAP-NEVER', fa: 'شماری از هدف‌های واژگانی در هیچ جمله‌ای به کار نرفته‌اند و فقط در فهرست واژه دیده می‌شوند.', targetFa: 'هر هدف واژگانی باید در دست‌کم یک جمله بیاید؛ بررسی خودکار افزوده شد.' },
  ],
  trackNotes: [
    { track: 'ar-c1-gulf', fa: 'درس‌های ۱ تا ۱۴ سطح C1 اماراتی متن، صحنه، بررسی، تکلیف مهارت و خواستهٔ تولید دارند: ۱۱۲ جمله، ۵۶ نوبت صحنه، ۵۶ بررسی متوازن و ۲۲۰ هدف واژگانی.' },
    { track: 'iq-c1', fa: 'مسیر عراقی C1 از نو نوشته شد: میانگین ۱۴٫۸۹ واژه در جمله به‌جای ۵٫۵ پیشین؛ ۱۱۲ جمله، ۵۶ بررسی متوازن (۱۴ در هر مهارت)، ۲۸ تکلیف مهارت و ۳۰۹ هدف واژگانی.' },
  ],
  closedGaps: [
    { id: 'CLOSED-CORE-IQ-C1', fa: 'C1 عراقی از جمله‌های کوتاه و ساده‌تر از B2 به متن چندبندی هم‌تراز با C1 اماراتی بازنویسی شد.' },
    { id: 'CLOSED-CHECKS-IQ-C1', fa: 'شمار بررسی‌های عراقی از ۵۶ نامتوازن به ۵۶ بررسی متوازن (۱۴ شنیداری، ۱۴ خواندن، ۱۴ گرامر، ۱۴ نوشتاری) رسید.' },
    { id: 'CLOSED-CEFR-C1', fa: 'سطح C1 هیچ سند هم‌ترازی و هیچ دروازهٔ خودکار نداشت؛ اکنون alignment.json و دو اسکریپت بررسی دارد.' },
    { id: 'CLOSED-PRODUCTION-UI', fa: 'مرحلهٔ تولید و اتاق گفت‌وگو در هر دو صفحهٔ درس، سطح C1 را از روی levelId تشخیص می‌دهند.' },
  ],
};

fs.mkdirSync(path.join(root, 'docs/arabic-c1-cefr'), { recursive: true });
fs.writeFileSync(path.join(root, 'docs/arabic-c1-cefr/alignment.json'), JSON.stringify(alignment, null, 2) + '\n');
for (const t of alignment.tracks) console.log(t.id, JSON.stringify({ metrics: t.metrics, coverage: t.coverage }));
