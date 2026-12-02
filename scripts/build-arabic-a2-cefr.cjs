// Builds docs/arabic-a2-cefr/alignment.json from the live Emirati and Iraqi A2 inventories.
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

const arabicLessons = load('lib/arabic/a2.ts', 'ARABIC_A2_LESSONS');
const iraqiLessons = load('lib/iraqi/a2.ts', 'IRAQI_A2_LESSONS');
const arabicSkills = load('lib/arabic/a2Sequenced.generated.ts', 'ARABIC_A2_SKILLS');
const arabicProduction = load('lib/arabic/a2Sequenced.generated.ts', 'ARABIC_A2_PRODUCTION');
const iraqiSkills = load('lib/iraqi/a2Skills.generated.ts', 'IRAQI_A2_SKILLS');
const iraqiProduction = load('lib/iraqi/a2Skills.generated.ts', 'IRAQI_A2_PRODUCTION');

function countSkills(skills) {
  const byKind = { listening: 0, reading: 0 };
  for (const tasks of Object.values(skills)) for (const t of tasks) byKind[t.kind] += 1;
  return { total: byKind.listening + byKind.reading, byKind };
}

const DESCRIPTORS = [
  { id: 'L.A2.1', area: 'listening', descriptorFa: 'فهم جمله‌ها و واژه‌های پرکاربرد دربارهٔ حوزه‌های نزدیک (خانه، کار، خرید، سلامت، سفر کوتاه) در گفتار شمرده.', evidence: { lessonOrders: [1, 4, 6, 7, 9], checkSkills: ['listening'], independentTasks: 'listening' } },
  { id: 'L.A2.2', area: 'listening', descriptorFa: 'فهم نکتهٔ اصلی یک پیام کوتاه یا اطلاعیه و برداشتن یک اطلاع مشخص از آن.', evidence: { lessonOrders: [2, 3, 10, 12], checkSkills: ['listening'], independentTasks: 'listening' } },
  { id: 'R.A2.1', area: 'reading', descriptorFa: 'خواندن متن کوتاه و یافتن اطلاع مشخص (زمان، بها، شرط، مقصد) در آن.', evidence: { lessonOrders: [4, 5, 9, 10], checkSkills: ['reading'], independentTasks: 'reading' } },
  { id: 'R.A2.2', area: 'reading', descriptorFa: 'فهم پیام یا ایمیل کوتاه و دستور کار و درخواست موجود در آن.', evidence: { lessonOrders: [7, 12, 13], checkSkills: ['reading'], independentTasks: 'reading' } },
  { id: 'SI.A2.1', area: 'spoken-interaction', descriptorFa: 'تبادل اطلاعات در موقعیت‌های روزمره: خرید و تعویض، هتل، مسیر، مطب.', evidence: { lessonOrders: [4, 5, 6, 9], checkSkills: ['listening', 'writing'], independentTasks: 'listening' } },
  { id: 'SI.A2.2', area: 'spoken-interaction', descriptorFa: 'شروع/ادامه/پایان یک گفت‌وگوی کوتاه، دعوت و قطعی کردن قرار.', evidence: { lessonOrders: [3, 11, 14], checkSkills: ['listening', 'grammar'], independentTasks: 'listening' } },
  { id: 'SI.A2.3', area: 'spoken-interaction', descriptorFa: 'بیان درخواست، شکایت یا توضیح مشکل و پاسخ دادن به آن.', evidence: { lessonOrders: [6, 9, 12], checkSkills: ['grammar', 'writing'], independentTasks: 'listening' } },
  { id: 'SP.A2.1', area: 'spoken-production', descriptorFa: 'توصیف پیوستهٔ تجربه، عادت و برنامه با پیوندهای سادهٔ زمان و ترتیب.', evidence: { lessonOrders: [1, 2, 3, 10], checkSkills: [], production: true } },
  { id: 'SP.A2.2', area: 'spoken-production', descriptorFa: 'بیان نظر و دلیل کوتاه دربارهٔ یک موضوع آشنا.', evidence: { lessonOrders: [11, 13], checkSkills: [], production: true }, statusOverride: 'partial', partialReasonFa: 'تولید گفتاری دلیل‌محور خواسته شده است، اما ارائهٔ ضبط‌شده با سنجهٔ همتا ارزیابی نمی‌شود.' },
  { id: 'W.A2.1', area: 'written-production', descriptorFa: 'نوشتن یادداشت و پیام کوتاه دربارهٔ تجربه، برنامه و درخواست.', evidence: { lessonOrders: [2, 3, 8, 11], checkSkills: ['writing'], production: true } },
  { id: 'W.A2.2', area: 'written-production', descriptorFa: 'نوشتن ایمیل یا پیام کوتاه هماهنگی/درخواست با سلام و پایان مناسب.', evidence: { lessonOrders: [7, 12, 14], checkSkills: ['writing'], production: true } },
  { id: 'WI.A2.1', area: 'written-interaction', descriptorFa: 'پاسخ نوشتاری کوتاه به پیام و ادامهٔ یک تبادل دو‌نوبتی.', evidence: { lessonOrders: [12, 14], checkSkills: ['writing'], production: true }, statusOverride: 'partial', partialReasonFa: 'پیام کوتاه هست، اما نوبت‌گیری نوشتاری دوطرفه سنجیده نمی‌شود.' },
  { id: 'MED.A2.1', area: 'mediation', descriptorFa: 'رساندن اطلاعات یک پیام کوتاه به شخص سوم و توضیح سادهٔ آن.', evidence: { lessonOrders: [14], checkSkills: [], production: false }, statusOverride: 'out-of-scope', partialReasonFa: 'تکلیف میانجی‌گری در این نسخه طراحی نشده است.' },
  { id: 'PHON.A2.1', area: 'phonology', descriptorFa: 'تلفظ قابل فهم واژه‌های روزمره و جای‌گیری تکیه در جملهٔ پرسشی و خبری.', evidence: { lessonOrders: [], checkSkills: [], artifacts: ['pronunciation field on every sentence', 'speaking checks'] }, statusOverride: 'partial', partialReasonFa: 'آوانویسی و بازخورد گفتاری هست، اما سنجش آوایی مستقل انجام نمی‌شود.' },
  { id: 'LING.A2.1', area: 'linguistic-range', descriptorFa: 'کاربرد زمان‌های حال/گذشته/آیندهٔ نزدیک، پیوندهای علت و تضاد، جمع و تطابق در جمله‌های کوتاه.', evidence: { lessonOrders: [1, 2, 3, 13], checkSkills: ['grammar'], production: true } },
];

