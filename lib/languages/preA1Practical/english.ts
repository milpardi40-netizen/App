import { balanceSamples, balancedTeaching, balancedDialogue } from './balance';
import type { SentenceLesson } from '../../courseContent';
import { practicalNotes, practicalRows, type PracticalPlan } from './model';

const PLANS: Record<string, PracticalPlan> = {
  'prea1-01-hello': { goal: 'چند سلام ساده و متناسب با زمان روز را به کار ببرم.', scene: 'صبح با هم‌تمرین روبه‌رو می‌شوی.', tip: 'Hello و Hi سلام‌های ساده‌اند؛ Good morning برای صبح و Good evening برای عصر است.', change: 'عبارت سلام را در موقعیت مناسب انتخاب کن.' },
  'prea1-02-bye': { goal: 'با یک عبارت کوتاه و مؤدبانه خداحافظی کنم.', scene: 'در پایان یک گفتگوی کوتاه از دوستت جدا می‌شوی.', tip: 'Good night را هنگام پایان شب به کار ببر؛ See you tomorrow یعنی تا فردا.', change: 'عبارت مناسب پایان گفتگو را انتخاب کن.' },
  'prea1-03-yes-no': { goal: 'با پاسخ مستقل بله یا نه و واژه‌های مؤدبانه جواب بدهم.', scene: 'به تو چای یا قهوه پیشنهاد می‌کنند.', tip: 'Yes و No پاسخ‌های کوتاه‌اند؛ please و thank you عبارت‌های مؤدبانه‌اند.', change: 'پاسخ را با یا بدون عبارت مؤدبانه تکرار کن.' },
  'prea1-04-i-am': { goal: 'واژه‌های مستقل نام، حال و جایگاه را بشناسم.', scene: 'با هم‌تمرین تازه آشنا می‌شوی و واژه‌های ساده را به کار می‌بری.', tip: 'هر واژه را جداگانه بشنو و تکرار کن؛ Ali و Sara نام‌اند، Fine و Happy حال‌اند، Turkey و Tehran جایگاه.', change: 'واژه را با تصویر یا معنی درست جور کن.' },
  'prea1-05-numbers': { goal: 'عددهای یک تا ده را جداگانه بشنوم و تشخیص بدهم.', scene: 'عددهای یک تا ده را می‌بینی و می‌شنوی.', tip: 'هر عدد یک واژهٔ مستقل است؛ برای th در three زبان را نزدیک لبهٔ دندان‌ها بگذار.', change: 'واژهٔ عدد را با رقم درست جور کن.', turns: [] },
  'prea1-06-how-are-you': { goal: 'چند عبارت ثابت احوال‌پرسی را بشنوم و به کار ببرم.', scene: 'دوستت پس از سلام حالت را می‌پرسد.', tip: 'How are you? و Fine, thank you عبارت‌های کامل و رایج احوال‌پرسی‌اند.', change: 'پاسخ آماده را از میان گزینه‌ها انتخاب کن.' },
  'prea1-07-i-have': { goal: 'نام چند وسیلهٔ روزمره را به‌صورت واژهٔ مستقل بشناسم.', scene: 'در کلاس چند وسیلهٔ آشنا را می‌بینی و نامشان را می‌گویی.', tip: 'هر واژه یک نام وسیله است؛ Book، Pen، Phone و Bag را جداگانه تمرین کن. در گفت‌وگو فقط عبارت‌های آمادهٔ درخواست و تشکر را به کار ببر.', change: 'واژه را با تصویر وسیلهٔ مناسب جور کن.' },
  'prea1-08-please-thankyou': { goal: 'با عبارت‌های ثابت چیزی درخواست کنم و تشکر کنم.', scene: 'در کافه یک نوشیدنی درخواست می‌کنی.', tip: 'A glass of water, please یک درخواست طبیعی است؛ Here you are و Thank you عبارت‌های آماده‌اند.', change: 'درخواست و پاسخ مناسب را به‌ترتیب انتخاب کن.' },
  'prea1-09-this-is': { goal: 'چند واژه و عبارت کوتاه برای اشاره به نزدیک و دور را بشناسم.', scene: 'به چیزهای نزدیک و دور اشاره می‌کنی.', tip: 'This و these برای نزدیک و that و those برای دور هستند؛ آن‌ها را در همین عبارت‌های کوتاه تمرین کن.', change: 'واژه یا عبارت اشاره را با تصویر مناسب جور کن.' },
  'prea1-10-review': { goal: 'عبارت‌های آشنای دوره را در یک گفتگوی کوتاه مرور کنم.', scene: 'در پایان دوره با هم‌تمرین چند عبارت آشنا را مرور می‌کنی.', tip: 'از عبارت‌های آشنای درس‌های قبلی استفاده کن و هرکدام را کامل بگو.', change: 'نوبت گفتگو را با عبارت مناسب ادامه بده.' },
  'prea1-11-at-home': { goal: 'چند نام از وسایل خانه و دو عبارت کوتاه را بشناسم.', scene: 'دوستت به خانه آمده است.', tip: 'House، home و نام وسایل را جداگانه یاد بگیر؛ Come in و Sit down, please عبارت‌های آماده‌اند.', change: 'نام وسیله را با تصویر آن جور کن.' },
  'prea1-12-people': { goal: 'واژه‌های مستقل برای اعضای خانواده و آدم‌های آشنا را بشناسم.', scene: 'چند تصویر از خانواده و آدم‌های آشنا را می‌بینی.', tip: 'این درس بانک کوچکی از اسم‌های آدم‌هاست؛ هر واژه را مستقل تمرین کن.', change: 'واژه را با تصویر یا معنی درست جور کن.' },
  'prea1-13-every-day': { goal: 'نام زمان‌های روز و چند واژهٔ سادهٔ مربوط به زمان را بشناسم.', scene: 'واژه‌های زمان را با تصویر روز یا تقویم می‌بینی.', tip: 'Morning، afternoon، today و tomorrow واژه‌های مستقلی هستند.', change: 'واژهٔ زمان را با تصویر مناسب جور کن.' },
  'prea1-14-i-like': { goal: 'نام چند خوراکی، نوشیدنی و چیز آشنا را بشناسم.', scene: 'چند تصویر از نوشیدنی‌ها و چیزهای روزمره را می‌بینی.', tip: 'نام‌ها را جداگانه تمرین کن؛ عبارت‌های Tea, please و Coffee, please نیز نمونه‌های کوتاه و کاربردی‌اند.', change: 'واژهٔ شنیده‌شده را با تصویرش جور کن.', rows: [
    ['Tea.', 'چای.', 'تی.', 'tea', 'چای'],
    ['Coffee.', 'قهوه.', 'کافی.', 'coffee', 'قهوه'],
    ['Water.', 'آب.', 'واتِر.', 'water', 'آب'],
    ['Bread.', 'نان.', 'بِرِد.', 'bread', 'نان'],
    ['Music.', 'موسیقی.', 'میوزیک.', 'music', 'موسیقی'],
    ['Books.', 'کتاب‌ها.', 'بوکس.', 'books', 'کتاب‌ها'],
    ['Tea, please.', 'چای، لطفاً.', 'تی، پلیز.', 'tea', 'چای'],
    ['Coffee, please.', 'قهوه، لطفاً.', 'کافی، پلیز.', 'coffee', 'قهوه'],
  ], turns: [6, 7, 2, 3] },
};

export function enrichEnglishPreA1(lesson: SentenceLesson): SentenceLesson {
  const plan = PLANS[lesson.id];
  if (lesson.levelId !== 0 || !plan) return lesson;
  const rows = practicalRows(lesson.sentences.map(s => ({ ...s, text: s.en })), plan);
  const sentences = rows.map(({ text, ...s }) => ({ ...s, en: text }));
  const dialogue = plan.turns ? plan.turns.map((index, turn) => ({ speaker: turn % 2 ? 'learner' as const : 'partner' as const, text: rows[index].text, fa: rows[index].fa })) : lesson.dialogue;
  const balanced = balanceSamples(lesson.id, sentences.map(sentence => ({ ...sentence, text: sentence.en })));
  return { ...lesson, ...practicalNotes(plan), teachingFa: balancedTeaching(lesson.id, practicalNotes(plan).teachingFa),
    sentences: balanced.map(({ text, ...sentence }) => ({ ...sentence, en: text })),
    dialogue: balancedDialogue(lesson.id, balanced) ?? dialogue,
  };
}
