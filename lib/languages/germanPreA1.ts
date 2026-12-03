import type { StarterLesson } from './newCourses';

/**
 * German Pre-A1 — one authored ladder, written as a whole.
 *
 * Why this file exists: the German beginner band had grown by accretion. Six word lists came first
 * and then twenty-one numbered lessons written in separate batches, so the level opened on an
 * alphabet lesson, greetings arrived eighth, single words such as «Drei.» sat inside lessons the
 * engine plays as sentence lessons, and the same greeting or object was taught twice. Reading the
 * level felt like several courses interleaved.
 *
 * The twenty-one lessons keep their published lesson and sentence IDs. Lessons 6–21 use the existing
 * word/chunk units where appropriate: independent vocabulary comes first, and any fixed phrase examples
 * are grouped separately in the same stable lesson shell. Every base lesson retains eight slots; the
 * pre-existing supplemental balance IDs remain in their original positions for progress compatibility.
 * The European practical overlay still creates dialogue turns for every lesson, so mixed/word lists stay
 * in that published shell rather than being falsely tagged with a lesson-level mode that implies no dialogue.
 *
 * The lesson ids (`de-pre-1` … `de-pre-21`) and the sentence ids (`de-preN-sM`) are the ones the
 * level already published, so saved completion, the current lesson, review cards and the A1 bridge
 * that reads `de-pre-1`/`de-pre-2`/`de-pre-4` keep working without migration.
 */

type Row = readonly [
  text: string,
  fa: string,
  pronunciation: string,
  word: string,
  meaning: string,
  pattern?: string,
];
/** `picks` are 1-based sentence numbers of this same lesson; `correct` is the slot in `picks`. */
type Check = readonly [string, readonly [number, number, number, number], 0 | 1 | 2 | 3, string];
type Meta = { title: string; subtitle: string; situation: string; teachingFa: string };

const r = (...row: Row): Row => row;

function lesson(
  number: number,
  meta: Meta,
  rows: readonly Row[],
  dialogue: readonly [number, number, number, number],
  checks: readonly [Check, Check, Check],
): StarterLesson {
  const sentences = rows.map(([text, fa, pronunciation, word, meaning, pattern], index) => ({
    // Same id shape the level published: «de-pre7-s3».
    id: `de-pre${number}-s${index + 1}`,
    text,
    fa,
    pronunciation,
    vocabulary: [{ word, meaning }],
    ...(pattern ? { pattern } : {}),
  }));
  return {
    id: `de-pre-${number}`,
    levelId: 0,
    order: 0,
    title: meta.title,
    subtitle: meta.subtitle,
    situation: meta.situation,
    teachingFa: meta.teachingFa,
    durationMinutes: 8,
    sentences,
    dialogue: dialogue.map((index, turn) => ({
      speaker: turn % 2 === 1 ? 'همراه' : 'زبان‌آموز',
      text: sentences[index].text,
      fa: sentences[index].fa,
    })),
    checks: checks.map(([promptFa, picks, correctIndex, explanationFa]) => ({
      promptFa,
      choices: picks.map(pick => sentences[pick - 1].text),
      correctIndex,
      explanationFa,
    })),
  };
}

function wordOrChunkLesson(
  number: number,
  meta: Meta,
  rows: readonly Row[],
  dialogue: readonly [number, number, number, number] = [0, 1, 2, 3],
): StarterLesson {
  const targets = [0, 3, 6] as const;
  const choiceSets = [[1, 2, 3, 4], [4, 5, 6, 7], [7, 8, 1, 2]] as const;
  const checks: [Check, Check, Check] = targets.map((target, index) => [
    `«${rows[target][1]}» به آلمانی کدام واژه یا عبارت است؟`,
    choiceSets[index],
    0,
    `${rows[target][0]} یعنی ${rows[target][1]}.`,
  ]) as unknown as [Check, Check, Check];
  return lesson(number, meta, rows, dialogue, checks);
}

