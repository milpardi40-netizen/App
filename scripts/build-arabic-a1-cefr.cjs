// Builds docs/arabic-a1-cefr/alignment.json from the live Emirati and Iraqi A1 inventories.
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

const arabicLessons = load('lib/arabic/a1.ts', 'ARABIC_A1_LESSONS');
const iraqiLessons = load('lib/iraqi/content.ts', 'IRAQI_LESSONS').filter((l) => l.levelId === 1);
const arabicSkills = load('lib/arabic/a1Sequenced.generated.ts', 'ARABIC_A1_SKILLS');
const arabicProduction = load('lib/arabic/a1Sequenced.generated.ts', 'ARABIC_A1_PRODUCTION');
const iraqiSkills = load('lib/iraqi/a1Skills.generated.ts', 'IRAQI_A1_SKILLS');
const iraqiProduction = load('lib/iraqi/a1Skills.generated.ts', 'IRAQI_A1_PRODUCTION');

function countSkills(skills) {
  const counts = { listening: 0, reading: 0 };
  for (const tasks of Object.values(skills)) for (const t of tasks) counts[t.kind] = (counts[t.kind] || 0) + 1;
  return { total: Object.values(counts).reduce((a, b) => a + b, 0), byKind: counts, lessonsWithTasks: Object.keys(skills).length };
}

const arMetrics = computeTrackMetrics(arabicLessons);
const iqMetrics = computeTrackMetrics(iraqiLessons);
const arSkillCounts = countSkills(arabicSkills);
const iqSkillCounts = countSkills(iraqiSkills);

// Descriptor evidence is expressed in lesson order (1..14) so the matrix survives id renames.
const DESCRIPTORS = [
  {
    id: 'L.A1.1', area: 'listening',
    descriptorFa: 'فهم عبارات و واژه‌های بسیار پرکاربرد دربارهٔ خود، خانواده، خرید و محیط نزدیک وقتی آهسته و شمرده گفته شوند.',
    evidence: { lessonOrders: [1, 2, 3, 4, 7, 8, 10], checkSkills: ['listening'], independentTasks: 'listening' },
  },
  {
    id: 'L.A1.2', area: 'listening',
    descriptorFa: 'فهم اطلاعات مشخص (ساعت، بها، مقصد، شمارهٔ ایستگاه) در پیام کوتاه و گفتار روزمره.',
    evidence: { lessonOrders: [6, 8, 9, 10], checkSkills: ['listening'], independentTasks: 'listening' },
  },
  {
    id: 'R.A1.1', area: 'reading',
    descriptorFa: 'خواندن جمله‌ها و پیام‌های کوتاه آشنا با واژگان روزمره و یافتن معنای کلی.',
    evidence: { lessonOrders: [1, 2, 3, 5, 13, 14], checkSkills: ['reading'], independentTasks: 'reading' },
  },
  {
    id: 'R.A1.2', area: 'reading',
    descriptorFa: 'یافتن یک اطلاع مشخص در متن کوتاه (چه کسی، کجا، چه ساعتی، چند).',
    evidence: { lessonOrders: [6, 9, 10, 11], checkSkills: ['reading'], independentTasks: 'reading' },
  },
  {
    id: 'SI.A1.1', area: 'spoken-interaction',
    descriptorFa: 'پرسش و پاسخ ساده دربارهٔ نام، ملیت، شهر، شغل، خانواده و درس.',
    evidence: { lessonOrders: [1, 2, 3, 4], checkSkills: ['listening', 'grammar'], independentTasks: 'listening' },
  },
  {
    id: 'SI.A1.2', area: 'spoken-interaction',
    descriptorFa: 'تعامل کوتاه و عملی در کافه، مغازه، مسیر و خرید بلیت با عبارت‌های آماده.',
    evidence: { lessonOrders: [7, 8, 9, 10], checkSkills: ['listening', 'writing'], independentTasks: 'listening' },
  },
  {
    id: 'SI.A1.3', area: 'spoken-interaction',
    descriptorFa: 'نفی کردن، پرسیدن معنی و خواستن تکرار یا حرف زدن آهسته‌تر در صورت نفهمیدن.',
    evidence: { lessonOrders: [13], checkSkills: ['grammar'], independentTasks: 'listening' },
  },
  {
    id: 'SP.A1.1', area: 'spoken-production',
    descriptorFa: 'توصیف سادهٔ خود، خانه، کار روزانه و خانواده در چند جملهٔ پیوسته.',
    evidence: { lessonOrders: [1, 2, 4, 5], checkSkills: [], production: true },
  },
  {
    id: 'SP.A1.2', area: 'spoken-production',
    descriptorFa: 'ارائهٔ کوتاه دربارهٔ یک موضوع آشنا برای شنوندهٔ آشنا در زمان کوتاه.',
    evidence: { lessonOrders: [14], checkSkills: [], production: true },
    statusOverride: 'partial',
    partialReasonFa: 'تولید گفتاری هر درس خواسته شده است، اما ارائهٔ ضبط‌شده با سنجهٔ زمان و همتا ارزیابی نمی‌شود.',
  },
  {
    id: 'W.A1.1', area: 'written-production',
    descriptorFa: 'نوشتن جمله‌ها و پیام کوتاه دربارهٔ خود، خانواده، کار و خرید با الگوی درس.',
    evidence: { lessonOrders: [1, 2, 3, 5, 7, 8, 11], checkSkills: ['writing'], production: true },
  },
  {
    id: 'W.A1.2', area: 'written-production',
    descriptorFa: 'پر کردن فرم ساده یا نوشتن پیام کوتاه با اطلاعات شخصی.',
    evidence: { lessonOrders: [1], checkSkills: ['writing'], production: true },
    statusOverride: 'partial',
    partialReasonFa: 'پیام کوتاه تمرین می‌شود، اما فرم استاندارد (نام/ملیت/شماره) در سامانه مدل نشده است.',
  },
  {
    id: 'WI.A1.1', area: 'written-interaction',
    descriptorFa: 'فرستادن پیام کوتاه و پاسخ دادن به پرسش ساده در گفت‌وگوی نوشتاری.',
    evidence: { lessonOrders: [13, 14], checkSkills: ['writing'], production: true },
    statusOverride: 'partial',
    partialReasonFa: 'پیام کوتاه در تولید نوشتاری هست، اما نوبت‌گیری نوشتاری دوطرفه سنجیده نمی‌شود.',
  },
  {
    id: 'MED.A1.1', area: 'mediation',
    descriptorFa: 'رساندن اطلاعات سادهٔ یک پیام کوتاه به شخص سوم.',
    evidence: { lessonOrders: [14], checkSkills: [], production: false },
    statusOverride: 'out-of-scope',
    partialReasonFa: 'تکلیف میانجی‌گری در این نسخه طراحی نشده است.',
  },
  {
    id: 'PHON.A1.1', area: 'phonology',
    descriptorFa: 'تلفظ قابل فهم واژه‌های روزمره و آهنگ پرسشی ساده.',
    evidence: { lessonOrders: [], checkSkills: [], artifacts: ['pronunciation field on every sentence', 'speaking checks'] },
    statusOverride: 'partial',
    partialReasonFa: 'آوانویسی و بازخورد گفتاری هست، اما سنجش تلفظ با معیار آوایی مستقل انجام نمی‌شود.',
  },
  {
    id: 'LING.A1.1', area: 'linguistic-range',
    descriptorFa: 'کاربرد ساخت‌های پایه (جملهٔ اسمی، حال ساده، امر، گذشتهٔ اول‌شخص، پرسش و نفی) و واژگان روزمره.',
    evidence: { lessonOrders: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14], checkSkills: ['grammar'], production: true },
  },
];

