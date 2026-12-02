// Builds docs/arabic-b1-cefr/alignment.json from the live Emirati and Iraqi B1 inventories.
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

const arabicLessons = load('lib/arabic/b1.ts', 'ARABIC_B1_LESSONS');
const iraqiLessons = load('lib/iraqi/b1.ts', 'IRAQI_B1_LESSONS');
const arabicSkills = load('lib/arabic/b1Sequenced.generated.ts', 'ARABIC_B1_SKILLS');
const arabicProduction = load('lib/arabic/b1Sequenced.generated.ts', 'ARABIC_B1_PRODUCTION');
const iraqiSkills = load('lib/iraqi/b1Sequenced.generated.ts', 'IRAQI_B1_SKILLS');
const iraqiProduction = load('lib/iraqi/b1Sequenced.generated.ts', 'IRAQI_B1_PRODUCTION');

function countSkills(skills) {
  const byKind = { listening: 0, reading: 0 };
  for (const tasks of Object.values(skills)) for (const t of tasks) byKind[t.kind] += 1;
  return { total: byKind.listening + byKind.reading, byKind };
}

const DESCRIPTORS = [
  { id: 'L.B1.1', area: 'listening', descriptorFa: 'فهم نکتهٔ اصلی گفتار شمرده و روشن دربارهٔ موضوع‌های آشنا (کار، تحصیل، سلامت، رسانه) و برداشتن اطلاع مشخص از آن.', evidence: { lessonOrders: [1, 4, 6, 7, 10], checkSkills: ['listening'], independentTasks: 'listening' } },
  { id: 'L.B1.2', area: 'listening', descriptorFa: 'دنبال کردن بحث نسبتاً طولانی و تشخیص استدلال گوینده، حتی وقتی چند نکته پشت سر هم می‌آید.', evidence: { lessonOrders: [12, 13, 14], checkSkills: ['listening'], independentTasks: 'listening' }, statusOverride: 'partial', partialReasonFa: 'متن‌های شنیداری authored و کوتاه‌اند؛ بحث طبیعی و چندگوینده در دسترس نیست.' },
  { id: 'R.B1.1', area: 'reading', descriptorFa: 'خواندن متن واقعی دربارهٔ موضوع آشنا و یافتن اطلاعات، ترتیب رویداد و استدلال اصلی.', evidence: { lessonOrders: [3, 5, 7, 9, 10], checkSkills: ['reading'], independentTasks: 'reading' } },
  { id: 'R.B1.2', area: 'reading', descriptorFa: 'فهم پیام و ایمیل شخصی شامل احساس، خواسته و پیشنهاد، و تشخیص لحن آن.', evidence: { lessonOrders: [7, 11, 12], checkSkills: ['reading'], independentTasks: 'reading' } },
  { id: 'SI.B1.1', area: 'spoken-interaction', descriptorFa: 'کنار آمدن با بیشتر موقعیت‌هایی که در سفر و اقامت پیش می‌آید و طرح پرسش و پیگیری پاسخ.', evidence: { lessonOrders: [4, 9, 10], checkSkills: ['listening', 'grammar'], independentTasks: 'listening' } },
  { id: 'SI.B1.2', area: 'spoken-interaction', descriptorFa: 'ورود بی‌مقدمه به گفت‌وگو دربارهٔ موضوع آشنا، ادامه دادن آن و بازگرداندن موضوع به مسیر.', evidence: { lessonOrders: [1, 2, 8, 11], checkSkills: ['listening'], independentTasks: 'listening' } },
  { id: 'SI.B1.3', area: 'spoken-interaction', descriptorFa: 'بیان نظر با دلیل، مخالفت محترمانه، پرسیدن دلیل و پیشنهاد راه‌حل برای اختلاف.', evidence: { lessonOrders: [12, 13, 14], checkSkills: ['grammar', 'writing'], independentTasks: 'listening' } },
  { id: 'SP.B1.1', area: 'spoken-production', descriptorFa: 'توصیف پیوستهٔ تجربه و رویداد با ترتیب زمانی روشن و اشاره به احساس و نتیجه.', evidence: { lessonOrders: [2, 10, 14], checkSkills: [], production: true } },
  { id: 'SP.B1.2', area: 'spoken-production', descriptorFa: 'توضیح برنامه، تصمیم و دلیل آن، و پاسخ به پرسش دربارهٔ گزینه‌های جایگزین.', evidence: { lessonOrders: [3, 4, 5, 13], checkSkills: [], production: true } },
  { id: 'W.B1.1', area: 'written-production', descriptorFa: 'نوشتن متن پیوستهٔ ساده دربارهٔ موضوع آشنا با پیوند جمله‌ها و ترتیب منطقی.', evidence: { lessonOrders: [1, 5, 8, 9], checkSkills: ['writing'], production: true } },
  { id: 'W.B1.2', area: 'written-production', descriptorFa: 'نوشتن ایمیل یا پیام شخصی دربارهٔ تجربه، نظر و پیشنهاد با آغاز و پایان مناسب.', evidence: { lessonOrders: [7, 12, 14], checkSkills: ['writing'], production: true } },
  { id: 'WI.B1.1', area: 'written-interaction', descriptorFa: 'پاسخ نوشتاری به پیام و ادامهٔ یک تبادل چندنوبتی با پرسش و پاسخ.', evidence: { lessonOrders: [11, 12, 14], checkSkills: ['writing'], production: true }, statusOverride: 'partial', partialReasonFa: 'پیام authored هست، اما تبادل نوشتاری دوطرفه با همتا سنجیده نمی‌شود.' },
  { id: 'MED.B1.1', area: 'mediation', descriptorFa: 'رساندن نکتهٔ اصلی یک متن یا گفتار به شخص سوم و خلاصه کردن آن به زبان ساده.', evidence: { lessonOrders: [7, 14], checkSkills: [], artifacts: ['teacher-led summary prompt'] }, statusOverride: 'out-of-scope', partialReasonFa: 'تکلیف میانجی‌گری سنجیده‌شده در این نسخه طراحی نشده است.' },
  { id: 'PHON.B1.1', area: 'phonology', descriptorFa: 'تلفظ قابل فهم با تکیهٔ درست واژه و آهنگ پرسش، شرط و نقل قول در گفتار پیوسته.', evidence: { lessonOrders: [], checkSkills: [], artifacts: ['pronunciation field on every sentence', 'speaking checks'] }, statusOverride: 'partial', partialReasonFa: 'آوانویسی و بازخورد گفتاری هست، اما سنجش آوایی مستقل انجام نمی‌شود.' },
  { id: 'SOC.B1.1', area: 'sociolinguistic', descriptorFa: 'انتخاب لحن رسمی یا دوستانه بر اساس مخاطب و موقعیت (محل کار، خانواده، بازار).', evidence: { lessonOrders: [4, 12], checkSkills: ['grammar'], production: true }, statusOverride: 'partial', partialReasonFa: 'تفاوت لحن در متن‌ها هست، اما بازخورد خودکار برای انتخاب لحن وجود ندارد.' },
  { id: 'LING.B1.1', area: 'linguistic-range', descriptorFa: 'کاربرد زمان‌های گذشته/حال/آینده، شرط واقعی و خیالی، نقل قول، جملهٔ موصولی، مجهول‌نما و پیوندهای تضاد و علت.', evidence: { lessonOrders: [1, 6, 12, 13, 14], checkSkills: ['grammar'], production: true } },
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
    level: 'B1',
    contentRoot: language === 'ar' ? 'lib/arabic/b1.ts' : 'lib/iraqi/b1.ts',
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
  revision: 'ar-b1-gulf-iq-cefr-v1',
  generatedAt: '2026-12-02',
  alignmentType: 'internal-alignment',
  certification: 'none',
  descriptorBasis: 'CEFR (2020) B1 illustrative descriptors and Companion Volume interaction/mediation/phonology/sociolinguistic scales; descriptor texts here are Persian paraphrases for curriculum design, not official quotes.',
  metricTool: 'scripts/helpers/arabic-a1-cefr.cjs',
  claimFa: 'این سند هم‌ترازی درونی برنامهٔ درسی B1 با توصیف‌گرهای CEFR است؛ گواهی، مدرک رسمی یا معادل آزمون نیست.',
  tracks: [
    track({
      id: 'ar-b1-gulf',
      language: 'ar',
      variety: 'Emirati (Gulf) Arabic, Abu Dhabi/Dubai spoken register',
      lessons: arabicLessons,
      skills: arabicSkills,
      production: arabicProduction,
      bandNotes: [
        { band: 'lessons 1-5', maxSentenceTokens: 13, noteFa: 'موصولی، نقل قول، هدف، شرط و بودجه؛ جمله تا ۱۳ واژه.' },
        { band: 'lessons 6-10', maxSentenceTokens: 13, noteFa: 'سلامت، رسانه، فناوری، محیط و سفر؛ جملهٔ مرکب با پیوند.' },
        { band: 'lessons 11-14', maxSentenceTokens: 13, noteFa: 'شهر و هنر، مخالفت محترمانه، تثبیت دستور و جمع‌بندی روایت.' },
      ],
    }),
    track({
      id: 'iq-b1',
      language: 'iq',
      variety: 'Iraqi (Baghdadi) Arabic',
      lessons: iraqiLessons,
      skills: iraqiSkills,
      production: iraqiProduction,
      bandNotes: [
        { band: 'lessons 1-5', maxSentenceTokens: 13, noteFa: 'اللي، چان + مضارع، هدف، شرط و بودجه؛ جمله تا ۱۳ واژه.' },
        { band: 'lessons 6-10', maxSentenceTokens: 13, noteFa: 'صحة، إعلام، تكنولوجيا، بيئة وسفر بلهجة بغدادية.' },
        { band: 'lessons 11-14', maxSentenceTokens: 13, noteFa: 'مدينة وفن، اعتراض مهذب، تثبيت گرامر وجمع‌بندی.' },
      ],
    }),
  ],
  sharedOpenGaps: [
    { id: 'GAP-RECYCLE', fa: 'میانگین رویارویی هدف‌های واژگانی در جمله‌های هر مسیر ۱٫۲۹ (اماراتی) و ۱٫۳۲ (عراقی) است؛ در همهٔ ورودی بالاتر می‌رود اما به ۲ نمی‌رسد.', targetFa: 'رساندن میانگین رویارویی در جمله‌ها به ۲٫۰ در بازبینی بعد، بدون افزودن جملهٔ تازه.' },
    { id: 'GAP-AUDIO', fa: 'صوت انسانی ضبط‌شده برای هیچ‌کدام از دو مسیر وجود ندارد؛ شنیدن با TTS و آوانویسی تمرین می‌شود.', targetFa: 'افزودن دست‌کم یک نمونهٔ صوتی انسانی برای هر درس.' },
    { id: 'GAP-WRITE-IQ', fa: 'در مسیر عراقی تنها ۳ بررسی نوشتاری از ۴۳ بررسی هست (شنیداری ۱۳، گرامر ۱۳، خواندن ۱۴)؛ توزیع با مسیر اماراتی (۱۴ نوشتاری) برابر نیست.', targetFa: 'برابر کردن توزیع بدون تغییر شناسه‌های ثابت بررسی‌ها.' },
    { id: 'GAP-DISCUSS', fa: 'بحث چندگوینده و گفتار طبیعی برای توصیف‌گر «دنبال کردن بحث طولانی» ساخته نشده است؛ متن‌ها authored و کوتاه‌اند.', targetFa: 'افزودن دو فایل گفت‌وگوی چندنفره با پرسش استدلالی.' },
    { id: 'GAP-MED', fa: 'میانجی‌گری (خلاصه کردن متن برای شخص سوم) طراحی و سنجیده نشده است.', targetFa: 'افزودن یک تکلیف میانجی‌گری در درس ۱۴.' },
    { id: 'GAP-REGISTER', fa: 'لحن رسمی/دوستانه آموزش داده می‌شود اما بازخورد خودکار برای انتخاب لحن وجود ندارد.', targetFa: 'افزودن یک بررسی انتخاب لحن برای هر مسیر.' },
  ],
  trackNotes: [
    { track: 'ar-b1-gulf', fa: 'درس‌های ۱ تا ۱۴ از فصیح به گویش اماراتی بازنویسی شدند: ۱۱۲ جمله، ۵۸ نوبت صحنه، ۴۳ بررسی، ۲۸ تکلیف مهارت، ۱۴ خواستهٔ تولید و ۲۳۹ هدف واژگانی.' },
    { track: 'iq-b1', fa: 'متن بغدادی موجود پایه بود؛ همهٔ جمله‌ها، صحنه‌ها و بررسی‌ها بازنویسی و تکلیف مهارت و تولید افزوده شد: ۲۴۰ هدف واژگانی.' },
  ],
  closedGaps: [
    { id: 'CLOSED-CORE-AR-B1', fa: 'B1 عربی از فصیح به گویش اماراتی بازنویسی شد و همهٔ دارایی‌های تولیدشده دوباره ساخته شدند.' },
    { id: 'CLOSED-CORE-IQ-B1', fa: 'مسیر عراقی B1 تکلیف مهارت، تولید و بررسی ساخت‌یافته نداشت؛ اکنون ۲۸ تکلیف و ۱۴ خواستهٔ تولید دارد.' },
    { id: 'CLOSED-PRODUCTION-UI', fa: 'مرحلهٔ تولید و اتاق گفت‌وگو در هر دو صفحهٔ درس، سطح B1 را از روی levelId تشخیص می‌دهند.' },
  ],
};

fs.mkdirSync(path.join(root, 'docs/arabic-b1-cefr'), { recursive: true });
fs.writeFileSync(path.join(root, 'docs/arabic-b1-cefr/alignment.json'), JSON.stringify(alignment, null, 2) + '\n');
for (const t of alignment.tracks) console.log(t.id, JSON.stringify({ metrics: t.metrics, coverage: t.coverage }));
