import type { IraqiLesson } from './content';

/**
 * Iraqi (Baghdadi) B2 — Part 2 (Lessons 08 to 14)
 * Civic rights & law -> arts & critical aesthetics -> complex negotiation ->
 * analytical writing -> formal correspondence -> B2 grammar consolidation -> B2 capstone.
 */
export const IRAQI_B2_PART2: IraqiLesson[] = [
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۸ (B2): حقوق شهروندی، قانون و قانون اساسی ۲۰۰۵
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-b2-08-civic-rights-law-public-policy',
    levelId: 4,
    order: 8,
    section: 'fluency',
    unitId: 'iq-b2-u3',
    unitTitle: 'بخش ۳: روان‌شناسی و حقوق',
    unitTitleAr: 'علم النفس والحقوق',
    title: 'حقوق شهروندی و قانون اساسی عراق ۲۰۰۵',
    subtitle: 'الدستور، الحقوق والواجبات و دولة القانون',
    situation: 'جلسهٔ گفت‌وگوی مدنی با یک وکیل عراقی: قانون اساسی ۲۰۰۵ عراق، حقوق شهروندی و اجرای آن.',
    teachingFa:
      'هدف: دربارهٔ قانون و شهروندی بحث کنید: «الدستور العراقي ٢٠٠٥», «دولة القانون»، «الحقوق والواجبات»، «المرجعية القانونية».\n' +
      'نکته: قانون اساسی مصوب ۲۰۰۵ ساختار عراق را «دولة اتحادية» (دولت فدرال) تعریف می‌کند.',
    durationMinutes: 10,
    sentences: [
      {
        id: 'iq-b2-08-s1',
        ar: 'الدستور العراقي ٢٠٠٥ أساس الدولة',
        fa: 'قانون اساسی عراق ۲۰۰۵ پایه‌ی دولت است',
        pronunciation: 'ad-dus-TŌR il-ʿa-ra-qi al-fēn w ḳHAM-sa a-SĀS ad-da-WLA',
        pattern: 'تعريف + اسم + خبر',
        vocabulary: [
          { word: 'الدستور', meaning: 'قانون اساسی', root: 'د س ت ر', core: true },
        ],
      },
      {
        id: 'iq-b2-08-s2',
        ar: 'العراق دولة اتحادية بحسب الدستور',
        fa: 'عراق طبق قانون اساسی دولت فدرال است',
        pronunciation: 'il-ʿI-rāq DAW-la ti-ḤĀ-di-yya bi-ḥa-SAB ad-dus-TŌR',
        pattern: 'اسم + خبر + ظرف',
        vocabulary: [
          { word: 'دولة اتحادية', meaning: 'دولت فدرال', root: 'ء ح د', core: true },
        ],
      },
      {
        id: 'iq-b2-08-s3',
        ar: 'الحقوق والواجبات مرتبطة ببعضها',
        fa: 'حقوق و تکالیف به هم گره خورده‌اند',
        pronunciation: 'al-Ḥu-QŌQ wal-wa-ji-BĀT mar-BOO-ṭa bi-baʿ-ḍa',
        pattern: 'تعريف + خبر + إضافة',
        vocabulary: [
          { word: 'الحقوق والواجبات', meaning: 'حقوق و تکالیف', root: 'ح ق ق', core: true },
        ],
      },
      {
        id: 'iq-b2-08-s4',
        ar: 'دولة القانون أساس النظام الديمقراطي',
        fa: 'حاکمیت قانون پایه‌ی نظام دموکراتیک است',
        pronunciation: 'Daw-la l-qa-NŌN a-SĀS in-ni-ZĀM id-di-muq-rĀ-ṭi',
        pattern: 'تعريف + خبر + إضافة',
        vocabulary: [
          { word: 'دولة القانون', meaning: 'حاکمیت قانون', root: 'ق ن ن', core: true },
        ],
      },
      {
        id: 'iq-b2-08-s5',
        ar: 'حق المواطن في التعليم والصحة مضمون',
        fa: 'حق شهروند در آموزش و بهداشت تضمین شده است',
        pronunciation: 'ḤAQ il-mu-wĀ-ṭin fi t-taʿ-LEEM waṣ-ṣiḥ-ḤA maḍ-MOON',
        pattern: 'تعريف + خبر + مفعول',
        vocabulary: [
          { word: 'مضمون', meaning: 'تضمین شده', root: 'ض م ن', core: true },
        ],
      },
      {
        id: 'iq-b2-08-s6',
        ar: 'المرجعية القانونية تقرر المصير',
        fa: 'مرجعیت قانونی سرنوشت را تعیین می‌کند؛ یعنی قانون مرجع نهایی است',
        pronunciation: 'al-mar-ga-ʿee-yya l-qa-NOO-ni-yya ti-qar-RIR il-ma-ṢEER',
        pattern: 'تعريف + مضارع + مفعول',
        vocabulary: [
          { word: 'المرجعية القانونية', meaning: 'مرجعیت قانونی', root: 'ر ج ع', core: true },
        ],
      },
      {
        id: 'iq-b2-08-s7',
        ar: 'النقاش الديمقراطي سمة للعراق الجديد',
        fa: 'گفت‌وگوی دموکراتیک ویژگی عراق نوین است',
        pronunciation: 'in-na-qĀSH id-di-muq-rĀ-ṭi si-ma lil-ʿI-rāq il-ja-DĪD',
        pattern: 'تعريف + صفة + خبر + ل',
        vocabulary: [
          { word: 'سمة', meaning: 'ویژگی/خصلت', root: 'و س م', core: true },
        ],
      },
      {
        id: 'iq-b2-08-s8',
        ar: 'المواطن المطلع على القانون يحمي نفسه',
        fa: 'شهروند آگاه از قانون خودش را محافظت می‌کند',
        pronunciation: 'il-mu-wĀ-ṭin il-mut-ṭa-liʿ ʿa-la l-qa-NŌN yi-ḤMI naf-sih',
        pattern: 'موصوف + صفة + مضارع',
        vocabulary: [
          { word: 'المطلع على القانون', meaning: 'آگاه از قانون', root: 'ط ل ع', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'المحامي المدني', ar: 'شنو أهم بند بالدستور العراقي؟', fa: 'مهم‌ترین بند قانون اساسی عراق چیه؟' },
      { speaker: 'learner', ar: 'دولة القانون أساس النظام الديمقراطي.', fa: 'حاکمیت قانون پایه‌ی نظام دموکراتیک است.' },
      { speaker: 'partner', name: 'المحامي المدني', ar: 'والحقوق والواجبات؟', fa: 'و حقوق و تکالیف؟' },
      { speaker: 'learner', ar: 'الحقوق والواجبات مرتبطة ببعضها.', fa: 'حقوق و تکالیف به هم گره خورده‌اند.' },
    ],
    checks: [
      { id: 'iq-b2-08-c1', skill: 'reading', prompt: '«دولة اتحادية» یعنی؟', options: ['دولت فدرال', 'دولت مرکزی', 'دولت موقت', 'دولت محلی'], answers: ['دولت فدرال'], explanation: 'عراق طبق قانون اساسی ۲۰۰۵ دولت فدرال است.' },
      { id: 'iq-b2-08-c2', skill: 'listening', prompt: '«حق المواطن في التعليم والصحة مضمون» یعنی؟', options: ['حق شهروند در آموزش و بهداشت تضمین شده است', 'آموزش و بهداشت مجانی نیست', 'شهروند حق ندارد', 'بهداشت حق نیست'], answers: ['حق شهروند در آموزش و بهداشت تضمین شده است'], explanation: '«مضمون» = تضمین شده.' },
      { id: 'iq-b2-08-c3', skill: 'grammar', prompt: '«قانون اساسی» به عراقی کدام است؟', options: ['الدستور', 'القانون', 'الحكومة', 'النظام'], answers: ['الدستور'], explanation: '«الدستور» = قانون اساسی.' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۹ (B2): هنر، نقد ادبی و زیبایی‌شناسی: السیاب و الجواهري
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-b2-09-arts-literary-criticism-aesthetics',
    levelId: 4,
    order: 9,
    section: 'fluency',
    unitId: 'iq-b2-u3',
    unitTitle: 'بخش ۳: روان‌شناسی و حقوق',
    unitTitleAr: 'علم النفس والحقوق',
    title: 'شعر عراقی مدرن: نقد و زیبایی‌شناسی',
    subtitle: 'بدر الشاکر السیاب، ريادة التجديد و القصيدة الحرة',
    situation: 'نقد ادبی در کافهٔ فرهنگی بغداد: شعر نو عراقی و آغازگر آن بدر شاکر السیاب و دوستش الجواهري.',
    teachingFa:
      'هدف: نقد ادبی را به عراقی تمرین کنید: «الشعر الحر» (شعر نو/آزاد), «ريادة التجديد» (پیشگامی نوسازی), «القصيدة العمودية» (شعر کلاسیک).\n' +
      'السیاب (1926-1964) آغازگر شعر نو عربی است؛ «وشم الرماد»، «أنشودة المطر» از آثار اوست.',
    durationMinutes: 10,
    sentences: [
      {
        id: 'iq-b2-09-s1',
        ar: 'بدر الشاكر السیاب ریّد الشعر الحر',
        fa: 'بدر شاکر السیاب آغازگر شعر نو بود',
        pronunciation: 'ba-der ish-sha-KIR is-si-YAB ra-ee-ed ish-shiʿ-ir il-ḤOR',
        pattern: 'الموصوف + خبر',
        vocabulary: [
          { word: 'الشعر الحر', meaning: 'شعر نو/آزاد', root: 'ح ر ر', core: true },
        ],
      },
      {
        id: 'iq-b2-09-s2',
        ar: 'أنشودة المطر أعظم قصيدة عنده',
        fa: 'قصیدهٔ سرود باران بزرگ‌ترین اثر اوست',
        pronunciation: 'un-sho-dat il-ma-ṬAR aʿ-ḍAM qa-ṢEE-da ʿin-dih',
        pattern: 'تعريف + أفعل تفضيل + إضافة',
        vocabulary: [
          { word: 'أنشودة المطر', meaning: 'سرود باران (اثر السیاب)', root: 'ن ش د', core: true },
        ],
      },
      {
        id: 'iq-b2-09-s3',
        ar: 'الجواهري ظل محافظاً على القصيدة العمودية',
        fa: 'الجواهري وفادار به قصیدهٔ کلاسیک ماند',
        pronunciation: 'il-jaw-ha-RI ḍal mu-ḤĀ-fi-ḍan ʿa-la l-qa-ṢEE-da l-ʿa-moo-DI-yya',
        pattern: 'ضمير + فعل ناسخ + خبر (حال)',
        vocabulary: [
          { word: 'القصيدة العمودية', meaning: 'شعر کلاسیک (قصیده)', root: 'ع م د', core: true },
        ],
      },
      {
        id: 'iq-b2-09-s4',
        ar: 'التجديد مو نفي للتراث',
        fa: 'نوسازی نفی سنت نیست',
        pronunciation: 'it-taj-DEED mō NA-fi lit-tu-RĀ-th',
        pattern: 'تعريف + مو + اسم',
        vocabulary: [
          { word: 'التجديد', meaning: 'نوسازی', root: 'ج د د', core: true },
          { word: 'التراث', meaning: 'میراث/سنت', root: 'و ر ث', core: true },
        ],
      },
      {
        id: 'iq-b2-09-s5',
        ar: 'الرمزية ميزة في شعر السیاب',
        fa: 'نمادین‌گرایی ویژگی شعر السیاب است',
        pronunciation: 'ir-ram-ze-yya mī-za fi SHIʿ-ir is-si-YAB',
        pattern: 'تعريف + خبر + ل + اسم',
        vocabulary: [
          { word: 'الرمزية', meaning: 'نمادگرایی', root: 'ر م ز', core: true },
        ],
      },
      {
        id: 'iq-b2-09-s6',
        ar: 'القصيدة الحديثة صياغة وجدانية',
        fa: 'قصیدهٔ مدرن بیان عاطفی است',
        pronunciation: 'il-qa-ṢEE-da l-ḥa-DEE-tha ṣi-yĀ-ra wuj-dĀ-niy-ya',
        pattern: 'تعريف + صفة + خبر',
        vocabulary: [
          { word: 'صياغة وجدانية', meaning: 'بیان عاطفی', root: 'ص و غ', core: true },
        ],
      },
      {
        id: 'iq-b2-09-s7',
        ar: 'النقد الأدبي مو رد فعل، بل تحليل',
        fa: 'نقد ادبی واکنش نیست، بلکه تحلیل است',
        pronunciation: 'in-NAQD il-ad-BI mō RADD fiʿ-il bal taḥ-LEEL',
        pattern: 'تعريف + مو + اسم + بل + اسم',
        vocabulary: [
          { word: 'النقد الأدبي', meaning: 'نقد ادبی', root: 'ن ق د', core: true },
          { word: 'تحليل', meaning: 'تحلیل', root: 'ح ل ل', core: true },
        ],
      },
      {
        id: 'iq-b2-09-s8',
        ar: 'بغداد أنجبت أعظم شعراء العربية',
        fa: 'بغداد بزرگ‌ترین شاعران عرب را پروراند',
        pronunciation: 'BAGH-dād an-JA-bat aʿ-ḍAM shuʿa-RĀ il-ʿa-ra-BI-yya',
        pattern: 'فاعل + فعل + مفعول',
        vocabulary: [
          { word: 'أنجبت', meaning: 'پروراند/زاده کرد', root: 'ن ج ب', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'الناقد الأدبي', ar: 'شنو رأيك بالشعر الحر العراقي؟', fa: 'نظرت دربارهٔ شعر نو عراقی چیه؟' },
      { speaker: 'learner', ar: 'بدر الشاكر السیاب ریّد الشعر الحر.', fa: 'بدر شاکر السیاب آغازگر شعر نو بود.' },
      { speaker: 'partner', name: 'الناقد الأدبي', ar: 'والجواهري؟', fa: 'و الجواهري؟' },
      { speaker: 'learner', ar: 'الجواهري ظل محافظاً على القصيدة العمودية.', fa: 'الجواهري وفادار به قصیده‌ی کلاسیک ماند.' },
    ],
    checks: [
      { id: 'iq-b2-09-c1', skill: 'reading', prompt: 'بدر شاکر السیاب چه کسی بود؟', options: ['آغازگر شعر نو عربی', 'پادشاه عراقی', 'نویسنده‌ای کلاسیک', 'خواننده‌ای عامیانه'], answers: ['آغازگر شعر نو عربی'], explanation: 'السیاب آغازگر شعر آزاد بود.' },
      { id: 'iq-b2-09-c2', skill: 'listening', prompt: '«الشعر الحر» یعنی؟', options: ['شعر نو/آزاد', 'شعر حماسی', 'شعر کلاسیک', 'شعر کودکانه'], answers: ['شعر نو/آزاد'], explanation: '«الحر» = آزاد.' },
      { id: 'iq-b2-09-c3', skill: 'grammar', prompt: '«نوسازی نفی سنت نیست» به عراقی کدام است؟', options: ['التجديد مو نفي للتراث', 'التجديد نفي للتراث', 'التجديد أكيد للتراث', 'التجديد ضد للتراث'], answers: ['التجديد مو نفي للتراث'], explanation: '«مو» نفی کیفیت.' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۱۰ (B2): مذاکرهٔ پیچیده، اقناع و حل تعارض حرفه‌ای
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-b2-10-complex-negotiation-persuasion-conflict',
    levelId: 4,
    order: 10,
    section: 'fluency',
    unitId: 'iq-b2-u4',
    unitTitle: 'بخش ۴: مناظره و نگارش تحلیلی',
    unitTitleAr: 'المناظرة والكتابة التحليلية',
    title: 'مذاکرهٔ پیچیده و اقناع حرفه‌ای',
    subtitle: 'التفاوض، الإقناع و إدارة الصراع',
    situation: 'مذاکرهٔ تجاری-سیاسی بین ایران و عراق: اقناع طرف مقابل و مدیریت تنش.',
    teachingFa:
      'هدف: مذاکره کنید: «نجرب هذا الاقتراح» (این پیشنهاد را امتحان کنیم), «الإقناع يحتاج حجج قوية», «الصراع لا يحل إلا بالحوار».\n' +
      'نکته: در مذاکرهٔ عراقی، ادب و احترام مقدم بر همه‌چیز است؛ «الكلمة الحلوة» (حرف خوب) حتی در سخت‌ترین مذاکرات راه را باز می‌کند.',
    durationMinutes: 10,
    sentences: [
      {
        id: 'iq-b2-10-s1',
        ar: 'دعونا نجرب هالاقتراح',
        fa: 'بیایید این پیشنهاد را امتحان کنیم',
        pronunciation: 'daʿOO-na na-JAR-rib ha-l-iq-ti-RĀḤ',
        pattern: 'أمر جماعي + مضارع',
        vocabulary: [
          { word: 'الاقتراح', meaning: 'پیشنهاد', root: 'ق ر ح', core: true },
        ],
      },
      {
        id: 'iq-b2-10-s2',
        ar: 'الإقناع يحتاج حجج قوية ومنطقية',
        fa: 'اقناع به استدلال‌های قوی و منطقی نیاز دارد',
        pronunciation: 'il-iq-NĀʿ yi-ḤTĀJ ḥu-JAJ qu-WI-yya wa-man-ṭi-QI-yya',
        pattern: 'تعريف + مضارع + مفعول',
        vocabulary: [
          { word: 'الإقناع', meaning: 'اقناع', root: 'ق ن ع', core: true },
          { word: 'حجج', meaning: 'استدلال‌ها/حجت‌ها', root: 'ح ج ج', core: true },
        ],
      },
      {
        id: 'iq-b2-10-s3',
        ar: 'الصراع لا يحل إلا بالحوار',
        fa: 'تنش فقط با گفت‌وگو حل می‌شود',
        pronunciation: 'iṣ-Ṣi-RĀʿ lā yi-ḤALL illā bil-ḥi-WĀR',
        pattern: 'تعريف + لا + حصر (إلا)',
        vocabulary: [
          { word: 'الصراع', meaning: 'تنش/تعارض', root: 'ص ر ع', core: true },
        ],
      },
      {
        id: 'iq-b2-10-s4',
        ar: 'الكلمة الحلوة تفتح كل الأبواب',
        fa: 'حرف شیرین همه‌ی درها را باز می‌کند',
        pronunciation: 'il-kal-ma l-ḤIL-wa tif-TAḤ kul il-ab-WĀB',
        pattern: 'تعريف + صفة + مضارع',
        vocabulary: [
          { word: 'الكلمة الحلوة', meaning: 'حرف شیرین/مؤدبانه', root: 'ح ل و', core: true },
        ],
      },
      {
        id: 'iq-b2-10-s5',
        ar: 'نتفاوض على أساس المصلحة المشتركة',
        fa: 'روی پایهٔ منفعت مشترک مذاکره می‌کنیم',
        pronunciation: 'na-t-fa-WAḌ ʿa-la as-SĀS il-maṣ-LA-ḥa l-mu-SH-ta-ra-ka',
        pattern: 'مضارع جمع + على + إضافة',
        vocabulary: [
          { word: 'نتفاوض', meaning: 'مذاکره می‌کنیم', root: 'ف و ض', core: true },
          { word: 'المصلحة المشتركة', meaning: 'منفعت مشترک', root: 'ص ل ح', core: true },
        ],
      },
      {
        id: 'iq-b2-10-s6',
        ar: 'لازم نفهم موقف الطرف الثاني',
        fa: 'حتماً باید موضع طرف مقابل را بفهمیم',
        pronunciation: 'LA-zim nif-ham MAW-qif aṭ-ṭar-af ith-tha-NI',
        pattern: 'لازم + مضارع + مفعول',
        vocabulary: [
          { word: 'موقف', meaning: 'موضع', root: 'و ق ف', core: true },
        ],
      },
      {
        id: 'iq-b2-10-s7',
        ar: 'التنازلات الصغيرة تصنع الاتفاق الكبير',
        fa: 'امتیازهای کوچک توافق بزرگ می‌سازند',
        pronunciation: 'it-ta-NĀ-za-LĀT iṣ-ṣa-GHEE-ra tiṢ-naʿ il-it-ti-FAQ il-ka-BEER',
        pattern: 'تعريف + مضارع + مفعول',
        vocabulary: [
          { word: 'التنازلات', meaning: 'امتیازها/مصالحه‌ها', root: 'ن ز ل', core: true },
        ],
      },
      {
        id: 'iq-b2-10-s8',
        ar: 'الفرق بين الفوز والانسحاب هو الاحترام',
        fa: 'فرق بین بردن و کنار کشیدن، احترام است',
        pronunciation: 'il-FA-riq BEIN il-fōz wil-in-si-ḤĀB HU-wa lil-iḥ-ti-RĀM',
        pattern: 'تعريف + بين + خبر',
        vocabulary: [
          { word: 'الانسحاب', meaning: 'کناره‌گیری', root: 'س ح ب', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'الوسيط', ar: 'دعونا نجرب هذا الاقتراح.', fa: 'بیایید این پیشنهاد را امتحان کنیم.' },
      { speaker: 'learner', ar: 'نتفاوض على أساس المصلحة المشتركة.', fa: 'روی پایهٔ منفعت مشترک مذاکره می‌کنیم.' },
      { speaker: 'partner', name: 'الوسيط', ar: 'والتنازلات؟', fa: 'و امتیازها؟' },
      { speaker: 'learner', ar: 'التنازلات الصغيرة تصنع الاتفاق الكبير.', fa: 'امتیازهای کوچک توافق بزرگ می‌سازند.' },
    ],
    checks: [
      { id: 'iq-b2-10-c1', skill: 'listening', prompt: '«الصراع لا يحل إلا بالحوار» یعنی؟', options: ['تنش فقط با گفت‌وگو حل می‌شود', 'تنش با زور حل می‌شود', 'گفت‌وگو فایده‌ای ندارد', 'حل‌وفصل ممکن نیست'], answers: ['تنش فقط با گفت‌وگو حل می‌شود'], explanation: 'حصر با «إلا».' },
      { id: 'iq-b2-10-c2', skill: 'reading', prompt: '«نتفاوض» یعنی؟', options: ['مذاکره می‌کنیم', 'دعوا می‌کنیم', 'می‌رویم', 'می‌خوریم'], answers: ['مذاکره می‌کنیم'], explanation: '«نتفاوض» = مذاکره می‌کنیم.' },
      { id: 'iq-b2-10-c3', skill: 'grammar', prompt: '«حرف شیرین همه‌ی درها را باز می‌کند» به عراقی کدام است؟', options: ['الكلمة الحلوة تفتح كل الأبواب', 'الكلمة المرة تفتح كل الأبواب', 'الكلمة الحلوة تقفل كل الأبواب', 'الكلمة الحلوة ما تفتح شي'], answers: ['الكلمة الحلوة تفتح كل الأبواب'], explanation: 'ضرب‌المثل اقناع.' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۱۱ (B2): گزارش تحلیلی و ترکیب شواهد
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-b2-11-analytical-reports-evidence-synthesis',
    levelId: 4,
    order: 11,
    section: 'fluency',
    unitId: 'iq-b2-u4',
    unitTitle: 'بخش ۴: مناظره و نگارش تحلیلی',
    unitTitleAr: 'المناظرة والكتابة التحليلية',
    title: 'گزارش تحلیلی و ترکیب شواهد',
    subtitle: 'كتابة التقرير، الشواهد والاستنتاج',
    situation: 'نگارش گزارش تحلیلی دربارهٔ وضعیت آب عراق برای یک نهاد بین‌المللی.',
    teachingFa:
      'هدف: گزارش بنویسید: ساختار («مقدمة، عرض، استنتاج»), «الشواهد» (شواهد), «التحليل» (تحلیل), «التوصيات» (توصیه‌ها).\n' +
      'نکته: گزارش حرفه‌ای = شواهد + تحلیل + توصیه؛ نه فقط توصیف.',
    durationMinutes: 10,
    sentences: [
      {
        id: 'iq-b2-11-s1',
        ar: 'كتابة التقرير تحتاج هيكل واضح',
        fa: 'نگارش گزارش نیاز به ساختار روشن دارد',
        pronunciation: 'ki-TA-ba t-taq-RIR ti-ḤTĀJ HEY-kal WĀ-ḍiḥ',
        pattern: 'مصدر + مضارع + مفعول + صفة',
        vocabulary: [
          { word: 'هيكل', meaning: 'ساختار', root: 'هـ ك ل', core: true },
        ],
      },
      {
        id: 'iq-b2-11-s2',
        ar: 'الشواهد أقوى من الآراء',
        fa: 'شواهد قوی‌تر از نظرات‌اند',
        pronunciation: 'ish-SHA-WA-hid AQ-wa min il-AA-RĀ',
        pattern: 'تعريف + أفعل تفضيل + من',
        vocabulary: [
          { word: 'الشواهد', meaning: 'شواهد/ادله', root: 'ش هـ د', core: true },
        ],
      },
      {
        id: 'iq-b2-11-s3',
        ar: 'التحليل يبدأ من البيانات أولاً',
        fa: 'تحلیل از داده‌ها آغاز می‌شود',
        pronunciation: 'it-taḥ-LEEL yi-BA-da min il-ba-ya-NAT AW-wa-lan',
        pattern: 'تعريف + مضارع + من + مكان',
        vocabulary: [
          { word: 'البيانات', meaning: 'داده‌ها', root: 'ب ي ن', core: true },
        ],
      },
      {
        id: 'iq-b2-11-s4',
        ar: 'التوصيات يجب أن تكون قابلة للتنفيذ',
        fa: 'توصیه‌ها باید قابل اجرا باشند',
        pronunciation: 'it-taw-ṢI-yĀT ya-JIB an ta-KOON QA-bil-la lit-tan-FEETH',
        pattern: 'تعريف + وجوب + خبر',
        vocabulary: [
          { word: 'التوصيات', meaning: 'توصیه‌ها', root: 'و ص ي', core: true },
          { word: 'قابلة للتنفيذ', meaning: 'قابل اجرا', root: 'ن ف ذ', core: true },
        ],
      },
      {
        id: 'iq-b2-11-s5',
        ar: 'التقرير النهائي يسلم الخميس القادم',
        fa: 'گزارش نهایی پنجشنبهٔ آینده تحویل داده می‌شود',
        pronunciation: 'it-taq-RIR in-ni-HA-yi yi-SAL-lam il-kha-MĪS il-qa-DİM',
        pattern: 'تعريف + مضارع + ظرف زمان',
        vocabulary: [
          { word: 'يسلم', meaning: 'تحویل داده می‌شود', root: 'س ل م', core: true },
        ],
      },
      {
        id: 'iq-b2-11-s6',
        ar: 'المقدمة تلخّص المشكلة بوضوح',
        fa: 'مقدمه مسئله را روشن خلاصه می‌کند',
        pronunciation: 'il-mu-qad-da-ma tal-KHAA-ṣil ish-shuk-la bi-wu-ḍOOḤ',
        pattern: 'تعريف + مضارع + مفعول + ظرف',
        vocabulary: [
          { word: 'المقدمة', meaning: 'مقدمه', root: 'ق د م', core: true },
          { word: 'تلخص', meaning: 'خلاصه می‌کند', root: 'ل خ ص', core: true },
        ],
      },
      {
        id: 'iq-b2-11-s7',
        ar: 'الاستنتاج مبني على الأرقام',
        fa: 'نتیجه‌گیری بر اساس اعداد است',
        pronunciation: 'il-is-tin-TAJ mab-ni ‘a-la l-AR-qĀm',
        pattern: 'تعريف + خبر + على',
        vocabulary: [
          { word: 'الاستنتاج', meaning: 'نتیجه‌گیری', root: 'ن ت ج', core: true },
        ],
      },
      {
        id: 'iq-b2-11-s8',
        ar: 'الشفافية شرط لنجاح أي تقرير',
        fa: 'شفافیت شرط موفقیت هر گزارشی است',
        pronunciation: 'ish-sha-fa-YE-yya SHARṬ li-na-JAḤ ay taq-RIR',
        pattern: 'تعريف + خبر + ل',
        vocabulary: [
          { word: 'الشفافية', meaning: 'شفافیت', root: 'ش ف ف', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'مدير المشروع', ar: 'متى يسلم التقرير؟', fa: 'گزارش کی تحویل داده می‌شود؟' },
      { speaker: 'learner', ar: 'التقرير النهائي يسلم الخميس القادم.', fa: 'گزارش نهایی پنجشنبهٔ آینده تحویل داده می‌شود.' },
      { speaker: 'partner', name: 'مدير المشروع', ar: 'والمقدمة؟', fa: 'و مقدمه؟' },
      { speaker: 'learner', ar: 'المقدمة تلخّص المشكلة بوضوح.', fa: 'مقدمه مسئله را روشن خلاصه می‌کند.' },
    ],
    checks: [
      { id: 'iq-b2-11-c1', skill: 'reading', prompt: '«الشواهد» یعنی؟', options: ['شواهد/ادله', 'نظرات', 'توصیه‌ها', 'مقدمه'], answers: ['شواهد/ادله'], explanation: 'شواهد = ادلهٔ قابل استناد.' },
      { id: 'iq-b2-11-c2', skill: 'listening', prompt: '«التوصيات يجب أن تكون قابلة للتنفيذ» یعنی؟', options: ['توصیه‌ها باید قابل اجرا باشند', 'توصیه‌ها نهایی‌اند', 'توصیه‌ها اختیاری‌اند', 'توصیه‌ها مشکل‌اند'], answers: ['توصیه‌ها باید قابل اجرا باشند'], explanation: '«قابلة للتنفيذ».' },
      { id: 'iq-b2-11-c3', skill: 'writing', prompt: '«نتیجه‌گیری» به عراقی کدام است؟', options: ['الاستنتاج', 'المقدمة', 'التوصيات', 'الشفافية'], answers: ['الاستنتاج'], explanation: '«الاستنتاج» = نتیجه‌گیری.' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۱۲ (B2): مکاتبات تشریفاتی و نامه‌نگاری رسمی
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-b2-12-formal-correspondence-business-etiquette',
    levelId: 4,
    order: 12,
    section: 'fluency',
    unitId: 'iq-b2-u4',
    unitTitle: 'بخش ۴: مناظره و نگارش تحلیلی',
    unitTitleAr: 'المناظرة والكتابة التحليلية',
    title: 'نامه‌نگاری رسمی و آداب مکاتبات بازرگانی',
    subtitle: 'المخاطبة الرسمية، المراسلات التجارية و آداب التواصل',
    situation: 'نوشتن نامهٔ رسمی به یک شرکت وارداتی برای قرارداد تجاری ایران-عراق.',
    teachingFa:
      'هدف: نامهٔ رسمی بنویسید: «إلى من يهمه الأمر» (به هر که مربوط می‌شود), «السادة الكرام», «مع تحياتنا», ساختار «تحية → موضوع → مطلوب → خاتمة».\n' +
      'نکته: مکاتبات رسمی عراقی معمولاً با «تحية طيبة وبعد» آغاز می‌شود.',
    durationMinutes: 10,
    sentences: [
      {
        id: 'iq-b2-12-s1',
        ar: 'تحية طيبة وبعد، السادة الكرام',
        fa: 'با سلام و تقدیم احترام، آقایان گرامی',
        pronunciation: 'taḥ-ree-ya ṭay-yi-ba wa baʿ-d, is-SĀ-da l-ki-RĀM',
        pattern: 'مركّب ترحيب',
        vocabulary: [
          { word: 'تحية طيبة وبعد', meaning: 'با سلام و تقدیم احترام (آغاز نامهٔ رسمی)', root: 'ح ي ي', core: true },
        ],
      },
      {
        id: 'iq-b2-12-s2',
        ar: 'إلى من يهمه الأمر، بخصوص طلب عرض سعر',
        fa: 'به هر که مربوط می‌شود، دربارهٔ درخواست قیمت',
        pronunciation: 'ilā man ya-HUM-mu l-amr, bi-khu-ṢOOṢ ṭa-lab ʿarḍ SIʿ-ir',
        pattern: 'تركيب مخاطبة رسمية',
        vocabulary: [
          { word: 'إلى من يهمه الأمر', meaning: 'به هر که مربوط می‌شود', root: 'هـ م م', core: true },
        ],
      },
      {
        id: 'iq-b2-12-s3',
        ar: 'نرجو التكرم بإرسال العرض خلال أسبوع',
        fa: 'خواهشمندیم لطف کنید و پیشنهاد را طی یک هفته بفرستید',
        pronunciation: 'nar-JO it-ta-kar-RUM bi-ir-SĀL il-ʿARḌ khi-LĀL us-BOOʿ',
        pattern: 'مضارع جماعته + مصدر + ظرف زمني',
        vocabulary: [
          { word: 'نرجو التكرم', meaning: 'خواهشمندیم لطف کنید', root: 'ر ج و', core: true },
          { word: 'خلال', meaning: 'طی/در طی', root: 'خ ل ل', core: true },
        ],
      },
      {
        id: 'iq-b2-12-s4',
        ar: 'يرفق بهذا الخطاب المستندات المطلوبة',
        fa: 'همراه این نامه مدارک درخواستی پیوست می‌شود',
        pronunciation: 'yur-fiq bi-hā-dhal-khi-ṬĀB il-mus-ta-na-DĀT il-maṭ-LOO-ba',
        pattern: 'مضارع مجهول + إضافة',
        vocabulary: [
          { word: 'يرفق', meaning: 'پیوست می‌شود', root: 'ر ف ق', core: true },
          { word: 'المستندات', meaning: 'مدارک/اسناد', root: 'س ن د', core: true },
        ],
      },
      {
        id: 'iq-b2-12-s5',
        ar: 'نتطلع لتعاون طويل الأمد معكم',
        fa: 'به همکاری بلندمدت با شما امیدواریم',
        pronunciation: 'na-ṭa-laʿ li-ta-ʿĀ-wun ṭa-WEEL il-amd maʿ-KUM',
        pattern: 'مضارع + ل + إضافة',
        vocabulary: [
          { word: 'نتطلع', meaning: 'امیدواریم/چشم‌انتظار هستیم', root: 'ط ل ع', core: true },
          { word: 'طويل الأمد', meaning: 'بلندمدت', root: 'ء م د', core: true },
        ],
      },
      {
        id: 'iq-b2-12-s6',
        ar: 'في حال الاستفسار يرجى التواصل معنا',
        fa: 'در صورت سؤال لطفاً با ما تماس بگیرید',
        pronunciation: 'fi ḥĀL il-is-tif-SĀR yir-ja t-ta-WĀ-ṣul maʿ-NA',
        pattern: 'تعبير شرطي + اسم مصدر',
        vocabulary: [
          { word: 'الاستفسار', meaning: 'پرس‌وجو/سؤال', root: 'ف س ر', core: true },
        ],
      },
      {
        id: 'iq-b2-12-s7',
        ar: 'مع تحياتنا، مع وافر الاحترام',
        fa: 'با تقدیم احترام فراوان',
        pronunciation: 'maʿ ta-ḥi-YYĀ-ti-nā, maʿ wĀ-fir il-iḥ-ti-RĀM',
        pattern: 'تركيب ختام رسمي',
        vocabulary: [
          { word: 'مع تحياتنا', meaning: 'با تقدیم احترامات ما', root: 'ح ي ي', core: true },
        ],
      },
      {
        id: 'iq-b2-12-s8',
        ar: 'توقيع: مدير العلاقات التجارية',
        fa: 'امضا: مدیر روابط بازرگانی',
        pronunciation: 'taw-QEEʿ: mu-DEER il-ʿa-la-QĀT it-tij-jĀ-ri-yya',
        pattern: 'توقيع + إضافة',
        vocabulary: [
          { word: 'العلاقات التجارية', meaning: 'روابط بازرگانی', root: 'ع ل ق', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'مديرة المراسلات', ar: 'شنو شروط العقد؟', fa: 'شرایط قرارداد چیه؟' },
      { speaker: 'learner', ar: 'يرفق بهذا الخطاب المستندات المطلوبة.', fa: 'همراه این نامه مدارک درخواستی پیوست می‌شود.' },
      { speaker: 'partner', name: 'مديرة المراسلات', ar: 'ومتى نستلم العرض؟', fa: 'و پیشنهاد را کی دریافت می‌کنیم؟' },
      { speaker: 'learner', ar: 'نرجو التكرم بإرسال العرض خلال أسبوع.', fa: 'خواهشمندیم لطف کنید و پیشنهاد را طی یک هفته بفرستید.' },
    ],
    checks: [
      { id: 'iq-b2-12-c1', skill: 'reading', prompt: '«تحية طيبة وبعد» یعنی؟', options: ['با سلام و تقدیم احترام', 'با تشکر فراوان', 'با احترام کامل', 'خداحافظی رسمی'], answers: ['با سلام و تقدیم احترام'], explanation: 'آغازکنندهٔ نامهٔ رسمی عربی/عراقی.' },
      { id: 'iq-b2-12-c2', skill: 'listening', prompt: '«نرجو التكرم بإرسال العرض خلال أسبوع» یعنی؟', options: ['خواهشمندیم لطف کنید و پیشنهاد را طی یک هفته بفرستید', 'پیشنهاد را فوراً می‌فرستیم', 'پیشنهاد را بعداً می‌فرستیم', 'پیشنهاد لغو شد'], answers: ['خواهشمندیم لطف کنید و پیشنهاد را طی یک هفته بفرستید'], explanation: '«نرجو التكرم» = خواهشمندیم لطف کنید.' },
      { id: 'iq-b2-12-c3', skill: 'writing', prompt: '«به هر که مربوط می‌شود» به عراقی کدام است؟', options: ['إلى من يهمه الأمر', 'بخصوص الأمر', 'إلى كل الأصدقاء', 'للعلم'], answers: ['إلى من يهمه الأمر'], explanation: 'عبارت استاندارد آغاز نامهٔ رسمی.' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۱۳ (B2): تثبیت دستوری: اسم مفعول، شرط و صیغه‌های مجهول
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-b2-13-grammar-b2-passive-participles-channels',
    levelId: 4,
    order: 13,
    section: 'fluency',
    unitId: 'iq-b2-u4',
    unitTitle: 'بخش ۴: مناظره و نگارش تحلیلی',
    unitTitleAr: 'المناظرة والكتابة التحليلية',
    title: 'تثبیت دستوری B2',
    subtitle: 'اسم المفعول، الشرط ب«لو» و«من»، وصيغة المجهول',
    situation: 'بازبینی عمیق ساختارهای B2: اسم مفعول، شرط، مجهول و تابع‌ها در متون رسمی و رسانه‌ای عراق.',
    teachingFa:
      'هدف: سه ساختار کلیدی B2 را مسلط شوید:\n' +
      '(۱) اسم مفعول: «مبني / مكتوب / مطلوب» = «بنا شده / نوشته‌شده / خواسته‌شده».\n' +
      '(۲) شرط با «لو»: «لو تدرس تنجح» = «اگر درس بخوانی، موفق می‌شوی».\n' +
      '(۳) مجهول رسمی: «يُقال / أُعلن / تم إنجاز».',
    durationMinutes: 10,
    sentences: [
      {
        id: 'iq-b2-13-s1',
        ar: 'الملف مبني على أرقام حكومية',
        fa: 'پرونده بر اساس اعداد دولتی بنا شده است',
        pronunciation: 'il-ma-LAF mab-ni ʿa-la AR-qĀm ḥu-KO-miy-ya',
        pattern: 'تعريف + اسم مفعول + على',
        vocabulary: [
          { word: 'مبني', meaning: 'بنا شده', root: 'ب ن ي', core: true },
        ],
      },
      {
        id: 'iq-b2-13-s2',
        ar: 'العرض مطلوب بأسرع وقت',
        fa: 'پیشنهاد در سریع‌ترین زمان خواسته شده است',
        pronunciation: 'il-ʿARḌ maṭ-LOOB bi-as-raʿ WA-qit',
        pattern: 'تعريف + اسم مفعول + ظرف',
        vocabulary: [
          { word: 'مطلوب', meaning: 'خواسته‌شده', root: 'ط ل ب', core: true },
        ],
      },
      {
        id: 'iq-b2-13-s3',
        ar: 'لو تدرس تنجح بالاختبار',
        fa: 'اگر درس بخوانی، در آزمون موفق می‌شوی',
        pronunciation: 'law ti-DRAS tin-JAḤ bel-ikh-ti-BĀR',
        pattern: 'لو + شرط + جواب شرط',
        vocabulary: [
          { word: 'لو', meaning: 'اگر (شرط غیر واقعی/فرضی)', root: 'ل و', core: true },
        ],
      },
      {
        id: 'iq-b2-13-s4',
        ar: 'من يخلص بدري يرتاح',
        fa: 'هر که زود تمام کند، استراحت می‌کند',
        pronunciation: 'man yi-KHLISH ba-DRI yir-TĀḤ',
        pattern: 'من الشرطية + مضارع + مضارع',
        vocabulary: [
          { word: 'من يخلص', meaning: 'هر که تمام کند', root: 'خ ل ص', core: true },
        ],
      },
      {
        id: 'iq-b2-13-s5',
        ar: 'يقال إن الاقتصاد يستقر قريباً',
        fa: 'گفته می‌شود اقتصاد به‌زودی ثبات پیدا می‌کند',
        pronunciation: 'yu-qĀL in-na l-iq-ti-ṢĀD yis-ta-QIR qa-REI-ban',
        pattern: 'مجهول رسمی (يُقال)',
        vocabulary: [
          { word: 'يقال', meaning: 'گفته می‌شود', root: 'ق و ل', core: true },
        ],
      },
      {
        id: 'iq-b2-13-s6',
        ar: 'تم إنجاز المشروع قبل الموعد',
        fa: 'پروژه زودتر از موعد انجام شد',
        pronunciation: 'tam in-JĀZ il-mash-ROOʿ qabl il-MO-ʿid',
        pattern: 'تم + مصدر (مجهول تركيبي)',
        vocabulary: [
          { word: 'تم إنجاز', meaning: 'انجام شد', root: 'ن ج ز', core: true },
        ],
      },
      {
        id: 'iq-b2-13-s7',
        ar: 'الكتاب مكتوب بلهجة بغدادية',
        fa: 'کتاب به لهجهٔ بغدادی نوشته شده است',
        pronunciation: 'il-ki-TĀB mak-TŌB bi-LAH-ja BAGH-dĀ-di-yya',
        pattern: 'تعريف + اسم مفعول + ظرف',
        vocabulary: [
          { word: 'مكتوب', meaning: 'نوشته شده', root: 'ك ت ب', core: true },
        ],
      },
      {
        id: 'iq-b2-13-s8',
        ar: 'لو كان عمي شخص يجي من إيران',
        fa: 'اگر عمویم شخصی بود که از ایران می‌آید',
        pronunciation: 'law KĀN ʿam-mi shakhṣ yi-ji min i-RĀN',
        pattern: 'لو + كان (ماضی) + جواب',
        vocabulary: [
          { word: 'لو كان', meaning: 'اگر بود (فرض غیر واقعی گذشته)', root: 'ك و ن', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'أستاذ النحو', ar: 'اشرح لنا «اسم المفعول».', fa: 'دربارهٔ «اسم مفعول» توضیح بده.' },
      { speaker: 'learner', ar: 'الملف مبني على أرقام حكومية.', fa: 'پرونده بر اساس اعداد دولتی بنا شده است.' },
      { speaker: 'partner', name: 'أستاذ النحو', ar: 'ولو ب«لو»؟', fa: 'و با «لو»؟' },
      { speaker: 'learner', ar: 'لو تدرس تنجح بالاختبار.', fa: 'اگر درس بخوانی، در آزمون موفق می‌شوی.' },
    ],
    checks: [
      { id: 'iq-b2-13-c1', skill: 'grammar', prompt: '«نوشته شده» به عراقی کدام است؟', options: ['مكتوب', 'كتاب', 'كاتب', 'مكتبة'], answers: ['مكتوب'], explanation: 'اسم مفعول از ک ت ب = مكتوب.' },
      { id: 'iq-b2-13-c2', skill: 'reading', prompt: '«يقال إن الاقتصاد يستقر» یعنی؟', options: ['گفته می‌شود اقتصاد ثبات پیدا می‌کند', 'اقتصاد حتماً ثبات پیدا می‌کند', 'اقتصاد سقوط می‌کند', 'اقتصاد تغییر نمی‌کند'], answers: ['گفته می‌شود اقتصاد ثبات پیدا می‌کند'], explanation: '«يقال» = گفته می‌شود.' },
      { id: 'iq-b2-13-c3', skill: 'grammar', prompt: '«اگر درس بخوانی موفق می‌شوی» به عراقی کدام است؟', options: ['لو تدرس تنجح', 'تدرس تنجح لو', 'نجاح لو تدرس', 'لو نجاح تدرس'], answers: ['لو تدرس تنجح'], explanation: 'جملهٔ شرط با «لو».' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۱۴ (B2): جمع‌بندی B2: مکالمهٔ گسترده و مرور مهارت‌ها
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-b2-14-b2-integrated-skills-capstone',
    levelId: 4,
    order: 14,
    section: 'fluency',
    unitId: 'iq-b2-u4',
    unitTitle: 'بخش ۴: مناظره و نگارش تحلیلی',
    unitTitleAr: 'المناظرة والكتابة التحليلية',
    title: 'جمع‌بندی B2: گفت‌وگوی یکپارچه',
    subtitle: 'استخدام B2 كله بمحادثة واحدة: من القانون إلى الأدب',
    situation: 'شبیه‌سازی یک نشست چندموضوعی: حقوق شهروندی، فرهنگ، اقتصاد و رسانه — همه در یک گفت‌وگو با عمق B2.',
    teachingFa:
      'هدف: تمام مهارت‌های B2 را یک‌جا به کار ببرید: تحلیل خبر، بحث حقوقی، نقد ادبی و نگارش تحلیلی.\n' +
      'نکته: این درس آخرین مرحلهٔ B2 است؛ اگر در همهٔ این حوزه‌ها روان بنویسید و حرف بزنید، آمادهٔ C1 هستید.',
    durationMinutes: 10,
    sentences: [
      {
        id: 'iq-b2-14-s1',
        ar: 'المواطنة أساس دولة القانون الحديث',
        fa: 'شهروندی پایهٔ دولت قانون‌مدار مدرن است',
        pronunciation: 'il-mu-wa-ṭa-na a-SĀS daw-la l-qa-NŌN il-ḥa-DEETH',
        pattern: 'تعريف + خبر + إضافة',
        vocabulary: [
          { word: 'المواطنة', meaning: 'شهروندی', root: 'و ط ن', core: true },
        ],
      },
      {
        id: 'iq-b2-14-s2',
        ar: 'الشعر الحر ما كان ترفاً بل ضرورة',
        fa: 'شعر نو تجمل نبود، بلکه ضرورت بود',
        pronunciation: 'ish-shiʿ-ir il-ḤOR mā KĀN ta-RA-fan bal ḍa-ROO-ra',
        pattern: 'تعريف + نفي + كان + بل',
        vocabulary: [
          { word: 'ترفاً', meaning: 'تجمل/رفاه', root: 'ر ف هـ', core: true },
        ],
      },
      {
        id: 'iq-b2-14-s3',
        ar: 'التجارة البينية تحتاج احترام متبادل',
        fa: 'تجارت بین دو کشور نیازمند احترام متقابل است',
        pronunciation: 'it-tij-jĀ-ra l-bay-NI-yya ti-ḤTĀJ iḥ-ti-RĀM mu-ta-BĀ-dil',
        pattern: 'تعريف + مضارع + مفعول',
        vocabulary: [
          { word: 'احترام متبادل', meaning: 'احترام متقابل', root: 'ب د ل', core: true },
        ],
      },
      {
        id: 'iq-b2-14-s4',
        ar: 'الإعلام سلطة رابعة يجب أن تمارس بمسؤولية',
        fa: 'رسانه قوهٔ چهارمی است که باید با مسئولیت اعمال شود',
        pronunciation: 'il-iʿ-lĀM sul-ṬA ra-BE-ʿa ya-JIB an tu-MĀ-ris bi-mas-ʾu-LI-yya',
        pattern: 'تعريف + خبر + وجوب + مضارع',
        vocabulary: [
          { word: 'الإعلام', meaning: 'رسانه', root: 'ع ل م', core: true },
        ],
      },
      {
        id: 'iq-b2-14-s5',
        ar: 'الوحدة الوطنية تحتاج وعي و حوار',
        fa: 'وحدت ملی به آگاهی و گفت‌وگو نیاز دارد',
        pronunciation: 'il-waḥ-DA l-wa-ṭa-NI-yya ti-ḤTĀJ waʿ-i wi ḥa-WAR',
        pattern: 'تعريف + مضارع + مفعول',
        vocabulary: [
          { word: 'الوحدة الوطنية', meaning: 'وحدت ملی', root: 'و ح د', core: true },
        ],
      },
      {
        id: 'iq-b2-14-s6',
        ar: 'البحث العلمي أمانة قبل أن يكون مهنة',
        fa: 'پژوهش علمی پیش از آن‌که حرفه باشد، امانت است',
        pronunciation: 'il-baḥ-th il-ʿil-MI a-MĀ-na qabl an ya-KOON mih-NA',
        pattern: 'تعريف + خبر + قبل أن + مضارع',
        vocabulary: [
          { word: 'البحث العلمي', meaning: 'پژوهش علمی', root: 'ب ح ث', core: true },
        ],
      },
      {
        id: 'iq-b2-14-s7',
        ar: 'الاستدامة البيئية خيار لا رجعة عنه',
        fa: 'پایداری زیست‌محیطی گزینه‌ای بی‌بازگشت است',
        pronunciation: 'il-is-ti-dĀ-ma l-bi-ʾiy-yya khi-YĀR lā rajaʿa ʿann-uh',
        pattern: 'تعريف + خبر + لا + اسم',
        vocabulary: [
          { word: 'خيار', meaning: 'گزینه/انتخاب', root: 'خ ي ر', core: true },
        ],
      },
      {
        id: 'iq-b2-14-s8',
        ar: 'الكلمة الطيبة تصنع السلام قبل السياسة',
        fa: 'حرف خوب پیش از سیاست صلح می‌سازد',
        pronunciation: 'il-kal-ma ṭ-Ṭay-yi-ba tiṢ-naʿ is-sa-LĀM qabl is-si-yĀ-sa',
        pattern: 'تعريف + مضارع + مفعول',
        vocabulary: [
          { word: 'الكلمة الطيبة', meaning: 'حرف خوب/پاک', root: 'ط ي ب', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'المحاور الثقافي', ar: 'شنو رأيك بمستقبل العراق؟', fa: 'نظرت دربارهٔ آیندهٔ عراق چیه؟' },
      { speaker: 'learner', ar: 'المواطنة أساس دولة القانون الحديث.', fa: 'شهروندی پایهٔ دولت قانون‌مدار مدرن است.' },
      { speaker: 'partner', name: 'المحاور الثقافي', ar: 'والإعلام؟', fa: 'و رسانه؟' },
      { speaker: 'learner', ar: 'الإعلام سلطة رابعة يجب أن تمارس بمسؤولية.', fa: 'رسانه قوهٔ چهارمی است که باید با مسئولیت اعمال شود.' },
    ],
    checks: [
      { id: 'iq-b2-14-c1', skill: 'reading', prompt: '«المواطنة» یعنی؟', options: ['شهروندی', 'قوم‌گرایی', 'مذهب‌گرایی', 'قبیله‌گرایی'], answers: ['شهروندی'], explanation: '«المواطنة» = شهروندی.' },
      { id: 'iq-b2-14-c2', skill: 'listening', prompt: '«الإعلام سلطة رابعة يجب أن تمارس بمسؤولية» یعنی؟', options: ['رسانه قوهٔ چهارمی است که باید با مسئولیت اعمال شود', 'رسانه زیر نظارت دولت است', 'رسانه بی‌تأثیر است', 'رسانه قدرت اول است'], answers: ['رسانه قوهٔ چهارمی است که باید با مسئولیت اعمال شود'], explanation: 'مردم‌سالاری با رسانهٔ مسئول.' },
      { id: 'iq-b2-14-c3', skill: 'writing', prompt: '«حرف خوب پیش از سیاست صلح می‌سازد» به عراقی کدام است؟', options: ['الكلمة الطيبة تصنع السلام قبل السياسة', 'السياسة تصنع السلام', 'السلاح يصنع السلام', 'المال يصنع السلام'], answers: ['الكلمة الطيبة تصنع السلام قبل السياسة'], explanation: 'اصل ارتباط حرفه‌ای B2.' },
      { id: 'iq-b2-14-c4', skill: 'grammar', prompt: '«شهروندی پایهٔ دولت مدرن است» به عراقی کدام است؟', options: ['المواطنة أساس الدولة الحديثة', 'الدولة أساس المواطنة', 'المواطنة مو أساسية', 'المواطنة ضد الدولة'], answers: ['المواطنة أساس الدولة الحديثة'], explanation: 'ساختار خبر با «أساس».' },
    ],
  },
];
