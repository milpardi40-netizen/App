import type { IraqiLesson } from './content';

/**
 * Iraqi (Baghdadi) A2 — Part 1 (Lessons 01 to 07)
 * Lifestyle & habits -> past experiences -> future plans -> travel & hotels ->
 * city transport & directions -> health & doctor -> work & office.
 */
export const IRAQI_A2_PART1: IraqiLesson[] = [
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۱ (A2): سبک زندگی، عادت‌ها و قیدهای تکرار
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-a2-01-lifestyle-habits-frequency',
    levelId: 2,
    order: 1,
    section: 'everyday',
    unitId: 'iq-a2-u1',
    unitTitle: 'بخش ۱: زمان‌ها در زندگی روزمره',
    unitTitleAr: 'الزمان والعادات',
    title: 'سبک زندگی، عادت‌ها و تکرار',
    subtitle: 'دايم، أحياناً، ما خالص و روتين الصباح',
    situation: 'هم‌خانهٔ خود را در مهمان‌خانهٔ نجف با روتین روزانه‌تان آشنا می‌کنید؛ چی می‌کنید و هر چقدر تکرار می‌شود.',
    teachingFa:
      'هدف: قیدهای تکرار را بکار ببرید: «دايم» (همیشه), «أحياناً» (گاهی), «أبداً» (هیچ‌وقت), «دائماً».\n' +
      'الگو: «دايم أگعد من الساعة ستة» (همیشه ساعت شش بیدار می‌شوم). «أبداً ما آكل» (هیچ‌وقت نمی‌خورم).',
    durationMinutes: 9,
    sentences: [
      {
        id: 'iq-a2-01-s1',
        ar: 'دايم أگعد من الساعة ستة',
        fa: 'همیشه ساعت شش بیدار می‌شوم',
        pronunciation: 'DĀ-yim a-G‘OD min is-SĀ-ʿa SIT-ta',
        pattern: 'دايم + مضارع',
        vocabulary: [
          { word: 'دايم', meaning: 'همیشه', root: 'د و م', core: true },
        ],
      },
      {
        id: 'iq-a2-01-s2',
        ar: 'أحياناً أشرب چاي الصبح',
        fa: 'گاهی صبح چای می‌خورم',
        pronunciation: 'aḥ-YĀ-nan ash-rib CHĀI ṣ-ṢIB-iḥ',
        pattern: 'أحياناً + مضارع',
        vocabulary: [
          { word: 'أحياناً', meaning: 'گاهی', root: 'ح ي ن', core: true },
        ],
      },
      {
        id: 'iq-a2-01-s3',
        ar: 'أبداً ما أحب الفطور',
        fa: 'هیچ‌وقت صبحانه را دوست ندارم',
        pronunciation: 'a-BA-dan mā a-ḥib il-fu-ṬŌR',
        pattern: 'أبداً + نفي',
        vocabulary: [
          { word: 'أبداً', meaning: 'هیچ‌وقت', root: 'ء ب د', core: true },
        ],
      },
      {
        id: 'iq-a2-01-s4',
        ar: 'أغلب الأيام أروح السوق الصبح',
        fa: 'بیشتر روزها صبح بازار می‌روم',
        pronunciation: 'akh-LAB il-ay-YĀM a-rooḥ is-SOOQ ṣ-ṢIB-iḥ',
        pattern: 'أغلب + اسم جمع',
        vocabulary: [
          { word: 'أغلب', meaning: 'بیشتر/اغلب', root: 'غ ل ب', core: true },
        ],
      },
      {
        id: 'iq-a2-01-s5',
        ar: 'أحياناً أگعد على المقهى',
        fa: 'گاهی به قهوه‌خانه می‌روم',
        pronunciation: 'aḥ-YĀ-nan a-G‘OD ‘al-MAQ-HA',
        pattern: 'أحياناً + مكان',
        vocabulary: [
          { word: 'المقهى', meaning: 'قهوه‌خانه', root: 'ق هـ و', core: true },
        ],
      },
      {
        id: 'iq-a2-01-s6',
        ar: 'بالليل أقرأ أو أمشي',
        fa: 'شب‌ها کتاب می‌خوانم یا قدم می‌زنم',
        pronunciation: 'bil-LEIL aq-RA AW am-SHI',
        pattern: 'بالليل + مضارع + أو + مضارع',
        vocabulary: [
          { word: 'أقرأ', meaning: 'می‌خوانم', root: 'ق ر ء', core: true },
          { word: 'أمشي', meaning: 'قدم می‌زنم', root: 'م ش ي', core: true },
        ],
      },
      {
        id: 'iq-a2-01-s7',
        ar: 'يوم الجمعة خاصة ما أشتنغل',
        fa: 'روز جمعه اصلاً کار نمی‌کنم',
        pronunciation: 'yōm il-JUM-ʿa ḳHĀ-ṣṣa-tan mā ash-TA-ghil',
        pattern: 'ظرف مخصص + نفي',
        vocabulary: [
          { word: 'خاصة', meaning: 'اصلاً/به‌ویژه', root: 'خ ص ص', core: true },
        ],
      },
      {
        id: 'iq-a2-01-s8',
        ar: 'هذا روتيني كل يوم',
        fa: 'این برنامهٔ روزانهٔ من است',
        pronunciation: 'HA-tha ROO-ti-ni kull yōm',
        pattern: 'هذا + اسمي + كل يوم',
        vocabulary: [
          { word: 'روتيني', meaning: 'برنامهٔ روزانه‌ام', root: 'ر و ت', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'الصديق العراقي', ar: 'شنو روتينك كل صباح؟', fa: 'برنامه‌ات هر صبح چیه؟', pronunciation: 'SHI-nu rū-TĪ-nak kul ṣa-BĀḥ?' },
      { speaker: 'learner', ar: 'دايم أگعد من الساعة ستة وأشرب چاي.', fa: 'همیشه ساعت شش بیدار می‌شوم و چای می‌خورم.', pronunciation: 'DĀ-yim a-GʿOD min is-SĀ-ʿa SIT-ta w ASH-rab CHĀ-y' },
      { speaker: 'partner', name: 'الصديق العراقي', ar: 'وبالجمعة؟', fa: 'و روز جمعه؟', pronunciation: 'w bil-JUM-ʿa?' },
      { speaker: 'learner', ar: 'يوم الجمعة خاصة ما أشتنغل.', fa: 'روز جمعه اصلاً کار نمی‌کنم.', pronunciation: 'YŌM il-JUM-ʿa KHĀṣ-ṣa mĀ ash-TIN-ghil' },
      { speaker: 'partner', name: 'الصديق العراقي', ar: 'هذا حياة طيبة!', fa: 'چه زندگی خوبی!', pronunciation: 'HA-tha ha-YĀ TAY-bi!' },
    ],
    checks: [
      { id: 'iq-a2-01-c1', skill: 'reading', prompt: '«دايم» یعنی چه؟', options: ['همیشه', 'گاهی', 'هیچ‌وقت', 'اغلب'], answers: ['همیشه'], explanation: '«دايم» = همیشه.' },
      { id: 'iq-a2-01-c2', skill: 'listening', prompt: '«أبداً ما أحب الفطور» یعنی؟', options: ['هیچ‌وقت صبحانه را دوست ندارم', 'همیشه صبحانه می‌خورم', 'امروز صبحانه نمی‌خورم', 'گاهی صبحانه می‌خورم'], answers: ['هیچ‌وقت صبحانه را دوست ندارم'], explanation: '«أبداً» + نفی = هیچ‌وقت.' },
      { id: 'iq-a2-01-c3', skill: 'grammar', prompt: 'قید «گاهی» به عراقی کدام است؟', options: ['أحياناً', 'دايم', 'أبداً', 'خاصة'], answers: ['أحياناً'], explanation: '«أحياناً» = گاهی.' },
      { id: 'iq-a2-01-c4', skill: 'writing', prompt: 'برای «هیچ‌وقت صبحانه را دوست ندارم» جملهٔ همین درس را به عراقی بنویس.', answers: ['أبداً ما أحب الفطور'], explanation: 'أبداً ما أحب الفطور — هیچ‌وقت صبحانه را دوست ندارم' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۲ (A2): روایت تجربه‌ها و اتفاقات گذشته — داستان‌گویی
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-a2-02-past-experiences-storytelling',
    levelId: 2,
    order: 2,
    section: 'everyday',
    unitId: 'iq-a2-u1',
    unitTitle: 'بخش ۱: زمان‌ها در زندگی روزمره',
    unitTitleAr: 'الزمان والعادات',
    title: 'روایت تجربه‌ها و داستان‌گویی',
    subtitle: 'أول مرة زرت…، شلفت، قلت و چان',
    situation: 'شب مهمانی بغدادی: خاطرات سفر زیارتی خود را با مردم محلی به اشتراک می‌گذارید.',
    teachingFa:
      'هدف: یک روایت کوتاه پيوسته بسازید: شروع («أول مرة زرت…»)، میانه («بعدين…»)، پایان («بالنهاية…» / «چان ممتع وايد»).\n' +
      'نکتهٔ بغدادی: «چان» همه‌ٔ شخص‌ها را می‌گیرد؛ «قلت» = گفتم؛ «شفت» = دیدم. «ممتع وايد» = خیلی جالب.',
    durationMinutes: 9,
    sentences: [
      {
        id: 'iq-a2-02-s1',
        ar: 'أول مرة زرت كربلاء چان عمري ٢٠ سنة',
        fa: 'اولین بار که کربلا رفتم بیست ساله بودم',
        pronunciation: 'a-wal MAR-ra ZI-rit kar-bi-LĀ CHĀN ‘OM-ri ‘ISH-rin SA-na',
        pattern: 'أول مرة + ماضي (زرت) + چان',
        vocabulary: [
          { word: 'زرت', meaning: 'رفتم (دیدار کردم)', root: 'ز و ر', core: true },
        ],
      },
      {
        id: 'iq-a2-02-s2',
        ar: 'وصلنا بالباص الصبح',
        fa: 'صبح با اتوبوس رسیدیم',
        pronunciation: 'wa-ṣIL-na bil-BĀṢ ṣ-ṢIB-iḥ',
        pattern: 'ماضي (وصلنا) جمع',
        vocabulary: [
          { word: 'وصلنا', meaning: 'رسیدیم', root: 'و ص ل', core: true },
        ],
      },
      {
        id: 'iq-a2-02-s3',
        ar: 'بعدين رحنا للحرم مع بعض',
        fa: 'بعدش باهم به حرم رفتیم',
        pronunciation: 'baʿ-DEIN RIḤ-na lil-ḤA-ram maʿ BAʿḍ',
        pattern: 'بعدين (بعد ذلك) + ماضي',
        vocabulary: [
          { word: 'رحنا', meaning: 'رفتیم', root: 'ر و ح', core: true },
          { word: 'مع بعض', meaning: 'باهم', root: 'ب ع ض', core: true },
        ],
      },
      {
        id: 'iq-a2-02-s4',
        ar: 'شفت الناس تصلي بالحرم',
        fa: 'مردم را دیدم که در حرم نماز می‌خواندند',
        pronunciation: 'SHIFT an-NĀS ta-ṢIL-li bil-ḤA-ram',
        pattern: 'شفت + جملة فعلية',
        vocabulary: [
          { word: 'الناس', meaning: 'مردم', root: 'ء ن س', core: true },
          { word: 'تصلي', meaning: 'نماز می‌خوانند', root: 'ص ل ي', core: true },
        ],
      },
      {
        id: 'iq-a2-02-s5',
        ar: 'قلت له: هذا أول زيارة إلي',
        fa: 'به او گفتم: این اولین زیارتم است',
        pronunciation: 'GILT la-L: HA-tha a-wal zi-yĀ-ra li-AY',
        pattern: 'قلت + له + مضمون',
        vocabulary: [
          { word: 'قلت', meaning: 'گفتم', root: 'ق و ل', core: true },
        ],
      },
      {
        id: 'iq-a2-02-s6',
        ar: 'الصبر حلو واليوم جميل',
        fa: 'صبر شیرینه و روز زیبا است',
        pronunciation: 'iṣ-ṣab-ir ḥil-wi wil-yōm ja-MĪL',
        pattern: 'جملة اسمية موصولة بواو',
        vocabulary: [
          { word: 'صبر', meaning: 'صبر', root: 'ص ب ر', core: true },
          { word: 'جميل', meaning: 'زیبا', root: 'ج م ل', core: true },
        ],
      },
      {
        id: 'iq-a2-02-s7',
        ar: 'بالنهاية خلصت الزيارة وفرحنا',
        fa: 'بالاخره زیارت تمام شد و خوشحال شدیم',
        pronunciation: 'bil-nah-Ā-ya KULL-ṣat iz-zi-yĀ-ra wi FAR-ḥa-na',
        pattern: 'بالنهاية + ماضي',
        vocabulary: [
          { word: 'بالنهاية', meaning: 'در نهایت/بالاخره', root: 'ن هـ ي', core: true },
        ],
      },
      {
        id: 'iq-a2-02-s8',
        ar: 'چان يوم ممتع وايد',
        fa: 'روز خیلی جالبی بود',
        pronunciation: 'CHĀN yōm MUM-tiʿ WĀ-yid',
        pattern: 'چان + اسم + صفة',
        vocabulary: [
          { word: 'ممتع', meaning: 'جالب/لذت‌بخش', root: 'م ت ع', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'المضيف', ar: 'أول مرة تزور العراق؟', fa: 'اولین بارت است که عراق می‌روی؟', pronunciation: 'AW-wal MAR-ra tZŪR il-ʿI-RĀQ?' },
      { speaker: 'learner', ar: 'لا، زرت النجف من سنتين.', fa: 'نه، دو سال پیش نجف رفتم.', pronunciation: 'LĀ, ZURT in-NA-jaf min sa-NĒ-tēn' },
      { speaker: 'partner', name: 'المضيف', ar: 'وشنو شفت؟', fa: 'و چی دیدی؟', pronunciation: 'w SHI-nu SHIFT?' },
      { speaker: 'learner', ar: 'شفت المرقد وأكلت چدری هناك.', fa: 'حرم را دیدم و آنجا چدری خوردم.', pronunciation: 'SHIFT il-MAR-gad w Ā-kalt CHA-dri HNĀK' },
      { speaker: 'partner', name: 'المضيف', ar: 'چان ممتع؟', fa: 'جالب بود؟', pronunciation: 'CHĀN MUM-tiʿ?' },
    ],
    checks: [
      { id: 'iq-a2-02-c1', skill: 'reading', prompt: '«أول مرة زرت كربلاء» یعنی؟', options: ['اولین بار کربلا رفتم', 'آخرین بار کربلا رفتم', 'کربلا را دوست دارم', 'هیچ‌وقت به کربلا نرفتم'], answers: ['اولین بار کربلا رفتم'], explanation: '«أول مرة» = اولین بار؛ «زرت» = رفتم.' },
      { id: 'iq-a2-02-c2', skill: 'listening', prompt: '«چان يوم ممتع وايد» یعنی؟', options: ['روز خیلی جالبی بود', 'روز خسته‌کننده‌ای بود', 'روز طولانی‌ای بود', 'روز ترسناکی بود'], answers: ['روز خیلی جالبی بود'], explanation: '«ممتع» = جالب؛ «وايد» = خیلی.' },
      { id: 'iq-a2-02-c3', skill: 'grammar', prompt: '«رسیدیم» به عراقی کدام است؟', options: ['وصلنا', 'رحنا', 'قلت', 'شفت'], answers: ['وصلنا'], explanation: 'ماضی «وصلنا» = رسیدیم.' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۳ (A2): برنامه‌های آینده، دعوت دوست و هماهنگی — «راح»
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-a2-03-future-plans-invitations',
    levelId: 2,
    order: 3,
    section: 'everyday',
    unitId: 'iq-a2-u1',
    unitTitle: 'بخش ۱: زمان‌ها در زندگی روزمره',
    unitTitleAr: 'الزمان والعادات',
    title: 'برنامه‌های آینده و دعوت',
    subtitle: 'راح نروح، باچر نشوفك و تحب تروح وياي',
    situation: 'برنامهٔ گردش آخر هفته با دوست عراقی: به کربلا یا بازار، چه ساعتی و با چه وسیله‌ای.',
    teachingFa:
      'هدف: آینده را با «راح + مضارع» یا «با + مضارع» بیان کنید: «راح أروح» (خواهم رفت), «باچر نشوفك» (فردا می‌بینمت).\n' +
      'تفاوت ظریف: «راح» با فعل مضارع آینده قطعی‌تر است؛ «بـ» سبک‌تر است: «باخ»؟ نه. «با أروح»؟ اشتباه رایج «با أروح» نیست — شکل بغدادی همان «باچر + فعل» یا «راح + فعل» است.',
    durationMinutes: 9,
    sentences: [
      {
        id: 'iq-a2-03-s1',
        ar: 'راح نروح كربلاء باچر',
        fa: 'فردا به کربلا می‌رویم',
        pronunciation: 'RAḤ N-rooḥ kar-bi-LĀ BĀ-cher',
        pattern: 'راح + مضارع (آینده)',
        vocabulary: [
          { word: 'راح', meaning: 'خواهد (علامت آینده)', root: 'ر و ح', core: true },
          { word: 'باچر', meaning: 'فردا', root: 'ب ك ر', core: true },
        ],
      },
      {
        id: 'iq-a2-03-s2',
        ar: 'تگدر تجي وياي؟',
        fa: 'می‌توانی با من بیایی؟',
        pronunciation: 'ti-GDAR ti-JI wa-YĀI?',
        pattern: 'تگدر + مضارع',
        vocabulary: [
          { word: 'تگدر', meaning: 'می‌توانی', root: 'ق د ر', core: true },
        ],
      },
      {
        id: 'iq-a2-03-s3',
        ar: 'باص الخطوط يطلع الساعة خمسة',
        fa: 'اتوبوس خطوط ساعت پنج حرکت می‌کند',
        pronunciation: 'BĀṢ il-KHU-ṭooṭ yiṭ-LAʿ is-SĀ-ʿa ḲHAM-sa',
        pattern: 'وسيلة + موعد',
        vocabulary: [
          { word: 'الخطوط', meaning: 'اتوبوس‌های بین‌شهری', root: 'خ ط ط', core: true },
        ],
      },
      {
        id: 'iq-a2-03-s4',
        ar: 'تحب نشوف بعض بكرة بالمقهى؟',
        fa: 'فردا در قهوه‌خانه همدیگر را ببینیم؟',
        pronunciation: 'ti-ḤIB na-SHOO-fa BAʿḍ bu-KĒR bil-MAQ-HA?',
        pattern: 'تحب + مضارع + وياي',
        vocabulary: [
          { word: 'نشوف بعض', meaning: 'همدیگر را ببینیم', root: 'ش و ف', core: true },
        ],
      },
      {
        id: 'iq-a2-03-s5',
        ar: 'إذا صار شي، أگللك',
        fa: 'اگر اتفاقی افتاد، بهت می‌گویم',
        pronunciation: 'I-tha ṢĀR SHI, a-GUL-lak',
        pattern: 'إذا + شرط + نتيجة',
        vocabulary: [
          { word: 'إذا', meaning: 'اگر', root: 'ء ذ ا', core: true },
          { word: 'أگللك', meaning: 'بهت می‌گویم', root: 'ق و ل', core: true },
        ],
      },
      {
        id: 'iq-a2-03-s6',
        ar: 'ما أگدر الصبح، عندي شغل',
        fa: 'صبح نمی‌توانم، سر کارم',
        pronunciation: 'mĀ AG-dar iṣ-ṢIB-iḥ, ‘ind-AY SHUG-il',
        pattern: 'اعتذار + سبب',
        vocabulary: [
          { word: 'عندي شغل', meaning: 'سر کارم/کاری دارم', root: 'ش غ ل', core: true },
        ],
      },
      {
        id: 'iq-a2-03-s7',
        ar: 'متى نوصل؟',
        fa: 'کی می‌رسیم؟',
        pronunciation: 'MA-ta N-aw-ṢIL?',
        pattern: 'متى + مضارع جمع',
        vocabulary: [
          { word: 'متى', meaning: 'کی', root: 'م ت ي', core: true },
        ],
      },
      {
        id: 'iq-a2-03-s8',
        ar: 'إن شاء الله نشوفكم باچر',
        fa: 'ان‌شاءالله فردا می‌بینمتان',
        pronunciation: 'in SHĀ ALLĀH na-SHOO-kum BĀ-cher',
        pattern: 'نية + مضارع',
        vocabulary: [
          { word: 'إن شاء الله', meaning: 'ان‌شاءالله', root: 'ش ي ء', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'العم خليل', ar: 'راح نروح السوق باچر؟', fa: 'فردا می‌رویم بازار؟', pronunciation: 'RĀḥ ni-RŪḥ is-SŪG BĀ-chir?' },
      { speaker: 'learner', ar: 'إي، نشوف بعض الساعة تسعة الصبح؟', fa: 'بله؛ ساعت نُه صبح همدیگر را ببینیم؟', pronunciation: 'Ē, ni-SHŪF BA-ʿaḍ is-SĀ-ʿa TIS-ʿa iṣ-ṣU-buḥ?' },
      { speaker: 'partner', name: 'العم خليل', ar: 'ما أگدر الصبح، عندي شغل.', fa: 'صبح نمی‌توانم، سر کارم.', pronunciation: 'mĀ A-gdir iṣ-ṣU-buḥ, ʿIN-di SHUGH-il' },
      { speaker: 'learner', ar: 'إذا صار شي، أگللك.', fa: 'اگر اتفاقی افتاد، بهت می‌گویم.', pronunciation: 'I-dha ṢĀR SHI, a-GUL-lak' },
      { speaker: 'partner', name: 'العم خليل', ar: 'زين، ماشي.', fa: 'خوبه، اوکی.', pronunciation: 'ZĒN, MĀ-shi' },
    ],
    checks: [
      { id: 'iq-a2-03-c1', skill: 'grammar', prompt: 'علامت آینده در عراقی کدام است؟', options: ['راح', 'كان', 'ما', 'هل'], answers: ['راح'], explanation: '«راح» + مضارع = آینده.' },
      { id: 'iq-a2-03-c2', skill: 'listening', prompt: '«راح نروح كربلاء باچر» یعنی؟', options: ['فردا به کربلا می‌رویم', 'دیروز به کربلا رفتیم', 'هر روز به کربلا می‌رویم', 'کربلا را دوست دارم'], answers: ['فردا به کربلا می‌رویم'], explanation: '«راح» آینده + «باچر» = فردا.' },
      { id: 'iq-a2-03-c3', skill: 'reading', prompt: '«إذا صار شي، أگللك» یعنی؟', options: ['اگر اتفاقی افتاد، بهت می‌گویم', 'حتماً بهت می‌گویم', 'هرگز بهت نمی‌گویم', 'دیروز بهت گفتم'], answers: ['اگر اتفاقی افتاد، بهت می‌گویم'], explanation: '«إذا» = اگر.' },
      { id: 'iq-a2-03-c4', skill: 'writing', prompt: 'برای «اتوبوس خطوط ساعت پنج حرکت می‌کند» جملهٔ همین درس را به عراقی بنویس.', answers: ['باص الخطوط يطلع الساعة خمسة'], explanation: 'باص الخطوط يطلع الساعة خمسة — اتوبوس خطوط ساعت پنج حرکت می‌کند' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۴ (A2): سفر و گردشگری؛ رزرو هتل
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-a2-04-travel-tourism-hotel',
    levelId: 2,
    order: 4,
    section: 'everyday',
    unitId: 'iq-a2-u2',
    unitTitle: 'بخش ۲: سفر و سلامت',
    unitTitleAr: 'السفر والصحة',
    title: 'سفر و گردشگری؛ رزرو هتل',
    subtitle: 'أريد غرفة لشخصين، چم للمبيت و الإفطار',
    situation: 'رسیدن به هتل کربلا: اتاق رزرو می‌کنید، درخواست تخت اضافه می‌دهید و دربارهٔ صبحانه می‌پرسید.',
    teachingFa:
      'هدف: گفت‌وگوی کامل رزرو: نوع اتاق («غرفة لشخصين»), تعداد شب («ثلاثة ليالي»), قیمت و صبحانه («الإفطار وين؟»).\n' +
      'نکته‌های بغدادی: «غرفة» اتاق؛ «مفردة/مزدوجة» یک‌نفره/دونفره؛ «لليلة» برای یک شب؛ «مبيت وفطور» = overnight و صبحانه (اصطلاح رایج هتل‌های عتبات).',
    durationMinutes: 9,
    sentences: [
      {
        id: 'iq-a2-04-s1',
        ar: 'أريد غرفة لشخصين',
        fa: 'یک اتاق دونفره می‌خواهم',
        pronunciation: 'a-RID GHUR-fa li-shakh-ṢEÍN',
        pattern: 'أريد + غرفة + لعدد',
        vocabulary: [
          { word: 'غرفة', meaning: 'اتاق', root: 'غ ر ف', core: true },
          { word: 'شخصين', meaning: 'دو نفر', root: 'ش خ ص', core: true },
        ],
      },
      {
        id: 'iq-a2-04-s2',
        ar: 'كم ليلة؟',
        fa: 'چند شب؟',
        pronunciation: 'kam LEI-la?',
        pattern: 'سؤال مدة الإقامة',
        vocabulary: [
          { word: 'كم ليلة', meaning: 'چند شب', root: 'ل ي ل', core: true },
        ],
      },
      {
        id: 'iq-a2-04-s3',
        ar: 'ثلاثة ليالي أو أربعة',
        fa: 'سه شب یا چهار شب',
        pronunciation: 'tha-LĀ-that la-YĀ-li AW AR-ba-ʿa',
        pattern: 'عدد + ليالي',
        vocabulary: [
          { word: 'ثلاثة ليالي', meaning: 'سه شب', root: 'ل ي ل', core: true },
        ],
      },
      {
        id: 'iq-a2-04-s4',
        ar: 'الإفطار وين؟',
        fa: 'صبحانه کجاست؟',
        pronunciation: 'il-if-ṬĀR WEIN?',
        pattern: 'وين + اسم',
        vocabulary: [
          { word: 'الإفطار', meaning: 'صبحانه', root: 'ف ط ر', core: true },
        ],
      },
      {
        id: 'iq-a2-04-s5',
        ar: 'المبيت والفطور مشمول؟',
        fa: 'شب‌ماندن و صبحانه شامل است؟',
        pronunciation: 'il-ma-BEIT wil-fu-ṬŌR mash-MŌL?',
        pattern: 'مصطلح فندقي',
        vocabulary: [
          { word: 'المبيت', meaning: 'شب‌ماندن/اسکان', root: 'ب ي ت', core: true },
          { word: 'مشمول', meaning: 'شامل شده', root: 'ش م ل', core: true },
        ],
      },
      {
        id: 'iq-a2-04-s6',
        ar: 'يمكن غرفة تطل على الحرم؟',
        fa: 'می‌شود اتاقی رو به حرم باشد؟',
        pronunciation: 'YIM-kin GHUR-fa ta-ṬUL ʿal-ḤA-ram?',
        pattern: 'يمكن (ممكن) + جملة',
        vocabulary: [
          { word: 'يمكن', meaning: 'می‌شود/شاید', root: 'م ك ن', core: true },
          { word: 'تطل', meaning: 'مشرف/مطل است', root: 'ط ل ل', core: true },
        ],
      },
      {
        id: 'iq-a2-04-s7',
        ar: 'أكيد، هذا السعر مشمول للليل',
        fa: 'بله، این قیمت برای هر شب است',
        pronunciation: 'a-KEED, HA-tha s-siʿ-ir mash-MŌL lil-LEIL',
        pattern: 'تأكيد + توضيح سعر',
        vocabulary: [
          { word: 'السعر', meaning: 'قیمت', root: 'س ع ر', core: true },
        ],
      },
      {
        id: 'iq-a2-04-s8',
        ar: 'أوكيه، نبدي التسجيل؟',
        fa: 'باشه، ثبت‌نام را شروع کنیم؟',
        pronunciation: 'o-KEI, N-ib-di t-tas-JEEL?',
        pattern: 'طلب إنهاء الإجراء',
        vocabulary: [
          { word: 'التسجيل', meaning: 'ثبت‌نام/چک‌این', root: 'س ج ل', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'موظف الفندق', ar: 'أهلاً وسهلاً، تريد غرفة لشخص؟', fa: 'خوش آمدید؛ اتاق یک‌نفره می‌خواهید؟', pronunciation: 'AH-lan wa SAH-lan, trĪD GHUR-fa li-SHA-khiṣ?' },
      { speaker: 'learner', ar: 'لا، أريد غرفة لشخصين.', fa: 'نه، اتاق دونفره می‌خواهم.', pronunciation: 'LĀ, rĪD GHUR-fa li-shakh-ṣĒN' },
      { speaker: 'partner', name: 'موظف الفندق', ar: 'ثلاثة ليالي، الإفطار بالمطعم؟', fa: 'سه شب؛ صبحانه در رستوران؟', pronunciation: 'tha-LĀ-tha la-YĀ-li, il-if-ṬĀR bil-MAṭ-ʿam?' },
      { speaker: 'learner', ar: 'المبيت والفطور مشمول؟', fa: 'هتل و صبحانه شامل است؟', pronunciation: 'il-ma-BEIT wil-fu-ṬŌR mash-MŌL?' },
      { speaker: 'partner', name: 'موظف الفندق', ar: 'أكيد، هذا السعر مشمول.', fa: 'بله، این قیمت شامل است.', pronunciation: 'a-KĪD, HA-tha is-SA-ʿir mash-MŌL' },
    ],
    checks: [
      { id: 'iq-a2-04-c1', skill: 'reading', prompt: '«غرفة لشخصين» یعنی؟', options: ['اتاق دونفره', 'اتاق یک‌نفره', 'دو اتاق', 'اتاق بزرگ'], answers: ['اتاق دونفره'], explanation: '«لشخصين» = برای دو نفر.' },
      { id: 'iq-a2-04-c2', skill: 'listening', prompt: '«المبيت والفطور مشمول؟» یعنی؟', options: ['هتل و صبحانه شامل است؟', 'صبحانه شامل نیست؟', 'شامل نیست؟', 'با تخفیف است؟'], answers: ['هتل و صبحانه شامل است؟'], explanation: '«مشمول» = شامل شده.' },
      { id: 'iq-a2-04-c3', skill: 'grammar', prompt: '«اتاق» به عراقی کدام است؟', options: ['غرفة', 'بيت', 'باب', 'كنبه'], answers: ['غرفة'], explanation: '«غرفة» = اتاق.' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۵ (A2): تردد شهری؛ توضیح مسیر و راهنمایی دیگران
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-a2-05-city-transport-directions-guidance',
    levelId: 2,
    order: 5,
    section: 'everyday',
    unitId: 'iq-a2-u2',
    unitTitle: 'بخش ۲: سفر و سلامت',
    unitTitleAr: 'السفر والصحة',
    title: 'تردد در شهر؛ راهنمایی مسیر',
    subtitle: 'التكتك، الأتوبيس، الخط والتقاطع',
    situation: 'تردد با تاکسی و التكتك در خیابان‌های اصلی بغداد (الرشید، الأعظمیة)؛ مسیر را به راننده توضیح می‌دهید.',
    teachingFa:
      'هدف: وسیله‌های عراقی را بشناسید و مسیر را توضیح دهید: «التكتك» سه‌چرخه، «الأتوبيس» اتوبوس شهری، «التاكسي» تاکسی، «الخط» مسیر.\n' +
      'الگوی راهنمایی: «عاليمين» → «على طول» → «بعدين عليسار». «التقاطع» = تقاطع/چهارراه.',
    durationMinutes: 9,
    sentences: [
      {
        id: 'iq-a2-05-s1',
        ar: 'على طول من هون وبعدين عاليمين',
        fa: 'از اینجا مستقیم برو بعد سمت راست',
        pronunciation: 'ʿa-LĀ ṬŌL min hon w baʿ-DEIN ʿa-l-yi-MĪN',
        pattern: 'تعبير اتجاهي مركب',
        vocabulary: [
          { word: 'على طول', meaning: 'مستقیم', root: 'ط و ل', core: true },
          { word: 'عاليمين', meaning: 'سمت راست', root: 'ي م ن', core: true },
        ],
      },
      {
        id: 'iq-a2-05-s2',
        ar: 'التكتك يوصلنا بسرعة',
        fa: 'سه‌چرخه سریع ما را می‌برد',
        pronunciation: 'it-tak-tak yi-WAṢ-ṣil-na bi-SUR-ʿa',
        pattern: 'وسيلة + مضارع',
        vocabulary: [
          { word: 'التكتك', meaning: 'سه‌چرخهٔ محلی (اتو‌ریکشا)', root: 'ت ك ت', core: true },
        ],
      },
      {
        id: 'iq-a2-05-s3',
        ar: 'الأتوبيس يقف بالتقاطع',
        fa: 'اتوبوس شهری در چهارراه توقف می‌کند',
        pronunciation: 'il-u-TO-bis yi-qif bi-TA-qā-ṭiʿ',
        pattern: 'وسيلة + مكان',
        vocabulary: [
          { word: 'الأتوبيس', meaning: 'اتوبوس شهری', root: 'ت و ب', core: true },
          { word: 'التقاطع', meaning: 'چهارراه/تقاطع', root: 'ق ط ع', core: true },
        ],
      },
      {
        id: 'iq-a2-05-s4',
        ar: 'التاكسي غالي وايد؟',
        fa: 'تاکسی خیلی گرانه؟',
        pronunciation: 'it-tak-SEE GHĀ-li WĀ-yid?',
        pattern: 'وسيلة + صفة + وايد',
        vocabulary: [
          { word: 'غالي', meaning: 'گران', root: 'غ ل و', core: true },
        ],
      },
      {
        id: 'iq-a2-05-s5',
        ar: 'التكتك أرخص لو التاكسي',
        fa: 'سه‌چرخه ارزان‌تر است یا تاکسی؟',
        pronunciation: 'it-tak-tak ar-ḤAṢ LAW it-tak-SEE',
        pattern: 'خيار (أرخص لو)',
        vocabulary: [
          { word: 'أرخص', meaning: 'ارزان‌تر', root: 'ر خ ص', core: true },
        ],
      },
      {
        id: 'iq-a2-05-s6',
        ar: 'الخط الوحيد للحرم هو الباص ١٢',
        fa: 'تنها خطی که به حرم می‌رود اتوبوس ۱۲ است',
        pronunciation: 'il-ḲHAṬ il-wa-ḤEED lil-ḤA-ram HU-wa il-BĀṢ ITH-naʿ-ASH',
        pattern: 'تعريف + استثناء',
        vocabulary: [
          { word: 'الخط', meaning: 'خط/مسیر', root: 'خ ط ط', core: true },
          { word: 'الوحيد', meaning: 'تنها/یگانه', root: 'و ح د', core: true },
        ],
      },
      {
        id: 'iq-a2-05-s7',
        ar: 'أوصل للمكان بعدين عليسار',
        fa: 'به مکان می‌رسی بعدش سمت چپ',
        pronunciation: 'aw-ṢIL lil-ma-KĀN baʿ-DEIN ‘a-l-yi-SĀR',
        pattern: 'أوصل + بعدين + اتجاه',
        vocabulary: [
          { word: 'عليسار', meaning: 'سمت چپ', root: 'ي س ر', core: true },
        ],
      },
      {
        id: 'iq-a2-05-s8',
        ar: 'بعد التقاطع تلگاونه',
        fa: 'بعد از چهارراه آن را می‌بینید',
        pronunciation: 'baʿ-d i-TA-qā-ṭiʿ til-ga-WU-na',
        pattern: 'بعد + مكان + مضارع',
        vocabulary: [
          { word: 'تلگاونه', meaning: 'می‌بینیدش', root: 'ل ق ي', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'learner', ar: 'وين السوق الكبير من هون؟', fa: 'بازار بزرگ از اینجا کجاست؟', pronunciation: 'WEIN is-SŪG il-ka-BĪR min HŌN?' },
      { speaker: 'partner', name: 'حارس المرور', ar: 'على طول وبعدين عاليمين.', fa: 'مستقیم برو بعد سمت راست.', pronunciation: 'ʿa-la ṬŪL w baʿ-DĒN ʿal-YA-mĪN' },
      { speaker: 'learner', ar: 'وأرخص شي؟', fa: 'و ارزان‌ترین چیز چیه؟', pronunciation: 'w AR-khaṣ SHI?' },
      { speaker: 'partner', name: 'حارس المرور', ar: 'التكتك أرخص من التاكسي.', fa: 'سه‌چرخه از تاکسی ارزان‌تر است.', pronunciation: 'it-TUK-tuk AR-khaṣ min it-TĀK-si' },
      { speaker: 'learner', ar: 'زين، يسلمو.', fa: 'خوبه، ممنون.', pronunciation: 'ZĒN, YIS-lmu' },
    ],
    checks: [
      { id: 'iq-a2-05-c1', skill: 'reading', prompt: '«التكتك» عراقی یعنی؟', options: ['سه‌چرخهٔ محلی', 'اتوبوس شهری', 'تاکسی', 'دوچرخه'], answers: ['سه‌چرخهٔ محلی'], explanation: 'التكتك = اتو‌ریکشا.' },
      { id: 'iq-a2-05-c2', skill: 'listening', prompt: '«بعدين عليسار» یعنی؟', options: ['بعدش سمت چپ', 'بعدش سمت راست', 'مستقیم برو', 'دور بزن'], answers: ['بعدش سمت چپ'], explanation: '«عليسار» = سمت چپ.' },
      { id: 'iq-a2-05-c3', skill: 'writing', prompt: '«چهارراه» به عراقی کدام است؟', options: ['التقاطع', 'الخط', 'الباص', 'الشارع'], answers: ['التقاطع'], explanation: '«التقاطع» = تقاطع/چهارراه.' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۶ (A2): سلامت و پزشک؛ شرح علائم
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-a2-06-health-doctor-symptoms',
    levelId: 2,
    order: 6,
    section: 'everyday',
    unitId: 'iq-a2-u2',
    unitTitle: 'بخش ۲: سفر و سلامت',
    unitTitleAr: 'السفر والصحة',
    title: 'سلامت و پزشک؛ شرح علائم',
    subtitle: 'راسي يوجعني، عندي حراره وأريد أروح للطبيب',
    situation: 'در درمانگاه نجف: با پزشک دربارهٔ علائمتان صحبت می‌کنید — سردرد، تب، دل‌درد.',
    teachingFa:
      'هدف: علائم لازم را نام ببرید و زمان شروع را بگویید: «راسي يوجعني» (سرم درد می‌کند), «عندي حراره» (تب دارم), «عندي سعال» (سرفه دارم).\n' +
      'الگوی شرح حال: «من متى هاي؟» (از کی این‌طوری شده؟). «من البارحة» (از دیروز).',
    durationMinutes: 9,
    sentences: [
      {
        id: 'iq-a2-06-s1',
        ar: 'راسي يوجعني من البارحة',
        fa: 'از دیروز سرم درد می‌کند',
        pronunciation: 'RA-si yō-JAʿ-ni min il-BĀ-ri-ḥa',
        pattern: 'جسم + يوجعني + من + زمان',
        vocabulary: [
          { word: 'راسي يوجعني', meaning: 'سرم درد می‌کند', root: 'و ج ع', core: true },
        ],
      },
      {
        id: 'iq-a2-06-s2',
        ar: 'عندي حراره وايد',
        fa: 'خیلی تب دارم',
        pronunciation: 'ʿind-ay ḥa-RĀ-ra WĀ-yid',
        pattern: 'عندي + اسم عرض',
        vocabulary: [
          { word: 'حراره', meaning: 'تب', root: 'ح ر ر', core: true },
        ],
      },
      {
        id: 'iq-a2-06-s3',
        ar: 'عندي سعال مستمر',
        fa: 'سرفهٔ مداوم دارم',
        pronunciation: 'ʿind-ay su-ʿĀL mus-ta-MIR',
        pattern: 'عندي + سعال + صفة',
        vocabulary: [
          { word: 'سعال', meaning: 'سرفه', root: 'س ع ل', core: true },
        ],
      },
      {
        id: 'iq-a2-06-s4',
        ar: 'بطني توجعني وايد',
        fa: 'شکمم خیلی درد می‌کند',
        pronunciation: 'baṭ-NI TO-jaʿ-ni WĀ-yid',
        pattern: 'عضو + يوجعني',
        vocabulary: [
          { word: 'بطني', meaning: 'شکمم/معده‌ام', root: 'ب ط ن', core: true },
        ],
      },
      {
        id: 'iq-a2-06-s5',
        ar: 'من متى هاي؟',
        fa: 'از کی این‌طوری شده؟',
        pronunciation: 'min MA-ta HA-i?',
        pattern: 'سؤال عن مدة العرض',
        vocabulary: [
          { word: 'من متى', meaning: 'از کی', root: 'م ت ي', core: true },
        ],
      },
      {
        id: 'iq-a2-06-s6',
        ar: 'من البارحة عند المغرب',
        fa: 'از دیروز نزدیک مغرب',
        pronunciation: 'min il-BĀ-ri-ḥa ʿind il-magh-RIB',
        pattern: 'من + زمان + تقريب',
        vocabulary: [
          { word: 'المغرب', meaning: 'مغرب', root: 'غ ر ب', core: true },
        ],
      },
      {
        id: 'iq-a2-06-s7',
        ar: 'أريد أروح للطبيب',
        fa: 'می‌خواهم به پزشک بروم',
        pronunciation: 'a-RID a-rooḥ lil-ṭa-BEEB',
        pattern: 'أريد + مكان رعاية',
        vocabulary: [
          { word: 'للطبيب', meaning: 'به پزشک', root: 'ط ب ب', core: true },
        ],
      },
      {
        id: 'iq-a2-06-s8',
        ar: 'هذا الدواء للحراره',
        fa: 'این دارو برای تب است',
        pronunciation: 'HA-tha d-da-WĀ lil-ḥa-RĀ-ra',
        pattern: 'هذا + دواء + ل',
        vocabulary: [
          { word: 'الدواء', meaning: 'دارو', root: 'د و ي', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'الطبيب', ar: 'شنو تعاني؟', fa: 'چه چیزی اذیتت می‌کند؟', pronunciation: 'SHI-nu ti-ʿĀ-ni?' },
      { speaker: 'learner', ar: 'راسي يوجعني وعندي حراره وايد.', fa: 'سرم درد می‌کند و خیلی تب دارم.', pronunciation: 'RĀ-si yi-WAJ-ʿi-ni w ʿIN-di ḥa-RĀ-ra WĀ-yid' },
      { speaker: 'partner', name: 'الطبيب', ar: 'من متى هاي؟', fa: 'از کی این‌طوری شده؟', pronunciation: 'min MA-ta HA-i?' },
      { speaker: 'learner', ar: 'من البارحة عند المغرب.', fa: 'از دیروز نزدیک مغرب.', pronunciation: 'min il-BĀ-ri-ḥa ʿind il-MAGH-rib' },
      { speaker: 'partner', name: 'الطبيب', ar: 'تگعد ببيت وخالك مرتاح، وهذا الدواء.', fa: 'در خانه بمان و استراحت کن؛ این دارو.', pronunciation: 'tIG-ʿud bi-BĒT w KHĀ-lak mir-TĀḥ, w HA-tha id-da-WĀ' },
    ],
    checks: [
      { id: 'iq-a2-06-c1', skill: 'reading', prompt: '«راسي يوجعني» یعنی؟', options: ['سرم درد می‌کند', 'دندانم درد می‌کند', 'دستم درد می‌کند', 'پایم درد می‌کند'], answers: ['سرم درد می‌کند'], explanation: '«راسي» = سر من؛ «يوجعني» = درد می‌کند.' },
      { id: 'iq-a2-06-c2', skill: 'listening', prompt: '«عندي حراره وايد» یعنی؟', options: ['خیلی تب دارم', 'اصلاً تب ندارم', 'یک‌کم تب دارم', 'تبم خوب شده'], answers: ['خیلی تب دارم'], explanation: '«عندي حراره» = تب دارم؛ «وايد» = خیلی.' },
      { id: 'iq-a2-06-c3', skill: 'grammar', prompt: '«از کی این‌طوری شده؟» به عراقی کدام است؟', options: ['من متى هاي؟', 'وين متى هاي؟', 'شنو هاي؟', 'ليش هاي؟'], answers: ['من متى هاي؟'], explanation: '«من متى» = از کی.' },
      { id: 'iq-a2-06-c4', skill: 'writing', prompt: 'برای «سرفهٔ مداوم دارم» جملهٔ همین درس را به عراقی بنویس.', answers: ['عندي سعال مستمر'], explanation: 'عندي سعال مستمر — سرفهٔ مداوم دارم' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۷ (A2): کار، محیط شغلی و وظایف روزانه
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-a2-07-work-office-teamwork',
    levelId: 2,
    order: 7,
    section: 'everyday',
    unitId: 'iq-a2-u3',
    unitTitle: 'بخش ۳: کار و خدمات',
    unitTitleAr: 'الشغل والخدمات',
    title: 'کار، محیط شغلی و وظایف روزانه',
    subtitle: 'اجتماعات، إيميلات و زملاء العمل',
    situation: 'دفتر کار در بغداد: جلسه‌های صبحگاهی، ایمیل‌ها و کار تیمی.',
    teachingFa:
      'هدف: زندگی دفتری را توضیح دهید: «نشتغل على مشروع…» (داریم روی پروژه کار می‌کنیم), «الخميس اجتماع» (پنجشنبه جلسه است), «إيميلاتي» (ایمیل‌هایم).\n' +
      'نکته‌های بغدادی: «اجتماع» = جلسه؛ «زميل» = همکار؛ «مدير» = مدیر؛ «وقت الدوام» = ساعت اداری.',
    durationMinutes: 9,
    sentences: [
      {
        id: 'iq-a2-07-s1',
        ar: 'نشتغل على مشروع جديد',
        fa: 'داریم روی پروژهٔ جدید کار می‌کنیم',
        pronunciation: 'na-SHTa-ghil ‘a-la mash-RŪʿ ja-DĪD',
        pattern: 'مضارع جمع + على + مفعول',
        vocabulary: [
          { word: 'مشروع', meaning: 'پروژه', root: 'ش ر ع', core: true },
        ],
      },
      {
        id: 'iq-a2-07-s2',
        ar: 'الخميس عندنا اجتماع مهم',
        fa: 'پنجشنبه جلسهٔ مهمی داریم',
        pronunciation: 'il-kha-MĪS ‘ind-NA ij-ti-MĀʿ mu-HIM',
        pattern: 'اسم يوم + عندنا + اسم',
        vocabulary: [
          { word: 'اجتماع', meaning: 'جلسه', root: 'ج م ع', core: true },
        ],
      },
      {
        id: 'iq-a2-07-s3',
        ar: 'أقرأ إيميلاتي كل صباح',
        fa: 'هر صبح ایمیل‌هایم را می‌خوانم',
        pronunciation: 'aq-RA ī-mi-LĀ-ti kull ṢIB-iḥ',
        pattern: 'مضارع + اسم جمع',
        vocabulary: [
          { word: 'إيميلاتي', meaning: 'ایمیل‌هایم', root: 'ء م ل', core: true },
        ],
      },
      {
        id: 'iq-a2-07-s4',
        ar: 'وصلني ميتين إيميل اليوم',
        fa: 'امروز برایم دویست ایمیل رسید',
        pronunciation: 'wa-ṢIL-ni MĪ-tain ī-MĪL il-yōm',
        pattern: 'وصل + ضمير + عدد',
        vocabulary: [
          { word: 'إيميل', meaning: 'ایمیل', root: 'ء م ل', core: true },
          { word: 'ميتين', meaning: 'دویست (عامیانه)', root: 'م ء ي', core: true },
        ],
      },
      {
        id: 'iq-a2-07-s5',
        ar: 'زملائي يگولون إن الشغل كثير',
        fa: 'همکارهایم می‌گویند کار زیاد است',
        pronunciation: 'zu-ma-LA-yi yi-GŪ-lūn in ish-SHUG-il ka-THĪR',
        pattern: 'جمع مذكّر + يقولون + مضمون',
        vocabulary: [
          { word: 'زملائي', meaning: 'همکارهایم', root: 'ز م ل', core: true },
          { word: 'كثير', meaning: 'زیاد', root: 'ك ث ر', core: true },
        ],
      },
      {
        id: 'iq-a2-07-s6',
        ar: 'المدير راح يتكلم بكرة',
        fa: 'مدیر فردا حرف می‌زند',
        pronunciation: 'il-mu-DĪR RAḤ yi-t-kal-LAM bu-KĒR',
        pattern: 'المدير + راح + مضارع',
        vocabulary: [
          { word: 'المدير', meaning: 'مدیر', root: 'د و ر', core: true },
        ],
      },
      {
        id: 'iq-a2-07-s7',
        ar: 'انتهت المدّة؟ لا بعد',
        fa: 'مهلت تمام شد؟ نه، هنوز نه',
        pronunciation: 'in-TA-hit il-mud-da? LA BAʿ-ad',
        pattern: 'سؤال + جواب زمني',
        vocabulary: [
          { word: 'المدّة', meaning: 'مهلت/مدت', root: 'م د د', core: true },
        ],
      },
      {
        id: 'iq-a2-07-s8',
        ar: 'نشتغل على هذا المشروع مع بعض',
        fa: 'این پروژه را باهم پیش می‌بریم',
        pronunciation: 'na-SHTa-ghil ʿa-la HA-tha l-mash-ROOʿ maʿ BAʿḍ',
        pattern: 'نشتغل + على + مشروع + مع بعض',
        vocabulary: [
          { word: 'مع بعض', meaning: 'باهم', root: 'ب ع ض', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'الزميلة سارا', ar: 'نشتغل على المشروع الجديد؟', fa: 'روی پروژه‌ی جدید کار می‌کنیم؟', pronunciation: 'nish-TIGH-il ʿa-la il-MASH-rūʿ il-ja-DĪD?' },
      { speaker: 'learner', ar: 'إيي، الخميس عندنا اجتماع مهم.', fa: 'بله؛ پنجشنبه جلسهٔ مهمی داریم.', pronunciation: 'Ē, il-KHA-mīs ʿIN-dna ij-ti-MĀʿ MU-him' },
      { speaker: 'partner', name: 'الزميلة سارا', ar: 'والمدير راح يتكلم بكرة؟', fa: 'و مدیر فردا حرف می‌زند؟', pronunciation: 'w il-mu-DĪR RĀḥ yi-TKAL-lam BUK-ra?' },
      { speaker: 'learner', ar: 'إيي، إن شاء الله.', fa: 'بله، ان‌شاءالله.', pronunciation: 'Ē, in SHĀ allāh' },
    ],
    checks: [
      { id: 'iq-a2-07-c1', skill: 'reading', prompt: '«اجتماع» یعنی؟', options: ['جلسه', 'پروژه', 'ایمیل', 'مدیر'], answers: ['جلسه'], explanation: '«اجتماع» = جلسه.' },
      { id: 'iq-a2-07-c2', skill: 'listening', prompt: '«المدير راح يتكلم بكرة» یعنی؟', options: ['مدیر فردا حرف می‌زند', 'مدیر دیروز حرف زد', 'مدیر هر روز حرف می‌زند', 'مدیر حرف نمی‌زند'], answers: ['مدیر فردا حرف می‌زند'], explanation: '«راح يتكلم» = حرف می‌زند (آینده).' },
      { id: 'iq-a2-07-c3', skill: 'writing', prompt: '«همکارهایم» به عراقی کدام است؟', options: ['زملائي', 'أخواني', 'طلّابي', 'أصحابي'], answers: ['زملائي'], explanation: '«الزملاء» = همکارها؛ «زملائي» = همکارهایم.' },
    ],
  },
];
