import type { IraqiLesson } from './content';

/**
 * Iraqi (Baghdadi) Pre-A1 — Part 2 (Lessons 11 to 20)
 * First sentences (actions/negation) -> simple questions -> basic grammar
 * (pronouns/possessives) -> everyday situations (people/class & city/shop)
 * -> short conversations -> language-skills capstone.
 */
export const IRAQI_PRE_A1_PART2: IraqiLesson[] = [
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۱۱ (Pre-A1): جملات اولی: توانایی، دانستن، فعالیت‌ها و نفی
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-prea1-11-first-sentences-actions-negation',
    levelId: 0,
    order: 11,
    section: 'foundation',
    unitId: 'iq-prea1-u5',
    unitTitle: 'بخش ۵: اولین جملات کامل',
    unitTitleAr: 'أوّل جملة كاملة',
    title: 'جملات اولی: توانایی، دانستن و نفی',
    subtitle: 'اکدر، أعرف، ما أعرف و جملات روزمره',
    situation: 'در آموزشگاه زبان کربلا با معلم و هم‌کلاسی‌ها: می‌گویید چه چیزی بلدید، چه چیزی نه؛ و برنامهٔ روزتان را حرف می‌زنید.',
    teachingFa:
      'هدف: چهار توانایی اصلی را به عراقی بگویید: «اکدر» (می‌توانم)، «أعرف» (می‌دانم/بلدم)، «ما أعرف» (نمی‌دانم) و «ما اکدر» (نمی‌توانم).\n' +
      'نکته‌های بغدادی: نفی مضارع با «ما» می‌آید: «ما أعرف» (نمی‌دانم)، «ما أگدر» (نمی‌توانم). حرف «ق» در گفتهٔ بغدادی «گ» شنیده می‌شود: «أگدر» به جای «أقدر».',
    durationMinutes: 8,
    sentences: [
      {
        id: 'iq-prea1-11-s1',
        ar: 'أگدر أجي بكرة',
        fa: 'می‌توانم فردا بیایم',
        pronunciation: 'AG-dar Ā-ji BOK-ra',
        pattern: 'أگدر + فعل',
        vocabulary: [
          { word: 'أگدر', meaning: 'می‌توانم', root: 'ق د ر', core: true },
        ],
      },
      {
        id: 'iq-prea1-11-s2',
        ar: 'ما أگدر هسة',
        fa: 'الان نمی‌توانم',
        pronunciation: 'mĀ AG-dar HES-sa',
        pattern: 'ما + أگدر (نفي)',
        vocabulary: [
          { word: 'ما أگدر', meaning: 'نمی‌توانم', root: 'ق د ر', core: true },
        ],
      },
      {
        id: 'iq-prea1-11-s3',
        ar: 'أعرف العربية',
        fa: 'عربی بلدم',
        pronunciation: 'Aʿ-rif il-ʿa-ra-BI-yya',
        pattern: 'أعرف + اسم',
        vocabulary: [
          { word: 'أعرف', meaning: 'می‌دانم / بلدم', root: 'ع ر ف', core: true },
        ],
      },
      {
        id: 'iq-prea1-11-s4',
        ar: 'ما أعرف الطريق',
        fa: 'راه را بلد نیستم',
        pronunciation: 'mĀ Aʿ-rif iṭ-ṬA-reeq',
        pattern: 'ما + أعرف + اسم',
        vocabulary: [
          { word: 'الطريق', meaning: 'راه', root: 'ط ر ق', core: true },
        ],
      },
      {
        id: 'iq-prea1-11-s5',
        ar: 'اشتري الأكل من السوق',
        fa: 'غذا را از بازار می‌خرم',
        pronunciation: 'ASH-ta-ri l-A-kil min is-SOOQ',
        pattern: 'فعل مضارع متعدي',
        vocabulary: [
          { word: 'اشتري', meaning: 'می‌خرم', root: 'ش ر ي', core: true },
        ],
      },
      {
        id: 'iq-prea1-11-s6',
        ar: 'أطالع بالتلفزيون بالليل',
        fa: 'شب‌ها تلویزیون تماشا می‌کنم',
        pronunciation: 'a-ṬĀ-liʿ bi-t-tal-fi-ZI-yon bil-LEIL',
        pattern: 'أطالع (أشاهد) ببغدادی',
        vocabulary: [
          { word: 'أطالع', meaning: 'تماشا می‌کنم', root: 'ط ل ع', core: true },
        ],
      },
      {
        id: 'iq-prea1-11-s7',
        ar: 'ما آكل الحار',
        fa: 'غذای تند نمی‌خورم',
        pronunciation: 'mĀ Ā-kil il-ḤĀR',
        pattern: 'ما + مضارع (نفي)',
        vocabulary: [
          { word: 'الحار', meaning: 'تند (غذا)', root: 'ح ر ر', core: true },
        ],
      },
      {
        id: 'iq-prea1-11-s8',
        ar: 'أحب الدراسة وايد',
        fa: 'درسم را خیلی دوست دارم',
        pronunciation: 'a-ḤIB id-di-RĀ-sa WĀ-yid',
        pattern: 'أحب + اسم',
        vocabulary: [
          { word: 'الدراسة', meaning: 'درس خواندن / درس', root: 'د ر س', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'الأستاذ عباس', ar: 'تگدر تقرا التمرين؟', fa: 'می‌توانی تمرین را بخوانی؟', pronunciation: 'T-GUD-ar T-IG-RĀ it-tam-RĪN?' },
      { speaker: 'learner', ar: 'أگدر، بس ما أعرف هاي الكلمة.', fa: 'می‌توانم، ولی این کلمه را نمی‌دانم.', pronunciation: 'A-gu-dar, BAS mā Aʿ-rif HĀ-y il-KIL-ma' },
      { speaker: 'partner', name: 'الأستاذ عباس', ar: 'هذا يعني «السوق».', fa: 'این یعنی «بازار».', pronunciation: 'HA-tha YAʿ-ni is-SOOQ' },
      { speaker: 'learner', ar: 'شكرًا، عرفتها هسة.', fa: 'ممنون، الان فهمیدم.', pronunciation: 'SHUK-ran, ʿA-rif-ta h-SA' },
    ],
    checks: [
      { id: 'iq-prea1-11-c1', skill: 'writing', prompt: 'به عراقی «می‌توانم» کدام است؟', options: ['أگدر', 'أعرف', 'آشتري', 'أطالع'], answers: ['أگدر'], explanation: '«أگدر» = می‌توانم؛ «أعرف» = می‌دانم.' },
      { id: 'iq-prea1-11-c2', skill: 'reading', prompt: '«ما أعرف الطريق» یعنی؟', options: ['راه را بلد نیستم', 'راه را می‌دانم', 'راه باریک است', 'راه نزدیک است'], answers: ['راه را بلد نیستم'], explanation: '«ما» = نیست؛ با مضارع منفی می‌شود.' },
      { id: 'iq-prea1-11-c3', skill: 'listening', prompt: '«أطالع بالتلفزيون» یعنی چه؟', options: ['تلویزیون تماشا می‌کنم', 'تلویزیون می‌خرم', 'تلویزیون روشن می‌کنم', 'تلویزیون خراب نمی‌شود'], answers: ['تلویزیون تماشا می‌کنم'], explanation: '«أطالع» شکل عراقیِ دیدن/تماشا کردن است.' },
      { id: 'iq-prea1-11-c4', skill: 'grammar', prompt: 'منفیِ «أعرف العربية» کدام است؟', options: ['ما أعرف العربية', 'لا أعرف العربية', 'مو أعرف العربية', 'أعرف العربية ما'], answers: ['ما أعرف العربية'], explanation: 'نفی محاوره‌ای عراقی با «ما» + فعل مضارع ساخته می‌شود.' },
      { id: 'iq-prea1-11-c5', skill: 'reading', prompt: '«أگدر أجي بكرة» یعنی؟', options: ['می‌توانم فردا بیایم', 'نمی‌توانم فردا بیایم', 'می‌آیم امروز', 'آمدم دیروز'], answers: ['می‌توانم فردا بیایم'], explanation: '«أگدر» = می‌توانم؛ «أجي» = بیایم؛ «بكرة» = فردا.' },
      { id: 'iq-prea1-11-c6', skill: 'listening', prompt: '«ما آكل الحار» یعنی؟', options: ['غذای تند نمی‌خورم', 'غذای تند می‌خورم', 'غذا را دوست دارم', 'غذای تند برایم سخت است'], answers: ['غذای تند نمی‌خورم'], explanation: '«الحار» = غذای تند/گرم؛ «ما + فعل» = منفی.' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۱۲ (Pre-A1): پرسش‌های ساده: چه کسی، چه، کجا
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-prea1-12-simple-questions-who-what-where',
    levelId: 0,
    order: 12,
    section: 'foundation',
    unitId: 'iq-prea1-u6',
    unitTitle: 'بخش ۶: پرسش‌های ساده',
    unitTitleAr: 'أسئلة بسيطة',
    title: 'پرسش‌های ساده: چه کسی، چه، کجا',
    subtitle: 'شنو، منو، وين و شلون',
    situation: 'خیابان الرشید در مرکز بغداد: با مأمور آدرس می‌پرسید، جنس اجناس را می‌شناسید و از رهگذران سوال می‌کنید.',
    teachingFa:
      'هدف: چهار ابزار پرسش: «شنو» (چه)، «منو» (چه کسی)، «وين» (کجا)، «شلون» (چطور).\n' +
      'نکته‌های بغدادی: «شلون» با پسوند ملکی می‌شود «شلونک؟» (مرد)، «شلونچ؟» (زن)، «شلونکم؟» (جمع). «هاي شنو؟» یعنی این چیه؟',
    durationMinutes: 7,
    sentences: [
      {
        id: 'iq-prea1-12-s1',
        ar: 'شنو هاي؟',
        fa: 'این چیه؟',
        pronunciation: 'SHI-nu HA-i',
        pattern: 'شنو + هَذي',
        vocabulary: [
          { word: 'شنو', meaning: 'چه', root: 'ش ي ء', core: true },
        ],
      },
      {
        id: 'iq-prea1-12-s2',
        ar: 'منو هذا؟',
        fa: 'این کیه؟',
        pronunciation: 'MI-nu HA-tha',
        pattern: 'منو + اسم إشارة',
        vocabulary: [
          { word: 'منو', meaning: 'چه کسی (ببغدادی)', root: 'م ن', core: true },
        ],
      },
      {
        id: 'iq-prea1-12-s3',
        ar: 'وين رايح؟',
        fa: 'کجا می‌روی؟',
        pronunciation: 'WEIN RĀ-iḥ',
        pattern: 'وين + اسم فاعل',
        vocabulary: [
          { word: 'رايح', meaning: 'رفتنها/در راه (ببغدادی)', root: 'ر و ح', core: true },
        ],
      },
      {
        id: 'iq-prea1-12-s4',
        ar: 'شلون الأحوال؟',
        fa: 'اوضاع چطور است؟',
        pronunciation: 'SHLO-n il-aḥ-WĀL',
        pattern: 'شلون + اسم',
        vocabulary: [
          { word: 'الأحوال', meaning: 'اوضاع و احوال', root: 'ح و ل', core: true },
        ],
      },
      {
        id: 'iq-prea1-12-s5',
        ar: 'هذا ملك من؟',
        fa: 'این مال کیست؟',
        pronunciation: 'HA-tha MA-lak MIN',
        pattern: 'ملك من (سؤال الملكية)',
        vocabulary: [
          { word: 'من', meaning: 'چه کسی/کی (در سؤال ملک)', root: 'م ن', core: true },
        ],
      },
      {
        id: 'iq-prea1-12-s6',
        ar: 'وين البنك الأقرب؟',
        fa: 'نزدیک‌ترین بانک کجاست؟',
        pronunciation: 'WEIN il-BANK il-AQ-rab',
        pattern: 'أفعل تفضيل (الأقرب)',
        vocabulary: [
          { word: 'الأقرب', meaning: 'نزدیک‌ترین', root: 'ق ر ب', core: true },
        ],
      },
      {
        id: 'iq-prea1-12-s7',
        ar: 'هذا شنو اسمه؟',
        fa: 'این اسمش چیه؟',
        pronunciation: 'HA-tha SHI-nu IS-muh',
        pattern: 'سؤال مركب (هذا شنو اسمه؟)',
        vocabulary: [
          { word: 'اسمه', meaning: 'اسمش', root: 'س م و', core: true },
        ],
      },
      {
        id: 'iq-prea1-12-s8',
        ar: 'منين جيت؟',
        fa: 'از کجا آمدی؟',
        pronunciation: 'MI-nen JEET',
        pattern: 'منين + سؤال مکان',
        vocabulary: [
          { word: 'منين', meaning: 'از کجا', root: 'م ن', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'learner', ar: 'عن وين البنك الأقرب؟', fa: 'ببخشید، نزدیک‌ترین بانک کجاست؟', pronunciation: '‘an WEIN il-BANK il-AQ-rab?' },
      { speaker: 'partner', name: 'حارس المرقد', ar: 'على طول بعدين ع اليسار.', fa: 'مستقیم برو بعد سمت چپ.', pronunciation: '‘a ṬOOL BAʿ-dein ‘al-yi-SĀR' },
      { speaker: 'learner', ar: 'منو هذا؟', fa: 'این کیست؟', pronunciation: 'M-NOO HA-tha?' },
      { speaker: 'partner', name: 'حارس المرقد', ar: 'هذا السيد علي من مكتب الإرشاد.', fa: 'این سید علی از دفتر راهنمایی است.', pronunciation: 'HA-tha is-SA-YID ʿA-li min MAK-tab il-ʔIR-shād' },
    ],
    checks: [
      { id: 'iq-prea1-12-c1', skill: 'reading', prompt: '«شنو هاي؟» یعنی؟', options: ['این چیه؟', 'این کیه؟', 'کجا می‌روی؟', 'چطوری؟'], answers: ['این چیه؟'], explanation: '«شنو» = چه؛ «هاي» = این (زن).' },
      { id: 'iq-prea1-12-c2', skill: 'listening', prompt: 'برای پرسیدن «از کجا آمدی؟» چه می‌گویید؟', options: ['منين جيت؟', 'وين تروح؟', 'شسمت؟', 'هذا ملك من؟'], answers: ['منين جيت؟'], explanation: '«منين» = از کجا.' },
      { id: 'iq-prea1-12-c3', skill: 'grammar', prompt: '«چه کسی» به عراقی کدام است؟', options: ['منو', 'شنو', 'وين', 'شلون'], answers: ['منو'], explanation: '«منو» = چه کسی.' },
      { id: 'iq-prea1-12-c4', skill: 'writing', prompt: '«چه کسی این است؟» به عراقی بنویسید:', options: ['منو هذا؟', 'شنو هاي؟', 'وين هذا؟', 'شلون هذا؟'], answers: ['منو هذا؟'], explanation: '«منو» = چه کسی؛ «شنو» = چه چیز؛ «وين» = کجا.' },
      { id: 'iq-prea1-12-c5', skill: 'reading', prompt: '«هذا شنو اسمه؟» یعنی؟', options: ['اسم این چیست؟', 'اینجا کجاست؟', 'این چند است؟', 'این مال کیست؟'], answers: ['اسم این چیست؟'], explanation: '«شنو اسمه؟» = اسمش چیست؟؛ «هذا» = این.' },
      { id: 'iq-prea1-12-c6', skill: 'listening', prompt: '«شلون الأحوال؟» یعنی؟', options: ['اوضاع چطوره؟', 'اسمت چیه؟', 'کجایی؟', 'حالت چطور است؟ (رسمی)'], answers: ['اوضاع چطوره؟'], explanation: 'پرسش حال جمع/گرمی؛ در احوال‌پرسی دوستانه به کار می‌رود.' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۱۳ (Pre-A1): پرسش‌های بله/خیر، مالکیت، تعداد و سن
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-prea1-13-simple-questions-yesno-count-age',
    levelId: 0,
    order: 13,
    section: 'foundation',
    unitId: 'iq-prea1-u6',
    unitTitle: 'بخش ۶: پرسش‌های ساده',
    unitTitleAr: 'أسئلة بسيطة',
    title: 'پرسش‌های بله/خیر، مالکیت و سن',
    subtitle: 'أيوه/لا، چم عمرک و چم سعر هذا',
    situation: 'در ادارهٔ گذرنامه و ثبت زیارت در کربلا: سن، تعداد افراد، مالکیت و قیمت‌ها را می‌پرسند و شما پاسخ می‌دهید.',
    teachingFa:
      'هدف: به پرسش‌های بله/خیر پاسخ دقیق بدهید و اعداد تا ۲۰ را برای سن، نفر و قیمت به کار ببرید.\n' +
      'نکته‌های بغدادی: «أيوه» بلهٔ گرم و خودمانی؛ «نعم» بلهٔ رسمی‌تر. «چم» = چند. «چم عمرک؟» = چند سالته؟ «هذا غالي وايد؟» = این خیلی گرانه؟',
    durationMinutes: 8,
    sentences: [
      {
        id: 'iq-prea1-13-s1',
        ar: 'هذا بيتك؟',
        fa: 'این خانهٔ تو است؟',
        pronunciation: 'HA-tha BEI-tak?',
        pattern: 'سؤال بله/خیر با آهنگ جملهٔ اسمیه',
        vocabulary: [
          { word: 'هذا', meaning: 'این', root: 'ه ذ ا', core: true },
        ],
      },
      {
        id: 'iq-prea1-13-s2',
        ar: 'أيوه، هذا بيتي',
        fa: 'بله، این خانهٔ من است',
        pronunciation: 'AY-wa, HA-tha BEI-ti',
        pattern: 'تأكيد باسم الملك',
        vocabulary: [
          { word: 'أيوه', meaning: 'بله (خودمانی)', root: 'ء ي و', core: true },
        ],
      },
      {
        id: 'iq-prea1-13-s3',
        ar: 'چم عمرک؟',
        fa: 'چند سالته؟',
        pronunciation: 'CHAM ‘OM-rak',
        pattern: 'چم + اسم',
        vocabulary: [
          { word: 'چم', meaning: 'چند (ببغدادی)', root: 'ك م م', core: true },
          { word: 'عمرک', meaning: 'سنت', root: 'ع م ر', core: true },
        ],
      },
      {
        id: 'iq-prea1-13-s4',
        ar: 'عمري خمسة وعشرين سنة',
        fa: 'بیست و پنج سالم است',
        pronunciation: '‘OM-ri ḳHAM-sa wi ‘ISH-ri:n SA-na',
        pattern: 'عمري + عدد مركب',
        vocabulary: [
          { word: 'عمري', meaning: 'سن من', root: 'ع م ر', core: true },
          { word: 'سنة', meaning: 'سال / سن', root: 'س ن و', core: true },
        ],
      },
      {
        id: 'iq-prea1-13-s5',
        ar: 'تگعد چم يوم؟',
        fa: 'چند روز می‌مانی؟',
        pronunciation: 'T-GAʿ-ad CHAM YOOM?',
        pattern: 'تگعد (تمكث) + چم',
        vocabulary: [
          { word: 'تگعد', meaning: 'می‌مانی (اقامت)', root: 'ق ع د', core: true },
          { word: 'يوم', meaning: 'روز', root: 'ي و م', core: true },
        ],
      },
      {
        id: 'iq-prea1-13-s6',
        ar: 'أگعد عشرة أيام',
        fa: 'ده روز می‌مانم',
        pronunciation: 'AG-‘ad ‘ISH-ra AY-yĀM',
        pattern: 'أگعد (أمكث) + رقم + جمع',
        vocabulary: [
          { word: 'أگعد', meaning: 'می‌مانم (اقامت به عراقی)', root: 'ق ع د', core: true },
          { word: 'أيام', meaning: 'روزها', root: 'ي و م', core: true },
        ],
      },
      {
        id: 'iq-prea1-13-s7',
        ar: 'هذي شنو قيمتها؟',
        fa: 'قیمت این چقدر است؟',
        pronunciation: 'HA-thi SHI-nu QI-mat-ha',
        pattern: 'سؤال عن السعر (قيمتها)',
        vocabulary: [
          { word: 'قيمتها', meaning: 'قیمتش', root: 'ق ي م', core: true },
        ],
      },
      {
        id: 'iq-prea1-13-s8',
        ar: 'هذا رخيص؟',
        fa: 'این ارزان است؟',
        pronunciation: 'HA-tha ri-KHĪṢ?',
        pattern: 'صفة (رخيص) + سؤال',
        vocabulary: [
          { word: 'رخيص', meaning: 'ارزان', root: 'ر خ ص', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'موظف الجوازات', ar: 'هذا أول مرة تروح بغداد؟', fa: 'آیا اولین بارت است که به بغداد می‌روی؟', pronunciation: 'HA-tha AW-wal MAR-ra T-rooḥ BAGH-dād?' },
      { speaker: 'learner', ar: 'أيوه، أول مرة.', fa: 'بله، اولین بار است.', pronunciation: 'AY-wa, AW-wal MAR-ra' },
      { speaker: 'partner', name: 'موظف الجوازات', ar: 'چم يوم تگعد؟', fa: 'چند روز می‌مانی؟', pronunciation: 'CHAM YOOM T-GUD?' },
      { speaker: 'learner', ar: 'أگعد عشرة أيام.', fa: 'ده روز می‌مانم.', pronunciation: 'A-gu-‘id ʿISH-ra AY-yām' },
    ],
    checks: [
      { id: 'iq-prea1-13-c1', skill: 'grammar', prompt: '«چم عمرک؟» یعنی؟', options: ['چند سالته؟', 'اهل کجا بودی؟', 'اسمت چیه؟', 'چه می‌فروشی؟'], answers: ['چند سالته؟'], explanation: '«چم» = چند؛ «عمرک» = سنت.' },
      { id: 'iq-prea1-13-c2', skill: 'reading', prompt: 'پاسخ بلهٔ خودمانی عراقی کدام است؟', options: ['أيوه', 'نعم', 'إي', 'لا'], answers: ['أيوه'], explanation: '«أيوه» شکل گرم و خودمانیِ «بله» در بغداد است.' },
      { id: 'iq-prea1-13-c3', skill: 'listening', prompt: '«أگعد عشرة أيام» یعنی؟', options: ['ده روز می‌مانم', 'دو هفته می‌مانم', 'یک ماه می‌مانم', 'امروز می‌روم'], answers: ['ده روز می‌مانم'], explanation: '«أگعد» = می‌مانم.' },
      { id: 'iq-prea1-13-c4', skill: 'writing', prompt: '«چند روز می‌مانی؟» به عراقی بنویسید:', options: ['چم يوم تگعد؟', 'چم عمرک؟', 'وين تگعد؟', 'شنو تگعد؟'], answers: ['چم يوم تگعد؟'], explanation: '«چم» = چند؛ «تگعد» = می‌مانی (اقامت).' },
      { id: 'iq-prea1-13-c5', skill: 'reading', prompt: '«هذا أول مرة تروح بغداد؟» یعنی؟', options: ['آیا این اولین بارت است که به بغداد می‌روی؟', 'اولین بارت کی بود؟', 'بغداد کجاست؟', 'فردا می‌روی؟'], answers: ['آیا این اولین بارت است که به بغداد می‌روی؟'], explanation: 'بله/خیر پرسیده می‌شود و معمولاً با «أيوه/لا» جواب می‌دهند؛ بدون «هل».' },
      { id: 'iq-prea1-13-c6', skill: 'listening', prompt: '«هذي شنو قيمتها؟» یعنی؟', options: ['قیمت این چقدر است؟', 'این چیه؟', 'این مال کیست؟', 'اینجا کجاست؟'], answers: ['قیمت این چقدر است؟'], explanation: '«قيمتها» = قیمتش (مونث)؛ «هذي» = این (مونث).' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۱۴ (Pre-A1): دستور پایه: ضمایر، مذکر/مؤنث، جمع و «ال»
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-prea1-14-basic-grammar-nouns-pronouns',
    levelId: 0,
    order: 14,
    section: 'foundation',
    unitId: 'iq-prea1-u7',
    unitTitle: 'بخش ۷: دستور پایهٔ عراقی',
    unitTitleAr: 'قواعد أساسية في العراقي',
    title: 'ضمایر، جنس و «ال» بغدادی',
    subtitle: 'هذا/هذي/هاي، الجمع (بيت→بيوت) و «ال» در گفتار',
    situation: 'کلاس خصوصی با معلم بغدادی: ساخت جمله با «هذا/هذي»، جمع‌سازی واژه‌ها و استفاده از «ال» در گفتار روزمره.',
    teachingFa:
      'هدف: سه بنیاد دستور تصریحی عراقی: اشارهٔ مذکر (هذا) و مؤنث (هذي/هاي)، جمع‌های پرکاربرد (بيت→بيوت)، و «ال» که در گفتار سریع به «الـ» می‌چسبد («السُوق» به جای «السوق»).\n' +
      'نکته‌های بغدادی: جمع مکسر: «رجل→رجال»، «بنت→بنات»، «بيت→بيوت»، «شارع→شوارع». «ال» در گفتار سریع تقریباً می‌افتد و شنیده می‌شود مثل یک نیمه‌حرف.',
    durationMinutes: 8,
    sentences: [
      {
        id: 'iq-prea1-14-s1',
        ar: 'هذا رجل وهذي امرأة',
        fa: 'این مرد است و این زن',
        pronunciation: 'HA-tha RA-jul wa HA-thi MAR-a',
        pattern: 'هذا (مذكر) / هذي (مؤنث)',
        vocabulary: [
          { word: 'رجل', meaning: 'مرد', root: 'ر ج ل', core: true },
          { word: 'امرأة', meaning: 'زن', root: 'م ر ا', core: true },
        ],
      },
      {
        id: 'iq-prea1-14-s2',
        ar: 'البيت→البيوت',
        fa: 'خانه → خانه‌ها',
        pronunciation: 'il-BEIT → il-bu-YOOT',
        pattern: 'جمع تكسير (بيت/بيوت)',
        vocabulary: [
          { word: 'بيوت', meaning: 'خانه‌ها', root: 'ب ي ت', core: true },
        ],
      },
      {
        id: 'iq-prea1-14-s3',
        ar: 'الرجال يلعبون كورة',
        fa: 'مردها فوتبال بازی می‌کنند',
        pronunciation: 'ir-ri-JĀL yil-ʿa-BOON KOO-ra',
        pattern: 'ال + جمع تكسير',
        vocabulary: [
          { word: 'الرجال', meaning: 'مردها', root: 'ر ج ل', core: true },
        ],
      },
      {
        id: 'iq-prea1-14-s4',
        ar: 'البنات يطبخن الغداء',
        fa: 'دخترها ناهار می‌پزند',
        pronunciation: 'il-ba-NĀT YIṬ-bu-KHIN il-GHA-da',
        pattern: 'جمع مؤنث سالم + فعل',
        vocabulary: [
          { word: 'البنات', meaning: 'دخترها', root: 'ب ن ت', core: true },
          { word: 'الغداء', meaning: 'ناهار', root: 'غ د و', core: true },
        ],
      },
      {
        id: 'iq-prea1-14-s5',
        ar: 'الشارع واسع وايد',
        fa: 'خیابان خیلی پهن است',
        pronunciation: 'ish-SHĀ-riʿ WĀ-siʿ WĀ-yid',
        pattern: 'ال + اسم + صفة',
        vocabulary: [
          { word: 'الشارع', meaning: 'خیابان', root: 'ش ر ع', core: true },
          { word: 'واسع', meaning: 'پهن/گسترده', root: 'و س ع', core: true },
        ],
      },
      {
        id: 'iq-prea1-14-s6',
        ar: 'الشوارع هون ضيقة',
        fa: 'خیابان‌های اینجا تنگ‌اند',
        pronunciation: 'ish-sha-WA-riʿ HON ḍay-Yi-qa',
        pattern: 'جمع تكسير (شوارع)',
        vocabulary: [
          { word: 'الشوارع', meaning: 'خیابان‌ها', root: 'ش ر ع', core: true },
          { word: 'ضيقة', meaning: 'تنگ', root: 'ض ي ق', core: true },
        ],
      },
      {
        id: 'iq-prea1-14-s7',
        ar: 'الكتاب الكبير على الطاولة',
        fa: 'کتاب بزرگ روی میز است',
        pronunciation: 'il-ki-TĀB il-ka-BEER ‘aṭ-ṬĀ-wi-la',
        pattern: 'موصوف + صفة مؤجلة',
        vocabulary: [
          { word: 'الكتاب', meaning: 'کتاب', root: 'ك ت ب', core: true },
        ],
      },
      {
        id: 'iq-prea1-14-s8',
        ar: 'الكتب بمتناول أيديكم',
        fa: 'کتاب‌ها در دسترس شماست',
        pronunciation: 'il-ku-TUB bim-ta-NĀ-wil AY-dee-kom',
        pattern: 'جمع تكسير (كتب)',
        vocabulary: [
          { word: 'الكتب', meaning: 'کتاب‌ها', root: 'ك ت ب', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'أبو حسين، المعلّم البغدادي', ar: 'صباح الخير! هذا رجل وهذي امرأة. شنو تلاحظ؟', fa: 'صبح بخیر! این مرد است و این زن. چه چیزی می‌بینی؟', pronunciation: 'ṢA-bāḥ il-KHEIR! HA-tha RA-jul wi-HĀ-dhi im-RAʔ. SHI-no T-LĀ-ḥiDH?' },
      { speaker: 'learner', ar: 'هذا للرجل، وهذي للمرأة — شفت الفرق.', fa: '«هذا» برای مرد است و «هذي» برای زن — تفاوت را دیدم.', pronunciation: 'HA-tha lil-RA-jul, wi-HĀ-dhi lil-MARʔa — SHUF-t il-FARʔ' },
      { speaker: 'partner', name: 'أبو حسين، المعلّم البغدادي', ar: 'ممتاز. بيت واحد، الجمع شنو؟', fa: 'عالی. تک‌خانه… جمعش چیست؟', pronunciation: 'MUM-tāz. BEIT WĀ-ḥid, il-JAMʿ SHI-no?' },
      { speaker: 'learner', ar: 'البيوت. الرجال يلعبون كورة، والبنات يطبخن الغداء.', fa: '«البيوت». مردها فوتبال بازی می‌کنند و دخترها ناهار می‌پزند.', pronunciation: 'il-BYOOT. ir-RI-JĀL y-il-‘A-boon KOO-ra, wil-BI-NĀT yuṭ-BAKH-in il-GHA-dāʔ' },
      { speaker: 'partner', name: 'أبو حسين، المعلّم البغدادي', ar: 'صح. الشارع واسع وايد، بس الشوارع هون ضيقة.', fa: 'درسته. و خیابان خیلی پهن است، ولی خیابان‌های اینجا تنگ‌اند.', pronunciation: 'ṢAḤ. ish-SHĀ-riʿ WĀ-siʿ WĀ-yid, BAS ish-SHA-wā-riʿ HOON DHI-yya-ʔa' },
      { speaker: 'learner', ar: 'إي… الكتاب الكبير على الطاولة، والكتب بمتناول أيديكم.', fa: 'بله… کتاب بزرگ روی میز است و کتاب‌ها در دسترس شماست.', pronunciation: 'EI… il-KI-tāb il-KA-bīr ‘aṭ-ṬĀ-wla, wil-KU-tub bi-mi-tā-nil AY-dī-kum' },
      { speaker: 'partner', name: 'أبو حسين، المعلّم البغدادي', ar: 'ممتاز! هسه تعرف إشارة الجنس والجمع و«ال».', fa: 'عالی! حالا این اشارهٔ جنس و جمع و «ال» را می‌شناسی.', pronunciation: 'MUM-tāz! h-SA T-ʿAR-if i-SHĀ-rat il-JINS wil-JAMʿ wil-’AL' },
    ],
    checks: [
      { id: 'iq-prea1-14-c1', skill: 'grammar', prompt: 'جمع «بيت» چیست؟', options: ['بيوت', 'بيتات', 'أبیات', 'أبوات'], answers: ['بيوت'], explanation: '«بيت→بيوت» جمع مکسر است.' },
      { id: 'iq-prea1-14-c2', skill: 'reading', prompt: '«هذا رجل» اشاره به چه چیزی دارد؟', options: ['مرد', 'زن', 'خانه', 'کتاب'], answers: ['مرد'], explanation: '«هذا» برای مذکر؛ «هذي/هاي» برای مؤنث.' },
      { id: 'iq-prea1-14-c3', skill: 'writing', prompt: '«خیابان‌ها» به عراقی کدام است؟', options: ['الشوارع', 'الشارعون', 'الشارعان', 'الشوارعين'], answers: ['الشوارع'], explanation: 'جمع مکسر «شارع→شوارع».' },
      { id: 'iq-prea1-14-c4', skill: 'listening', prompt: '«هذا رجل وهذي امرأة» یعنی؟', options: ['این مرد است و این زن', 'این خانه است و آن زن', 'این مرد و آن خانه', 'زن و مرد اینجایند'], answers: ['این مرد است و این زن'], explanation: '«هذا» مذکر، «هذي» مؤنث؛ پایه‌ای‌ترین فرق جنس در عراقی.' },
      { id: 'iq-prea1-14-c5', skill: 'reading', prompt: '«الشوارع هون ضيقة» یعنی؟', options: ['خیابان‌های اینجا باریک‌اند', 'خیابان‌های اینجا عریض‌اند', 'خیابان‌ها نزدیک‌اند', 'خیابان‌ها دوراند'], answers: ['خیابان‌های اینجا باریک‌اند'], explanation: '«الشوارع» = خیابان‌ها؛ «ضيقة» = باریک (جمع مؤنث).' },
      { id: 'iq-prea1-14-c6', skill: 'listening', prompt: '«الرجال يلعبون كورة» یعنی؟', options: ['مردها فوتبال بازی می‌کنند', 'مردها غذا می‌خورند', 'زن‌ها فوتبال بازی می‌کنند', 'بچه‌ها فوتبال می‌خرند'], answers: ['مردها فوتبال بازی می‌کنند'], explanation: '«يلعبون» = بازی می‌کنند؛ «كورة» = توپ/فوتبال.' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۱۵ (Pre-A1): دستور پایه: فعل مضارع، ملکیت، حروف اضافه و وجود
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-prea1-15-basic-grammar-verbs-possessives-prepositions',
    levelId: 0,
    order: 15,
    section: 'foundation',
    unitId: 'iq-prea1-u7',
    unitTitle: 'بخش ۷: دستور پایهٔ عراقی',
    unitTitleAr: 'قواعد أساسية في العراقي',
    title: 'فعل مضارع، ملکیت و وجود',
    subtitle: 'دا أروح، مال إلك، اكو/ماكو',
    situation: 'مغازهٔ کتاب بغداد: مالکیت اشیا را می‌پرسید، خرید می‌کنید و در صورت نیاز «اكو/ماكو» را به کار می‌برید.',
    teachingFa:
      'هدف: مالکیت را سه‌طور بیان کنید: «كتابي» (کتابم)، «الـ إلك»/«مالك» (مال تو)، و «اكو»/«ماكو» (هست/نیست).\n' +
      'نکته‌های بغدادی: مالکیت با «مال» هم می‌آید: «هذا المال مالك» (این مال توست) — اما رایج‌ترین به فارسی «کتابِ مَن» است: «كتابي»، «سيارتك».',
    durationMinutes: 8,
    sentences: [
      {
        id: 'iq-prea1-15-s1',
        ar: 'كتابي هون',
        fa: 'کتابم اینجاست',
        pronunciation: 'ki-TĀ-bi hon',
        pattern: 'اسم + ضمير الملك (ـي)',
        vocabulary: [
          { word: 'كتابي', meaning: 'کتابم', root: 'ك ت ب', core: true },
        ],
      },
      {
        id: 'iq-prea1-15-s2',
        ar: 'هذي سيارتك',
        fa: 'این ماشین تو است',
        pronunciation: 'HA-thi say-YA-rak',
        pattern: 'اسم + ضمير الملك (ـك)',
        vocabulary: [
          { word: 'سيارتك', meaning: 'ماشین تو', root: 'س ي ر', core: true },
        ],
      },
      {
        id: 'iq-prea1-15-s3',
        ar: 'بيتنا طليع',
        fa: 'خانهٔ ما بالاست',
        pronunciation: 'BEI-ta ṭa-LEEʿ',
        pattern: 'اسم + ضمير الملك (ـنا)',
        vocabulary: [
          { word: 'بيتنا', meaning: 'خانهٔ ما', root: 'ب ي ت', core: true },
          { word: 'طليع', meaning: 'بالا (ببغدادی)', root: 'ط ل ع', core: true },
        ],
      },
      {
        id: 'iq-prea1-15-s4',
        ar: 'هذا قلم إلك',
        fa: 'این قلم مال تو است',
        pronunciation: 'HA-tha QA-lam i-lik',
        pattern: 'مال تو (إعرابية إلك)',
        vocabulary: [
          { word: 'إلك', meaning: 'مال تو (مرد)', root: 'ل ك', core: true },
        ],
      },
      {
        id: 'iq-prea1-15-s5',
        ar: 'هذولي مالچم',
        fa: 'این‌ها مال شماست (جمع)',
        pronunciation: 'ha-thoo-LI MAL-cham',
        pattern: 'هذا الجمع + مال + كم',
        vocabulary: [
          { word: 'هذولي', meaning: 'این‌ها (جمع)', root: 'هـ ذ ا', core: true },
          { word: 'مال چم', meaning: 'مال شما', root: 'م ل ك', core: true },
        ],
      },
      {
        id: 'iq-prea1-15-s6',
        ar: 'اكو سؤال؟',
        fa: 'سؤال هست؟',
        pronunciation: 'a-KO su-WĀL',
        pattern: 'اكو + اسم نكرة',
        vocabulary: [
          { word: 'سؤال', meaning: 'سؤال', root: 'س ء ل', core: true },
        ],
      },
      {
        id: 'iq-prea1-15-s7',
        ar: 'ماكو وقت',
        fa: 'وقت نیست',
        pronunciation: 'MĀ-ko waq-ITT',
        pattern: 'ماكو + اسم',
        vocabulary: [
          { word: 'وقت', meaning: 'وقت', root: 'و ق ت', core: true },
        ],
      },
      {
        id: 'iq-prea1-15-s8',
        ar: 'هون بانزين اكو؟',
        fa: 'اینجا بنزین هست؟',
        pronunciation: 'hon BĀN-zeen a-KO',
        pattern: 'مكان + اسم + اكو',
        vocabulary: [
          { word: 'بانزين', meaning: 'بنزین', root: 'ب ن ز', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'learner', ar: 'هذا الكتاب مالك؟', fa: 'این کتاب مال تو است؟', pronunciation: 'HA-tha il-KI-tāb MĀ-lak?' },
      { speaker: 'partner', name: 'صاحب المكتبة', ar: 'أيوه، إلك؟', fa: 'بله، (برای) تو؟', pronunciation: 'AY-wa, ʔIL-ak?' },
      { speaker: 'learner', ar: 'لا، أيوه، أريدة.', fa: 'نه (مال من نیست)، بله (ببخشید)، آن را می‌خواهم.', pronunciation: 'LĀ, AY-wa, a-RĪ-da' },
      { speaker: 'partner', name: 'صاحب المكتبة', ar: 'أوكي، هسة نكتب الحساب.', fa: 'باشه، الان فاکتور را می‌نویسیم.', pronunciation: 'O-KEI, h-sa N-KUB il-Ḥi-SĀB' },
    ],
    checks: [
      { id: 'iq-prea1-15-c1', skill: 'reading', prompt: '«بيتنا طليع» یعنی؟', options: ['خانه‌مان بالاست', 'خانه‌مان بزرگ است', 'خانه‌مان ارزان است', 'خانه‌مان نزدیک است'], answers: ['خانه‌مان بالاست'], explanation: '«بيتنا» = خانه‌مان؛ «طليع» = بالا.' },
      { id: 'iq-prea1-15-c2', skill: 'grammar', prompt: 'مالکیت جمع «مال شما» به عراقی کدام است؟', options: ['مال چم', 'مالي', 'مالك', 'مالهم'], answers: ['مال چم'], explanation: '«مال» + ضمیر جمع «چم/كم».' },
      { id: 'iq-prea1-15-c3', skill: 'listening', prompt: '«ماكو وقت» یعنی؟', options: ['وقت نیست', 'وقت هست', 'وقت کم است', 'وقت را نمی‌دانم'], answers: ['وقت نیست'], explanation: '«ماكو» = نیست.' },
      { id: 'iq-prea1-15-c4', skill: 'writing', prompt: '«کتابم اینجاست» به عراقی بنویسید:', options: ['كتابي هون', 'كتابك هون', 'كتابنا هون', 'كتابهم هون'], answers: ['كتابي هون'], explanation: '«ـی» مالکیت من؛ «هون» = اینجا.' },
      { id: 'iq-prea1-15-c5', skill: 'reading', prompt: '«هذولي مالچم» یعنی؟', options: ['اینها مال شماست', 'این مال من است', 'این مال توست', 'اینها مال ماست'], answers: ['اینها مال شماست'], explanation: '«هذولي» = اینها؛ «مالچم» = مالِ شما (جمع).' },
      { id: 'iq-prea1-15-c6', skill: 'listening', prompt: '«اكو سؤال؟» یعنی؟', options: ['سوالی هست؟', 'سوالی نیست؟', 'سؤال می‌پرسی؟', 'دنبال سؤال می‌گردی؟'], answers: ['سوالی هست؟'], explanation: '«اكو» = هست؛ الگوی سؤال با «اكو + اسم».' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۱۶ (Pre-A1): آشنایی روزمره: خانواده، خانه، علاقه‌ها و کلاس
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-prea1-16-everyday-people-family-home-class',
    levelId: 0,
    order: 16,
    section: 'everyday',
    unitId: 'iq-prea1-u8',
    unitTitle: 'بخش ۸: زندگی روزمره و بازار',
    unitTitleAr: 'الحياة اليومية والسوق',
    title: 'آشنایی روزمره: خانواده و کلاس',
    subtitle: 'معرفی در صنف، خانهٔ بغدادی و علاقه‌ها',
    situation: 'کلاس زیارت و زیارتگاه کربلا: معلم از شما می‌پرسد اهل کجایید، چه می‌آموزید، و هم‌کلاسی‌ها را معرفی می‌کنید.',
    teachingFa:
      'هدف: سه جایگاه را بازی کنید: «دانشجو»، «زائر» و «مهمان»؛ و در هر سه دربارهٔ خانواده، علاقه و درس خواندن حرف بزنید.\n' +
      'نکته‌های بغدادی: «معلم/أستاذة». «مزينه؟» (خوبین؟) خیلی رایج است. «خۆشم می‌آید» به عراقی می‌شود «یعجبني».',
    durationMinutes: 8,
    sentences: [
      {
        id: 'iq-prea1-16-s1',
        ar: 'أنا طالب أتعلم العربية',
        fa: 'من دانشجوی یادگیری عربی‌ام',
        pronunciation: 'a-na ṬĀ-lib a-tʿa-llam il-ʿa-ra-BI-yya',
        pattern: 'طالب + مضارع',
        vocabulary: [
          { word: 'أتعلم', meaning: 'یاد می‌گیرم', root: 'ع ل م', core: true },
        ],
      },
      {
        id: 'iq-prea1-16-s2',
        ar: 'أهلي بإيران بس ساكن هون',
        fa: 'خانواده‌ام در ایران‌اند ولی اینجا زندگی می‌کنم',
        pronunciation: 'AH-li bi-i-RĀN bas SĀ-kin hon',
        pattern: 'بس (لكن) + جملة',
        vocabulary: [
          { word: 'بس', meaning: 'اما/ولی (ببغدادی)', root: 'ب س', core: true },
        ],
      },
      {
        id: 'iq-prea1-16-s3',
        ar: 'هذي الأستاذة زينب',
        fa: 'این استاد خانم زینب است',
        pronunciation: 'HA-thi l-us-TĀ-tha zei-NAB',
        pattern: 'هذي + لقب مؤنث',
        vocabulary: [
          { word: 'الأستاذة', meaning: 'خانم استاد', root: 'ء س ت', core: true },
        ],
      },
      {
        id: 'iq-prea1-16-s4',
        ar: 'تعجبني الموسيقى',
        fa: 'موسیقی خوشم می‌آید (دوست دارم)',
        pronunciation: 'taʿ-jeb-ni l-moo-SEE-qa',
        pattern: 'يعجبني + اسم',
        vocabulary: [
          { word: 'يعجبني', meaning: 'خوشم می‌آید', root: 'ع ج ب', core: true },
        ],
      },
      {
        id: 'iq-prea1-16-s5',
        ar: 'مزينه؟',
        fa: 'خوبین؟ (جمع) / خوب شدید؟',
        pronunciation: 'MI-zei-na?',
        pattern: 'سؤال حال جمعي',
        vocabulary: [
          { word: 'مزينه', meaning: 'خوبین؟ / خوب هستید؟', root: 'ز ي ن', core: true },
        ],
      },
      {
        id: 'iq-prea1-16-s6',
        ar: 'أحب السفر',
        fa: 'سفر را دوست دارم',
        pronunciation: 'a-ḤIB is-SA-far',
        pattern: 'أحب + اسم',
        vocabulary: [
          { word: 'السفر', meaning: 'سفر', root: 'س ف ر', core: true },
        ],
      },
      {
        id: 'iq-prea1-16-s7',
        ar: 'البيت طليع ونظيف',
        fa: 'خانه بالاست و تمیز است',
        pronunciation: 'il-BEIT ṭa-LEEʿ wi NA-ḍeef',
        pattern: 'صفة + و + صفة',
        vocabulary: [
          { word: 'نظيف', meaning: 'تمیز', root: 'ن ظ ف', core: true },
        ],
      },
      {
        id: 'iq-prea1-16-s8',
        ar: 'أختي تشتغل بالمستشفى',
        fa: 'خواهرم در بیمارستان کار می‌کند',
        pronunciation: 'ukh-TI tish-TA-ghil bil-mus-TASH-fa',
        pattern: 'اسم + فعل مضارع + مكان',
        vocabulary: [
          { word: 'تشتغل', meaning: 'کار می‌کند', root: 'ش غ ل', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'الأستاذة زينب', ar: 'منين انته؟', fa: 'اهل کجایی؟', pronunciation: 'M-NAIN ʔIN-ta?' },
      { speaker: 'learner', ar: 'اني من إيران، من طهران.', fa: 'من ایرانی، از تهران.', pronunciation: 'A-ni min ī-RĀN, min ṬAH-rān' },
      { speaker: 'partner', name: 'الأستاذة زينب', ar: 'شنو تحب أكثر شي؟', fa: 'چه چیزی را بیشتر دوست داری؟', pronunciation: 'SHI-no T-ḤIB AK-thar SHI?' },
      { speaker: 'learner', ar: 'تعجبني الموسيقى والسفر.', fa: 'موسیقی و سفر را دوست دارم.', pronunciation: 'taʿ-JI-bni il-MOO-si-qā wil-SA-far' },
    ],
    checks: [
      { id: 'iq-prea1-16-c1', skill: 'reading', prompt: '«تعجبني الموسيقى» یعنی؟', options: ['موسیقی را دوست دارم', 'موسیقی را شنیدم', 'موسیقی ندارم', 'موسیقی را می‌سازم'], answers: ['موسیقی را دوست دارم'], explanation: '«يعجبني» = خوشم می‌آید.' },
      { id: 'iq-prea1-16-c2', skill: 'listening', prompt: '«مزينه؟» یعنی؟', options: ['خوبین؟', 'کجا بودی؟', 'اهل کجایی؟', 'اسمت چی بود؟'], answers: ['خوبین؟'], explanation: '«مزينه؟» پرسش حالِ جمعِ گرم است.' },
      { id: 'iq-prea1-16-c3', skill: 'grammar', prompt: 'در عراقی «خواهرم در بیمارستان کار می‌کند» کدام درست است؟', options: ['أختي تشتغل بالمستشفى', 'أختي نظيف بالمستشفى', 'أختي تعجبني بالمستشفى', 'أختي أگعد بالمستشفى'], answers: ['أختي تشتغل بالمستشفى'], explanation: '«تشتغل» = کار می‌کند.' },
      { id: 'iq-prea1-16-c4', skill: 'writing', prompt: '«خواهرم در بیمارستان کار می‌کند» به عراقی بنویسید:', options: ['أختي تشتغل بالمستشفى', 'أختي تلعب بالصالة', 'أمّي تطبخ بالمطبخ', 'إمّي تگعد على الكرسي'], answers: ['أختي تشتغل بالمستشفى'], explanation: '«تشتغل» = کار می‌کند؛ «بالمستشفى» = در بیمارستان.' },
      { id: 'iq-prea1-16-c5', skill: 'reading', prompt: '«أهلي بإيران بس ساكن هون» یعنی؟', options: ['خانواده‌ام اهل ایران‌اند ولی من اینجا زندگی می‌کنم', 'خانواده‌ام اینجا زندگی می‌کنند', 'ایران را دوست دارم', 'تهران بزرگ است'], answers: ['خانواده‌ام اهل ایران‌اند ولی من اینجا زندگی می‌کنم'], explanation: '«أهلي» = خانواده‌ام؛ «بس» = ولی؛ «ساكن» = ساکن‌ام.' },
      { id: 'iq-prea1-16-c6', skill: 'listening', prompt: '«تعجبني الموسيقى» یعنی؟', options: ['موسیقی را دوست دارم', 'موسیقی گوش نمی‌کنم', 'موسیقی سخت است', 'موسیقی ندارم'], answers: ['موسیقی را دوست دارم'], explanation: '«تعجبني» = خوش می‌آید به من = دوست دارم.' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۱۷ (Pre-A1): خرید ساده، سفارش غذا، جهت‌ها و زمان
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-prea1-17-everyday-shopping-food-directions',
    levelId: 0,
    order: 17,
    section: 'everyday',
    unitId: 'iq-prea1-u8',
    unitTitle: 'بخش ۸: زندگی روزمره و بازار',
    unitTitleAr: 'الحياة اليومية والسوق',
    title: 'خرید ساده، سفارش غذا و جهت‌ها',
    subtitle: 'بكم، أريد واحد، وين مطعم …',
    situation: 'خیابان کربلا: خرید خربزه، سفارش غذا در رستوران چدری، و پرسیدن جهت هتل.',
    teachingFa:
      'هدف: چهار کار زنده: قیمت پرسیدن («بكم هذا؟»)، سفارش دادن («أريد …»)، جهت پرسیدن («وين … لو سمحت؟») و درخواست فاکتور («أريد الحساب؟»).\n' +
      'نکته‌های بغدادی: «چدری» چلوگوشت عراقی؛ «البرغل» بلغور؛ «طبق» = بشقاب/پرس.',
    durationMinutes: 8,
    sentences: [
      {
        id: 'iq-prea1-17-s1',
        ar: 'بكم هذا؟',
        fa: 'این چند است؟',
        pronunciation: 'bi-KAM HA-tha',
        pattern: 'بكم + اسم إشارة',
        vocabulary: [
          { word: 'بكم', meaning: 'چند است (قیمت)', root: 'ك م م', core: true },
        ],
      },
      {
        id: 'iq-prea1-17-s2',
        ar: 'غالي وايد؟',
        fa: 'خیلی گرانه؟',
        pronunciation: 'GHĀ-li WĀ-yid',
        pattern: 'صفة + وايد + سؤال',
        vocabulary: [
          { word: 'غالي', meaning: 'گران', root: 'غ ل و', core: true },
        ],
      },
      {
        id: 'iq-prea1-17-s3',
        ar: 'اريد واحد چدری وطبق رز',
        fa: 'یک چدری و یک پرس برنج می‌خواهم',
        pronunciation: 'a-RID WAH-id CHAD-ri wi ṬA-bag RUZ',
        pattern: 'اريد + رقم + مأكول',
        vocabulary: [
          { word: 'اريد', meaning: 'می‌خواهم', root: 'ر و د', core: true },
          { word: 'طبق', meaning: 'پرس/دیس', root: 'ط ب ق', core: true },
        ],
      },
      {
        id: 'iq-prea1-17-s4',
        ar: 'وين مطعم الچدری؟',
        fa: 'رستوران چدری کجاست؟',
        pronunciation: 'WEIN maṭ-‘AM il-CHAD-ri',
        pattern: 'وين + ظرف مكان',
        vocabulary: [
          { word: 'مطعم', meaning: 'رستوران', root: 'ط ع م', core: true },
        ],
      },
      {
        id: 'iq-prea1-17-s5',
        ar: 'على طول بعدين ع اليسار',
        fa: 'مستقیم برو بعد سمت چپ',
        pronunciation: 'ʿa-LĀ ṬŌL, baʿ-DEIN ʿa-l-yi-SĀR',
        pattern: 'تعبير اتجاهي (على طول)',
        vocabulary: [
          { word: 'على طول', meaning: 'مستقیم', root: 'ط و ل', core: true },
          { word: 'اليسار', meaning: 'چپ', root: 'ي س ر', core: true },
        ],
      },
      {
        id: 'iq-prea1-17-s6',
        ar: 'كم الحساب لو سمحت؟',
        fa: 'فاکتور چند می‌شود، لطفاً؟',
        pronunciation: 'kam il-ḥi-SĀB, law sa-maḥT?',
        pattern: 'طلب الفاتورة',
        vocabulary: [
          { word: 'الحساب', meaning: 'فاکتور/حساب', root: 'ح س ب', core: true },
          { word: 'لو سمحت', meaning: 'لطفاً (به مرد)', root: 'س م ح', core: true },
        ],
      },
      {
        id: 'iq-prea1-17-s7',
        ar: 'احسب هذولي؟',
        fa: 'این‌ها را برایم حساب کن؟',
        pronunciation: 'IḤ-seb ha-THOO-li?',
        pattern: 'فعل أمر + اسم إشارة',
        vocabulary: [
          { word: 'احسب', meaning: 'حساب کن', root: 'ح س ب', core: true },
        ],
      },
      {
        id: 'iq-prea1-17-s8',
        ar: 'المحل مقفول',
        fa: 'مغازه تعطیل است',
        pronunciation: 'il-MA-ḥall MAQ-FOOL',
        pattern: 'صفة (مقفول) + مكان',
        vocabulary: [
          { word: 'مقفول', meaning: 'بسته', root: 'ق ف ل', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'النادل', ar: 'هلا بيك، شنو تريد؟', fa: 'به روی چشم، چی می‌خواهید؟', pronunciation: 'HA-lā BEI-k, SHI-no T-REE-d?' },
      { speaker: 'learner', ar: 'اريد واحد چدری وطبق رز.', fa: 'یک چدری و یک پرس برنج می‌خواهم.', pronunciation: 'a-REE-d WĀ-ḥid CHA-dri w-ṬA-baʔ RAZ' },
      { speaker: 'partner', name: 'النادل', ar: 'أوكي، وتريد شي تاني؟', fa: 'باشه؛ چیز دیگری هم می‌خواهید؟', pronunciation: 'O-KEI, wi-T-REED SHI TĀ-ni?' },
      { speaker: 'learner', ar: 'اريد چاي لو سمحت.', fa: 'یک چای لطفاً.', pronunciation: 'a-REE-d CHĀY lo sa-MAḤ-t' },
    ],
    checks: [
      { id: 'iq-prea1-17-c1', skill: 'listening', prompt: '«بكم هذا؟» یعنی؟', options: ['این چند است؟', 'این چیه؟', 'این کیه؟', 'این کجاست؟'], answers: ['این چند است؟'], explanation: '«بکم» = قیمت/چند.' },
      { id: 'iq-prea1-17-c2', skill: 'grammar', prompt: '«اريد واحد چدری» یعنی؟', options: ['یک چدری می‌خواهم', 'یک چدری خورده‌ام', 'یک چدری پخته‌ام', 'یک چدری فروخته‌ام'], answers: ['یک چدری می‌خواهم'], explanation: '«اريد» = می‌خواهم.' },
      { id: 'iq-prea1-17-c3', skill: 'reading', prompt: '«على طول بعدين ع اليسار» یعنی؟', options: ['مستقیم برو بعد سمت چپ', 'به راست بپیچ', 'آنجا نرو', 'دور بزن و برو'], answers: ['مستقیم برو بعد سمت چپ'], explanation: '«على طول» = مستقیم؛ «ع اليسار» = سمت چپ.' },
      { id: 'iq-prea1-17-c4', skill: 'writing', prompt: '«یک چدری می‌خواهم» به عراقی بنویسید:', options: ['اريد واحد چدری', 'اريد واحد رز', 'اريد اثنين چدری', 'اريد چاي'], answers: ['اريد واحد چدری'], explanation: '«واحد» = یک (الگوی سفارش)؛ «اريد» = می‌خواهم.' },
      { id: 'iq-prea1-17-c5', skill: 'listening', prompt: '«وين مطعم الچدری؟» یعنی؟', options: ['رستوران چدری کجاست؟', 'چدری چیست؟', 'چدری چند است؟', 'چدری مال کیست؟'], answers: ['رستوران چدری کجاست؟'], explanation: '«وين» = کجا؛ «مطعم» = رستوران.' },
      { id: 'iq-prea1-17-c6', skill: 'reading', prompt: '«المحل مقفول» یعنی؟', options: ['مغازه بسته است', 'مغازه باز است', 'مغازه نزدیک است', 'مغازه مال من است'], answers: ['مغازه بسته است'], explanation: '«المحل» = مغازه؛ «مقفول» = بسته.' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۱۸ (Pre-A1): گفت‌وگوی کوتاه اجتماعی: آشنایی و خانه
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-prea1-18-short-conversations-social-home',
    levelId: 0,
    order: 18,
    section: 'everyday',
    unitId: 'iq-prea1-u9',
    unitTitle: 'بخش ۹: گفت‌وگوی کوتاه',
    unitTitleAr: 'محادثة قصيرة',
    title: 'گفت‌وگوی کوتاه: آشنایی و خانه',
    subtitle: 'ضيافة بغدادی، چای چلبجی و گپ با همسایه',
    situation: 'مهمانی شب در خانهٔ دوست بغدادی: با مهمان‌ها گپ می‌زنید، چای می‌نوشید و از زندگی بغداد می‌پرسید.',
    teachingFa:
      'هدف: سه گپ ساده مهمان‌پذیر: «كيفك؟» (چطورین»)، «چای لو چلبجي؟» و «أهلاً وسهلاً» را در بافت پذیرایی عراقی بازی کنید.\n' +
      'نکته‌های بغدادی: «چلبجي» = چای‌دار/چایچی (فردی که چای می‌آورد) — محال بغداد است! همین امروز بشنویدش.',
    durationMinutes: 9,
    sentences: [
      {
        id: 'iq-prea1-18-s1',
        ar: 'أهلاً وسهلاً، حياكم الله',
        fa: 'خوش آمدید، به روی چشم خوش آمدید',
        pronunciation: 'AH-lan wa SA-hlan, ḤAY-yakum ALLĀH',
        pattern: 'تحية الضيافة',
        vocabulary: [
          { word: 'حياكم الله', meaning: 'خداوند شما را عزت دهد (خوش آمدید)', root: 'ح ي ي', core: true },
        ],
      },
      {
        id: 'iq-prea1-18-s2',
        ar: 'چای لو چلبجي؟',
        fa: 'چای می‌خوری؟ یا چایچی بیاورم؟',
        pronunciation: 'CHĀI LAW chal-BA-gchi?',
        pattern: 'خيار الضيافة (لو؟)',
        vocabulary: [
          { word: 'چلبجي', meaning: 'چایچی (چای‌آور) — واژهٔ بغدادی', root: 'چ ل ب', core: true },
        ],
      },
      {
        id: 'iq-prea1-18-s3',
        ar: 'كيفك يا أستاذ؟',
        fa: 'چطورید آقا/خانم؟',
        pronunciation: 'KEI-fak yĀ us-TĀTH',
        pattern: 'كيفك + منادى',
        vocabulary: [
          { word: 'كيفك', meaning: 'چطورین (شما)', root: 'ك ي ف', core: true },
        ],
      },
      {
        id: 'iq-prea1-18-s4',
        ar: 'الحمد لله على هذه النعمة',
        fa: 'خدا را شکر برای این نعمت (چای)',
        pronunciation: 'il-ḥam-du lillāhi ‘a-ha-thi n-niʿ-ma',
        pattern: 'شكر ضيافة تقليدية',
        vocabulary: [
          { word: 'النعمة', meaning: 'نعمت', root: 'ن ع م', core: true },
        ],
      },
      {
        id: 'iq-prea1-18-s5',
        ar: 'بيتكم طليع؟',
        fa: 'خانه‌تان بالاست؟',
        pronunciation: 'BEI-ta-kum ṭa-LEEʿ?',
        pattern: 'سؤال عن المنزل',
        vocabulary: [
          { word: 'بيتكم', meaning: 'خانهٔ شما', root: 'ب ي ت', core: true },
        ],
      },
      {
        id: 'iq-prea1-18-s6',
        ar: 'لا، بيتنا بالأسفل',
        fa: 'نه، خانهٔ ما پایین است',
        pronunciation: 'lā, BEI-ta bil-AS-fal',
        pattern: 'نفي + مكان',
        vocabulary: [
          { word: 'بالأسفل', meaning: 'در پایین', root: 'س ف ل', core: true },
        ],
      },
      {
        id: 'iq-prea1-18-s7',
        ar: 'شنو رأيك ببغداد؟',
        fa: 'نظرت دربارهٔ بغداد چیست؟',
        pronunciation: 'SHI-nu RAʿ-yak bi-BAGH-dād?',
        pattern: 'شنو رأيك + مكان',
        vocabulary: [
          { word: 'رأيك', meaning: 'نظرت', root: 'ر ء ي', core: true },
        ],
      },
      {
        id: 'iq-prea1-18-s8',
        ar: 'بغداد حلوة على طول',
        fa: 'بغداد همیشه دیدنی است',
        pronunciation: 'BAGH-dād ḤIL-wa ‘a-LĀ ṬŌL',
        pattern: 'صفة + ظرف دائم (على طول)',
        vocabulary: [
          { word: 'بغداد', meaning: 'بغداد (پایتخت عراق)', root: 'ب غ د', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'المضيف', ar: 'أهلاً وسهلاً بيك، تفضل اقعد.', fa: 'خوش آمدید، لطفاً بنشینید.', pronunciation: 'AH-lan wa SA-hlan BEI-k, T-FAḌ-ḍal ʔUʿ-ud' },
      { speaker: 'learner', ar: 'شكراً، هذي ضيافة حلوة.', fa: 'ممنون، مهمانی قشنگی است.', pronunciation: 'SHUK-ran, HĀ-dhi DHI-YĀ-fa ḤIL-wa' },
      { speaker: 'partner', name: 'المضيف', ar: 'چای لو چلبجي؟', fa: 'چای می‌خوری یا چایچی بیاورم؟', pronunciation: 'CHĀY lo CHIL-ba-ji?' },
      { speaker: 'learner', ar: 'چاي لو سمحت.', fa: 'چای لطفاً.', pronunciation: 'CHĀY lo sa-MAḤ-t' },
    ],
    checks: [
      { id: 'iq-prea1-18-c1', skill: 'reading', prompt: '«چلبجي» یعنی چه؟', options: ['چایچی', 'قهوه‌چی', 'نانوا', 'قصاب'], answers: ['چایچی'], explanation: '«چلبجي» واژهٔ عثمانی-بغدادی به‌معنای چای‌آور/چای‌دار است.' },
      { id: 'iq-prea1-18-c2', skill: 'listening', prompt: 'مهماندار بغدادی چه می‌گوید برای «خوش آمدید»؟', options: ['أهلاً وسهلاً', 'مع السلامة', 'هسه', 'ماكو'], answers: ['أهلاً وسهلاً'], explanation: '«أهلاً وسهلاً» خوش آمدیدِ گرم عراقی است؛ «حياكم الله» هم رایج است.' },
      { id: 'iq-prea1-18-c3', skill: 'grammar', prompt: '«چای می‌خوری؟» به عراقی کدام است؟', options: ['چاي لو چلبجي؟', 'وين الحمام؟', 'شسمت؟', 'هذا بكم؟'], answers: ['چاي لو چلبجي؟'], explanation: 'قالبِ «X لو Y؟» برای انتخاب بین دو گزینه است.' },
      { id: 'iq-prea1-18-c4', skill: 'writing', prompt: '«چای یا چلبجی؟» به عراقی بنویسید:', options: ['چای لو چلبجي؟', 'چای ولا چلبجي؟', 'چای ليش چلبجي؟', 'چای أم چلبجي؟'], answers: ['چای لو چلبجي؟'], explanation: '«لو» = یا؛ انتخاب بین دو نوع چای.' },
      { id: 'iq-prea1-18-c5', skill: 'reading', prompt: '«بيتنا بالأسفل» یعنی؟', options: ['خانهٔ ما پایین است', 'خانهٔ ما بالا است', 'خانهٔ ما دور است', 'خانهٔ ما نزدیک است'], answers: ['خانهٔ ما پایین است'], explanation: '«بالأسفل» = در پایین؛ نقطه مقابل «بالأعلى».' },
      { id: 'iq-prea1-18-c6', skill: 'listening', prompt: '«شنو رأيك ببغداد؟» یعنی؟', options: ['نظرت دربارهٔ بغداد چیست؟', 'بغداد دوست داری؟', 'بغداد کجاست؟', 'از بغداد آمدی؟'], answers: ['نظرت دربارهٔ بغداد چیست؟'], explanation: '«رأيك» = نظر تو؛ «شنو» = چه.' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۱۹ (Pre-A1): مکالمهٔ خرید، سفارش غذا، پرسیدن آدرس
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-prea1-19-short-conversations-city-cafe-shop',
    levelId: 0,
    order: 19,
    section: 'everyday',
    unitId: 'iq-prea1-u9',
    unitTitle: 'بخش ۹: گفت‌وگوی کوتاه',
    unitTitleAr: 'محادثة قصيرة',
    title: 'مکالمه: خرید، سفارش غذا و آدرس',
    subtitle: 'داخل السوق والكافتيريا والشارع',
    situation: 'در بازار تاریخی کربلا و کافه‌ای نزدیک حرم: پرسیدن آدرس، سفارش غذا و چانه‌زنی ساده.',
    teachingFa:
      'هدف: سه گفت‌وگوی زندهٔ بیرون از خانه: خرید («بكم هذا؟»)، سفارش در کافه («أريد …») و پرسیدن آدرس («وين … لو سمحت؟»).\n' +
      'نکتهٔ بغدادی: «باقي» = باقی‌مانده (پول). «ياشوف»؟ نه — «تفضل» = بفرمایید. چانه‌زنی: «غالي وايد؛ سويه أرخص؟» = خیلی گرانه، ارزان‌تر نمی‌شود؟',
    durationMinutes: 9,
    sentences: [
      {
        id: 'iq-prea1-19-s1',
        ar: 'بكم هذي؟',
        fa: 'این چند است؟',
        pronunciation: 'bi-KAM HA-thi',
        pattern: 'بكم + اسم إشارة مؤنث',
        vocabulary: [
          { word: 'بكم', meaning: 'چند است', root: 'ك م م', core: true },
        ],
      },
      {
        id: 'iq-prea1-19-s2',
        ar: 'سويه أرخص؟',
        fa: 'ارزان‌تر نمی‌شود؟',
        pronunciation: 'SAW-weh ar-ḤAṢ?',
        pattern: 'سویه + صفة تفضيل',
        vocabulary: [
          { word: 'سويه', meaning: 'می‌شود (کنی)', root: 'س و ي', core: true },
          { word: 'أرخص', meaning: 'ارزان‌تر', root: 'ر خ ص', core: true },
        ],
      },
      {
        id: 'iq-prea1-19-s3',
        ar: 'تفضل، هذي باقي 5 آلاف',
        fa: 'بفرمایید، این باقی‌مانده‌اش ۵ هزار است',
        pronunciation: 'ta-FA-ṣṣal, HA-thi BĀ-qi ḳHAM-sa ālĀF',
        pattern: 'تفضل + باقي (مثل)',
        vocabulary: [
          { word: 'تفضل', meaning: 'بفرمایید', root: 'ف ض ل', core: true },
          { word: 'باقي', meaning: 'باقی‌مانده', root: 'ب ق ي', core: true },
        ],
      },
      {
        id: 'iq-prea1-19-s4',
        ar: 'أريد گهوة سوداء وگطعة حلو',
        fa: 'یک قهوهٔ سیاه و یک برش شیرینی می‌خواهم',
        pronunciation: 'a-RID GAH-wa SAW-da wi QIT-ʿat ḤIL-wi',
        pattern: 'أريد + مأكول/مشروب',
        vocabulary: [
          { word: 'گهوة سوداء', meaning: 'قهوهٔ تلخ/مشکی', root: 'ق هـ و', core: true },
        ],
      },
      {
        id: 'iq-prea1-19-s5',
        ar: 'وين الكافتيريا الأقرب؟',
        fa: 'نزدیک‌ترین کافه کجاست؟',
        pronunciation: 'WEIN il-ka-fee-TER-ya il-AQ-rab',
        pattern: 'وين + اسم تفضيل',
        vocabulary: [
          { word: 'الكافتيريا', meaning: 'کافه', root: 'ك ف ت', core: true },
        ],
      },
      {
        id: 'iq-prea1-19-s6',
        ar: 'ورا هذا المبنى',
        fa: 'پشت این ساختمان است',
        pronunciation: 'wa-RRĀ HA-tha l-MAB-na',
        pattern: 'ورا + اسم إشارة',
        vocabulary: [
          { word: 'وراء', meaning: 'پشت', root: 'و ر ا', core: true },
          { word: 'المبنى', meaning: 'ساختمان', root: 'ب ن ي', core: true },
        ],
      },
      {
        id: 'iq-prea1-19-s7',
        ar: 'أريد أصل للحرم',
        fa: 'می‌خواهم به حرم برسم',
        pronunciation: 'a-RID Ā-ṣil lil-ḤA-ram',
        pattern: 'أريد + فعل مضارع منصوب',
        vocabulary: [
          { word: 'أصل', meaning: 'برسم (ببغدادی)', root: 'و ص ل', core: true },
          { word: 'الحرم', meaning: 'حرم (عتبات)', root: 'ح ر م', core: true },
        ],
      },
      {
        id: 'iq-prea1-19-s8',
        ar: 'شكرا، تدليتني هون',
        fa: 'ممنون، من را به «اینجا» راهنمایی کردی',
        pronunciation: 'SHUK-ran, dal-lay-TA-ni hon',
        pattern: 'دلّ + ضمير + مفعول مكاني',
        vocabulary: [
          { word: 'تدليتني', meaning: 'مرا راهنمایی کردی (دلّ)', root: 'د ل ل', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'البائع', ar: 'تفضل، هذا أحلى شي عندي.', fa: 'بفرمایید، این بهترین چیز من است.', pronunciation: 'T-FAḌ-ḍal, HA-tha AḤ-la SHI ʿIN-di' },
      { speaker: 'learner', ar: 'بكم هذا؟', fa: 'این چند است؟', pronunciation: 'bi-CHAM HA-tha?' },
      { speaker: 'partner', name: 'البائع', ar: 'عشرة آلاف، وهاي هاي خمستلاف.', fa: 'ده هزار، ولی این یکی پنج هزار.', pronunciation: 'ʿISH-ra Ā-lāf, wi HĀ-y HĀ-y KHAMS-TA-lāf' },
      { speaker: 'learner', ar: 'أوكي، أريد هذا.', fa: 'باشه، همین را می‌خواهم.', pronunciation: 'O-KEI, a-REE-d HA-tha' },
    ],
    checks: [
      { id: 'iq-prea1-19-c1', skill: 'listening', prompt: '«سويه أرخص؟» یعنی؟', options: ['ارزان‌تر نمی‌شود؟', 'گران‌تر است؟', 'رایگان است؟', 'جنس خوبی است؟'], answers: ['ارزان‌تر نمی‌شود؟'], explanation: '«سويه» = می‌شود؛ «أرخص» = ارزان‌تر.' },
      { id: 'iq-prea1-19-c2', skill: 'reading', prompt: '«تفضل» در مغازه یعنی؟', options: ['بفرمایید', 'مع السلامة', 'ماكو', 'اسف'], answers: ['بفرمایید'], explanation: '«تفضل» = بفرمایید (وقتی چیزی تعارف می‌کنید).' },
      { id: 'iq-prea1-19-c3', skill: 'grammar', prompt: '«أريد أصل للحرم» یعنی؟', options: ['می‌خواهم به حرم برسم', 'از حرم آمده‌ام', 'سوی حرم می‌روم', 'حرم را دوست دارم'], answers: ['می‌خواهم به حرم برسم'], explanation: '«أريد أصل» = می‌خواهم برسم.' },
      { id: 'iq-prea1-19-c4', skill: 'writing', prompt: '«گهوهٔ سیاه می‌خواهم» به عراقی بنویسید:', options: ['أريد گهوة سوداء', 'أريد چاي أسود', 'أريد گهوة بيضاء', 'أريد ماء'], answers: ['أريد گهوة سوداء'], explanation: '«سیاه» به عراقی «سوداء/أسود»؛ این ترکیب برای قهوه رایج است.' },
      { id: 'iq-prea1-19-c5', skill: 'listening', prompt: '«ورا هذا المبنى» یعنی؟', options: ['پشت این ساختمان', 'جلوی این ساختمان', 'داخل این ساختمان', 'بالای این ساختمان'], answers: ['پشت این ساختمان'], explanation: '«ورا» = پشت؛ نقطه مقابل «قدام».' },
      { id: 'iq-prea1-19-c6', skill: 'reading', prompt: '«شكراً، تدليتني هون» یعنی؟', options: ['ممنون، راهنماییم کردی اینجا', 'ممنون از چای', 'خداحافظ', 'بفرما بنشین'], answers: ['ممنون، راهنماییم کردی اینجا'], explanation: '«تدليتني» = راهنماییم کردی؛ تشکر برای راهنمایی مسیر.' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۲۰ (Pre-A1): جمع‌بندی جامع: خواندن، شنیدن، نوشتن و ساخت جمله
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-prea1-20-language-skills-capstone',
    levelId: 0,
    order: 20,
    section: 'fluency',
    unitId: 'iq-prea1-u10',
    unitTitle: 'بخش ۱۰: مهارت‌های زبانی عراقی',
    unitTitleAr: 'مهارات لغوية أساسية',
    title: 'جمع‌بندی جامع مهارت‌های عراقی',
    subtitle: 'امتحان پایانی Pre-A1: از السلام تا چدری',
    situation: 'آزمون پایانی دورهٔ عراقی مقدماتی در کربلا: چهار مهارت (خواندن، شنیدن، نوشتن، گفتن) را در بافت بازار و مهمان‌نوازی امتحان می‌دهید.',
    teachingFa:
      'هدف: همهٔ آنچه تا اینجا آموخته‌اید را یک‌جا به کار ببرید: سلام، معرفی، خرید، غذا و جهت‌ها — در یک سفر کوتاه ذهنی به بازار کربلا.\n' +
      'این درس پایان Pre-A1 است؛ اگر در این درس موفق شدید، آمادهٔ A1 عراقی هستید.',
    durationMinutes: 10,
    sentences: [
      {
        id: 'iq-prea1-20-s1',
        ar: 'أهلاً وسهلاً بيكم بزيارة كربلاء',
        fa: 'به روی چشم، خوش آمدید به زیارت کربلا',
        pronunciation: 'AH-lan wa SA-hlan BEI-kum bi-zi-yĀ-rat kar-bi-LĀ',
        pattern: 'تحية ترحيبية',
        vocabulary: [
          { word: 'زيارة', meaning: 'زیارت', root: 'ز و ر', core: true },
        ],
      },
      {
        id: 'iq-prea1-20-s2',
        ar: 'اسمي علي، من إيران، وأحب السفر',
        fa: 'من علی هستم، اهل ایران، و سفر را دوست دارم',
        pronunciation: 'is-mi ʿa-LI, min i-RĀN, wi a-ḤIB is-SA-far',
        pattern: 'اسمي + من + أحب',
        vocabulary: [
          { word: 'اسمي', meaning: 'اسم من', root: 'س م و', core: true },
        ],
      },
      {
        id: 'iq-prea1-20-s3',
        ar: 'شنو هاي الأكلة؟',
        fa: 'این غذا چیه؟',
        pronunciation: 'SHI-nu HA-thi l-AK-la',
        pattern: 'شنو + اسم إشارة',
        vocabulary: [
          { word: 'الأكلة', meaning: 'غذا', root: 'ء ك ل', core: true },
        ],
      },
      {
        id: 'iq-prea1-20-s4',
        ar: 'هذا چدری، طعمه وايد حلو',
        fa: 'این چدری است، خیلی خوشمزه است',
        pronunciation: 'HA-tha CHAD-ri, ṬAʿ-muh WĀ-yid ḤIL-wi',
        pattern: 'هذا + اسم + صفة',
        vocabulary: [
          { word: 'طعمه', meaning: 'طعمش', root: 'ط ع م', core: true },
        ],
      },
      {
        id: 'iq-prea1-20-s5',
        ar: 'بكم الچدری؟',
        fa: 'چدری چند است؟',
        pronunciation: 'bi-KAM il-CHAD-ri',
        pattern: 'بكم + اسم',
        vocabulary: [
          { word: 'بكم', meaning: 'چند است', root: 'ك م م', core: true },
        ],
      },
      {
        id: 'iq-prea1-20-s6',
        ar: 'وين أريد أروح؟ إلى الفندق؟',
        fa: 'کجا می‌خواهم بروم؟ هتل؟',
        pronunciation: 'WEIN a-RID a-rooḥ, il-FAN-duq?',
        pattern: 'وين + أريد + مضارع',
        vocabulary: [
          { word: 'الفندق', meaning: 'هتل', root: 'ف ن د', core: true },
        ],
      },
      {
        id: 'iq-prea1-20-s7',
        ar: 'على طول بعدين ع اليمين',
        fa: 'مستقیم برو بعد سمت راست',
        pronunciation: 'ʿa-LĀ ṬŌL baʿ-DEIN ʿa-l-yi-MĪN',
        pattern: 'تعبير اتجاهي',
        vocabulary: [
          { word: 'اليمين', meaning: 'راست', root: 'ي م ن', core: true },
        ],
      },
      {
        id: 'iq-prea1-20-s8',
        ar: 'مع السلامة، وشكراً على الاستقبال',
        fa: 'خداحافظ، و ممنون از میزبانی شما',
        pronunciation: 'maʿ as-sa-LĀ-ma, wa SHUK-ran ‘a-l-is-tiq-BAL',
        pattern: 'وداع + شكر',
        vocabulary: [
          { word: 'الاستقبال', meaning: 'استقبال / میزبانی', root: 'ق ب ل', core: true },
        ],
      },
      {
        id: 'iq-prea1-20-s9',
        ar: 'دا اتعلم العربية بقوة',
        fa: 'با قدرت عربی یاد می‌گیرم',
        pronunciation: 'da at-ʿa-llam il-ʿa-ra-BI-yya bi-QU-wa',
        pattern: 'دا + مضارع',
        vocabulary: [
          { word: 'اتعلم', meaning: 'یاد می‌گیرم', root: 'ع ل م', core: true },
        ],
      },
      {
        id: 'iq-prea1-20-s10',
        ar: 'ان شاء الله نشوفكم باچر',
        fa: 'ان‌شاءالله فردا شما را می‌بینیم',
        pronunciation: 'in SHĀ ALLĀH na-SHOO-fakum BĀ-cher',
        pattern: 'ان شاء الله + مضارع (نية)',
        vocabulary: [
          { word: 'ان شاء الله', meaning: 'ان‌شاءالله', root: 'ش ي ء', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'موظف الاستقبال', ar: 'أهلاً وسهلاً، حياكم الله.', fa: 'خوش آمدید.', pronunciation: 'AH-lan wa SA-hlan, ḤAY-yā-kum il-LĀH' },
      { speaker: 'learner', ar: 'شكراً، أنا من إيران، حبيت أجي كربلاء.', fa: 'ممنون، من اهل ایرانم و دوست داشتم به کربلا بیایم.', pronunciation: 'SHUK-ran, A-na min ī-RĀN, ḤA-bay-t Ā-ji KAR-ba-lāʔ' },
      { speaker: 'partner', name: 'موظف الاستقبال', ar: 'بس انته؟', fa: 'فقط خودت؟', pronunciation: 'BAS ʔIN-ta?' },
      { speaker: 'learner', ar: 'لا، ويا عيلتي.', fa: 'نه، با خانواده‌ام.', pronunciation: 'LĀ, WI-ya ʿEI-la-ti' },
    ],
    checks: [
      { id: 'iq-prea1-20-c1', skill: 'reading', prompt: '«بكم الچدری؟» یعنی؟', options: ['چدری چند است؟', 'چدری خوشمزه است؟', 'چدری کجاست؟', 'چدری چیست؟'], answers: ['چدری چند است؟'], explanation: 'قیمت‌پرسیدن با «بکم».' },
      { id: 'iq-prea1-20-c2', skill: 'listening', prompt: '«على طول بعدين ع اليمين» یعنی؟', options: ['مستقیم برو بعد سمت راست', 'به چپ بپیچ', 'بمان و نشسته شو', 'آنجا نرو'], answers: ['مستقیم برو بعد سمت راست'], explanation: '«على طول» = مستقیم؛ «ع اليمين» = سمت راست.' },
      { id: 'iq-prea1-20-c3', skill: 'writing', prompt: 'جملهٔ کامل «من علی هستم، اهل ایران» کدام است؟', options: ['اسمي علي، من إيران', 'اسمي إيران، من علي', 'من إيران اسمي علي هذا', 'ماكو علي، من إيران'], answers: ['اسمي علي، من إيران'], explanation: 'ترتیب: «اسمي X، من Y».' },
      { id: 'iq-prea1-20-c4', skill: 'grammar', prompt: '«ان شاء الله» یعنی؟', options: ['ان‌شاءالله', 'خدا حافظ', 'ممنون', 'به روی چشم'], answers: ['ان‌شاءالله'], explanation: 'عبارت امید/نیت — بسیار رایج در گفتار عراقی.' },
      { id: 'iq-prea1-20-c5', skill: 'reading', prompt: '«وين أريد أروح؟» یعنی؟', options: ['کجا می‌خواهم بروم؟', 'کجا بودم؟', 'چرا می‌روم؟', 'کی می‌روم؟'], answers: ['کجا می‌خواهم بروم؟'], explanation: '«أريد» = می‌خواهم؛ «أروح» = بروم؛ الگوی پرسش مسیر.' },
      { id: 'iq-prea1-20-c6', skill: 'listening', prompt: '«ان شاء الله نشوفكم باچر» یعنی؟', options: ['ان‌شاءالله فردا می‌بینمتان', 'فردا دیده نمی‌شوید', 'ان‌شاءالله امروز می‌بینمتان', 'می‌روم فردا'], answers: ['ان‌شاءالله فردا می‌بینمتان'], explanation: '«نشوفكم» = می‌بینیمتان؛ «باچر» = فردا.' },
      { id: 'iq-prea1-20-c7', skill: 'writing', prompt: '«اين چدري است و خیلی خوشمزه است» به عراقی بنویسید:', options: ['هذا چدری، طعمه وايد حلو', 'هذا چدری، رخيص وايد', 'هذا رز، طعمه وايد حلو', 'هذا چدری، مالح وايد'], answers: ['هذا چدری، طعمه وايد حلو'], explanation: '«طعمه» = طعم آن؛ «وايد حلو» = خیلی خوشمزه.' },
      { id: 'iq-prea1-20-c8', skill: 'grammar', prompt: 'ترتیب درست «خوش آمدید به کربلا» چیست؟', options: ['أهلاً وسهلاً بيكم بزيارة كربلاء', 'زيارة كربلاء أهلاً وسهلاً', 'بيكم أهلاً كربلاء بزيارة', 'كربلاء بزيارة أهلاً وسهلاً'], answers: ['أهلاً وسهلاً بيكم بزيارة كربلاء'], explanation: 'الگوی ثابت ترحیب: «أهلاً وسهلاً + ضمير مجرور + بزيارة + مكان».' },
    ],
  },
];