function track({ id, language, variety, lessons, metrics, skills, production, bandNotes }) {
  const descriptorRows = DESCRIPTORS.map((d) => ({
    id: d.id,
    area: d.area,
    descriptorFa: d.descriptorFa,
    status: d.statusOverride || 'covered',
    ...(d.partialReasonFa ? { noteFa: d.partialReasonFa } : {}),
    evidence: {
      lessonOrders: d.evidence.lessonOrders,
      lessonIds: d.evidence.lessonOrders.map((o) => lessons[o - 1].id),
      checkSkills: d.evidence.checkSkills,
      independentTasks: d.evidence.independentTasks ?? null,
      production: Boolean(d.evidence.production),
      artifacts: d.evidence.artifacts ?? [],
    },
  }));
  const coverage = { covered: 0, partial: 0, 'out-of-scope': 0 };
  for (const r of descriptorRows) coverage[r.status] += 1;
  return {
    id,
    language,
    variety,
    level: 'A1',
    contentRoot: language === 'ar' ? 'lib/arabic/a1.ts' : 'lib/iraqi/content.ts',
    metrics: {
      lessons: metrics.lessons,
      sentences: metrics.sentences,
      sentencesPerLesson: metrics.sentences / metrics.lessons,
      dialogueTurns: metrics.dialogueTurns,
      dialogueTransliteratedTurns: lessons.flatMap((l) => l.dialogue || []).filter((turn) => turn.pronunciation && !/[\u0600-\u06ff]/.test(turn.pronunciation)).length,
      authoredChecks: metrics.checks,
      checksBySkill: metrics.checksBySkill,
      independentSkillTasks: skills.total,
      independentSkillsByKind: skills.byKind,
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
  revision: 'ar-a1-gulf-iq-cefr-v1',
  generatedAt: '2026-12-02',
  alignmentType: 'internal-alignment',
  certification: 'none',
  descriptorBasis: 'CEFR (2020) A1 illustrative descriptors and Companion Volume interaction/phonology scales; descriptor texts here are Persian paraphrases for curriculum design, not official quotes.',
  metricTool: 'scripts/helpers/arabic-a1-cefr.cjs',
  claimFa: 'این سند هم‌ترازی درونی برنامهٔ درسی با توصیف‌گرهای A1 است؛ گواهی، مدرک رسمی یا معادل آزمون نیست.',
  tracks: [
    track({
      id: 'ar-a1-gulf',
      language: 'ar',
      variety: 'Emirati (Gulf) Arabic, Abu Dhabi/Dubai spoken register',
      lessons: arabicLessons,
      metrics: arMetrics,
      skills: arSkillCounts,
      production: arabicProduction,
      bandNotes: [
        { band: 'lessons 1-4', maxSentenceTokens: 6, noteFa: 'معرفی، خانواده، کار و خانه با جمله‌های کوتاه.' },
        { band: 'lessons 5-11', maxSentenceTokens: 6, noteFa: 'روز، ساعت، خرید، مسیر و سفر با یک بند اطلاعاتی.' },
        { band: 'lessons 12-14', maxSentenceTokens: 6, noteFa: 'خواسته/توانایی، گذشتهٔ اول‌شخص و گفت‌وگوی پیوسته.' },
      ],
    }),
    track({
      id: 'iq-a1',
      language: 'iq',
      variety: 'Iraqi (Baghdadi) Arabic',
      lessons: iraqiLessons,
      metrics: iqMetrics,
      skills: iqSkillCounts,
      production: iraqiProduction,
      bandNotes: [
        { band: 'lessons 1-4', maxSentenceTokens: 9, noteFa: 'معرفی، نفی و پرسش، خانواده، کار؛ جمله‌ها گاه دو بند کوتاه دارند.' },
        { band: 'lessons 5-11', maxSentenceTokens: 9, noteFa: 'روز، ساعت، خرید، مسیر؛ واژگان گفتاری عراقی (مو، چان، هسه).' },
        { band: 'lessons 12-14', maxSentenceTokens: 9, noteFa: 'سفر، گذشته و جمع‌بندی گفت‌وگو.' },
      ],
    }),
  ],
  sharedOpenGaps: [
    { id: 'GAP-RECYCLE', fa: 'بازیافت هدف‌های واژگانی در جمله‌های هر مسیر کمتر از ۲ بار است؛ در ورودی کامل (مکالمه، تکلیف مهارت و بازخورد) بالاتر است.', targetFa: 'رساندن میانگین روبه‌روشدن در جمله‌ها به ۲٫۰ در بازبینی بعد.' },
    { id: 'GAP-AUDIO', fa: 'صوت ضبط‌شدهٔ انسانی برای هیچ‌یک از دو مسیر وجود ندارد؛ شنیدن با TTS و آوانویسی تمرین می‌شود.', targetFa: 'افزودن دست‌کم یک نمونهٔ صوتی انسانی برای هر درس.' },
    { id: 'GAP-FORM', fa: 'فرم استاندارد و نوبت‌گیری نوشتاری دوطرفه مدل نشده است.', targetFa: 'افزودن تکلیف فرم و پیام دوطرفه.' },
    { id: 'GAP-MED', fa: 'میانجی‌گری (رساندن پیام به شخص سوم) طراحی نشده است.', targetFa: 'افزودن یک تکلیف میانجی‌گری در درس ۱۴.' },
  ],
  trackNotes: [
    { track: 'ar-a1-gulf', fa: 'درس‌های ۱ تا ۱۴ بازنویسی شده‌اند؛ همهٔ ۱۱۲ جمله، ۶۱ نوبت صحنه، ۴۳ بررسی و ۲۸ تکلیف مهارت مستقل در گویش اماراتی است. خواندن به‌صورت بررسی درسی فقط در درس ۱۴ آمده و در تکلیف‌های مستقل هر ۱۴ درس پوشش دارد.' },
    { track: 'iq-a1', fa: 'متن عراقی موجود بود؛ در این پاس، تکلیف‌های مهارت مستقل (۲۸) و تولید (۱۴) برای آن ساخته و به صفحهٔ درس وصل شد. بررسی نوشتاری فقط ۴ مورد است و باید در بازبینی بعد به ۱۴ برسد.' },
  ],
  closedGaps: [
    { id: 'CLOSED-CORE-AR', fa: 'A1 عربی از فصیح به گویش اماراتی بازنویسی شد و همهٔ دارایی‌های تولیدشده دوباره ساخته شدند.' },
    { id: 'CLOSED-CORE-IQ', fa: 'مسیر عراقی تکلیف مهارت و تولید نداشت؛ اکنون ۲۸ تکلیف و ۱۴ خواستهٔ تولید دارد.' },
  ],
};

fs.mkdirSync(path.join(root, 'docs/arabic-a1-cefr'), { recursive: true });
fs.writeFileSync(path.join(root, 'docs/arabic-a1-cefr/alignment.json'), JSON.stringify(alignment, null, 2) + '\n');
for (const t of alignment.tracks) {
  console.log(t.id, JSON.stringify({ metrics: t.metrics, coverage: t.coverage }));
}