function track({ id, language, variety, lessons, skills, production, bandNotes }) {
  const metrics = computeTrackMetrics(lessons);
  const skillCounts = countSkills(skills);
  const descriptorRows = DESCRIPTORS.map((d) => ({
    id: d.id,
    area: d.area,
    descriptorFa: d.descriptorFa,
    status: d.statusOverride || 'covered',
    ...(d.partialReasonFa ? { noteFa: d.partialReasonFa } : {}),
    evidence: {
      lessonOrders: d.evidence.lessonOrders,
      lessonIds: d.evidence.lessonOrders.map((o) => [...lessons].sort((a, b) => a.order - b.order)[o - 1].id),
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
    level: 'A2',
    contentRoot: language === 'ar' ? 'lib/arabic/a2.ts' : 'lib/iraqi/a2.ts',
    metrics: {
      lessons: metrics.lessons,
      sentences: metrics.sentences,
      sentencesPerLesson: metrics.sentences / metrics.lessons,
      dialogueTurns: metrics.dialogueTurns,
      dialogueTransliteratedTurns: lessons.flatMap((l) => l.dialogue || []).filter((turn) => turn.pronunciation && !/[\u0600-\u06ff]/.test(turn.pronunciation)).length,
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
  revision: 'ar-a2-gulf-iq-cefr-v1',
  generatedAt: '2026-12-02',
  alignmentType: 'internal-alignment',
  certification: 'none',
  descriptorBasis: 'CEFR (2020) A2 illustrative descriptors and Companion Volume interaction/mediation/phonology scales; descriptor texts here are Persian paraphrases for curriculum design, not official quotes.',
  metricTool: 'scripts/helpers/arabic-a1-cefr.cjs',
  claimFa: 'این سند هم‌ترازی درونی برنامهٔ درسی A2 با توصیف‌گرهای CEFR است؛ گواهی، مدرک رسمی یا معادل آزمون نیست.',
  tracks: [
    track({
      id: 'ar-a2-gulf',
      language: 'ar',
      variety: 'Emirati (Gulf) Arabic, Abu Dhabi/Dubai spoken register',
      lessons: arabicLessons,
      skills: arabicSkills,
      production: arabicProduction,
      bandNotes: [
        { band: 'lessons 1-4', maxSentenceTokens: 8, noteFa: 'عادت، روایت گذشته، آیندهٔ بَـ و سفر/هتل.' },
        { band: 'lessons 5-10', maxSentenceTokens: 8, noteFa: 'مسیر، سلامت، کار، تحصیل، خرید و آب‌وهوا.' },
        { band: 'lessons 11-14', maxSentenceTokens: 8, noteFa: 'سرگرمی، فناوری، تثبیت دستور و گفت‌وگوی پیوسته.' },
      ],
    }),
    track({
      id: 'iq-a2',
      language: 'iq',
      variety: 'Iraqi (Baghdadi) Arabic',
      lessons: iraqiLessons,
      skills: iraqiSkills,
      production: iraqiProduction,
      bandNotes: [
        { band: 'lessons 1-4', maxSentenceTokens: 7, noteFa: 'عادت، روایت گذشته، آینده و سفر/هتل با واژگان گفتاری عراقی.' },
        { band: 'lessons 5-10', maxSentenceTokens: 7, noteFa: 'مسیر، سلامت، کار، تحصیل، خرید و آب‌وهوا.' },
        { band: 'lessons 11-14', maxSentenceTokens: 7, noteFa: 'سرگرمی، فناوری، تثبیت دستور و جمع‌بندی گفت‌وگو.' },
      ],
    }),
  ],
  sharedOpenGaps: [
    { id: 'GAP-RECYCLE', fa: 'بازیافت هدف‌های واژگانی در جمله‌های هر مسیر کمتر از ۲ بار است؛ در ورودی کامل بالاتر است.', targetFa: 'رساندن میانگین روبه‌روشدن در جمله‌ها به ۲٫۰ در بازبینی بعد.' },
    { id: 'GAP-AUDIO', fa: 'صوت ضبط‌شدهٔ انسانی برای هیچ‌یک از دو مسیر وجود ندارد؛ شنیدن با TTS و آوانویسی تمرین می‌شود.', targetFa: 'افزودن دست‌کم یک نمونهٔ صوتی انسانی برای هر درس.' },
    { id: 'GAP-WRITE', fa: 'تولید نوشتاری پیام و ایمیل هست، اما فرم استاندارد و نوبت‌گیری نوشتاری دوطرفه سنجیده نمی‌شود.', targetFa: 'افزودن تکلیف فرم و پیام دوطرفه.' },
    { id: 'GAP-MED', fa: 'میانجی‌گری (رساندن پیام به شخص سوم) طراحی نشده است.', targetFa: 'افزودن یک تکلیف میانجی‌گری در درس ۱۴.' },
    { id: 'GAP-CHECK-IQ', fa: 'در مسیر عراقی بررسی نوشتاری ۵ مورد و بررسی شنیداری ۱۳ مورد است؛ توزیع مهارت‌ها با مسیر اماراتی برابر نیست.', targetFa: 'برابر کردن توزیع بررسی‌ها در بازبینی بعد، بدون تغییر شناسه‌های ثابت.' },
  ],
  trackNotes: [
    { track: 'ar-a2-gulf', fa: 'درس‌های ۱ تا ۱۴ بازنویسی شده‌اند؛ ۱۱۲ جمله، ۶۳ نوبت صحنه، ۴۳ بررسی، ۲۸ تکلیف مهارت و ۱۴ خواستهٔ تولید در گویش اماراتی.' },
    { track: 'iq-a2', fa: 'متن عراقی موجود بود؛ تکلیف مهارت مستقل (۲۸) و تولید (۱۴) در این پاس ساخته و به صفحهٔ درس وصل شد. شش واژهٔ هدف که صورت چسبیده به حرف اضافه داشتند اصلاح شدند.' },
  ],
  closedGaps: [
    { id: 'CLOSED-CORE-AR-A2', fa: 'A2 عربی از فصیح به گویش اماراتی بازنویسی شد و همهٔ دارایی‌های تولیدشده دوباره ساخته شدند.' },
    { id: 'CLOSED-CORE-IQ-A2', fa: 'مسیر عراقی A2 تکلیف مهارت و تولید نداشت؛ اکنون ۲۸ تکلیف و ۱۴ خواستهٔ تولید دارد.' },
  ],
};

fs.mkdirSync(path.join(root, 'docs/arabic-a2-cefr'), { recursive: true });
fs.writeFileSync(path.join(root, 'docs/arabic-a2-cefr/alignment.json'), JSON.stringify(alignment, null, 2) + '\n');
for (const t of alignment.tracks) console.log(t.id, JSON.stringify({ metrics: t.metrics, coverage: t.coverage }));
