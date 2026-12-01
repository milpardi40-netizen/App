import type { IraqiLesson } from './content';

/**
 * Iraqi (Baghdadi) B2 — Part 1 (Lessons 01 to 07)
 * Sociology & identity post-2003 -> media literacy (Iraqi channels) ->
 * AI & tech ethics -> economy & trade Iran-Iraq -> climate policy (Tigris water crisis) ->
 * psychology & decision-making -> higher education & academic research in Iraq.
 */
export const IRAQI_B2_PART1: IraqiLesson[] = [
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۱ (B2): جامعه‌شناسی عراق امروز: هویت و تحولات پس از ۲۰۰۳
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-b2-01-sociology-identity-global-shifts',
    levelId: 4,
    order: 1,
    section: 'fluency',
    unitId: 'iq-b2-u1',
    unitTitle: 'بخش ۱: جامعه و رسانه در عراق',
    unitTitleAr: 'المجتمع والإعلام في العراق',
    title: 'جامعه‌شناسی عراق: هویت و تحولات معاصر',
    subtitle: 'عراق ما بعد ٢٠٠٣، الهوية والانفتاح',
    situation: 'در یک نشست فکری در نجف یا بغداد دربارهٔ هویت عراق پس از سال ۲۰۰۳، تنوع قومی-مذهبی و بازسازی اجتماعی با دید تحلیلی بحث می‌کنید.',
    teachingFa:
      'هدف: واژگان جامعه‌شناختی را در بافت عراقی به کار ببرید: «الهوية البغدادية»، «التنوع الثقافي»، «ما بعد ٢٠٠٣» و «المواطنة».\n' +
      'نکته: عراق امروز بیش از هر زمان دیگری روی «شهروند + حق + مسئولیت» تمرکز دارد؛ «المواطنة» یعنی شهروندی — نه صرفاً قومیت یا مذهب.',
    durationMinutes: 10,
    sentences: [
      {
        id: 'iq-b2-01-s1',
        ar: 'العراق ما بعد ٢٠٠٣ بلد متحول اجتماعياً',
        fa: 'عراقِ پس از ۲۰۰۳ کشوری با تحولات اجتماعی است',
        pronunciation: 'il-ʿI-rāq mā baʿ-d alfēn w tha-LĀ-tha ba-la-d mu-ta-ḤAW-wil ij-ti-mĀ-ʿiy-yan',
        pattern: 'الموصوف + ظرف زمني',
        vocabulary: [
          { word: 'ما بعد ٢٠٠٣', meaning: 'پس از ۲۰۰۳', root: 'ب ع د', core: true },
          { word: 'متحول', meaning: 'دگرگون‌شونده', root: 'ح و ل', core: true },
        ],
      },
      {
        id: 'iq-b2-01-s2',
        ar: 'المواطنة مفهوم جديد وضروري بالمجتمع',
        fa: 'شهروندی مفهومی تازه و ضروری در جامعه است',
        pronunciation: 'al-mu-wĀ-ṭi-NA-ya maf-HUM ja-DĪD wa-ḍa-ROO-ri bil-mu-j-ta-MAʿ',
        pattern: 'تعريف + خبر + صفة',
        vocabulary: [
          { word: 'المواطنة', meaning: 'شهروندی', root: 'و ط ن', core: true },
        ],
      },
      {
        id: 'iq-b2-01-s3',
        ar: 'التنوع الثقافي مصدر ثروة ببغداد',
        fa: 'تنوع فرهنگی در بغداد منبع ثروت است',
        pronunciation: 'at-ta-naw-wuʿ ith-tha-qĀ-fi maṢ-dar THAR-wa bi-BAGH-dād',
        pattern: 'تعريف + خبر + إضافة',
        vocabulary: [
          { word: 'التنوع الثقافي', meaning: 'تنوع فرهنگی', root: 'ن و ع', core: true },
          { word: 'ثروة', meaning: 'ثروت', root: 'ث ر و', core: true },
        ],
      },
      {
        id: 'iq-b2-01-s4',
        ar: 'الشباب العراقيون يدفعون التغيير',
        fa: 'جوانان عراقی محرک تغییر هستند',
        pronunciation: 'ish-shabāb il-ʿi-ra-qi-YOON yad-fa-ʿOON it-ta-GHEI-yir',
        pattern: 'جمع مذكر + مضارع',
        vocabulary: [
          { word: 'الشباب', meaning: 'جوانان', root: 'ش ب ب', core: true },
          { word: 'التغيير', meaning: 'تغییر', root: 'غ ي ر', core: true },
        ],
      },
      {
        id: 'iq-b2-01-s5',
        ar: 'لازم نحترم الاختلافات',
        fa: 'حتماً باید به اختلاف‌ها احترام بگذاریم',
        pronunciation: 'LA-zim naḥ-ta-Rim il-ikh-ti-lĀ-fĀT',
        pattern: 'لازم + مضارع',
        vocabulary: [
          { word: 'الاختلافات', meaning: 'اختلاف‌ها', root: 'خ ل ف', core: true },
        ],
      },
      {
        id: 'iq-b2-01-s6',
        ar: 'المدينة تفتح الأبواب لحوار حضاري',
        fa: 'شهر درها را به روی گفت‌وگوی تمدنی باز می‌کند',
        pronunciation: 'il-ma-DEE-na tif-TAḤ il-AB-wab li-ḤIWĀR ḥa-ḌĀ-ri',
        pattern: 'تعريف + مضارع + ل + اسم',
        vocabulary: [
          { word: 'حوار حضاري', meaning: 'گفت‌وگوی تمدنی', root: 'ح ض ر', core: true },
        ],
      },
      {
        id: 'iq-b2-01-s7',
        ar: 'الفجوات بين الأجيال طبيعية',
        fa: 'شکاف نسل‌ها طبیعی است',
        pronunciation: 'il-fa-ja-WĀT BEIN il-aj-YĀL ṭa-BEI-ʿiy-ya',
        pattern: 'تعريف + بين + خبر',
        vocabulary: [
          { word: 'الفجوات', meaning: 'شکاف‌ها', root: 'ف ج و', core: true },
        ],
      },
      {
        id: 'iq-b2-01-s8',
        ar: 'إعادة بناء الوطن يحتاج توافق وطني',
        fa: 'بازسازی وطن نیازمند توافق ملی است',
        pronunciation: 'iʿĀ-dat bināʾ il-wa-ṬAN yi-ḤTĀJ ta-WA-fuq wa-ṭa-NI',
        pattern: 'إ عادة + اسم مصدر',
        vocabulary: [
          { word: 'إعادة بناء', meaning: 'بازسازی', root: 'ب ن ي', core: true },
          { word: 'توافق وطني', meaning: 'توافق ملی', root: 'و ف ق', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'الباحث الاجتماعي', ar: 'شنو أهم تحدي بالمجتمع العراقي؟', fa: 'بزرگ‌ترین چالش جامعهٔ عراق چیه؟' },
      { speaker: 'learner', ar: 'المواطنة مفهوم جديد وضروري.', fa: 'شهروندی یک مفهوم تازه و ضروری است.' },
      { speaker: 'partner', name: 'الباحث الاجتماعي', ar: 'والتنوع الثقافي مصدر ثروة؟', fa: 'و تنوع فرهنگی منبع ثروت است؟' },
      { speaker: 'learner', ar: 'إيي، لازم نحترم الاختلافات.', fa: 'بله؛ باید به اختلاف‌ها احترام بگذاریم.' },
    ],
    checks: [
      { id: 'iq-b2-01-c1', skill: 'reading', prompt: '«المواطنة» یعنی؟', options: ['شهروندی', 'ملیت', 'قومیت', 'مذهب'], answers: ['شهروندی'], explanation: 'شهروندی = رابطهٔ فرد با کشور بر پایهٔ حق و تکلیف.' },
      { id: 'iq-b2-01-c2', skill: 'listening', prompt: '«الشباب العراقيون يدفعون التغيير» یعنی؟', options: ['جوانان عراقی محرک تغییر هستند', 'جوانان عراقی تغییر نمی‌خواهند', 'تغییر به‌دست جوانان نیست', 'جوانان عراق پیر هستند'], answers: ['جوانان عراقی محرک تغییر هستند'], explanation: '«يدفعون» = پیش می‌برند.' },
      { id: 'iq-b2-01-c3', skill: 'grammar', prompt: '«شهروندی» به عراقی کدام است؟', options: ['المواطنة', 'الهوية', 'المهنة', 'السوق'], answers: ['المواطنة'], explanation: '«المواطنة» = شهروندی.' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۲ (B2): سواد رسانه‌ای: خبرخوانی انتقادی در عراق
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-b2-02-media-literacy-critical-news',
    levelId: 4,
    order: 2,
    section: 'fluency',
    unitId: 'iq-b2-u1',
    unitTitle: 'بخش ۱: جامعه و رسانه در عراق',
    unitTitleAr: 'المجتمع والإعلام في العراق',
    title: 'سواد رسانه‌ای: خبرخوانی انتقادی',
    subtitle: 'قناة الشرقية، التلاعب بالمعلومة و الحقيقة',
    situation: 'بحث رسانه‌ای دربارهٔ پوشش اخبار عراق: کانال‌های رسمی و خصوصی و اخبار جعلی.',
    teachingFa:
      'هدف: اخبار را با چشم تحلیلی بخوانید: «ما وراء الخبر» (پشت خبر), «التلاعب» (دست‌کاری), «الحقائق مقابل البروباغندا».\n' +
      'کانال‌های عراقی: «العراقية» (رسمی), «الشرقية» (خصوصی), «السومرية», «الناس» (سیاسی), «الفرات» (مذهبی).',
    durationMinutes: 10,
    sentences: [
      {
        id: 'iq-b2-02-s1',
        ar: 'القناة العراقية الرسمية تنقل سياسة الحكومة',
        fa: 'کانال رسمی عراق سیاست دولت را منتقل می‌کند',
        pronunciation: 'il-qa-NĀT il-ʿa-ra-qi-yya r-ras-MI-yya tin-qil si-YA-sa l-Ḥu-KO-ma',
        pattern: 'تعريف + صفة + مضارع + مفعول',
        vocabulary: [
          { word: 'القناة الرسمية', meaning: 'کانال رسمی', root: 'ق ن ي', core: true },
        ],
      },
      {
        id: 'iq-b2-02-s2',
        ar: 'قناة الشرقية عندها توجه سياسي',
        fa: 'کانال الشرقیه گرایش سیاسی دارد',
        pronunciation: 'qa-NĀT ish-shar-qee-yya ‘ind-ha tawa-juh si-YA-si',
        pattern: 'تعريف + عندها + خبر',
        vocabulary: [
          { word: 'توجه سياسي', meaning: 'گرایش سیاسی', root: 'و ج هـ', core: true },
        ],
      },
      {
        id: 'iq-b2-02-s3',
        ar: 'الإعلام سلطة رابعة حقيقية',
        fa: 'رسانه واقعاً قوهٔ چهارم است',
        pronunciation: 'il-iʿ-lĀM sul-ṬA ra-BEʿa ḥa-qee-QI-yya',
        pattern: 'تعريف + خبر + صفة',
        vocabulary: [
          { word: 'السلطة الرابعة', meaning: 'قوهٔ چهارم (رسانه)', root: 'س ل ط', core: true },
        ],
      },
      {
        id: 'iq-b2-02-s4',
        ar: 'ما وراء الخبر أهم من الخبر نفسه',
        fa: 'پشت خبر مهم‌تر از خود خبر است',
        pronunciation: 'mĀ wa-RĀ il-KHABAR AḤ-am min il-KHABAR naf-sih',
        pattern: 'تركيب إضافة + مقارنة',
        vocabulary: [
          { word: 'ما وراء الخبر', meaning: 'پشت خبر/پس‌زمینهٔ خبر', root: 'و ر ا', core: true },
        ],
      },
      {
        id: 'iq-b2-02-s5',
        ar: 'التلاعب بالمعلومة أخطر شي',
        fa: 'دست‌کاری اطلاعات خطرناک‌ترین چیز است',
        pronunciation: 'it-ta-LĀ-ʿub bil-maʿ-LU-ma akh-ṭar SHI',
        pattern: 'تعريف + أفعل تفضيل + خبر',
        vocabulary: [
          { word: 'التلاعب', meaning: 'دست‌کاری', root: 'ل ع ب', core: true },
        ],
      },
      {
        id: 'iq-b2-02-s6',
        ar: 'الأخبار الكاذبة تنتشر على السوشل',
        fa: 'اخبار جعلی در شبکه‌های اجتماعی پخش می‌شوند',
        pronunciation: 'il-akh-BĀR il-kā-thi-BA tin-ta-shi-ir ‘a-la s-so-SHAL',
        pattern: 'تعريف + صفة + مضارع + مكان',
        vocabulary: [
          { word: 'الأخبار الكاذبة', meaning: 'اخبار جعلی', root: 'ك ذ ب', core: true },
        ],
      },
      {
        id: 'iq-b2-02-s7',
        ar: 'لازم تقارن بين مصدرين قبل الحكم',
        fa: 'قبل از قضاوت باید بین دو منبع مقایسه کنی',
        pronunciation: 'LA-zim ti-QĀ-rin BEIN maṣ-da-REIN qabl il-ḤUKM',
        pattern: 'لازم + مضارع + بين + اسم',
        vocabulary: [
          { word: 'تقارن', meaning: 'مقایسه کن', root: 'ق ر ن', core: true },
          { word: 'الحكم', meaning: 'قضاوت/حکم', root: 'ح ك م', core: true },
        ],
      },
      {
        id: 'iq-b2-02-s8',
        ar: 'الحقيقة مو دايمًا واضحة',
        fa: 'حقیقت همیشه روشن نیست',
        pronunciation: 'il-ḥa-qee-QA mō DĀ-i-man WĀ-ḍi-ḥa',
        pattern: 'تعريف + نفي + صفة',
        vocabulary: [
          { word: 'الحقيقة', meaning: 'حقیقت', root: 'ح ق ق', core: true },
          { word: 'واضحة', meaning: 'روشن', root: 'و ض ح', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'الإعلامي', ar: 'شنو رايك بقناة الشرقية؟', fa: 'نظرت دربارهٔ کانال الشرقیه چیه؟' },
      { speaker: 'learner', ar: 'عندها توجه سياسي واضح.', fa: 'گرایش سیاسی روشنی دارد.' },
      { speaker: 'partner', name: 'الإعلامي', ar: 'وما وراء الخبر؟', fa: 'و پشت خبر؟' },
      { speaker: 'learner', ar: 'ما وراء الخبر أهم من الخبر نفسه.', fa: 'پشت خبر مهم‌تر از خود خبر است.' },
    ],
    checks: [
      { id: 'iq-b2-02-c1', skill: 'reading', prompt: '«ما وراء الخبر» یعنی؟', options: ['پشت خبر/پس‌زمینهٔ خبر', 'خودِ خبر', 'تکذیب خبر', 'انتشار خبر'], answers: ['پشت خبر/پس‌زمینهٔ خبر'], explanation: 'تحلیل پس‌زمینه‌ی خبر.' },
      { id: 'iq-b2-02-c2', skill: 'listening', prompt: '«الإعلام سلطة رابعة» یعنی؟', options: ['رسانه قوهٔ چهارم است', 'رسانه قدرت اول است', 'رسانه صادره از دولت است', 'رسانه بی‌طرف است'], answers: ['رسانه قوهٔ چهارم است'], explanation: 'قدرت رسانه‌ها.' },
      { id: 'iq-b2-02-c3', skill: 'grammar', prompt: '«اخبار جعلی» به عراقی کدام است؟', options: ['الأخبار الكاذبة', 'الأخبار الرسمية', 'الأخبار الساخنة', 'الأخبار القديمة'], answers: ['الأخبار الكاذبة'], explanation: '«كاذبة» = جعلی/دروغین.' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۳ (B2): هوش مصنوعی و اخلاق فناوری
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-b2-03-ai-science-tech-ethics',
    levelId: 4,
    order: 3,
    section: 'fluency',
    unitId: 'iq-b2-u2',
    unitTitle: 'بخش ۲: فناوری و اقتصاد',
    unitTitleAr: 'التكنولوجيا والاقتصاد',
    title: 'هوش مصنوعی و اخلاق فناوری',
    subtitle: 'الذكاء الاصطناعي، الخصوصية و قرارات الخوارزميات',
    situation: 'در یک نشست علمی در دانشگاه بغداد دربارهٔ ورود هوش مصنوعی به زندگی عراق و چالش‌های اخلاقی آن بحث می‌کنید.',
    teachingFa:
      'هدف: دربارهٔ هوش مصنوعی حرفه‌ای صحبت کنید: «الذكاء الاصطناعي»، «الخصوصية» (حریم خصوصی), «الخوارزميات»، «الأخلاق الرقمية».\n' +
      'نکته: پرسش کلیدی: «من يتحمل مسؤولية قرار الخوارزمية؟» — چه کسی مسئول تصمیم الگوریتم است؟',
    durationMinutes: 10,
    sentences: [
      {
        id: 'iq-b2-03-s1',
        ar: 'الذكاء الاصطناعي يغير كل شي',
        fa: 'هوش مصنوعی همه‌چیز را تغییر می‌دهد',
        pronunciation: 'ith-tha-KĀ ʾ il-iṣ-ṭi-nĀ-ʿi yi-GHEI-yir kul SHI',
        pattern: 'تعريف + مضارع + مفعول',
        vocabulary: [
          { word: 'الذكاء الاصطناعي', meaning: 'هوش مصنوعی', root: 'ذ ك ي', core: true },
        ],
      },
      {
        id: 'iq-b2-03-s2',
        ar: 'الخصوصية حق أساسي بالعصر الرقمي',
        fa: 'حریم خصوصی حق اساسی عصر دیجیتال است',
        pronunciation: 'al-khu-ṢŌ-ṣiy-ya ḤAQ as-SĀ-si bil-ʿa-Ṣir ir-ra-qa-MI',
        pattern: 'تعريف + خبر + إضافة',
        vocabulary: [
          { word: 'الخصوصية', meaning: 'حریم خصوصی', root: 'خ ص ص', core: true },
        ],
      },
      {
        id: 'iq-b2-03-s3',
        ar: 'الخوارزميات تقرر أشياء مهمة',
        fa: 'الگوریتم‌ها دربارهٔ چیزهای مهم تصمیم می‌گیرند',
        pronunciation: 'il-kha-wĀ-ri-zmi-yĀT ti-qar-RIR ash-yĀ ʾ mu-HIM-ma',
        pattern: 'تعريف + جمع + مضارع',
        vocabulary: [
          { word: 'الخوارزميات', meaning: 'الگوریتم‌ها', root: 'خ و ر', core: true },
        ],
      },
      {
        id: 'iq-b2-03-s4',
        ar: 'الأخلاق الرقمية أساس الثقة',
        fa: 'اخلاق دیجیتال پایه‌ی اعتماد است',
        pronunciation: 'il-akh-LĀQ ir-ra-qa-MI-yya a-SĀS ith-tha-QA',
        pattern: 'تعريف + خبر + إضافة',
        vocabulary: [
          { word: 'الأخلاق الرقمية', meaning: 'اخلاق دیجیتال', root: 'خ ل ق', core: true },
        ],
      },
      {
        id: 'iq-b2-03-s5',
        ar: 'من يتحمل مسؤولية قرار الخوارزمية؟',
        fa: 'چه کسی مسئول تصمیم الگوریتم است؟',
        pronunciation: 'min yi-tḥa-mma-lil mas-ʾu-LI-yat qa-RĀR il-kha-wĀ-ri-zmi-yya?',
        pattern: 'من + مضارع + مفعول',
        vocabulary: [
          { word: 'مسؤولية', meaning: 'مسئولیت', root: 'س ء ل', core: true },
          { word: 'قرار', meaning: 'تصمیم', root: 'ق ر ر', core: true },
        ],
      },
      {
        id: 'iq-b2-03-s6',
        ar: 'الذكاء الاصطناعي يحتاج تنظيم قانوني',
        fa: 'هوش مصنوعی نیاز به تنظیم حقوقی دارد',
        pronunciation: 'ith-tha-KĀ ʾ il-iṣ-ṭi-nĀ-ʿi yi-ḤTĀJ tan-ṬHĪM qa-NOO-ni',
        pattern: 'تعريف + مضارع + مفعول',
        vocabulary: [
          { word: 'تنظيم قانوني', meaning: 'تنظیم حقوقی', root: 'ن ظ م', core: true },
        ],
      },
      {
        id: 'iq-b2-03-s7',
        ar: 'الروبوتات ما عندها وعي بشري',
        fa: 'ربات‌ها آگاهی انسانی ندارند',
        pronunciation: 'ir-ra-BO-tĀT mō ʿind-ha waʿ-i bash-RI',
        pattern: 'تعريف + مو + عندها + اسم',
        vocabulary: [
          { word: 'الروبوتات', meaning: 'ربات‌ها', root: 'ر ب ت', core: true },
          { word: 'وعي', meaning: 'آگاهی/خودآگاهی', root: 'و ع ي', core: true },
        ],
      },
      {
        id: 'iq-b2-03-s8',
        ar: 'التقنية أداة مو هدف',
        fa: 'فناوری ابزار است، نه هدف',
        pronunciation: 'it-ti-qa-NI-yya a-DĀT mō ha-DAF',
        pattern: 'تعريف + خبر + مو + اسم',
        vocabulary: [
          { word: 'التقنية', meaning: 'فناوری', root: 'ت ق ن', core: true },
          { word: 'أداة', meaning: 'ابزار', root: 'ء د و', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'الأستاذ المختص', ar: 'شنو رأيك بالذكاء الاصطناعي بالعراق؟', fa: 'نظرت دربارهٔ هوش مصنوعی در عراق چیه؟' },
      { speaker: 'learner', ar: 'التقنية أداة مو هدف.', fa: 'فناوری ابزار است، نه هدف.' },
      { speaker: 'partner', name: 'الأستاذ المختص', ar: 'والخصوصية؟', fa: 'و حریم خصوصی؟' },
      { speaker: 'learner', ar: 'الخصوصية حق أساسي بالعصر الرقمي.', fa: 'حریم خصوصی حق اساسی عصر دیجیتال است.' },
    ],
    checks: [
      { id: 'iq-b2-03-c1', skill: 'reading', prompt: '«الخصوصية» یعنی؟', options: ['حریم خصوصی', 'دسترسی آزاد', 'رایگان', 'اشتراک'], answers: ['حریم خصوصی'], explanation: '«الخصوصية» = حریم خصوصی.' },
      { id: 'iq-b2-03-c2', skill: 'listening', prompt: '«من يتحمل مسؤولية قرار الخوارزمية؟» یعنی؟', options: ['چه کسی مسئول تصمیم الگوریتم است؟', 'الگوریتم‌ها چه می‌کنند؟', 'مسئولیت تصمیم الگوریتم بر عهده کیست؟', 'الگوریتم‌ها مسئول‌اند؟'], answers: ['چه کسی مسئول تصمیم الگوریتم است؟'], explanation: 'پرسش اخلاقی مرکزی هوش مصنوعی.' },
      { id: 'iq-b2-03-c3', skill: 'grammar', prompt: '«فناوری ابزار است، نه هدف» به عراقی کدام است؟', options: ['التقنية أداة مو هدف', 'التقنية هدف مو أداة', 'التقنية مو أداة ولا هدف', 'التقنية أجمل شي'], answers: ['التقنية أداة مو هدف'], explanation: '«مو» نفی کیفیت/اسم.' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۴ (B2): اقتصاد، تجارت ایران-عراق و مدیریت کسب‌وکار
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-b2-04-economy-trade-business-management',
    levelId: 4,
    order: 4,
    section: 'fluency',
    unitId: 'iq-b2-u2',
    unitTitle: 'بخش ۲: فناوری و اقتصاد',
    unitTitleAr: 'التكنولوجيا والاقتصاد',
    title: 'اقتصاد و تجارت ایران-عراق',
    subtitle: 'التجارة البينية، الأسواق الحدودية و الاستثمار',
    situation: 'نشست تجاری در اتاق بازرگانی کربلا/نجف: تجارت مرزی ایران و عراق و فرصت‌های سرمایه‌گذاری.',
    teachingFa:
      'هدف: دربارهٔ تجارت و کسب‌وکار بین ایران و عراق حرف بزنید: «التجارة البينية»، «الأسواق الحدودية» (بازارچه‌های مرزی مثل شلمجه، مهران), «الاستثمار».\n' +
      'نکته: عراق یکی از مهم‌ترین شرکای تجاری ایران است؛ عمدتاً صادرات کالاهای مصرفی، غذایی، و مواد ساختمانی.',
    durationMinutes: 10,
    sentences: [
      {
        id: 'iq-b2-04-s1',
        ar: 'العراق والإيران أعضاء بشراكة تجارية',
        fa: 'عراق و ایران شرکای تجاری هستند',
        pronunciation: 'il-ʿI-rāq wil-i-RĀN aʿ-ḌĀ ʾ bi-sha-RĀ-ka tij-jĀ-riy-ya',
        pattern: 'اسم إشارة جمع + خبر',
        vocabulary: [
          { word: 'شراكة تجارية', meaning: 'شراکت تجاری', root: 'ش ر ك', core: true },
        ],
      },
      {
        id: 'iq-b2-04-s2',
        ar: 'الأسواق الحدودية نشطة بمهران وشلمچه',
        fa: 'بازارچه‌های مرزی مهران و شلمچه فعال‌اند',
        pronunciation: 'il-as-WĀQ il-Ḥu-do-di-yya NASH-ṭa bi-mih-RĀN wi shal-ma-CHE',
        pattern: 'تعريف + خبر + ظرف مكان',
        vocabulary: [
          { word: 'الأسواق الحدودية', meaning: 'بازارچه‌های مرزی', root: 'ح د د', core: true },
        ],
      },
      {
        id: 'iq-b2-04-s3',
        ar: 'التجارة البينية تنمو كل سنة',
        fa: 'تجارت بین دو کشور هر سال رشد می‌کند',
        pronunciation: 'it-tij-jĀ-ra l-bay-NI-yya tin-MO kull SA-na',
        pattern: 'تعريف + مضارع + ظرف',
        vocabulary: [
          { word: 'التجارة البينية', meaning: 'تجارت دوطرفه', root: 'ب ي ن', core: true },
          { word: 'تنمو', meaning: 'رشد می‌کند', root: 'ن م و', core: true },
        ],
      },
      {
        id: 'iq-b2-04-s4',
        ar: 'الاستثمار بالبنية التحتية ضروري بالعراق',
        fa: 'سرمایه‌گذاری در زیرساخت‌های عراق ضروری است',
        pronunciation: 'al-is-tish-MĀR bil-bi-Nya t-taḥ-tiy-yya ḍa-ROO-ri bil-ʿI-rāq',
        pattern: 'تعريف + خبر',
        vocabulary: [
          { word: 'الاستثمار', meaning: 'سرمایه‌گذاری', root: 'ث م ر', core: true },
          { word: 'البنية التحتية', meaning: 'زیرساخت', root: 'ب ن ي', core: true },
        ],
      },
      {
        id: 'iq-b2-04-s5',
        ar: 'الدينار العراقي مقابل الدولار ينخفض',
        fa: 'دینار عراقی مقابل دلار افت می‌کند',
        pronunciation: 'id-di-NĀR il-ʿa-ra-qi mu-QĀ-bil id-do-LAR yi-nakh-FIḍ',
        pattern: 'تعريف + مقابل + مضارع',
        vocabulary: [
          { word: 'ينخفض', meaning: 'افت می‌کند', root: 'خ ف ض', core: true },
        ],
      },
      {
        id: 'iq-b2-04-s6',
        ar: 'العراق أكبر مستورد من إيران',
        fa: 'عراق بزرگ‌ترین خریدار از ایران است',
        pronunciation: 'il-ʿI-rāq akh-bar mus-taw-RID min i-RĀN',
        pattern: 'تعريف + أفعل تفضيل + من',
        vocabulary: [
          { word: 'مستورد', meaning: 'خریدار/واردکننده', root: 'و ر د', core: true },
        ],
      },
      {
        id: 'iq-b2-04-s7',
        ar: 'المشاريع البنيوية تبني اقتصاد مستقر',
        fa: 'پروژه‌های زیرساختی اقتصاد پایداری می‌سازند',
        pronunciation: 'il-ma-SHĀ-riʿ il-bi-NA-wiy-ya tib-ni iq-ti-ṢĀD mus-ti-QIR',
        pattern: 'تعريف + صفة + مضارع + مفعول',
        vocabulary: [
          { word: 'مشاريع بنيوية', meaning: 'پروژه‌های زیرساختی', root: 'ش ر ع', core: true },
        ],
      },
      {
        id: 'iq-b2-04-s8',
        ar: 'الحكومة تدعم الاستثمار الأجنبي',
        fa: 'دولت از سرمایه‌گذاری خارجی حمایت می‌کند',
        pronunciation: 'il-Ḥu-KO-ma tid-ʿAM il-is-tish-MĀR il-aj-NA-bi',
        pattern: 'تعريف + مضارع + مفعول',
        vocabulary: [
          { word: 'تدعم', meaning: 'حمایت می‌کند', root: 'د ع م', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'المدير التجاري', ar: 'شنو أهم سوق حدودي بالنسبة لكم؟', fa: 'بزرگ‌ترین بازار مرزی از نظر شما چیه؟' },
      { speaker: 'learner', ar: 'شلمچه ومهران أهم نقاط.', fa: 'شلمچه و مهران مهم‌ترین نقاط‌اند.' },
      { speaker: 'partner', name: 'المدير التجاري', ar: 'والتجارة البينية تنمو؟', fa: 'و تجارت بین دو کشور رشد می‌کند؟' },
      { speaker: 'learner', ar: 'التجارة البينية تنمو كل سنة.', fa: 'تجارت دوطرفه هر سال رشد می‌کند.' },
    ],
    checks: [
      { id: 'iq-b2-04-c1', skill: 'reading', prompt: '«التجارة البينية» یعنی؟', options: ['تجارت دوطرفه', 'تجارت داخلی', 'تجارت جهانی', 'تجارت آزاد'], answers: ['تجارت دوطرفه'], explanation: 'تجارت بین دو کشور.' },
      { id: 'iq-b2-04-c2', skill: 'listening', prompt: '«الاستثمار بالبنية التحتية ضروري بالعراق» یعنی؟', options: ['سرمایه‌گذاری در زیرساخت‌های عراق ضروری است', 'سرمایه‌گذاری در عراق ممنوع است', 'عراق زیرساخت زیاد دارد', 'سرمایه‌گذاری در عراق آسان نیست'], answers: ['سرمایه‌گذاری در زیرساخت‌های عراق ضروری است'], explanation: '«البنية التحتية» = زیرساخت.' },
      { id: 'iq-b2-04-c3', skill: 'grammar', prompt: '«سرمایه‌گذاری خارجی» به عراقی کدام است؟', options: ['الاستثمار الأجنبي', 'الاستثمار الوطني', 'الاستثمار المحلي', 'الاستثمار الشخصي'], answers: ['الاستثمار الأجنبي'], explanation: '«الأجنبي» = خارجی.' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۵ (B2): پایداری محیط‌زیستی و سیاست‌گذاری جهانی (بحران آب عراق)
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-b2-05-sustainability-climate-policy',
    levelId: 4,
    order: 5,
    section: 'fluency',
    unitId: 'iq-b2-u2',
    unitTitle: 'بخش ۲: فناوری و اقتصاد',
    unitTitleAr: 'التكنولوجيا والاقتصاد',
    title: 'بحران آب عراق و سیاست‌گذاری',
    subtitle: 'سد إلیسو، جفاف دجلة والفرات ومفاوضات المياه',
    situation: 'نشست بین‌المللی دربارهٔ سدهای ترکیه (ایلیسو)، بحران آب عراق و راه‌حل‌های دیپلماتیک.',
    teachingFa:
      'هدف: دربارهٔ بحران زیست‌محیطی عراق بحث کنید: سدهای ایلیسو و ترکیه بر دجله و فرات، خشکسالی جنوب و ضرورت توافق طالبان.\n' +
      '«نهر دجلة جف» = رودخانهٔ دجله خشک شد. این بزرگ‌ترین هشدار زیست‌محیطی عراق امروز است.',
    durationMinutes: 10,
    sentences: [
      {
        id: 'iq-b2-05-s1',
        ar: 'سد إلیسو أخطر تهديد لمياه دجلة',
        fa: 'سد ایلیسو بزرگ‌ترین تهدید برای آب دجله است',
        pronunciation: 'sad i-LI-SU akh-ṭar ta-HDID li-mi-yĀH DIJ-la',
        pattern: 'تعريف + أفعل تفضيل + إضافة',
        vocabulary: [
          { word: 'سد إليسو', meaning: 'سد ایلیسو (ترکیه)', root: 'س د د', core: true },
          { word: 'تهديد', meaning: 'تهدید', root: 'هـ د د', core: true },
        ],
      },
      {
        id: 'iq-b2-05-s2',
        ar: 'الفرات هم معرض لأزمات مائية',
        fa: 'فرات هم در معرض بحران‌های آبی است',
        pronunciation: 'il-FIRĀT HUM muʿ-RAḌ li-az-ma-MĀT mā-i-yya',
        pattern: 'تعريف + خبر + ل',
        vocabulary: [
          { word: 'أزمات مائية', meaning: 'بحران‌های آبی', root: 'ء ز م', core: true },
        ],
      },
      {
        id: 'iq-b2-05-s3',
        ar: 'العراق يحتاج حصة عادلة من المياه',
        fa: 'عراق به سهم عادلانهٔ آب نیاز دارد',
        pronunciation: 'il-ʿI-rāq yi-ḤTĀJ ḤIṢ-ṣa ‘Ā-di-la min il-mi-yĀH',
        pattern: 'تعريف + مضارع + مفعول + من',
        vocabulary: [
          { word: 'حصة عادلة', meaning: 'سهم عادلانه', root: 'ح ص ص', core: true },
        ],
      },
      {
        id: 'iq-b2-05-s4',
        ar: 'الجفاف يدمر الزراعة بالجنوب',
        fa: 'خشکسالی کشاورزی جنوب را نابود می‌کند',
        pronunciation: 'il-ja-FĀF yi-DAM-mar iz-zi-RĀ-ʿa bilj-ja-NOOB',
        pattern: 'تعريف + مضارع + مفعول + مكان',
        vocabulary: [
          { word: 'الجفاف', meaning: 'خشکسالی', root: 'ج ف ف', core: true },
          { word: 'يدمر', meaning: 'نابود می‌کند', root: 'د م ر', core: true },
        ],
      },
      {
        id: 'iq-b2-05-s5',
        ar: 'المفاوضات المائية ما زالت جارية',
        fa: 'مذاکرات آبی همچنان در جریان است',
        pronunciation: 'al-mu-fĀ-wa-ḌĀT il-mĀ-iy-yya mā ZĀ-lat jā-ri-ya',
        pattern: 'تعريف + فعل ناقص (ما زالت) + خبر',
        vocabulary: [
          { word: 'المفاوضات المائية', meaning: 'مذاکرات آبی', root: 'ف و ض', core: true },
        ],
      },
      {
        id: 'iq-b2-05-s6',
        ar: 'تلوث المياه مشكلة صحية واجتماعية',
        fa: 'آلودگی آب مشکل بهداشتی و اجتماعی است',
        pronunciation: 'tal-la-WUTH il-mi-yĀH mush-ki-la ṢIḤ-ḥi-yya wa-ij-ti-mĀ-ʿiy-ya',
        pattern: 'تعريف + خبر + صفتان',
        vocabulary: [
          { word: 'تلوث المياه', meaning: 'آلودگی آب', root: 'ل و ث', core: true },
        ],
      },
      {
        id: 'iq-b2-05-s7',
        ar: 'الحل التكنولوجي يصرف المياه الرمادية',
        fa: 'راه‌حل فناوری برای مدیریت بهتر آب است',
        pronunciation: 'il-ḤAL it-tak-no-LOO-gi yi-ṢAR-rif il-mi-yĀH ir-ri-mĀ-di-yya',
        pattern: 'تعريف + صفة + مضارع',
        vocabulary: [
          { word: 'الحل التكنولوجي', meaning: 'راه‌حل فناوری‌محور', root: 'ح ل ل', core: true },
        ],
      },
      {
        id: 'iq-b2-05-s8',
        ar: 'الاستدامة البيئية مسؤولية الجميع',
        fa: 'پایداری زیست‌محیطی مسئولیت همه است',
        pronunciation: 'al-is-ti-dĀ-ma l-bi-ʾiy-yya mas-ʾu-LI-yya j-ja-MĪʿ',
        pattern: 'تعريف + خبر + إضافة',
        vocabulary: [
          { word: 'الاستدامة البيئية', meaning: 'پایداری زیست‌محیطی', root: 'د و م', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'المحلل المائي', ar: 'شنو أخطر تحدي بالعراق الآن؟', fa: 'بزرگ‌ترین چالش عراق الان چیه؟' },
      { speaker: 'learner', ar: 'الجفاف يدمر الزراعة بالجنوب.', fa: 'خشکسالی کشاورزی جنوب را نابود می‌کند.' },
      { speaker: 'partner', name: 'المحلل المائي', ar: 'والمفاوضات مع تركيا؟', fa: 'و مذاکرات با ترکیه؟' },
      { speaker: 'learner', ar: 'المفاوضات المائية ما زالت جارية.', fa: 'مذاکرات آبی همچنان در جریان است.' },
    ],
    checks: [
      { id: 'iq-b2-05-c1', skill: 'reading', prompt: '«سد إلیسو» یعنی؟', options: ['سد ایلیسو (ترکیه)', 'سد کرخه', 'سد کارون', 'سد دز'], answers: ['سد ایلیسو (ترکیه)'], explanation: 'سد ترکیه بر رود دجله.' },
      { id: 'iq-b2-05-c2', skill: 'listening', prompt: '«الجفاف يدمر الزراعة بالجنوب» یعنی؟', options: ['خشکسالی کشاورزی جنوب را نابود می‌کند', 'بارش جنوب را آباد می‌کند', 'کشاورزی جنوب توسعه پیدا کرده', 'خشکسالی چیز خاصی نیست'], answers: ['خشکسالی کشاورزی جنوب را نابود می‌کند'], explanation: '«يدمر» = نابود می‌کند.' },
      { id: 'iq-b2-05-c3', skill: 'grammar', prompt: '«پایداری زیست‌محیطی» به عراقی کدام است؟', options: ['الاستدامة البيئية', 'الاستثمار البيئي', 'الاستهلاك البيئي', 'الاستصلاح الزراعي'], answers: ['الاستدامة البيئية'], explanation: '«الاستدامة البيئية» = پایداری زیست‌محیطی.' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۶ (B2): روان‌شناسی و تصمیم‌گیری انسان
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-b2-06-psychology-behavior-decision-making',
    levelId: 4,
    order: 6,
    section: 'fluency',
    unitId: 'iq-b2-u3',
    unitTitle: 'بخش ۳: روان‌شناسی و حقوق',
    unitTitleAr: 'علم النفس والحقوق',
    title: 'روان‌شناسی و تصمیم‌گیری',
    subtitle: 'الضغط النفسي، اتخاذ القرار و التركيز',
    situation: 'جلسهٔ مشاوره روان‌شناسی در بغداد: فشار ذهنی، تصمیم‌گیری در بحران و مدیریت تمرکز.',
    teachingFa:
      'هدف: دربارهٔ روان‌شناسی عملی حرف بزنید: «الضغط النفسي»، «اتخاذ القرار»، «التركيز»، «الاستقرار الذهني».\n' +
      'نکته: در جامعهٔ پرتنش عراق، مهارت مدیریت استرس یک ضرورت است، نه یک رفاه.',
    durationMinutes: 10,
    sentences: [
      {
        id: 'iq-b2-06-s1',
        ar: 'الضغط النفسي أثر على التركيز',
        fa: 'فشار روانی روی تمرکز اثر می‌گذارد',
        pronunciation: 'iḍ-ḌA-ghit in-naf-si as-SĀR ʿa-la t-tar-KĪZ',
        pattern: 'تعريف + اسم + خبر',
        vocabulary: [
          { word: 'الضغط النفسي', meaning: 'فشار روانی', root: 'ض غ ط', core: true },
        ],
      },
      {
        id: 'iq-b2-06-s2',
        ar: 'اتخاذ القرار يحتاج وقت وصبر',
        fa: 'تصمیم‌گیری وقت و صبر می‌خواهد',
        pronunciation: 'it-ta-KHĀTH il-qa-RĀR yi-ḤTĀJ waq-it wi ṢABIR',
        pattern: 'مصدر + مضارع + مفعول',
        vocabulary: [
          { word: 'اتخاذ القرار', meaning: 'تصمیم‌گیری', root: 'ء خ ذ', core: true },
        ],
      },
      {
        id: 'iq-b2-06-s3',
        ar: 'التركيز مهارة تتدرب عليها',
        fa: 'تمرکز مهارتی است که آن را تمرین می‌کنی',
        pronunciation: 'it-tar-KĪZ ma-HĀ-ra tit-da-RAB ‘a-lei-HA',
        pattern: 'تعريف + خبر + جملة صلة',
        vocabulary: [
          { word: 'التركيز', meaning: 'تمرکز', root: 'ر ك ز', core: true },
        ],
      },
      {
        id: 'iq-b2-06-s4',
        ar: 'الاستقرار الذهني أساس النجاح',
        fa: 'ثبات ذهن پایه‌ی موفقیت است',
        pronunciation: 'il-is-ti-QRĀR idh-dhi-HIN-ni a-SĀS in-na-JĀḤ',
        pattern: 'تعريف + خبر + إضافة',
        vocabulary: [
          { word: 'الاستقرار الذهني', meaning: 'ثبات ذهن', root: 'ق ر ر', core: true },
        ],
      },
      {
        id: 'iq-b2-06-s5',
        ar: 'الخوف من الفشل طبيعي',
        fa: 'ترس از شکست طبیعی است',
        pronunciation: 'il-khōf min il-fa-SHAL ṭa-BEI-ʿi',
        pattern: 'تعريف + مصدر + خبر',
        vocabulary: [
          { word: 'الخوف', meaning: 'ترس', root: 'خ و ف', core: true },
          { word: 'الفشل', meaning: 'شکست', root: 'ف ش ل', core: true },
        ],
      },
      {
        id: 'iq-b2-06-s6',
        ar: 'التجربة تعلم أكثر من النظرية',
        fa: 'تجربه بیشتر از تئوری می‌آموزد',
        pronunciation: 'it-taj-RI-ba ta-ʿAL-lim AK-thar min an-na-ḍa-RI-yya',
        pattern: 'تعريف + مضارع + أفعل تفضيل + من',
        vocabulary: [
          { word: 'التجربة', meaning: 'تجربه', root: 'ج ر ب', core: true },
        ],
      },
      {
        id: 'iq-b2-06-s7',
        ar: 'الهدوء يخلق حلول أوضح',
        fa: 'آرامش راه‌حل‌های روشن‌تری می‌سازد',
        pronunciation: 'il-hu-DŌ ʾ yikh-LIQ ḥu-LŌL AW-ḍaḥ',
        pattern: 'تعريف + مضارع + مفعول',
        vocabulary: [
          { word: 'الهدوء', meaning: 'آرامش', root: 'هـ د ء', core: true },
        ],
      },
      {
        id: 'iq-b2-06-s8',
        ar: 'الاستشارة النفسية مو عيب',
        fa: 'مشاوره روان‌شناسی عیب نیست',
        pronunciation: 'il-is-ti-SHĀ-ra n-naf-SI-yya mō ‘EIB',
        pattern: 'تعريف + صفة + مو + اسم',
        vocabulary: [
          { word: 'الاستشارة النفسية', meaning: 'مشاوره روان‌شناسی', root: 'ش و ر', core: true },
          { word: 'عيب', meaning: 'عیب/شرم', root: 'ع ي ب', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'المرشد النفسي', ar: 'شنو أهم ضغط تعاني منه؟', fa: 'بزرگ‌ترین فشاری که با آن درگیری چیه؟' },
      { speaker: 'learner', ar: 'اتخاذ القرار بوقت قصير صعب.', fa: 'تصمیم‌گیری سریع برایم سخت است.' },
      { speaker: 'partner', name: 'المرشد النفسي', ar: 'التركيز مهارة تتدرب عليها.', fa: 'تمرکز مهارتی است که تمرینش می‌کنی.' },
      { speaker: 'learner', ar: 'الهدوء يخلق حلول أوضح.', fa: 'آرامش راه‌حل‌های روشن‌تری می‌سازد.' },
    ],
    checks: [
      { id: 'iq-b2-06-c1', skill: 'reading', prompt: '«الضغط النفسي» یعنی؟', options: ['فشار روانی', 'فشار خون', 'فشار هوا', 'فشار کاری'], answers: ['فشار روانی'], explanation: 'استرس = الضغط النفسي.' },
      { id: 'iq-b2-06-c2', skill: 'listening', prompt: '«اتخاذ القرار يحتاج وقت وصبر» یعنی؟', options: ['تصمیم‌گیری وقت و صبر می‌خواهد', 'تصمیم سریع بهتر است', 'تصمیم‌گیری آسان است', 'تصمیم‌گیری ممکن نیست'], answers: ['تصمیم‌گیری وقت و صبر می‌خواهد'], explanation: '«اتخاذ القرار» = تصمیم‌گیری.' },
      { id: 'iq-b2-06-c3', skill: 'grammar', prompt: '«مشاوره روان‌شناسی عیب نیست» به عراقی کدام است؟', options: ['الاستشارة النفسية مو عيب', 'الاستشارة النفسية لازم', 'الاستشارة النفسية محرمة', 'الاستشارة النفسية ضرورية'], answers: ['الاستشارة النفسية مو عيب'], explanation: '«مو» نفی اسم.' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۷ (B2): آموزش عالی و پژوهش علمی در نجف
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-b2-07-higher-education-academic-research',
    levelId: 4,
    order: 7,
    section: 'fluency',
    unitId: 'iq-b2-u3',
    unitTitle: 'بخش ۳: روان‌شناسی و حقوق',
    unitTitleAr: 'علم النفس والحقوق',
    title: 'آموزش عالی و پژوهش علمی',
    subtitle: 'جامعة النجف، البحث العلمي و الاستشهاد بالمصادر',
    situation: 'دفاع برگزارشده در دانشگاه‌های نجف/بغداد: پژوهش علمی، استناد به منابع و دفاع آکادمیک.',
    teachingFa:
      'هدف: مکالمهٔ آکادمیک انگلیسی-فارسی-عربی را ترکیب کنید؟ نه — دربارهٔ پژوهش حرف بزنید: «البحث العلمي»، «المصادر»، «الاستشهاد»، «النتائج».\n' +
      'نکته: «الباحث» = پژوهشگر؛ «الورقة العلمية» = مقالهٔ علمی؛ «المراجعة» = بازبینی.',
    durationMinutes: 10,
    sentences: [
      {
        id: 'iq-b2-07-s1',
        ar: 'البحث العلمي يحتاج مصادر موثوقة',
        fa: 'پژوهش علمی به منابع موثق نیاز دارد',
        pronunciation: 'il-baḥ-th il-ʿil-MI yi-ḤTĀJ ma-ṢĀ-dir maw-THOO-qa',
        pattern: 'تعريف + مصدر + خبر + مفعول',
        vocabulary: [
          { word: 'البحث العلمي', meaning: 'پژوهش علمی', root: 'ب ح ث', core: true },
          { word: 'مصادر موثوقة', meaning: 'منابع موثق', root: 'و ث ق', core: true },
        ],
      },
      {
        id: 'iq-b2-07-s2',
        ar: 'الورقة العلمية تنشر بمجلة محكمة',
        fa: 'مقالهٔ علمی در مجلهٔ داوری‌شده چاپ می‌شود',
        pronunciation: 'il-wa-RA-qa l-ʿil-MI-yya tin-sha-ir bi-MA-GAL-la mu-ḤAK-ka-ma',
        pattern: 'تعريف + مضارع + ظرف مكان',
        vocabulary: [
          { word: 'مجلة محكمة', meaning: 'مجلهٔ داوری‌شده', root: 'ح ك م', core: true },
        ],
      },
      {
        id: 'iq-b2-07-s3',
        ar: 'الاستشهاد بالمصادر أساس الأمانة العلمية',
        fa: 'استناد به منابع پایه‌ی امانت علمی است',
        pronunciation: 'al-is-ti-SHHĀD bil-ma-ṢĀ-dir a-SĀS il-a-MĀ-na l-ʿil-MI-yya',
        pattern: 'مصدر + إضافة + خبر',
        vocabulary: [
          { word: 'الاستشهاد', meaning: 'استناد/شهادت', root: 'ش هـ د', core: true },
          { word: 'الأمانة العلمية', meaning: 'امانت علمی', root: 'ء م ن', core: true },
        ],
      },
      {
        id: 'iq-b2-07-s4',
        ar: 'جامعة النجف تطور برامج جديدة',
        fa: 'دانشگاه نجف برنامه‌های تازه‌ای توسعه می‌دهد',
        pronunciation: 'jā-mi-ʿat in-NA-jaf ti-ṭAW-wir ba-RĀ-mej ja-DEE-da',
        pattern: 'تعريف + مضارع + مفعول',
        vocabulary: [
          { word: 'جامعة النجف', meaning: 'دانشگاه نجف', root: 'ن ج ف', core: true },
        ],
      },
      {
        id: 'iq-b2-07-s5',
        ar: 'النتائج يجب أن تكون قابلة للتحقق',
        fa: 'نتایج باید قابل بررسی باشند',
        pronunciation: 'in-na-TA-ij ya-JIB an ta-KOON QA-bil-la lil-ta-ḤAQ-QUQ',
        pattern: 'تعريف + فعل وجوب + خبر',
        vocabulary: [
          { word: 'قابلة للتحقق', meaning: 'قابل بررسی', root: 'ح ق ق', core: true },
        ],
      },
      {
        id: 'iq-b2-07-s6',
        ar: 'المصادر الأولية أهم من الثانوية',
        fa: 'منابع اولیه مهم‌تر از ثانویه‌اند',
        pronunciation: 'il-ma-ṢĀ-dir il-aw-wa-LI-yya AḤ-amm min ith-tha-NA-wiy-ya',
        pattern: 'تعريف + جمع + مقارنة',
        vocabulary: [
          { word: 'المصادر الأولية', meaning: 'منابع اولیه', root: 'ء و ل', core: true },
        ],
      },
      {
        id: 'iq-b2-07-s7',
        ar: 'المشرف يناقش منجية البحث معي',
        fa: 'استاد راهنما روش‌شناسی پژوهش را با من بحث می‌کند',
        pronunciation: 'il-mush-RIF yi-NĀ-qish man-HA-jiy-yat il-BAḤ-th ma-ʿĀI',
        pattern: 'تعريف + مضارع + مفعول + معي',
        vocabulary: [
          { word: 'المشرف', meaning: 'استاد راهنما', root: 'ش ر ف', core: true },
          { word: 'منهجية البحث', meaning: 'روش‌شناسی پژوهش', root: 'ن هـ ج', core: true },
        ],
      },
      {
        id: 'iq-b2-07-s8',
        ar: 'البحث الجاد ينشر بمؤتمر دولي',
        fa: 'پژوهش جدی در کنفرانس بین‌المللی عرضه می‌شود',
        pronunciation: 'il-baḥ-th il-JĀD yi-N-sha-ir bi-MŌ-ta-mar DAW-li',
        pattern: 'تعريف + صفة + مضارع + ظرف مكان',
        vocabulary: [
          { word: 'مؤتمر دولي', meaning: 'کنفرانس بین‌المللی', root: 'ء م ر', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'المشرف الأكاديمي', ar: 'شنو مصادرك البحثية؟', fa: 'منابع پژوهشی‌ات چیه؟' },
      { speaker: 'learner', ar: 'مصادر موثوقة ومعظمها أولي.', fa: 'منابع موثق و عمدتاً اولیه.' },
      { speaker: 'partner', name: 'المشرف الأكاديمي', ar: 'والاستشهاد بالمصادر؟', fa: 'و استناد به منابع؟' },
      { speaker: 'learner', ar: 'الاستشهاد أساس الأمانة العلمية.', fa: 'استناد پایه‌ی امانت علمی است.' },
    ],
    checks: [
      { id: 'iq-b2-07-c1', skill: 'reading', prompt: '«البحث العلمي» یعنی؟', options: ['پژوهش علمی', 'آموزش علمی', 'تدریس علمی', 'علم تئوری'], answers: ['پژوهش علمی'], explanation: '«البحث» = پژوهش.' },
      { id: 'iq-b2-07-c2', skill: 'listening', prompt: '«النتائج يجب أن تكون قابلة للتحقق» یعنی؟', options: ['نتایج باید قابل بررسی باشند', 'نتایج نهایی‌اند', 'نتایج تأیید شده‌اند', 'نتایج مهم نیستند'], answers: ['نتایج باید قابل بررسی باشند'], explanation: '«قابلة للتحقق» = قابل بررسی.' },
      { id: 'iq-b2-07-c3', skill: 'grammar', prompt: '«استاد راهنما» به عراقی کدام است؟', options: ['المشرف', 'المدير', 'الباحث', 'الطالب'], answers: ['المشرف'], explanation: '«المشرف» = استاد راهنما/ناظر.' },
    ],
  },
];
