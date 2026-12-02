import type { IraqiLesson } from './content';

/**
 * Iraqi (Baghdadi) A1 — Part 1 (Lessons 01, 13, 02, 03, 04, 05, 06)
 * Personal info & nationalities -> negation & questions -> family ->
 * jobs & studies -> home & furniture -> daily routine (present) -> clock & days.
 */
export const IRAQI_A1_PART1: IraqiLesson[] = [
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۱ (A1): نام، ملیت، زبان — معرفی کوتاه
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-a1-01-personal-info-nationalities-languages',
    levelId: 1,
    order: 1,
    section: 'survival',
    unitId: 'iq-a1-u1',
    unitTitle: 'بخش ۱: شناختن خود و خانواده',
    unitTitleAr: 'التعارف والعائلة',
    title: 'نام، ملیت و زبان؛ معرفی کوتاه',
    subtitle: 'اسمي…، من…، أحضر…',
    situation: 'در زیارتگاه کربلا با یک زائر دیگر یا راهنمای عراقی آشنا می‌شوید؛ نام، ملیت و زبانی که یاد می‌گیرید را می‌گویید.',
    teachingFa:
      'هدف: سه جملهٔ معرفی بسازید: نام («اسمي…»)، ملیت («اني من…») و زبان («ألغتي الفارسية»).\n' +
      'نکته‌های بغدادی: «لغتي» = زبان من؛ «أتحدر من…» = اهل… هستم (رسمی-گرم)؛ «أجي من…» = از… می‌آیم. ترکیب «من إيران وأتعلم العربية» یعنی اهل ایرانم و عربی یاد می‌گیرم.',
    durationMinutes: 8,
    sentences: [
      {
        id: 'iq-a1-01-s1',
        ar: 'اسمي رضا وأنا إيراني',
        fa: 'اسم من رضاست و ایرانی‌ام',
        pronunciation: 'is-MI RI-ḍa wa a-na i-RĀ-ni',
        pattern: 'اسمي + اسم و ملیت',
        vocabulary: [
          { word: 'إيراني', meaning: 'ایرانی', root: 'ء ر ن', core: true },
        ],
      },
      {
        id: 'iq-a1-01-s2',
        ar: 'اني من أصفهان',
        fa: 'من اهل اصفهانم',
        pronunciation: 'i-ni min iṣ-fa-HĀN',
        pattern: 'اني من + مدينة',
        vocabulary: [
          { word: 'أصفهان', meaning: 'اصفهان', root: 'ء ص ف', core: true },
        ],
      },
      {
        id: 'iq-a1-01-s3',
        ar: 'أتعلم العربية بكربلاء',
        fa: 'در کربلا عربی یاد می‌گیرم',
        pronunciation: 'at-ʿa-LLAM il-ʿa-ra-BI-yya bi-kar-bi-LĀ',
        pattern: 'مضارع (أتعلم) + مكان',
        vocabulary: [
          { word: 'أتعلم', meaning: 'یاد می‌گیرم', root: 'ع ل م', core: true },
        ],
      },
      {
        id: 'iq-a1-01-s4',
        ar: 'لغتي الفارسية بس أحچي عربية شويه',
        fa: 'زبانم فارسی است ولی کمی عربی حرف می‌زنم',
        pronunciation: 'LUG-ti l-fĀ-ri-siy-ya bas a-ICH-i ʿa-ra-BI-yya shwiy-ya',
        pattern: 'بس (لكن) + مضارع',
        vocabulary: [
          { word: 'لغتي', meaning: 'زبان من', root: 'ل غ و', core: true },
          { word: 'أحچي', meaning: 'حرف می‌زنم', root: 'ح ك ي', core: true },
          { word: 'شويه', meaning: 'کمی', root: 'ش و ي', core: true },
        ],
      },
      {
        id: 'iq-a1-01-s5',
        ar: 'أتحدر من طهران',
        fa: 'اصالتاً اهل تهرانم',
        pronunciation: 'at-ḥa-DAR min ṭih-RĀN',
        pattern: 'أتحدر من + مكان',
        vocabulary: [
          { word: 'أتحدر', meaning: 'اصالتاً اهل…', root: 'ح د ر', core: true },
        ],
      },
      {
        id: 'iq-a1-01-s6',
        ar: 'شنو لغتك؟',
        fa: 'زبان تو چیه؟',
        pronunciation: 'SHI-nu LUG-tak',
        pattern: 'شنو + لغتك',
        vocabulary: [
          { word: 'لغتك', meaning: 'زبان تو', root: 'ل غ و', core: true },
        ],
      },
      {
        id: 'iq-a1-01-s7',
        ar: 'أنا طالب وهذي زيارتي الأولى للنجف',
        fa: 'من دانشجو هستم و این اولین زیارتم به نجف است',
        pronunciation: 'a-na ṬĀ-lib wa HA-thi zi-yĀ-ra-ti l-ū-la lil-NA-jaf',
        pattern: 'هذا + إضافة + رقم ترتيبي',
        vocabulary: [
          { word: 'الأولى', meaning: 'اولین', root: 'و ح د', core: true },
          { word: 'للنجف', meaning: 'به نجف', root: 'ن ج ف', core: true },
        ],
      },
      {
        id: 'iq-a1-01-s8',
        ar: 'تشرفت بمعرفتك',
        fa: 'از آشنایی با شما خوشحال شدم',
        pronunciation: 'ta-shar-RAF-it bi-maʿ-ri-fi-tak',
        pattern: 'تحية تقديم',
        vocabulary: [
          { word: 'تشرفت', meaning: 'مفتخر شدم', root: 'ش ر ف', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'زائر عراقي', ar: 'السَّلامُ عَلَيْكُم، منين انته؟', fa: 'سلام، اهل کجایی؟', pronunciation: 'is-sa-LĀM ʿa-LEI-kum, mNEIN IN-ta?' },
      { speaker: 'learner', ar: 'وعليكم السلام، اني من أصفهان، إيران.', fa: 'سلام، من از اصفهان، ایران هستم.', pronunciation: 'wa-ʿa-LEI-kum is-sa-LĀM, i-ni min iṣ-fa-HĀN, i-RĀN' },
      { speaker: 'partner', name: 'زائر عراقي', ar: 'شنو لغتك؟', fa: 'زبان تو چیه؟', pronunciation: 'SHI-nu LUG-tak' },
      { speaker: 'learner', ar: 'لغتي الفارسية بس أحچي عربية شويه.', fa: 'زبانم فارسی است ولی کمی عربی حرف می‌زنم.', pronunciation: 'LUG-ti l-fĀ-ri-siy-ya bas a-ICH-i ʿa-ra-BI-yya SHWEI-ya' },
      { speaker: 'partner', name: 'زائر عراقي', ar: 'ما شاء الله، تزيد وتتعلم كل يوم.', fa: 'ماشاالله، روز به روز بیشتر یاد می‌گیری.', pronunciation: 'mĀ SHĀ allāh, tZĪD w-ti-TA-ʿallam kul YŌM' },
    ],
    checks: [
      { id: 'iq-a1-01-c1', skill: 'reading', prompt: '«اني من أصفهان» یعنی؟', options: ['من اهل اصفهانم', 'اصفهان دیدنی است', 'اصفهانی‌ها را دوست دارم', 'اصفهان کوچک است'], answers: ['من اهل اصفهانم'], explanation: '«اني من» = من اهل…' },
      { id: 'iq-a1-01-c2', skill: 'listening', prompt: '«لغتي الفارسية» یعنی؟', options: ['زبانم فارسی است', 'فارسی بلد نیستم', 'فارسی و عربی بلدم', 'زبان کشورم عربی است'], answers: ['زبانم فارسی است'], explanation: '«لغتي» = زبان من.' },
      { id: 'iq-a1-01-c3', skill: 'grammar', prompt: 'پرسش «زبان تو چیه؟» به عراقی کدام است؟', options: ['شنو لغتك؟', 'وين لغتك؟', 'بكم لغتك؟', 'منو لغتك؟'], answers: ['شنو لغتك؟'], explanation: '«شنو» = چه.' },
      { id: 'iq-a1-01-c4', skill: 'writing', prompt: 'برای «در کربلا عربی یاد می‌گیرم» جملهٔ همین درس را به عراقی بنویس.', answers: ['أتعلم العربية بكربلاء'], explanation: 'أتعلم العربية بكربلاء — در کربلا عربی یاد می‌گیرم' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۱۳ (A1): پرسش کوتاه، نفی و درخواست تکرار
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-a1-13-negation-questions-nominal-verbal',
    levelId: 1,
    order: 2,
    section: 'survival',
    unitId: 'iq-a1-u1',
    unitTitle: 'بخش ۱: شناختن خود و خانواده',
    unitTitleAr: 'التعارف والعائلة',
    title: 'پرسش کوتاه، نفی و درخواست تکرار',
    subtitle: 'ما أعرف، مو زين، عيدها و ماشي الحال',
    situation: 'با یک عراقی مسن در چای‌خانهٔ کربلا گفت‌وگو می‌کنید؛ او سریع حرف می‌زند و شما مجبورید مرتب تکرار بخواهید یا تصحیح کنید.',
    teachingFa:
      'هدف: پنج ابزار زندهٔ مکالمه را مسلط شوید: نفی مضارع با «ما» («ما أعرف»)، نفی اسم/صفت با «مو» («مو زين»)، پاسخ‌های کوتاه («إي»/«لا»/«مو»)، درخواست تکرار («عيدها»)، و احوال‌پرسیِ نرم («ماشي الحال؟»).\n' +
      'تفاوت مهم: نفی فعل «ما» است و نفی کیفیت/اسم «مو». «ما فهمت» (نفهمیدم)؛ «مو مشكله» (اشکالی ندارد).',
    durationMinutes: 9,
    sentences: [
      {
        id: 'iq-a1-13-s1',
        ar: 'ما أعرف شنو تقصد',
        fa: 'نمی‌دانم منظورت چیه',
        pronunciation: 'mĀ Aʿ-rif SHI-nu TIQ-ṣid',
        pattern: 'ما + مضارع (نفي)',
        vocabulary: [
          { word: 'ما أعرف', meaning: 'نمی‌دانم', root: 'ع ر ف', core: true },
          { word: 'تقصد', meaning: 'منظورت هست', root: 'ق ص د', core: true },
        ],
      },
      {
        id: 'iq-a1-13-s2',
        ar: 'مو زين أگعد هني',
        fa: 'نشستن اینجا خوب نیست',
        pronunciation: 'mō zĒN a-GʿOD hi-NI',
        pattern: 'مو + صفت (نفي وصفي)',
        vocabulary: [
          { word: 'مو زين', meaning: 'خوب نیست', root: 'ز ي ن', core: true },
        ],
      },
      {
        id: 'iq-a1-13-s3',
        ar: 'عيدها من فضلك',
        fa: 'لطفاً تکرارش کنید',
        pronunciation: 'ʿĪD-ha min FAḌ-lak',
        pattern: 'طلب التكرار',
        vocabulary: [
          { word: 'عيدها', meaning: 'تکرارش کن', root: 'ع و د', core: true },
        ],
      },
      {
        id: 'iq-a1-13-s4',
        ar: 'ماشي الحال',
        fa: 'اوضاع ردیف می‌شود / همه چیز اوکی است',
        pronunciation: 'MĀ-shi l-ḤĀL',
        pattern: 'تعبير حال عراقی',
        vocabulary: [
          { word: 'ماشي الحال', meaning: 'هر چیزی مرتبه/راه می‌افتد', root: 'م ش ي', core: true },
        ],
      },
      {
        id: 'iq-a1-13-s5',
        ar: 'إي، فهمت هسة',
        fa: 'بله، الان فهمیدم',
        pronunciation: 'AI, fa-ḥIMT HES-sa',
        pattern: 'تأكيد + زمن',
        vocabulary: [
          { word: 'إي', meaning: 'بله', root: 'ء ي و', core: true },
          { word: 'هسة', meaning: 'الان', root: 'هـ س ا', core: true },
        ],
      },
      {
        id: 'iq-a1-13-s6',
        ar: 'ما فهمت والله',
        fa: 'والله نفهمیدم',
        pronunciation: 'mĀ fa-ḥIMT wa-L-LAH',
        pattern: 'ما + ماضي (نفي) + توكيد',
        vocabulary: [
          { word: 'ما فهمت', meaning: 'نفهمیدم', root: 'ف هـ م', core: true },
          { word: 'والله', meaning: 'به خدا قسم', root: 'و ل ي', core: true },
        ],
      },
      {
        id: 'iq-a1-13-s7',
        ar: 'مو مشكلة، أحچي أبطأ',
        fa: 'اشکالی نداره، آهسته‌تر حرف می‌زنم',
        pronunciation: 'mō ISH-kil-le, a-ICH-i ab-TA',
        pattern: 'مو مشكلة (تطمين) + مضارع',
        vocabulary: [
          { word: 'أبطأ', meaning: 'آهسته‌تر', root: 'ب ط ء', core: true },
        ],
      },
      {
        id: 'iq-a1-13-s8',
        ar: 'يعني تگول …؟',
        fa: 'یعنی می‌گویی…؟ (برای تأیید فهم)',
        pronunciation: 'YAʿ-ni TI-gool…?',
        pattern: 'يعني + مضارع',
        vocabulary: [
          { word: 'يعني', meaning: 'یعنی', root: 'ع ن ي', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'رجل كبير بالعمر', ar: 'أكوللك عن السوق الكبير هون بالنجف …', fa: 'دارم دربارهٔ بازار بزرگ اینجا در نجف برایت می‌گویم…', pronunciation: 'a-GŪ-lak ʿan is-SŪG il-ka-BĪR HŌN bin-NA-jaf' },
      { speaker: 'learner', ar: 'عيدها من فضلك، ما فهمت.', fa: 'ببخشید، تکرار کنید، نفهمیدم.', pronunciation: 'ʿĪD-ha min FAḌ-lak, mĀ FIH-imt' },
      { speaker: 'partner', name: 'رجل كبير بالعمر', ar: 'أكوللك: السوق الكبير وين.', fa: 'می‌گویم: بازار بزرگ کجاست.', pronunciation: 'a-GŪ-lak: is-SŪG il-ka-BĪR WEIN' },
      { speaker: 'learner', ar: 'إي، هسة فهمت، يعني هذا السوق؟', fa: 'بله، الان فهمیدم؛ یعنی این بازار؟', pronunciation: 'Ē, HES-sa FIH-imt, YAʿ-ni HA-tha is-SŪG?' },
    ],
    checks: [
      { id: 'iq-a1-13-c1', skill: 'grammar', prompt: 'نفی «فکر می‌کنم» (فکر می‌کنم → نمی‌دانم) کدام است؟', options: ['ما أعرف', 'مو أعرف', 'لا أعرف', 'ماكو أعرف'], answers: ['ما أعرف'], explanation: 'نفی مضارع با «ما» می‌آید.' },
      { id: 'iq-a1-13-c2', skill: 'reading', prompt: '«مو زين» یعنی؟', options: ['خوب نیست', 'خیلی خوب', 'عالی است', 'بد نیست'], answers: ['خوب نیست'], explanation: '«مو» نفی برای صفت/اسم؛ «ما» نفی فعل.' },
      { id: 'iq-a1-13-c3', skill: 'listening', prompt: '«ماشي الحال» یعنی؟', options: ['همه چیز راه می‌افتد', 'اوضاع بد است', 'وقتش رسیده', 'خداحافظ'], answers: ['همه چیز راه می‌افتد'], explanation: '«ماشي» یعنی در جریان/رونده.' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۲ (A1): خانواده؛ مالکیت و توصیف
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-a1-02-family-relatives-descriptions',
    levelId: 1,
    order: 3,
    section: 'survival',
    unitId: 'iq-a1-u1',
    unitTitle: 'بخش ۱: شناختن خود و خانواده',
    unitTitleAr: 'التعارف والعائلة',
    title: 'خانواده؛ مالکیت و توصیف',
    subtitle: 'عمي، خالتي، أبوياه و صفات العائلة',
    situation: 'آلبوم عکس خانوادگی را در خانهٔ بغدادی می‌بینید؛ همراه میزبان دربارهٔ هر نفر حرف می‌زنید.',
    teachingFa:
      'هدف: اعضای خانواده را با صفت‌های توصیفی به هم وصل کنید: «أمي طويلة القد»، «عمي تاجر» و مالکیت را با «مال + ضمير» بیان کنید.\n' +
      'نکته‌های بغدادی: «عمي» عمو؛ «خالتي» خاله/عمه (زن برادر/خواهر مرده اختلاف می‌کند — هر دو را «خالت» صدا می‌زنند)؛ «أبويا» پدرم (کوتاه‌شده از أبوي).',
    durationMinutes: 8,
    sentences: [
      {
        id: 'iq-a1-02-s1',
        ar: 'أمي طويلة وودودة',
        fa: 'مادرم قدبلند و مهربان است',
        pronunciation: 'um-mi ṭa-WĪ-la wa wa-DOO-da',
        pattern: 'اسم + صفات',
        vocabulary: [
          { word: 'ودودة', meaning: 'مهربان', root: 'و د د', core: true },
        ],
      },
      {
        id: 'iq-a1-02-s2',
        ar: 'عمي تاجر بالمدينة',
        fa: 'عمویم تاجر بازار است',
        pronunciation: 'ʿAM-mi TĀ-jir bil-ma-DEI-na',
        pattern: 'اسم + صفة مهنية',
        vocabulary: [
          { word: 'عمي', meaning: 'عمویم', root: 'ع م م', core: true },
          { word: 'تاجر', meaning: 'تاجر', root: 'ت ج ر', core: true },
        ],
      },
      {
        id: 'iq-a1-02-s3',
        ar: 'خالتي ساكنة بالكاظمية',
        fa: 'خاله‌ام در کاظمیه زندگی می‌کند',
        pronunciation: 'KHĀL-ti SĀ-kni bil-kā-ḍi-MI-yya',
        pattern: 'اسم + مكان',
        vocabulary: [
          { word: 'خالتي', meaning: 'خاله‌ام', root: 'خ و ل', core: true },
          { word: 'الكاظمية', meaning: 'کاظمیه (بغداد)', root: 'ك ظ م', core: true },
        ],
      },
      {
        id: 'iq-a1-02-s4',
        ar: 'هذا بيت أبويا',
        fa: 'این خانهٔ پدرم است',
        pronunciation: 'HA-tha BEIT a-BŪ-ya',
        pattern: 'هذا + إضافة',
        vocabulary: [
          { word: 'أبويا', meaning: 'پدرم', root: 'ء ب و', core: true },
        ],
      },
      {
        id: 'iq-a1-02-s5',
        ar: 'أخوي الكبير مهندس',
        fa: 'برادر بزرگم مهندس است',
        pronunciation: 'akh-WI l-ka-BEER mu-han-DIS',
        pattern: 'اسم + صفة (كبير)',
        vocabulary: [
          { word: 'أخوي', meaning: 'برادرم', root: 'ء خ و', core: true },
          { word: 'مهندس', meaning: 'مهندس', root: 'هـ ن د', core: true },
        ],
      },
      {
        id: 'iq-a1-02-s6',
        ar: 'أختي الصغيرة طالبة',
        fa: 'خواهر کوچکم دانشجو است',
        pronunciation: 'ukh-TI ṣ-ṣa-GHEE-ra ṬĀ-li-ba',
        pattern: 'اسم + صفة (صغيرة)',
        vocabulary: [
          { word: 'الصغيرة', meaning: 'کوچک (زن)', root: 'ص غ ر', core: true },
        ],
      },
      {
        id: 'iq-a1-02-s7',
        ar: 'مالي… يعني مالك أنت؟',
        fa: 'مال من یعنی مال توست؟',
        pronunciation: 'MĀ-li… YAʿ-ni MĀ-lak in-TA?',
        pattern: 'ملك + ضمير',
        vocabulary: [
          { word: 'مالي', meaning: 'مال من', root: 'م ل ك', core: true },
          { word: 'مالك', meaning: 'مال تو (مرد)', root: 'م ل ك', core: true },
        ],
      },
      {
        id: 'iq-a1-02-s8',
        ar: 'ماكو فرق بيننا',
        fa: 'بین‌مان فرقی نیست',
        pronunciation: 'MĀ-ko FA-riq BEI-na',
        pattern: 'ماكو + اسم مصدر',
        vocabulary: [
          { word: 'فرق', meaning: 'فرق', root: 'ف ر ق', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'المضيف', ar: 'هذا أخوي، وهذه أختي.', fa: 'این برادرم است، و این خواهرم.', pronunciation: 'HA-tha a-KHŪ-y, wa HĀ-thi UKH-ti' },
      { speaker: 'learner', ar: 'وهذا عمك؟', fa: 'و این عمویت است؟', pronunciation: 'wa HA-tha ʿAM-mak?' },
      { speaker: 'partner', name: 'المضيف', ar: 'لا، هذا خالي.', fa: 'نه، این دایی‌ام/خاله‌ام است. (خالي = دایی)', pronunciation: 'LĀ, HA-tha KHĀ-li' },
      { speaker: 'learner', ar: 'خالك تاجر؟', fa: 'دایی‌ات تاجر است؟', pronunciation: 'KHĀ-lak TĀ-jir?' },
    ],
    checks: [
      { id: 'iq-a1-02-c1', skill: 'reading', prompt: '«عمي تاجر» یعنی؟', options: ['عمویم تاجر است', 'دوستم تاجر است', 'عمویم دکتر است', 'دایی‌ام تاجر است'], answers: ['عمویم تاجر است'], explanation: '«عمي» = عمو؛ «خالي» = دایی.' },
      { id: 'iq-a1-02-c2', skill: 'listening', prompt: '«خالي» در عراقی یعنی؟', options: ['دایی‌ام', 'خاله‌ام', 'عمّه‌ام', 'خواهرم'], answers: ['دایی‌ام'], explanation: '«خالي» = داییِ من. («خالتي» = خاله/عمه)' },
      { id: 'iq-a1-02-c3', skill: 'grammar', prompt: '«این خانهٔ پدرم است» به عراقی کدام است؟', options: ['هذا بيت أبويا', 'هذا بيت أخوي', 'هذا بيت أمي', 'هذا بيت أختي'], answers: ['هذا بيت أبويا'], explanation: '«أبويا» = پدرم.' },
      { id: 'iq-a1-02-c4', skill: 'writing', prompt: 'برای «خاله‌ام در کاظمیه زندگی می‌کند» جملهٔ همین درس را به عراقی بنویس.', answers: ['خالتي ساكنة بالكاظمية'], explanation: 'خالتي ساكنة بالكاظمية — خاله‌ام در کاظمیه زندگی می‌کند' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۳ (A1): شغل، درس و محل کار
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-a1-03-jobs-studies-workplace',
    levelId: 1,
    order: 4,
    section: 'survival',
    unitId: 'iq-a1-u1',
    unitTitle: 'بخش ۱: شناختن خود و خانواده',
    unitTitleAr: 'التعارف والعائلة',
    title: 'شغل، درس و محل کار',
    subtitle: 'أشتغل، أدرس، وين تشتغل وشنو شغلك',
    situation: 'در بازار النجف با فروشندهٔ عراقی؛ او دربارهٔ شغلش می‌پرسد و شما دربارهٔ کار یا درس‌تان می‌گویید.',
    teachingFa:
      'هدف: دربارهٔ کار و درس حرف بزنید: «وين تشتغل؟»، «شنو شغلك؟»، «أنا مهندس/طبيب/طالب».\n' +
      'نکته‌های بغدادی: «أشتغل» = کار می‌کنم؛ «أدرس» = درس می‌خوانم؛ «دوام» = شیفت/ساعت کاری. «دوامي الصبح» = شیفتم صبح است.',
    durationMinutes: 8,
    sentences: [
      {
        id: 'iq-a1-03-s1',
        ar: 'وين تشتغل؟',
        fa: 'کجا کار می‌کنی؟',
        pronunciation: 'WEIN tish-TA-ghil?',
        pattern: 'سؤال مكان العمل',
        vocabulary: [
          { word: 'تشتغل', meaning: 'کار می‌کنی/می‌کند', root: 'ش غ ل', core: true },
        ],
      },
      {
        id: 'iq-a1-03-s2',
        ar: 'أشتغل بمستشفى ابن سينا',
        fa: 'در بیمارستان ابن سینا کار می‌کنم',
        pronunciation: 'ash-TA-ghil bi-mus-TASH-fa ibn SEI-na',
        pattern: 'أشتغل + مكان',
        vocabulary: [
          { word: 'مستشفى', meaning: 'بیمارستان', root: 'ش ف ي', core: true },
        ],
      },
      {
        id: 'iq-a1-03-s3',
        ar: 'شنو شغلك؟',
        fa: 'شغلت چیه؟',
        pronunciation: 'SHI-nu SHUG-lak',
        pattern: 'شنو + اسم',
        vocabulary: [
          { word: 'شغلك', meaning: 'شغلت', root: 'ش غ ل', core: true },
        ],
      },
      {
        id: 'iq-a1-03-s4',
        ar: 'اني طبيب أسنان',
        fa: 'من دندان‌پزشک‌ام',
        pronunciation: 'i-ni ṭa-BEEB as-NĀN',
        pattern: 'اني + مهنة',
        vocabulary: [
          { word: 'طبيب أسنان', meaning: 'دندان‌پزشک', root: 'ط ب ب', core: true },
        ],
      },
      {
        id: 'iq-a1-03-s5',
        ar: 'أنا أدرس بجامعة كربلاء',
        fa: 'در دانشگاه کربلا درس می‌خوانم',
        pronunciation: 'a-na AD-rus bi-jā-mi-ʿat kar-bi-LĀ',
        pattern: 'أدرس + مكان',
        vocabulary: [
          { word: 'أدرس', meaning: 'درس می‌خوانم', root: 'د ر س', core: true },
        ],
      },
      {
        id: 'iq-a1-03-s6',
        ar: 'دوامي الصبح من ٨ ل ٢',
        fa: 'شیفتم صبح است از ٨ تا ٢',
        pronunciation: 'da-WĀ-mi ṣ-ṢIB-iḥ min tha-MĀ-nyah la is-NEIN',
        pattern: 'دوامي + زمان',
        vocabulary: [
          { word: 'دوامي', meaning: 'شیفت/ساعت کارم', root: 'د و م', core: true },
        ],
      },
      {
        id: 'iq-a1-03-s7',
        ar: 'أشتغل ويا زمايلي',
        fa: 'با همکارهایم کار می‌کنم',
        pronunciation: 'ash-TA-ghil wa-YA zuh-MĀ-yi-li',
        pattern: 'ويا + جمع',
        vocabulary: [
          { word: 'زمايلي', meaning: 'همکارهایم (زمایل)', root: 'ز م ل', core: true },
        ],
      },
      {
        id: 'iq-a1-03-s8',
        ar: 'مو راضي على شغلي',
        fa: 'از کارم راضی نیستم',
        pronunciation: 'mō RĀ-ḍi ‘a-la SHUG-li',
        pattern: 'نفي «مو» + راضي على',
        vocabulary: [
          { word: 'راضي', meaning: 'راضی', root: 'ر ض ي', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'البائع في النجف', ar: 'وين تشتغل؟', fa: 'کجا کار می‌کنی؟', pronunciation: 'WEIN tish-TA-ghil?' },
      { speaker: 'learner', ar: 'اني طبيب أسنان بطهران.', fa: 'من دندان‌پزشک‌ام در تهران.', pronunciation: 'i-ni ṭa-BEEB as-NĀN bi-ṭih-RĀN' },
      { speaker: 'partner', name: 'البائع في النجف', ar: 'دوامك إيمتى؟', fa: 'شیفتت چه وقتی است؟', pronunciation: 'da-WĀ-mak ĒM-ta?' },
      { speaker: 'learner', ar: 'دوامي الصبح من ٨ ل ٢.', fa: 'شیفتم صبح است از ۸ تا ۲.', pronunciation: 'da-WĀ-mi iṣ-ṣU-buḥ min thmĀ-nya la thnĒn' },
    ],
    checks: [
      { id: 'iq-a1-03-c1', skill: 'listening', prompt: '«وين تشتغل؟» یعنی؟', options: ['کجا کار می‌کنی؟', 'شغلت چیه؟', 'شیفتت چه وقتی؟', 'کجا زندگی می‌کنی؟'], answers: ['کجا کار می‌کنی؟'], explanation: '«تشتغل» = کار می‌کنی.' },
      { id: 'iq-a1-03-c2', skill: 'reading', prompt: '«أنا أدرس بجامعة كربلاء» یعنی؟', options: ['در دانشگاه کربلا درس می‌خوانم', 'در دانشگاه کربلا کار می‌کنم', 'دانشگاه کربلا را دوست دارم', 'از دانشگاه کربلا فارغ شدم'], answers: ['در دانشگاه کربلا درس می‌خوانم'], explanation: '«أدرس» = درس می‌خوانم.' },
      { id: 'iq-a1-03-c3', skill: 'writing', prompt: '«شیفتم صبح است» به عراقی کدام است؟', options: ['دوامي الصبح', 'دوامي الليل', 'دوامي الظهر', 'دوامي المغرب'], answers: ['دوامي الصبح'], explanation: '«دوام» = شیفت؛ «الصبح» = صبح.' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۴ (A1): خانه؛ وجود و جای وسایل
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-a1-04-home-furniture-prepositions',
    levelId: 1,
    order: 5,
    section: 'survival',
    unitId: 'iq-a1-u2',
    unitTitle: 'بخش ۲: خانه و برنامهٔ روزانه',
    unitTitleAr: 'البيت واليوم اليومي',
    title: 'خانه؛ وجود و جای وسایل',
    subtitle: 'اكو/ماكو، على، قدام، ورا و الكنبه',
    situation: 'خانهٔ مهمان بغدادی: محل اشیا را می‌پرسید و می‌گویید کجا هستند.',
    teachingFa:
      'هدف: موقعیت اشیا را با ظرف‌های مکان بیان کنید: «على الطاولة» (روی میز)، «تحت الكنبه» (زیر کاناپه)، «قدام التلفزيون» (جلوی تلویزیون).\n' +
      'نکته‌های بغدادی: «اكو» = هست؛ «ماكو» = نیست/ندارد. «هذي الكنبه ملچم؟» = این کاناپه مال شماست؟',
    durationMinutes: 8,
    sentences: [
      {
        id: 'iq-a1-04-s1',
        ar: 'اكو شي على الطاولة؟',
        fa: 'چیزی روی میز هست؟',
        pronunciation: 'a-KO SHI ‘aṭ-ṬĀ-wi-la?',
        pattern: 'اكو + مكان',
        vocabulary: [
          { word: 'على', meaning: 'روی', root: 'ع ل ي', core: true },
        ],
      },
      {
        id: 'iq-a1-04-s2',
        ar: 'الطاولة نظيفة',
        fa: 'میز تمیز است',
        pronunciation: 'iṭ-ṬĀ-wi-la n-ẓEE-fa',
        pattern: 'صفة',
        vocabulary: [
          { word: 'الطاولة', meaning: 'میز', root: 'ط و ل', core: true },
        ],
      },
      {
        id: 'iq-a1-04-s3',
        ar: 'الكنبه ورا الطاولة',
        fa: 'کاناپه پشت میز است',
        pronunciation: 'il-KAN-ba wa-RRĀ iṭ-ṬĀ-wi-la',
        pattern: 'اسم + ورا + مكان',
        vocabulary: [
          { word: 'الكنبه', meaning: 'کاناپه', root: 'ك ن ب', core: true },
        ],
      },
      {
        id: 'iq-a1-04-s4',
        ar: 'تحت الكنبه اكو شي؟',
        fa: 'زیر کاناپه چیزی هست؟',
        pronunciation: 'TA-ḥit il-KAN-ba a-KO SHI?',
        pattern: 'تحت + اكو',
        vocabulary: [
          { word: 'تحت', meaning: 'زیر', root: 'ت ح ت', core: true },
        ],
      },
      {
        id: 'iq-a1-04-s5',
        ar: 'ماكو شي تحت الكنبه',
        fa: 'زیر کاناپه چیزی نیست',
        pronunciation: 'MĀ-ko SHI TA-ḥit il-KAN-ba',
        pattern: 'ماكو + اسم',
        vocabulary: [
          { word: 'ماكو', meaning: 'نیست', root: 'ك و ن', core: true },
        ],
      },
      {
        id: 'iq-a1-04-s6',
        ar: 'التلفزيون قدام الكنبه',
        fa: 'تلویزیون جلوی کاناپه است',
        pronunciation: 'it-tal-fi-ZI-yon qu-DDĀM il-KAN-ba',
        pattern: 'اسم + قدام + مكان',
        vocabulary: [
          { word: 'قدام', meaning: 'جلوی', root: 'ق د م', core: true },
        ],
      },
      {
        id: 'iq-a1-04-s7',
        ar: 'صحني على المائدة',
        fa: 'بشقابم روی میز ناهار است',
        pronunciation: 'ṣaḥ-ni ‘a-l-MĀ-i-da',
        pattern: 'صحني + على + مكان',
        vocabulary: [
          { word: 'المائدة', meaning: 'میز غذاخوری', root: 'م ء د', core: true },
        ],
      },
      {
        id: 'iq-a1-04-s8',
        ar: 'كل شي بمكانه',
        fa: 'همه‌چیز سر جایش است',
        pronunciation: 'kull SHI bi-ma-KĀ-nuh',
        pattern: 'تعبير مكاني',
        vocabulary: [
          { word: 'مكانه', meaning: 'جایش', root: 'ك و ن', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'learner', ar: 'وين الكنبه؟', fa: 'کاناپه کجاست؟', pronunciation: 'WEIN il-KAN-na-ba?' },
      { speaker: 'partner', name: 'المضيف', ar: 'الكنبه ورا الطاولة.', fa: 'کاناپه پشت میز است.', pronunciation: 'il-KAN-na-ba WA-ra iṭ-ṬĀ-wi-la' },
      { speaker: 'learner', ar: 'وتحته اكو شي؟', fa: 'زیرش چیزی هست؟', pronunciation: 'w-TAḤ-ta A-kū SHI?' },
      { speaker: 'partner', name: 'المضيف', ar: 'ماكو، كل شي بمكانه.', fa: 'نیست، همه‌چیز سر جایش است.', pronunciation: 'MĀ-kū, kul SHI bi-ma-KĀ-na' },
    ],
    checks: [
      { id: 'iq-a1-04-c1', skill: 'reading', prompt: '«ماكو شي تحت الكنبه» یعنی؟', options: ['زیر کاناپه چیزی نیست', 'زیر کاناپه چیزی هست', 'کاناپه زیر میز است', 'کاناپه تمیز است'], answers: ['زیر کاناپه چیزی نیست'], explanation: '«ماكو» = نیست.' },
      { id: 'iq-a1-04-c2', skill: 'grammar', prompt: '«روی میز» به عراقی کدام است؟', options: ['على الطاولة', 'تحت الطاولة', 'قدام الطاولة', 'ورا الطاولة'], answers: ['على الطاولة'], explanation: '«على» = روی.' },
      { id: 'iq-a1-04-c3', skill: 'listening', prompt: '«قدام التلفزيون» یعنی؟', options: ['جلوی تلویزیون', 'پشت تلویزیون', 'زیر تلویزیون', 'بالای تلویزیون'], answers: ['جلوی تلویزیون'], explanation: '«قدام» = جلوی.' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۵ (A1): کارهای روز و مضارع سادهٔ عراقی
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-a1-05-daily-routine-present-conjugation',
    levelId: 1,
    order: 6,
    section: 'survival',
    unitId: 'iq-a1-u2',
    unitTitle: 'بخش ۲: خانه و برنامهٔ روزانه',
    unitTitleAr: 'البيت واليوم اليومي',
    title: 'کارهای روز و مضارع ساده',
    subtitle: 'أگعد من النوم، آكل إفطاري، أوصل للشغل',
    situation: 'صبح بغداد: از بیداری تا رسیدن به محل کار؛ چرخهٔ روزمره‌تان را به عراقی تعریف می‌کنید.',
    teachingFa:
      'هدف: چرخهٔ کامل روز را با فعل‌های مضارع بگویید: «أگعد» (می‌یدار می‌شوم)، «آكل» (می‌خورم)، «أروح» (می‌روم)، «أوصل» (می‌رسم)، «أنام» (می‌خوابم).\n' +
      'نکته‌های بغدادی: «أگعد» یعنی بیدار شدن/برخاستن؛ «وصل» یعنی رسیدن. تمرکز روی روز: «الصبح» صبح، «بالظهر» ظهر، «بالليل» شب.',
    durationMinutes: 9,
    sentences: [
      {
        id: 'iq-a1-05-s1',
        ar: 'أگعد من النوم الساعة ٦',
        fa: 'ساعت ۶ از خواب بیدار می‌شوم',
        pronunciation: 'AG-‘ad min an-nōm is-SĀ-‘a sit-ta',
        pattern: 'أگعد + من + زمان',
        vocabulary: [
          { word: 'أگعد', meaning: 'بیدار شدن / برخاستن', root: 'ق ع د', core: true },
        ],
      },
      {
        id: 'iq-a1-05-s2',
        ar: 'آكل إفطاري ومن بعدين أروح الشغل',
        fa: 'صبحانه‌ام را می‌خورم و بعد می‌روم سر کار',
        pronunciation: 'Ā-kil if-ṬĀ-ri w min baʿ-DEIN a-rooḥ ish-SHUG-il',
        pattern: 'فعل + و من بعدين + فعل',
        vocabulary: [
          { word: 'إفطاري', meaning: 'صبحانهٔ من', root: 'ف ط ر', core: true },
          { word: 'الشغل', meaning: 'کار/محل کار', root: 'ش غ ل', core: true },
        ],
      },
      {
        id: 'iq-a1-05-s3',
        ar: 'أوصل للشغل الساعة ٨',
        fa: 'ساعت ۸ به محل کار می‌رسم',
        pronunciation: 'aw-ṢIL lish-SHUG-il is-SĀ-‘a is-NEIN',
        pattern: 'أوصل + ل + مكان',
        vocabulary: [
          { word: 'أوصل', meaning: 'می‌رسم', root: 'و ص ل', core: true },
        ],
      },
      {
        id: 'iq-a1-05-s4',
        ar: 'بالظهر آكل ويا زمايلي',
        fa: 'ظهر با همکارهایم ناهار می‌خورم',
        pronunciation: 'biḍ-ḌUHR Ā-kil wa-YA zuh-MĀ-yi-li',
        pattern: 'بالظهر + مضارع',
        vocabulary: [
          { word: 'بالظهر', meaning: 'ظهر', root: 'ظ هـ ر', core: true },
        ],
      },
      {
        id: 'iq-a1-05-s5',
        ar: 'بالليل أرجع عالبيت',
        fa: 'شب به خانه برمی‌گردم',
        pronunciation: 'bil-LEIL ar-jaʿ ʿāl-BEIT',
        pattern: 'بالليل + مضارع',
        vocabulary: [
          { word: 'أرجع', meaning: 'برمی‌گردم', root: 'ر ج ع', core: true },
        ],
      },
      {
        id: 'iq-a1-05-s6',
        ar: 'أقرأ شويه وأنام',
        fa: 'کمی می‌خوانم و می‌خوابم',
        pronunciation: 'aq-RA shwiy-ya wa a-NĀM',
        pattern: 'مضارع + و + مضارع',
        vocabulary: [
          { word: 'أقرأ', meaning: 'می‌خوانم', root: 'ق ر ء', core: true },
        ],
      },
      {
        id: 'iq-a1-05-s7',
        ar: 'يوم الجمعة أگعد ويا العائلة',
        fa: 'روز جمعه با خانواده می‌مانم',
        pronunciation: 'yōm il-JUM-ʿa a-G‘OD wa-YA l-ʿĀ-il-a',
        pattern: 'يوم + اسم يوم + ويا',
        vocabulary: [
          { word: 'يوم الجمعة', meaning: 'روز جمعه', root: 'ج م ع', core: true },
          { word: 'العائلة', meaning: 'خانواده', root: 'ع و ل', core: true },
        ],
      },
      {
        id: 'iq-a1-05-s8',
        ar: 'آخر شي أگول: الحمد لله على نهاية يوم زين',
        fa: 'آخر از همه می‌گویم: خدا را شکر برای پایان یک روز خوب',
        pronunciation: 'A-ḳhir SHI a-gool: il-ḥam-du lillah ‘a-nih-yät yōm ZEIN',
        pattern: 'تعبير شكر يومي',
        vocabulary: [
          { word: 'نهاية', meaning: 'پایان', root: 'ن هـ ي', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'الأستاذ', ar: 'شنو تسوين كل يوم الصبح؟', fa: 'هر صبح چه می‌کنی؟', pronunciation: 'SHI-nu TSŪ-wīn kul YŌM iṣ-ṣU-buḥ?' },
      { speaker: 'learner', ar: 'أگعد من الساعة ٦ وآكل إفطاري.', fa: 'ساعت ۶ بیدار می‌شوم و صبحانه می‌خورم.', pronunciation: 'a-GʿOD min is-SĀ-ʿa SIT-ta w Ā-kul if-ṬĀ-ri' },
      { speaker: 'partner', name: 'الأستاذ', ar: 'ووين تشتغل؟', fa: 'و کجا کار می‌کنی؟', pronunciation: 'w-WEIN tish-TA-ghil?' },
      { speaker: 'learner', ar: 'أوصل للشغل الساعة ٨.', fa: 'ساعت ۸ به محل کار می‌رسم.', pronunciation: 'AW-ṣil lish-SHUGH-il is-SĀ-ʿa thmĀ-nya' },
    ],
    checks: [
      { id: 'iq-a1-05-c1', skill: 'reading', prompt: '«أگعد من النوم» یعنی؟', options: ['از خواب بیدار می‌شوم', 'می‌خوابم', 'به خواب می‌روم', 'خوابم می‌آید'], answers: ['از خواب بیدار می‌شوم'], explanation: '«أگعد» = برخاستن/بیدار شدن.' },
      { id: 'iq-a1-05-c2', skill: 'listening', prompt: '«أوصل للشغل الساعة ٨» یعنی؟', options: ['ساعت ۸ به محل کار می‌رسم', 'ساعت ۸ شروع به کار می‌کنم', 'ساعت ۸ بیدار می‌شوم', 'ساعت ۸ صبحانه می‌خورم'], answers: ['ساعت ۸ به محل کار می‌رسم'], explanation: '«أوصل» = می‌رسم.' },
      { id: 'iq-a1-05-c3', skill: 'grammar', prompt: 'ترتیب روز عراقی: بیداری → صبحانه → کار. کدام درست است؟', options: ['أگعد ← آكل ← أروح الشغل', 'أروح الشغل ← أگعد ← آكل', 'آكل ← أگعد ← أنام', 'أنام ← أروح ← أگعد'], answers: ['أگعد ← آكل ← أروح الشغل'], explanation: 'فرایند طبیعی روز.' },
      { id: 'iq-a1-05-c4', skill: 'writing', prompt: 'برای «ساعت ۸ به محل کار می‌رسم» جملهٔ همین درس را به عراقی بنویس.', answers: ['أوصل للشغل الساعة ٨'], explanation: 'أوصل للشغل الساعة ٨ — ساعت ۸ به محل کار می‌رسم' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۶ (A1): ساعت، روز و یک تاریخ ساده
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-a1-06-clock-days-months-dates',
    levelId: 1,
    order: 7,
    section: 'survival',
    unitId: 'iq-a1-u2',
    unitTitle: 'بخش ۲: خانه و برنامهٔ روزانه',
    unitTitleAr: 'البيت واليوم اليومي',
    title: 'ساعت، روز و یک تاریخ ساده',
    subtitle: 'الساعة كم؟ أسبوع رمضان والعيد',
    situation: 'هماهنگی دیدار با دوست بغدادی در ماه رمضان کربلا؛ ساعت و تاریخ را می‌پرسید و تنظیم می‌کنید.',
    teachingFa:
      'هدف: ساعت را بپرسید و بگویید («الساعة كم؟»/ «الساعة ستة»)، روزهای هفته و مناسبت‌ها را نام ببرید، و تاریخ ساده بسازید.\n' +
      'نکته‌های بغدادی: «العيد» (عید). ماه‌های رمضان در گفتار = «رمضان». «باچر» فردا؛ «البارحه» دیروز.',
    durationMinutes: 8,
    sentences: [
      {
        id: 'iq-a1-06-s1',
        ar: 'الساعة كم هسة؟',
        fa: 'الان ساعت چنده؟',
        pronunciation: 'is-SĀ-ʿa kam HES-sa',
        pattern: 'سؤال عن الوقت',
        vocabulary: [
          { word: 'الساعة كم', meaning: 'ساعت چنده', root: 'س و ع', core: true },
        ],
      },
      {
        id: 'iq-a1-06-s2',
        ar: 'الساعة ستة ونص',
        fa: 'ساعت شش و نیم است',
        pronunciation: 'is-SĀ-ʿa SIT-ta wa NUS',
        pattern: 'الساعة + رقم + ونص',
        vocabulary: [
          { word: 'نص', meaning: 'نیم', root: 'ن ص ف', core: true },
        ],
      },
      {
        id: 'iq-a1-06-s3',
        ar: 'يوم الجمعة إجازة',
        fa: 'روز جمعه تعطیل است',
        pronunciation: 'yōm il-JUM-ʿa i-JĀ-za',
        pattern: 'يوم + اسم',
        vocabulary: [
          { word: 'إجازة', meaning: 'تعطیلی/مرخصی', root: 'ج و ز', core: true },
        ],
      },
      {
        id: 'iq-a1-06-s4',
        ar: 'البارحه چان يوم الخميس',
        fa: 'دیروز پنج‌شنبه بود',
        pronunciation: 'il-BĀ-ri-ḥa CHĀN yōm il-kha-MĪS',
        pattern: 'البارحة + چان (كان)',
        vocabulary: [
          { word: 'البارحه', meaning: 'دیروز', root: 'ب ر ح', core: true },
          { word: 'چان', meaning: 'بود (كان)', root: 'ك و ن', core: true },
        ],
      },
      {
        id: 'iq-a1-06-s5',
        ar: 'اليوم عيد رمضان المبارك',
        fa: 'امروز عید فطر است',
        pronunciation: 'il-yōm ʿEID rama-ḍĀN il-mubā-RAK',
        pattern: 'عيد + مناسبة',
        vocabulary: [
          { word: 'عيد', meaning: 'عید', root: 'ع و د', core: true },
          { word: 'رمضان', meaning: 'رمضان', root: 'ر م ض', core: true },
        ],
      },
      {
        id: 'iq-a1-06-s6',
        ar: 'بعد ثلاث ايام',
        fa: 'سه روز دیگر',
        pronunciation: 'baʿ-d tha-LĀ-that ay-YĀM',
        pattern: 'بعد + رقم (ظرف زمان)',
        vocabulary: [
          { word: 'بعد', meaning: 'بعد از / دیگر', root: 'ب ع د', core: true },
          { word: 'ثلاث ايام', meaning: 'سه روز', root: 'ث ل ث', core: true },
        ],
      },
      {
        id: 'iq-a1-06-s7',
        ar: 'موعدنا الساعة سبعة المغرب',
        fa: 'قرارمان ساعت هفت مغرب است',
        pronunciation: 'ma-ʿID-na is-SĀ-ʿa SAB-ʿa l-magh-RIB',
        pattern: 'موعدنا + زمان',
        vocabulary: [
          { word: 'موعدنا', meaning: 'قرارمان', root: 'و ع د', core: true },
        ],
      },
      {
        id: 'iq-a1-06-s8',
        ar: 'باچر إن شاء الله نشوفكم',
        fa: 'ان‌شاءالله فردا می‌بینیمتان',
        pronunciation: 'BĀ-cher in shĀ ALLĀH na-SHOO-kum',
        pattern: 'باچر + نية',
        vocabulary: [
          { word: 'باچر', meaning: 'فردا', root: 'ب ك ر', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'learner', ar: 'الساعة كم هسة؟', fa: 'الان ساعت چنده؟', pronunciation: 'is-SĀ-ʿa kam HES-sa' },
      { speaker: 'partner', name: 'الصديق', ar: 'الساعة ستة ونص.', fa: 'ساعت شش و نیم است.', pronunciation: 'is-SĀ-ʿa SIT-ta w NUṢ' },
      { speaker: 'learner', ar: 'موعدنا الساعة سبعة المغرب؟', fa: 'قرارمان ساعت هفت مغرب؟', pronunciation: 'maw-ʿID-na is-SĀ-ʿa SAB-ʿa il-MAGH-rib?' },
      { speaker: 'partner', name: 'الصديق', ar: 'أيوه، باچر إن شاء الله.', fa: 'بله، ان‌شاءالله فردا.', pronunciation: 'AY-wa, BĀ-chir in SHĀ allāh' },
    ],
    checks: [
      { id: 'iq-a1-06-c1', skill: 'reading', prompt: '«الساعة ستة ونص» یعنی؟', options: ['ساعت شش و نیم است', 'ساعت هفت است', 'ساعت پنج و نیم است', 'ساعت شش است'], answers: ['ساعت شش و نیم است'], explanation: '«نص» = نیم.' },
      { id: 'iq-a1-06-c2', skill: 'listening', prompt: '«باچر إن شاء الله نشوفكم» یعنی؟', options: ['ان‌شاءالله فردا می‌بینیمتان', 'با شما می‌رویم', 'فردا نمی‌آیم', 'اکنون می‌رویم'], answers: ['ان‌شاءالله فردا می‌بینیمتان'], explanation: '«باچر» = فردا.' },
      { id: 'iq-a1-06-c3', skill: 'grammar', prompt: '«دیروز» به عراقی کدام است؟', options: ['البارحه', 'باچر', 'هسة', 'البارحة'], answers: ['البارحه'], explanation: '«البارحه» = دیروز؛ «باچر» = فردا.' },
    ],
  },
];