export const GERMAN_PRE_A1: readonly StarterLesson[] = [
  lesson(
    1,
    {
      title: 'سلام و خداحافظی',
      subtitle: 'نخستین برخورد',
      situation: 'با همسایه یا همکاری تازه سلام می‌کنید، احوال می‌پرسید و هنگام رفتن خداحافظی می‌کنید.',
      teachingFa:
        'در برخورد نخست همین چند جمله کافی است: سلام، نام، احوال‌پرسی و خداحافظی. «Guten Tag» رسمی‌تر از «Hallo» است و «Tschüss» خداحافظی دوستانه؛ برای خداحافظی رسمی «Auf Wiedersehen» می‌گویید.',
    },
    [
      r('Guten Tag, ich heiße Ali.', 'روز بخیر، اسم من علی است.', 'گوتِن تاک، ایش هایسِه علی', 'heiße', 'نام دارم', 'Ich heiße …'),
      r('Hallo, ich bin Lena.', 'سلام، من لنا هستم.', 'هالو، ایش بین لِنا', 'bin', 'هستم', 'Ich bin …'),
      r('Schön, Sie kennenzulernen.', 'از آشنایی با شما خوشوقتم.', 'شون، زی کِنِن‌تسولِرنِن', 'kennenzulernen', 'آشنا شدن'),
      r('Wie geht es dir, Lena?', 'حالت چطور است، لنا؟', 'وی گِت اِس دیر، لِنا', 'geht es', 'حال'),
      r('Danke, mir geht es prima.', 'ممنون، حالم عالی است.', 'دانکِه، میر گِت اِس پریمــا', 'prima', 'عالی'),
      r('Bis morgen, Frau Weber!', 'تا فردا، خانم وبر!', 'بیس مورگِن، فراو وِبِر', 'Frau', 'خانم'),
      r('Auf Wiedersehen, Herr Klein.', 'خداحافظ، آقای کلاین.', 'آوف ویدِرزِهِن، هِر کلاین', 'Auf Wiedersehen', 'خداحافظی رسمی'),
      r('Tschüss, bis später!', 'خداحافظ، تا بعد!', 'چوس، بیس شپِتر', 'später', 'بعداً'),
    ],
    [0, 2, 3, 4],
    [
      ['کدام جمله می‌گوید حالتش عالی است؟', [5, 6, 7, 8], 0, 'mir geht es prima یعنی حالم عالی است؛ danke یعنی ممنون.'],
      ['کدام جمله برای خداحافظی رسمی است؟', [7, 8, 6, 3], 0, 'Auf Wiedersehen خداحافظی رسمی است؛ Tschüss دوستانه‌تر است.'],
      ['کدام جمله حال مخاطب را می‌پرسد؟', [4, 1, 2, 5], 0, 'Wie geht es dir, Lena? یعنی حالت چطور است، لنا؟'],
    ],
  ),

  lesson(
    2,
    {
      title: 'نام و املای آن',
      subtitle: 'هجی‌کردن نام',
      situation: 'در دفتر یا کلاس نامتان را می‌پرسند و شما آن را حرف‌به‌حرف می‌گویید.',
      teachingFa:
        'برای پرسیدن املای نام «Wie schreiben Sie Ihren Namen?» می‌گوییم و حرف‌ها را یکی‌یکی: L-E-N-A. «Vorname» نام کوچک و «Nachname» نام خانوادگی است.',
    },
    [
      r('Wie schreiben Sie Ihren Namen?', 'نامتان را چطور می‌نویسید؟', 'وی شرایبِن زی ایرِن نامِن', 'schreiben', 'نوشتن'),
      r('Mein Name ist Lena Müller.', 'نام من لنا مولر است.', 'ماین نامِه ایست لِنا مولِر', 'Name', 'نام'),
      r('Buchstabieren Sie das bitte.', 'لطفاً آن را هجی کنید.', 'بوخ‌شتا‌بیرِن زی داس بیتِه', 'bitte', 'لطفاً'),
      r('L-E-N-A, Müller.', 'اِل-اِ-اِن-آ، مولر.', 'اِل-اِ-اِن-آ، مولِر', 'Müller', 'مولر'),
      r('Mein Vorname ist Lena.', 'نام کوچک من لنا است.', 'ماین فورنامِه ایست لِنا', 'Vorname', 'نام کوچک'),
      r('Mein Nachname ist Müller.', 'نام خانوادگی من مولر است.', 'ماین ناخنامِه ایست مولِر', 'Nachname', 'نام خانوادگی'),
      r('Ich schreibe meinen Namen hier.', 'نامم را اینجا می‌نویسم.', 'ایش شرایبِه ماینِن نامِن هیر', 'hier', 'اینجا'),
      r('Danke, jetzt kenne ich Ihren Namen.', 'ممنون، حالا نام شما را می‌دانم.', 'دانکِه، یِتست کِنِه ایش ایرِن نامِن', 'kenne', 'می‌شناسم'),
    ],
    [1, 0, 3, 7],
    [
      ['کدام جمله نام کامل را می‌گوید؟', [2, 5, 6, 7], 0, 'Mein Name ist Lena Müller نام کوچک و خانوادگی را با هم می‌گوید.'],
      ['کدام جمله می‌خواهد نام را هجی کنند؟', [3, 1, 4, 8], 0, 'Buchstabieren یعنی هجی کردن؛ Buchstabieren Sie das bitte یعنی لطفاً آن را هجی کنید.'],
      ['کدام جمله فقط نام کوچک را می‌گوید؟', [5, 6, 2, 4], 0, 'Vorname یعنی نام کوچک؛ Nachname نام خانوادگی است.'],
    ],
  ),

  lesson(
    3,
    {
      title: 'بله، نه و پاسخ کوتاه',
      subtitle: 'پاسخ روشن',
      situation: 'به پرسش‌های ساده دربارهٔ خودتان و جای نشستن پاسخ مثبت یا منفی می‌دهید.',
      teachingFa:
        '«Ja, das stimmt» تأیید و «Nein, leider nicht» رد مؤدبانه است. برای منفی‌کردن جمله «nicht» می‌آید: Das ist nicht mein Platz.',
    },
    [
      r('Bist du Lena?', 'تو لنا هستی؟', 'بیست دو لِنا', 'Bist', 'هستی'),
      r('Ja, das stimmt.', 'بله، درست است.', 'یا، داس شتیمت', 'stimmt', 'درست است'),
      r('Nein, leider nicht.', 'نه، متأسفانه نه.', 'ناین، لایدر نیشت', 'leider', 'متأسفانه'),
      r('Ist das dein Platz?', 'این جای توست؟', 'ایست داس داین پلاتس', 'Platz', 'جا'),
      r('Ja, das ist mein Platz.', 'بله، این جای من است.', 'یا، داس ایست ماین پلاتس', 'mein', 'مال من'),
      r('Nein, das ist nicht mein Platz.', 'نه، این جای من نیست.', 'ناین، داس ایست نیشت ماین پلاتس', 'nicht', 'نه؛ منفی‌ساز'),
      r('Kommst du aus Berlin?', 'اهل برلین هستی؟', 'کومست دو آوس بِرلین', 'Kommst', 'می‌آیی'),
      r('Nein, ich komme aus Bonn.', 'نه، من اهل بن هستم.', 'ناین، ایش کومِه آوس بُن', 'aus', 'اهلِ'),
    ],
    [0, 1, 3, 4],
    [
      ['کدام پاسخ کوتاه یعنی «نه، متأسفانه نه»؟', [3, 2, 8, 6], 0, 'leider nicht یعنی متأسفانه نه؛ جملهٔ آخر دربارهٔ شهر است، نه پاسخ کوتاه.'],
      ['کدام جمله می‌پرسد «این جای توست؟»', [4, 1, 7, 5], 0, 'dein یعنی مال تو و Platz یعنی جا.'],
      ['کدام جمله چیزی را تأیید می‌کند؟', [2, 3, 6, 8], 0, 'Ja, das stimmt یعنی بله، درست است.'],
    ],
  ),

  lesson(
    4,
    {
      title: 'لطفاً، ممنون و ببخشید',
      subtitle: 'ادب روزمره',
      situation: 'جای نشستن می‌پرسید، تشکر می‌کنید و اگر اشتباهی شد عذرخواهی می‌کنید.',
      teachingFa:
        '«Entschuldigung» برای جلب توجه یا عذرخواهی کوتاه است و «Es tut mir leid» عذرخواهی کامل‌تر. پاسخ مؤدبانه «Bitte sehr, gern» یعنی خواهش می‌کنم، با کمال میل.',
    },
    [
      r('Entschuldigung, ist hier frei?', 'ببخشید، اینجا آزاد است؟', 'اِنت‌شولدِگونگ، ایست هیر فرای', 'frei', 'آزاد'),
      r('Nehmen Sie bitte hier Platz.', 'لطفاً همین‌جا بنشینید.', 'نِمِن زی بیتِه هیر پلاتس', 'Platz', 'جا'),
      r('Vielen Dank für Ihre Zeit.', 'خیلی ممنون از وقتی که گذاشتید.', 'فیلِن دانک فیور ایرِه تسایت', 'Dank', 'تشکر'),
      r('Bitte sehr, gern.', 'خواهش می‌کنم، با کمال میل.', 'بیتِه زِر، گِرن', 'gern', 'با کمال میل'),
      r('Es tut mir leid.', 'متأسفم.', 'اِس توت میر لاید', 'leid', 'متأسف'),
      r('Das macht nichts.', 'اشکالی ندارد.', 'داس ماخت نیشتس', 'nichts', 'هیچ‌چیز'),
      r('Können Sie mir bitte helfen?', 'می‌توانید لطفاً به من کمک کنید؟', 'کونِن زی میر بیتِه هِلفِن', 'helfen', 'کمک کردن'),
      r('Natürlich, ich helfe Ihnen.', 'البته، به شما کمک می‌کنم.', 'ناتورلیش، ایش هِلفِه ایرِن', 'natürlich', 'البته'),
    ],
    [0, 1, 2, 3],
    [
      ['کدام جمله عذرخواهی است؟', [5, 3, 4, 8], 0, 'Es tut mir leid یعنی متأسفم؛ بقیه تشکر و پاسخ مؤدبانه‌اند.'],
      ['کدام جمله می‌پرسد «اینجا آزاد است؟»', [1, 7, 6, 2], 0, 'ist hier frei یعنی اینجا آزاد است.'],
      ['کدام جمله پاسخ مؤدبانه به تشکر است؟', [4, 3, 5, 6], 0, 'Bitte sehr, gern یعنی خواهش می‌کنم، با کمال میل.'],
    ],
  ),

  lesson(
    5,
    {
      title: 'عددهای یک تا دوازده',
      subtitle: 'شماردن در جمله',
      situation: 'تعداد چیزها را می‌گویید، سن را می‌شنوید و قیمت کوتاه را می‌فهمید.',
      teachingFa:
        'عددها را همیشه در جمله تمرین کنید: Hier sind vier Stühle. بازهٔ یک تا دوازده پرکاربردترین بازهٔ روزمره است؛ در آلمانی ۱۲ «zwölf» است، نه zweizehn.',
    },
    [
      r('Ich zähle von eins bis zehn.', 'من از یک تا ده می‌شمارم.', 'ایش تسِلِه فون آینس بیس تسین', 'zähle', 'می‌شمارم'),
      r('Eins, zwei, drei, vier, fünf.', 'یک، دو، سه، چهار، پنج.', 'آینس، تسوای، درای، فیر، فونف', 'fünf', 'پنج'),
      r('Sechs, sieben, acht, neun, zehn.', 'شش، هفت، هشت، نه، ده.', 'زکس، زیبِن، آخت، نوین، تسین', 'sieben', 'هفت'),
      r('Elf und zwölf kommen danach.', 'یازده و دوازده بعد از آن‌ها می‌آیند.', 'اِلف اوند تسوِلف کومِن داناخ', 'zwölf', 'دوازده'),
      r('Wie viele Stühle sind hier?', 'چند صندلی اینجاست؟', 'وی فیلِه شتولِه زینت هیر', 'viele', 'چند تا'),
      r('Hier sind vier Stühle.', 'اینجا چهار صندلی است.', 'هیر زینت فیر شتولِه', 'vier', 'چهار'),
      r('Das Kind ist zehn Jahre alt.', 'این کودک ده سال دارد.', 'داس کیند ایست تسین یارِه آلت', 'Kind', 'کودک'),
      r('Das kostet fünf Euro.', 'این پنج یورو است.', 'داس کوستِت فونف اویو', 'kostet', 'قیمت دارد'),
    ],
    [4, 5, 6, 7],
    [
      ['کدام ردیف عددهای ۶ تا ۱۰ را به ترتیب می‌گوید؟', [3, 2, 4, 7], 0, 'Sechs, sieben, acht, neun, zehn همان ۶ تا ۱۰ هستند.'],
      ['کدام جمله تعداد را می‌پرسد؟', [5, 6, 1, 7], 0, 'Wie viele یعنی چند تا.'],
      ['کدام جمله قیمت را می‌گوید؟', [8, 7, 6, 4], 0, 'kostet یعنی قیمت دارد؛ fünf Euro یعنی پنج یورو.'],
    ],
  ),

  wordOrChunkLesson(
    6,
    {
      title: 'اشیای روزمره',
      subtitle: 'اسم‌های مستقل',
      situation: 'چند نام مستقل برای وسایل معمولی را می‌شنوید و با معنی فارسی آن‌ها آشنا می‌شوید.',
      teachingFa: 'هر ردیف یک نام مستقل و معنی فارسی آن است؛ واژه‌ها را جداگانه یاد بگیرید.',
    },
    [
      r('Tisch', 'میز', 'تیش', 'Tisch', 'میز'),
      r('Tasche', 'کیف', 'تاشِه', 'Tasche', 'کیف'),
      r('Handy', 'گوشی همراه', 'هَندی', 'Handy', 'گوشی همراه'),
      r('Telefon', 'تلفن', 'تِلِفون', 'Telefon', 'تلفن'),
      r('Koffer', 'چمدان', 'کُفِر', 'Koffer', 'چمدان'),
      r('Schlüssel', 'کلید', 'شلوسِل', 'Schlüssel', 'کلید'),
      r('Stuhl', 'صندلی', 'شتول', 'Stuhl', 'صندلی'),
      r('Lampe', 'چراغ', 'لامپِه', 'Lampe', 'چراغ'),
    ],
  ),

  wordOrChunkLesson(
    7,
    {
      title: 'حالت و احساس',
      subtitle: 'صفت‌های ساده',
      situation: 'واژه‌های ساده‌ای برای چند حالت و احساس را جداگانه می‌آموزید.',
      teachingFa: 'این‌ها صفت‌های مستقل‌اند؛ فقط خود واژه و معنی آن را مرور کنید.',
    },
    [
      r('müde', 'خسته', 'مودِه', 'müde', 'خسته'),
      r('krank', 'بیمار', 'کرانک', 'krank', 'بیمار'),
      r('froh', 'خوشحال', 'فرو', 'froh', 'خوشحال'),
      r('ruhig', 'آرام', 'روهیگ', 'ruhig', 'آرام'),
      r('traurig', 'غمگین', 'تراوریگ', 'traurig', 'غمگین'),
      r('fit', 'سرحال', 'فیت', 'fit', 'سرحال'),
      r('hungrig', 'گرسنه', 'هونگریگ', 'hungrig', 'گرسنه'),
      r('durstig', 'تشنه', 'دورستیگ', 'durstig', 'تشنه'),
    ],
  ),

  wordOrChunkLesson(
    8,
    {
      title: 'وسایل و چیزهای روزمره',
      subtitle: 'واژه‌های کاربردی',
      situation: 'چند واژهٔ پایه برای چیزهای روزمره را به‌صورت مستقل یاد می‌گیرید.',
      teachingFa: 'این درس فهرستی از واژه‌های مستقل است؛ هر واژه را با معنی فارسی‌اش جفت کنید.',
    },
    [
      r('Zeit', 'وقت', 'تسایت', 'Zeit', 'وقت'),
      r('Geld', 'پول', 'گِلت', 'Geld', 'پول'),
      r('Frage', 'پرسش', 'فراگِه', 'Frage', 'پرسش'),
      r('Zimmer', 'اتاق', 'تسیمِر', 'Zimmer', 'اتاق'),
      r('Buch', 'کتاب', 'بوخ', 'Buch', 'کتاب'),
      r('Uhr', 'ساعت', 'اور', 'Uhr', 'ساعت'),
      r('Stift', 'خودکار', 'شتفت', 'Stift', 'خودکار'),
      r('Wasser', 'آب', 'واسِر', 'Wasser', 'آب'),
    ],
  ),

  wordOrChunkLesson(
    9,
    {
      title: 'کمک و رفت‌وآمد',
      subtitle: 'واژه‌های ضروری',
      situation: 'نام چند چیز و مکان کاربردی را در رفت‌وآمد و درخواست کمک می‌آموزید.',
      teachingFa: 'هر مورد یک واژهٔ مستقل است؛ این درس صرف فعل یا ساختن عبارت با مصدر ندارد.',
    },
    [
      r('Hilfe', 'کمک', 'هِلفِه', 'Hilfe', 'کمک'),
      r('Formular', 'فرم', 'فورمولار', 'Formular', 'فرم'),
      r('Fahrkarte', 'بلیت', 'فارکارتِه', 'Fahrkarte', 'بلیت'),
      r('Zug', 'قطار', 'تسوگ', 'Zug', 'قطار'),
      r('Taxi', 'تاکسی', 'تاکسی', 'Taxi', 'تاکسی'),
      r('Bahnhof', 'ایستگاه قطار', 'بانهوف', 'Bahnhof', 'ایستگاه قطار'),
      r('Arzt', 'پزشک', 'آرتست', 'Arzt', 'پزشک'),
      r('Gepäck', 'بار و وسایل سفر', 'گِپِک', 'Gepäck', 'بار و وسایل سفر'),
    ],
  ),

  wordOrChunkLesson(
    10,
    {
      title: 'خانوادهٔ من',
      subtitle: 'نام افراد نزدیک',
      situation: 'نام اعضای خانواده را مستقل از جمله‌های معرفی تمرین می‌کنید.',
      teachingFa: 'این درس فقط اسم‌های مستقل اعضای خانواده را مرور می‌کند؛ هر مورد را با معنی‌اش بشناسید.',
    },
    [
      r('Mutter', 'مادر', 'موتِر', 'Mutter', 'مادر'),
      r('Vater', 'پدر', 'فاتِر', 'Vater', 'پدر'),
      r('Bruder', 'برادر', 'برودِر', 'Bruder', 'برادر'),
      r('Schwester', 'خواهر', 'شوِستِر', 'Schwester', 'خواهر'),
      r('Eltern', 'والدین', 'اِلترن', 'Eltern', 'والدین'),
      r('Kind', 'کودک', 'کیند', 'Kind', 'کودک'),
      r('Sohn', 'پسر', 'زون', 'Sohn', 'پسر'),
      r('Tochter', 'دختر', 'تُختِر', 'Tochter', 'دختر'),
    ],
  ),

  wordOrChunkLesson(
    11,
    {
      title: 'خوراکی‌ها و نوشیدنی‌ها',
      subtitle: 'واژه‌های پایه',
      situation: 'نام چند خوراکی و نوشیدنی رایج را جداگانه می‌آموزید.',
      teachingFa: 'این جایگاه با واژه‌های مستقل و مفید برای مبتدی جایگزین شده است؛ جمله یا دستور مالکیت در آن آموزش داده نمی‌شود.',
    },
    [
      r('Brot', 'نان', 'بروت', 'Brot', 'نان'),
      r('Wasser', 'آب', 'واسِر', 'Wasser', 'آب'),
      r('Milch', 'شیر', 'میلش', 'Milch', 'شیر'),
      r('Apfel', 'سیب', 'آپفِل', 'Apfel', 'سیب'),
      r('Kaffee', 'قهوه', 'کافِه', 'Kaffee', 'قهوه'),
      r('Tee', 'چای', 'تِه', 'Tee', 'چای'),
      r('Käse', 'پنیر', 'کِزِه', 'Käse', 'پنیر'),
      r('Suppe', 'سوپ', 'زوپِه', 'Suppe', 'سوپ'),
    ],
  ),

  wordOrChunkLesson(
    12,
    {
      title: 'توصیف ساده',
      subtitle: 'صفت‌های مستقل',
      situation: 'چند صفت پرکاربرد را به‌شکل واژه‌های جداگانه می‌بینید.',
      teachingFa: 'صفت‌ها در این درس مستقل‌اند؛ شکل‌های صرف‌شده یا هماهنگی صفت و اسم آموزش داده نمی‌شود.',
    },
    [
      r('groß', 'بزرگ', 'گروس', 'groß', 'بزرگ'),
      r('klein', 'کوچک', 'کلاین', 'klein', 'کوچک'),
      r('neu', 'نو', 'نوی', 'neu', 'نو'),
      r('alt', 'قدیمی', 'آلت', 'alt', 'قدیمی'),
      r('schön', 'زیبا', 'شون', 'schön', 'زیبا'),
      r('teuer', 'گران', 'تویِر', 'teuer', 'گران'),
      r('billig', 'ارزان', 'بیلیگ', 'billig', 'ارزان'),
      r('hell', 'روشن', 'هِل', 'hell', 'روشن'),
    ],
  ),

  wordOrChunkLesson(
    13,
    {
      title: 'رنگ‌ها',
      subtitle: 'نام رنگ‌ها',
      situation: 'نام چند رنگ پرکاربرد را جداگانه تمرین می‌کنید.',
      teachingFa: 'هر مورد یک نام رنگ مستقل است؛ آن را همان‌طور که نوشته شده با معنی‌اش یاد بگیرید.',
    },
    [
      r('rot', 'قرمز', 'روت', 'rot', 'قرمز'),
      r('blau', 'آبی', 'بلاو', 'blau', 'آبی'),
      r('grün', 'سبز', 'گرون', 'grün', 'سبز'),
      r('gelb', 'زرد', 'گِلب', 'gelb', 'زرد'),
      r('schwarz', 'سیاه', 'شوارتس', 'schwarz', 'سیاه'),
      r('weiß', 'سفید', 'وایس', 'weiß', 'سفید'),
      r('braun', 'قهوه‌ای', 'براون', 'braun', 'قهوه‌ای'),
      r('grau', 'خاکستری', 'گراو', 'grau', 'خاکستری'),
    ],
  ),

  wordOrChunkLesson(
    14,
    {
      title: 'در کلاس',
      subtitle: 'اسم‌ها و عبارت‌های ثابت',
      situation: 'چند اسم مربوط به کلاس و سپس چند عبارت کوتاه و آماده را مرور می‌کنید.',
      teachingFa: 'ردیف‌های نخست اسم‌های مستقل کلاس‌اند؛ ردیف‌های پایانی عبارت‌های آماده برای درخواست تکرار و کمک‌اند. آن‌ها را به‌صورت یکپارچه به خاطر بسپارید.',
    },
    [
      r('Stift', 'خودکار', 'شتفت', 'Stift', 'خودکار'),
      r('Buch', 'کتاب', 'بوخ', 'Buch', 'کتاب'),
      r('Heft', 'دفتر', 'هِفت', 'Heft', 'دفتر'),
      r('Tafel', 'تختهٔ کلاس', 'تافِل', 'Tafel', 'تختهٔ کلاس'),
      r('Frage', 'پرسش', 'فراگِه', 'Frage', 'پرسش'),
      r('Noch einmal, bitte.', 'یک بار دیگر، لطفاً.', 'نوخ آینمال، بیتِه', 'Noch einmal, bitte.', 'یک بار دیگر، لطفاً'),
      r('Langsamer, bitte.', 'آهسته‌تر، لطفاً.', 'لانگزامِر، بیتِه', 'Langsamer, bitte.', 'آهسته‌تر، لطفاً'),
      r('Ich verstehe.', 'متوجه می‌شوم.', 'ایش فِرشتِه', 'Ich verstehe.', 'متوجه می‌شوم'),
    ],
    [5, 6, 5, 7],
  ),

  wordOrChunkLesson(
    15,
    {
      title: 'کشورها',
      subtitle: 'نام کشورها',
      situation: 'نام چند کشور را به‌تنهایی می‌آموزید، بدون جملهٔ معرفی یا توضیح دستوری.',
      teachingFa: 'این‌ها فقط نام کشورها هستند؛ شکل دستوری معرفی خود یا گفتن مبدأ در این درس نیست.',
    },
    [
      r('Deutschland', 'آلمان', 'دویچلانت', 'Deutschland', 'آلمان'),
      r('Iran', 'ایران', 'ایران', 'Iran', 'ایران'),
      r('Österreich', 'اتریش', 'اُستِرایش', 'Österreich', 'اتریش'),
      r('Schweiz', 'سوئیس', 'شوایتس', 'Schweiz', 'سوئیس'),
      r('Türkei', 'ترکیه', 'تورکای', 'Türkei', 'ترکیه'),
      r('Frankreich', 'فرانسه', 'فرانکرایش', 'Frankreich', 'فرانسه'),
      r('Spanien', 'اسپانیا', 'شپانیِن', 'Spanien', 'اسپانیا'),
      r('Italien', 'ایتالیا', 'ایتالیِن', 'Italien', 'ایتالیا'),
    ],
  ),

  wordOrChunkLesson(
    16,
    {
      title: 'خانه و محل زندگی',
      subtitle: 'خانه و محله',
      situation: 'واژه‌های مستقل مربوط به خانه و محل زندگی را مرور می‌کنید.',
      teachingFa: 'این درس واژه‌های مستقل خانه و محل زندگی را می‌آموزد؛ فعل و صرف آن در اینجا هدف نیست.',
    },
    [
      r('Haus', 'خانه', 'هاوس', 'Haus', 'خانه'),
      r('Wohnung', 'آپارتمان', 'وونونگ', 'Wohnung', 'آپارتمان'),
      r('Zimmer', 'اتاق', 'تسیمِر', 'Zimmer', 'اتاق'),
      r('Stadt', 'شهر', 'شتات', 'Stadt', 'شهر'),
      r('Dorf', 'روستا', 'دورف', 'Dorf', 'روستا'),
      r('Zentrum', 'مرکز شهر', 'تسِنتروم', 'Zentrum', 'مرکز شهر'),
      r('Adresse', 'نشانی', 'آدرِسِه', 'Adresse', 'نشانی'),
      r('Nachbarschaft', 'محله', 'ناخبارشافت', 'Nachbarschaft', 'محله'),
    ],
  ),

  wordOrChunkLesson(
    17,
    {
      title: 'مکان و جهت‌ها',
      subtitle: 'واژه‌های مکانی مستقل',
      situation: 'چند واژهٔ ساده برای مکان و جهت را به‌صورت جداگانه یاد می‌گیرید.',
      teachingFa: 'هر ردیف یک واژهٔ مستقل است؛ این درس پرسش مکانی، حرف اضافه یا الگوی پاسخ مکانی ندارد.',
    },
    [
      r('hier', 'اینجا', 'هیر', 'hier', 'اینجا'),
      r('dort', 'آنجا', 'دورت', 'dort', 'آنجا'),
      r('links', 'سمت چپ', 'لینکس', 'links', 'سمت چپ'),
      r('rechts', 'سمت راست', 'رِشتس', 'rechts', 'سمت راست'),
      r('geradeaus', 'مستقیم', 'گِرادِآوس', 'geradeaus', 'مستقیم'),
      r('nah', 'نزدیک', 'نا', 'nah', 'نزدیک'),
      r('weit', 'دور', 'وایت', 'weit', 'دور'),
      r('Mitte', 'وسط', 'میتِه', 'Mitte', 'وسط'),
    ],
  ),

  wordOrChunkLesson(
    18,
    {
      title: 'در کافه',
      subtitle: 'واژه‌ها و عبارت‌های ثابت',
      situation: 'واژه‌های رایج کافه را با چند عبارت آماده و قابل استفاده کنار هم مرور می‌کنید.',
      teachingFa: 'ابتدا نام خوراکی‌ها و نوشیدنی‌ها می‌آیند؛ سپس سه عبارت ثابت کافه. عبارت‌ها را یک‌جا یاد بگیرید؛ صرف فعل یا دستور سفارش آموزش داده نمی‌شود.',
    },
    [
      r('Kaffee', 'قهوه', 'کافِه', 'Kaffee', 'قهوه'),
      r('Tee', 'چای', 'تِه', 'Tee', 'چای'),
      r('Wasser', 'آب', 'واسِر', 'Wasser', 'آب'),
      r('Kuchen', 'کیک', 'کوخِن', 'Kuchen', 'کیک'),
      r('Rechnung', 'صورت‌حساب', 'رِشنونگ', 'Rechnung', 'صورت‌حساب'),
      r('Einen Kaffee, bitte.', 'یک قهوه، لطفاً.', 'آینِن کافِه، بیتِه', 'Einen Kaffee, bitte.', 'یک قهوه، لطفاً'),
      r('Ein Wasser, bitte.', 'یک آب، لطفاً.', 'آین واسِر، بیتِه', 'Ein Wasser, bitte.', 'یک آب، لطفاً'),
      r('Die Rechnung, bitte.', 'صورت‌حساب، لطفاً.', 'دی رِشنونگ، بیتِه', 'Die Rechnung, bitte.', 'صورت‌حساب، لطفاً'),
    ],
    [5, 6, 7, 5],
  ),

  wordOrChunkLesson(
    19,
    {
      title: 'ساعت و وقت',
      subtitle: 'ساعت‌های ساده',
      situation: 'پرسش سادهٔ ساعت و چند زمان کامل و پرکاربرد را می‌آموزید.',
      teachingFa: 'برای آغاز، فقط عبارت پرسش ساعت و چند زمان کامل را به‌صورت واحدهای آماده مرور کنید؛ ساعت‌های کسری و الگوهای پیچیده لازم نیست.',
    },
    [
      r('Wie spät ist es?', 'ساعت چند است؟', 'وی شپِت ایست اِس', 'Wie spät ist es?', 'ساعت چند است؟'),
      r('acht Uhr', 'ساعت هشت', 'آخت اور', 'acht Uhr', 'ساعت هشت'),
      r('neun Uhr', 'ساعت نه', 'نوین اور', 'neun Uhr', 'ساعت نه'),
      r('zehn Uhr', 'ساعت ده', 'تسین اور', 'zehn Uhr', 'ساعت ده'),
      r('zwölf Uhr', 'ساعت دوازده', 'تسوِلف اور', 'zwölf Uhr', 'ساعت دوازده'),
      r('morgens', 'صبح‌ها', 'مورگِنس', 'morgens', 'صبح‌ها'),
      r('mittags', 'ظهرها', 'میتاکس', 'mittags', 'ظهرها'),
      r('abends', 'عصرها', 'آبِنتس', 'abends', 'عصرها'),
    ],
  ),

  wordOrChunkLesson(
    20,
    {
      title: 'روزهای هفته',
      subtitle: 'نام روزها',
      situation: 'هفت روز هفته و واژهٔ آخر هفته را جداگانه مرور می‌کنید.',
      teachingFa: 'هر ردیف نام یک روز یا آخر هفته است؛ فعلاً واژه‌ها را مستقل از جمله تمرین کنید.',
    },
    [
      r('Montag', 'دوشنبه', 'مونتاگ', 'Montag', 'دوشنبه'),
      r('Dienstag', 'سه‌شنبه', 'دینستاک', 'Dienstag', 'سه‌شنبه'),
      r('Mittwoch', 'چهارشنبه', 'میت‌وُخ', 'Mittwoch', 'چهارشنبه'),
      r('Donnerstag', 'پنجشنبه', 'دونِرشتاک', 'Donnerstag', 'پنجشنبه'),
      r('Freitag', 'جمعه', 'فرایتاک', 'Freitag', 'جمعه'),
      r('Samstag', 'شنبه', 'زامستاک', 'Samstag', 'شنبه'),
      r('Sonntag', 'یکشنبه', 'زونتاگ', 'Sonntag', 'یکشنبه'),
      r('Wochenende', 'آخر هفته', 'وُخِن‌اِندِه', 'Wochenende', 'آخر هفته'),
    ],
  ),

  wordOrChunkLesson(
    21,
    {
      title: 'مرور پایانی',
      subtitle: 'واژه‌ها و عبارت‌های آشنا',
      situation: 'چند واژه و عبارت ثابت از درس‌های پیشین را بدون ساخت جمله مرور می‌کنید.',
      teachingFa: 'این مرور فقط واژه‌ها و عبارت‌های آموخته‌شده را می‌سنجد؛ تمرین دستور زبان یا جمله‌سازی نیست.',
    },
    [
      r('Mutter', 'مادر', 'موتِر', 'Mutter', 'مادر'),
      r('Bahnhof', 'ایستگاه قطار', 'بانهوف', 'Bahnhof', 'ایستگاه قطار'),
      r('blau', 'آبی', 'بلاو', 'blau', 'آبی'),
      r('Montag', 'دوشنبه', 'مونتاگ', 'Montag', 'دوشنبه'),
      r('Guten Tag!', 'روز بخیر!', 'گوتِن تاک', 'Guten Tag!', 'روز بخیر'),
      r('Auf Wiedersehen!', 'خداحافظ!', 'آوف ویدِرزِهِن', 'Auf Wiedersehen!', 'خداحافظ'),
      r('Noch einmal, bitte.', 'یک بار دیگر، لطفاً.', 'نوخ آینمال، بیتِه', 'Noch einmal, bitte.', 'یک بار دیگر، لطفاً'),
      r('Kaffee, bitte.', 'قهوه، لطفاً.', 'کافِه، بیتِه', 'Kaffee, bitte.', 'قهوه، لطفاً'),
    ],
    [4, 5, 6, 7],
  ),
];
