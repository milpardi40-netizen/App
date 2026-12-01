import type { IraqiLesson } from './content';

/**
 * Iraqi (Baghdadi) B1 — Part 1 (Lessons 01 to 07)
 * Personality & relationships -> family & customs -> education & university ->
 * career & job interviews -> economy & budget -> health & stress -> media literacy.
 */
export const IRAQI_B1_PART1: IraqiLesson[] = [
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۱ (B1): شخصیت، رفتار و روابط انسانی
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-b1-01-personality-relationships-emotions',
    levelId: 3,
    order: 1,
    section: 'fluency',
    unitId: 'iq-b1-u1',
    unitTitle: 'بخش ۱: انسان و جامعهٔ عراقی',
    unitTitleAr: 'الإنسان والمجتمع العراقي',
    title: 'شخصیت، رفتار و روابط انسانی',
    subtitle: 'الكرم العراقي، الضيافة و شخصية البغدادي',
    situation: 'با یک عراقی قدیمی در قهوه‌خانهٔ قدیم بغداد گفت‌وگو می‌کنید؛ از شخصیت عراقی، مهمان‌نوازی و رابطه با غریبه حرف می‌زنید.',
    teachingFa:
      'هدف: صفت‌های شخصیتی رایج عراقی را بشناسید: «كريم» (بخشنده), «شهم» (بامروت), «نخوة» (مردانگی عراقی), «صبور» (صبور).\n' +
      '«النخوة العراقية» یعنی غیرت/مردانگی عراقی — مفهومی کلیدی که خود مردم عراق به آن می‌بالند.',
    durationMinutes: 9,
    sentences: [
      {
        id: 'iq-b1-01-s1',
        ar: 'النخوة العراقية شي معروف',
        fa: 'مردانگی عراقی چیز معروفی است',
        pronunciation: 'in-NAKH-wa l-ʿa-ra-BI-yya SHI maʿ-ROOF',
        pattern: 'تعريف + جملة اسمية',
        vocabulary: [
          { word: 'النخوة', meaning: 'مردانگی/غیرت عراقی', root: 'ن خ و', core: true },
        ],
      },
      {
        id: 'iq-b1-01-s2',
        ar: 'العراقي معروف بكرمه وايد',
        fa: 'عراقی خیلی مشهور به مهمان‌نوازی‌اش است',
        pronunciation: 'il-ʿa-RA-qi maʿ-ROOF bi-KAR-muh WĀ-yid',
        pattern: 'مبتدأ + صفة + بسبب',
        vocabulary: [
          { word: 'كريم', meaning: 'بخشنده', root: 'ك ر م', core: true },
          { word: 'كرمه', meaning: 'مهمان‌نوازی‌اش', root: 'ك ر م', core: true },
        ],
      },
      {
        id: 'iq-b1-01-s3',
        ar: 'أكولك: لا ترفض الضيافة',
        fa: 'بهت می‌گویم: مهمانی را رد نکن',
        pronunciation: 'a-GUL-lak: lā ti-RO-fuḍ iḍ-ḍi-yĀ-fa',
        pattern: 'أكول + لـ + مضمون',
        vocabulary: [
          { word: 'الضيافة', meaning: 'مهمانی/میزبانی', root: 'ض ي ف', core: true },
        ],
      },
      {
        id: 'iq-b1-01-s4',
        ar: 'الشهم ما يترك ضيف جوعان',
        fa: 'مرد بامروت مهمان گرسنه‌ای رها نمی‌کند',
        pronunciation: 'ish-SHAHM mā yi-TRIK ḍEIF jō-ʿĀN',
        pattern: 'الشهم + نفي + مضارع',
        vocabulary: [
          { word: 'الشهم', meaning: 'بامروت', root: 'ش هـ م', core: true },
          { word: 'جوعان', meaning: 'گرسنه', root: 'ج و ع', core: true },
        ],
      },
      {
        id: 'iq-b1-01-s5',
        ar: 'البغدادي يحب الچلام الطويل',
        fa: 'بغدادی عاشق صحبت طولانی است',
        pronunciation: 'il-bag-DĀ-di yi-ḤIB il-cha-LĀM iṭ-ṭa-WEEL',
        pattern: 'مبتدأ + مضارع + مفعول',
        vocabulary: [
          { word: 'الچلام', meaning: 'صحبت/حرف‌ها', root: 'ك ل م', core: true },
        ],
      },
      {
        id: 'iq-b1-01-s6',
        ar: 'الصبر عندنا سلعة نادرة',
        fa: 'صبر پیش ما کالای نایابی است',
        pronunciation: 'iṣ-ṢABIR ‘ind-na SIL-ʿa NĀ-dira',
        pattern: 'تعريف + عندنا + إضافة',
        vocabulary: [
          { word: 'سلعة', meaning: 'کالا', root: 'س ل ع', core: true },
          { word: 'نادرة', meaning: 'نایاب', root: 'ن د ر', core: true },
        ],
      },
      {
        id: 'iq-b1-01-s7',
        ar: 'الإنسان الحقيقي يعرف قدر نفسه',
        fa: 'آدمی واقعی قدر خودش را می‌داند',
        pronunciation: 'il-in-SĀN il-ḥa-qee-qi yaʿ-rif GADR naf-sih',
        pattern: 'موصوف + صفة + مضارع',
        vocabulary: [
          { word: 'قدر', meaning: 'قدر/ارزش', root: 'ق د ر', core: true },
        ],
      },
      {
        id: 'iq-b1-01-s8',
        ar: 'الحب الحقيقي لا يعرف الشكل',
        fa: 'عشق واقعی شکل نمی‌شناسد',
        pronunciation: 'il-ḤIB il-ḥa-qee-qi lā yaʿ-rif ish-SHAK-il',
        pattern: 'موصوف + صفة + نفي + مضارع',
        vocabulary: [
          { word: 'الحب', meaning: 'عشق/محبت', root: 'ح ب ب', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'الحاج محمود', ar: 'النخوة العراقية معروفة بهذي المنطقة؟', fa: 'مردانگی عراقی در این منطقه معروف است؟' },
      { speaker: 'learner', ar: 'إيي، العراقي معروف بكرمه وايد.', fa: 'بله؛ عراقی برای مهمان‌نوازی‌اش معروف است.' },
      { speaker: 'partner', name: 'الحاج محمود', ar: 'وانته منين عرفتنا؟', fa: 'تو از کجا ما را شناختی؟' },
      { speaker: 'learner', ar: 'من إيران، جيت زيارة.', fa: 'از ایران آمدم زیارت.' },
      { speaker: 'partner', name: 'الحاج محمود', ar: 'أهلاً وسهلاً بيك.', fa: 'به روی چشم، خوش آمدی.' },
    ],
    checks: [
      { id: 'iq-b1-01-c1', skill: 'reading', prompt: '«النخوة» یعنی؟', options: ['مردانگی/غیرت عراقی', 'صبر', 'مهمان‌نوازی', 'صداقت'], answers: ['مردانگی/غیرت عراقی'], explanation: '«النخوة» غیرت و مردانگی است — افتخار عراقی‌هاست.' },
      { id: 'iq-b1-01-c2', skill: 'listening', prompt: '«الشهم ما يترك ضيف جوعان» یعنی؟', options: ['مرد بامروت مهمان گرسنه‌ای رها نمی‌کند', 'مهمان گرسنه را می‌فرستد', 'مهمان گرسنه غذا نمی‌خورد', 'مهمانی غذا دوست ندارد'], answers: ['مرد بامروت مهمان گرسنه‌ای رها نمی‌کند'], explanation: '«يترك» = رها می‌کند.' },
      { id: 'iq-b1-01-c3', skill: 'grammar', prompt: '«گفتم که…» به عراقی کدام است؟', options: ['أكولك …', 'قلت …', 'أقل …', 'كل …'], answers: ['أكولك …'], explanation: '«أكوللك/أكوللك» = می‌گویم بهت (مضارع)؛ «قلت» = گفتم (ماضی).' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۲ (B1): خانواده، مسائل اجتماعی و آداب و رسوم
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-b1-02-family-society-customs-traditions',
    levelId: 3,
    order: 2,
    section: 'fluency',
    unitId: 'iq-b1-u1',
    unitTitle: 'بخش ۱: انسان و جامعهٔ عراقی',
    unitTitleAr: 'الإنسان والمجتمع العراقي',
    title: 'خانواده، رسوم و آداب اجتماعی عراقی',
    subtitle: 'الگعدة، واجب الضيافة، الضيافة البغدادية و العيد',
    situation: 'در مهمانی شام با یک خانوادهٔ بغدادی: آداب پا گذاشتن، جای نشستن، چگونگی پذیرایی و تشکر.',
    teachingFa:
      'هدف: آداب و رسوم مهم عراقی را یاد بگیرید: «الگعدة» (نشستِ دور هم با چای), «واجب الضيافة» (مهر و مهمان‌نوازی اجباری), «تشريفكم» (تشریف‌فرمایی شما).\n' +
      'در مهمانی بغدادی، «صاحبة البيت» همیشه اول چای می‌آورد؛ نپذیرفتن چای بی‌احترامی است. سفارش کنید: «چاي بس الأول» (فقط چای اول).',
    durationMinutes: 9,
    sentences: [
      {
        id: 'iq-b1-02-s1',
        ar: 'الگعدة البغدادية تقليد قديم',
        fa: 'نشست‌های بغدادی سنت قدیمی است',
        pronunciation: 'il-GAʿ-da l-bag-da-DI-yya ta-q-LEED qa-DEEM',
        pattern: 'موصوف + صفة + خبر',
        vocabulary: [
          { word: 'الگعدة', meaning: 'نشست/دورهمی', root: 'ق ع د', core: true },
          { word: 'تقليد', meaning: 'سنت', root: 'ق ل د', core: true },
        ],
      },
      {
        id: 'iq-b1-02-s2',
        ar: 'واجب الضيافة علينا كلنا',
        fa: 'واجب مهمان‌نوازی روی دوش همهٔ ماست',
        pronunciation: 'WA-jib iḍ-ḍi-yĀ-fa ʿa-LE-na kul-li-NA',
        pattern: 'تعريف + على + ضمير',
        vocabulary: [
          { word: 'واجب الضيافة', meaning: 'مهمان‌نوازی به‌عنوان تکلیف', root: 'و ج ب', core: true },
        ],
      },
      {
        id: 'iq-b1-02-s3',
        ar: 'تفضل اقعد هنا',
        fa: 'بفرمایید اینجا بنشینید',
        pronunciation: 'ta-FA-ḍḍal i-G‘OD hon',
        pattern: 'تفضل + فعل أمر',
        vocabulary: [
          { word: 'تفضل', meaning: 'بفرمایید', root: 'ف ض ل', core: true },
        ],
      },
      {
        id: 'iq-b1-02-s4',
        ar: 'تشريفكم واجب علينا',
        fa: 'تشریف‌فرمایی شما روی چشم ما واجب است',
        pronunciation: 'ta-SHRE-i-fum WA-jib ʿa-LE-na',
        pattern: 'تشريف + ضمير + واجب',
        vocabulary: [
          { word: 'تشريفكم', meaning: 'تشریف‌فرمایی شما', root: 'ش ر ف', core: true },
        ],
      },
      {
        id: 'iq-b1-02-s5',
        ar: 'چاي بس الأول، بعدين ممنون',
        fa: 'فقط چای اول؛ بعدش متشکرم',
        pronunciation: 'CHĀI bas il-A-wal, baʿ-DEIN mam-NŌN',
        pattern: 'طلب حصري',
        vocabulary: [
          { word: 'بس الأول', meaning: 'فقط اولی', root: 'ء و ل', core: true },
          { word: 'ممنون', meaning: 'متشکرم', root: 'م ن ن', core: true },
        ],
      },
      {
        id: 'iq-b1-02-s6',
        ar: 'ما نقبل الضيوف بدون چاي',
        fa: 'مهمان‌ها را بدون چای نمی‌پذیریم',
        pronunciation: 'mĀ niq-BAL iḍ-ḌYŪF bi-DŌN CHĀI',
        pattern: 'ما + مضارع + بدون + اسم',
        vocabulary: [
          { word: 'الضيوف', meaning: 'مهمان‌ها', root: 'ض ي ف', core: true },
        ],
      },
      {
        id: 'iq-b1-02-s7',
        ar: 'يوم العيد كل البيوت تفتح الأبواب',
        fa: 'روز عید همهٔ خانه‌ها درها را باز می‌کنند',
        pronunciation: 'yōm il-ʿEID kul il-bu-YŌT tif-TAḤ il-AB-wab',
        pattern: 'ظرف + فاعل جمع + مضارع',
        vocabulary: [
          { word: 'العيد', meaning: 'عید', root: 'ع و د', core: true },
          { word: 'تفتح', meaning: 'باز می‌کنند', root: 'ف ت ح', core: true },
        ],
      },
      {
        id: 'iq-b1-02-s8',
        ar: 'الأكل ببيت البغدادي كثير',
        fa: 'غذا در خانهٔ بغدادی زیاد است',
        pronunciation: 'il-A-kil bi-BEIT il-bag-dĀ-di ka-THĪR',
        pattern: 'تعريف + ظرف مكان + صفة',
        vocabulary: [
          { word: 'الأكل', meaning: 'غذا', root: 'ء ك ل', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'صاحبة البيت', ar: 'تفضل اقعد هنا، تشريفكم واجب علينا.', fa: 'بفرمایید اینجا بنشینید؛ تشریف‌تان روی چشم ما واجب است.' },
      { speaker: 'learner', ar: 'شكراً، ما نأخذ راحتكم.', fa: 'ممنون؛ نمی‌خواهم زحمتتان دهم.' },
      { speaker: 'partner', name: 'صاحبة البيت', ar: 'لا، تره إيه ما نطول.', fa: 'نه، راستی؛ هیچ زحمتی نیست.' },
      { speaker: 'learner', ar: 'چاي بس الأول.', fa: 'فقط چای اول لطفاً.' },
    ],
    checks: [
      { id: 'iq-b1-02-c1', skill: 'reading', prompt: '«الگعدة البغدادية» یعنی؟', options: ['نشست‌های بغدادی', 'چای بغدادی', 'کوچهٔ بغداد', 'بازار بغداد'], answers: ['نشست‌های بغدادی'], explanation: '«الگعدة» نشست سنتی بغدادی‌هاست.' },
      { id: 'iq-b1-02-c2', skill: 'listening', prompt: 'مهماندار بغدادی چه می‌گوید؟', options: ['تفضل اقعد هنا', 'مع السلامة', 'ماكو أكل', 'بكم هذا؟'], answers: ['تفضل اقعد هنا'], explanation: '«تفضل» = بفرمایید.' },
      { id: 'iq-b1-02-c3', skill: 'grammar', prompt: '«تشریف‌فرمایی شما روی ما واجب است» به عراقی کدام است؟', options: ['تشريفكم واجب علينا', 'تشريفكم من هون', 'تشريفكم أكوللك', 'تشريفكم مع السلامة'], answers: ['تشريفكم واجب علينا'], explanation: 'عبارت رسمی-گرم عراقی برای پذیرایی.' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۳ (B1): آموزش، دانشگاه و مهارت‌های یادگیری مستقل
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-b1-03-education-university-learning-strategies',
    levelId: 3,
    order: 3,
    section: 'fluency',
    unitId: 'iq-b1-u2',
    unitTitle: 'بخش ۲: تحصیل و کار',
    unitTitleAr: 'التعليم والشغل',
    title: 'دانشگاه بغداد و مهارت‌های یادگیری',
    subtitle: 'جامعة بغداد، امتحانات، مذكّرة و مكتبة',
    situation: 'دانشجوی ایرانی در دانشگاه بغداد: با دانشجوی عراقی دربارهٔ دروس، کتابخانه و امتحانات گپ می‌زنید.',
    teachingFa:
      'هدف: دربارهٔ تحصیلات عالی در عراق حرف بزنید: «جامعة بغداد»، انتخاب رشته، درس‌خوانی خودگردان و امتحان.\n' +
      'نکته‌های بغدادی: «معادلة» = معادل‌سازی مدرک؛ «السنة الجامعية» = سال تحصیلی؛ «امتحان وزاري» = کنکور/آزمون ملی.',
    durationMinutes: 9,
    sentences: [
      {
        id: 'iq-b1-03-s1',
        ar: 'أدرس بجامعة بغداد هندسة',
        fa: 'در دانشگاه بغداد مهندسی می‌خوانم',
        pronunciation: 'ad-rus bi-jā-mi-ʿat BAGH-dād han-da-SA',
        pattern: 'أدرس + بـ + جامعة + اسم تخصص',
        vocabulary: [
          { word: 'هندسة', meaning: 'مهندسی', root: 'هـ ن د', core: true },
        ],
      },
      {
        id: 'iq-b1-03-s2',
        ar: 'مكتبة الكلية مفتوحة للصبح والمساء',
        fa: 'کتابخانهٔ دانشکده صبح و عصر باز است',
        pronunciation: 'mak-TA-ba l-kul-liy-ya maf-TŌ-ḥa ṣ-ṢIB-iḥ wil-ma-SĀ',
        pattern: 'تعريف + خبر + ظرف زمان',
        vocabulary: [
          { word: 'مكتبة', meaning: 'کتابخانه', root: 'ك ت ب', core: true },
        ],
      },
      {
        id: 'iq-b1-03-s3',
        ar: 'امتحان وزاري بالشهر الجاي',
        fa: 'ماه آینده کنکور/آزمون ملی دارم',
        pronunciation: 'im-ti-ḤĀN wa-ZA-ri bish-shah-ir il-JĀ-yi',
        pattern: 'اسم الامتحان + اسم زمان',
        vocabulary: [
          { word: 'امتحان وزاري', meaning: 'آزمون ملی/کنکور عراق', root: 'و ز ر', core: true },
        ],
      },
      {
        id: 'iq-b1-03-s4',
        ar: 'الدراسة عندنا صعبة بس ممتعة',
        fa: 'تحصیل اینجا سخت ولی لذت‌بخش است',
        pronunciation: 'id-di-RĀ-sa ‘ind-na ṣaʿ-BA bas mum-TI-ʿa',
        pattern: 'تعريف + عندنا + صفة + بس + صفة',
        vocabulary: [
          { word: 'صعبة', meaning: 'سخت', root: 'ص ع ب', core: true },
          { word: 'ممتعة', meaning: 'لذت‌بخش', root: 'م ت ع', core: true },
        ],
      },
      {
        id: 'iq-b1-03-s5',
        ar: 'المذكرات مو مجانية، نشتريها',
        fa: 'جزوه‌ها رایگان نیست؛ خودمان می‌خریم',
        pronunciation: 'il-mu-thak-ka-RĀT mō maj-jā-NEE-ya, na-SHRI-ha',
        pattern: 'جمع + مو + صفة + فعل',
        vocabulary: [
          { word: 'المذكرات', meaning: 'جزوه‌ها/یادداشت‌ها', root: 'ذ ك ر', core: true },
          { word: 'مجانية', meaning: 'رایگان', root: 'ج ن ي', core: true },
        ],
      },
      {
        id: 'iq-b1-03-s6',
        ar: 'أقسم الوقتي بين الدراسة والمذاكرة',
        fa: 'وقت را بین درس و مطالعه تقسیم می‌کنم',
        pronunciation: 'aq-sim waq-ti BEIN id-di-RĀ-sa wil-mu-THĀ-ka-ra',
        pattern: 'فعل + مفعول + بين',
        vocabulary: [
          { word: 'المذاكرة', meaning: 'مطالعه/مرور', root: 'ذ ك ر', core: true },
        ],
      },
      {
        id: 'iq-b1-03-s7',
        ar: 'أستاذنا يشرح كل شي بالتفصيل',
        fa: 'استادمان همه‌چیز را با جزئیات توضیح می‌دهد',
        pronunciation: 'is-tā-thin-na yish-RAḤ kul SHI bi-ta-t-ta-FEEL',
        pattern: 'تعريف + مضارع + مفعول',
        vocabulary: [
          { word: 'يشرح', meaning: 'توضیح می‌دهد', root: 'ش ر ح', core: true },
          { word: 'بالتفصيل', meaning: 'با جزئیات', root: 'ف ص ل', core: true },
        ],
      },
      {
        id: 'iq-b1-03-s8',
        ar: 'النجاح يحتاج صبر ومجهود',
        fa: 'موفقیت صبر و تلاش می‌خواهد',
        pronunciation: 'in-na-JĀḤ yi-ḤTĀJ ṢABIR wi ma-jh-HOOD',
        pattern: 'الجملة الاسمية العامة',
        vocabulary: [
          { word: 'النجاح', meaning: 'موفقیت', root: 'ن ج ح', core: true },
          { word: 'مجهود', meaning: 'تلاش', root: 'ج هـ د', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'الطالب العراقي', ar: 'شنو تدرس؟', fa: 'چه چیزی می‌خوانی؟' },
      { speaker: 'learner', ar: 'هندسة بجامعة بغداد.', fa: 'مهندسی در دانشگاه بغداد.' },
      { speaker: 'partner', name: 'الطالب العراقي', ar: 'شنو رأيك بالمكتبة؟', fa: 'نظرت دربارهٔ کتابخانه چیه؟' },
      { speaker: 'learner', ar: 'المكتبة مفتوحة للصبح والمساء.', fa: 'کتابخانه صبح و عصر باز است.' },
    ],
    checks: [
      { id: 'iq-b1-03-c1', skill: 'reading', prompt: '«جامعة بغداد» یعنی؟', options: ['دانشگاه بغداد', 'بازار بغداد', 'کتابخانهٔ بغداد', 'مدرسهٔ بغداد'], answers: ['دانشگاه بغداد'], explanation: '«الجامعة» = دانشگاه.' },
      { id: 'iq-b1-03-c2', skill: 'listening', prompt: '«امتحان وزاري» یعنی؟', options: ['آزمون ملی/کنکور عراق', 'امتحان کلاسی', 'مصاحبه', 'پروژهٔ دانشگاهی'], answers: ['آزمون ملی/کنکور عراق'], explanation: 'آزمون‌های سراسری عراق.' },
      { id: 'iq-b1-03-c3', skill: 'grammar', prompt: '«توضیح می‌دهد» به عراقی کدام است؟', options: ['يشرح', 'يذاكر', 'يسجل', 'ينجح'], answers: ['يشرح'], explanation: '«يشرح» = توضیح می‌دهد.' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۴ (B1): مصاحبهٔ شغلی، محیط کار و پیشرفت حرفه‌ای
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-b1-04-career-job-interview-workplace',
    levelId: 3,
    order: 4,
    section: 'fluency',
    unitId: 'iq-b1-u2',
    unitTitle: 'بخش ۲: تحصیل و کار',
    unitTitleAr: 'التعليم والشغل',
    title: 'مصاحبهٔ شغلی؛ محیط کار و پیشرفت',
    subtitle: 'مقابلة، سيرة ذاتية، راتب و خبرة',
    situation: 'برای یک شغل در شرکت عراقی مصاحبه دارید؛ دربارهٔ تجربه‌ها، سواد و انتظارات حرف می‌زنید.',
    teachingFa:
      'هدف: در مصاحبه درخشش کنید: سؤال‌های رایج («شنو خبرتك؟»), «مهتم بيها الشركة؟», حقوق («راتب»), و برنامه‌های پیشرفت.\n' +
      'نکته‌های بغدادی: «السيرة الذاتية» = رزومه؛ «مقابلة» = مصاحبه؛ «عملي متكامل بوقت قصير»؟ نه — بهتر: «عندي خبرة بـ + مجال».',
    durationMinutes: 9,
    sentences: [
      {
        id: 'iq-b1-04-s1',
        ar: 'شنو خبرتك بهذي المهنة؟',
        fa: 'تجربهٔ تو در این شغل چیست؟',
        pronunciation: 'SHI-nu KHU-bra-tak bi-HA-thi l-mi-HNA?',
        pattern: 'شنو + خبرة + بـ',
        vocabulary: [
          { word: 'خبرة', meaning: 'تجربه', root: 'خ ب ر', core: true },
        ],
      },
      {
        id: 'iq-b1-04-s2',
        ar: 'عندي خبرة خمس سنوات بهذا المجال',
        fa: 'پنج سال در این حوزه تجربه دارم',
        pronunciation: 'ʿind-ay KHIB-ra KHAM-s sa-NA-wāt bi-HA-tha l-ma-JĀL',
        pattern: 'عندي + خبرة + رقم + بـ',
        vocabulary: [
          { word: 'خمس سنوات', meaning: 'پنج سال', root: 'س ن و', core: true },
          { word: 'المجال', meaning: 'حوزه/زمینه', root: 'ج و ل', core: true },
        ],
      },
      {
        id: 'iq-b1-04-s3',
        ar: 'السيرة الذاتية معاي',
        fa: 'رزومه همراهم است',
        pronunciation: 'is-SEI-ra th-tha-TI-yya ma-ʿĀI',
        pattern: 'تعريف + معي',
        vocabulary: [
          { word: 'السيرة الذاتية', meaning: 'رزومه', root: 'س ي ر', core: true },
        ],
      },
      {
        id: 'iq-b1-04-s4',
        ar: 'أريد راتب مناسب لخبرتي',
        fa: 'حقوق متناسب با تجربه‌ام می‌خواهم',
        pronunciation: 'a-RID RA-tib mu-NĀ-sib li-KHIB-ra-ti',
        pattern: 'أريد + راتب + صفة + ل',
        vocabulary: [
          { word: 'راتب', meaning: 'حقوق', root: 'ر ت ب', core: true },
          { word: 'مناسب', meaning: 'متناسب', root: 'ن س ب', core: true },
        ],
      },
      {
        id: 'iq-b1-04-s5',
        ar: 'المقابلة اليوم الساعة عشرة',
        fa: 'مصاحبه امروز ساعت ده است',
        pronunciation: 'il-mu-QĀ-ba-la l-yōm is-SĀ-ʿa ʿash-ra',
        pattern: 'الموصوف + ظرف + وقت',
        vocabulary: [
          { word: 'المقابلة', meaning: 'مصاحبه', root: 'ق ب ل', core: true },
        ],
      },
      {
        id: 'iq-b1-04-s6',
        ar: 'مهتم بهاي الوظيفة وايد',
        fa: 'به این شغل خیلی علاقه‌مندم',
        pronunciation: 'mu-ta-HIM bi-HA-i l-wa-ṢĪ-fa WĀ-yid',
        pattern: 'مهتم + بـ + اسم',
        vocabulary: [
          { word: 'مهتم', meaning: 'علاقه‌مند', root: 'هـ م م', core: true },
          { word: 'الوظيفة', meaning: 'شغل/موقعیت', root: 'و ظ ف', core: true },
        ],
      },
      {
        id: 'iq-b1-04-s7',
        ar: 'أنا منضبط ومتعلم بسرعة',
        fa: 'من منظبط‌ام و سریع یاد می‌گیرم',
        pronunciation: 'a-na mun-ḌA-biṭ wi ma-taʿ-LIM bi-SUR-ʿa',
        pattern: 'أنا + صفتان',
        vocabulary: [
          { word: 'منضبط', meaning: 'منظم/منظبط', root: 'ض ب ط', core: true },
        ],
      },
      {
        id: 'iq-b1-04-s8',
        ar: 'أتطلع للتطور بهاي الشركة',
        fa: 'چشم‌انداز من پیشرفت در این شرکت است',
        pronunciation: 'at-ṭal-laʿ lil-taṭ-da-WUR bi-HA-i sh-shir-KA',
        pattern: 'أتطلع + ل + مصدر',
        vocabulary: [
          { word: 'أتطلع', meaning: 'چشم‌انداز دارم/انتظار دارم', root: 'ط ل ع', core: true },
          { word: 'التطور', meaning: 'پیشرفت', root: 'ط و ر', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'المسؤول عن التوظيف', ar: 'شنو خبرتك بهذي المهنة؟', fa: 'تجربهٔ تو در این شغل چیست؟' },
      { speaker: 'learner', ar: 'عندي خبرة خمس سنوات بهذا المجال.', fa: 'پنج سال در این زمینه تجربه دارم.' },
      { speaker: 'partner', name: 'المسؤول عن التوظيف', ar: 'والسيرة الذاتية معك؟', fa: 'رزومه همراهته؟' },
      { speaker: 'learner', ar: 'السيرة الذاتية معاي.', fa: 'رزومه همراهم است.' },
    ],
    checks: [
      { id: 'iq-b1-04-c1', skill: 'reading', prompt: '«السيرة الذاتية» یعنی؟', options: ['رزومه', 'نامهٔ انگیزشی', 'گواهینامه', 'کارت ملی'], answers: ['رزومه'], explanation: 'رزومهٔ فارسی = السيرة الذاتية.' },
      { id: 'iq-b1-04-c2', skill: 'listening', prompt: '«أريد راتب مناسب لخبرتي» یعنی؟', options: ['حقوق متناسب با تجربه‌ام می‌خواهم', 'تجربه‌ام را دوست دارم', 'حقوق نمی‌خواهم', 'شغل را دوست دارم'], answers: ['حقوق متناسب با تجربه‌ام می‌خواهم'], explanation: '«راتب» = حقوق.' },
      { id: 'iq-b1-04-c3', skill: 'grammar', prompt: '«مصاحبه» به عراقی کدام است؟', options: ['المقابلة', 'السيرة الذاتية', 'الموافقة', 'التجربة'], answers: ['المقابلة'], explanation: '«المقابلة» = مصاحبه.' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۵ (B1): اقتصاد و مسائل مالی روزمره؛ بودجهٔ زیارت
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-b1-05-economy-everyday-finance-budget',
    levelId: 3,
    order: 5,
    section: 'fluency',
    unitId: 'iq-b1-u2',
    unitTitle: 'بخش ۲: تحصیل و کار',
    unitTitleAr: 'التعليم والشغل',
    title: 'اقتصاد روزمره و بودجهٔ زیارت',
    subtitle: 'الدينار العراقي، المصروف و التخطيط للسفر',
    situation: 'بودجهٔ سفر زیارتی عراق را می‌بندید: هزینهٔ هتل، غذا، حمل‌ونقل و هدیه.',
    teachingFa:
      'هدف: دربارهٔ هزینه‌ها حرف بزنید: «المصروف» (هزینه‌ها), «الميزانية» (بودجه), «الدينار» (واحد پول عراق), و تبدیل ریال/دلار.\n' +
      'نکته: «دینار عراقی» واحد رسمی است؛ در بازار هم «دولار» رایج است. «السعر مرتفع» = قیمت بالاست؛ «السعر هبط» = قیمت پایین آمد.',
    durationMinutes: 9,
    sentences: [
      {
        id: 'iq-b1-05-s1',
        ar: 'المصروف الشهري مرتفع وايد',
        fa: 'هزینهٔ ماهیانه خیلی بالاست',
        pronunciation: 'il-ma-ṢROOF ish-shah-RI mun-TA-fiʿ WĀ-yid',
        pattern: 'تعريف + صفة + وايد',
        vocabulary: [
          { word: 'المصروف', meaning: 'هزینه', root: 'ص ر ف', core: true },
          { word: 'مرتفع', meaning: 'بالا/گرانی', root: 'ر ف ع', core: true },
        ],
      },
      {
        id: 'iq-b1-05-s2',
        ar: 'الميزانية للسفر محدودة',
        fa: 'بودجهٔ سفر محدود است',
        pronunciation: 'il-mi-ZA-niy-ya lis-SA-far ma-ḤDOO-da',
        pattern: 'تعريف + ل + اسم + صفة',
        vocabulary: [
          { word: 'الميزانية', meaning: 'بودجه', root: 'و ز ن', core: true },
          { word: 'محدودة', meaning: 'محدود', root: 'ح د د', core: true },
        ],
      },
      {
        id: 'iq-b1-05-s3',
        ar: 'الدينار العراقي قوي هذي الأيام',
        fa: 'دینار عراقی این روزها قوی است',
        pronunciation: 'id-di-NĀR il-ʿa-ra-qi QA-wi ha-thi l-A-yām',
        pattern: 'تعريف + خبر',
        vocabulary: [
          { word: 'الدينار', meaning: 'دینار', root: 'د ن ر', core: true },
        ],
      },
      {
        id: 'iq-b1-05-s4',
        ar: 'أحاول أدخر من راتبي كل شهر',
        fa: 'سعی می‌کنم هر ماه از حقوقم کنار بگذارم',
        pronunciation: 'a-ḤĀ-wul ad-da-ḳhir min RA-ti-bi kull SHAHIR',
        pattern: 'أحاول + فعل + ظرف',
        vocabulary: [
          { word: 'أدخر', meaning: 'پس‌انداز کنم', root: 'د خ ر', core: true },
        ],
      },
      {
        id: 'iq-b1-05-s5',
        ar: 'نحط ميزانية للهدية والمصروف',
        fa: 'برای هدیه و هزینه بودجه می‌گذاریم',
        pronunciation: 'na-ḤOṬ mi-ZA-niy-ya lil-hi-DI-yya wal-ma-ṢROOF',
        pattern: 'مضارع جمع + مفعول + ل',
        vocabulary: [
          { word: 'نحط', meaning: 'می‌گذاریم', root: 'ح ط ط', core: true },
          { word: 'الهدية', meaning: 'هدیه', root: 'هـ د ي', core: true },
        ],
      },
      {
        id: 'iq-b1-05-s6',
        ar: 'الدولار ارتفع وايد',
        fa: 'دلار خیلی بالا رفت',
        pronunciation: 'id-do-LAR ar-ta-FAʿ WĀ-yid',
        pattern: 'تعريف + فعل + وايد',
        vocabulary: [
          { word: 'الدولار', meaning: 'دلار', root: 'د و ل', core: true },
          { word: 'ارتفع', meaning: 'بالا رفت', root: 'ر ف ع', core: true },
        ],
      },
      {
        id: 'iq-b1-05-s7',
        ar: 'السعر هبط بالسوق الأسبوعي',
        fa: 'قیمت در بازار هفتگی پایین آمد',
        pronunciation: 'is-siʿ-ir HA-baṭ bas-SOOQ il-is-bo-ʿI',
        pattern: 'السعر + فعل + مكان',
        vocabulary: [
          { word: 'هبط', meaning: 'پایین آمد', root: 'هـ ب ط', core: true },
          { word: 'السوق', meaning: 'بازار', root: 'س و ق', core: true },
        ],
      },
      {
        id: 'iq-b1-05-s8',
        ar: 'نقتصد قدر ما نقدر',
        fa: 'تا جای ممکنه صرفه‌جویی می‌کنیم',
        pronunciation: 'niq-ta-ṢID GADR mā na-GDIR',
        pattern: 'فعل + قدر ما + فعل',
        vocabulary: [
          { word: 'نقتصد', meaning: 'صرفه‌جویی می‌کنیم', root: 'ق ص د', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'learner', ar: 'الميزانية للسفر محدودة.', fa: 'بودجهٔ سفر محدود است.' },
      { speaker: 'partner', name: 'المستشار المالي', ar: 'أحاول تدخر من راتبك.', fa: 'سعی کن از حقوقت پس‌انداز کنی.' },
      { speaker: 'learner', ar: 'الدولار ارتفع وايد.', fa: 'دلار خیلی بالا رفته.' },
      { speaker: 'partner', name: 'المستشار المالي', ar: 'نقتصد قدر ما نقدر.', fa: 'تا جایی که می‌توانیم صرفه‌جویی کنیم.' },
    ],
    checks: [
      { id: 'iq-b1-05-c1', skill: 'reading', prompt: '«الميزانية» یعنی؟', options: ['بودجه', 'حقوق', 'هزینه', 'مالیات'], answers: ['بودجه'], explanation: '«الميزانية» = بودجه.' },
      { id: 'iq-b1-05-c2', skill: 'listening', prompt: '«الدولار ارتفع وايد» یعنی؟', options: ['دلار خیلی بالا رفت', 'دلار پایین آمد', 'دلار ثابت ماند', 'دلار مجانی است'], answers: ['دلار خیلی بالا رفت'], explanation: '«ارتفع» = بالا رفت.' },
      { id: 'iq-b1-05-c3', skill: 'grammar', prompt: '«پس‌انداز می‌کنم» به عراقی کدام است؟', options: ['أدخر', 'أصرف', 'أشتغل', 'أربح'], answers: ['أدخر'], explanation: '«أدخر» = پس‌انداز می‌کنم.' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۶ (B1): سلامت جسمی، سبک زندگی متعادل و مدیریت استرس
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-b1-06-health-lifestyle-stress-management',
    levelId: 3,
    order: 6,
    section: 'fluency',
    unitId: 'iq-b1-u3',
    unitTitle: 'بخش ۳: سلامت و اخبار',
    unitTitleAr: 'الصحة والأخبار',
    title: 'سلامت و سبک زندگی؛ مدیریت استرس',
    subtitle: 'الضغط، التعب والراحة قبل الصلاة',
    situation: 'با پزشک خانوادگی ایرانی-عراقی دربارهٔ استرس کاری و سلامتی صحبت می‌کنید.',
    teachingFa:
      'هدف: دربارهٔ استرس و سبک زندگی حرف بزنید: «عندي ضغط» (فشار دارم), «التعب مو طبيعي» (خستگی غیرعادی است), و توصیه‌های ساده.\n' +
      'نکته‌های بغدادی: «الضغط» = فشار خون؛ «التعب» = خستگی؛ «النوم بكير» = خواب زود؛ «الاسترخاء» = ریلکس.',
    durationMinutes: 9,
    sentences: [
      {
        id: 'iq-b1-06-s1',
        ar: 'عندي ضغط على الشغل',
        fa: 'سر کار فشار دارم',
        pronunciation: 'ʿind-ay ḌA-ghit ‘a-sh-SHUG-il',
        pattern: 'عندي + ضغط + على',
        vocabulary: [
          { word: 'الضغط', meaning: 'فشار/استرس', root: 'ض غ ط', core: true },
        ],
      },
      {
        id: 'iq-b1-06-s2',
        ar: 'التعب مو طبيعي بهذي الأيام',
        fa: 'این روزها خستگی عادی نیست',
        pronunciation: 'it-taʿ-ib mō ṭa-BEI-ʿi bi-HA-thi l-A-yām',
        pattern: 'تعريف + مو + صفة + ظرف',
        vocabulary: [
          { word: 'التعب', meaning: 'خستگی', root: 'ت ع ب', core: true },
        ],
      },
      {
        id: 'iq-b1-06-s3',
        ar: 'النوم بكير مهم للصحة',
        fa: 'خواب زود برای سلامتی مهم است',
        pronunciation: 'in-nōm ba-KĒR mu-HIM liṣ-ṣiḥ-ḤA',
        pattern: 'اسم + صفة + للصحة',
        vocabulary: [
          { word: 'النوم', meaning: 'خواب', root: 'ن و م', core: true },
        ],
      },
      {
        id: 'iq-b1-06-s4',
        ar: 'أسوي تمرين كل يوم الصبح',
        fa: 'هر صبح ورزش می‌کنم',
        pronunciation: 'as-si-wi tam-REIN kull yōm ṣ-ṢIB-iḥ',
        pattern: 'أسوي + اسم + ظرف',
        vocabulary: [
          { word: 'تمرين', meaning: 'ورزش', root: 'م ر ن', core: true },
        ],
      },
      {
        id: 'iq-b1-06-s5',
        ar: 'الاسترخاء يخفف التوتر',
        fa: 'ریلکس استرس را کم می‌کند',
        pronunciation: 'al-is-tir-kha yukh-FAF it-ta-WOT-tur',
        pattern: 'اسم مصدر + مضارع + مفعول',
        vocabulary: [
          { word: 'الاسترخاء', meaning: 'ریلکس/آرامش', root: 'ر خ و', core: true },
          { word: 'التوتر', meaning: 'استرس/تنش', root: 'و ت ر', core: true },
        ],
      },
      {
        id: 'iq-b1-06-s6',
        ar: 'الأكل الصحي ضروري للجسم',
        fa: 'غذای سالم برای بدن ضروری است',
        pronunciation: 'il-A-kil iṣ-ṣiḥ-ḤI ḍa-ROO-ri lil-JIS-im',
        pattern: 'تعريف + صفة + خبر + للجسم',
        vocabulary: [
          { word: 'الأكل الصحي', meaning: 'غذای سالم', root: 'ص ح ح', core: true },
        ],
      },
      {
        id: 'iq-b1-06-s7',
        ar: 'لازم تقلل التدخين',
        fa: 'حتماً باید سیگار را کم کنی',
        pronunciation: 'LA-zim ti-QA-lil it-tad-KHIN',
        pattern: 'لازم + مضارع (وجوب)',
        vocabulary: [
          { word: 'تقلل', meaning: 'کم کنی', root: 'ق ل ل', core: true },
          { word: 'التدخين', meaning: 'سیگار کشیدن', root: 'د خ ن', core: true },
        ],
      },
      {
        id: 'iq-b1-06-s8',
        ar: 'صحتك أغلى شي عندك',
        fa: 'سلامتی‌ات ارزشمندترین چیز توست',
        pronunciation: 'ṢAḤ-tak akh-la SHI ʿind-ak',
        pattern: 'تعريف + أفعل تفضيل + عندك',
        vocabulary: [
          { word: 'صحتك', meaning: 'سلامتی تو', root: 'ص ح ح', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'الطبيب', ar: 'شنو يعانيك؟', fa: 'چه چیزی اذیتت می‌کند؟' },
      { speaker: 'learner', ar: 'عندي ضغط على الشغل.', fa: 'سر کار فشار دارم.' },
      { speaker: 'partner', name: 'الطبيب', ar: 'النوم بكير مهم للصحة.', fa: 'خواب زود برای سلامتی مهم است.' },
      { speaker: 'learner', ar: 'أسوي تمرين كل يوم الصبح.', fa: 'هر صبح ورزش می‌کنم.' },
    ],
    checks: [
      { id: 'iq-b1-06-c1', skill: 'listening', prompt: '«عندي ضغط» یعنی؟', options: ['فشار دارم (استرس)', 'فشار خون ندارم', 'آرام هستم', 'گرسنه هستم'], answers: ['فشار دارم (استرس)'], explanation: '«الضغط» هم فشار خون است و هم استرس.' },
      { id: 'iq-b1-06-c2', skill: 'reading', prompt: '«النوم بكير» یعنی؟', options: ['خواب زود', 'خواب دیر', 'خواب زیاد', 'خواب کم'], answers: ['خواب زود'], explanation: '«بكير» = زود.' },
      { id: 'iq-b1-06-c3', skill: 'grammar', prompt: '«باید» به عراقی کدام است؟', options: ['لازم', 'تريد', 'تقول', 'تعرف'], answers: ['لازم'], explanation: '«لازم» = باید.' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۷ (B1): رسانه، ارتباطات و نقد رسانه‌ای
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-b1-07-media-communications-news-literacy',
    levelId: 3,
    order: 7,
    section: 'fluency',
    unitId: 'iq-b1-u3',
    unitTitle: 'بخش ۳: سلامت و اخبار',
    unitTitleAr: 'الصحة والأخبار',
    title: 'رسانه و سواد خبرخوانی',
    subtitle: 'قناة العراقية، خبر مقابل إشاعة و مصدر',
    situation: 'بحث دربارهٔ اخبار عراق: کانال‌ها، صحت خبر و منابع موثق.',
    teachingFa:
      'هدف: اخبار را نقد کنید: «مصدر الخبر منين؟», «أكو فرق بين خبر وإشاعة؟», و منابع معتبر عراقی (کانال «العراقية», «الشرقية», «السومرية»).\n' +
      'نکته: «خبر موثوق» = خبر موثق؛ «إشاعة» = شایعه؛ «تحقق من المصدر» = از منبع تحقیق کن.',
    durationMinutes: 9,
    sentences: [
      {
        id: 'iq-b1-07-s1',
        ar: 'شنو رأيك بقناة العراقية؟',
        fa: 'نظرت دربارهٔ کانال العراقية چیه؟',
        pronunciation: 'SHI-nu RAʿ-yak bi-qa-NĀT il-ʿi-ra-QI-yya?',
        pattern: 'شنو رأيك + بـ',
        vocabulary: [
          { word: 'قناة', meaning: 'کانال', root: 'ق ن ي', core: true },
        ],
      },
      {
        id: 'iq-b1-07-s2',
        ar: 'مصدر الخبر منين؟',
        fa: 'منبع خبر کجاست؟',
        pronunciation: 'maṣ-dar il-KHABAR mi-NEIN?',
        pattern: 'مصدر + اسم + منين',
        vocabulary: [
          { word: 'مصدر', meaning: 'منبع', root: 'ص د ر', core: true },
        ],
      },
      {
        id: 'iq-b1-07-s3',
        ar: 'أكو فرق بين الخبر والإشاعة',
        fa: 'فرق بین خبر و شایعه هست',
        pronunciation: 'a-KO FA-riq BEIN il-KHABAR wil-i-SHA-ʿa',
        pattern: 'اكو فرق + بين + اسم + و + اسم',
        vocabulary: [
          { word: 'إشاعة', meaning: 'شایعه', root: 'ش ي ع', core: true },
        ],
      },
      {
        id: 'iq-b1-07-s4',
        ar: 'تحقق من المصدر قبل ما تصدق',
        fa: 'قبل از این‌که باور کنی، از منبع تحقیق کن',
        pronunciation: 'ta-ḤA-qa min il-maṣ-DAR qabl mā ta-ṢIQ',
        pattern: 'فعل أمر + قبل + ظرف',
        vocabulary: [
          { word: 'تحقق', meaning: 'بررسی کن/تحقیق کن', root: 'ح ق ق', core: true },
        ],
      },
      {
        id: 'iq-b1-07-s5',
        ar: 'السومرية والتلفزيون الرسمي مصادر',
        fa: 'السومرية و تلویزیون رسمی منابع‌اند',
        pronunciation: 'is-su-MAR-riy-ya wat-tal-fi-ZI-yon ir-ras-MI ma-ṢĀ-dir',
        pattern: 'جمع + اسم جنس',
        vocabulary: [
          { word: 'السومرية', meaning: 'کانال سومریه (عراق)', root: 'س م ر', core: true },
        ],
      },
      {
        id: 'iq-b1-07-s6',
        ar: 'الخبر هسه مو مؤكد',
        fa: 'خبر هنوز تأیید نشده',
        pronunciation: 'il-KHABAR HES-sa mā mu-AK-kad',
        pattern: 'تعريف + ظرف + نفي + خبر',
        vocabulary: [
          { word: 'مؤكد', meaning: 'تأیید شده', root: 'ء ك د', core: true },
        ],
      },
      {
        id: 'iq-b1-07-s7',
        ar: 'وسائل التواصل تنتشر بسرعة',
        fa: 'شبکه‌های اجتماعی سریع پخش می‌شوند',
        pronunciation: 'wa-SI-il it-taw-ā-ṣul tin-ta-shi-ir bi-SUR-ʿa',
        pattern: 'جمع + اسم + مضارع',
        vocabulary: [
          { word: 'وسائل التواصل', meaning: 'شبکه‌های اجتماعی', root: 'و ص ل', core: true },
        ],
      },
      {
        id: 'iq-b1-07-s8',
        ar: 'الصحفي المحترم ما ينقل إشاعات',
        fa: 'روزنامه‌نگار محترم شایعه پخش نمی‌کند',
        pronunciation: 'iṣ-ṣa-ḤA-fi l-muḥ-TA-ram mā yin-qil i-SHA-ʿat',
        pattern: 'موصوف + صفة + نفي + مضارع + مفعول',
        vocabulary: [
          { word: 'الصحفي', meaning: 'روزنامه‌نگار', root: 'ص ح ف', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'زميل العمل', ar: 'شفت خبر اليوم؟', fa: 'خبر امروز را دیدی؟' },
      { speaker: 'learner', ar: 'مصدر الخبر منين؟', fa: 'منبع خبر کجاست؟' },
      { speaker: 'partner', name: 'زميل العمل', ar: 'مصدره السومرية، بس مو مؤكد.', fa: 'منبعش سومریه است، ولی تأیید نشده.' },
      { speaker: 'learner', ar: 'تحقق قبل ما تصدق.', fa: 'قبل از این‌که باور کنی تحقیق کن.' },
    ],
    checks: [
      { id: 'iq-b1-07-c1', skill: 'listening', prompt: '«إشاعة» یعنی؟', options: ['شایعه', 'خبر موثق', 'گزارش', 'مقاله'], answers: ['شایعه'], explanation: '«إشاعة» = شایعه؛ «خبر موثوق» = خبر موثق.' },
      { id: 'iq-b1-07-c2', skill: 'reading', prompt: '«مصدر الخبر منين؟» یعنی؟', options: ['منبع خبر کجاست؟', 'خبر چه وقت منتشر شد؟', 'خبر چه کسی نوشته؟', 'خبر درست است؟'], answers: ['منبع خبر کجاست؟'], explanation: '«المصدر» = منبع.' },
      { id: 'iq-b1-07-c3', skill: 'grammar', prompt: '«بررسی کن» به عراقی کدام است؟', options: ['تحقق', 'صدق', 'انشر', 'اكتب'], answers: ['تحقق'], explanation: '«تحقق» = تحقیق/بررسی کن.' },
    ],
  },
];
