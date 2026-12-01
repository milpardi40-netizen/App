import type { IraqiLesson } from './content';

/**
 * Iraqi (Baghdadi) Pre-A1 — Part 1 (Lessons 1 to 10)
 * Salam & greetings -> core nouns of Baghdad life -> family/home ->
 * food/colors/numbers/places -> adjectives/verbs/time -> simple phrases ->
 * requests -> word pairs -> first sentences.
 * Exclusive colloquial-Iraqi content; Persian teaching language.
 */
export const IRAQI_PRE_A1_PART1: IraqiLesson[] = [
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۱ (Pre-A1): سلام، خداحافظی، بله/لا و ادب بغدادی
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-prea1-01-first-words-politeness',
    levelId: 0,
    order: 1,
    section: 'foundation',
    unitId: 'iq-prea1-u1',
    unitTitle: 'بخش ۱: اولین کلمات عراقی و ادب سلام',
    unitTitleAr: 'أَوَّل الكلمات العراقيّة وآداب التحيّة',
    title: 'سلام، خداحافظی، بله/لا و ادب بغدادی',
    subtitle: 'اولین کلمات عراقی: سلام، حال پرسش ساده، تشکر و عذرخواهی',
    situation: 'تازه‌وارد کربلا/نجف: در دفتر زیارتگاه، رستوران یا بازار با نگهبان و فروشنده روبرو شده‌اید؛ با چند کلمهٔ ساده سلام و احوال خواهید کرد.',
    teachingFa:
      'هدف: ده عبارت زندهٔ عراقی را چنان یاد بگیرید که در همان ثانیه‌های اول ورود به عراق به کارتان بیاید.\n' +
      'نکته‌های کلیدی بغدادی: «شْلونَك؟» یعنی «چطوری؟»؛ پاسخ «زِين، اَلحَمْدُ لله» است. «مِشْكُور» یعنی «ممنون». «هَسّه» یعنی «الان». «لا» خیر است و «إِي/نَعَم» بله. «مِنْ فَضْلَك» لطفاً (به خانم: «مِنْ فَضْلِچ»).',
    durationMinutes: 6,
    sentences: [
      {
        id: 'iq-prea1-01-s1',
        ar: 'السَّلامُ عَلَيْكُم',
        fa: 'سلام بر شما (به چند نفر یا رسماً)',
        pronunciation: 'as-sa-LĀ-mo ‘a-LEI-kom',
        pattern: 'تحية رسمية/عامة',
        vocabulary: [
          { word: 'السَّلامُ', meaning: 'سلام', root: 'س ل م', core: true },
        ],
      },
      {
        id: 'iq-prea1-01-s2',
        ar: 'وَعَلَيْكُم السَّلام',
        fa: 'و بر شما سلام (پاسخ واجب سلام)',
        pronunciation: 'wa ‘a-lei-kom as-sa-LĀM',
        pattern: 'رد التحية الواجب',
        vocabulary: [
          { word: 'وَعَلَيْكُم', meaning: 'و بر شما', root: 'ع ل ي', core: true },
        ],
      },
      {
        id: 'iq-prea1-01-s3',
        ar: 'شْلونَك اليَوم؟',
        fa: 'امروز چطوری؟',
        pronunciation: 'SHLO-nak il-YOOM',
        pattern: 'سؤال عن الحال (للمذكر)',
        vocabulary: [
          { word: 'شْلونَك', meaning: 'چطوری؟ (به مردی که خطاب می‌کنید)', root: 'ل و ن', core: true },
          { word: 'اليَوم', meaning: 'امروز', root: 'ي و م', core: true },
        ],
      },
      {
        id: 'iq-prea1-01-s4',
        ar: 'شْلونِچ اليَوم؟',
        fa: 'امروز چطورید؟ (به زن)',
        pronunciation: 'SHLO-nich il-YOOM',
        pattern: 'سؤال عن الحال (للمؤنث)',
        vocabulary: [
          { word: 'شْلونِچ', meaning: 'چطوری؟ (به زنی که خطاب می‌کنید)', root: 'ل و ن', core: true },
        ],
      },
      {
        id: 'iq-prea1-01-s5',
        ar: 'زِين، اَلحَمدُ لله',
        fa: 'خوبم، خدا را شکر',
        pronunciation: 'ZEIN, il-ḥAM-du LLĀH',
        pattern: 'جواب الحال الجاهزة',
        vocabulary: [
          { word: 'زِين', meaning: 'خوب، در حال خوب', root: 'ز ي ن', core: true },
        ],
      },
      {
        id: 'iq-prea1-01-s6',
        ar: 'مِنْ فَضلِك، وين البَيت؟',
        fa: 'لطفاً بفرمایید، خانه کجاست؟',
        pronunciation: 'min FAḌ-lak, WEIN il-BEIT',
        pattern: 'طلب مؤدب + سؤال مكان',
        vocabulary: [
          { word: 'مِنْ فَضلِك', meaning: 'لطفاً (به مردی که خطاب می‌کنید)', root: 'ف ض ل', core: true },
          { word: 'وين', meaning: 'کجا', root: 'و ي ن', core: true },
        ],
      },
      {
        id: 'iq-prea1-01-s7',
        ar: 'مِشْكور، تَسَلَّم',
        fa: 'ممنون؛ خدا خیرت دهد',
        pronunciation: 'MISH-koor, ta-SAL-lam',
        pattern: 'شكر عراقی تقليدي',
        vocabulary: [
          { word: 'مِشْكور', meaning: 'ممنون (عراقی)', root: 'ش ك ر', core: true },
        ],
      },
      {
        id: 'iq-prea1-01-s8',
        ar: 'مَع السَّلامَة، نِشوفَك بُكرَه',
        fa: 'خداحافظ؛ فردا می‌بینمت',
        pronunciation: 'ma‘ as-sa-LĀ-ma, ni-SHOO-fak BU-krah',
        pattern: 'وداع عراقی',
        vocabulary: [
          { word: 'مَع السَّلامَة', meaning: 'خداحافظ', root: 'س ل م', core: true },
          { word: 'بُكرَه', meaning: 'فردا', root: 'ب ك ر', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'البايع', ar: 'السَّلامُ عَلَيْكُم، أَهْلاً وَسَهْلاً', fa: 'سلام علیکم، به روی چشم خوش آمدید', pronunciation: 'as-sa-LĀ-mo ‘alei-kom, AH-lan wa SA-hlan' },
      { speaker: 'learner', ar: 'وَعَلَيْكُم السَّلام، شلونك؟', fa: 'و بر شما سلام، چطوری؟', pronunciation: 'wa-‘a-LEI-kum is-sa-LĀM, SHLO-nak' },
      { speaker: 'partner', name: 'البايع', ar: 'زِين، اَلحَمدُ لله. وانته شلونک؟', fa: 'خوبم، الحمدلله. تو چطوری؟', pronunciation: 'ZEIN, il-ḥAM-du LLĀH. wi-n-TA SHLO-nik' },
      { speaker: 'learner', ar: 'زِين، مِشْكور.', fa: 'خوبم، ممنون.', pronunciation: 'ZEIN, MISH-koor' },
    ],
    checks: [
      { id: 'iq-prea1-01-c1', skill: 'reading', prompt: 'کدام عبارت به «چطوری؟» به یک مرد اشاره دارد؟', options: ['شْلونَك؟', 'شْلونِچ؟', 'اَلحَمدُ لله', 'مَع السَّلامَة'], answers: ['شْلونَك؟'], explanation: '«شْلونَك؟» به مرد است؛ «شْلونِچ؟» به زن.' },
      { id: 'iq-prea1-01-c2', skill: 'listening', prompt: 'اگر عراقی بگوید «مِشْكور»، منظورش چیست؟', options: ['ممنون', 'خداحافظ', 'بله', 'لطفاً'], answers: ['ممنون'], explanation: '«مِشْكور» شکل عراقی «ممنون» است؛ ترکیب «شكر» (شکرگزاری).' },
      { id: 'iq-prea1-01-c3', skill: 'writing', prompt: 'کدام شکل عراقیِ «خداحافظ» درست است؟', options: ['مَع السَّلامَة', 'اَلحَمدُ لله', 'زِين', 'شْلونَك'], answers: ['مَع السَّلامَة'], explanation: '«مَع السَّلامَة» خداحافظی گرم و رسمیِ عراقی است.' },
      { id: 'iq-prea1-01-c4', skill: 'grammar', prompt: 'برای خطاب «چطوری؟» به یک زن چه می‌گویید؟', options: ['شْلونَك؟', 'شْلونِچ؟', 'زِين؟', 'مِشْكور؟'], answers: ['شْلونِچ؟'], explanation: '«شْلونِچ» (با چ) برای زن است؛ «شْلونَك» (با ك) برای مرد.' },
      { id: 'iq-prea1-01-c5', skill: 'reading', prompt: '«نِشوفَك بُكرَه» یعنی؟', options: ['فردا می‌بینمت', 'امروز می‌بینمت', 'قبلاً دیدم', 'نمی‌بینم'], answers: ['فردا می‌بینمت'], explanation: '«نِشوفَك» = می‌بینیمت؛ «بُكرَه» = فردا.' },
      { id: 'iq-prea1-01-c6', skill: 'listening', prompt: 'اگر عراقی بگوید «مِنْ فَضلِك»، منظورش چیست؟', options: ['لطفاً', 'ممنون', 'خداحافظ', 'بله'], answers: ['لطفاً'], explanation: '«مِنْ فَضلِك» یعنی «لطفاً»؛ به زن «مِنْ فَضْلِچ».' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۲ (Pre-A1): کلمات پایهٔ عراقی: ضمایر، افراد، اشیا و غذا
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-prea1-02-first-words-core-nouns',
    levelId: 0,
    order: 2,
    section: 'foundation',
    unitId: 'iq-prea1-u1',
    unitTitle: 'بخش ۱: اولین کلمات عراقی و ادب سلام',
    unitTitleAr: 'أَوَّل الكلمات العراقيّة وآداب التحيّة',
    title: 'ضمایر، افراد، اشیا و خوراکی‌ها به عراقی',
    subtitle: '۴۰ واژهٔ زنده: أنا، احنه، بي/پِي، بيت، چاي و گهوه',
    situation: 'در فرودگاه بغداد یا مرز شلمچه-مهران؛ همه چیز تازگی دارد: اسم افراد، اشیای آشنا، غذاها. این واژه‌ها نصف مکالمهٔ روزمره‌اند.',
    teachingFa:
      'هدف: هستهٔ واژگان عراقی را یک‌جا و پخته بگیرید: ضمیرها (أنا، انته، احنه، همّه)، اعضای خانواده، اتاق‌ها و غذاهای روزمره.\n' +
      'نکته‌های بغدادی: «چبير» یعنی بزرگ؛ «چ» همان «ك» است (كتاب → چتاب). «گهوه» یعنی قهوه (قهوهٔ فصیح را در گفتار بغداد نمی‌شنوید). «چاي» همان چای با «چ» درخشان است.',
    durationMinutes: 7,
    sentences: [
      {
        id: 'iq-prea1-02-s1',
        ar: 'أنا، انته، هوه، إِحْنا، همّه',
        fa: 'من، تو (مرد)، او (مرد)، ما، آن‌ها',
        pronunciation: 'a-NA, in-TA, HO-wa, IH-na, HUM-ma',
        pattern: 'الضمائر المنفصلة',
        vocabulary: [
          { word: 'أنا', meaning: 'من', root: 'ء ن ا', core: true },
          { word: 'انته', meaning: 'تو (مرد)', root: 'ء ن ت', core: true },
          { word: 'احنه', meaning: 'ما', root: 'ن ح ن', core: true },
        ],
      },
      {
        id: 'iq-prea1-02-s2',
        ar: 'هَذَا بَيتي، وهَذِي إِمّي',
        fa: 'این (مرد) خانهٔ من است و این (زن) مادرم',
        pronunciation: 'HA-tha BEI-ti, WA HA-thi IM-mi',
        pattern: 'هَذَا (مذكر) / هَذِي (مؤنث)',
        vocabulary: [
          { word: 'هَذَا', meaning: 'این (مرد/شيء مذكر)', root: 'هـ ذ ا', core: true },
          { word: 'هَذِي', meaning: 'این (زن/شيء مؤنث)', root: 'هـ ذ ا', core: true },
          { word: 'إِمّي', meaning: 'مادر من', root: 'ء م م', core: true },
        ],
      },
      {
        id: 'iq-prea1-02-s3',
        ar: 'أبوي وأمّي وأخوي وأُختي',
        fa: 'پدرم، مادرم، برادرم و خواهرم',
        pronunciation: 'a-BOO-wi wa UM-mi wa a-KHOO-wi wa UKH-ti',
        pattern: 'الأسماء + ضمير الملكية',
        vocabulary: [
          { word: 'أبوي', meaning: 'پدرم', root: 'ء ب و', core: true },
          { word: 'أخوي', meaning: 'برادرم', root: 'ء خ و', core: true },
          { word: 'أُختي', meaning: 'خواهرم', root: 'ء خ ت', core: true },
        ],
      },
      {
        id: 'iq-prea1-02-s4',
        ar: 'غُرفَتي وباب البيت',
        fa: 'اتاقم و در خانه',
        pronunciation: 'GHUR-fa-ti wa BĀB il-BEIT',
        pattern: 'الإضافة البسيطة',
        vocabulary: [
          { word: 'غُرفَتي', meaning: 'اتاق من', root: 'غ ر ف', core: true },
          { word: 'باب', meaning: 'در', root: 'ب و ب', core: true },
        ],
      },
      {
        id: 'iq-prea1-02-s5',
        ar: 'چاي وگهوه وماِي',
        fa: 'چای، قهوه و آب',
        pronunciation: 'CHĀI wa GA-hwa wa MĀI',
        pattern: 'أسماء مشروبات عراقیة',
        vocabulary: [
          { word: 'چاي', meaning: 'چای', root: 'چ ا ي', core: true },
          { word: 'گهوه', meaning: 'قهوه', root: 'ق هـ و', core: true },
          { word: 'ماي', meaning: 'آب', root: 'م ا ه', core: true },
        ],
      },
      {
        id: 'iq-prea1-02-s6',
        ar: 'رُز وبَيــض وجِبن',
        fa: 'برنج، تخم‌مرغ و پنیر',
        pronunciation: 'RUZ wa BEID wa JIB-in',
        pattern: 'أسماء الأطعمة اليومية',
        vocabulary: [
          { word: 'رُز', meaning: 'برنج', root: 'ر ز ز', core: true },
          { word: 'بَيــض', meaning: 'تخم‌مرغ', root: 'ب ي ض', core: true },
          { word: 'جِبن', meaning: 'پنیر', root: 'ج ب ن', core: true },
        ],
      },
      {
        id: 'iq-prea1-02-s7',
        ar: 'سُوق ومَدرَسَة ومُستَشفى',
        fa: 'بازار، مدرسه و بیمارستان',
        pronunciation: 'SOOQ wi MAD-ra-sa wa mus-TASH-fa',
        pattern: 'أماكن عامة',
        vocabulary: [
          { word: 'سُوق', meaning: 'بازار', root: 'س و ق', core: true },
          { word: 'مَدرَسَة', meaning: 'مدرسه', root: 'د ر س', core: true },
          { word: 'مُستَشفى', meaning: 'بیمارستان', root: 'ش ف ي', core: true },
        ],
      },
      {
        id: 'iq-prea1-02-s8',
        ar: 'چبير وايد وصغير وايد',
        fa: 'خیلی بزرگ و خیلی کوچک',
        pronunciation: 'cha-BEER WĀ-yid wa ṣa-GHEER WĀ-yid',
        pattern: 'الصفة + وايد (كثيراً)',
        vocabulary: [
          { word: 'چبير', meaning: 'بزرگ (ببغدادی)', root: 'ك ب ر', core: true },
          { word: 'صغير', meaning: 'کوچک', root: 'ص غ ر', core: true },
          { word: 'وايد', meaning: 'خیلی (عراقی)', root: 'و ي د', core: true },
        ],
      },
      {
        id: 'iq-prea1-02-s9',
        ar: 'واحد، اثنين، ثلاثة، أربعة',
        fa: 'یک، دو، سه، چهار',
        pronunciation: 'wā-ḤID, is-NEIN, tha-LĀ-tha, AR-ba-ʿa',
        pattern: 'الأرقام ١–٤',
        vocabulary: [
          { word: 'واحد', meaning: 'یک', root: 'و ح د', core: true },
          { word: 'اثنين', meaning: 'دو', root: 'ث ن ي', core: true },
          { word: 'ثلاثة', meaning: 'سه', root: 'ث ل ث', core: true },
        ],
      },
      {
        id: 'iq-prea1-02-s10',
        ar: 'اَلحَمدُ لله على السَّلامَة',
        fa: 'خدا را شکر به‌خاطر سلامتی',
        pronunciation: 'il-ḥam-du LLĀH ‘a-las-sa-LĀ-ma',
        pattern: 'تعبير عراقی أصيل',
        vocabulary: [
          { word: 'السَّلامَة', meaning: 'سلامتی', root: 'س ل م', core: true },
        ],
      },
      {
        id: 'iq-prea1-02-s11',
        ar: 'وين تروح؟',
        fa: 'کجا می‌روی؟',
        pronunciation: 'WEIN T-rooh?',
        pattern: 'سؤال بالمضارع (تكوين وين)',
        vocabulary: [
          { word: 'تروح', meaning: 'می‌روی', root: 'ر و ح', core: true },
        ],
      },
      {
        id: 'iq-prea1-02-s12',
        ar: 'هسه آجي',
        fa: 'الان می‌آیم',
        pronunciation: 'HES-sa Ā-ji',
        pattern: 'هَسّه (الآن) + فعل',
        vocabulary: [
          { word: 'هسه', meaning: 'الان، حالا', root: 'هـ س ا', core: true },
          { word: 'آجي', meaning: 'می‌آیم', root: 'ج ي ء', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'بائع چای در فرودگاه', ar: 'أَهْلاً وَسَهْلاً! تحب چاي لو گهوه؟', fa: 'خوش اومدی! چای می‌خواهی یا قهوه؟', pronunciation: 'AH-lan wa SA-hlan! t-ḤIB CHĀY lo GAH-wa?' },
      { speaker: 'learner', ar: 'چاي واحد لو سمحت. أني من إيران وهسه وصلت.', fa: 'یک چای لطفاً. ایرانی‌ام و الان رسیدم.', pronunciation: 'CHĀY WĀ-ḥid lo sa-MAḤ-t. a-NI min ī-RĀN wa-h-SA wa-ṢIL-t' },
      { speaker: 'partner', name: 'بائع چای در فرودگاه', ar: 'أهلاً بيك. هذي چاي واحد، وهاي ماي للشرب.', fa: 'خوش اومدی. این چای توی فنجان است و این آب برای نوشیدن.', pronunciation: 'AH-lan BEI-k. HĀ-dhi CHĀY WĀ-ḥid, wi HĀ-y MĀ-y lil-SHUR-ub' },
      { speaker: 'learner', ar: 'شكراً. وين تروح إنت؟', fa: 'ممنون. تو کجا می‌روی؟', pronunciation: 'SHUK-ran. WEIN T-ROOḤ ʔIN-ta?' },
      { speaker: 'partner', name: 'بائع چای در فرودگاه', ar: 'أنا أروح السوق. أبوك هم يروح هناك هسه.', fa: 'من به بازار می‌روم. پدرت هم الان آنجا می‌رود.', pronunciation: 'a-NA A-rooḥ is-SOOQ. a-BOO-k hum Y-rooḥ hi-NAK h-SA' },
      { speaker: 'learner', ar: 'الحمدُ لله على السَّلامَة. شكراً وايد.', fa: 'خدا را شکر به‌خاطر سلامتی. خیلی ممنون.', pronunciation: 'il-ḥAM-du LLĀH ‘a s-SA-LĀ-ma. SHUK-ran WĀ-yid' },
    ],
    checks: [
      { id: 'iq-prea1-02-c1', skill: 'reading', prompt: 'کدام گزینه «مادر» به عراقی است؟', options: ['إِمّي', 'أبوي', 'أخوي', 'أُختي'], answers: ['إِمّي'], explanation: '«إِمّي» مادر من؛ «أبوي» پدرم.' },
      { id: 'iq-prea1-02-c2', skill: 'listening', prompt: 'در عراقی، «گهوه» چه معنایی دارد؟', options: ['قهوه', 'چای', 'آب', 'برنج'], answers: ['قهوه'], explanation: '«گهوه» ببغدادی = قهوه؛ «چاي» = چای.' },
      { id: 'iq-prea1-02-c3', skill: 'writing', prompt: 'عدد «دو» به عراقی کدام است؟', options: ['اثنين', 'واحد', 'ثلاثة', 'أربعة'], answers: ['اثنين'], explanation: 'واحد (۱)، اثنين (۲)، ثلاثة (۳)، أربعة (۴).' },
      { id: 'iq-prea1-02-c4', skill: 'grammar', prompt: '«ما» به عراقی کدام است؟', options: ['إِحْنا', 'أنا', 'همّه', 'انته'], answers: ['إِحْنا'], explanation: 'ضمیر «ما» به عراقی «إِحْنا/احنه» است.' },
      { id: 'iq-prea1-02-c5', skill: 'reading', prompt: '«همّه» یعنی؟', options: ['آن‌ها', 'ما', 'من', 'تو'], answers: ['آن‌ها'], explanation: '«همّه» ضمیر سوم‌شخص جمع است = آن‌ها.' },
      { id: 'iq-prea1-02-c6', skill: 'listening', prompt: '«چاي وگهوه» اشاره به چیست؟', options: ['چای و قهوه', 'برنج و پنیر', 'چای و آب', 'قهوه و شیر'], answers: ['چای و قهوه'], explanation: '«گهوه» شکل عراقی «قهوه» است.' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۳ (Pre-A1): خانواده، خانه، اتاق‌ها و اشیای روزمره
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-prea1-03-basic-family-home-objects',
    levelId: 0,
    order: 3,
    section: 'foundation',
    unitId: 'iq-prea1-u2',
    unitTitle: 'بخش ۲: خانه و خانوادهٔ بغدادی',
    unitTitleAr: 'البيت والعائلة البغداديّة',
    title: 'خانواده، خانه و اتاق‌ها',
    subtitle: 'پدر و مادر، اتاق‌ها، مبلمان و اشیای خانه به عراقی',
    situation: 'داخل یک خانهٔ بغدادی در الکاظمیه: زندگی خانوادگی، اتاق نشیمن «صالة»، آشپزخانه و اتاق خواب. واژگان روزمره را همان‌جا می‌آموزید.',
    teachingFa:
      'هدف: با خانهٔ عراقی و اعضای خانواده آشنا شوید: «الصالة» سالن/نشیمن، «المائدة» میز غذا، «الكرسي» صندلی، «الباب» در، «الشبّاك» پنجره.\n' +
      'نکته‌های بغدادی: «بيت» خانهٔ خصوصی و «دار» هم هست؛ خانوادهٔ عراقی «أهل البيت». «هذي» به خانم‌ها و اشیای مؤنث اشاره دارد.',
    durationMinutes: 7,
    sentences: [
      {
        id: 'iq-prea1-03-s1',
        ar: 'هذي الصالة وهذي غرفة النوم',
        fa: 'این سالن است و این اتاق خواب',
        pronunciation: 'HA-thi ṣ-ṢĀ-la wa HA-thi GHUR-fat in-NOOM',
        pattern: 'هَذِي + مكان',
        vocabulary: [
          { word: 'الصالة', meaning: 'سالن / اتاق نشیمن', root: 'ص ل ل', core: true },
          { word: 'غرفة النوم', meaning: 'اتاق خواب', root: 'ن و م', core: true },
        ],
      },
      {
        id: 'iq-prea1-03-s2',
        ar: 'أبوي يگعد على الكرسي',
        fa: 'پدرم روی صندلی می‌نشیند',
        pronunciation: 'a-BOO-wi yi-G‘OD ‘a-l-KUR-si',
        pattern: 'الفعل المضارع (يگعد)',
        vocabulary: [
          { word: 'يگعد', meaning: 'می‌نشیند (ببغدادی)', root: 'ق ع د', core: true },
          { word: 'الكرسي', meaning: 'صندلی', root: 'ك ر س', core: true },
        ],
      },
      {
        id: 'iq-prea1-03-s3',
        ar: 'إمّي تطبخ بالمطبخ',
        fa: 'مادرم در آشپزخانه غذا می‌پزد',
        pronunciation: 'UM-mi TIṬ-bukh bil-maṭ-BAKH',
        pattern: 'الفعل + ظرف المكان بالمـِ',
        vocabulary: [
          { word: 'تطبخ', meaning: 'می‌پزد', root: 'ط ب خ', core: true },
          { word: 'المطبخ', meaning: 'آشپزخانه', root: 'ط ب خ', core: true },
        ],
      },
      {
        id: 'iq-prea1-03-s4',
        ar: 'الأولاد يلعبون بالصالة',
        fa: 'بچه‌ها در سالن بازی می‌کنند',
        pronunciation: 'il-aw-LĀD yil-‘A-boon biṣ-ṢĀ-la',
        pattern: 'الجمع + الفعل المضارع',
        vocabulary: [
          { word: 'الأولاد', meaning: 'بچه‌ها', root: 'و ل د', core: true },
          { word: 'يلعبون', meaning: 'بازی می‌کنند', root: 'ل ع ب', core: true },
        ],
      },
      {
        id: 'iq-prea1-03-s5',
        ar: 'المفتاح على الطاولة',
        fa: 'کلید روی میز است',
        pronunciation: 'il-mif-TAH ‘a-ṭ-ṬĀ-wi-la',
        pattern: 'ظرف مكان (على)',
        vocabulary: [
          { word: 'المفتاح', meaning: 'کلید', root: 'ف ت ح', core: true },
          { word: 'الطاولة', meaning: 'میز', root: 'ط و ل', core: true },
        ],
      },
      {
        id: 'iq-prea1-03-s6',
        ar: 'التلفزيون قدام الكنبه',
        fa: 'تلویزیون جلوی مبل است',
        pronunciation: 'it-tal-fi-ZI-yon qu-DDĀM il-KAN-ba',
        pattern: 'ظرف مكان (قدام)',
        vocabulary: [
          { word: 'قدام', meaning: 'جلوی', root: 'ق د م', core: true },
          { word: 'الكنبه', meaning: 'مبل / کاناپه', root: 'ك ن ب', core: true },
        ],
      },
      {
        id: 'iq-prea1-03-s7',
        ar: 'الشبّاك ورا الباب',
        fa: 'پنجره پشت در است',
        pronunciation: 'ish-SHIB-bāk wa-RRĀ il-BĀB',
        pattern: 'ظرف مكان (ورا)',
        vocabulary: [
          { word: 'الشبّاك', meaning: 'پنجره', root: 'ش ب ك', core: true },
          { word: 'ورا', meaning: 'پشت', root: 'و ر ا', core: true },
        ],
      },
      {
        id: 'iq-prea1-03-s8',
        ar: 'أهلي من بابل',
        fa: 'خانواده‌ام اهل بابل‌اند',
        pronunciation: 'AH-li min BĀ-bil',
        pattern: 'الأهلي (عائلة)',
        vocabulary: [
          { word: 'أهلي', meaning: 'خانوادهٔ من / نزدیکانم', root: 'ء ه ل', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'أم علي، ربة البيت', ar: 'أهلاً بيك بالبيت. هذي الصالة، وهاي غرفة النوم.', fa: 'به خانه خوش آمدی. این سالن است و این اتاق خواب.', pronunciation: 'AH-lan BEI-k bil-BEIT. HĀ-dhi ṣ-ṢĀ-la, wi HĀ-y GHUR-fit in-NOOM' },
      { speaker: 'learner', ar: 'هذي الصالة چبير وايد! وأبوك گاعد على الكرسي؟', fa: 'این سالن خیلی بزرگ است! و پدرت روی صندلی نشسته؟', pronunciation: 'HĀ-dhi ṣ-ṢĀ-la CH-BEIR WĀ-yid! wi-a-BOO-k GĀ-‘id ‘i-l-KUR-si?' },
      { speaker: 'partner', name: 'أم علي، ربة البيت', ar: 'إي، گاعد يشاهد التلفزيون قدام الكنبه.', fa: 'بله، جلوی مبل نشسته و تلویزیون را تماشا می‌کند.', pronunciation: 'EI, GĀ-‘id Y-SHĀ-hid it-tal-fi-ZI-yon qu-DDĀM il-KAN-ba' },
      { speaker: 'learner', ar: 'وإمّك تطبخ بالمطبخ؟ والأولاد يلعبون بالصالة؟', fa: 'و مادرت در آشپزخانه مشغول پخت است؟ و بچه‌ها در سالن بازی می‌کنند؟', pronunciation: 'wi-ʔIM-mak T-ṬBUKH bil-MAṬ-bakh? wil-’AW-LĀD y-il-‘A-boon biṣ-ṢĀ-la?' },
      { speaker: 'partner', name: 'أم علي، ربة البيت', ar: 'إي. المفتاح على الطاولة، والشبّاك ورا الباب.', fa: 'بله. کلید روی میز است و پنجره پشت در.', pronunciation: 'EI. il-MIF-tāḥ ‘aṭ-ṬĀ-wla, wish-SHUB-bāk WĀ-ra il-BĀB' },
      { speaker: 'learner', ar: 'حلو. أهلي من بابل هم. شكراً على الدعوة.', fa: 'خوبه. خانوادهٔ من هم اهل بابل‌اند. ممنون بابت دعوت.', pronunciation: 'ḤIL-lu. a-HLI min BĀ-bil HUM. SHUK-ran ‘ad-DAʿ-wa' },
    ],
    checks: [
      { id: 'iq-prea1-03-c1', skill: 'reading', prompt: '«غرفة النوم» یعنی چی؟', options: ['اتاق خواب', 'سالن', 'آشپزخانه', 'حمام'], answers: ['اتاق خواب'], explanation: '«غرفة» اتاق و «النوم» خواب است.' },
      { id: 'iq-prea1-03-c2', skill: 'listening', prompt: '«الشبّاك» در عراقی یعنی چه؟', options: ['پنجره', 'در', 'کلید', 'میز'], answers: ['پنجره'], explanation: '«الشبّاك» = پنجره؛ «الباب» = در.' },
      { id: 'iq-prea1-03-c3', skill: 'grammar', prompt: 'در عراقی «پدرم روی صندلی می‌نشیند» چطور می‌شود؟', options: ['أبوي يگعد على الكرسي', 'أبوي يطبخ بالمطبخ', 'إمّي تطبخ بالمطبخ', 'المفتاح على الطاولة'], answers: ['أبوي يگعد على الكرسي'], explanation: '«يگعد» شکل عراقیِ «قعد (نشسته)» در مضارع است.' },
      { id: 'iq-prea1-03-c4', skill: 'writing', prompt: '«مادرم آشپزی می‌کند» به عراقی بنویسید:', options: ['إمّي تطبخ', 'أبوي تطبخ', 'أختي يگعد', 'الأولاد يلعبون'], answers: ['إمّي تطبخ'], explanation: '«إمّي» = مادرم؛ «تطبخ» = آشپزی می‌کند.' },
      { id: 'iq-prea1-03-c5', skill: 'reading', prompt: '«المفتاح على الطاولة» یعنی؟', options: ['کلید روی میز است', 'کلید پشت در است', 'تلویزیون روی میز است', 'کلید زیر تخت است'], answers: ['کلید روی میز است'], explanation: '«المفتاح» = کلید؛ «على الطاولة» = روی میز.' },
      { id: 'iq-prea1-03-c6', skill: 'listening', prompt: '«الشبّاك» در عراقی یعنی چه؟', options: ['پنجره', 'در', 'کلید', 'مبل'], answers: ['پنجره'], explanation: '«الشبّاك» یعنی پنجره؛ «ورا الباب» = پشت در.' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۴ (Pre-A1): خوراکی‌ها، رنگ‌ها، اعداد و مکان‌ها
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-prea1-04-food-colors-numbers-places',
    levelId: 0,
    order: 4,
    section: 'foundation',
    unitId: 'iq-prea1-u2',
    unitTitle: 'بخش ۲: خانه و خانوادهٔ بغدادی',
    unitTitleAr: 'البيت والعائلة البغداديّة',
    title: 'خوراکی‌ها، رنگ‌ها، اعداد و مکان‌ها',
    subtitle: 'تمن، الچدری، ألوان و الأرقام من ١ إلى ١٠',
    situation: 'صبح زود در بازار بغداد: به دکان فروشندهٔ مواد غذایی می‌رسید؛ قیمت‌ها را می‌پرسید و رنگ نان‌ها و میوه‌ها را توصیف می‌کنید.',
    teachingFa:
      'هدف: اعداد ۱ تا ۱۰ و چند رنگ پایه را با خوراکی‌های ملی عراق گره بزنید.\n' +
      'نکته‌های بغدادی: «رُز» یا «تمن» (برنج) خیلی رایج است؛ «چدری» (بریانی بغدادی با گوشت و نخود) مشهورترین غذاست؛ «مرگ عراقی» (مرغ) با «گلی»؟ نه — با «رز» سرو می‌شود. «تمر هندی» نوشیدنی محبوب.',
    durationMinutes: 7,
    sentences: [
      {
        id: 'iq-prea1-04-s1',
        ar: 'واحد، اثنين، ثلاثة، أربعة، خمسة',
        fa: 'یک تا پنج',
        pronunciation: 'wā-ḤID, is-NEIN, tha-LĀ-tha, AR-ba-ʿa, ḲHAM-sa',
        pattern: 'الأرقام ١–٥',
        vocabulary: [
          { word: 'خمسة', meaning: 'پنج', root: 'خ م س', core: true },
        ],
      },
      {
        id: 'iq-prea1-04-s2',
        ar: 'ستة، سبعة، ثمانية، تسعة، عشرة',
        fa: 'شش تا ده',
        pronunciation: 'SIT-ta, SAB-ʿa, tha-MĀ-nya, TIS-ʿa, ʿASH-ra',
        pattern: 'الأرقام ٦–١٠',
        vocabulary: [
          { word: 'ستة', meaning: 'شش', root: 'س ت ت', core: true },
          { word: 'عشرة', meaning: 'ده', root: 'ع ش ر', core: true },
        ],
      },
      {
        id: 'iq-prea1-04-s3',
        ar: 'رُز وبَيــض وجِبن وفَواكه',
        fa: 'برنج، تخم‌مرغ، پنیر و میوه‌ها',
        pronunciation: 'RUZ wa BEID wa JIB-in wu FA-wā-kih',
        pattern: 'أسماء الأطعمة الشائعة',
        vocabulary: [
          { word: 'الفواكه', meaning: 'میوه‌ها', root: 'ف ك هـ', core: true },
        ],
      },
      {
        id: 'iq-prea1-04-s4',
        ar: 'هذا أحمر وهذا أزرق',
        fa: 'این قرمز است و این آبی',
        pronunciation: 'HA-tha AH-mar wa HA-tha AZ-ra',
        pattern: 'هذا + لون',
        vocabulary: [
          { word: 'أحمر', meaning: 'قرمز', root: 'ح م ر', core: true },
          { word: 'أزرق', meaning: 'آبی', root: 'ز ر ق', core: true },
        ],
      },
      {
        id: 'iq-prea1-04-s5',
        ar: 'أخضر وأبيض وأسود',
        fa: 'سبز، سفید و مشکی',
        pronunciation: 'akh-ḌAR wa AB-yaḍ wa AS-wad',
        pattern: 'الألوان الأساسية',
        vocabulary: [
          { word: 'أخضر', meaning: 'سبز', root: 'خ ض ر', core: true },
          { word: 'أبيض', meaning: 'سفید', root: 'ب ي ض', core: true },
          { word: 'أسود', meaning: 'مشکی', root: 'س و د', core: true },
        ],
      },
      {
        id: 'iq-prea1-04-s6',
        ar: 'السوق قريب من البيت',
        fa: 'بازار نزدیک خانه است',
        pronunciation: 'is-SOOQ qur-EB min il-BEIT',
        pattern: 'ظرف مكان (قريب من)',
        vocabulary: [
          { word: 'قريب', meaning: 'نزدیک', root: 'ق ر ب', core: true },
        ],
      },
      {
        id: 'iq-prea1-04-s7',
        ar: 'المسجد بعيد عن هون',
        fa: 'مسجد از اینجا دور است',
        pronunciation: 'il-MAS-jid ba-ʿEED ‘an HON',
        pattern: 'ظرف مكان (بعيد عن)',
        vocabulary: [
          { word: 'بعيد', meaning: 'دور', root: 'ب ع د', core: true },
          { word: 'هون', meaning: 'اینجا', root: 'هـ و ن', core: true },
        ],
      },
      {
        id: 'iq-prea1-04-s8',
        ar: 'الجسر على نهر دجلة',
        fa: 'پل روی رودخانهٔ دجله است',
        pronunciation: 'il-JIS-ir ‘a-nahr DIJ-la',
        pattern: 'على + مكان',
        vocabulary: [
          { word: 'الجسر', meaning: 'پل', root: 'ج س ر', core: true },
          { word: 'نهر دجلة', meaning: 'رودخانهٔ دجله', root: 'د ج ل', core: true },
        ],
      },
      {
        id: 'iq-prea1-04-s9',
        ar: 'تمر هندي بارد وحلو',
        fa: 'تمبر هندی سرد و شیرین است',
        pronunciation: 'tamr HIN-di BĀ-rid wi ḤIL-wi',
        pattern: 'تمرين هندي (مشروب) + صفات',
        vocabulary: [
          { word: 'تمر هندي', meaning: 'نوشیدنی تمبر هندی', root: 'هـ ن د', core: true },
          { word: 'حلو', meaning: 'شیرین', root: 'ح ل و', core: true },
        ],
      },
      {
        id: 'iq-prea1-04-s10',
        ar: 'چدری أكلة باگدیة مشهورة',
        fa: 'چدری یک غذای مشهور بغدادی است',
        pronunciation: 'CHAD-ri AK-lat bag-dĀ-diy-ya mash-HOO-ra',
        pattern: 'تعريف أكلة وطنية',
        vocabulary: [
          { word: 'چدری', meaning: 'بریانی بغدادی (گراتن-مانند با گوشت و نخود)', root: 'چ د ر', core: true },
        ],
      },
      {
        id: 'iq-prea1-04-s11',
        ar: 'بكم هذا؟',
        fa: 'این چند است؟',
        pronunciation: 'bi-KAM HA-tha',
        pattern: 'سؤال عن السعر',
        vocabulary: [
          { word: 'بكم', meaning: 'چند (پول)', root: 'ك م م', core: true },
        ],
      },
      {
        id: 'iq-prea1-04-s12',
        ar: 'غالي وايد',
        fa: 'خیلی گران است',
        pronunciation: 'GHĀ-li WĀ-yid',
        pattern: 'صفة + وايد',
        vocabulary: [
          { word: 'غالي', meaning: 'گران', root: 'غ ل و', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'البائع في السوق', ar: 'صباح الخير! تمر هندي بارد وحلو اليوم، وايد لذيذ.', fa: 'صبح بخیر! امروز تمبر هندی خنک و شیرینی داریم، خیلی خوشمزه است.', pronunciation: 'ṢA-bāḥ il-KHEIR! TAM-ir HIN-di BĀ-rid w-ḤIL-lu il-YOOM, WĀ-yid la-DHEEDH' },
      { speaker: 'learner', ar: 'إي، واحد تمر هندي لو سمحت. بكم هذا؟', fa: 'بله، یک تمبر هندی لطفاً. این چند است؟', pronunciation: 'EI, WĀ-ḥid TAM-ir HIN-di lo sa-MAḤ-t. bi-CHAM HA-tha?' },
      { speaker: 'partner', name: 'البائع في السوق', ar: 'هاي هاي فواكه حمراء، وهاي أزرق. تختار شنو؟', fa: 'ببین، این‌ها میوه‌های قرمزند و آن‌ها آبی‌اند. کدام را می‌خواهی؟', pronunciation: 'HĀ-y HĀ-y FA-wā-kih ḤAM-ra, wi HĀ-y AZ-raʔ. t-ʔIKH-tār SHI-no?' },
      { speaker: 'learner', ar: 'آخذ اثنين أحمر وثلاثة أزرق.', fa: 'دو تا قرمز و سه تا آبی می‌گیرم.', pronunciation: 'Ā-khudh ITH-nein AḤ-mar w-THĀ-la-tha AZ-raʔ' },
      { speaker: 'partner', name: 'البائع في السوق', ar: 'غالي وايد اليوم. بس الحمر ألذ شي.', fa: 'امروز خیلی گران هستند. اما قرمزها خوشمزه‌ترین‌اند.', pronunciation: 'GHĀ-li WĀ-yid il-YOOM. BAS il-ḤU-mir A-laDH SHI' },
      { speaker: 'learner', ar: 'السوق قريب من البيت؟ والمسجد بعيد عن هون؟', fa: 'بازار نزدیک خانه است؟ و مسجد از اینجا دور است؟', pronunciation: 'is-SOOQ G-REEB min il-BEIT? wil-MAS-jid B-‘EED ‘an HOON?' },
      { speaker: 'partner', name: 'البائع في السوق', ar: 'إي. المسجد بعيد، بس الجسر على نهر دجلة قريب ورا السّوق.', fa: 'بله. مسجد دور است، ولی پل روی دجله نزدیک پشت بازار است.', pronunciation: 'EI. il-MAS-jid B-‘EED, BAS il-JIS-ir ‘a NAH-ir DIJ-la G-REEB WĀ-ra is-SOOQ' },
    ],
    checks: [
      { id: 'iq-prea1-04-c1', skill: 'reading', prompt: 'عدد «سبعة» یعنی چه؟', options: ['هفت', 'شش', 'نه', 'ده'], answers: ['هفت'], explanation: 'ستة (۶)، سبعة (۷)، ثمانية (۸).' },
      { id: 'iq-prea1-04-c2', skill: 'listening', prompt: '«تمر هندي» در عراق چیست؟', options: ['نوشیدنی تمبر هندی', 'نوعی خرما', 'میوهٔ انبه', 'شیرینی باقلوای عراقی'], answers: ['نوشیدنی تمبر هندی'], explanation: 'تمر هندی = نوشیدنی سنتی خرما/تمرهندی که در همهٔ مغازه‌ها پیدا می‌شود.' },
      { id: 'iq-prea1-04-c3', skill: 'writing', prompt: 'رنگ «سفید» به عراقی کدام است؟', options: ['أبيض', 'أسود', 'أخضر', 'أزرق'], answers: ['أبيض'], explanation: 'أبيض سفید؛ أسود مشکی؛ أخضر سبز؛ أزرق آبی.' },
      { id: 'iq-prea1-04-c4', skill: 'grammar', prompt: 'عدد «چهار» به عراقی کدام است؟', options: ['أربعة', 'خمسة', 'ثلاثة', 'اثنان'], answers: ['أربعة'], explanation: 'ترتیب اعداد: واحد، اثنين، ثلاثة، أربعة، خمسة.' },
      { id: 'iq-prea1-04-c5', skill: 'reading', prompt: '«الجسر على نهر دجلة» یعنی؟', options: ['پل روی رود دجله است', 'پل روی رود فرات است', 'بازار نزدیک است', 'مسجد دور است'], answers: ['پل روی رود دجله است'], explanation: '«الجسر» = پل؛ «نهر دجلة» = رود دجله.' },
      { id: 'iq-prea1-04-c6', skill: 'listening', prompt: '«السوق قريب من البيت» یعنی؟', options: ['بازار نزدیک خانه است', 'بازار دور است', 'پل نزدیک است', 'خانه بزرگ است'], answers: ['بازار نزدیک خانه است'], explanation: '«قريب» = نزدیک؛ «بعيد» = دور.' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۵ (Pre-A1): صفات، افعال ضروری، معرفی، زمان و احساسات
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-prea1-05-adjectives-verbs-time-feelings',
    levelId: 0,
    order: 5,
    section: 'foundation',
    unitId: 'iq-prea1-u2',
    unitTitle: 'بخش ۲: خانه و خانوادهٔ بغدادی',
    unitTitleAr: 'البيت والعائلة البغداديّة',
    title: 'صفات، افعال ضروری و احساسات',
    subtitle: 'صالح/باطل، دا آروح، تعبان/مبسوط و ساعت‌های روز',
    situation: 'در تاکسی بغداد بعد از خرید، با راننده گپ می‌زنید؛ حس‌تان را می‌گویید و از برنامهٔ روز می‌گویید.',
    teachingFa:
      'هدف: احساسات و وضعیت‌ها را با واژگان توصیفی بیان کنید: «مبسوط» (خشنود)، «تعبان» (خسته)، «زعلان» (دلخور)، «فرحان» (خوشحال).\n' +
      'نکته‌های بغدادی: «دا» + فعل = حال استمراری («دا آكتب» = دارم می‌نویسم). «راح» + فعل = آینده («راح أروح» = می‌روم). فعل «آروح» رفتن است؛ «آجي» آمدن.',
    durationMinutes: 8,
    sentences: [
      {
        id: 'iq-prea1-05-s1',
        ar: 'اني مبسوط اليوم',
        fa: 'امروز سرحالم',
        pronunciation: 'i-ni mab-SOOT il-YOOM',
        pattern: 'اني + صفة',
        vocabulary: [
          { word: 'اني', meaning: 'من (بیان ببغدادی)', root: 'ء ن ا', core: true },
          { word: 'مبسوط', meaning: 'خوشحال، سرحال', root: 'ب س ط', core: true },
        ],
      },
      {
        id: 'iq-prea1-05-s2',
        ar: 'تعبان وأريد أنام',
        fa: 'خسته‌ام و می‌خواهم بخوابم',
        pronunciation: 'taʿ-BAN w a-RID a-NĀM',
        pattern: 'أريد + فعل',
        vocabulary: [
          { word: 'تعبان', meaning: 'خسته', root: 'ت ع ب', core: true },
          { word: 'أريد', meaning: 'می‌خواهم', root: 'ر و د', core: true },
        ],
      },
      {
        id: 'iq-prea1-05-s3',
        ar: 'زعلان من صديقي',
        fa: 'از دوستم دلخورم',
        pronunciation: 'zaʿ-LĀN min ṣa-DEI-qi',
        pattern: 'زعلان + من',
        vocabulary: [
          { word: 'زعلان', meaning: 'دلخور، ناراحت', root: 'ز ع ل', core: true },
          { word: 'صديقي', meaning: 'دوستم', root: 'ص د ق', core: true },
        ],
      },
      {
        id: 'iq-prea1-05-s4',
        ar: 'دا آكتب رسالة',
        fa: 'دارم نامه می‌نویسم',
        pronunciation: 'da AK-tab ri-SĀ-la',
        pattern: 'دا + مضارع (استمراری)',
        vocabulary: [
          { word: 'دا', meaning: 'دارم… (نشانگر استمراری)', root: 'د ا', core: true },
          { word: 'آكتب', meaning: 'می‌نویسم', root: 'ك ت ب', core: true },
        ],
      },
      {
        id: 'iq-prea1-05-s5',
        ar: 'راح أروح السوق',
        fa: 'می‌روم بازار',
        pronunciation: 'rāḥ a-ROOH is-SOOQ',
        pattern: 'راح + مضارع (آینده)',
        vocabulary: [
          { word: 'راح', meaning: 'می‌… (نشانگر آینده)', root: 'ر و ح', core: true },
          { word: 'أروح', meaning: 'بروم / می‌روم', root: 'ر و ح', core: true },
        ],
      },
      {
        id: 'iq-prea1-05-s6',
        ar: 'الساعة سبعة الصبح',
        fa: 'ساعت هفت صبح است',
        pronunciation: 'is-SĀ-ʿa SAB-ʿa ṣ-ṢIB-iḥ',
        pattern: 'الساعة + رقم + وقت اليوم',
        vocabulary: [
          { word: 'الصبح', meaning: 'صبح', root: 'ص ب ح', core: true },
        ],
      },
      {
        id: 'iq-prea1-05-s7',
        ar: 'النهار يبِدأ من هون',
        fa: 'روز از اینجا شروع می‌شود',
        pronunciation: 'in-na-HĀR yi-BDA min HON',
        pattern: 'يبِدأ (يبدأ) هجیة ببغدادی',
        vocabulary: [
          { word: 'يبِدأ', meaning: 'شروع می‌شود', root: 'ب د ء', core: true },
        ],
      },
      {
        id: 'iq-prea1-05-s8',
        ar: 'الجو حلو اليوم',
        fa: 'امروز هوا خوبه',
        pronunciation: 'il-JAWW ḤIL-wi il-YOOM',
        pattern: 'الجو + صفة',
        vocabulary: [
          { word: 'الجو', meaning: 'هوا', root: 'ج و و', core: true },
        ],
      },
      {
        id: 'iq-prea1-05-s9',
        ar: 'الجو نار',
        fa: 'هوا آتش است (خیلی گرم)',
        pronunciation: 'il-JAWW NĀR',
        pattern: 'تشبيه ببغدادی (نار = خیلی گرم)',
        vocabulary: [
          { word: 'نار', meaning: 'آتش (کنایتاً خیلی گرم)', root: 'ن و ر', core: true },
        ],
      },
      {
        id: 'iq-prea1-05-s10',
        ar: 'الجو بارد بالليل',
        fa: 'شب هوا سرد است',
        pronunciation: 'il-JAWW BĀ-rid bil-LEIL',
        pattern: 'ظرف زمان (بالليل)',
        vocabulary: [
          { word: 'بالليل', meaning: 'شب‌ها', root: 'ل ي ل', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'أبو حسن، سائق التاكسي', ar: 'وين رايح اليوم؟ اگعد وراح أوصلك.', fa: 'امروز کجا می‌روی؟ بشین تا برسونمت.', pronunciation: 'WEIN RĀ-yiḥ il-YOOM? i-gu-‘ID wi-RĀḤ A-waṣ-ṣiL-lik' },
      { speaker: 'learner', ar: 'أني مبسوط اليوم، بس تعبان وايد. راح أروح السوق.', fa: 'امروز سرحالم، ولی خیلی خسته‌ام. می‌روم بازار.', pronunciation: 'A-ni MAB-SOOT il-YOOM, BAS TAʿ-bān WĀ-yid. RĀḤ A-rooḥ is-SOOQ' },
      { speaker: 'partner', name: 'أبو حسن، سائق التاكسي', ar: 'الجو نار اليوم؛ والسوق بعيد وانته تعبان.', fa: 'هوا امروز آتش است؛ بازار دور است و تو خسته‌ای.', pronunciation: 'il-JAWW NĀR il-YOOM; wis-SOOQ B-‘EED wi-n-TA TAʿ-bān' },
      { speaker: 'learner', ar: 'إي. بس النهار حلو وهسه دا أكتب رسالة.', fa: 'بله. ولی روز خوبی است و الان دارم نامه‌ای می‌نویسم.', pronunciation: 'EI. BAS in-NA-hār ḤIL-lu wi h-SA DA-ʔ-KUB ris-Ā-la' },
      { speaker: 'partner', name: 'أبو حسن، سائق التاكسي', ar: 'الساعة سبعة الصبح. يعني لسه بدري تروح.', fa: 'الان ساعت هفت صبح است. یعنی هنوز زود است بروی.', pronunciation: 'is-SĀ-‘a SAB-‘a ṣ-ṢUB-iḥ. YAʿ-ni L-sa BAD-ri T-rooḥ' },
      { speaker: 'learner', ar: 'زعلان من صديقي. بس النهار يبِدأ من هون.', fa: 'از دوستم دلخورم. ولی روز از اینجا شروع می‌شود.', pronunciation: 'ZAʿ-lān min ṢA-dī-ʔi. BAS in-NA-hār YIB-daʔ min HOON' },
      { speaker: 'partner', name: 'أبو حسن، سائق التاكسي', ar: 'زين. بارد بالليل بعدين، خذ جاكت.', fa: 'خوبه. شب‌ها هم سرده، کت را بردار.', pronunciation: 'ZEIN. BĀ-rid bil-LEIL BAʿ-dein, KHITH JĀ-kit' },
    ],
    checks: [
      { id: 'iq-prea1-05-c1', skill: 'reading', prompt: '«اني مبسوط» یعنی؟', options: ['سرحالم', 'خستهم', 'دلخورم', 'مریضم'], answers: ['سرحالم'], explanation: '«مبسوط» یعنی خوشحال/سرحال.' },
      { id: 'iq-prea1-05-c2', skill: 'grammar', prompt: 'در عراقی «می‌خواهم بخوابم» چطور می‌شود؟', options: ['أريد أنام', 'دا آكتب', 'راح أروح', 'الجو بارد'], answers: ['أريد أنام'], explanation: '«أريد + فعل» قالب عراقیِ خواسته است.' },
      { id: 'iq-prea1-05-c3', skill: 'listening', prompt: '«دا» در «دا آكتب» چه نقشی دارد؟', options: ['حال استمراری', 'آینده', 'گذشته', 'منفی'], answers: ['حال استمراری'], explanation: '«دا + مضارع» = دارم می‌نویسم.' },
      { id: 'iq-prea1-05-c4', skill: 'writing', prompt: '«ناراحتم» به عراقی بنویسید:', options: ['أنا زعلان', 'أنا مبسوط', 'أنا تعبان', 'أنا زين'], answers: ['أنا زعلان'], explanation: '«زعلان» = ناراحت؛ «مبسوط» = خوشحال.' },
      { id: 'iq-prea1-05-c5', skill: 'reading', prompt: '«الساعة سبعة الصبح» یعنی؟', options: ['ساعت هفت صبح است', 'ساعت هفت شب است', 'ساعت شش صبح است', 'ساعت هشت صبح است'], answers: ['ساعت هفت صبح است'], explanation: '«الصبح» = صبح؛ «بالليل» = شب.' },
      { id: 'iq-prea1-05-c6', skill: 'listening', prompt: '«دا آكتب رسالة» یعنی؟', options: ['دارم نامه می‌نویسم', 'نامه نوشتم', 'نامه خواهم نوشت', 'نامه خریدم'], answers: ['دارم نامه می‌نویسم'], explanation: '«دا» + مضارع = عمل در حال انجام؛ «رسالة» = نامه.' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۶ (Pre-A1): معرفی، پرسش نام، احوالپرسی و تشکر
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-prea1-06-simple-phrases-intro',
    levelId: 0,
    order: 6,
    section: 'foundation',
    unitId: 'iq-prea1-u3',
    unitTitle: 'بخش ۳: جملات ساده و اولین گفت‌وگو',
    unitTitleAr: 'جمل بسيطة وأوّل محادثة',
    title: 'معرفی، پرسش نام و تشکر',
    subtitle: 'اسمی این است، شسمی؟ و اولین گفت‌وگو در هتل',
    situation: 'reception هتل کربلا: نام خود را می‌دهید، از کجا اهلید، و تشکر می‌کنید.',
    teachingFa:
      'هدف: خودتان را در کمتر از سی ثانیه معرفی کنید: «اسمي …»، «أنا من إيران»، «شسمت؟» (اسمت چیه؟)، «شلونک؟».\n' +
      'نکته‌های بغدادی: «شسمت» = اسمت چیست؟ «اسم» بدون حرکات. پاسخ: «اسمي حسن» و «اسمي مريم».',
    durationMinutes: 6,
    sentences: [
      {
        id: 'iq-prea1-06-s1',
        ar: 'اسمي حسن',
        fa: 'اسم من حسن است',
        pronunciation: 'is-MI ḤA-san',
        pattern: 'اسمي + اسم',
        vocabulary: [
          { word: 'اسمي', meaning: 'اسم من', root: 'س م و', core: true },
        ],
      },
      {
        id: 'iq-prea1-06-s2',
        ar: 'شسمت؟',
        fa: 'اسمت چیه؟',
        pronunciation: 'SHAS-mit?',
        pattern: 'سؤال عن الاسم (شسمت)',
        vocabulary: [
          { word: 'شسمت', meaning: 'اسمت چیست؟', root: 'س م و', core: true },
        ],
      },
      {
        id: 'iq-prea1-06-s3',
        ar: 'أنا من إيران',
        fa: 'من اهل ایرانم',
        pronunciation: 'a-na min i-RĀN',
        pattern: 'أنا من + بلد',
        vocabulary: [
          { word: 'إيران', meaning: 'ایران', root: 'ء ر ن', core: true },
        ],
      },
      {
        id: 'iq-prea1-06-s4',
        ar: 'تشرفت بمعرفتك',
        fa: 'از آشنایی با شما خوشحال شدم',
        pronunciation: 'ta-shar-RAF-it bi-maʿ-ri-fi-TAK',
        pattern: 'تحية التقديم',
        vocabulary: [
          { word: 'تشرفت', meaning: 'مفتخر شدم / خوشحال شدم', root: 'ش ر ف', core: true },
        ],
      },
      {
        id: 'iq-prea1-06-s5',
        ar: 'أنا طالب بجامعة طهران',
        fa: 'من دانشجوی دانشگاه تهرانم',
        pronunciation: 'a-na ṬĀ-lib bi-jā-mi-ʿat ṬIH-rān',
        pattern: 'طالب + جامعة',
        vocabulary: [
          { word: 'طالب', meaning: 'دانشجو', root: 'ط ل ب', core: true },
          { word: 'جامعة', meaning: 'دانشگاه', root: 'ج م ع', core: true },
        ],
      },
      {
        id: 'iq-prea1-06-s6',
        ar: 'وين ساكن؟',
        fa: 'کجا زندگی می‌کنی؟',
        pronunciation: 'WEIN SĀ-kin?',
        pattern: 'وين + ساكن',
        vocabulary: [
          { word: 'ساكن', meaning: 'ساکن / اهلِ (محل زندگی)', root: 'س ك ن', core: true },
        ],
      },
      {
        id: 'iq-prea1-06-s7',
        ar: 'أعيش بإيران بس أحب النجف',
        fa: 'در ایران زندگی می‌کنم اما نجف را دوست دارم',
        pronunciation: 'a-ʿĪSH bi-i-RĀN bas a-ḤIB in-NA-jaf',
        pattern: 'أحب + مكان',
        vocabulary: [
          { word: 'أعيش', meaning: 'زندگی می‌کنم', root: 'ع ي ش', core: true },
          { word: 'أحب', meaning: 'دوست دارم', root: 'ح ب ب', core: true },
        ],
      },
      {
        id: 'iq-prea1-06-s8',
        ar: 'شكرا جزيلا',
        fa: 'خیلی ممنون',
        pronunciation: 'SHUK-ran ja-ZEE-lan',
        pattern: 'شكر + جزيلاً',
        vocabulary: [
          { word: 'جزيلا', meaning: 'خیلی (ادبی)', root: 'ج ز ل', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'موظف الفندق', ar: 'السَّلامُ عَلَيْكُم، شسمت؟', fa: 'سلام علیکم، اسمتان؟', pronunciation: 'as-sa-LĀ-mo ‘alei-kom, SHAS-mit' },
      { speaker: 'learner', ar: 'اسمي حسن، من إيران.', fa: 'اسم من حسن است، اهل ایرانم.', pronunciation: 'IS-mi ḤA-san, min ī-RĀN' },
      { speaker: 'partner', name: 'موظف الفندق', ar: 'أهلاً وسهلاً بإيران. دا تقيم؟', fa: 'به روی چشم، خوش آمدید. کجا می‌مانید؟', pronunciation: 'AH-lan wa SA-hlan bi-ī-RĀN. DA T-QĪM?' },
      { speaker: 'learner', ar: 'أنا ساكن بهون بكربلاء.', fa: 'من اینجا در کربلا ساکنی‌ام.', pronunciation: 'A-na SĀ-kin hi-HOON bi-KAR-ba-lāʔ' },
    ],
    checks: [
      { id: 'iq-prea1-06-c1', skill: 'writing', prompt: 'در عراقی بنویسید «اسم من مریم است»', options: ['اسمي مريم', 'شسمت مريم', 'أنا من مريم', 'هون مريم'], answers: ['اسمي مريم'], explanation: '«اسمي» + نام = معرفی نام.' },
      { id: 'iq-prea1-06-c2', skill: 'reading', prompt: '«أنا من إيران» یعنی؟', options: ['من اهل ایرانم', 'ایرانی‌ها را دوست دارم', 'ایران بزرگ است', 'در ایران درس می‌خوانم'], answers: ['من اهل ایرانم'], explanation: '«أنا من» = من اهل … هستم.' },
      { id: 'iq-prea1-06-c3', skill: 'listening', prompt: 'پرسش «شسمت؟» یعنی چه؟', options: ['اسمت چیه؟', 'اهل کجا هستی؟', 'چطوری؟', 'کجایی؟'], answers: ['اسمت چیه؟'], explanation: '«شسمت؟» (ما اسمك) = اسمت چیست؟' },
      { id: 'iq-prea1-06-c4', skill: 'grammar', prompt: 'برای گفتن «اسم من حسن است» کدام درست است؟', options: ['اسمي حسن', 'شنو اسمك؟', 'اسمك حسن', 'أنا اسم حسن'], answers: ['اسمي حسن'], explanation: '«اسمي» = اسم من + نام؛ «شنو اسمك؟» = اسمت چیست؟' },
      { id: 'iq-prea1-06-c5', skill: 'reading', prompt: '«وين ساكن؟» یعنی؟', options: ['کجا زندگی می‌کنی؟', 'اسمت چیست؟', 'اهل کجا هستی؟', 'چند سالته؟'], answers: ['کجا زندگی می‌کنی؟'], explanation: '«وين» = کجا؛ «ساكن» = ساکن/زندگی‌کننده.' },
      { id: 'iq-prea1-06-c6', skill: 'listening', prompt: '«تشرفت بمعرفتك» یعنی؟', options: ['از آشنایی‌تان خوشوقتم', 'خداحافظ', 'خوش آمدید', 'ممنون'], answers: ['از آشنایی‌تان خوشوقتم'], explanation: 'جملهٔ تشریفاتی معرفی؛ در موقعیت رسمی‌تر به کار می‌رود.' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۷ (Pre-A1): درخواست کمک، تکرار، اجازه، علاقه و مخالفت
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-prea1-07-simple-phrases-requests',
    levelId: 0,
    order: 7,
    section: 'foundation',
    unitId: 'iq-prea1-u3',
    unitTitle: 'بخش ۳: جملات ساده و اولین گفت‌وگو',
    unitTitleAr: 'جمل بسيطة وأوّل محادثة',
    title: 'درخواست کمک، تکرار و اجازه',
    subtitle: 'ساعدني، عيدها من فضلك، وين الحمام',
    situation: 'در زیارتگاه کربلا: می‌خواهید جهت قبله، حمام یا بازار را بپرسید؛ یا می‌خواهید عراقی‌ها برایتان جمله را تکرار کنند.',
    teachingFa:
      'هدف: چهار درخواست حیاتی: کمک («ساعدني»)، تکرار («عيدها»)، اجازه («عادي لو…؟»)، و نام مکان مهم («وين الحمام؟»).\n' +
      'نکته‌های بغدادی: «عادي» یعنی مشکلی نیست/اجازه دارید؛ «عيدها» یعنی تکرارش کن؛ «ساعدني» (به خانم: «ساعديني») یعنی کمکم کن.',
    durationMinutes: 7,
    sentences: [
      {
        id: 'iq-prea1-07-s1',
        ar: 'ساعدني، من فضلك',
        fa: 'لطفاً کمکم کنید',
        pronunciation: 'SĀ-ʿid-ni, min FAḌ-lak',
        pattern: 'مساعده + مِن فضلك',
        vocabulary: [
          { word: 'ساعدني', meaning: 'کمکم کن (به مرد)', root: 'س ع د', core: true },
        ],
      },
      {
        id: 'iq-prea1-07-s2',
        ar: 'عيدها من فضلك، ما فهمت',
        fa: 'لطفاً تکرار کنید، نفهمیدم',
        pronunciation: 'ʿĪD-ha min FAḌ-lak, mā fa-ḥIMT',
        pattern: 'طلب التكرار',
        vocabulary: [
          { word: 'عيدها', meaning: 'تکرارش کن', root: 'ع و د', core: true },
          { word: 'ما فهمت', meaning: 'نفهمیدم', root: 'ف هـ م', core: true },
        ],
      },
      {
        id: 'iq-prea1-07-s3',
        ar: 'وين الحمام؟',
        fa: 'دستشویی کجاست؟',
        pronunciation: 'WEIN il-ḥAM-mām',
        pattern: 'سؤال مكان ضروري',
        vocabulary: [
          { word: 'الحمام', meaning: 'دستشویی/حمام', root: 'ح م م', core: true },
        ],
      },
      {
        id: 'iq-prea1-07-s4',
        ar: 'عادي لو أدخن هون؟',
        fa: 'می‌شود اینجا سیگار بکشم؟',
        pronunciation: 'ʿĀ-di LAW ad-KHAN hon',
        pattern: 'طلب الإذن (عادي لو؟)',
        vocabulary: [
          { word: 'عادي', meaning: 'مشکلی نیست / اجازه دارید؟', root: 'ع د ي', core: true },
        ],
      },
      {
        id: 'iq-prea1-07-s5',
        ar: 'أحب هاي الأغنية',
        fa: 'این آهنگ را دوست دارم',
        pronunciation: 'a-ḤIB HA-i l-UĞ-niy-ya',
        pattern: 'أحب + اسم',
        vocabulary: [
          { word: 'هاي', meaning: 'این (مؤنث)', root: 'هـ ي', core: true },
          { word: 'الأغنية', meaning: 'آهنگ', root: 'غ ن ي', core: true },
        ],
      },
      {
        id: 'iq-prea1-07-s6',
        ar: 'لا شكرا، ما أحبها',
        fa: 'نه ممنون، دوستش ندارم',
        pronunciation: 'lā SHUK-ran, mā a-ḤIB-hā',
        pattern: 'رفض مؤدب',
        vocabulary: [
          { word: 'لا', meaning: 'نه، خیر', root: 'ل ا', core: true },
        ],
      },
      {
        id: 'iq-prea1-07-s7',
        ar: 'گول لي مرة ثانية',
        fa: 'یک بار دیگر به من بگویید',
        pronunciation: 'GŌL li MAR-ra thĀ-nya',
        pattern: 'طلب التكرار (گول)',
        vocabulary: [
          { word: 'گول', meaning: 'بگو (ببغدادی)', root: 'ق و ل', core: true },
          { word: 'مرة ثانية', meaning: 'یک بار دیگر', root: 'ث ن ي', core: true },
        ],
      },
      {
        id: 'iq-prea1-07-s8',
        ar: 'مو مشكله',
        fa: 'مشکلی نیست',
        pronunciation: 'mō ISH-kil-le',
        pattern: 'مو + اسم (نفي وصفي)',
        vocabulary: [
          { word: 'مو', meaning: 'نیست/نه (نفی صفت و اسم)', root: 'م ا', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'learner', ar: 'عن وين الحمام؟', fa: 'ببخشید، دستشویی کجاست؟', pronunciation: '‘an WEIN il-ḤAM-mām?' },
      { speaker: 'partner', name: 'حارس المرقد', ar: 'هون على طول، يمينك.', fa: 'همین‌جا مستقیم، سمت راستت.', pronunciation: 'HOON ‘a ṬOOL, ya-MĪ-nak' },
      { speaker: 'learner', ar: 'عيدها من فضلك، ما فهمت.', fa: 'لطفاً تکرار کنید، نفهمیدم.', pronunciation: '‘EED-ha min FAḌ-lak, mā FAH-mit' },
      { speaker: 'partner', name: 'حارس المرقد', ar: 'على طول يمينك.', fa: 'مستقیم، سمت راستت.', pronunciation: '‘a ṬOOL ya-MĪ-nak' },
    ],
    checks: [
      { id: 'iq-prea1-07-c1', skill: 'reading', prompt: '«عيدها من فضلك» یعنی چی؟', options: ['لطفاً تکرار کنید', 'لطفاً کمک کنید', 'ممنون', 'بله'], answers: ['لطفاً تکرار کنید'], explanation: '«عيدها» = تکرارش کن.' },
      { id: 'iq-prea1-07-c2', skill: 'listening', prompt: 'برای پرسیدن محل دستشویی چه می‌گویید؟', options: ['وين الحمام؟', 'شسمت؟', 'بكم هذا؟', 'اني مبسوط'], answers: ['وين الحمام؟'], explanation: '«وين» = کجا؛ «الحمام» = دستشویی/حمام.' },
      { id: 'iq-prea1-07-c3', skill: 'grammar', prompt: 'کدام شکل عراقیِ «بگو» است؟', options: ['گول', 'قول', 'يقول', 'قال'], answers: ['گول'], explanation: 'در بغدادی حرف «ق» به «گ» تبدیل می‌شود.' },
      { id: 'iq-prea1-07-c4', skill: 'writing', prompt: '«دستشویی کجاست؟» به عراقی بنویسید:', options: ['وين الحمام؟', 'وين البنك؟', 'وين السوق؟', 'وين المطعم؟'], answers: ['وين الحمام؟'], explanation: '«وين» = کجا؛ «الحمام» = دستشویی؛ الگوي «وين + اسم مكان».' },
      { id: 'iq-prea1-07-c5', skill: 'reading', prompt: '«مو مشكله» یعنی؟', options: ['مشکلی نیست', 'مشکل بزرگی است', 'متوجه نشدم', 'بفرما'], answers: ['مشکلی نیست'], explanation: '«مو» نفي محاوره‌ای + «مشكله» = مشکل؛ «مو مشكله» = مشکلی نیست.' },
      { id: 'iq-prea1-07-c6', skill: 'listening', prompt: '«گول لي مرة ثانية» یعنی؟', options: ['یک بار دیگر بگو', 'بگو اسمت چیست', 'برو از اینجا', 'به‌زودی می‌آیی'], answers: ['یک بار دیگر بگو'], explanation: '«گول» = بگو (امر)؛ «مرة ثانية» = یک بار دیگر.' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۸ (Pre-A1): ترکیب ضمیر+اسم+صفت — جفت‌های واژه
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-prea1-08-word-pairs-nouns-adjectives',
    levelId: 0,
    order: 8,
    section: 'foundation',
    unitId: 'iq-prea1-u4',
    unitTitle: 'بخش ۴: از واژه تا جفت',
    unitTitleAr: 'من كلمة إلى تركيبة',
    title: 'ترکیب ضمیر، اسم و صفت',
    subtitle: 'البيت چبير، البنت طويلة، وهذا لك',
    situation: 'در مهمانی بغدادی؛ با اشاره به میزبان و اشیاء، ترکیب‌های ساده می‌سازید.',
    teachingFa:
      'هدف: سه الگوی پرتکرار بسازید: «الـ + اسم + صفت» (البيت چبير)، «هذا/هذي + اسم» (هذا چاي)، «ملكي/إلك» (مال من/مال تو).\n' +
      'نکتهٔ بغدادی: صفت در عراقی همیشه بعد از موصوف می‌آید: «البنت الطويلة» (دختر بلند) یا «بنت طويلة».',
    durationMinutes: 8,
    sentences: [
      {
        id: 'iq-prea1-08-s1',
        ar: 'البيت چبير',
        fa: 'خانه بزرگ است',
        pronunciation: 'il-BEIT cha-BEER',
        pattern: 'ال + اسم + صفة',
        vocabulary: [
          { word: 'البيت', meaning: 'خانه', root: 'ب ي ت', core: true },
        ],
      },
      {
        id: 'iq-prea1-08-s2',
        ar: 'البنت طويلة',
        fa: 'دختر قدبلند است',
        pronunciation: 'il-BINT ṭa-WEE-la',
        pattern: 'ال + اسم مؤنث + صفة مؤنثة',
        vocabulary: [
          { word: 'البنت', meaning: 'دختر', root: 'ب ن ت', core: true },
          { word: 'طويلة', meaning: 'قدبلند (زن)', root: 'ط و ل', core: true },
        ],
      },
      {
        id: 'iq-prea1-08-s3',
        ar: 'هذا چاي لك',
        fa: 'این چای برای تو است',
        pronunciation: 'HA-tha CHĀI lik',
        pattern: 'هذا + اسم + لك',
        vocabulary: [
          { word: 'لك', meaning: 'برای تو', root: 'ل ك', core: true },
        ],
      },
      {
        id: 'iq-prea1-08-s4',
        ar: 'هذي الصفرة ملكي',
        fa: 'این میز ناهارخوری مال من است',
        pronunciation: 'HA-thi ṣ-ṢA-frah ma-la-ki',
        pattern: 'هذي + اسم + ملكي',
        vocabulary: [
          { word: 'الصفرة', meaning: 'میز ناهارخوری', root: 'ص ف ر', core: true },
          { word: 'ملكي', meaning: 'مال من', root: 'م ل ك', core: true },
        ],
      },
      {
        id: 'iq-prea1-08-s5',
        ar: 'واحد چاي وثنين چاي',
        fa: 'یک چای و دو چای',
        pronunciation: 'WAH-id chĀI wi is-NEIN chĀI',
        pattern: 'عدد + اسم',
        vocabulary: [
          { word: 'ثنين', meaning: 'دو (عامیانهٔ عراقی)', root: 'ث ن ي', core: true },
        ],
      },
      {
        id: 'iq-prea1-08-s6',
        ar: 'الچاي صار بارد',
        fa: 'چای سرد شد',
        pronunciation: 'ish-CHĀI ṣĀR BĀ-rid',
        pattern: 'صار + صفة',
        vocabulary: [
          { word: 'صار', meaning: 'شد (تغییری)', root: 'ص ي ر', core: true },
        ],
      },
      {
        id: 'iq-prea1-08-s7',
        ar: 'هذا قلم إلك',
        fa: 'این قلم مال تو است',
        pronunciation: 'HA-tha QA-lam i-lik',
        pattern: 'هذا + اسم + إلك',
        vocabulary: [
          { word: 'قلم', meaning: 'قلم', root: 'ق ل م', core: true },
          { word: 'إلك', meaning: 'مال تو (به مرد)', root: 'ل ك', core: true },
        ],
      },
      {
        id: 'iq-prea1-08-s8',
        ar: 'الأكل لذيذ وايد',
        fa: 'غذا خیلی خوشمزه است',
        pronunciation: 'il-A-kil la-THEETH WĀ-yid',
        pattern: 'صفة + وايد',
        vocabulary: [
          { word: 'لذيذ', meaning: 'خوشمزه', root: 'ل ذ ذ', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'أحمد، صاحب الضيافة', ar: 'أهلاً بيك! چاي لك والأكل لذيذ وايد.', fa: 'خوش اومدی! این چای برای تو است و غذا خیلی خوشمزه است.', pronunciation: 'AH-lan BEI-k! CHĀY L-ak wil-AK-il la-DHEEDH WĀ-yid' },
      { speaker: 'learner', ar: 'ممنون. البيت چبير وايد! هذي الصفرة ملكي؟', fa: 'ممنون. خانه خیلی بزرگ است! این میز ناهارخوری مال من است؟', pronunciation: 'MAM-noon. il-BEIT CH-BEIR WĀ-yid! HĀ-dhi ṣ-ṢUF-ra MAL-ki?' },
      { speaker: 'partner', name: 'أحمد، صاحب الضيافة', ar: 'إي، اجلس هون. واحد چاي لو اثنين؟', fa: 'بله، اینجا بشین. یک چای یا دو تا؟', pronunciation: 'EI, ij-LIS HOON. WĀ-ḥid CHĀY lo ITH-nein?' },
      { speaker: 'learner', ar: 'واحد چاي لو سمحت. هذا قلم إلك؟', fa: 'یک چای لطفاً. این قلم مال تو است؟', pronunciation: 'WĀ-ḥid CHĀY lo sa-MAḤ-t. HA-tha QA-lam ʔIL-ak?' },
      { speaker: 'partner', name: 'أحمد، صاحب الضيافة', ar: 'إي، هذا قلم إلك. البنت طويلة تشتغل هون معنا.', fa: 'بله، این قلم مال تو است. دختر قدبلند اینجا با ما کار می‌کند.', pronunciation: 'EI, HA-tha QA-lam ʔIL-ak. il-BINT ṬA-wī-la T-ISH-ti-ghil HOON maʿ-NA' },
      { speaker: 'learner', ar: 'الچاي صار بارد، بس لذيذ وايد. شكراً.', fa: 'چای سرد شده، ولی خیلی خوشمزه است. ممنون.', pronunciation: 'ich-CHĀY ṢĀR BĀ-rid, BAS la-DHEEDH WĀ-yid. SHUK-ran' },
      { speaker: 'partner', name: 'أحمد، صاحب الضيافة', ar: 'بكل سرور. البيت چبير وإحنه مرحبين بيك دائمًا.', fa: 'با کمال میل. خانه بزرگ است و ما همیشه از تو استقبال می‌کنیم.', pronunciation: 'bi-KUL lis-SRUR. il-BEIT CH-BEIR wi-Ḥ-na mar-ḥa-BEIN BEI-k DĀ-ʔi-man' },
    ],
    checks: [
      { id: 'iq-prea1-08-c1', skill: 'grammar', prompt: 'ترتیب درست «این قلم مال تو است» چیست؟', options: ['هذا قلم إلك', 'قلم هذا إلك', 'إلك قلم هذا', 'هذا إلك قلم'], answers: ['هذا قلم إلك'], explanation: 'عراقی ساخت Ar جمله را می‌برد: هذا + اسم + مالکیت.' },
      { id: 'iq-prea1-08-c2', skill: 'reading', prompt: '«الأكل لذيذ وايد» یعنی؟', options: ['غذا خیلی خوشمزه است', 'غذا سرد شد', 'غذا مال من است', 'غذا را نمی‌خواهم'], answers: ['غذا خیلی خوشمزه است'], explanation: '«وايد» = خیلی.' },
      { id: 'iq-prea1-08-c3', skill: 'writing', prompt: 'به عراقی «دختر قدبلند است» را بنویسید:', options: ['البنت طويلة', 'البنت چبير', 'البنت زعلان', 'البنت لذيذة'], answers: ['البنت طويلة'], explanation: 'صفت مؤنث «طويلة» برای «البنت».' },
      { id: 'iq-prea1-08-c4', skill: 'listening', prompt: '«البيت چبير» یعنی؟', options: ['خانه بزرگ است', 'خانه کوچک است', 'خانه مال من است', 'خانه نزدیک است'], answers: ['خانه بزرگ است'], explanation: '«چبير» یعنی بزرگ؛ نقطه مقابل «صغير».' },
      { id: 'iq-prea1-08-c5', skill: 'listening', prompt: '«هذي الصفرة ملكي» یعنی؟', options: ['این میز مال من است', 'این خانه مال توست', 'این چای مال من است', 'این قلم مال توست'], answers: ['این میز مال من است'], explanation: '«الصفرة» = میز؛ «ملكي» = مال من.' },
      { id: 'iq-prea1-08-c6', skill: 'reading', prompt: '«واحد چاي لو اثنين؟» یعنی؟', options: ['یک چای یا دو؟', 'چای می‌خواهی؟', 'چای داغ است؟', 'چند تا چای؟'], answers: ['یک چای یا دو؟'], explanation: '«لو» = یا؛ پرسش تعداد سفارش.' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۹ (Pre-A1): ترکیب ضمیر و فعل، فعل+مفعول، زمان و مکان
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-prea1-09-word-pairs-verbs-time-place',
    levelId: 0,
    order: 9,
    section: 'foundation',
    unitId: 'iq-prea1-u4',
    unitTitle: 'بخش ۴: از واژه تا جفت',
    unitTitleAr: 'من كلمة إلى تركيبة',
    title: 'ضمیر و فعل، زمان و مکان',
    subtitle: 'اني أروح، هسة آجي، بكرة باچر',
    situation: 'همراهی دوست بغدادی در بازار: هر کاری که می‌کنید اول می‌گویید، بعد انجام می‌دهید.',
    teachingFa:
      'هدف: فعلِ مضارع را به ضمیر بچسبانید: «اني آجي»، «انته تروح»، «احنه نروح». بعد زمان و مکان را با «هسة»، «بكرة»، «هون»، «هناك»، «بهون» بسازید.\n' +
      'نکته‌های بغدادی: «هناك» یعنی آنجا؛ «بهون» یعنی همین‌جا؛ «باچر» یعنی فردا (غیررسمی).',
    durationMinutes: 7,
    sentences: [
      {
        id: 'iq-prea1-09-s1',
        ar: 'اني آجي هسة',
        fa: 'الان می‌آیم',
        pronunciation: 'i-ni Ā-ji HES-sa',
        pattern: 'اني + مضارع',
        vocabulary: [
          { word: 'آجي', meaning: 'می‌آیم', root: 'ج ي ء', core: true },
        ],
      },
      {
        id: 'iq-prea1-09-s2',
        ar: 'انته تروح وأنا أگعد',
        fa: 'تو می‌روی و من می‌شینم',
        pronunciation: 'in-TA T-rooh w a-na a-G‘OD',
        pattern: 'انته + مضارع / أنا + مضارع',
        vocabulary: [
          { word: 'أگعد', meaning: 'می‌شینم', root: 'ق ع د', core: true },
        ],
      },
      {
        id: 'iq-prea1-09-s3',
        ar: 'احنه نروح باچر',
        fa: 'فردا می‌رویم',
        pronunciation: 'IH-na N-rooh BĀ-cher',
        pattern: 'احنه + مضارع',
        vocabulary: [
          { word: 'باچر', meaning: 'فردا', root: 'ب ك ر', core: true },
        ],
      },
      {
        id: 'iq-prea1-09-s4',
        ar: 'هون الأكل لذيذ',
        fa: 'اینجا غذا خوشمزه است',
        pronunciation: 'HON il-A-kil la-THEETH',
        pattern: 'هون + جملة اسمية',
        vocabulary: [
          { word: 'هون', meaning: 'اینجا (ببغدادی)', root: 'هـ و ن', core: true },
        ],
      },
      {
        id: 'iq-prea1-09-s5',
        ar: 'هناك السوق',
        fa: 'آنجا بازار است',
        pronunciation: 'HU-nĀK is-SOOQ',
        pattern: 'هناك + جملة اسمية',
        vocabulary: [
          { word: 'هناك', meaning: 'آنجا', root: 'هـ و ن', core: true },
        ],
      },
      {
        id: 'iq-prea1-09-s6',
        ar: 'هسة نبدي',
        fa: 'اکنون شروع می‌کنیم',
        pronunciation: 'HES-sa N-ib-di',
        pattern: 'هسة + مضارع',
        vocabulary: [
          { word: 'نبدي', meaning: 'شروع می‌کنیم', root: 'ب د ء', core: true },
        ],
      },
      {
        id: 'iq-prea1-09-s7',
        ar: 'هون مكان حلو',
        fa: 'اینجا جای خوبی است',
        pronunciation: 'HON ma-KĀN ḤIL-wi',
        pattern: 'مكان + صفة',
        vocabulary: [
          { word: 'مكان', meaning: 'جا، مکان', root: 'ك و ن', core: true },
        ],
      },
      {
        id: 'iq-prea1-09-s8',
        ar: 'بكرة باكير',
        fa: 'فردا صبح زود',
        pronunciation: 'BOK-ra bĀ-keer',
        pattern: 'زمان + زمان',
        vocabulary: [
          { word: 'باكير', meaning: 'صبح زود', root: 'ب ك ر', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', ar: 'وين تروح؟', fa: 'کجا می‌روی؟', pronunciation: 'WEIN T-rooḥ?' },
      { speaker: 'learner', ar: 'اني أروح السوق.', fa: 'من می‌روم بازار.', pronunciation: 'A-ni A-rooḥ is-SOOQ' },
      { speaker: 'partner', ar: 'بكرة آجي وياك', fa: 'فردا با تو می‌آیم.', pronunciation: 'BUK-ra Ā-ji W-yāk' },
      { speaker: 'learner', ar: 'مرحبا، هسه نبدي.', fa: 'به روی چشم، اکنون شروع می‌کنیم.', pronunciation: 'MAR-ḥa-ba, h-sa NB-DI' },
    ],
    checks: [
      { id: 'iq-prea1-09-c1', skill: 'grammar', prompt: '«می‌آیم» به عراقی چطور می‌شود؟', options: ['آجي', 'تروح', 'أگعد', 'نبدي'], answers: ['آجي'], explanation: '«آجي» = می‌آیم.' },
      { id: 'iq-prea1-09-c2', skill: 'listening', prompt: '«هسة نبدي» یعنی؟', options: ['اکنون شروع می‌کنیم', 'فردا می‌رویم', 'اینجا خوشمزه است', 'آنجا بازار است'], answers: ['اکنون شروع می‌کنیم'], explanation: '«هسة» = الان؛ «نبدي» = شروع می‌کنیم.' },
      { id: 'iq-prea1-09-c3', skill: 'reading', prompt: '«بكرة باكير» یعنی چه وقت؟', options: ['فردا صبح زود', 'امشب دیر', 'دیروز صبح', 'فردا شب'], answers: ['فردا صبح زود'], explanation: '«بكرة» = فردا؛ «باكير» = صبح زود.' },
      { id: 'iq-prea1-09-c4', skill: 'writing', prompt: '«ما فردا می‌رویم» به عراقی بنویسید:', options: ['احنه نروح باچر', 'انا نروح باچر', 'احنه نروح هسه', 'انته تروح باچر'], answers: ['احنه نروح باچر'], explanation: '«احنه» = ما؛ «باچر» = فردا/صبح؛ ترتیب: فاعل + فعل.' },
      { id: 'iq-prea1-09-c5', skill: 'reading', prompt: '«هون الأكل لذيذ» یعنی؟', options: ['اینجا غذا خوشمزه است', 'آنجا غذا خوشمزه است', 'اینجا غذا گرانه', 'اینجا غذا آماده است'], answers: ['اینجا غذا خوشمزه است'], explanation: '«هون» = اینجا؛ «هناك» = آنجا؛ «لذيذ» = خوشمزه.' },
      { id: 'iq-prea1-09-c6', skill: 'listening', prompt: '«بكرة باكير» یعنی چه وقت؟', options: ['فردا صبح زود', 'امروز صبح', 'دیروز صبح', 'فردا شب'], answers: ['فردا صبح زود'], explanation: '«بكرة» = فردا؛ «باكير» = صبح زود.' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════════
  // درس ۱۰ (Pre-A1): جملات اولی: معرفی، ملیت، محل و توصیف
  // ═══════════════════════════════════════════════════════════════════════════
  {
    id: 'iq-prea1-10-first-sentences-identity',
    levelId: 0,
    order: 10,
    section: 'foundation',
    unitId: 'iq-prea1-u5',
    unitTitle: 'بخش ۵: اولین جملات کامل',
    unitTitleAr: 'أوّل جملة كاملة',
    title: 'جملات اولی: معرفی و ملیت',
    subtitle: 'أنا إيراني، ساكن بهون، وألعب كرة',
    situation: 'در مهمانی خانوادگی بغدادی: خودتان را معرفی می‌کنید، از خانواده‌تان و از کارتان می‌گویید.',
    teachingFa:
      'هدف: پنج جملهٔ کامل دربارهٔ خودتان بسازید: نام، ملیت، محل زندگی، خانواده، علاقه.\n' +
      'نکته‌های بغدادی: «مو» را به‌جای «نیست» برای صفت/اسم می‌گذارند: «مو مشكله» (اشکال ندارد). «اكو» = هست (بودن): «اكو چاي» (چای هست). «ماكو» = نیست: «ماكو عيش» (برنج نیست).',
    durationMinutes: 8,
    sentences: [
      {
        id: 'iq-prea1-10-s1',
        ar: 'اني إيراني وأسكن بطهران',
        fa: 'من ایرانی‌ام و در تهران زندگی می‌کنم',
        pronunciation: 'i-ni i-RĀ-ni wa is-kun bi-ṬIH-rān',
        pattern: 'اني + جنسية + ساكن',
        vocabulary: [
          { word: 'إيراني', meaning: 'ایرانی', root: 'ء ر ن', core: true },
        ],
      },
      {
        id: 'iq-prea1-10-s2',
        ar: 'ساكن بهون بكربلاء هالأسبوع',
        fa: 'این هفته اینجا در کربلا ساکنم',
        pronunciation: 'SĀ-kin bi-hon bi-kar-bi-LĀ ha-l-is-BŪʿ',
        pattern: 'ساكن + بهون + مكان',
        vocabulary: [
          { word: 'هالأسبوع', meaning: 'این هفته', root: 'س ب ع', core: true },
        ],
      },
      {
        id: 'iq-prea1-10-s3',
        ar: 'اكو چاي؟',
        fa: 'چای هست؟',
        pronunciation: 'a-KO CHĀI?',
        pattern: 'اكو + اسم',
        vocabulary: [
          { word: 'اكو', meaning: 'هست (بودن)', root: 'ك و ن', core: true },
        ],
      },
      {
        id: 'iq-prea1-10-s4',
        ar: 'ماكو أكل هسا',
        fa: 'الان غذا نیست',
        pronunciation: 'MĀ-ko A-kil HES-sa',
        pattern: 'ماكو + اسم',
        vocabulary: [
          { word: 'ماكو', meaning: 'نیست', root: 'ك و ن', core: true },
        ],
      },
      {
        id: 'iq-prea1-10-s5',
        ar: 'عائلتي من طهران',
        fa: 'خانواده‌ام اهل تهران‌اند',
        pronunciation: 'ʿĀ-il-ti min ṬIH-rān',
        pattern: 'عائلتي + من + مكان',
        vocabulary: [
          { word: 'عائلتي', meaning: 'خانواده‌ام', root: 'ع و ل', core: true },
        ],
      },
      {
        id: 'iq-prea1-10-s6',
        ar: 'أحب ألعب كرة قدم',
        fa: 'فوتبالی بازی کردن را دوست دارم',
        pronunciation: 'a-ḤIB a-LʿAB KU-rat QA-dam',
        pattern: 'أحب + مصدر مركب',
        vocabulary: [
          { word: 'كرة قدم', meaning: 'فوتبال', root: 'ك ر ي', core: true },
        ],
      },
      {
        id: 'iq-prea1-10-s7',
        ar: 'مو مشكله، نروح هسة',
        fa: 'ایرادی ندارد، الان می‌رویم',
        pronunciation: 'mō ISH-kil-le, N-rooh HES-sa',
        pattern: 'مو + اسم (طمأنة)',
        vocabulary: [
          { word: 'مو مشكله', meaning: 'اشکال ندارد / مشکلی نیست', root: 'ش ك ل', core: true },
        ],
      },
      {
        id: 'iq-prea1-10-s8',
        ar: 'أهل البيت يحبوني وايد',
        fa: 'اهل خانه خیلی دوستم دارند',
        pronunciation: 'A-hil il-BEIT yḥib-BOON-ni WĀ-yid',
        pattern: 'أهل البيت (العائلة) + مضارع',
        vocabulary: [
          { word: 'أهل البيت', meaning: 'خانواده (تحت یک سقف)', root: 'ء هـ ل', core: true },
        ],
      },
    ],
    dialogue: [
      { speaker: 'partner', name: 'مضيف بغدادي', ar: 'منين انته؟', fa: 'اهل کجایی؟', pronunciation: 'M-NAIN ʔIN-ta?' },
      { speaker: 'learner', ar: 'اني إيراني، من طهران.', fa: 'من ایرانی‌ام، از تهران.', pronunciation: 'A-ni ī-RĀ-ni, min ṬAH-rān' },
      { speaker: 'partner', name: 'مضيف بغدادي', ar: 'وحّدك؟', fa: 'تنهایی؟', pronunciation: 'waḥ-DUK?' },
      { speaker: 'learner', ar: 'لا، ويا عيلتي.', fa: 'نه، با خانواده‌ام.', pronunciation: 'LĀ, WI-ya ʿEI-la-ti' },
    ],
    checks: [
      { id: 'iq-prea1-10-c1', skill: 'reading', prompt: '«اكو چاي؟» یعنی؟', options: ['چای هست؟', 'چای دوست داری؟', 'چای را آوردی؟', 'چای کیه؟'], answers: ['چای هست؟'], explanation: '«اكو» = هست (بودن ساده).' },
      { id: 'iq-prea1-10-c2', skill: 'grammar', prompt: 'کدام عراقیِ «نیست» است؟', options: ['ماكو', 'اكو', 'مو', 'لا'], answers: ['ماكو'], explanation: '«ماكو» = نیست؛ «مو» = نه (نفی صفت/اسم).' },
      { id: 'iq-prea1-10-c3', skill: 'listening', prompt: '«ويا عيلتي» یعنی؟', options: ['با خانواده‌ام', 'خانواده‌ام کوچک است', 'خانواده دور است', 'خودم تنها هستم'], answers: ['با خانواده‌ام'], explanation: '«ويا» = با؛ «عيلتي» = خانواده‌ام.' },
      { id: 'iq-prea1-10-c4', skill: 'writing', prompt: '«من ایرانی هستم» به عراقی بنویسید:', options: ['اني إيراني', 'اني تركي', 'اني عربي', 'اني كويتي'], answers: ['اني إيراني'], explanation: '«اني» = من؛ بعد از آن ملیت؛ «إيراني» = ایرانی.' },
      { id: 'iq-prea1-10-c5', skill: 'listening', prompt: '«اكو چاي؟» یعنی؟', options: ['چای هست؟', 'چای نیست؟', 'چای می‌خواهی؟', 'چای شیرین است؟'], answers: ['چای هست؟'], explanation: '«اكو» = هست/وجود دارد؛ «ماكو» = نیست.' },
      { id: 'iq-prea1-10-c6', skill: 'reading', prompt: '«عائلتي من طهران» یعنی؟', options: ['خانوادهٔ من اهل تهران‌اند', 'خانوادهٔ من در تهران کار می‌کنند', 'تهران بزرگ است', 'خانوادهٔ من ایران را دوست دارند'], answers: ['خانوادهٔ من اهل تهران‌اند'], explanation: '«عائلتي» = خانوادهٔ من؛ «من» = اهلِ.' },
    ],
  },
];
