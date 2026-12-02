import type { IraqiLesson } from './content';

/**
 * Iraqi (Baghdadi) C1 — Part 2 (Lessons 08 to 14)
 * Media discourse analysis -> green economy & sustainability ->
 * modern Arabic literature & Iraqi poetry -> academic defence ->
 * executive leadership & correspondence -> C1 grammar consolidation -> C1 capstone.
 */
export const IRAQI_C1_PART2: IraqiLesson[] = [
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۸ (C1): تحلیل گفتمان رسانه‌ای: زبان قدرت
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-c1-08-media-discourse-analysis',
    levelId: 5,
    order: 8,
    section: 'fluency',
    unitId: 'iq-c1-u3',
    unitTitle: 'بخش ۳: علم، هوش مصنوعی و گفتمان رسانه',
    unitTitleAr: 'العلم والذكاء الاصطناعي والخطاب الإعلامي',
    title: 'تحلیل گفتمان رسانه‌ای',
    subtitle: 'تحليل الخطاب، لغة السلطة و الإيديولوجيا في الإعلام',
    situation: 'نشست تحلیل رسانه در بغداد: چگونه زبان خبر مواضع قدرت را منتقل می‌کند.',
    teachingFa:
      'هدف: روش تحلیل گفتمان را تمرین کنید: «الخطاب» (گفتمان)، «الإيديولوجيا»، «لغة السلطة»، «التأطير» (Framing).\n' +
      'نکته: هر خبر «چارچوب‌بندی» می‌شود؛ «كيف تُقدَّم الحقيقة؟» (حقیقت چگونه ارائه می‌شود؟) پرسش کلیدی تحلیل گفتمان است.',
    durationMinutes: 12,
    sentences: [
      {
        id: 'iq-c1-08-s1',
        ar: 'الخطاب الإعلامي ليس محايداً أبداً',
        fa: 'گفتمان رسانه‌ای هرگز بی‌طرف نیست',
        pronunciation: 'il-khi-ṬĀB il-iʿ-laa-MI lay-sa mu-HAA-yi-dan a-ba-DAN',
        pattern: 'تعريف + خبر + أبداً',
        vocabulary: [
          { word: 'الخطاب الإعلامي', meaning: 'گفتمان رسانه‌ای', root: 'خ ط ب', core: true },
        ],
      },
      {
        id: 'iq-c1-08-s2',
        ar: 'التأطير يحدد كيف يفهم الجمهور الحدث',
        fa: 'چارچوب‌بندی تعیین می‌کند مخاطب رویداد را چگونه بفهمد',
        pronunciation: 'at-ta-ʾTII-ir yi-Ḥad-did keif yi-fham il-jum-HŌR il-ḥa-DATH',
        pattern: 'تعريف + مضارع + جملة كيف',
        vocabulary: [
          { word: 'التأطير', meaning: 'چارچوب‌بندی خبر', root: 'ء ط ر', core: true },
        ],
      },
      {
        id: 'iq-c1-08-s3',
        ar: 'لغة السلطة تختبئ خلف المفردات البريئة',
        fa: 'زبان قدرت پشت واژگان بی‌گناه پنهان می‌شود',
        pronunciation: 'lu-GHAT is-sal-ṬA takh-ta-bi KHA-la-f al-muf-ra-DĀT il-ba-rii-ʾa',
        pattern: 'تعريف + مضارع + ظرف',
        vocabulary: [
          { word: 'لغة السلطة', meaning: 'زبان قدرت', root: 'س ل ط', core: true },
        ],
      },
      {
        id: 'iq-c1-08-s4',
        ar: 'الإيديولوجيا توجه اختيار الكلمات',
        fa: 'ایدئولوژی انتخاب واژه‌ها را هدایت می‌کند',
        pronunciation: 'al-ee-dee-yoo-LOO-jiya tu-WA-jih ikh-ti-yĀR il-ka-li-MĀT',
        pattern: 'تعريف + مضارع + مفعول',
        vocabulary: [
          { word: 'الإيديولوجيا', meaning: 'ایدئولوژی', root: 'ف ك ر', core: true },
        ],
      },
      {
        id: 'iq-c1-08-s5',
        ar: 'التحليل النقدي يكشف ما وراء الخطاب',
        fa: 'تحلیل انتقادی آنچه پشت گفتمان است را آشکار می‌کند',
        pronunciation: 'it-taḥ-LEEL in-na-qdi yak-SHIF mā wa-RĀ ʾil-khi-ṬĀB',
        pattern: 'تعريف + مضارع + مفعول',
        vocabulary: [
          { word: 'التحليل النقدي', meaning: 'تحلیل انتقادی', root: 'ح ل ل', core: true },
        ],
      },
      {
        id: 'iq-c1-08-s6',
        ar: 'الجمهور المتلقي ليس سلبياً في الإعلام الجديد',
        fa: 'مخاطب در رسانهٔ نو فعال است، نه منفعل',
        pronunciation: 'il-jum-HŌR il-mut-ta-la-QI lay-sa sa-li-BI-yan fil-iʿ-lĀM il-ja-DEED',
        pattern: 'تعريف + خبر (ليس) + نفي',
        vocabulary: [
          { word: 'الجمهور المتلقي', meaning: 'مخاطب', root: 'ل ق ي', core: true },
        ],
      },
      {
        id: 'iq-c1-08-s7',
        ar: 'المصدر هو أول فلتر في أي خبر',
        fa: 'منبع اولین فیلتر هر خبری است',
        pronunciation: 'il-maṢ-dar HU-wa AW-wal FIL-tar fi ay KHABAR',
        pattern: 'تعريف + خبر + ظرف',
        vocabulary: [
          { word: 'المصدر', meaning: 'منبع', root: 'ص د ر', core: true },
        ],
      },
      {
        id: 'iq-c1-08-s8',
        ar: 'الخطاب المضاد سلاح في الصراع السياسي',
        fa: 'گفتمان متقابل سلاحی در تعارض سیاسی است',
        pronunciation: 'il-khi-ṬĀB il-mu-ḌĀD si-LĀḤ fis-Ṣi-RĀʿ is-si-yĀ-si',
        pattern: 'تعريف + خبر + ظرف',
        vocabulary: [
          { word: 'الخطاب المضاد', meaning: 'گفتمان متقابل', root: 'ض د د', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'المحلل الإعلامي', ar: 'شنو يعني التأطير؟', fa: 'چارچوب‌بندی یعنی چه؟' },
      { speaker: 'learner', ar: 'التأطير يحدد كيف يفهم الجمهور الحدث.', fa: 'چارچوب‌بندی تعیین می‌کند مخاطب رویداد را چگونه بفهمد.' },
      { speaker: 'partner', name: 'المحلل الإعلامي', ar: 'والخطاب الإعلامي؟', fa: 'و گفتمان رسانه‌ای؟' },
      { speaker: 'learner', ar: 'الخطاب الإعلامي ليس محايداً أبداً.', fa: 'گفتمان رسانه‌ای هرگز بی‌طرف نیست.' },
    ],
    checks: [
      { id: 'iq-c1-08-c1', skill: 'reading', prompt: '«التأطير» یعنی؟', options: ['چارچوب‌بندی خبر', 'انتشار خبر', 'تکذیب خبر', 'تولید خبر'], answers: ['چارچوب‌بندی خبر'], explanation: 'Framing = نمایش واقعیت از یک زاویهٔ خاص.' },
      { id: 'iq-c1-08-c2', skill: 'listening', prompt: '«الخطاب الإعلامي ليس محايداً أبداً» یعنی؟', options: ['گفتمان رسانه‌ای هرگز بی‌طرف نیست', 'گفتمان رسانه‌ای بی‌طرف است', 'رسانه همیشه صادق است', 'بی‌طرفی رسانه ممکن است'], answers: ['گفتمان رسانه‌ای هرگز بی‌طرف نیست'], explanation: 'حتی «خبر» هم دارای زاویه‌بندی است.' },
      { id: 'iq-c1-08-c3', skill: 'grammar', prompt: '«ایدئولوژی» به عراقی کدام است؟', options: ['الإيديولوجيا', 'الخطاب', 'التأطير', 'المصدر'], answers: ['الإيديولوجيا'], explanation: 'واژهٔ معرّب شناخته‌شده.' },
      { id: 'iq-c1-08-c4', skill: 'writing', prompt: '«منبع اولین فیلتر هر خبری است» به عراقی کدام است؟', options: ['المصدر هو أول فلتر في أي خبر', 'التأطير هو آخر فلتر', 'الخطاب هو أول فلتر', 'الإيديولوجيا هي كل شيء'], answers: ['المصدر هو أول فلتر في أي خبر'], explanation: 'اعتبارسنجی منبع.' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۹ (C1): اقتصاد سبز و انتقال انرژی
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-c1-09-green-economy-energy-transition',
    levelId: 5,
    order: 9,
    section: 'fluency',
    unitId: 'iq-c1-u3',
    unitTitle: 'بخش ۳: علم، هوش مصنوعی و گفتمان رسانه',
    unitTitleAr: 'العلم والذكاء الاصطناعي والخطاب الإعلامي',
    title: 'اقتصاد سبز و انتقال انرژی',
    subtitle: 'التحول الطاقي، الطاقة الشمسية ومستقبل اقتصاد العراق',
    situation: 'اجلاس انرژی دربارهٔ انتقال اقتصاد عراق از نفت به انرژی‌های پاک.',
    teachingFa:
      'هدف: واژگان اقتصاد سبز: «الاقتصاد الأخضر»، «الطاقة الشمسية»، «التحول الطاقي»، «الانبعاثات الكربونية».\n' +
      'نکته: جنوب عراق ۳۰۰ روز آفتاب دارد — «أعظم مصدر طاقة بالعالم غير مستغل».',
    durationMinutes: 12,
    sentences: [
      {
        id: 'iq-c1-09-s1',
        ar: 'العراق عنده أعظم إمكانيات طاقة شمسية',
        fa: 'عراق بیشترین پتانسیل انرژی خورشیدی را دارد',
        pronunciation: 'il-ʿI-rāq ʿind-uh aʿ-ḍAM im-ka-ni-yĀT ṭĀ-qa sham-SI-yya',
        pattern: 'اسم + خبر + مفعول',
        vocabulary: [
          { word: 'الطاقة الشمسية', meaning: 'انرژی خورشیدی', root: 'ش م س', core: true },
        ],
      },
      {
        id: 'iq-c1-09-s2',
        ar: 'الاقتصاد الأخضر فرصة مو عبء',
        fa: 'اقتصاد سبز فرصت است، نه بار',
        pronunciation: 'il-iq-ti-ṢĀD il-akh-ḌAR fur-ṢA mō ʿub-iʾ',
        pattern: 'تعريف + خبر + مو + اسم',
        vocabulary: [
          { word: 'الاقتصاد الأخضر', meaning: 'اقتصاد سبز', root: 'خ ض ر', core: true },
          { word: 'عبء', meaning: 'بار/سنگینی', root: 'ع ب ء', core: true },
        ],
      },
      {
        id: 'iq-c1-09-s3',
        ar: 'التحول الطاقي حتمي على المدى البعيد',
        fa: 'انتقال انرژی در بلندمدت قطعی است',
        pronunciation: 'it-ta-ḥA-wwul iṭ-ṭĀ-qi ḥat-mi ʿa-la l-ma-da l-ba-ʿEED',
        pattern: 'تعريف + خبر + ظرف',
        vocabulary: [
          { word: 'التحول الطاقي', meaning: 'انتقال انرژی', root: 'ح و ل', core: true },
        ],
      },
      {
        id: 'iq-c1-09-s4',
        ar: 'الانبعاثات الكربونية أخطر من الحروب',
        fa: 'انتشار کربن از جنگ‌ها هم خطرناک‌تر است',
        pronunciation: 'il-in-bi-ʿĀ-thĀT il-KAR-bu-ni-yya akh-ṭar min il-Ḥu-ROOB',
        pattern: 'تعريف + أفعل تفضيل + من',
        vocabulary: [
          { word: 'الانبعاثات الكربونية', meaning: 'انتشار کربن', root: 'ب ع ث', core: true },
        ],
      },
      {
        id: 'iq-c1-09-s5',
        ar: 'الاستثمارات الخضراء تخلق آلاف الوظائف',
        fa: 'سرمایه‌گذاری‌های سبز هزاران شغل ایجاد می‌کنند',
        pronunciation: 'il-is-tith-mĀ-RĀT il-KHDD-rĀ takh-LIQ Ā-lāf il-wa-ẒĀ-if',
        pattern: 'تعريف + مضارع + مفعول',
        vocabulary: [
          { word: 'الاستثمارات الخضراء', meaning: 'سرمایه‌گذاری‌های سبز', root: 'ث م ر', core: true },
        ],
      },
      {
        id: 'iq-c1-09-s6',
        ar: 'الدولة تدعم مشاريع الطاقة المتجددة',
        fa: 'دولت پروژه‌های انرژی تجدیدپذیر را حمایت می‌کند',
        pronunciation: 'ad-DAW-la tid-ʿam ma-SHĀ-reeʿ iṭ-ṭĀ-qa l-mu-ta-jad-DHI-da',
        pattern: 'تعريف + مضارع + مفعول',
        vocabulary: [
          { word: 'الطاقة المتجددة', meaning: 'انرژی تجدیدپذیر', root: 'ج د د', core: true },
        ],
      },
      {
        id: 'iq-c1-09-s7',
        ar: 'تقليل الاعتماد على الوقود الأحفوري أولوية',
        fa: 'کاهش وابستگی به سوخت فسیلی اولویت است',
        pronunciation: 'taq-LEEL il-iʿ-ti-MĀD ʿa-la l-wa-QOOD il-aḥ-foo-RI aw-wa-liy-ya',
        pattern: 'مصدر + خبر',
        vocabulary: [
          { word: 'الوقود الأحفوري', meaning: 'سوخت فسیلی', root: 'ح ف ر', core: true },
          { word: 'أولوية', meaning: 'اولویت', root: 'ء و ل', core: true },
        ],
      },
      {
        id: 'iq-c1-09-s8',
        ar: 'الاستدامة مفتاح اقتصاد القرن الحادي والعشرين',
        fa: 'پایداری کلید اقتصاد قرن بیست‌ویکم است',
        pronunciation: 'il-is-ti-dĀ-ma mif-tāḥ iq-ti-ṢĀD il-qarn il-ḥĀ-di wal-ʿish-reen',
        pattern: 'تعريف + خبر + إضافة',
        vocabulary: [
          { word: 'الاستدامة', meaning: 'پایداری', root: 'د و م', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'خبير الطاقة', ar: 'شنو مستقبل الطاقة بالعراق؟', fa: 'آیندهٔ انرژی در عراق چیه؟' },
      { speaker: 'learner', ar: 'العراق عنده أعظم إمكانيات طاقة شمسية.', fa: 'عراق بیشترین پتانسیل انرژی خورشیدی را دارد.' },
      { speaker: 'partner', name: 'خبير الطاقة', ar: 'والاقتصاد الأخضر؟', fa: 'و اقتصاد سبز؟' },
      { speaker: 'learner', ar: 'الاقتصاد الأخضر فرصة مو عبء.', fa: 'اقتصاد سبز فرصت است، نه بار.' },
    ],
    checks: [
      { id: 'iq-c1-09-c1', skill: 'reading', prompt: '«الاقتصاد الأخضر» یعنی؟', options: ['اقتصاد سبز', 'اقتصاد نفتی', 'اقتصاد صنعتی', 'اقتصاد سنتی'], answers: ['اقتصاد سبز'], explanation: 'اقتصادی مبتنی بر پایداری و انرژی پاک.' },
      { id: 'iq-c1-09-c2', skill: 'listening', prompt: '«التحول الطاقي حتمي على المدى البعيد» یعنی؟', options: ['انتقال انرژی در بلندمدت قطعی است', 'انتقال انرژی غیرممکن است', 'نفت تا ابد می‌ماند', 'انرژی پاک ممنوع است'], answers: ['انتقال انرژی در بلندمدت قطعی است'], explanation: 'گذار اجتناب‌ناپذیر انرژی.' },
      { id: 'iq-c1-09-c3', skill: 'grammar', prompt: '«انرژی خورشیدی» به عراقی کدام است؟', options: ['الطاقة الشمسية', 'الطاقة النووية', 'الطاقة المائية', 'الطاقة الريحية'], answers: ['الطاقة الشمسية'], explanation: '«الطاقة الشمسية» = انرژی خورشیدی.' },
      { id: 'iq-c1-09-c4', skill: 'writing', prompt: '«سرمایه‌گذاری‌های سبز هزاران شغل ایجاد می‌کنند» به عراقی کدام است؟', options: ['الاستثمارات الخضراء تخلق آلاف الوظائف', 'الاستثمارات الخضراء تدمر الوظائف', 'الاستثمارات الخضراء بلا فائدة', 'لا توجد استثمارات خضراء'], answers: ['الاستثمارات الخضراء تخلق آلاف الوظائف'], explanation: 'اشتغال‌زایی سبز.' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۱۰ (C1): ادبیات عرب مدرن با تمرکز بر شعر عراق
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-c1-10-modern-arabic-literature-iraqi-poetry',
    levelId: 5,
    order: 10,
    section: 'fluency',
    unitId: 'iq-c1-u4',
    unitTitle: 'بخش ۴: ادبیات و مکاتبات اجرایی',
    unitTitleAr: 'الأدب والمراسلات التنفيذية',
    title: 'ادبیات عرب مدرن و شعر عراق',
    subtitle: 'السياب، الجواهري، النقاش و حداثة القصيدة العربية',
    situation: 'حلقهٔ ادبی در خیابان المتنبی بغداد: شعر مدرن عرب با محوریت السیاب و الجواهري.',
    teachingFa:
      'هدف: ادبیات مدرن عرب را تحلیل کنید: «القصيدة الحديثة»، «الحداثة»، «الرمز»، «الصورة الشعرية».\n' +
      'نکته: السیاب «القصيدة الحرة» را بنا نهاد؛ المتنبي میراث کلاسیک است؛ الجواهري «شاعر العرب الأكبر».',
    durationMinutes: 12,
    sentences: [
      {
        id: 'iq-c1-10-s1',
        ar: 'الحديث الحداثة انبنت على يد السياب',
        fa: 'شعر نو عربی به دست السیاب بنیان نهاده شد',
        pronunciation: 'il-Ḥa-DEETH il-ḥa-DĀ-thi in-ba-nat ʿa-la yed is-si-YAB',
        pattern: 'تعريف + صيغة مجهول (انفعلت)',
        vocabulary: [
          { word: 'القصيدة الحرة', meaning: 'شعر نو/آزاد', root: 'ح ر ر', core: true },
        ],
      },
      {
        id: 'iq-c1-10-s2',
        ar: 'الجواهري شاعر العرب الأكبر في عصره',
        fa: 'الجواهري بزرگ‌ترین شاعر عرب دوران خود بود',
        pronunciation: 'il-jaw-ha-RI SHĀ-ʿir il-ʿa-rab il-AK-bar fi ʿaṣ-rih',
        pattern: 'تعريف + خبر + ظرف مكان',
        vocabulary: [
          { word: 'الجواهري', meaning: 'محمد مهدی الجواهري (شاعر)', root: 'ج و هـ ر', core: true },
        ],
      },
      {
        id: 'iq-c1-10-s3',
        ar: 'الصورة الشعرية قلب كل قصيدة عظيمة',
        fa: 'تصویر شعری قلب هر قصیدهٔ بزرگ است',
        pronunciation: 'iṣ-ṢOO-ra ish-shiʿ-ri-yya qalb kul qa-ṢEE-da ʿa-ZEE-ma',
        pattern: 'تعريف + خبر + إضافة',
        vocabulary: [
          { word: 'الصورة الشعرية', meaning: 'تصویر شعری', root: 'ص و ر', core: true },
        ],
      },
      {
        id: 'iq-c1-10-s4',
        ar: 'الرمز في شعر السياب يحمل أبعاداً متعددة',
        fa: 'نماد در شعر السیاب ابعاد چندگانه‌ای دارد',
        pronunciation: 'ir-ram-iz fi SHIʿ-ir is-si-YAB yi-Ḥmil ab-ʿĀdan mut-ʿad-DI-da',
        pattern: 'تعريف + ظرف + مضارع + مفعول',
        vocabulary: [
          { word: 'الرمز', meaning: 'نماد/سمبل', root: 'ر م ز', core: true },
        ],
      },
      {
        id: 'iq-c1-10-s5',
        ar: 'المدرسة الرومانسية أثرت بالأدب العربي',
        fa: 'مکتب رمانتیک بر ادبیات عرب اثر گذاشت',
        pronunciation: 'il-mad-ra-sa r-ro-man-see-yya a-tha-RAT bil-ad-ab il-ʿa-ra-bi',
        pattern: 'تعريف + فعل + ب',
        vocabulary: [
          { word: 'المدرسة الرومانسية', meaning: 'مکتب رمانتیک', root: 'م د ر س', core: true },
        ],
      },
      {
        id: 'iq-c1-10-s6',
        ar: 'المتنبي أعظم شاعر عربي بالاتفاق',
        fa: 'المتنبی بزرگ‌ترین شاعر عرب به اتفاق نظر است',
        pronunciation: 'il-mut-na-BI aʿ-ḍAM SHĀ-ʿir ʿa-ra-bi bil-it-ti-FĀQ',
        pattern: 'تعريف + خبر + ظرف',
        vocabulary: [
          { word: 'المتنبي', meaning: 'المتنبی (شاعر کلاسیک)', root: 'ن ب ء', core: true },
        ],
      },
      {
        id: 'iq-c1-10-s7',
        ar: 'شارع المتنبي رمز الثقافة البغدادية',
        fa: 'خیابان المتنبی نماد فرهنگ بغدادی است',
        pronunciation: 'sha-riʿ il-mut-na-BI ram-iz ith-tha-qĀ-fa l-BAGH-dĀ-di-yya',
        pattern: 'تعريف + خبر + إضافة',
        vocabulary: [
          { word: 'شارع المتنبي', meaning: 'خیابان المتنبی (قلب فرهنگی بغداد)', root: 'ش ر ع', core: true },
        ],
      },
      {
        id: 'iq-c1-10-s8',
        ar: 'النقد الأدبي قراءة ثالثة للنص',
        fa: 'نقد ادبی قرائت سومِ متن است',
        pronunciation: 'in-naqd il-AD-bi qirĀ-ʾa THĀ-li-tha lin-NAṢ',
        pattern: 'تعريف + خبر + إضافة',
        vocabulary: [
          { word: 'النقد الأدبي', meaning: 'نقد ادبی', root: 'ن ق د', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'الأديب', ar: 'شنو رأيك بالشعر الحر العراقي؟', fa: 'نظرت دربارهٔ شعر نو عراقی چیه؟' },
      { speaker: 'learner', ar: 'الحديث الحداثة انبنت على يد السياب.', fa: 'شعر نو عربی به دست السیاب بنیان نهاده شد.' },
      { speaker: 'partner', name: 'الأديب', ar: 'والجواهري؟', fa: 'و الجواهري؟' },
      { speaker: 'learner', ar: 'الجواهري شاعر العرب الأكبر في عصره.', fa: 'الجواهري بزرگ‌ترین شاعر عرب دوران خود بود.' },
    ],
    checks: [
      { id: 'iq-c1-10-c1', skill: 'reading', prompt: 'آغازگر «شعر نو عربی» چه کسی است؟', options: ['بدر شاکر السیاب', 'المتنبی', 'الجواهري', 'نزار قبانی'], answers: ['بدر شاکر السیاب'], explanation: 'السیاب بنیان‌گذار شعر آزاد بود.' },
      { id: 'iq-c1-10-c2', skill: 'listening', prompt: '«الصورة الشعرية قلب كل قصيدة عظيمة» یعنی؟', options: ['تصویر شعری قلب هر قصیدهٔ بزرگ است', 'تصویر شعری بی‌ارزش است', 'قصیده از تصویر بی‌نیاز است', 'تصویر ابزار ساده‌ای است'], answers: ['تصویر شعری قلب هر قصیدهٔ بزرگ است'], explanation: 'تشبیه/کنایه هستهٔ بلاغت.' },
      { id: 'iq-c1-10-c3', skill: 'grammar', prompt: '«نماد» به عراقی کدام است؟', options: ['الرمز', 'الصورة', 'القصيدة', 'المدرسة'], answers: ['الرمز'], explanation: '«الرمز» = نماد.' },
      { id: 'iq-c1-10-c4', skill: 'writing', prompt: '«خیابان المتنبی نماد فرهنگ بغدادی است» به عراقی کدام است؟', options: ['شارع المتنبي رمز الثقافة البغدادية', 'شارع المتنبي مكان عادي', 'شارع المتنبي مغلق', 'شارع المتنبي سوق صغير'], answers: ['شارع المتنبي رمز الثقافة البغدادية'], explanation: 'قلب فرهنگی بغداد.' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۱۱ (C1): دفاع آکادمیک و ارائهٔ علمی حرفه‌ای
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-c1-11-academic-defense-presentation',
    levelId: 5,
    order: 11,
    section: 'fluency',
    unitId: 'iq-c1-u4',
    unitTitle: 'بخش ۴: ادبیات و مکاتبات اجرایی',
    unitTitleAr: 'الأدب والمراسلات التنفيذية',
    title: 'دفاع آکادمیک و ارائهٔ علمی',
    subtitle: 'المناقشة، التحكيم و قواعد العرض العلمي',
    situation: 'جلسهٔ دفاع از پایان‌نامه در دانشگاه الکوفه: پاسخ به داوران با اعتمادبه‌نفس و دقت.',
    teachingFa:
      'هدف: ارائهٔ دفاع علمی را تمرین کنید: «المناقشة» (مناقشه), «التحكيم» (داوری), «النتائج موثوقة», «أحب أوضح نقطة».\n' +
      'نکته: ساختار دفاع موفق: (۱) سپاس از داوران؛ (۲) خلاصهٔ یافته‌ها؛ (۳) پاسخ به ایرادها؛ (۴) جمع‌بندی مطمئن.',
    durationMinutes: 12,
    sentences: [
      {
        id: 'iq-c1-11-s1',
        ar: 'المناقشة جزء أساسي من النشر الأكاديمي',
        fa: 'مناقشه بخش اساسی چاپ آکادمیک است',
        pronunciation: 'al-mu-NĀ-qa-sha juzʾ a-SĀ-si min an-nash-ir il-a-kā-DE-mi',
        pattern: 'تعريف + خبر + من',
        vocabulary: [
          { word: 'المناقشة', meaning: 'مناقشه/دفاع', root: 'ن ق ش', core: true },
        ],
      },
      {
        id: 'iq-c1-11-s2',
        ar: 'أثق بنتائجي لأنها مبنية على بيانات',
        fa: 'به یافته‌هایم مطمئنم چون بر داده‌ها مبتنی‌اند',
        pronunciation: 'ath-iq bi-na-ta-i-ji li-an-ha mab-niy-ya ʿa-la ba-ya-NĀT',
        pattern: 'مضارع + سببية (لأن)',
        vocabulary: [
          { word: 'مبنية على بيانات', meaning: 'مبتنی بر داده‌ها', root: 'ب ن ي', core: true },
        ],
      },
      {
        id: 'iq-c1-11-s3',
        ar: 'المحكمون طرحوا أسئلة دقيقة',
        fa: 'داوران پرسش‌های دقیقی مطرح کردند',
        pronunciation: 'il-mu-ḤAK-ka-MOON ṭa-ra-ḤOO as-i-la da-qee-qa',
        pattern: 'تعريف + فعل + مفعول',
        vocabulary: [
          { word: 'المحكمون', meaning: 'داوران', root: 'ح ك م', core: true },
        ],
      },
      {
        id: 'iq-c1-11-s4',
        ar: 'أحب أوضح نقطة مهمة بالعرض',
        fa: 'مایلم یک نکتهٔ مهم را در ارائه توضیح دهم',
        pronunciation: 'a-ḤIB aw-ḍiḥ nuq-ṭa mu-HIM-ma bil-ʿirḍ',
        pattern: 'مضارع + مفعول + ظرف',
        vocabulary: [
          { word: 'أوضح', meaning: 'توضیح دهم', root: 'و ض ح', core: true },
        ],
      },
      {
        id: 'iq-c1-11-s5',
        ar: 'الرد على النقد فن وعلم بآن واحد',
        fa: 'پاسخ به نقد هم فن است و هم علم',
        pronunciation: 'ar-radd ʿa-la n-naqd fan wi ʿILM bi-ĀN wa-ḥid',
        pattern: 'تعريف + خبر + و',
        vocabulary: [
          { word: 'الرد على النقد', meaning: 'پاسخ به نقد', root: 'ر د د', core: true },
        ],
      },
      {
        id: 'iq-c1-11-s6',
        ar: 'كل منهج له حدود وقيود',
        fa: 'هر روش محدودیت‌ها و قیود خودش را دارد',
        pronunciation: 'kul man-haj la-hu ḥu-DOOD wa qe-YOOD',
        pattern: 'تعريف + خبر (له)',
        vocabulary: [
          { word: 'المنهج', meaning: 'روش/متد', root: 'ن هـ ج', core: true },
          { word: 'قيود', meaning: 'محدودیت‌ها', root: 'ق ي د', core: true },
        ],
      },
      {
        id: 'iq-c1-11-s7',
        ar: 'البحث الجاد يقول: لا أعرف كل شيء',
        fa: 'پژوهش جدی می‌گوید: همه‌چیز را نمی‌دانم',
        pronunciation: 'il-baḥ-th il-JĀD ya-qool: lā aʿ-rif kul SHAY-iʾ',
        pattern: 'تعريف + مضارع + جملة مقول القول',
        vocabulary: [
          { word: 'البحث الجاد', meaning: 'پژوهش جدی', root: 'ج د د', core: true },
        ],
      },
      {
        id: 'iq-c1-11-s8',
        ar: 'شكراً للمحكمين على ملاحظاتهم القيمة',
        fa: 'از داوران برای یادداشت‌های ارزشمندشان سپاسگزارم',
        pronunciation: 'shuk-ran lil-mu-ḤAK-ki-meen ʿa-la mu-lĀ-ḥa-ẓĀ-ti-him il-qa-yee-ma',
        pattern: 'تركيب شكر + إضافة',
        vocabulary: [
          { word: 'ملاحظات', meaning: 'یادداشت‌ها/ملاحظات', root: 'ل ح ظ', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'المحكم الخارجي', ar: 'شنو أبرز نتيجة بالبحث؟', fa: 'بارزترین یافتهٔ پژوهش چیه؟' },
      { speaker: 'learner', ar: 'أثق بنتائجي لأنها مبنية على بيانات.', fa: 'به یافته‌هایم مطمئنم چون بر داده‌ها مبتنی‌اند.' },
      { speaker: 'partner', name: 'المحكم الخارجي', ar: 'وأهم نقد وُجه للبحث؟', fa: 'و مهم‌ترین نقدی که به پژوهش شد؟' },
      { speaker: 'learner', ar: 'الرد على النقد فن وعلم بآن واحد.', fa: 'پاسخ به نقد هم فن است و هم علم.' },
    ],
    checks: [
      { id: 'iq-c1-11-c1', skill: 'reading', prompt: '«المناقشة» در بافت آکادمیک یعنی؟', options: ['مناقشه/دفاع', 'بحث آزاد', 'گفت‌وگوی دوستانه', 'مجادله'], answers: ['مناقشه/دفاع'], explanation: 'دفاع از پژوهش در برابر داوران.' },
      { id: 'iq-c1-11-c2', skill: 'listening', prompt: '«أثق بنتائجي لأنها مبنية على بيانات» یعنی؟', options: ['به یافته‌هایم مطمئنم چون بر داده‌ها مبتنی‌اند', 'مطمئن نیستم', 'داده‌ها کافی نیستند', 'نتایج تصادفی‌اند'], answers: ['به یافته‌هایم مطمئنم چون بر داده‌ها مبتنی‌اند'], explanation: '«مبنية على» = مبتنی بر.' },
      { id: 'iq-c1-11-c3', skill: 'grammar', prompt: '«داوران» به عراقی کدام است؟', options: ['المحكمون', 'الباحثون', 'المديرون', 'الطلاب'], answers: ['المحكمون'], explanation: '«المحكمون» = داوران.' },
      { id: 'iq-c1-11-c4', skill: 'writing', prompt: '«هر روش محدودیت‌ها و قیود خودش را دارد» به عراقی کدام است؟', options: ['كل منهج له حدود وقيود', 'المنهج كامل بدون قيود', 'المناهج غير مفيدة', 'القيود غير موجودة'], answers: ['كل منهج له حدود وقيود'], explanation: 'تواضع علمی.' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۱۲ (C1): مکاتبات اجرایی و رهبری کسب‌وکار
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-c1-12-executive-correspondence-leadership',
    levelId: 5,
    order: 12,
    section: 'fluency',
    unitId: 'iq-c1-u4',
    unitTitle: 'بخش ۴: ادبیات و مکاتبات اجرایی',
    unitTitleAr: 'الأدب والمراسلات التنفيذية',
    title: 'مکاتبات اجرایی و رهبری',
    subtitle: 'الخطاب التنفيذي، القرارات الإدارية و الاتصال القيادي',
    situation: 'نوشتن نامهٔ اجرایی از مدیرعامل یک شرکت عراقی به هیئت‌مدیره: تصمیم راهبردی و پیام رهبری.',
    teachingFa:
      'هدف: زبان اجرایی را تمرین کنید: «القرار الاستراتيجي» (تصمیم استراتژیک), «الخطاب القيادي», «المحاسبة», «المسؤولية الاجتماعية».\n' +
      'نکته: نامهٔ اجرایی خوب: (۱) مسئله فوراً؛ (۲) گزینه‌ها؛ (۳) تصمیم توصیه‌شده؛ (۴) پیامدها.',
    durationMinutes: 12,
    sentences: [
      {
        id: 'iq-c1-12-s1',
        ar: 'أود إبلاغكم بالقرار الاستراتيجي الجديد',
        fa: 'مایلم تصمیم استراتژیک تازه را به شما اطلاع دهم',
        pronunciation: 'a-WAD i-b-lā-ghum bil-qa-RĀR il-is-tra-TEE-ji il-ja-DEED',
        pattern: 'فعل رغبة + إضافة',
        vocabulary: [
          { word: 'القرار الاستراتيجي', meaning: 'تصمیم استراتژیک', root: 'ق ر ر', core: true },
        ],
      },
      {
        id: 'iq-c1-12-s2',
        ar: 'الخطاب القيادي يجمع بين الوضوح والإلهام',
        fa: 'خطاب رهبری وضوح و الهام را ترکیب می‌کند',
        pronunciation: 'il-khi-ṬĀB il-qi-yĀ-di yij-maʿ BEIN il-wu-DOOḤ wil-il-HĀM',
        pattern: 'تعريف + مضارع + بين',
        vocabulary: [
          { word: 'الخطاب القيادي', meaning: 'خطاب رهبری', root: 'ق و د', core: true },
          { word: 'الإلهام', meaning: 'الهام', root: 'ل هـ م', core: true },
        ],
      },
      {
        id: 'iq-c1-12-s3',
        ar: 'المسؤولية الاجتماعية التزام لا خيار',
        fa: 'مسئولیت اجتماعی تعهد است، نه انتخاب',
        pronunciation: 'il-mas-ʾu-LI-yya l-ij-ti-mĀ-ʿiy-yya il-ti-ZĀM lā khi-YĀR',
        pattern: 'تعريف + خبر + لا + خبر ثاني',
        vocabulary: [
          { word: 'المسؤولية الاجتماعية', meaning: 'مسئولیت اجتماعی', root: 'س ء ل', core: true },
          { word: 'التزام', meaning: 'تعهد/الزام', root: 'ل ز م', core: true },
        ],
      },
      {
        id: 'iq-c1-12-s4',
        ar: 'نحاسب أنفسنا قبل أن يحاسبنا الآخرون',
        fa: 'پیش از آن‌که دیگران ما را مواخذه کنند، خودمان را حساب پس می‌دهیم',
        pronunciation: 'nu-ḤĀ-sib an-fu-sa-nĀ qabl an yi-ḤĀ-sib-na l-ā-kha-ROON',
        pattern: 'مضارع + قبل أن + مضارع',
        vocabulary: [
          { word: 'نحاسب أنفسنا', meaning: 'حساب پس دادن به خود', root: 'ح س ب', core: true },
        ],
      },
      {
        id: 'iq-c1-12-s5',
        ar: 'الشفافية مع الموظفين تبني الثقة',
        fa: 'شفافیت با کارکنان اعتماد می‌سازد',
        pronunciation: 'ish-sha-fa-YE-yya maʿ il-mu-WAD-da-FEEN tib-ni TH-iqa',
        pattern: 'تعريف + مضارع + مفعول',
        vocabulary: [
          { word: 'الشفافية', meaning: 'شفافیت', root: 'ش ف ف', core: true },
          { word: 'الثقة', meaning: 'اعتماد', root: 'و ث ق', core: true },
        ],
      },
      {
        id: 'iq-c1-12-s6',
        ar: 'القرار الصعب هو ما يؤجل القرار الأصعب',
        fa: 'تصمیم سخت همان است که تصمیم سخت‌تر را به تعویق می‌اندازد',
        pronunciation: 'il-qa-RĀR iṣ-Ṣaʿib HU-wa mā yu-aj-JIL il-qa-RĀR il-aṣ-ʿAB',
        pattern: 'تعريف + خبر (ما الموصولة)',
        vocabulary: [
          { word: 'يؤجل', meaning: 'به تعویق می‌اندازد', root: 'ء ج ل', core: true },
        ],
      },
      {
        id: 'iq-c1-12-s7',
        ar: 'الفريق القوي يحتاج قائداً قوياً',
        fa: 'تیم قوی به رهبر قوی نیاز دارد',
        pronunciation: 'il-fa-REEQ il-qa-WI yi-ḤTĀJ QĀ-idan qa-WI-yyan',
        pattern: 'تعريف + مضارع + مفعول',
        vocabulary: [
          { word: 'الفريق', meaning: 'تیم', root: 'ف ر ق', core: true },
          { word: 'قائد', meaning: 'رهبر', root: 'ق و د', core: true },
        ],
      },
      {
        id: 'iq-c1-12-s8',
        ar: 'رسالتنا خلق قيمة للجميع وليس للأقلية',
        fa: 'رسالت ما خلق ارزش برای همه است، نه اقلیت',
        pronunciation: 'ri-sĀ-la-tu-nĀ khalq qi-ma lil-ja-MĒʿ wa-LAY-sa lil-aq-li-yya',
        pattern: 'تعريف + خبر + نفي (ليس)',
        vocabulary: [
          { word: 'رسالتنا', meaning: 'رسالت ما', root: 'ر س ل', core: true },
          { word: 'خلق قيمة', meaning: 'خلق ارزش', root: 'خ ل ق', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'رئيس مجلس الإدارة', ar: 'شنو القرار الاستراتيجي الجديد؟', fa: 'تصمیم استراتژیک تازه چیه؟' },
      { speaker: 'learner', ar: 'أود إبلاغكم بالقرار الاستراتيجي الجديد.', fa: 'مایلم تصمیم استراتژیک تازه را به شما اطلاع دهم.' },
      { speaker: 'partner', name: 'رئيس مجلس الإدارة', ar: 'والمسؤولية الاجتماعية؟', fa: 'و مسئولیت اجتماعی؟' },
      { speaker: 'learner', ar: 'المسؤولية الاجتماعية التزام لا خيار.', fa: 'مسئولیت اجتماعی تعهد است، نه انتخاب.' },
    ],
    checks: [
      { id: 'iq-c1-12-c1', skill: 'reading', prompt: '«الخطاب القيادي» یعنی؟', options: ['خطاب رهبری', 'نامهٔ رسمی', 'سخنرانی عادی', 'آگهی تبلیغاتی'], answers: ['خطاب رهبری'], explanation: 'سخن رهبری الهام‌بخش.' },
      { id: 'iq-c1-12-c2', skill: 'listening', prompt: '«المسؤولية الاجتماعية التزام لا خيار» یعنی؟', options: ['مسئولیت اجتماعی تعهد است، نه انتخاب', 'مسئولیت اجتماعی اختیاری است', 'مسئولیت اجتماعی مهم نیست', 'جامعه مسئولیت ندارد'], answers: ['مسئولیت اجتماعی تعهد است، نه انتخاب'], explanation: '«التزام» = تعهد.' },
      { id: 'iq-c1-12-c3', skill: 'grammar', prompt: '«تصمیم استراتژیک» به عراقی کدام است؟', options: ['القرار الاستراتيجي', 'القرار البسيط', 'القرار السريع', 'القرار المؤجل'], answers: ['القرار الاستراتيجي'], explanation: '«الاستراتيجي» = استراتژیک.' },
      { id: 'iq-c1-12-c4', skill: 'writing', prompt: '«تیم قوی به رهبر قوی نیاز دارد» به عراقی کدام است؟', options: ['الفريق القوي يحتاج قائداً قوياً', 'الفريق القوي لا يحتاج قائد', 'الفريق الضعيف يحتاج قائد', 'الفريق مستقل تماماً'], answers: ['الفريق القوي يحتاج قائداً قوياً'], explanation: 'رهبری قوی برای تیم قوی.' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۱۳ (C1): تثبیت دستوری C1: جمله‌های مرکب و نادرات
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-c1-13-grammar-c1-complex-structures',
    levelId: 5,
    order: 13,
    section: 'fluency',
    unitId: 'iq-c1-u5',
    unitTitle: 'بخش ۵: تثبیت C1',
    unitTitleAr: 'تثبيت C1',
    title: 'تثبیت دستوری C1: ساختارهای پیچیده',
    subtitle: 'الجمل الشرطية المتقدمة، الاسم الموصول و الصيغ النادرة',
    situation: 'بازبینی پیشرفته‌ترین ساختارهای عراقی برای نوشتار رسمی و متن‌های آکادمیک.',
    teachingFa:
      'هدف: ساختارهای نزدیک به فصحی در عراقی امروز را مسلط شوید:\n' +
      '(۱) شرط متقدم: «كلما ذاكرت أكثر، نجحت أكثر».\n' +
      '(۲) اسم موصول مرکب: «الذي» در زبان رسمی؛ در محاوره «اللي».\n' +
      '(۳) صیغه‌های مجهول: «يُقال»، «أُعلن»، «تم إقرار».\n' +
      'نکته: در نوشتار رسمی عراق، عربی معیار بیشتر از گفتار بغدادی دیده می‌شود.',
    durationMinutes: 12,
    sentences: [
      {
        id: 'iq-c1-13-s1',
        ar: 'كلما ذاكرت بجدية أكثر نجحت أكثر',
        fa: 'هرچه جدی‌تر درس بخوانی، بیشتر موفق می‌شوی',
        pronunciation: 'kul-la-mā THA-kir-ta bi-jid-DI-ya AK-thar na-JAḤ-ta AK-thar',
        pattern: 'كلما + شرط + جواب',
        vocabulary: [
          { word: 'كلما', meaning: 'هرچه', root: 'ك ل ل', core: true },
        ],
      },
      {
        id: 'iq-c1-13-s2',
        ar: 'الذي يفهم البنية الاجتماعية يفهم بغداد',
        fa: 'هر که ساختار اجتماعی را بفهمد، بغداد را می‌فهمد',
        pronunciation: 'al-la-dhi yaf-HAM il-bi-niy-ya l-ij-ti-mĀ-ʿiy-ya yaf-HAM BAGH-dād',
        pattern: 'الاسم الموصول الذي + جملة صلة',
        vocabulary: [
          { word: 'الذي', meaning: 'که (مفرد مذکر، رسمی)', root: 'ل ذ ي', core: true },
        ],
      },
      {
        id: 'iq-c1-13-s3',
        ar: 'أُعلن عن الميزانية الجديدة أمس',
        fa: 'بودجهٔ جدید دیروز اعلام شد',
        pronunciation: 'uʿ-LI-na ʿan il-mi-zĀ-niy-ya l-ja-DEE-da ams',
        pattern: 'فعل مجهول (أُفعل)',
        vocabulary: [
          { word: 'أُعلن', meaning: 'اعلام شد', root: 'ع ل ن', core: true },
        ],
      },
      {
        id: 'iq-c1-13-s4',
        ar: 'تم إقرار القانون بعد مناقشات طويلة',
        fa: 'قانون پس از بحث‌های طولانی تصویب شد',
        pronunciation: 'tam iq-RĀR il-qa-NOON baʿ-da munā-qa-SHĀT ṭa-WEE-la',
        pattern: 'تم + مصدر (مجهول تركيبي)',
        vocabulary: [
          { word: 'تم إقرار', meaning: 'تصویب شد', root: 'ق ر ر', core: true },
        ],
      },
      {
        id: 'iq-c1-13-s5',
        ar: 'مهما كان الضغط يبقى الأمل',
        fa: 'هرچقدر هم فشار باشد، امید باقی می‌ماند',
        pronunciation: 'ma-hma KĀN iḍ-ḌA-ghit yi-BQA l-a-MAL',
        pattern: 'مهما + شرط + جواب',
        vocabulary: [
          { word: 'مهما', meaning: 'هرچقدر هم', root: 'م هـ م', core: true },
        ],
      },
      {
        id: 'iq-c1-13-s6',
        ar: 'يجب أن تكون النتائج قابلة للتحقق العلمي',
        fa: 'یافته‌ها باید از نظر علمی قابل بررسی باشند',
        pronunciation: 'ya-JIB an ta-KOON in-na-ta-IJ QA-bil-la lit-ta-ḤAQ-QUQ il-ʿil-MI',
        pattern: 'يجب أن + مضارع منصوب',
        vocabulary: [
          { word: 'قابلة للتحقق', meaning: 'قابل بررسی', root: 'ح ق ق', core: true },
        ],
      },
      {
        id: 'iq-c1-13-s7',
        ar: 'إذا صدقت النية سارت الأمور',
        fa: 'اگر نیت صادق باشد، امور راه می‌افتد',
        pronunciation: 'i-dhaa ṣa-da-QAT in-niy-ya SĀ-rit il-u-MOOR',
        pattern: 'إذا + شرط (مستقبل) + جواب',
        vocabulary: [
          { word: 'إذا', meaning: 'اگر (شرط آینده)', root: 'ء ذ ي', core: true },
        ],
      },
      {
        id: 'iq-c1-13-s8',
        ar: 'الكتاب الذي تقرأه الآن يغير طريقة تفكيرك',
        fa: 'کتابی که اکنون می‌خوانی طرز فکرت را تغییر می‌دهد',
        pronunciation: 'il-ki-TĀB al-la-dhi taq-raʾu-h al-ĀN yu-GHIY-yir ṭa-ree-qat taf-KEE-rik',
        pattern: 'اسم موصول + جملة صلة طويلة',
        vocabulary: [
          { word: 'طريقة', meaning: 'روش/طرز', root: 'ط ر ق', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'أستاذ البلاغة', ar: 'اشرح لنا «كلما» بالشرط.', fa: 'دربارهٔ «كلما» در جملهٔ شرط توضیح بده.' },
      { speaker: 'learner', ar: 'كلما ذاكرت بجدية أكثر نجحت أكثر.', fa: 'هرچه جدی‌تر درس بخوانی، بیشتر موفق می‌شوی.' },
      { speaker: 'partner', name: 'أستاذ البلاغة', ar: 'والصيغة المجهولة؟', fa: 'و صیغهٔ مجهول؟' },
      { speaker: 'learner', ar: 'تم إقرار القانون بعد مناقشات طويلة.', fa: 'قانون پس از بحث‌های طولانی تصویب شد.' },
    ],
    checks: [
      { id: 'iq-c1-13-c1', skill: 'grammar', prompt: '«هرچه… بیشتر» به عراقی کدام است؟', options: ['كلما', 'مهما', 'إذا', 'الذي'], answers: ['كلما'], explanation: '«كلما» = هرچه (هر قدر که).' },
      { id: 'iq-c1-13-c2', skill: 'reading', prompt: '«أُعلن عن الميزانية» یعنی؟', options: ['بودجه اعلام شد', 'بودجه پنهان شد', 'بودجه رد شد', 'بودجه افزایش یافت'], answers: ['بودجه اعلام شد'], explanation: 'صیغهٔ مجهول رسمی.' },
      { id: 'iq-c1-13-c3', skill: 'grammar', prompt: '«اگر نیت صادق باشد» به عراقی کدام است؟', options: ['إذا صدقت النية', 'لو صدقت النية', 'حتى صدقت النية', 'مهما صدقت النية'], answers: ['إذا صدقت النية'], explanation: 'شرط آیندهٔ محتمل با «إذا».' },
      { id: 'iq-c1-13-c4', skill: 'writing', prompt: '«قانون تصویب شد» به عراقی کدام است؟', options: ['تم إقرار القانون', 'إقرار القانون تم مؤقتاً', 'القانون مرفوض', 'القانون مؤجل'], answers: ['تم إقرار القانون'], explanation: '«تم + مصدر» صیغهٔ مجهول ترکیبی است.' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۱۴ (C1): جمع‌بندی C1: مصاحبهٔ پیشرفته و گفت‌وگوی یکپارچه
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-c1-14-c1-integrated-skills-capstone',
    levelId: 5,
    order: 14,
    section: 'fluency',
    unitId: 'iq-c1-u5',
    unitTitle: 'بخش ۵: تثبیت C1',
    unitTitleAr: 'تثبيت C1',
    title: 'جمع‌بندی C1: گفت‌وگوی یکپارچه',
    subtitle: 'المحاور المتقدمة، الدبلوماسية و الذكاء الحضاري',
    situation: 'مصاحبهٔ پایانی سطح C1: از فلسفهٔ حوزهٔ نجف تا دیپلماسی انرژی — تسلط کامل بر زبان عراقی.',
    teachingFa:
      'هدف: در پایان C1 باید بتوانید دربارهٔ هر موضوعی (از معرفت‌شناسی تا انرژی) به عراقی روان، دقیق و ادیبانه حرف بزنید.\n' +
      'نکته: تسلط واقعی = «لا تحاول أن تترجم من الفارسية، بل فكر بالعربية العراقية مباشرة».',
    durationMinutes: 13,
    sentences: [
      {
        id: 'iq-c1-14-s1',
        ar: 'العراق بلد الحضارات وملتقى الشعوب',
        fa: 'عراق سرزمین تمدن‌ها و محل التقای ملت‌هاست',
        pronunciation: 'il-ʿI-rāq ba-lad il-Ḥa-ḌA-RĀT wi mal-ta-qal SHu-ʿOOB',
        pattern: 'تعريف + خبر + إضافة',
        vocabulary: [
          { word: 'ملتقى الشعوب', meaning: 'محل التقای ملت‌ها', root: 'ل ق ي', core: true },
        ],
      },
      {
        id: 'iq-c1-14-s2',
        ar: 'اللغة الراقية نافذة على حضارة أمة',
        fa: 'زبان رفیع پنجره‌ای به تمدن یک ملت است',
        pronunciation: 'il-lu-GHA r-rĀ-qi-ya NĀ-fi-dha ʿa-la ḥa-ḌĀ-RAT UM-ma',
        pattern: 'تعريف + خبر + على',
        vocabulary: [
          { word: 'اللغة الراقية', meaning: 'زبان رفیع/فاخر', root: 'ر ق ي', core: true },
        ],
      },
      {
        id: 'iq-c1-14-s3',
        ar: 'الحوار الحضاري أمانة كل مثقف',
        fa: 'گفت‌وگوی تمدنی امانت هر روشنفکر است',
        pronunciation: 'il-ḥi-WĀR il-ḥa-ḌĀ-ri a-MĀ-na kul mu-thaq-QAF',
        pattern: 'تعريف + خبر + إضافة',
        vocabulary: [
          { word: 'الحوار الحضاري', meaning: 'گفت‌وگوی تمدنی', root: 'ح ض ر', core: true },
          { word: 'مثقف', meaning: 'روشنفکر', root: 'ث ق ف', core: true },
        ],
      },
      {
        id: 'iq-c1-14-s4',
        ar: 'من يفهم الآخر يحترم الآخر',
        fa: 'هر که دیگری را بفهمد، به او احترام می‌گذارد',
        pronunciation: 'man yaf-ham il-Ā-KHAR yaḥ-ta-Rim il-Ā-KHAR',
        pattern: 'من الموصولة + مضارع + مضارع',
        vocabulary: [
          { word: 'من يفهم الآخر', meaning: 'هر که دیگری را بفهمد', root: 'ف هـ م', core: true },
        ],
      },
      {
        id: 'iq-c1-14-s5',
        ar: 'الطاقة الشمسية مستقبل الجنوب العراقي',
        fa: 'انرژی خورشیدی آیندهٔ جنوب عراق است',
        pronunciation: 'iṭ-ṭĀ-qa sh-sham-SI-yya mus-taq-bal il-ja-NOOB il-ʿa-ra-qi',
        pattern: 'تعريف + خبر + إضافة',
        vocabulary: [
          { word: 'الطاقة الشمسية', meaning: 'انرژی خورشیدی', root: 'ش م س', core: true },
        ],
      },
      {
        id: 'iq-c1-14-s6',
        ar: 'العلم بلا أخلاق قوة عمياء',
        fa: 'علم بدون اخلاق نیرویی کور است',
        pronunciation: 'il-ʿILM bi-lā akh-LĀQ QOW-wa ʿAM-yĀ ʾ',
        pattern: 'تعريف + ظرف نفي + خبر',
        vocabulary: [
          { word: 'قوة عمياء', meaning: 'نیروی کور', root: 'ع م ي', core: true },
        ],
      },
      {
        id: 'iq-c1-14-s7',
        ar: 'الكلمة الأخيرة دائماً للتاريخ',
        fa: 'حرف آخر همیشه با تاریخ است',
        pronunciation: 'il-kal-ma l-a-KHEE-ra DĀ-i-man lit-TA-REEKH',
        pattern: 'تعريف + ظرف + خبر',
        vocabulary: [
          { word: 'التاريخ', meaning: 'تاریخ', root: 'ء ر خ', core: true },
        ],
      },
      {
        id: 'iq-c1-14-s8',
        ar: 'أنت الآن تتحدث العراقية بإتقان',
        fa: 'اکنون عراقی را با تسلط کامل صحبت می‌کنی',
        pronunciation: 'an-ta l-ĀN ta-tḥad-dith il-ʿa-rĀ-qi-yya bi-it-qĀN',
        pattern: 'ضمير منفصل + ظرف زمان + خبر',
        vocabulary: [
          { word: 'بإتقان', meaning: 'با تسلط/استادی', root: 'ت ق ن', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'الأستاذ المحاور', ar: 'شنو رايك بمستقبل العراق؟', fa: 'نظرت دربارهٔ آیندهٔ عراق چیه؟' },
      { speaker: 'learner', ar: 'العراق بلد الحضارات وملتقى الشعوب.', fa: 'عراق سرزمین تمدن‌ها و محل التقای ملت‌هاست.' },
      { speaker: 'partner', name: 'الأستاذ المحاور', ar: 'والعلم والأخلاق؟', fa: 'و علم و اخلاق؟' },
      { speaker: 'learner', ar: 'العلم بلا أخلاق قوة عمياء.', fa: 'علم بدون اخلاق نیرویی کور است.' },
    ],
    checks: [
      { id: 'iq-c1-14-c1', skill: 'reading', prompt: '«ملتقى الشعوب» یعنی؟', options: ['محل التقای ملت‌ها', 'محل جنگ‌ها', 'محل تجارت', 'محل عبادتگاه‌ها'], answers: ['محل التقای ملت‌ها'], explanation: 'عراق تالقای تمدن‌ها.' },
      { id: 'iq-c1-14-c2', skill: 'listening', prompt: '«العلم بلا أخلاق قوة عمياء» یعنی؟', options: ['علم بدون اخلاق نیرویی کور است', 'علم خطرناک است', 'اخلاق بی‌اهمیت است', 'علم و اخلاق یکی هستند'], answers: ['علم بدون اخلاق نیرویی کور است'], explanation: 'پیوند علم و اخلاق.' },
      { id: 'iq-c1-14-c3', skill: 'grammar', prompt: '«هر که دیگری را بفهمد، به او احترام می‌گذارد» به عراقی کدام است؟', options: ['من يفهم الآخر يحترم الآخر', 'الآخر لا يُفهم أبداً', 'الآخر عدو', 'الفهم غير مهم'], answers: ['من يفهم الآخر يحترم الآخر'], explanation: 'جملهٔ موصوله با «من».' },
      { id: 'iq-c1-14-c4', skill: 'writing', prompt: '«حرف آخر همیشه با تاریخ است» به عراقی کدام است؟', options: ['الكلمة الأخيرة دائماً للتاريخ', 'الكلمة الأخيرة للأقوياء', 'الكلمة الأخيرة للأغنياء', 'الكلمة الأخيرة للسياسيين'], answers: ['الكلمة الأخيرة دائماً للتاريخ'], explanation: 'تاریخ داور نهایی.' },
    ],
  },
];
