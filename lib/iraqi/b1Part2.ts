import type { IraqiLesson } from './content';

/**
 * Iraqi (Baghdadi) B1 — Part 2 (Lessons 08 to 14)
 * Technology & digital life -> environment & civic responsibility ->
 * travel & migration experiences -> urban life & arts -> opinions &
 * disagreement -> B1 grammar consolidation -> B1 capstone.
 */
export const IRAQI_B1_PART2: IraqiLesson[] = [
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۸ (B1): فناوری، اینترنت و زندگی دیجیتال
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-b1-08-technology-internet-digital-life',
    levelId: 3,
    order: 8,
    section: 'fluency',
    unitId: 'iq-b1-u3',
    unitTitle: 'بخش ۳: سلامت و اخبار',
    unitTitleAr: 'الصحة والأخبار',
    title: 'فناوری، اینترنت و زندگی دیجیتال',
    subtitle: 'النت بطيئ، السوشل ميديا والذكاء الاصطناعي',
    situation: 'بحث دربارهٔ زندگی دیجیتال عراق: اینترنت، اینستاگرام و اپلیکیشن‌های محلی عراقی.',
    teachingFa:
      'هدف: دربارهٔ زندگی دیجیتال عراقی حرف بزنید: «النت بالمحافظات» (اینترنت در شهرستان‌ها), زندگی «السوشل ميديا», و بانکداری دیجیتال.\n' +
      'نکته: عراق یکی از جوان‌ترین جوامع جهان از نظر استفاده از شبکه‌های اجتماعی است؛ «يسوّي من النت» یعنی «با اینترنت سروکار دارد/کسب درآمد می‌کند».',
    durationMinutes: 9,
    sentences: [
      {
        id: 'iq-b1-08-s1',
        ar: 'النت بالمحافظات بطيء وايد',
        fa: 'اینترنت در استان‌ها خیلی کند است',
        pronunciation: 'in-NET bil-mu-ḤĀ-fa-ḍĀT ba-ṬE ʾ WĀ-yid',
        pattern: 'تعريف + مكان + صفة',
        vocabulary: [
          { word: 'المحافظات', meaning: 'استان‌ها', root: 'ح ف ظ', core: true },
        ],
      },
      {
        id: 'iq-b1-08-s2',
        ar: 'أغلب الشباب على انستغرام',
        fa: 'بیشتر جوان‌ها در اینستاگرام‌اند',
        pronunciation: 'akh-LAB ish-SHabāb ʿa-la INS-ta-gra',
        pattern: 'أغلب + اسم جمع + ظرف',
        vocabulary: [
          { word: 'انستغرام', meaning: 'اینستاگرام', root: 'ء ن س', core: true },
        ],
      },
      {
        id: 'iq-b1-08-s3',
        ar: 'يسوّي من النت، يشتغل أونلاين',
        fa: 'با اینترنت کار می‌کند (فریلنسری)',
        pronunciation: 'yi-SO-wi min in-NET, yish-TA-ghil a-LAN-line',
        pattern: 'يسوّي + من + مصدر',
        vocabulary: [
          { word: 'يسوّي', meaning: 'انجام می‌دهد', root: 'س و ي', core: true },
        ],
      },
      {
        id: 'iq-b1-08-s4',
        ar: 'الدفع الأونلاين نادر هون',
        fa: 'پرداخت اینترنتی اینجا نادر است',
        pronunciation: 'id-da-fiʿ il-an-LAN-line NĀ-dir hon',
        pattern: 'تعريف + خبر',
        vocabulary: [
          { word: 'الدفع', meaning: 'پرداخت', root: 'د ف ع', core: true },
        ],
      },
      {
        id: 'iq-b1-08-s5',
        ar: 'الذكاء الاصطناعي يدخل بكل شي',
        fa: 'هوش مصنوعی دارد وارد همه‌چیز می‌شود',
        pronunciation: 'ith-tha-KĀ ʾ il-iṣ-ṭi-nĀ-ʿi yi-D-khul bi-kul SHI',
        pattern: 'تعريف + مضارع + ظرف',
        vocabulary: [
          { word: 'الذكاء الاصطناعي', meaning: 'هوش مصنوعی', root: 'ذ ك ي', core: true },
        ],
      },
      {
        id: 'iq-b1-08-s6',
        ar: 'أغلب الدفع كاش بعد',
        fa: 'بیشتر پرداخت‌ها هنوز نقدی‌اند',
        pronunciation: 'akh-LAB id-da-fiʿ KĀ-sh BAʿ-ad',
        pattern: 'أغلب + اسم + ظرف',
        vocabulary: [
          { word: 'كاش', meaning: 'نقدی', root: 'ك ش', core: true },
        ],
      },
      {
        id: 'iq-b1-08-s7',
        ar: 'هذي التطبيقات تنتشر بسرعة',
        fa: 'این اپلیکیشن‌ها سریع پخش می‌شوند',
        pronunciation: 'HA-thi t-taṭ-BI-qĀT tin-ta-shi-ir bi-SUR-ʿa',
        pattern: 'اسم إشارة + جمع + مضارع',
        vocabulary: [
          { word: 'التطبيقات', meaning: 'اپلیکیشن‌ها', root: 'ط ب ق', core: true },
        ],
      },
      {
        id: 'iq-b1-08-s8',
        ar: 'الخدمة الرقمية تحل مشاكل كثيرة',
        fa: 'خدمات دیجیتال مشکلات زیادی را حل می‌کنند',
        pronunciation: 'il-khid-ma r-ra-qa-MI-yya ti-ḤIL-li ma-SHĀ-kil ka-THĪ-ra',
        pattern: 'تعريف + صفة + مضارع + مفعول',
        vocabulary: [
          { word: 'الخدمة الرقمية', meaning: 'خدمات دیجیتال', root: 'خ د م', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'الشاب العراقي', ar: 'النت بطيء بالمحافظات.', fa: 'اینترنت در استان‌ها کند است.' },
      { speaker: 'learner', ar: 'يسوّي من النت؟', fa: 'از اینترنت درآمد دارد؟' },
      { speaker: 'partner', name: 'الشاب العراقي', ar: 'إيي، يشتغل أونلاين.', fa: 'بله؛ فریلنس می‌کند.' },
      { speaker: 'learner', ar: 'هذي أحلى عالم.', fa: 'این دنیای قشنگ‌تری است.' },
    ],
    checks: [
      { id: 'iq-b1-08-c1', skill: 'listening', prompt: '«يسوّي من النت» یعنی؟', options: ['با اینترنت کسب درآمد می‌کند', 'اینترنت نمی‌خرد', 'اینترنت را قطع می‌کند', 'اینترنت را دوست ندارد'], answers: ['با اینترنت کسب درآمد می‌کند'], explanation: 'فریلنسری رایج میان جوانان عراق.' },
      { id: 'iq-b1-08-c2', skill: 'reading', prompt: '«كاش» یعنی؟', options: ['نقدی', 'کارت', 'آنلاین', 'رایگان'], answers: ['نقدی'], explanation: 'وام‌واژهٔ «cash».' },
      { id: 'iq-b1-08-c3', skill: 'grammar', prompt: '«اپلیکیشن‌ها سریع پخش می‌شوند» به عراقی کدام است؟', options: ['التطبيقات تنتشر بسرعة', 'التطبيقات تتكلم بسرعة', 'التطبيقات غالية وايد', 'التطبيقات نادره'], answers: ['التطبيقات تنتشر بسرعة'], explanation: '«تنتشر» = پخش می‌شود.' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۹ (B1): محیط زیست، طبیعت و مسئولیت‌های شهری
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-b1-09-environment-nature-civic-responsibility',
    levelId: 3,
    order: 9,
    section: 'fluency',
    unitId: 'iq-b1-u4',
    unitTitle: 'بخش ۴: جامعه و مسئولیت مدنی',
    unitTitleAr: 'المجتمع والمسؤولية',
    title: 'محیط زیست و مسئولیت مدنی',
    subtitle: 'دجلة والفرات، النظافة و الأمطار',
    situation: 'گفت‌وگو دربارهٔ وضعیت دجله و فرات (بحران آب) و مسئولیت شهروندی در بغداد و بصره.',
    teachingFa:
      'هدف: دربارهٔ بحران آب و محیط زیست عراق حرف بزنید: سدهای ترکیه (ایلیسو), خشکسالی جنوب و مسئولیت مدنی شهروند.\n' +
      'نکته: «النظافة من الإيمان» (نظافت از ایمان است) — شعار رایج. «الأمطار قليلة» = باران کم است.',
    durationMinutes: 9,
    sentences: [
      {
        id: 'iq-b1-09-s1',
        ar: 'دجلة والفرات يعانون من القلة',
        fa: 'دجله و فرات با کمبود آب روبه‌رو هستند',
        pronunciation: 'DIJ-la wal-FIRĀT yi-ʿĀ-nu min il-qil-LA',
        pattern: 'تعريف + مضارع + من',
        vocabulary: [
          { word: 'دجلة', meaning: 'دجله', root: 'د ج ل', core: true },
          { word: 'الفرات', meaning: 'فرات', root: 'ف ر ت', core: true },
          { word: 'القلة', meaning: 'کمبود', root: 'ق ل ل', core: true },
        ],
      },
      {
        id: 'iq-b1-09-s2',
        ar: 'الأمطار قليلة بهذي السنة',
        fa: 'باران امسال کم است',
        pronunciation: 'il-AM-ṭar qa-LEE-la bi-HA-thi s-sa-NA',
        pattern: 'تعريف + خبر',
        vocabulary: [
          { word: 'الأمطار', meaning: 'باران‌ها', root: 'م ط ر', core: true },
        ],
      },
      {
        id: 'iq-b1-09-s3',
        ar: 'النظافة من الإيمان',
        fa: 'نظافت از ایمان است',
        pronunciation: 'in-na-ḌĀ-fa min il-i-MĀN',
        pattern: 'proverb عراقی ثابت',
        vocabulary: [
          { word: 'النظافة', meaning: 'نظافت', root: 'ن ظ ف', core: true },
          { word: 'الإيمان', meaning: 'ایمان', root: 'ء م ن', core: true },
        ],
      },
      {
        id: 'iq-b1-09-s4',
        ar: 'المحافظة مسؤولية جماعية',
        fa: 'محافظت مسئولیت گروهی است',
        pronunciation: 'il-mu-ḤĀ-fa-ḍa mas-ʾu-LI-yya ja-MĀ-ʿiy-ya',
        pattern: 'تعريف + خبر',
        vocabulary: [
          { word: 'مسؤولية', meaning: 'مسئولیت', root: 'س ء ل', core: true },
          { word: 'جماعية', meaning: 'گروهی/جمعی', root: 'ج م ع', core: true },
        ],
      },
      {
        id: 'iq-b1-09-s5',
        ar: 'ما نرمي النفايات بالنهر',
        fa: 'زباله‌ها را در رودخانه نمی‌اندازیم',
        pronunciation: 'mĀ nir-MI in-na-fĀ-yĀT bin-NA-hir',
        pattern: 'ما + مضارع + مفعول + مكان',
        vocabulary: [
          { word: 'النفايات', meaning: 'زباله‌ها', root: 'ن ف ي', core: true },
        ],
      },
      {
        id: 'iq-b1-09-s6',
        ar: 'البصرة تعاني من الملوحة',
        fa: 'بصره با شوری آب مشکل دارد',
        pronunciation: 'il-BAṢ-ra ta-ʿĀ-ni min il-mu-LU-ḥa',
        pattern: 'مكان + مضارع + من + مصدر',
        vocabulary: [
          { word: 'الملوحة', meaning: 'شوری', root: 'م ل ح', core: true },
        ],
      },
      {
        id: 'iq-b1-09-s7',
        ar: 'المحافظة تبني مشاريع مياه',
        fa: 'استانداری پروژه‌های آبی می‌سازد',
        pronunciation: 'il-mu-ḤĀ-fa-ḍa teb-NI ma-SHĀ-riʿ mi-yĀH',
        pattern: 'تعريف + مضارع + مفعول',
        vocabulary: [
          { word: 'مشاريع', meaning: 'پروژه‌ها', root: 'ش ر ع', core: true },
        ],
      },
      {
        id: 'iq-b1-09-s8',
        ar: 'كل شخص يگدر يسوي شي',
        fa: 'هر کسی می‌تواند کاری بکند',
        pronunciation: 'kull SHAKH-ṣ yi-GDAR yi-SA-wi SHI',
        pattern: 'اسم شرط + فعل + مضارع',
        vocabulary: [
          { word: 'يگدر', meaning: 'می‌تواند', root: 'ق د ر', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'المهندس البيئي', ar: 'دجلة والفرات يعانون من القلة.', fa: 'دجله و فرات با کمبود آب روبه‌رو هستند.' },
      { speaker: 'learner', ar: 'الأمطار قليلة بهذي السنة.', fa: 'باران امسال کم است.' },
      { speaker: 'partner', name: 'المهندس البيئي', ar: 'ما نرمي النفايات بالنهر.', fa: 'زباله‌ها را در رودخانه نمی‌اندازیم.' },
      { speaker: 'learner', ar: 'كل شخص يگدر يسوي شي.', fa: 'هر کسی می‌تواند کاری بکند.' },
    ],
    checks: [
      { id: 'iq-b1-09-c1', skill: 'reading', prompt: '«دجلة والفرات» یعنی؟', options: ['دجله و فرات', 'اروندرود', 'کارون', 'زاگرس'], answers: ['دجله و فرات'], explanation: 'رودهای مهم عراق.' },
      { id: 'iq-b1-09-c2', skill: 'listening', prompt: '«النظافة من الإيمان» یعنی؟', options: ['نظافت از ایمان است', 'ایمان به نظافت نیست', 'نظافت سخت است', 'ایمان مهم است'], answers: ['نظافت از ایمان است'], explanation: 'ضرب‌المثل رایج.' },
      { id: 'iq-b1-09-c3', skill: 'grammar', prompt: '«زباله‌ها را در رودخانه نمی‌اندازیم» به عراقی کدام است؟', options: ['ما نرمي النفايات بالنهر', 'ما نرمي النفايات بالشارع', 'ما نرمي النفايات بالبيت', 'ما نرمي النفايات بالسيارة'], answers: ['ما نرمي النفايات بالنهر'], explanation: '«النفايات» = زباله‌ها.' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۱۰ (B1): سفر، فرهنگ، مهاجرت و روایت تجربه‌ها
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-b1-10-travel-culture-migration-experiences',
    levelId: 3,
    order: 10,
    section: 'fluency',
    unitId: 'iq-b1-u4',
    unitTitle: 'بخش ۴: جامعه و مسئولیت مدنی',
    unitTitleAr: 'المجتمع والمسؤولية',
    title: 'سفر، فرهنگ و مهاجرت',
    subtitle: 'الهجرة من إيران، الزيارة والإقامة',
    situation: 'بحث دربارهٔ مهاجرت ایرانیان به عراق (تحصیل، کار) و تجربهٔ زیارت طولانی.',
    teachingFa:
      'هدف: دربارهٔ مهاجرت و اقامت حرف بزنید: «جئت زيارة» (زیارت آمدم), «أتعلم العربية» (عربی یاد می‌گیرم), «أگعد بالمدة» (مدت می‌مانم).\n' +
      'نکته: بسیاری از ایرانیان برای تحصیل علوم دینی/زیارت بلندمدت به نجف/کربلا می‌آیند؛ «حوزة علمية» (حوزهٔ علمیه).',
    durationMinutes: 9,
    sentences: [
      {
        id: 'iq-b1-10-s1',
        ar: 'جئت زيارة للمراقد',
        fa: 'زیارت آمدم برای مرقدها',
        pronunciation: 'JEET zi-yĀ-ra lil-MA-rĀ-qid',
        pattern: 'ماضي + مصدر + ل',
        vocabulary: [
          { word: 'زيارة', meaning: 'زیارت', root: 'ز و ر', core: true },
          { word: 'المراقد', meaning: 'حرم‌ها/مرقدها', root: 'ر ق د', core: true },
        ],
      },
      {
        id: 'iq-b1-10-s2',
        ar: 'أگعد بالمدة بكربلاء',
        fa: 'مدتی در کربلا می‌مانم',
        pronunciation: 'a-G‘OD bil-MUD-da bi-kar-bi-LĀ',
        pattern: 'أگعد + مدة + مكان',
        vocabulary: [
          { word: 'أگعد', meaning: 'می‌مانم', root: 'ق ع د', core: true },
          { word: 'بالمدة', meaning: 'مدتی', root: 'م د د', core: true },
        ],
      },
      {
        id: 'iq-b1-10-s3',
        ar: 'أدرس بالحوزة العلمية',
        fa: 'در حوزهٔ علمیه درس می‌خوانم',
        pronunciation: 'ad-rus bil-ḤAW-za l-ʿil-mi-yya',
        pattern: 'أدرس + بـ + اسم مكان',
        vocabulary: [
          { word: 'الحوزة العلمية', meaning: 'حوزهٔ علمیه', root: 'ح و ز', core: true },
        ],
      },
      {
        id: 'iq-b1-10-s4',
        ar: 'الهجرة للعمل شائعة بعد',
        fa: 'مهاجرت برای کار هم رایج است',
        pronunciation: 'il-hij-ra lil-ʿa-mal SHĀ-i-ʿa BAʿ-ad',
        pattern: 'تعريف + ل + سبب + خبر',
        vocabulary: [
          { word: 'الهجرة', meaning: 'مهاجرت', root: 'هـ ج ر', core: true },
        ],
      },
      {
        id: 'iq-b1-10-s5',
        ar: 'العادات تختلف بين مدينتين',
        fa: 'سنت‌ها بین دو شهر متفاوت است',
        pronunciation: 'il-ʿĀ-dĀT takh-tal-lif BEIN ma-DEE-na-tein',
        pattern: 'تعريف + مضارع + بين',
        vocabulary: [
          { word: 'العادات', meaning: 'سنت‌ها/آداب', root: 'ع و د', core: true },
        ],
      },
      {
        id: 'iq-b1-10-s6',
        ar: 'الأكل بإيران مو زي الأكل هون',
        fa: 'غذای ایران مثل غذای اینجا نیست',
        pronunciation: 'il-A-kil bi-i-RĀN mō zay il-A-kil hon',
        pattern: 'تعريف + مكان + مو + اسم',
        vocabulary: [
          { word: 'نفس', meaning: 'همان/عین', root: 'ن ف س', core: true },
        ],
      },
      {
        id: 'iq-b1-10-s7',
        ar: 'أحب أزور المدن العراقية',
        fa: 'دوست دارم شهرهای عراق را زیارت کنم',
        pronunciation: 'a-ḤIB ʿa-ZŌR il-mu-DUN il-ʿa-ra-QI-yya',
        pattern: 'أحب + مضارع + مفعول',
        vocabulary: [
          { word: 'المدن', meaning: 'شهرها', root: 'م د ن', core: true },
        ],
      },
      {
        id: 'iq-b1-10-s8',
        ar: 'أرجع لإيران بعد شهرين',
        fa: 'بعد از دو ماه به ایران برمی‌گردم',
        pronunciation: 'ar-jaʿ li-i-RĀN baʿ-d shah-REÍN',
        pattern: 'مضارع + ظرف',
        vocabulary: [
          { word: 'بعد شهرين', meaning: 'بعد از دو ماه', root: 'ش هـ ر', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'الطالب الإيراني', ar: 'جئت زيارة أو للدراسة؟', fa: 'زیارت آمدی یا برای تحصیل؟' },
      { speaker: 'learner', ar: 'جئت زيارة، وأگعد بالمدة.', fa: 'زیارت آمدم، و مدتی می‌مانم.' },
      { speaker: 'partner', name: 'الطالب الإيراني', ar: 'وشنو اهتماماتك؟', fa: 'و علاقه‌هایت چیه؟' },
      { speaker: 'learner', ar: 'أحب أزور المدن العراقية.', fa: 'دوست دارم شهرهای عراق را زیارت کنم.' },
    ],
    checks: [
      { id: 'iq-b1-10-c1', skill: 'listening', prompt: '«أگعد بالمدة» یعنی؟', options: ['مدتی می‌مانم', 'سریع می‌روم', 'امروز می‌مانم', 'هیچ‌وقت نمی‌مانم'], answers: ['مدتی می‌مانم'], explanation: '«بالمدة» = مدتی.' },
      { id: 'iq-b1-10-c2', skill: 'reading', prompt: '«الحوزة العلمية» یعنی؟', options: ['حوزهٔ علمیه', 'دانشگاه دولتی', 'مدرسهٔ ابتدایی', 'آموزشگاه زبان'], answers: ['حوزهٔ علمیه'], explanation: 'حوزه‌های علمیهٔ نجف و کربلا.' },
      { id: 'iq-b1-10-c3', skill: 'grammar', prompt: '«بعد از دو ماه» به عراقی کدام است؟', options: ['بعد شهرين', 'قبل شهرين', 'هسه شهرين', 'البارحة'], answers: ['بعد شهرين'], explanation: '«بعد» = بعد از.' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۱۱ (B1): زندگی شهری، هنر، ادبیات و رویدادهای فرهنگی
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-b1-11-urban-life-arts-literature-events',
    levelId: 3,
    order: 11,
    section: 'fluency',
    unitId: 'iq-b1-u4',
    unitTitle: 'بخش ۴: جامعه و مسئولیت مدنی',
    unitTitleAr: 'المجتمع والمسؤولية',
    title: 'شهر بغداد و هنر عراقی',
    subtitle: 'شارع الرشيد، الجواهري، المتنبي و المتحف الوطني',
    situation: 'گشت فرهنگی در بغداد: خیابان الرشید، خیابان المتنبی (کتاب‌فروشان) و شعر الجواهري.',
    teachingFa:
      'هدف: با چهره‌های فرهنگی عراقی آشنا شوید: «شارع المتنبي» (خیابان کتاب‌فروشان بغداد), «الجواهري» (بزرگ‌ترین شاعر عراقی معاصر), «المتحف الوطني».\n' +
      '«المتنبي» خیابانی تاریخی برای کتاب و فرهنگ بغداد است — هر ایرانیِ فرهنگ‌دوست باید آن را ببیند.',
    durationMinutes: 9,
    sentences: [
      {
        id: 'iq-b1-11-s1',
        ar: 'شارع المتنبي أحلى مكان ببغداد',
        fa: 'خیابان المتنبی زیباترین جای بغداد است',
        pronunciation: 'SHĀ-riʿ il-MUT-na-bi aḥ-la ma-KĀN bi-BAGH-dād',
        pattern: 'تعريف + أفعل تفضيل + مكان',
        vocabulary: [
          { word: 'المتنبي', meaning: 'خیابان المتنبی (خیابان کتاب)', root: 'م ت ن', core: true },
        ],
      },
      {
        id: 'iq-b1-11-s2',
        ar: 'الجواهري أعظم شاعر عراقي بالقرن العشرين',
        fa: 'الجواهري بزرگ‌ترین شاعر عراقی قرن بیستم بود',
        pronunciation: 'il-jaw-ha-RI aʿ-ḍAM SHĀ-ʿir ʿa-ra-qi bil-qarn il-ʿISH-reen',
        pattern: 'تعريف + أفعل تفضيل + صفة',
        vocabulary: [
          { word: 'الجواهري', meaning: 'الجواهري (شاعر بزرگ عراق)', root: 'ج و هـ ر', core: true },
          { word: 'شاعر', meaning: 'شاعر', root: 'ش ع ر', core: true },
        ],
      },
      {
        id: 'iq-b1-11-s3',
        ar: 'شارع الرشيد من أقدم شوارع بغداد',
        fa: 'خیابان الرشید از قدیمی‌ترین خیابان‌های بغداد است',
        pronunciation: 'SHĀ-riʿ ir-RA-sheed min aq-dam sha-wĀ-riʿ BAGH-dād',
        pattern: 'تعريف + من + أفعل تفضيل',
        vocabulary: [
          { word: 'الرشيد', meaning: 'خیابان الرشید (تاریخی)', root: 'ر ش د', core: true },
        ],
      },
      {
        id: 'iq-b1-11-s4',
        ar: 'المتحف الوطني فيه آثار عراقية',
        fa: 'موزهٔ ملی آثار عراقی دارد',
        pronunciation: 'il-mut-ḤAF il-wa-ṭa-NI feeh A-thĀr ʿa-ra-qi-yya',
        pattern: 'تعريف + فيه + مفعول',
        vocabulary: [
          { word: 'المتحف الوطني', meaning: 'موزهٔ ملی عراق', root: 'ح ف ظ', core: true },
          { word: 'آثار', meaning: 'آثار باستانی', root: 'ء ث ر', core: true },
        ],
      },
      {
        id: 'iq-b1-11-s5',
        ar: 'الشعر جزء من هوية العراقيين',
        fa: 'شعر بخشی از هویت عراقی‌هاست',
        pronunciation: 'ish-SHIʿir JOZ min hu-WI-yat il-ʿi-ra-qi-YEEN',
        pattern: 'تعريف + خبر + إضافة',
        vocabulary: [
          { word: 'الشعر', meaning: 'شعر', root: 'ش ع ر', core: true },
          { word: 'هوية', meaning: 'هویت', root: 'هـ و ي', core: true },
        ],
      },
      {
        id: 'iq-b1-11-s6',
        ar: 'الأمسيات الثقافية تنتشر بالموصل',
        fa: 'شب‌های فرهنگی در موصل رایج‌اند',
        pronunciation: 'il-am-sa-YĀT il-tha-qĀ-fiy-ya tin-ta-shi-ir bil-MO-ṣil',
        pattern: 'تعريف + صفة + مضارع',
        vocabulary: [
          { word: 'الأمسيات', meaning: 'شب‌های فرهنگی', root: 'م س ي', core: true },
        ],
      },
      {
        id: 'iq-b1-11-s7',
        ar: 'القيثارة والناي ألات تقليدية',
        fa: 'قانون و نی سازهای سنتی‌اند',
        pronunciation: 'il-QEE-tha-ra wan-NĀI A-LĀT ta-q-LEE-di-yya',
        pattern: 'جمع + خبر',
        vocabulary: [
          { word: 'القيثارة', meaning: 'ساز قیثاره', root: 'ق ث ر', core: true },
        ],
      },
      {
        id: 'iq-b1-11-s8',
        ar: 'الموسم الثقافي ببغداد مميز',
        fa: 'فصل فرهنگی بغداد خاص است',
        pronunciation: 'il-MAW-sim il-tha-qĀ-fi bi-BAGH-dād mu-ma-YEZ',
        pattern: 'تعريف + اسم زمان + مكان + خبر',
        vocabulary: [
          { word: 'الموسم', meaning: 'فصل/موسم', root: 'و س م', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'learner', ar: 'شارع المتنبي وين؟', fa: 'خیابان المتنبی کجاست؟' },
      { speaker: 'partner', name: 'المثقف العراقي', ar: 'بالوسط، وقرب المتحف الوطني.', fa: 'در وسط شهر، نزدیک موزهٔ ملی.' },
      { speaker: 'learner', ar: 'شنو رأيك بالجواهري؟', fa: 'نظرت دربارهٔ الجواهري چیه؟' },
      { speaker: 'partner', name: 'المثقف العراقي', ar: 'أعظم شاعر عراقي بالقرن العشرين.', fa: 'بزرگ‌ترین شاعر عراقی قرن بیستم است.' },
    ],
    checks: [
      { id: 'iq-b1-11-c1', skill: 'reading', prompt: '«شارع المتنبي» یعنی؟', options: ['خیابان کتاب بغداد', 'خیابان خرید بغداد', 'خیابان تاریخی کاظمیه', 'موزهٔ ملی'], answers: ['خیابان کتاب بغداد'], explanation: 'خیابانی مشهور به کتاب‌فروشی‌هایش.' },
      { id: 'iq-b1-11-c2', skill: 'listening', prompt: '«الجواهري» چه کسی است؟', options: ['بزرگ‌ترین شاعر عراقی قرن بیستم', 'نویسنده‌ای اهل بغداد', 'پادشاه عراقی', 'خواننده‌ای مشهور'], answers: ['بزرگ‌ترین شاعر عراقی قرن بیستم'], explanation: 'شاعر عظیم عراقی.' },
      { id: 'iq-b1-11-c3', skill: 'writing', prompt: '«موزهٔ ملی» به عراقی کدام است؟', options: ['المتحف الوطني', 'السوق', 'الشارع', 'المكتبة'], answers: ['المتحف الوطني'], explanation: '«المتحف الوطني» = موزهٔ ملی عراق.' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۱۲ (B1): بیان نظر، مدیریت اختلاف‌نظر، مذاکره و توصیه
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-b1-12-opinions-disagreements-conflict-resolution',
    levelId: 3,
    order: 12,
    section: 'fluency',
    unitId: 'iq-b1-u4',
    unitTitle: 'بخش ۴: جامعه و مسئولیت مدنی',
    unitTitleAr: 'المجتمع والمسؤولية',
    title: 'بیان نظر و مدیریت اختلاف',
    subtitle: 'رأيي، أوافق، ما أوافق و التفاوض',
    situation: 'بحث مدنی با یک فعال اجتماعی عراقی: اختلاف نظر دربارهٔ مسائل شهر و نحوهٔ حل‌وفصل آن.',
    teachingFa:
      'هدف: نظر خود را مؤدبانه بگویید: «رأيي…», «أوافق على هالشي»؟, و مذاکره: «نقدر نتفق على…».\n' +
      'نکته‌های بغدادی: «أوافق» = موافقم؛ «ما أوافق» = موافق نیستم؛ «مو عدل» = حق نیست؛ «نتفق» = توافق کنیم.',
    durationMinutes: 9,
    sentences: [
      {
        id: 'iq-b1-12-s1',
        ar: 'رأيي إن الشارع يحتاج تنمية',
        fa: 'به نظرم این خیابان توسعه می‌خواهد',
        pronunciation: 'RAʿ-yi in ish-SHĀ-riʿ yi-Ḥ-TĀJ tan-MA-ya',
        pattern: 'رأيي + إن + جملة مضمون',
        vocabulary: [
          { word: 'رأيي', meaning: 'به نظر من', root: 'ر ء ي', core: true },
          { word: 'تنمية', meaning: 'توسعه', root: 'ن م و', core: true },
        ],
      },
      {
        id: 'iq-b1-12-s2',
        ar: 'بس ما أوافق على التفاصيل',
        fa: 'ولی با جزئیات موافق نیستم',
        pronunciation: 'bas mā u-WA-fig ‘a-la t-ta-fĀ-SIL',
        pattern: 'بس + نفي + فعل',
        vocabulary: [
          { word: 'ما أوافق', meaning: 'موافق نیستم', root: 'و ف ق', core: true },
        ],
      },
      {
        id: 'iq-b1-12-s3',
        ar: 'مو عدل نترك الأمور تتعقد',
        fa: 'درست نیست اجازه دهیم امور پیچیده شود',
        pronunciation: 'mō ‘AD-il na-TRUK il-u-MŪR tit-‘a-qqad',
        pattern: 'مو عدل + مضارع + مضارع مفعول',
        vocabulary: [
          { word: 'مو عدل', meaning: 'درست نیست/انصاف نیست', root: 'ع د ل', core: true },
        ],
      },
      {
        id: 'iq-b1-12-s4',
        ar: 'نقدر نتفق على حل وسط',
        fa: 'می‌توانیم روی یک راه‌حل میانه توافق کنیم',
        pronunciation: 'na-GDIR na-TTI-fiq ʿa-la ḤAL WA-saṭ',
        pattern: 'نقدر + نتفق + على',
        vocabulary: [
          { word: 'نتفق', meaning: 'توافق کنیم', root: 'و ف ق', core: true },
          { word: 'وسط', meaning: 'میانه', root: 'و س ط', core: true },
        ],
      },
      {
        id: 'iq-b1-12-s5',
        ar: 'أفترض إن الخوف طبيعي',
        fa: 'فرض می‌کنم ترس طبیعی است',
        pronunciation: 'af-ta-RIḍ in il-khōf ṭa-BEI-ʿi',
        pattern: 'أفترض + إن + مضمون',
        vocabulary: [
          { word: 'أفترض', meaning: 'فرض می‌کنم', root: 'ف ر ض', core: true },
          { word: 'الخوف', meaning: 'ترس', root: 'خ و ف', core: true },
        ],
      },
      {
        id: 'iq-b1-12-s6',
        ar: 'لا أقول صح بس أفهم وجهة نظرك',
        fa: 'نمی‌گویم درست است ولی منظورت را می‌فهمم',
        pronunciation: 'lā a-gool SAḤ bas af-ham waj-hat na-ḍa-ri-K',
        pattern: 'لا + مضارع + بس + مضارع',
        vocabulary: [
          { word: 'وجهة نظرك', meaning: 'منظورت/زاویه‌ات', root: 'و ج هـ', core: true },
        ],
      },
      {
        id: 'iq-b1-12-s7',
        ar: 'النصيحة: احترم رأي الآخر',
        fa: 'توصیه: به نظر دیگری احترام بگذار',
        pronunciation: 'in-na-ṢEE-ḥa: ḥta-Rim RAʿ-iil Ā-ḳhir',
        pattern: 'النصيحة + خطاب عام',
        vocabulary: [
          { word: 'النصيحة', meaning: 'توصیه', root: 'ن ص ح', core: true },
          { word: 'الآخر', meaning: 'دیگر/دیگری', root: 'ء خ ر', core: true },
        ],
      },
      {
        id: 'iq-b1-12-s8',
        ar: 'نتفاهم أحسن من نتجادل',
        fa: 'با هم تفاهم کردن بهتر از بحث کردن است',
        pronunciation: 'na-t-fa-HIM AḤ-san min na-t-ja-DIL',
        pattern: 'مضارع + أفعل تفضيل + من + مضارع',
        vocabulary: [
          { word: 'نتفاهم', meaning: 'با هم تفاهم کنیم', root: 'ف هـ م', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'الناشط المدني', ar: 'شنو رأيك بتنمية الشارع؟', fa: 'نظرت دربارهٔ توسعه‌ی خیابان چیه؟' },
      { speaker: 'learner', ar: 'رأيي إن الشارع يحتاج تنمية.', fa: 'به نظرم این خیابان توسعه می‌خواهد.' },
      { speaker: 'partner', name: 'الناشط المدني', ar: 'بس ما أوافق على التفاصيل.', fa: 'ولی با جزئیات موافق نیستم.' },
      { speaker: 'learner', ar: 'نقدر نتفق على حل وسط.', fa: 'می‌توانیم روی یک راه‌حل میانه توافق کنیم.' },
    ],
    checks: [
      { id: 'iq-b1-12-c1', skill: 'grammar', prompt: '«موافق نیستم» به عراقی کدام است؟', options: ['ما أوافق', 'أوافق', 'أتفق', 'أرفض'], answers: ['ما أوافق'], explanation: '«ما» نفی فعل.' },
      { id: 'iq-b1-12-c2', skill: 'listening', prompt: '«نقدر نتفق على حل وسط» یعنی؟', options: ['می‌توانیم روی یک راه‌حل میانه توافق کنیم', 'نمی‌توانیم توافق کنیم', 'حتماً توافق نمی‌کنیم', 'راه‌حل سخت است'], answers: ['می‌توانیم روی یک راه‌حل میانه توافق کنیم'], explanation: '«نتفق» = توافق کنیم؛ «وسط» = میانه.' },
      { id: 'iq-b1-12-c3', skill: 'reading', prompt: '«مو عدل» یعنی؟', options: ['درست نیست/انصاف نیست', 'کاملاً درست است', 'نصف درست است', 'همیشه درست است'], answers: ['درست نیست/انصاف نیست'], explanation: '«مو عدل» = ناعادلانه.' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۱۳ (B1): تثبیت دستور B1: موصول، مجهول و ربط
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-b1-13-grammar-b1-passive-participles-connectors',
    levelId: 3,
    order: 13,
    section: 'fluency',
    unitId: 'iq-b1-u5',
    unitTitle: 'بخش ۵: تثبیت B1',
    unitTitleAr: 'تثبيت B1',
    title: 'تثبیت دستور B1',
    subtitle: 'اللي، المجهول العراقي و أدوات الربط',
    situation: 'کلاس مرور B1 با معلم بغدادی؛ جمله‌سازی با «اللي» و مجهول عامیانه.',
    teachingFa:
      'هدف: سه ابزار پیچیده ولی رایج: موصول «اللي» («اللي يريد يدرس يدرس»), مجهول («انكتبت الرسالة» → «انكَتَبَ»), و «حتى» برای هدف («أدرس حتى أنجح»).\n' +
      'نکته: در عراقی مجهول با پیشوند «انـ» ساخته می‌شود: «انكتبت» (نوشته شد).',
    durationMinutes: 10,
    sentences: [
      {
        id: 'iq-b1-13-s1',
        ar: 'اللي يريد يدرس يدرس',
        fa: 'هر کسی می‌خواهد درس بخواند، درس بخواند',
        pronunciation: 'il-LE yir-EED yi-DRUS yi-DRUS',
        pattern: 'اللي + مضارع + مضارع',
        vocabulary: [
          { word: 'اللي', meaning: 'کسی که', root: 'ل ء ي', core: true },
        ],
      },
      {
        id: 'iq-b1-13-s2',
        ar: 'انكتبت الرسالة البارحة',
        fa: 'نامه دیروز نوشته شد',
        pronunciation: 'in-KA-ta-bat ir-ri-SĀ-la l-BĀ-ri-ḥa',
        pattern: 'انـ + ماضي مجهول',
        vocabulary: [
          { word: 'انكتبت', meaning: 'نوشته شد', root: 'ك ت ب', core: true },
        ],
      },
      {
        id: 'iq-b1-13-s3',
        ar: 'حتى أنجح لازم أدرس بجد',
        fa: 'برای این‌که موفق شوم، باید جدی درس بخوانم',
        pronunciation: 'ḥat-ta an-JAH LA-zim ad-rus bi-JADD',
        pattern: 'حتى + هدف',
        vocabulary: [
          { word: 'حتى', meaning: 'برای این‌که/تا', root: 'ح ت ي', core: true },
        ],
      },
      {
        id: 'iq-b1-13-s4',
        ar: 'اللي يدرس ينجح',
        fa: 'هر که درس بخواند، موفق می‌شود',
        pronunciation: 'il-LE yi-DRUS yi-NGAḤ',
        pattern: 'اللي + مضارع + مضارع',
        vocabulary: [
          { word: 'اللي يدرس', meaning: 'هر که درس بخواند', root: 'د ر س', core: true },
        ],
      },
      {
        id: 'iq-b1-13-s5',
        ar: 'انقال الخبر وايد سريع',
        fa: 'خبر خیلی سریع پخش شد',
        pronunciation: 'in-QĀL il-KHABAR WĀ-yid sa-REIʿ',
        pattern: 'انـ + ماضي مجهول (قال)',
        vocabulary: [
          { word: 'انقال', meaning: 'گفته شد', root: 'ق و ل', core: true },
        ],
      },
      {
        id: 'iq-b1-13-s6',
        ar: 'أدرس حتى أنجح وحتى أساعد عيلتي',
        fa: 'درس می‌خوانم تا موفق شوم و خانواده‌ام را کمک کنم',
        pronunciation: 'ad-rus ḥat-ta an-JAH w-ḥat-ta a-SĀ-ʿid ʿĀ-il-ti',
        pattern: 'حتى … حتى … (ترادف)',
        vocabulary: [
          { word: 'أساعد', meaning: 'کمک کنم', root: 'س ع د', core: true },
        ],
      },
      {
        id: 'iq-b1-13-s7',
        ar: 'اللي تتمناه يصير',
        fa: 'هر آرزوی داشته باشی، شدنی است',
        pronunciation: 'il-LE ti-t-ma-NĀH yi-ṢĪR',
        pattern: 'اللي + مضارع + مضارع',
        vocabulary: [
          { word: 'اللي تتمناه', meaning: 'هرچه را آرزو کنی', root: 'م ن ي', core: true },
        ],
      },
      {
        id: 'iq-b1-13-s8',
        ar: 'انزعجت من الخبر',
        fa: 'از خبر ناراحت شدم',
        pronunciation: 'in-za-ʿA-jit min il-KHABAR',
        pattern: 'انـ + ماضي (انفعال)',
        vocabulary: [
          { word: 'انزعجت', meaning: 'عصبانی/ناراحت شدم', root: 'ز ع ج', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'الأستاذ', ar: 'اللي يريد ينجح شنو يسوي؟', fa: 'هر کی می‌خواد موفق بشه چه می‌کنه؟' },
      { speaker: 'learner', ar: 'يدرس بجد.', fa: 'جدی درس می‌خواند.' },
      { speaker: 'partner', name: 'الأستاذ', ar: 'حتى إيش؟', fa: 'برای چه؟' },
      { speaker: 'learner', ar: 'حتى أنجح.', fa: 'برای این‌که موفق شوم.' },
    ],
    checks: [
      { id: 'iq-b1-13-c1', skill: 'grammar', prompt: 'مجهول بغدادی «نوشته شد» کدام است؟', options: ['انكتبت', 'كتبت', 'تكتب', 'مكتوب'], answers: ['انكتبت'], explanation: 'مجهول بغدادی با «انـ + ماضی».' },
      { id: 'iq-b1-13-c2', skill: 'reading', prompt: '«حتى» در جمله یعنی؟', options: ['برای این‌که/تا', 'چون', 'اما', 'و'], answers: ['برای این‌که/تا'], explanation: '«حتى» حرف هدف.' },
      { id: 'iq-b1-13-c3', skill: 'writing', prompt: '«هر کسی درس بخواند، موفق می‌شود» به عراقی کدام است؟', options: ['اللي يدرس ينجح', 'اللي يدرس يروح', 'اللي يدرس يشتغل', 'اللي يدرس ينام'], answers: ['اللي يدرس ينجح'], explanation: '«اللي» + شرط.' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۱۴ (B1): جمع‌بندی چهارمهارتی B1 — کپستن
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-b1-14-b1-integrated-skills-capstone',
    levelId: 3,
    order: 14,
    section: 'fluency',
    unitId: 'iq-b1-u5',
    unitTitle: 'بخش ۵: تثبیت B1',
    unitTitleAr: 'تثبيت B1',
    title: 'جمع‌بندی چهارمهارتی B1',
    subtitle: 'روایت، دفاع از نظر و نامه‌نگاری',
    situation: 'یک روز کامل در عراق: از صبح قهوه‌خانه تا عصر مذاکره؛ همهٔ B1 را در یک سناریوی پیوسته کامل می‌کنید.',
    teachingFa:
      'هدف: نمایش نهایی B1: روایت («أول مرة…»), نظر («رأيي إن…»), مذاکره («نقدر نتفق…»), مجهول («انكتبت…») و موصول («اللي…»).\n' +
      'موفقیت در این درس = آمادگی برای B2.',
    durationMinutes: 10,
    sentences: [
      {
        id: 'iq-b1-14-s1',
        ar: 'أول يوم ببغداد رحت لشارع المتنبي',
        fa: 'اولین روز در بغداد، رفتم به خیابان المتنبی',
        pronunciation: 'a-wal yōm bi-BAGH-dād RIḤ li-SHĀ-riʿ il-MUT-na-bi',
        pattern: 'أول + اسم + ماضي',
        vocabulary: [
          { word: 'أول يوم', meaning: 'اولین روز', root: 'ء و ل', core: true },
        ],
      },
      {
        id: 'iq-b1-14-s2',
        ar: 'رأيي إن شارع الرشيد أجمل شوارع بغداد',
        fa: 'به نظرم خیابان الرشید زیباترین خیابان‌های بغداد است',
        pronunciation: 'RAʿ-yi in SHĀ-riʿ ir-RA-sheed aj-mal sha-wĀ-riʿ BAGH-dād',
        pattern: 'رأيي + إن + أفعل تفضيل + إضافة',
        vocabulary: [
          { word: 'أجمل', meaning: 'زیباترین', root: 'ج م ل', core: true },
        ],
      },
      {
        id: 'iq-b1-14-s3',
        ar: 'اللي يزور بغداد ما ينساها',
        fa: 'هر که بغداد را ببیند، فراموش نمی‌کند',
        pronunciation: 'il-LE yi-ZŌR BAGH-dād mā yin-SĀ-ha',
        pattern: 'اللي + مضارع + نفي + مضارع',
        vocabulary: [
          { word: 'اللي يزور', meaning: 'هر که زیارت کند', root: 'ز و ر', core: true },
        ],
      },
      {
        id: 'iq-b1-14-s4',
        ar: 'نقدر نتفق على التنمية المسؤولة',
        fa: 'می‌توانیم روی توسعه‌ی مسئولانه توافق کنیم',
        pronunciation: 'na-GDIR na-TTI-fiq ‘a-la t-tan-MI-ya l-mas-ʾu-LI-yya',
        pattern: 'نقدر + نتفق + على',
        vocabulary: [
          { word: 'التنمية المسؤولة', meaning: 'توسعهٔ مسئولانه', root: 'ن م و', core: true },
        ],
      },
      {
        id: 'iq-b1-14-s5',
        ar: 'انكتبت رسالة رسمية بالنيابة',
        fa: 'نامهٔ رسمی به نمایندگی نوشته شد',
        pronunciation: 'in-KA-ta-bat ri-SĀ-la ras-MI-yya bin-ni-yĀ-ba',
        pattern: 'انـ + ماضي مجهول + صفة',
        vocabulary: [
          { word: 'بالنيابة', meaning: 'به/از طرف نمایندگی', root: 'ن و ب', core: true },
        ],
      },
      {
        id: 'iq-b1-14-s6',
        ar: 'قلت رأيي بجلسة رسمية',
        fa: 'نظرم را در یک جلسهٔ رسمی گفتم',
        pronunciation: 'GILT RAʿ-yi bi-JAL-sa ras-MI-yya',
        pattern: 'قلت + مفعول + ظرف مكان',
        vocabulary: [
          { word: 'جلسة رسمية', meaning: 'جلسهٔ رسمی', root: 'ج ل س', core: true },
        ],
      },
      {
        id: 'iq-b1-14-s7',
        ar: 'حتى النوايا الحلوة تحتاج تخطيط',
        fa: 'حتی نیت‌های خوب هم برنامه‌ریزی می‌خواهند',
        pronunciation: 'ḥat-ta n-na-WĀ-ya l-ḤIL-wa ti-ḤTĀJ takh-ṬĪṬ',
        pattern: 'حتى + اسم + مضارع',
        vocabulary: [
          { word: 'النوايا', meaning: 'نیت‌ها', root: 'ن و ي', core: true },
          { word: 'تخطيط', meaning: 'برنامه‌ریزی', root: 'خ ط ط', core: true },
        ],
      },
      {
        id: 'iq-b1-14-s8',
        ar: 'أفتخر إني زرت العراق مرتين',
        fa: 'افتخار می‌کنم که دو بار عراق رفتم',
        pronunciation: 'af-ta-khir in-NI ZI-rit il-ʿI-rāq mar-ra-TEIN',
        pattern: 'أفتخر + إن + ماضي',
        vocabulary: [
          { word: 'أفتخر', meaning: 'افتخار می‌کنم', root: 'ف خ ر', core: true },
          { word: 'مرتين', meaning: 'دو بار', root: 'م ر ر', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'المضيف العراقي', ar: 'شنو الوضع ببغداد بهذي الأيام؟', fa: 'چشمه/وضع بغداد این روزها چیه؟' },
      { speaker: 'learner', ar: 'رأيي إن شارع المتنبي أحلى شي بشوفه.', fa: 'به نظرم خیابان المتنبی بهترین چیزی است که دیدم.' },
      { speaker: 'partner', name: 'المضيف العراقي', ar: 'واللي يزور ما ينساها؟', fa: 'و هر که ببینه فراموش نمی‌کنه؟' },
      { speaker: 'learner', ar: 'صح، ما أنسى هذي الزيارة.', fa: 'درسته؛ این زیارت را فراموش نمی‌کنم.' },
      { speaker: 'partner', name: 'المضيف العراقي', ar: 'أهلاً وسهلاً بيك.', fa: 'به روی چشم، خوش آمدی.' },
    ],
    checks: [
      { id: 'iq-b1-14-c1', skill: 'reading', prompt: '«اللي يزور بغداد ما ينساها» یعنی؟', options: ['هر که بغداد را ببیند، فراموش نمی‌کند', 'بغداد را فراموش کردم', 'بغداد دوست‌داشتنی نیست', 'کسی به بغداد نمی‌آید'], answers: ['هر که بغداد را ببیند، فراموش نمی‌کند'], explanation: '«اللي» + موصول.' },
      { id: 'iq-b1-14-c2', skill: 'listening', prompt: '«نقدر نتفق على التنمية المسؤولة» یعنی؟', options: ['می‌توانیم روی توسعه‌ی مسئولانه توافق کنیم', 'نمی‌توانیم توافق کنیم', 'توسعه‌ی مسئولانه را دوست داریم', 'توسعه‌ی مسئولانه ممنوع است'], answers: ['می‌توانیم روی توسعه‌ی مسئولانه توافق کنیم'], explanation: '«نتفق» = توافق کنیم.' },
      { id: 'iq-b1-14-c3', skill: 'grammar', prompt: '«نامه نوشته شد» به عراقی (مجهول) کدام است؟', options: ['انكتبت الرسالة', 'كتبت الرسالة', 'تكتب الرسالة', 'رسالة مكتوب'], answers: ['انكتبت الرسالة'], explanation: 'مجهول با «انـ».' },
      { id: 'iq-b1-14-c4', skill: 'writing', prompt: '«افتخار می‌کنم» به عراقی کدام است؟', options: ['أفتخر', 'أوافق', 'أتفق', 'أنجح'], answers: ['أفتخر'], explanation: '«أفتخر» = افتخار می‌کنم.' },
    ],
  },
];
