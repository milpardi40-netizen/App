// Builds docs/arabic-b2-cefr/alignment.json from the live Emirati and Iraqi B1 inventories.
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

const arabicLessons = load('lib/arabic/b2.ts', 'ARABIC_B2_LESSONS');
const iraqiLessons = load('lib/iraqi/b2.ts', 'IRAQI_B2_LESSONS');
const arabicSkills = load('lib/arabic/b2Sequenced.generated.ts', 'ARABIC_B2_SKILLS');
const arabicProduction = load('lib/arabic/b2Sequenced.generated.ts', 'ARABIC_B2_PRODUCTION');
const iraqiSkills = load('lib/iraqi/b2Sequenced.generated.ts', 'IRAQI_B2_SKILLS');
const iraqiProduction = load('lib/iraqi/b2Sequenced.generated.ts', 'IRAQI_B2_PRODUCTION');

function countSkills(skills) {
  const byKind = { listening: 0, reading: 0 };
  for (const tasks of Object.values(skills)) for (const t of tasks) byKind[t.kind] += 1;
  return { total: byKind.listening + byKind.reading, byKind };
}

const DESCRIPTORS = [
  { id: 'L.B2.1', area: 'listening', descriptorFa: 'فهم گفتار نسبتاً طولانی و استدلال پیچیده دربارهٔ موضوع انتزاعی و تشخیص موضع و میزان قطعیت گوینده.', evidence: { lessonOrders: [1, 2, 6, 7, 14], checkSkills: ['listening'], independentTasks: 'listening' } },
  { id: 'L.B2.2', area: 'listening', descriptorFa: 'دنبال کردن سخنرانی، مستند و بحث گروهی چندگوینده و جدا کردن نکتهٔ اصلی از جزئیات.', evidence: { lessonOrders: [3, 10, 12, 14], checkSkills: ['listening'], independentTasks: 'listening' }, statusOverride: 'partial', partialReasonFa: 'متن‌های شنیداری authored و تک‌گوینده‌اند؛ بحث طبیعی چندنفره در دسترس نیست.' },
  { id: 'R.B2.1', area: 'reading', descriptorFa: 'خواندن مقاله، گزارش و متن تحلیلی دربارهٔ موضوع معاصر و تشخیص ساختار استدلال و شواهد.', evidence: { lessonOrders: [2, 7, 11, 14], checkSkills: ['reading'], independentTasks: 'reading' } },
  { id: 'R.B2.2', area: 'reading', descriptorFa: 'فهم مکاتبات و اسناد اداری و تشخیص لحن رسمی، تعهد و مهلت در آن‌ها.', evidence: { lessonOrders: [8, 12], checkSkills: ['reading'], independentTasks: 'reading' } },
  { id: 'SI.B2.1', area: 'spoken-interaction', descriptorFa: 'شرکت فعال در بحث و مناظره، دفاع از موضع با دلیل و پاسخ به استدلال طرف مقابل.', evidence: { lessonOrders: [1, 10, 14], checkSkills: ['grammar', 'writing'], production: true } },
  { id: 'SI.B2.2', area: 'spoken-interaction', descriptorFa: 'مذاکره دربارهٔ شرایط، دادن و گرفتن امتیاز و رسیدن به توافق روشن.', evidence: { lessonOrders: [4, 10], checkSkills: ['listening', 'grammar'], independentTasks: 'listening' } },
  { id: 'SI.B2.3', area: 'spoken-interaction', descriptorFa: 'بیان مخالفت محترمانه، پرسیدن دلیل و پیشنهاد گام‌به‌گام برای حل تعارض.', evidence: { lessonOrders: [9, 10, 13], checkSkills: ['grammar'], production: true } },
  { id: 'SP.B2.1', area: 'spoken-production', descriptorFa: 'ارائهٔ منظم گزارش یا تحلیل با ساختار روشن و نتیجه‌گیری مستدل.', evidence: { lessonOrders: [5, 11, 14], checkSkills: [], production: true } },
  { id: 'SP.B2.2', area: 'spoken-production', descriptorFa: 'توضیح مزیت و عیب گزینه‌ها و رسیدن به توصیهٔ نهایی با ذکر محدودیت‌ها.', evidence: { lessonOrders: [3, 4, 8], checkSkills: [], production: true } },
  { id: 'W.B2.1', area: 'written-production', descriptorFa: 'نوشتن گزارش تحلیلی یا متن استدلالی با ساختار، شواهد و نتیجه‌گیری.', evidence: { lessonOrders: [5, 7, 11], checkSkills: ['writing'], production: true } },
  { id: 'W.B2.2', area: 'written-production', descriptorFa: 'نوشتن نامه یا ایمیل رسمی با لحن مناسب، ارجاع، پیوست و درخواست روشن.', evidence: { lessonOrders: [8, 12], checkSkills: ['writing'], production: true } },
  { id: 'WI.B2.1', area: 'written-interaction', descriptorFa: 'تبادل نوشتاری رسمی چندنوبتی و پیگیری درخواست تا حصول پاسخ.', evidence: { lessonOrders: [12, 13], checkSkills: ['writing'], production: true }, statusOverride: 'partial', partialReasonFa: 'پاسخ authored هست، اما تبادل نوشتاری دوطرفه با همتا سنجیده نمی‌شود.' },
  { id: 'MED.B2.1', area: 'mediation', descriptorFa: 'خلاصه کردن گزارش یا بحث برای شخص سوم و رساندن نکتهٔ اصلی به زبان روشن.', evidence: { lessonOrders: [11, 14], checkSkills: [], artifacts: ['teacher-led summary prompt'] }, statusOverride: 'out-of-scope', partialReasonFa: 'تکلیف میانجی‌گری سنجیده‌شده در این نسخه طراحی نشده است.' },
  { id: 'PHON.B2.1', area: 'phonology', descriptorFa: 'آهنگ استدلال، مکث و تکیهٔ تأکید در گفتار پیوسته به‌گونه‌ای که موضع گوینده روشن باشد.', evidence: { lessonOrders: [], checkSkills: [], artifacts: ['pronunciation field on every sentence', 'speaking checks'] }, statusOverride: 'partial', partialReasonFa: 'آوانویسی و بازخورد گفتاری هست، اما سنجش آوایی مستقل انجام نمی‌شود.' },
  { id: 'SOC.B2.1', area: 'sociolinguistic', descriptorFa: 'انتخاب لحن رسمی، اداری یا دوستانه بر اساس مخاطب و موقعیت و نگه داشتن آن در کل متن.', evidence: { lessonOrders: [8, 12], checkSkills: ['writing'], production: true }, statusOverride: 'partial', partialReasonFa: 'تفاوت لحن آموزش داده می‌شود، اما بازخورد خودکار برای انتخاب لحن وجود ندارد.' },
  { id: 'LING.B2.1', area: 'linguistic-range', descriptorFa: 'کاربرد وجه التزامی و مجزوم، مجهول و اسم مفعول، افعال مشتق و پیوندهای استدلالی در جملهٔ مرکب.', evidence: { lessonOrders: [7, 11, 13, 14], checkSkills: ['grammar'], production: true } },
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
    level: 'B2',
    contentRoot: language === 'ar' ? 'lib/arabic/b2.ts' : 'lib/iraqi/b2.ts',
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
  revision: 'ar-b2-gulf-iq-cefr-v1',
  generatedAt: '2026-12-02',
  alignmentType: 'internal-alignment',
  certification: 'none',
  descriptorBasis: 'CEFR (2020) B2 illustrative descriptors and Companion Volume interaction/mediation/phonology/sociolinguistic scales; descriptor texts here are Persian paraphrases for curriculum design, not official quotes.',
  metricTool: 'scripts/helpers/arabic-a1-cefr.cjs',
  claimFa: 'این سند هم‌ترازی درونی برنامهٔ درسی B2 با توصیف‌گرهای CEFR است؛ گواهی، مدرک رسمی یا معادل آزمون نیست.',
  tracks: [
    track({
      id: 'ar-b2-gulf',
      language: 'ar',
      variety: 'Emirati (Gulf) Arabic, Abu Dhabi/Dubai spoken register',
      lessons: arabicLessons,
      skills: arabicSkills,
      production: arabicProduction,
      bandNotes: [
        { band: 'lessons 1-5', maxSentenceTokens: 14, noteFa: 'موصولی، نقل قول، هدف، شرط و بودجه؛ جمله تا ۱۴ واژه.' },
        { band: 'lessons 6-10', maxSentenceTokens: 14, noteFa: 'سلامت، رسانه، فناوری، محیط و سفر؛ جملهٔ مرکب با پیوند استدلالی.' },
        { band: 'lessons 11-14', maxSentenceTokens: 14, noteFa: 'شهر و هنر، مخالفت محترمانه، تثبیت دستور و جمع‌بندی گزارش.' },
      ],
    }),
    track({
      id: 'iq-b2',
      language: 'iq',
      variety: 'Iraqi (Baghdadi) Arabic',
      lessons: iraqiLessons,
      skills: iraqiSkills,
      production: iraqiProduction,
      bandNotes: [
        { band: 'lessons 1-5', maxSentenceTokens: 14, noteFa: 'اللي، چان + مضارع، هدف، شرط و بودجه؛ جمله تا ۱۴ واژه.' },
        { band: 'lessons 6-10', maxSentenceTokens: 14, noteFa: 'صحة، إعلام، تكنولوجيا، بيئة وسفر بلهجة بغدادية.' },
        { band: 'lessons 11-14', maxSentenceTokens: 14, noteFa: 'مدينة وفن، اعتراض مهذب، تثبيت گرامر وجمع‌بندی.' },
      ],
    }),
  ],
  sharedOpenGaps: [
    { id: 'GAP-RECYCLE', fa: 'میانگین رویارویی هدف‌های واژگانی در جمله‌های هر مسیر ۱٫۳۱ (اماراتی) و ۱٫۳۲ (عراقی) است؛ در همهٔ ورودی بالاتر می‌رود اما به ۲ نمی‌رسد.', targetFa: 'رساندن میانگین رویارویی در جمله‌ها به ۲٫۰ در بازبینی بعد، بدون افزودن جملهٔ تازه.' },
    { id: 'GAP-AUDIO', fa: 'صوت انسانی ضبط‌شده برای هیچ‌کدام از دو مسیر وجود ندارد؛ شنیدن با TTS و آوانویسی تمرین می‌شود.', targetFa: 'افزودن دست‌کم یک نمونهٔ صوتی انسانی برای هر درس.' },
    { id: 'GAP-WRITE-IQ', fa: 'در مسیر عراقی تنها ۳ بررسی نوشتاری از ۴۳ بررسی هست (شنیداری ۱۳، گرامر ۱۳، خواندن ۱۴)؛ توزیع با مسیر اماراتی (۱۴ نوشتاری) برابر نیست.', targetFa: 'برابر کردن توزیع بدون تغییر شناسه‌های ثابت بررسی‌ها.' },
    { id: 'GAP-DISCUSS', fa: 'بحث چندگوینده و گفتار طبیعی برای توصیف‌گر «دنبال کردن بحث طولانی» ساخته نشده است؛ متن‌ها authored و کوتاه‌اند.', targetFa: 'افزودن دو فایل گفت‌وگوی چندنفره با پرسش استدلالی.' },
    { id: 'GAP-MED', fa: 'میانجی‌گری (خلاصه کردن متن برای شخص سوم) طراحی و سنجیده نشده است.', targetFa: 'افزودن یک تکلیف میانجی‌گری در درس ۱۴.' },
    { id: 'GAP-REGISTER', fa: 'لحن رسمی/دوستانه آموزش داده می‌شود اما بازخورد خودکار برای انتخاب لحن وجود ندارد.', targetFa: 'افزودن یک بررسی انتخاب لحن برای هر مسیر.' },
  ],
  trackNotes: [
    { track: 'ar-b2-gulf', fa: 'درس‌های ۱ تا ۱۴ از فصیح به گویش اماراتی بازنویسی شدند: ۱۱۲ جمله، ۵۶ نوبت صحنه، ۴۳ بررسی، ۲۸ تکلیف مهارت، ۱۴ خواستهٔ تولید و ۲۲۰ هدف واژگانی.' },
    { track: 'iq-b2', fa: 'متن بغدادی موجود پایه بود؛ همهٔ جمله‌ها، صحنه‌ها و بررسی‌ها بازنویسی و تکلیف مهارت و تولید افزوده شد: ۲۲۰ هدف واژگانی.' },
  ],
  closedGaps: [
    { id: 'CLOSED-CORE-AR-B2', fa: 'B2 عربی از فصیح به گویش اماراتی بازنویسی شد و همهٔ دارایی‌های تولیدشده دوباره ساخته شدند.' },
    { id: 'CLOSED-CORE-IQ-B2', fa: 'مسیر عراقی B2 تکلیف مهارت، تولید و بررسی ساخت‌یافته نداشت؛ اکنون ۲۸ تکلیف و ۱۴ خواستهٔ تولید دارد.' },
    { id: 'CLOSED-PRODUCTION-UI', fa: 'مرحلهٔ تولید و اتاق گفت‌وگو در هر دو صفحهٔ درس، سطح B2 را از روی levelId تشخیص می‌دهند.' },
  ],
};

fs.mkdirSync(path.join(root, 'docs/arabic-b2-cefr'), { recursive: true });
fs.writeFileSync(path.join(root, 'docs/arabic-b2-cefr/alignment.json'), JSON.stringify(alignment, null, 2) + '\n');
for (const t of alignment.tracks) console.log(t.id, JSON.stringify({ metrics: t.metrics, coverage: t.coverage }));
