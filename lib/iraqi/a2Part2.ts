import type { IraqiLesson } from './content';

/**
 * Iraqi (Baghdadi) A2 — Part 2 (Lessons 08 to 14)
 * Education & enrollment -> shopping & services -> weather & holidays ->
 * leisure & sports -> technology & messages -> grammar consolidation -> A2 capstone.
 */
export const IRAQI_A2_PART2: IraqiLesson[] = [
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۸ (A2): تحصیل، ثبت‌نام در دوره و مهارت‌ها
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-a2-08-education-courses-enrollment',
    levelId: 2,
    order: 8,
    section: 'everyday',
    unitId: 'iq-a2-u3',
    unitTitle: 'بخش ۳: کار و خدمات',
    unitTitleAr: 'الشغل والخدمات',
    title: 'تحصیل، ثبت‌نام در دوره و مهارت‌ها',
    subtitle: 'التسجيل بالدورة، الشهادات و الأوقات',
    situation: 'بحث ثبت‌نام در یک دورهٔ مهارت در کربلا/نجف: مدرس، ساعت، گواهی و هزینه.',
    teachingFa:
      'هدف: دربارهٔ دوره‌ها بپرسید و ثبت‌نام کنید: «شنو تگدرون تدرسون هالدورة؟»، ساعت و گواهی («الشهادة من هون؟»).\n' +
      'نکته‌های بغدادی: «دورة» = دوره؛ «الشهادة» = گواهی؛ «محاضر» = ساعات حضور؛ «تختبر» = امتحان می‌دهی؛ «رسوم» = شهریه.',
    durationMinutes: 9,
    sentences: [
      {
        id: 'iq-a2-08-s1',
        ar: 'أريد أتعلم شي جديد',
        fa: 'می‌خواهم چیز جدیدی یاد بگیرم',
        pronunciation: 'a-RID at-ʿa-LLAM SHI ja-DĪD',
        pattern: 'أريد + فعل + مفعول',
        vocabulary: [
          { word: 'جديد', meaning: 'جدید', root: 'ج د د', core: true },
        ],
      },
      {
        id: 'iq-a2-08-s2',
        ar: 'شنو الدورات عندهم؟',
        fa: 'چه دوره‌هایی دارند؟',
        pronunciation: 'SHI-nu d-dō-RĀT ʿind-hum?',
        pattern: 'شنو + جمع + عندهم',
        vocabulary: [
          { word: 'الدورات', meaning: 'دوره‌ها', root: 'د و ر', core: true },
        ],
      },
      {
        id: 'iq-a2-08-s3',
        ar: 'الشهادة من هون؟',
        fa: 'گواهی از اینجا صادر می‌شود؟',
        pronunciation: 'ish-sha-HĀ-da min hon?',
        pattern: 'سؤال عن جهة الإصدار',
        vocabulary: [
          { word: 'الشهادة', meaning: 'گواهی', root: 'ش هـ د', core: true },
        ],
      },
      {
        id: 'iq-a2-08-s4',
        ar: 'عندنا دوره 6 اسابيع',
        fa: 'دورهٔ ۶ هفته‌ای داریم',
        pronunciation: 'ʿind-na DAW-ra sit as-SĀ-biʿ',
        pattern: 'دورة + رقم + أسابيع',
        vocabulary: [
          { word: 'اسابيع', meaning: 'هفته‌ها', root: 'س ب ع', core: true },
        ],
      },
      {
        id: 'iq-a2-08-s5',
        ar: 'رسوم الدورة كم؟',
        fa: 'شهریهٔ دوره چقدر است؟',
        pronunciation: 'ru-SŌM id-da-WRA kam?',
        pattern: 'رسوم + اسم + سؤال سعر',
        vocabulary: [
          { word: 'رسوم', meaning: 'شهریه/رسوم', root: 'ر س م', core: true },
        ],
      },
      {
        id: 'iq-a2-08-s6',
        ar: 'المحاضر أيام السبت والاثنين',
        fa: 'جلسات شنبه و دوشنبه است',
        pronunciation: 'il-mu-ḤĀ-ḍar AY-yĀm is-sab-it wal-ith-NEIN',
        pattern: 'أيام + اسم يوم + و + اسم يوم',
        vocabulary: [
          { word: 'المحاضر', meaning: 'جلسات حضوری', root: 'ح ض ر', core: true },
        ],
      },
      {
        id: 'iq-a2-08-s7',
        ar: 'تختبرون قبل ما تسجلون؟',
        fa: 'قبل از ثبت‌نام امتحان می‌گیرید؟',
        pronunciation: 'takh-ta-ro-NUN qabl mā tas-sa-ja-LOON?',
        pattern: 'تختبرون + قبل + ظرف زمان',
        vocabulary: [
          { word: 'تختبرون', meaning: 'امتحان می‌گیرید', root: 'خ ب ر', core: true },
        ],
      },
      {
        id: 'iq-a2-08-s8',
        ar: 'تمام، أسجل هسة',
        fa: 'باشه، الان ثبت‌نام می‌کنم',
        pronunciation: 'ta-MĀM, as-SĀ-jjil HES-sa',
        pattern: 'تمام + مضارع',
        vocabulary: [
          { word: 'أسجل', meaning: 'ثبت‌نام می‌کنم', root: 'س ج ل', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'learner', ar: 'أريد أتعلم شي جديد. عندكم دورات؟', fa: 'چیز جدیدی می‌خواهم یاد بگیرم؛ دوره دارید؟', pronunciation: 'rĪD at-ʿAL-lam SHI ja-DĪD. ʿIN-dkum daw-RĀT?' },
      { speaker: 'partner', name: 'موظف المركز', ar: 'إيي، عندنا دوره 6 اسابيع.', fa: 'بله، دورهٔ ۶ هفته‌ای داریم.', pronunciation: 'Ē, ʿIN-dna DŌ-ra SIT-ta as-BĀ-bīʿ' },
      { speaker: 'learner', ar: 'الشهادة من هون؟', fa: 'گواهی از اینجا صادر می‌شود؟', pronunciation: 'ish-sha-HĀ-da min hon?' },
      { speaker: 'partner', name: 'موظف المركز', ar: 'إيي، ويوم السبت عندنا محاضرة افتتاحية.', fa: 'بله؛ و شنبه جلسهٔ افتتاحیه داریم.', pronunciation: 'Ē, w YŌM is-SABT ʿIN-dna mu-ḥĀ-ḍRA if-ti-TĀ-ḥiy-ya' },
      { speaker: 'learner', ar: 'تمام، أسجل هسة.', fa: 'باشه، الان ثبت‌نام می‌کنم.', pronunciation: 'ta-MĀM, AS-jil HES-sa' },
    ],
    checks: [
      { id: 'iq-a2-08-c1', skill: 'reading', prompt: '«رسوم الدورة» یعنی؟', options: ['شهریهٔ دوره', 'گواهی دوره', 'برنامهٔ دوره', 'مکان دوره'], answers: ['شهریهٔ دوره'], explanation: '«رسوم» = شهریه/هزینه‌ها.' },
      { id: 'iq-a2-08-c2', skill: 'listening', prompt: '«تختبرون قبل ما تسجلون؟» یعنی؟', options: ['قبل از ثبت‌نام امتحان می‌گیرید؟', 'قبل از امتحان ثبت‌نام می‌کنید؟', 'بعد از ثبت‌نام امتحان می‌گیرید؟', 'امتحان نمی‌گیرید؟'], answers: ['قبل از ثبت‌نام امتحان می‌گیرید؟'], explanation: 'ترتیب: امتحان ← ثبت‌نام.' },
      { id: 'iq-a2-08-c3', skill: 'grammar', prompt: '«ثبت‌نام می‌کنم» به عراقی کدام است؟', options: ['أسجل', 'أدرس', 'أشتغل', 'أروح'], answers: ['أسجل'], explanation: '«أسجل» = ثبت‌نام می‌کنم.' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۹ (A2): خرید، تعویض کالا و خدمات
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-a2-09-shopping-returns-services',
    levelId: 2,
    order: 9,
    section: 'everyday',
    unitId: 'iq-a2-u3',
    unitTitle: 'بخش ۳: کار و خدمات',
    unitTitleAr: 'الشغل والخدمات',
    title: 'خرید، تعویض کالا و خدمات',
    subtitle: 'استرداد، مقايسة أسعار و تبادل',
    situation: 'بازار کربلا: کالایی خریده‌اید و حالا دربارهٔ تعویض یا بازگشت پول یا مقایسهٔ قیمت می‌پرسید.',
    teachingFa:
      'هدف: سه گفت‌وگوی رایج: استرداد («أريد أرجع هذا»), مقایسه («هذا أغلى لو هذا؟»), و درخواست خدمات («تگدرون تصلحوه؟»).\n' +
      'نکته‌های بغدادی: «استرداد/إرجاع» = برگشت؛ «يصلحون» = تعمیر می‌کنند؛ «ضامن» = گارانتی؛ «إيصال» = رسید.',
    durationMinutes: 9,
    sentences: [
      {
        id: 'iq-a2-09-s1',
        ar: 'أريد أرجع هذا',
        fa: 'می‌خواهم این را برگردانم',
        pronunciation: 'a-RID ar-jeʿ HA-tha',
        pattern: 'أريد + مضارع + مفعول',
        vocabulary: [
          { word: 'أرجع', meaning: 'برمی‌گردانم', root: 'ر ج ع', core: true },
        ],
      },
      {
        id: 'iq-a2-09-s2',
        ar: 'معاي الإيصال',
        fa: 'رسید همراهم است',
        pronunciation: 'ma-ʿĀI l-ī-ṢĀL',
        pattern: 'مع + ضمير + اسم',
        vocabulary: [
          { word: 'الإيصال', meaning: 'رسید', root: 'و ص ل', core: true },
        ],
      },
      {
        id: 'iq-a2-09-s3',
        ar: 'هذا أغلى لو هذا؟',
        fa: 'این گران‌تر است یا آن؟',
        pronunciation: 'HA-tha akh-la LAW HA-tha?',
        pattern: 'مقارنة تفضيل',
        vocabulary: [
          { word: 'أغلى', meaning: 'گران‌تر', root: 'غ ل و', core: true },
        ],
      },
      {
        id: 'iq-a2-09-s4',
        ar: 'هذي تحسها غالية وايد',
        fa: 'این را خیلی گران حس می‌کنی',
        pronunciation: 'HA-thi ti-ḤIS-ha GHĀ-lya WĀ-yid',
        pattern: 'تحس + ضمير + صفة',
        vocabulary: [
          { word: 'تحسها', meaning: 'حسش می‌کنی', root: 'ح س س', core: true },
        ],
      },
      {
        id: 'iq-a2-09-s5',
        ar: 'عندكم ضمان لهذا؟',
        fa: 'برای این گارانتی دارید؟',
        pronunciation: 'ʿind-kum ḍa-MĀN li-HA-tha?',
        pattern: 'عند + ضمير + اسم',
        vocabulary: [
          { word: 'ضمان', meaning: 'گارانتی', root: 'ض م ن', core: true },
        ],
      },
      {
        id: 'iq-a2-09-s6',
        ar: 'تگدرون تصلحوه بكرة؟',
        fa: 'می‌توانید فردا تعمیرش کنید؟',
        pronunciation: 'ti-GDAR-un ta-ṢAL-li-ḥo bu-KĒR?',
        pattern: 'تگدرون + مضارع',
        vocabulary: [
          { word: 'تصلحوه', meaning: 'تعمیرش کنید', root: 'ص ل ح', core: true },
        ],
      },
      {
        id: 'iq-a2-09-s7',
        ar: 'إذا ما يصلح، نرجع إليكم',
        fa: 'اگر درست نشد، پیش شما برمی‌گردیم',
        pronunciation: 'i-tha mā yi-ṢLAḤ, na-RJEʿ i-lei-kum',
        pattern: 'إذا + نفي + نتيجة',
        vocabulary: [
          { word: 'إذا ما', meaning: 'اگر… نشد', root: 'ء ذ ا', core: true },
        ],
      },
      {
        id: 'iq-a2-09-s8',
        ar: 'نحسبها بعد المراجعة',
        fa: 'بعد از بررسی حساب می‌کنیم',
        pronunciation: 'naḥ-sab-ha baʿ-d il-mu-RĀ-ja-ʿa',
        pattern: 'مضارع جمع + ظرف',
        vocabulary: [
          { word: 'المراجعة', meaning: 'بررسی/بازبینی', root: 'ر ج ع', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'learner', ar: 'أريد أرجع هذا، فيه خلل.', fa: 'می‌خواهم این را برگردانم؛ ایراد دارد.', pronunciation: 'rĪD AR-jaʿ HA-tha, FĪ CHA-lal' },
      { speaker: 'partner', name: 'صاحب المحل', ar: 'تفضل، ومعك الإيصال؟', fa: 'بفرمایید؛ رسید همراهتان است؟', pronunciation: 't-FAḌ-ḍal, w MA-ʿak il-ī-ṢĀL?' },
      { speaker: 'learner', ar: 'إيي، معاي الإيصال.', fa: 'بله، رسید همراهم است.', pronunciation: 'Ē, ma-ʿĀy il-ī-ṢĀL' },
      { speaker: 'partner', name: 'صاحب المحل', ar: 'نحسبها بعد المراجعة.', fa: 'بعد از بررسی حساب می‌کنیم.', pronunciation: 'ni-ḤSI-bha baʿd il-mu-RĀ-ja-ʿa' },
    ],
    checks: [
      { id: 'iq-a2-09-c1', skill: 'reading', prompt: '«الإيصال» یعنی؟', options: ['رسید', 'فاکتور خرید', 'کارت ملی', 'بیمه'], answers: ['رسید'], explanation: '«الإيصال» = رسید/رسیدنامه.' },
      { id: 'iq-a2-09-c2', skill: 'listening', prompt: '«عندكم ضمان لهذا؟» یعنی؟', options: ['برای این گارانتی دارید؟', 'این مال کیست؟', 'این چقدر است؟', 'این کار می‌کند؟'], answers: ['برای این گارانتی دارید؟'], explanation: '«ضمان» = گارانتی.' },
      { id: 'iq-a2-09-c3', skill: 'grammar', prompt: 'برای «تعمیزش کنید» کدام درست است؟', options: ['تصلحوه', 'تقرأُوه', 'تشتغلوه', 'تأكلوه'], answers: ['تصلحوه'], explanation: 'فعل «صلح/اصلح» = تعمیر کرد.' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۱۰ (A2): آب‌وهوا، طبیعت و برنامه‌ریزی تعطیلات
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-a2-10-weather-nature-holidays',
    levelId: 2,
    order: 10,
    section: 'everyday',
    unitId: 'iq-a2-u3',
    unitTitle: 'بخش ۳: کار و خدمات',
    unitTitleAr: 'الشغل والخدمات',
    title: 'آب‌وهوا، طبیعت و تعطیلات',
    subtitle: 'صيف ببغداد، عيد الأضحى و أجمل الجو',
    situation: 'صحبت با مهمان بغدادی دربارهٔ آب‌وهوای عراق، مسافرت‌های تابستانی و مناسبت‌های محرم/اربعین.',
    teachingFa:
      'هدف: دربارهٔ آب‌وهوا حرف بزنید و تعطیلات را برنامه‌ریزی کنید: «صيف بغداد خمسين درجة»، مناسبت‌هایی مثل «اربعین» و «محرم».\n' +
      'نکته‌های بغدادی: «الجو حار» هوا گرم است؛ «الجو معتدل» = هوا ملایم؛ «موسم» = فصل؛ «راح نصيف بحيل» = تابستان را خوب سر می‌کنیم؟',
    durationMinutes: 9,
    sentences: [
      {
        id: 'iq-a2-10-s1',
        ar: 'صيف ببغداد خمسين درجة',
        fa: 'تابستان بغداد پنجاه درجه است',
        pronunciation: 'ṢEIF bi-BAGH-dād KHAM-sin DA-ra-ja',
        pattern: 'اسم فصل + مكان + عدد + درجة',
        vocabulary: [
          { word: 'صيف', meaning: 'تابستان', root: 'ص ي ف', core: true },
          { word: 'درجة', meaning: 'درجه', root: 'د ر ج', core: true },
        ],
      },
      {
        id: 'iq-a2-10-s2',
        ar: 'الجو معتدل بهذي المنطقة',
        fa: 'هوا در این منطقه معتدل است',
        pronunciation: 'il-JAWW muʿ-TA-dil bi-HA-thi l-min-ṬA-qa',
        pattern: 'الجو + صفة + مكان',
        vocabulary: [
          { word: 'معتدل', meaning: 'معتدل', root: 'ع د ل', core: true },
        ],
      },
      {
        id: 'iq-a2-10-s3',
        ar: 'راح نسفر للبصرة بأغسطس',
        fa: 'در مرداد به بصره سفر می‌کنیم',
        pronunciation: 'RAḤ N-SA-fir lil-BAṢ-ra bi-AG-hus-ṭus',
        pattern: 'راح + مضارع جمع + مكان + زمان',
        vocabulary: [
          { word: 'للبصرة', meaning: 'به بصره', root: 'ب ص ر', core: true },
        ],
      },
      {
        id: 'iq-a2-10-s4',
        ar: 'عيد الأضحى زين هذي السنة',
        fa: 'عید قربان امسال خوبه',
        pronunciation: 'ʿEID il-AD-ḥa ZEIN ha-thi s-sa-NA',
        pattern: 'مناسبة + ظرف',
        vocabulary: [
          { word: 'عيد الأضحى', meaning: 'عید قربان', root: 'ء ض ح', core: true },
        ],
      },
      {
        id: 'iq-a2-10-s5',
        ar: 'دجلة حلو بالشتاء',
        fa: 'دجله در زمستان دیدنی است',
        pronunciation: 'DIJ-la ḤIL-wi bish-SHI-ta',
        pattern: 'مكان + صفة + زمان',
        vocabulary: [
          { word: 'الشتاء', meaning: 'زمستان', root: 'ش ت و', core: true },
        ],
      },
      {
        id: 'iq-a2-10-s6',
        ar: 'هل تگدر تجي الإربعين؟',
        fa: 'می‌توانی در اربعین بیایی؟',
        pronunciation: 'HAL ti-GDAR ti-JI lil-AR-ba-ʿEEN?',
        pattern: 'هل + تگدر + فعل',
        vocabulary: [
          { word: 'الإربعين', meaning: 'اربعین (چهلمین روز محرم)', root: 'ر ب ع', core: true },
        ],
      },
      {
        id: 'iq-a2-10-s7',
        ar: 'الجو بارد الشتاء ودافئ الربيع',
        fa: 'هوا در زمستان سرد و در بهار معتدل است',
        pronunciation: 'il-JAWW BĀ-rid ish-SHI-ta wi DĀ-feh ir-RAB-yeʿ',
        pattern: 'مقارنة فصلية',
        vocabulary: [
          { word: 'الربيع', meaning: 'بهار', root: 'ر ب ع', core: true },
          { word: 'دافئ', meaning: 'معتدل/گرم', root: 'د ف ء', core: true },
        ],
      },
      {
        id: 'iq-a2-10-s8',
        ar: 'بكرة راح يكون أحسن',
        fa: 'فردا بهتر خواهد بود',
        pronunciation: 'bu-KĒR RAḤ yi-KOON AḤ-san',
        pattern: 'راح + يكون + أفعل تفضيل',
        vocabulary: [
          { word: 'أحسن', meaning: 'بهتر', root: 'ح س ن', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'الجار البغدادي', ar: 'الجو حار وايد بهذي الأيام.', fa: 'این روزها هوا خیلی گرم است.', pronunciation: 'il-JŌ ḤĀR WĀ-yid bi-HĀ-thi il-ay-YĀM' },
      { speaker: 'learner', ar: 'إيي، صيف ببغداد خمسين درجة.', fa: 'بله؛ تابستان بغداد پنجاه درجه است.', pronunciation: 'Ē, SĒF bi-BAGH-dād kham-SĪN DAR-ja' },
      { speaker: 'partner', name: 'الجار البغدادي', ar: 'وتروح البصرة بأغسطس؟', fa: 'و در مرداد به بصره می‌روی؟', pronunciation: 'w trūḥ il-BAṣ-ra bi-UGH-us-ṭus?' },
      { speaker: 'learner', ar: 'إيي، راح نسفر للبصرة.', fa: 'بله؛ به بصره سفر می‌کنیم.', pronunciation: 'Ē, RĀḥ ni-SĀ-fir lil-BAṣ-ra' },
    ],
    checks: [
      { id: 'iq-a2-10-c1', skill: 'reading', prompt: '«صيف» یعنی؟', options: ['تابستان', 'زمستان', 'بهار', 'پاییز'], answers: ['تابستان'], explanation: '«صيف» = تابستان.' },
      { id: 'iq-a2-10-c2', skill: 'listening', prompt: '«الجو معتدل بهذي المنطقة» یعنی؟', options: ['هوا در این منطقه معتدل است', 'هوا در این منطقه گرم است', 'هوا در این منطقه سرد است', 'هوا در این منطقه بارانی است'], answers: ['هوا در این منطقه معتدل است'], explanation: '«معتدل» = معتدل.' },
      { id: 'iq-a2-10-c3', skill: 'writing', prompt: '«بهار» به عراقی کدام است؟', options: ['الربيع', 'الشتاء', 'الصيف', 'الخريف'], answers: ['الربيع'], explanation: '«الربيع» = بهار.' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۱۱ (A2): سرگرمی، ورزش، روابط اجتماعی و پیشنهادها
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-a2-11-leisure-sports-social-events',
    levelId: 2,
    order: 11,
    section: 'everyday',
    unitId: 'iq-a2-u4',
    unitTitle: 'بخش ۴: زندگی اجتماعی و تثبیت',
    unitTitleAr: 'الحياة الاجتماعية وتثبيت A2',
    title: 'سرگرمی، ورزش و روابط اجتماعی',
    subtitle: 'كورة، حفلات الأعراس و هوايات',
    situation: 'با دوستان عراقی دربارهٔ ورزش (فوتبال، بسکتبال)، جشن‌های عروسی و سرگرمی‌های محلی حرف می‌زنید.',
    teachingFa:
      'هدف: پیشنهاد بدهید و در مورد علاقه‌ها حرف بزنید: «تحب تلعب كورة؟». «هوايتي…». شرکت در «الأعراس» (جشن‌های عروسی) در عراق سنت بزرگی است.\n' +
      'نکته‌های بغدادی: «الكورة» همهٔ انواع توپ؛ «الترفيه» = تفریح؛ «حفل/حفلة» = جشن؛ «تشريف» = تشریف‌فرمایی.',
    durationMinutes: 9,
    sentences: [
      {
        id: 'iq-a2-11-s1',
        ar: 'تحب تلعب كورة؟',
        fa: 'دوست داری فوتبال بازی کنی؟',
        pronunciation: 'ti-ḤIB TIL-ʿab KOO-ra?',
        pattern: 'تحب + فعل + كورة',
        vocabulary: [
          { word: 'كورة', meaning: 'فوتبال/توپ', root: 'ك و ر', core: true },
        ],
      },
      {
        id: 'iq-a2-11-s2',
        ar: 'هوايتي الموسيقى',
        fa: 'سرگرمی‌ام موسیقی است',
        pronunciation: 'hi-WĀ-ya-ti l-moo-SEE-qa',
        pattern: 'هوايتي + اسم',
        vocabulary: [
          { word: 'هوايتي', meaning: 'سرگرمی من', root: 'هـ و ي', core: true },
        ],
      },
      {
        id: 'iq-a2-11-s3',
        ar: 'العراق مشهور بكرة القدم',
        fa: 'عراق به فوتبال مشهور است',
        pronunciation: 'il-ʿI-rāq mash-HOOR bi-ku-rat il-qa-DAM',
        pattern: 'مكان + مشهور + بـ + سبب',
        vocabulary: [
          { word: 'كرة القدم', meaning: 'فوتبال', root: 'ك ر ي', core: true },
        ],
      },
      {
        id: 'iq-a2-11-s4',
        ar: 'عندنا حفلة اليوم ببيت عمّي',
        fa: 'امروز خانهٔ عمویم جشن داریم',
        pronunciation: 'ʿind-na ḤAF-la il-yōm bi-BEIT ʿAM-mi',
        pattern: 'عندنا + حفلة + مكان',
        vocabulary: [
          { word: 'حفلة', meaning: 'جشن', root: 'ح ف ل', core: true },
        ],
      },
      {
        id: 'iq-a2-11-s5',
        ar: 'تيجي وياي؟',
        fa: 'با من می‌آیی؟',
        pronunciation: 'ti-JI wa-YĀI?',
        pattern: 'تيجي + وياي',
        vocabulary: [
          { word: 'تيجي', meaning: 'می‌آیی', root: 'ج ي ء', core: true },
        ],
      },
      {
        id: 'iq-a2-11-s6',
        ar: 'أغاني عراقية تقليدية',
        fa: 'آهنگ‌های سنتی عراقی',
        pronunciation: 'a-GHĀ-ni ‘a-ra-BI-yya ta-q-LEE-di-yya',
        pattern: 'وصف + جنسية + وصف نسبي',
        vocabulary: [
          { word: 'أغاني', meaning: 'آهنگ‌ها', root: 'غ ن ي', core: true },
          { word: 'تقليدية', meaning: 'سنتی', root: 'ق ل د', core: true },
        ],
      },
      {
        id: 'iq-a2-11-s7',
        ar: 'بكرة عرس عند خالتي',
        fa: 'فردا عروسی خاله‌ام است',
        pronunciation: 'bu-KĒR ‘u-RUS ‘ind KHĀL-ti',
        pattern: 'ظرف + مناسبة + مكان',
        vocabulary: [
          { word: 'عرس', meaning: 'عروسی', root: 'ع ر س', core: true },
        ],
      },
      {
        id: 'iq-a2-11-s8',
        ar: 'الجو زين، نقدر نطلع اليوم',
        fa: 'هوا خوب است؛ می‌توانیم امروز بریم بیرون',
        pronunciation: 'il-JAWW ZEIN, na-GDIR NIT-laʿ il-yōm',
        pattern: 'الجو + صفة ثم يتبعها فعل',
        vocabulary: [
          { word: 'نقدر', meaning: 'می‌توانیم', root: 'ق د ر', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'الأستاذ فهد', ar: 'تحب تلعب كورة اليوم؟', fa: 'دوست داری امروز فوتبال بازی کنی؟', pronunciation: 'TḤIB TIL-ʿab KŪ-ra il-YŌM?' },
      { speaker: 'learner', ar: 'اي، الجو زين.', fa: 'بله؛ هوا خوبه.', pronunciation: 'Ē, il-JŌ ZĒN' },
      { speaker: 'partner', name: 'الأستاذ فهد', ar: 'وعندنا حفلة بكرة أيضاً.', fa: 'و فردا هم جشن داریم.', pronunciation: 'w ʿIN-dna ḤAF-la BUK-ra AY-ḍan' },
      { speaker: 'learner', ar: 'تيجي وياي؟', fa: 'با من می‌آیی؟', pronunciation: 'ti-JI wa-YĀI?' },
    ],
    checks: [
      { id: 'iq-a2-11-c1', skill: 'listening', prompt: '«تحب تلعب كورة؟» یعنی؟', options: ['دوست داری فوتبال بازی کنی؟', 'فوتبال دوست داری؟', 'فوتبال بازی کردی؟', 'فوتبال بازی نمی‌کنی؟'], answers: ['دوست داری فوتبال بازی کنی؟'], explanation: 'الگوی پیشنهاد با «تحب + فعل».' },
      { id: 'iq-a2-11-c2', skill: 'reading', prompt: '«عرس» یعنی؟', options: ['عروسی', 'جشن', 'تولد', 'مسافرت'], answers: ['عروسی'], explanation: '«عرس» = عروسی.' },
      { id: 'iq-a2-11-c3', skill: 'grammar', prompt: '«سرگرمی‌ام» به عراقی کدام است؟', options: ['هوايتي', 'شغلي', 'فصلتي', 'رأيي'], answers: ['هوايتي'], explanation: '«هوايتي» = سرگرمی من.' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۱۲ (A2): فناوری، ارتباطات و پیام/ایمیل
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-a2-12-technology-communication-messages',
    levelId: 2,
    order: 12,
    section: 'everyday',
    unitId: 'iq-a2-u4',
    unitTitle: 'بخش ۴: زندگی اجتماعی و تثبیت',
    unitTitleAr: 'الحياة الاجتماعية وتثبيت A2',
    title: 'فناوری و ارتباطات؛ پیام و ایمیل',
    subtitle: 'وايفاي، وانتساب لواتساب و إيميل',
    situation: 'در یک کافه یا فرودگاه عراق: دربارهٔ اینترنت، واتساپ و ایمیل حرف می‌زنید و پیام می‌فرستید.',
    teachingFa:
      'هدف: دربارهٔ اینترنت و ارتباطات روزمره حرف بزنید: «الوايفاي اكو؟» (وای‌فای هست؟), «بعتلك واتساب» (برایت واتساپ فرستادم).\n' +
      'نکته‌های بغدادی: «النت» = اینترنت؛ «السيرفر» = سرور؛ «النشر» = پست/انتشار؛ «الواتس» = واتساپ.',
    durationMinutes: 9,
    sentences: [
      {
        id: 'iq-a2-12-s1',
        ar: 'الوايفاي اكو؟',
        fa: 'وای‌فای هست؟',
        pronunciation: 'il-way-FI a-KO?',
        pattern: 'اكو + وسيلة اتصال',
        vocabulary: [
          { word: 'الوايفاي', meaning: 'وای‌فای', root: 'و ي ف', core: true },
        ],
      },
      {
        id: 'iq-a2-12-s2',
        ar: 'النت بطيء وايد',
        fa: 'اینترنت خیلی کنده',
        pronunciation: 'in-NET ba-ṬE ʾ WĀ-yid',
        pattern: 'ال + اسم + صفة',
        vocabulary: [
          { word: 'النت', meaning: 'اینترنت', root: 'ن ت', core: true },
          { word: 'بطيء', meaning: 'کند', root: 'ب ط ء', core: true },
        ],
      },
      {
        id: 'iq-a2-12-s3',
        ar: 'بعتلك واتساب للتوصيل',
        fa: 'برایت واتساپ فرستادم',
        pronunciation: 'ba-ʿA-tlak WAT-sap lil-taw-ṢEEL?',
        pattern: 'ماضي (بعتلك) + اسم وسيلة',
        vocabulary: [
          { word: 'بعتلك', meaning: 'برایت فرستادم', root: 'ب ع ث', core: true },
          { word: 'واتساب', meaning: 'واتساپ', root: 'و ت س', core: true },
        ],
      },
      {
        id: 'iq-a2-12-s4',
        ar: 'رديت على إيميلي؟',
        fa: 'جواب ایمیل من را دادی؟',
        pronunciation: 'rad-DEIT ‘a-la ī-MEL-ay?',
        pattern: 'ماضي + على + ضمير',
        vocabulary: [
          { word: 'رديت', meaning: 'جواب دادی/پاسخ دادم', root: 'ر د د', core: true },
        ],
      },
      {
        id: 'iq-a2-12-s5',
        ar: 'التلفون ما يشتغل',
        fa: 'تلفن کار نمی‌کند',
        pronunciation: 'it-tal-fo-N mā yish-TA-ghil',
        pattern: 'اسم + نفي + مضارع',
        vocabulary: [
          { word: 'التلفون', meaning: 'تلفن', root: 'ت ل ف', core: true },
        ],
      },
      {
        id: 'iq-a2-12-s6',
        ar: 'نشرتك على انستغرام؟',
        fa: 'پستت رو در اینستاگرام گذاشتم؟',
        pronunciation: 'na-SHAR-tak ‘a-la INS-ta-gra?',
        pattern: 'ماضي + مفعول + مكان',
        vocabulary: [
          { word: 'نشرتك', meaning: 'پست کردمت', root: 'ن ش ر', core: true },
        ],
      },
      {
        id: 'iq-a2-12-s7',
        ar: 'هم تكدر تكلمني بالتليفون',
        fa: 'هم می‌توانی با تلفن با من تماس بگیری',
        pronunciation: 'HUM ti-GDAR ti-KAL-lim-ni bi-t-tal-fo-N',
        pattern: 'هم + تگدر + فعل',
        vocabulary: [
          { word: 'هم', meaning: 'هم/نیز', root: 'هـ م م', core: true },
        ],
      },
      {
        id: 'iq-a2-12-s8',
        ar: 'الواتس أسرع من الإيميل',
        fa: 'واتساپ از ایمیل سریع‌تر است',
        pronunciation: 'il-WAT-sap ar-SAʿ min il-ī-MĪL',
        pattern: 'مقارنة بين وسيلة وأخرى',
        vocabulary: [
          { word: 'أسرع', meaning: 'سریع‌تر', root: 'س ر ع', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'الموظف', ar: 'الوايفاي عندنا بالمحل اكو مجاني؟', fa: 'اینجا وای‌فای رایگان هست؟', pronunciation: 'il-WĀY-fāy ʿIN-dna bil-MA-ḥal A-kū maj-JĀ-ni?' },
      { speaker: 'learner', ar: 'إي، وأحب أعرف الكلمة السر.', fa: 'بله؛ دوست دارم رمزش را بدانم.', pronunciation: 'Ē, w A-ḥibb Aʿ-rif il-KIL-ma is-SIR' },
      { speaker: 'partner', name: 'الموظف', ar: 'الكلمة السر عندي. وهم تكدر تكلمني.', fa: 'رمز پیش منه؛ هم می‌توانی با من تماس بگیری.', pronunciation: 'il-KIL-ma is-SIR ʿIN-di. w HUM TIG-dir tik-LIM-ni' },
      { speaker: 'learner', ar: 'بعتلك واتساب الآن.', fa: 'همین الان برایت واتساپ فرستادم.', pronunciation: 'baʿ-TIT-lak WĀT-sāb il-ĀN' },
    ],
    checks: [
      { id: 'iq-a2-12-c1', skill: 'reading', prompt: '«النت بطيء وايد» یعنی؟', options: ['اینترنت خیلی کنده', 'اینترنت عالیه', 'اینترنت رایگانه', 'اینترنت خالیه'], answers: ['اینترنت خیلی کنده'], explanation: '«بطيء» = کند؛ «وايد» = خیلی.' },
      { id: 'iq-a2-12-c2', skill: 'listening', prompt: '«بعتلك واتساب» یعنی؟', options: ['برایت واتساپ فرستادم', 'واتساپ نصب کن', 'واتساپ حذف کن', 'شماره‌ات را بده'], answers: ['برایت واتساپ فرستادم'], explanation: '«بعتلك» = برایت فرستادم.' },
      { id: 'iq-a2-12-c3', skill: 'grammar', prompt: '«تلفن کار نمی‌کند» به عراقی کدام است؟', options: ['التلفون ما يشتغل', 'التلفون اكو يشتغل', 'التلفون بطيء وايد', 'التلفون زين'], answers: ['التلفون ما يشتغل'], explanation: 'نفی مضارع با «ما».' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۱۳ (A2): تثبیت دستور A2: نفی زمان‌ها، ربط، جمع‌ها و تطابق
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-a2-13-grammar-consolidation-tenses-connectors',
    levelId: 2,
    order: 13,
    section: 'fluency',
    unitId: 'iq-a2-u4',
    unitTitle: 'بخش ۴: زندگی اجتماعی و تثبیت',
    unitTitleAr: 'الحياة الاجتماعية وتثبيت A2',
    title: 'تثبیت دستور A2',
    subtitle: 'ما، مو، خوذ، اللي و التطابق بين مفرد/جمع',
    situation: 'درس تثبیت با معلم بغدادی: همهٔ نکته‌های دستور A2 را در یک جلسه مرور می‌کنید.',
    teachingFa:
      'هدف: سه تفاوت را بلد باشید: نفی فعل با «ما» (ما أروح)، نفی اسم/صفت با «مو» (مو زين)، و موصول «اللي» («اللي يريد يروح»).\n' +
      'نکته: تطابق صفت و اسم در جنس و عدد: «بنت طويلة» / «بنات طوال». این قانون در عزت‌کردن عراقی هم صادق است.',
    durationMinutes: 10,
    sentences: [
      {
        id: 'iq-a2-13-s1',
        ar: 'ما أروح اليوم ومو عندي وقت',
        fa: 'امروز نمی‌روم و وقت ندارم',
        pronunciation: 'mĀ a-rooḥ il-yōm w mō ʿind-AY WAQ-it',
        pattern: 'ما + مضارع + و + مو',
        vocabulary: [
          { word: 'ما أروح', meaning: 'نمی‌روم', root: 'ر و ح', core: true },
          { word: 'مو عندي', meaning: 'ندارم', root: 'ك و ن', core: true },
        ],
      },
      {
        id: 'iq-a2-13-s2',
        ar: 'اللي يريد يروح يروح',
        fa: 'هر کسی می‌خواهد برود، برود',
        pronunciation: 'il-LE yir-EED yi-rooḥ yi-ROOH',
        pattern: 'الموصول اللي + مضارع',
        vocabulary: [
          { word: 'اللي', meaning: 'کسی/چیزی که', root: 'ل ء ي', core: true },
        ],
      },
      {
        id: 'iq-a2-13-s3',
        ar: 'ما فهمت اللي قلت',
        fa: 'نفهمیدم چی گفتی',
        pronunciation: 'mĀ fa-ḥIMT il-LE GILT',
        pattern: 'ما + ماضي + اللي + ماضي',
        vocabulary: [
          { word: 'قلت', meaning: 'گفتی', root: 'ق و ل', core: true },
        ],
      },
      {
        id: 'iq-a2-13-s4',
        ar: 'بنت طويلة وبنات طوال',
        fa: 'دختر بلند (مفرد) و دخترهای بلند (جمع)',
        pronunciation: 'BINT ṭa-WĪ-la w ba-NĀT ṭ-ṬWĀL',
        pattern: 'تطابق صفة وعدد',
        vocabulary: [
          { word: 'طوال', meaning: 'بلندها', root: 'ط و ل', core: true },
        ],
      },
      {
        id: 'iq-a2-13-s5',
        ar: 'بيت چبير و بيوت چبار',
        fa: 'خانهٔ بزرگ و خانه‌های بزرگ',
        pronunciation: 'BEIT cha-BEER w bu-YŌT CHE-bar',
        pattern: 'تطابق صفة جمع',
        vocabulary: [
          { word: 'بيوت', meaning: 'خانه‌ها', root: 'ب ي ت', core: true },
        ],
      },
      {
        id: 'iq-a2-13-s6',
        ar: 'كذلگ، چان زين بس مو هسه',
        fa: 'همین‌طور (اوکی)، خوب بود ولی الان نه',
        pronunciation: 'ke-THUG, CHĀN ZEIN bas mō HES-sa',
        pattern: 'تأييد + تباين (بس)',
        vocabulary: [
          { word: 'كذلگ', meaning: 'همین‌طور/اوکی', root: 'ذ ل ك', core: true },
        ],
      },
      {
        id: 'iq-a2-13-s7',
        ar: 'ما عندي سيارة بس عندي دراجة',
        fa: 'ماشین ندارم ولی موتور دارم',
        pronunciation: 'mĀ ‘ind-ay say-yĀ-ra bas ‘ind-ay dar-RĀ-gha',
        pattern: 'ما عندي + اسم + بس + عندي',
        vocabulary: [
          { word: 'دراجة', meaning: 'موتورسیکلت/دوچرخه', root: 'د ر ج', core: true },
        ],
      },
      {
        id: 'iq-a2-13-s8',
        ar: 'هاي مو شغلتي، شغلتي هذي',
        fa: 'آن کار من نیست؛ کار من اینه',
        pronunciation: 'HA-i mō SHUG-li-ti, SHUG-li-ti HA-thi',
        pattern: 'مو + نقش + شغلتي + هذا',
        vocabulary: [
          { word: 'شغلتي', meaning: 'کار من / وظیفهٔ من', root: 'ش غ ل', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'الأستاذ عباس', ar: 'ما فهمت؟', fa: 'نفهمیدی؟', pronunciation: 'mĀ FIH-imt?' },
      { speaker: 'learner', ar: 'ما فهمت اللي قلت.', fa: 'نفهمیدم چی گفتی.', pronunciation: 'mĀ FIH-imt IL-li GILT' },
      { speaker: 'partner', name: 'الأستاذ عباس', ar: 'اللي يريد يروح يروح.', fa: 'هر کی می‌خواد بره، بره.', pronunciation: 'IL-li yrĪD y-RŪḥ y-RŪḥ' },
      { speaker: 'learner', ar: 'آه، فهمت هسه.', fa: 'آه؛ الان فهمیدم.', pronunciation: 'ĀH, FIH-imt HES-sa' },
    ],
    checks: [
      { id: 'iq-a2-13-c1', skill: 'grammar', prompt: 'نفی «دارم» در عراقی کدام است؟', options: ['مو عندي', 'ما عندي', 'لا عندي', 'بس عندي'], answers: ['مو عندي'], explanation: 'نفی «عندي» (مالکیت داشتن) با «مو» می‌آید — یعنی «ندارم»؛ «ما عندي» هم شنیده می‌شود ولی «مو عندي» رایج‌تر است.' },
      { id: 'iq-a2-13-c2', skill: 'reading', prompt: '«اللي يريد يروح يروح» یعنی؟', options: ['هر کی می‌خواد بره، بره', 'هر کی می‌خواد بیاد، بیاد', 'رفتن برای کسی ممنوع است', 'فقط تو می‌توانی بروی'], answers: ['هر کی می‌خواد بره، بره'], explanation: '«اللي» = کسی که.' },
      { id: 'iq-a2-13-c3', skill: 'writing', prompt: '«دخترهای بلند» (جمع) به عراقی کدام است؟', options: ['بنات طوال', 'بنت طويلة', 'بنات طويلة', 'بنت طوال'], answers: ['بنات طوال'], explanation: 'جمع مکسر صفت «طوال».' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۱۴ (A2): جمع‌بندی جامع مهارت‌های A2 — کپستن
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-a2-14-a2-extended-conversations-capstone',
    levelId: 2,
    order: 14,
    section: 'fluency',
    unitId: 'iq-a2-u4',
    unitTitle: 'بخش ۴: زندگی اجتماعی و تثبیت',
    unitTitleAr: 'الحياة الاجتماعية وتثبيت A2',
    title: 'جمع‌بندی A2',
    subtitle: 'همهٔ آنچه تا اینجا آموخته‌ایم — در یک سفر کامل',
    situation: 'یک سفر کامل به کربلا و نجف: از حرکت تا برگشت — همهٔ مهارت‌های A2 را در یک سناریوی طولانی به کار می‌برید.',
    teachingFa:
      'هدف: یعنی A2 موفق: همهٔ مباحث A2 را در یک گفت‌وگوی چندمرحله‌ای از لحظهٔ تصمیم‌گیری سفر تا بازگشت اجرا کنید.\n' +
      'موفقیت در این درس یعنی آمادگی برای B1.',
    durationMinutes: 10,
    sentences: [
      {
        id: 'iq-a2-14-s1',
        ar: 'قررت أسافر لكربلاء الشهر الجاي',
        fa: 'تصمیم گرفتم ماه آینده به کربلا سفر کنم',
        pronunciation: 'qa-RAR-it a-SA-fir li-kar-bi-LĀ ish-shah-ir il-JĀ-yi',
        pattern: 'قررت + مضارع + مقصد',
        vocabulary: [
          { word: 'قررت', meaning: 'تصمیم گرفتم', root: 'ق ر ر', core: true },
          { word: 'الشهر الجاي', meaning: 'ماه آینده', root: 'ش هـ ر', core: true },
        ],
      },
      {
        id: 'iq-a2-14-s2',
        ar: 'حجزت غرفة لشخصين بالمبيت والفطور مشمول',
        fa: 'اتاق دونفره رزرو کردم با اسکان و صبحانهٔ شامل',
        pronunciation: 'ḥa-JAZ-it GHUR-fa li-shakh-ṢEÍN bil-ma-BEIT wil-fu-ṬŌR mash-MŌL',
        pattern: 'ماضي + مفعول + صفة',
        vocabulary: [
          { word: 'حجزت', meaning: 'رزرو کردم', root: 'ح ج ز', core: true },
        ],
      },
      {
        id: 'iq-a2-14-s3',
        ar: 'راحين على شلمجة بكرة الصبح',
        fa: 'فردا صبح به شلمچه می‌رویم',
        pronunciation: 'RĀ-ḤEEN ‘a-la shal-ma-CHE bu-KĒR ṣ-ṢIB-iḥ',
        pattern: 'راح + جمع + مكان + زمان',
        vocabulary: [
          { word: 'راحين', meaning: '(جمع) می‌رویم/در راه رفتن', root: 'ر و ح', core: true },
        ],
      },
      {
        id: 'iq-a2-14-s4',
        ar: 'الطريق طويل بس حلو',
        fa: 'راه طولانی ولی دیدنی است',
        pronunciation: 'iṭ-ṬA-reeq ṭa-WEEL bas ḤIL-wi',
        pattern: 'اسم + صفة + بس + صفة',
        vocabulary: [
          { word: 'طويل', meaning: 'طولانی', root: 'ط و ل', core: true },
        ],
      },
      {
        id: 'iq-a2-14-s5',
        ar: 'وصلنا كربلاء الساعة خمسة المغرب',
        fa: 'ساعت پنج مغرب به کربلا رسیدیم',
        pronunciation: 'wa-ṣIL-na kar-bi-LĀ is-SĀ-ʿa ḳHAM-sa l-magh-RIB',
        pattern: 'ماضي + مكان + زمان',
        vocabulary: [
          { word: 'وصلنا', meaning: 'رسیدیم', root: 'و ص ل', core: true },
        ],
      },
      {
        id: 'iq-a2-14-s6',
        ar: 'رحت للحرم بعدين أكلت چدری',
        fa: 'رفتم حرم و بعدش چدری خوردم',
        pronunciation: 'RIḤ lil-ḤA-ram baʿ-DEIN a-kalt CHAD-ri',
        pattern: 'ماضي + بعدين + ماضي',
        vocabulary: [
          { word: 'بعدين', meaning: 'بعدش', root: 'ب ع د', core: true },
        ],
      },
      {
        id: 'iq-a2-14-s7',
        ar: 'هذي أحلى رحلة لي بهذي السنة',
        fa: 'این بهترین سفر من امسال بود',
        pronunciation: 'HA-thi aḥ-la RIḤ-la li-AY bi-HA-thi s-sa-NA',
        pattern: 'هذا + أفعل تفضيل + إضافة',
        vocabulary: [
          { word: 'أحلى', meaning: 'بهترین/دیدنی‌ترین', root: 'ح ل و', core: true },
          { word: 'رحلة', meaning: 'سفر', root: 'ر ح ل', core: true },
        ],
      },
      {
        id: 'iq-a2-14-s8',
        ar: 'أكيد راح أرجع السنة الجاية',
        fa: 'حتماً سال آینده برمی‌گردم',
        pronunciation: 'a-KEED RAḤ ar-jaʿ is-sa-NA il-JĀ-ya',
        pattern: 'تأكيد + راح + مضارع + زمان',
        vocabulary: [
          { word: 'السنة الجاية', meaning: 'سال آینده', root: 'س ن و', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'الجار في الغرفة', ar: 'قررت تسافر لو لا؟', fa: 'تصمیم گرفتی سفر کنی یا نه؟', pronunciation: 'gar-RART ti-SĀ-fir LAW LĀ?' },
      { speaker: 'learner', ar: 'قررت أسافر لكربلاء الشهر الجاي.', fa: 'تصمیم گرفتم ماه آینده به کربلا سفر کنم.', pronunciation: 'gar-RART A-SĀ-fir li-KAR-ba-LĀ ish-SHAH-rib il-JĀ-y' },
      { speaker: 'partner', name: 'الجار في الغرفة', ar: 'حجزت وين؟', fa: 'کجا رزرو کردی؟', pronunciation: 'ḤA-jazt WEIN?' },
      { speaker: 'learner', ar: 'حجزت بالمبيت والفطور مشمول.', fa: 'با هتل و صبحانهٔ شامل رزرو کردم.', pronunciation: 'ḤA-jazt bil-MA-bēt wil-fu-ṬŌR mash-MŌL' },
      { speaker: 'partner', name: 'الجار في الغرفة', ar: 'أكيد راح تكون رحلة حلوة.', fa: 'حتماً سفر خوبی خواهد بود.', pronunciation: 'a-KĪD RĀḥ ti-KŪn RIḤ-la ḤIL-wa' },
      { speaker: 'learner', ar: 'أكيد!', fa: 'حتماً!', pronunciation: 'a-KĪD!' },
    ],
    checks: [
      { id: 'iq-a2-14-c1', skill: 'reading', prompt: '«قررت أسافر لكربلاء» یعنی؟', options: ['تصمیم گرفتم به کربلا سفر کنم', 'کربلا را دوست دارم', 'سفر به کربلا را دوست ندارم', 'اکنون در کربلا هستم'], answers: ['تصمیم گرفتم به کربلا سفر کنم'], explanation: '«قررت» = تصمیم گرفتم.' },
      { id: 'iq-a2-14-c2', skill: 'listening', prompt: '«راحين على شلمجة» یعنی؟', options: ['می‌رویم به شلمچه', 'از شلمچه می‌آییم', 'شلمچه را دوست داریم', 'نزدیک شلمچه هستیم'], answers: ['می‌رویم به شلمچه'], explanation: '«راحين» = (جمع) می‌رویم.' },
      { id: 'iq-a2-14-c3', skill: 'grammar', prompt: '«حتما سال آینده برمی‌گردم» به عراقی کدام است؟', options: ['أكيد راح أرجع السنة الجاية', 'أكيد رجعت السنة الجاية', 'أكيد راجع اليوم', 'أكيد راح أرجع البارحة'], answers: ['أكيد راح أرجع السنة الجاية'], explanation: '«السنة الجاية» = سال آینده.' },
      { id: 'iq-a2-14-c4', skill: 'writing', prompt: '«رزرو کردم» به عراقی کدام است؟', options: ['حجزت', 'وصلت', 'قررت', 'رحت'], answers: ['حجزت'], explanation: '«حجزت» = رزرو کردم.' },
    ],
  },
];
