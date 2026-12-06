/**
 * Authored content for «جمله‌سازی»: the register ladder and the imperative catalogue.
 *
 * WHY THIS FILE EXISTS. Mood and polarity can be derived from the authored sentences, but
 * REGISTER cannot: an audit of all 17,511 sentences found zero courtesy markers in Russian,
 * two in Arabic and eight in Iraqi. Politeness is therefore authored here, not extracted.
 *
 * THE BLUNT RUNG IS RECOGNITION-ONLY. Every ladder carries a `blunt` entry so the learner can
 * recognise aggression and repair it, but no drill ever asks the learner to produce it and it
 * is never a correct answer. The drills ask «این را چطور مودبانه بگوییم؟» instead.
 *
 * Each ladder keeps ONE propositional meaning across all five rungs, so the only thing that
 * changes is the register — that is the whole lesson.
 */
import {
  labRng,
  REGISTER_FA,
  REGISTER_HINT_FA,
  SPEECH_ACT_FA,
  type LabDrill,
  type RegisterRung,
  type SentenceLabLanguage,
  type SpeechAct,
} from '@/lib/sentenceLab';

export interface RegisterEntry {
  text: string;
  /** Persian meaning, carrying the register nuance rather than a flat gloss. */
  fa: string;
  pronunciation?: string;
}

export interface RegisterLadder {
  act: SpeechAct;
  /** The scene the ladder is set in — the same scene for all five rungs. */
  situationFa: string;
  rungs: Record<RegisterRung, RegisterEntry>;
  /** Why register matters in THIS language, not in general. */
  noteFa: string;
}

export interface ImperativeEntry {
  id: string;
  /** Bare command — the امری form. */
  command: string;
  /** The same command softened; register applied to the imperative mood. */
  polite: string;
  /** Prohibition — the negative imperative. */
  negative: string;
  fa: string;
  noteFa: string;
}

const ladder = (
  act: SpeechAct,
  situationFa: string,
  noteFa: string,
  ceremonial: RegisterEntry,
  polite: RegisterEntry,
  neutral: RegisterEntry,
  casual: RegisterEntry,
  blunt: RegisterEntry,
): RegisterLadder => ({ act, situationFa, noteFa, rungs: { ceremonial, polite, neutral, casual, blunt } });

const e = (text: string, fa: string, pronunciation?: string): RegisterEntry => ({ text, fa, pronunciation });

// ---------------------------------------------------------------------------
// English
// ---------------------------------------------------------------------------

const ENGLISH: RegisterLadder[] = [
  ladder('request', 'در یک اتاق مشترک سردت است و می‌خواهی پنجره بسته شود.',
    'در انگلیسی ادب با «فاصله‌گذاری» ساخته می‌شود: هرچه فعل کمکی دورتر از حال باشد (could/would به‌جای can)، درخواست مودبانه‌تر است. «please» به‌تنهایی جمله را دستوری نگه می‌دارد.',
    e('Would you be so kind as to close the window?', 'ممکن است آن‌قدر لطف کنید که پنجره را ببندید؟'),
    e('Could you close the window, please?', 'می‌شود لطفاً پنجره را ببندید؟'),
    e('Please close the window.', 'لطفاً پنجره را ببند.'),
    e('Can you shut the window?', 'می‌تونی پنجره رو ببندی؟'),
    e('Shut the window.', 'پنجره رو ببند.')),
  ladder('permission', 'در یک کافهٔ شلوغ می‌خواهی روی صندلی خالی بنشینی.',
    '«May I» اجازه می‌گیرد، «Can I» توانایی را می‌پرسد و در گفتار روزمره جای اجازه نشسته است. در موقعیت رسمی همین تفاوت شنیده می‌شود.',
    e('Might I possibly take this seat?', 'آیا امکانش هست این صندلی را استفاده کنم؟'),
    e('May I sit here, please?', 'اجازه هست اینجا بنشینم؟'),
    e('Can I sit here?', 'می‌توانم اینجا بنشینم؟'),
    e('Is this seat free?', 'این صندلی خالیه؟'),
    e("Move. I'm sitting here.", 'برو کنار. من اینجا می‌نشینم.')),
  ladder('offer', 'همکارت با چند جعبهٔ سنگین درگیر است.',
    'پیشنهاد کمک با «Would you like» تعارف است و به شنونده حق رد کردن می‌دهد؛ «Need a hand?» صمیمی است و «Let me do it» عملاً کار را از دست طرف می‌گیرد.',
    e('Should you require any assistance, I would be delighted to help.', 'اگر کمکی لازم داشتید، با کمال میل کمک می‌کنم.'),
    e('Would you like me to help you?', 'مایلید کمکتان کنم؟'),
    e('Do you want some help?', 'کمک می‌خواهی؟'),
    e('Need a hand?', 'کمک لازم داری؟'),
    e("Let me do it, you're too slow.", 'بده من انجام بدم، تو خیلی کندی.')),
  ladder('thanks', 'کسی کارت را راه انداخته و می‌خواهی تشکر کنی.',
    '«Thank you» خنثی است؛ شدت با «very much» یا با ساختار رسمی («I am grateful») بالا می‌رود. «About time» تشکر نیست؛ کنایه است.',
    e('I am most grateful for your kindness.', 'از لطف شما بسیار سپاسگزارم.'),
    e('Thank you very much.', 'خیلی ممنونم.'),
    e('Thanks.', 'ممنون.'),
    e('Cheers!', 'دمت گرم!'),
    e('About time.', 'بالاخره! دیر هم شد.')),
  ladder('apology', 'دیر به جلسه رسیده‌ای.',
    'عذرخواهیِ رسمی مسئولیت را می‌پذیرد و آن را کامل می‌گوید؛ عذرخواهیِ خودمانی کوتاه است. «Deal with it» عذرخواهی را به طلبکاری تبدیل می‌کند.',
    e('Please accept my sincere apologies for the delay.', 'لطفاً عذرخواهی صمیمانهٔ مرا برای تأخیر بپذیرید.'),
    e("I'm very sorry I'm late.", 'خیلی متأسفم که دیر کردم.'),
    e("Sorry I'm late.", 'ببخشید دیر کردم.'),
    e('Sorry, got held up.', 'ببخشید، گیر کردم.'),
    e("I'm late. Deal with it.", 'دیر کردم. کنار بیا.')),
  ladder('disagreement', 'صورت‌حساب رستوران اشتباه است.',
    'در انگلیسی مخالفتِ مودبانه با «I think» و «Excuse me» نرم می‌شود؛ اتهامِ مستقیم («You cheated me») رابطه را خراب می‌کند حتی اگر حق با تو باشد.',
    e('I wonder whether there might be a small error in this bill.', 'گمان می‌کنم شاید خطای کوچکی در این صورت‌حساب باشد.'),
    e("Excuse me, I think there's a mistake in the bill.", 'ببخشید، فکر می‌کنم صورت‌حساب اشتباهی دارد.'),
    e("This bill isn't right.", 'این صورت‌حساب درست نیست.'),
    e("Hey, this bill's wrong.", 'هی، این صورت‌حساب غلطه.'),
    e('You cheated me. Fix this now.', 'سرم کلاه گذاشتی. همین حالا درستش کن.')),
];

// ---------------------------------------------------------------------------
// Russian
// ---------------------------------------------------------------------------

const RUSSIAN: RegisterLadder[] = [
  ladder('request', 'در یک اتاق مشترک سردت است و می‌خواهی پنجره بسته شود.',
    'روسی ادب را با دو چیز می‌سازد: «пожалуйста» و انتخاب «вы» به‌جای «ты». این انتخاب فقط ضمیر را عوض نمی‌کند؛ صرف فعل فرمان هم عوض می‌شود: «закро́йте» در برابر «закро́й».',
    e('Не могли бы вы быть так любезны закрыть окно?', 'ممکن است آن‌قدر لطف کنید پنجره را ببندید؟'),
    e('Закройте окно, пожалуйста.', 'لطفاً پنجره را ببندید.'),
    e('Закройте окно.', 'پنجره را ببندید.'),
    e('Закрой окно.', 'پنجره رو ببند.'),
    e('Закрой окно, быстро!', 'پنجره رو ببند، زباش!')),
  ladder('permission', 'در یک کافهٔ شلوغ می‌خواهی روی صندلی خالی بنشینی.',
    '«Можно мне» یعنی «آیا برای من ممکن است» و مودبانه‌ترین راهِ کوتاه است. پرسیدنِ «Здесь свободно?» اجازه را غیرمستقیم می‌گیرد و در گفتار روزمره رایج‌تر است.',
    e('Позвольте мне, пожалуйста, присесть здесь.', 'اجازه بفرمایید لطفاً اینجا بنشینم.'),
    e('Можно мне здесь сесть?', 'اجازه هست اینجا بنشینم؟'),
    e('Здесь свободно?', 'اینجا خالی است؟'),
    e('Тут никто не сидит?', 'اینجا کسی ننشسته؟'),
    e('Подвинься, я сяду здесь.', 'برو کنار، من اینجا می‌نشینم.')),
  ladder('offer', 'همکارت با چند جعبهٔ سنگین درگیر است.',
    'روسیِ مودبانه با «вам» شروع می‌کند نه با فعل؛ همین تقدمِ ضمیرِ محترمانه، تعارف را می‌سازد.',
    e('Если вам потребуется помощь, я буду рад помочь.', 'اگر کمکی لازم داشتید، خوشحال می‌شوم کمک کنم.'),
    e('Вам помочь?', 'به شما کمک کنم؟'),
    e('Помочь вам?', 'کمکتان کنم؟'),
    e('Помощь нужна?', 'کمک لازم داری؟'),
    e('Дай сюда, ты не умеешь.', 'بده اینجا، تو بلد نیستی.')),
  ladder('thanks', 'کسی کارت را راه انداخته و می‌خواهی تشکر کنی.',
    '«Спасибо» به‌تنهایی خنثی است. «Большое» آن را بالا می‌برد و ساختارِ «позвольте выразить» آن را نامه‌ای می‌کند. «Ну наконец-то» تشکر نیست؛ گله است.',
    e('Позвольте выразить вам мою искреннюю благодарность.', 'اجازه بدهید سپاس صمیمانه‌ام را به شما ابراز کنم.'),
    e('Большое спасибо.', 'خیلی ممنون.'),
    e('Спасибо.', 'ممنون.'),
    e('Спасибо, выручил!', 'ممنون، نجاتم دادی!'),
    e('Ну наконец-то.', 'بالاخره!')),
  ladder('apology', 'دیر به جلسه رسیده‌ای.',
    '«Извините» شکلِ محترمانه و «прости» شکلِ خودمانی است؛ این دو با هم عوض نمی‌شوند. با یک غریبه «прости» فاصله را می‌شکند.',
    e('Примите мои искренние извинения за опоздание.', 'عذرخواهی صمیمانهٔ مرا برای دیر رسیدن بپذیرید.'),
    e('Извините, пожалуйста, я опоздал.', 'ببخشید لطفاً، من دیر کردم.'),
    e('Извините, я опоздал.', 'ببخشید، دیر کردم.'),
    e('Прости, задержался.', 'ببخشید، معطل شدم.'),
    e('Я опоздал, и что?', 'دیر کردم، که چی؟')),
  ladder('disagreement', 'صورت‌حساب رستوران اشتباه است.',
    '«кажется» (به‌نظر می‌رسد) کلیدِ مخالفتِ مودبانه در روسی است؛ حکم را به نظر تبدیل می‌کند. اتهامِ «вы меня обманули» حتی وقتی درست باشد، درگیری می‌سازد.',
    e('Не могли бы вы проверить счёт? Возможно, здесь ошибка.', 'ممکن است صورت‌حساب را بررسی کنید؟ شاید خطایی باشد.'),
    e('Извините, кажется, в счёте ошибка.', 'ببخشید، به‌نظر می‌رسد صورت‌حساب خطا دارد.'),
    e('В счёте ошибка.', 'صورت‌حساب خطا دارد.'),
    e('Слушай, тут счёт неправильный.', 'ببین، این صورت‌حساب اشتباهه.'),
    e('Вы меня обманули. Исправьте сейчас же.', 'به من تقلب کردید. همین حالا درستش کنید.')),
];

// ---------------------------------------------------------------------------
// Turkish
// ---------------------------------------------------------------------------

const TURKISH: RegisterLadder[] = [
  ladder('request', 'در یک اتاق مشترک سردت است و می‌خواهی پنجره بسته شود.',
    'در ترکی ادب روی «پسوندِ فعل» می‌نشیند، نه فقط روی ضمیر: «kapatır mısınız» در برابر «kapatır mısın». اگر فقط «sen» را با «siz» عوض کنی و فعل را دست‌نزده بگذاری، جمله غلط می‌شود.',
    e('Pencereyi kapatmanız mümkün olur mu acaba?', 'آیا امکان دارد زحمت بستن پنجره را بکشید؟'),
    e('Pencereyi kapatır mısınız, lütfen?', 'می‌شود لطفاً پنجره را ببندید؟'),
    e('Pencereyi kapatın lütfen.', 'لطفاً پنجره را ببندید.'),
    e('Pencereyi kapatır mısın?', 'پنجره رو می‌بندی؟'),
    e('Kapat şu pencereyi!', 'این پنجره رو ببند!')),
  ladder('permission', 'در یک کافهٔ شلوغ می‌خواهی روی صندلی خالی بنشینی.',
    '«-abilir miyim» یعنی «آیا می‌توانم» و راهِ استانداردِ اجازه‌گیری است. «acaba» (یعنی «آیا») در آغاز یا پایان، جمله را محتاط و رسمی می‌کند.',
    e('Buraya oturmamın bir mahzuru var mı acaba?', 'اشکالی ندارد اگر اینجا بنشینم؟'),
    e('Buraya oturabilir miyim?', 'می‌توانم اینجا بنشینم؟'),
    e('Burası boş mu?', 'اینجا خالی است؟'),
    e('Burada kimse var mı?', 'اینجا کسی هست؟'),
    e('Çekil, ben oturacağım.', 'برو کنار، من می‌نشینم.')),
  ladder('offer', 'همکارت با چند جعبهٔ سنگین درگیر است.',
    '«-mamı ister misiniz» یعنی «آیا می‌خواهید که من…»؛ این ساختار انتخاب را به شنونده می‌دهد و مؤدبانه‌ترین تعارف است.',
    e('Yardıma ihtiyacınız olursa memnuniyetle yardımcı olurum.', 'اگر به کمک نیاز داشتید، با کمال میل کمک می‌کنم.'),
    e('Yardımcı olmamı ister misiniz?', 'مایلید کمکتان کنم؟'),
    e('Yardım ister misiniz?', 'کمک می‌خواهید؟'),
    e('Yardım lazım mı?', 'کمک لازم داری؟'),
    e('Ver şunu, sen beceremiyorsun.', 'بده اینو، تو بلد نیستی.')),
  ladder('thanks', 'کسی کارت را راه انداخته و می‌خواهی تشکر کنی.',
    '«Teşekkür ederim» فعلِ کاملِ تشکر است و «ederim» را با مخاطب هماهنگ می‌کند. «Sağ ol» خودمانی است و با غریبه سبک به نظر می‌رسد.',
    e('Nezaketiniz için size minnettarım.', 'برای لطف شما سپاسگزارم.'),
    e('Çok teşekkür ederim.', 'خیلی ممنونم.'),
    e('Teşekkürler.', 'ممنون.'),
    e('Sağ ol!', 'دمت گرم!'),
    e('Sonunda.', 'بالاخره.')),
  ladder('apology', 'دیر به جلسه رسیده‌ای.',
    '«özür dilerim» رسمی و «kusura bakma» خودمانی است. ترکی برای عذرخواهیِ رسمی از ساختارِ «-menizi rica ederim» (خواهش می‌کنم که…) استفاده می‌کند.',
    e('Gecikmemden dolayı özürlerimi kabul etmenizi rica ederim.', 'خواهش می‌کنم عذرخواهی مرا برای تأخیر بپذیرید.'),
    e('Geç kaldığım için çok özür dilerim.', 'بابت دیر کردنم خیلی عذر می‌خواهم.'),
    e('Geç kaldım, özür dilerim.', 'دیر کردم، عذر می‌خواهم.'),
    e('Kusura bakma, geciktim.', 'ببخشیا، دیر کردم.'),
    e('Geç kaldım, ne yapacaksın?', 'دیر کردم، می‌خوای چیکار کنی؟')),
  ladder('disagreement', 'صورت‌حساب رستوران اشتباه است.',
    '«sanırım» (فکر می‌کنم) و «affedersiniz» مخالفت را نرم می‌کنند. «Beni kandırdın» اتهام است و مکالمه را از حل مسئله خارج می‌کند.',
    e('Hesapta küçük bir hata olabilir mi acaba?', 'ممکن است خطای کوچکی در صورت‌حساب باشد؟'),
    e('Affedersiniz, sanırım hesapta bir hata var.', 'ببخشید، فکر می‌کنم صورت‌حساب خطایی دارد.'),
    e('Bu hesap yanlış.', 'این صورت‌حساب اشتباه است.'),
    e('Baksana, hesap yanlış.', 'ببین، صورت‌حساب غلطه.'),
    e('Beni kandırdın. Hemen düzelt.', 'گولم زدی. همین حالا درستش کن.')),
];

// ---------------------------------------------------------------------------
// German
// ---------------------------------------------------------------------------

const GERMAN: RegisterLadder[] = [
  ladder('request', 'در یک اتاق مشترک سردت است و می‌خواهی پنجره بسته شود.',
    'آلمانی دو ابزار دارد: «Sie» در برابر «du» (با صرفِ فعلِ هماهنگ) و وجهِ شرطی «könnten/wären». «bitte» به‌تنهایی جمله را دستوری نگه می‌دارد؛ آن را با شرطی ترکیب کن.',
    e('Wären Sie so freundlich, das Fenster zu schließen?', 'ممکن است آن‌قدر لطف کنید پنجره را ببندید؟'),
    e('Könnten Sie bitte das Fenster schließen?', 'می‌شود لطفاً پنجره را ببندید؟'),
    e('Bitte schließen Sie das Fenster.', 'لطفاً پنجره را ببندید.'),
    e('Machst du das Fenster zu?', 'پنجره رو می‌بندی؟'),
    e('Mach das Fenster zu!', 'پنجره رو ببند!')),
  ladder('permission', 'در یک کافهٔ شلوغ می‌خواهی روی صندلی خالی بنشینی.',
    '«Darf ich» یعنی «اجازه دارم» و «Kann ich» یعنی «می‌توانم». در موقعیت رسمی همین تفاوت شنیده می‌شود؛ «Gestatten Sie» بسیار رسمی است.',
    e('Gestatten Sie, dass ich mich hier setze?', 'اجازه می‌فرمایید اینجا بنشینم؟'),
    e('Darf ich mich bitte hier setzen?', 'اجازه هست لطفاً اینجا بنشینم؟'),
    e('Ist hier noch frei?', 'اینجا هنوز خالی است؟'),
    e('Ist hier frei?', 'اینجا خالیه؟'),
    e('Geh weg, ich setze mich hier hin.', 'برو کنار، من اینجا می‌نشینم.')),
  ladder('offer', 'همکارت با چند جعبهٔ سنگین درگیر است.',
    '«Darf ich Ihnen helfen» تعارف است چون اجازه می‌گیرد؛ «Brauchst du Hilfe» پرسشِ مستقیم و خودمانی است.',
    e('Sollten Sie Unterstützung benötigen, helfe ich Ihnen sehr gern.', 'اگر پشتیبانی لازم داشتید، با کمال میل کمک می‌کنم.'),
    e('Darf ich Ihnen helfen?', 'اجازه هست کمکتان کنم؟'),
    e('Brauchen Sie Hilfe?', 'کمک لازم دارید؟'),
    e('Brauchst du Hilfe?', 'کمک لازم داری؟'),
    e('Gib her, du bist zu langsam.', 'بده اینجا، تو خیلی کندی.')),
  ladder('thanks', 'کسی کارت را راه انداخته و می‌خواهی تشکر کنی.',
    '«Vielen Dank» خنثیِ مودبانه است؛ «Ich bin Ihnen dankbar» آن را رسمی می‌کند. «Wird auch Zeit» تشکر نیست؛ کنایه است.',
    e('Für Ihre Freundlichkeit bin ich Ihnen sehr dankbar.', 'برای لطف شما بسیار سپاسگزارم.'),
    e('Vielen Dank.', 'بسیار ممنون.'),
    e('Danke.', 'ممنون.'),
    e('Danke dir!', 'دمت گرم!'),
    e('Wird auch Zeit.', 'بالاخره!')),
  ladder('apology', 'دیر به جلسه رسیده‌ای.',
    '«Es tut mir leid» عذرخواهیِ کامل است؛ «Entschuldigung» کوتاه و «Sorry» خودمانیِ وام‌گرفته است. «Na und?» عذرخواهی را به طلبکاری بدل می‌کند.',
    e('Bitte entschuldigen Sie meine Verspätung vielmals.', 'لطفاً تأخیر مرا بسیار ببخشید.'),
    e('Es tut mir sehr leid, dass ich zu spät bin.', 'خیلی متأسفم که دیر کردم.'),
    e('Entschuldigung, ich bin zu spät.', 'ببخشید، دیر کردم.'),
    e('Sorry, hat länger gedauert.', 'ببخشید، طول کشید.'),
    e('Ich bin zu spät. Na und?', 'دیر کردم. که چی؟')),
  ladder('disagreement', 'صورت‌حساب رستوران اشتباه است.',
    '«Ich glaube» و «Entschuldigen Sie» مخالفت را نرم می‌کنند. «Sie haben mich betrogen» اتهامِ کلاهبرداری است و بار حقوقی دارد.',
    e('Ich frage mich, ob sich in diese Rechnung ein kleiner Fehler eingeschlichen hat.', 'گمان می‌کنم شاید خطای کوچکی در این صورت‌حساب راه یافته باشد.'),
    e('Entschuldigen Sie, ich glaube, die Rechnung stimmt nicht.', 'ببخشید، فکر می‌کنم صورت‌حساب درست نیست.'),
    e('Diese Rechnung ist falsch.', 'این صورت‌حساب اشتباه است.'),
    e('Du, die Rechnung stimmt nicht.', 'ببین، صورت‌حساب درست نیست.'),
    e('Sie haben mich betrogen. Korrigieren Sie das sofort.', 'به من کلاهبرداری کردید. فوراً درستش کنید.')),
];

// ---------------------------------------------------------------------------
// French
// ---------------------------------------------------------------------------

const FRENCH: RegisterLadder[] = [
  ladder('request', 'در یک اتاق مشترک سردت است و می‌خواهی پنجره بسته شود.',
    'فرانسوی ادب را با شرطی («pourriez-vous»، «auriez-vous») و با «vous» می‌سازد. «s’il vous plaît» در برابر «s’il te plaît» هم باید با همان ضمیر هماهنگ شود.',
    e('Auriez-vous l’obligeance de fermer la fenêtre ?', 'ممکن است لطف کنید پنجره را ببندید؟'),
    e('Pourriez-vous fermer la fenêtre, s’il vous plaît ?', 'می‌شود لطفاً پنجره را ببندید؟'),
    e('Fermez la fenêtre, s’il vous plaît.', 'لطفاً پنجره را ببندید.'),
    e('Tu peux fermer la fenêtre ?', 'می‌تونی پنجره رو ببندی؟'),
    e('Ferme cette fenêtre !', 'این پنجره رو ببند!')),
  ladder('permission', 'در یک کافهٔ شلوغ می‌خواهی روی صندلی خالی بنشینی.',
    '«Puis-je» شکلِ رسمیِ «آیا می‌توانم» است و جای «Est-ce que je peux» را در موقعیت رسمی می‌گیرد. «Me permettriez-vous» از آن هم رسمی‌تر است.',
    e('Me permettriez-vous de m’asseoir ici ?', 'اجازه می‌دهید اینجا بنشینم؟'),
    e('Puis-je m’asseoir ici, s’il vous plaît ?', 'اجازه هست لطفاً اینجا بنشینم؟'),
    e('Cette place est libre ?', 'این صندلی خالی است؟'),
    e('C’est libre ici ?', 'اینجا خالیه؟'),
    e('Pousse-toi, je m’assieds là.', 'برو کنار، من اینجا می‌نشینم.')),
  ladder('offer', 'همکارت با چند جعبهٔ سنگین درگیر است.',
    '«Souhaitez-vous que je…» از شنونده اجازه می‌گیرد و مؤدبانه‌ترین تعارف است؛ «Besoin d’un coup de main ?» خودمانی است.',
    e('Si vous aviez besoin d’aide, je me ferais un plaisir de vous aider.', 'اگر کمکی لازم داشتید، با کمال میل کمک می‌کنم.'),
    e('Souhaitez-vous que je vous aide ?', 'مایلید کمکتان کنم؟'),
    e('Vous voulez de l’aide ?', 'کمک می‌خواهید؟'),
    e('Besoin d’un coup de main ?', 'کمک لازم داری؟'),
    e('Donne, tu es trop lent.', 'بده، تو خیلی کندی.')),
  ladder('thanks', 'کسی کارت را راه انداخته و می‌خواهی تشکر کنی.',
    '«Merci» خنثی است؛ «Merci beaucoup» آن را بالا می‌برد و «Je vous suis reconnaissant» رسمی و نامه‌ای است. «Ce n’est pas trop tôt» کنایه است، نه تشکر.',
    e('Je vous suis très reconnaissant de votre amabilité.', 'برای لطف شما بسیار سپاسگزارم.'),
    e('Merci beaucoup.', 'خیلی ممنون.'),
    e('Merci.', 'ممنون.'),
    e('Merci, c’est sympa !', 'ممنون، لطف کردی!'),
    e('Ce n’est pas trop tôt.', 'بالاخره!')),
  ladder('apology', 'دیر به جلسه رسیده‌ای.',
    'ساختارِ «Je vous prie d’accepter mes excuses» رسمی‌ترین عذرخواهی است. «Désolé» خنثی و «et alors ?» طلبکارانه است.',
    e('Je vous prie d’accepter mes sincères excuses pour ce retard.', 'خواهش می‌کنم عذرخواهی صمیمانهٔ مرا برای این تأخیر بپذیرید.'),
    e('Je suis vraiment désolé d’être en retard.', 'واقعاً متأسفم که دیر کردم.'),
    e('Pardon, je suis en retard.', 'ببخشید، دیر کردم.'),
    e('Désolé, j’ai été retenu.', 'ببخشید، معطل شدم.'),
    e('Je suis en retard, et alors ?', 'دیر کردم، که چی؟')),
  ladder('disagreement', 'صورت‌حساب رستوران اشتباه است.',
    '«Je crois» و «Excusez-moi» مخالفت را نرم می‌کنند. «Vous m’avez volé» اتهامِ دزدی است؛ حتی اگر حق با تو باشد، مکالمه را می‌بندد.',
    e('Je me demande s’il ne subsisterait pas une petite erreur dans cette note.', 'گمان می‌کنم شاید خطای کوچکی در این صورت‌حساب باشد.'),
    e('Excusez-moi, je crois qu’il y a une erreur dans la note.', 'ببخشید، فکر می‌کنم صورت‌حساب خطایی دارد.'),
    e('Cette note n’est pas correcte.', 'این صورت‌حساب درست نیست.'),
    e('Dis, la note est fausse.', 'ببین، صورت‌حساب غلطه.'),
    e('Vous m’avez volé. Corrigez ça tout de suite.', 'از من دزدی کردید. همین حالا درستش کنید.')),
];

// ---------------------------------------------------------------------------
// Spanish
// ---------------------------------------------------------------------------

const SPANISH: RegisterLadder[] = [
  ladder('request', 'در یک اتاق مشترک سردت است و می‌خواهی پنجره بسته شود.',
    'اسپانیایی ادب را با «usted» (و صرفِ سوم‌شخصِ فعل) و با شرطیِ «podría» می‌سازد. «por favor» به‌تنهایی جمله را دستوری نگه می‌دارد.',
    e('¿Sería tan amable de cerrar la ventana?', 'ممکن است آن‌قدر لطف کنید پنجره را ببندید؟'),
    e('¿Podría cerrar la ventana, por favor?', 'می‌شود لطفاً پنجره را ببندید؟'),
    e('Cierre la ventana, por favor.', 'لطفاً پنجره را ببندید.'),
    e('¿Cierras la ventana?', 'پنجره رو می‌بندی؟'),
    e('¡Cierra la ventana!', 'پنجره رو ببند!')),
  ladder('permission', 'در یک کافهٔ شلوغ می‌خواهی روی صندلی خالی بنشینی.',
    '«¿Me permitiría…?» رسمی است؛ «¿Puedo…?» خنثی. توجه کن که پرسش در اسپانیایی دو علامت دارد: «¿» در آغاز و «?» در پایان.',
    e('¿Me permitiría sentarme aquí?', 'اجازه می‌دهید اینجا بنشینم؟'),
    e('¿Puedo sentarme aquí, por favor?', 'اجازه هست لطفاً اینجا بنشینم؟'),
    e('¿Está libre este sitio?', 'این صندلی خالی است؟'),
    e('¿Está libre?', 'خالیه؟'),
    e('Quítate, que me siento aquí.', 'برو کنار، من اینجا می‌نشینم.')),
  ladder('offer', 'همکارت با چند جعبهٔ سنگین درگیر است.',
    '«¿Le ayudo?» با ضمیرِ محترمانهٔ «le» تعارف می‌سازد؛ «¿Te echo una mano?» با «te» خودمانی است. همین یک حرف، ثبت را عوض می‌کند.',
    e('Si necesitara ayuda, sería un placer ayudarle.', 'اگر کمکی لازم داشتید، باعث افتخار است کمک کنم.'),
    e('¿Le ayudo?', 'کمکتان کنم؟'),
    e('¿Necesita ayuda?', 'کمک لازم دارید؟'),
    e('¿Te echo una mano?', 'کمک لازم داری؟'),
    e('Dame, que eres muy lento.', 'بده، تو خیلی کندی.')),
  ladder('thanks', 'کسی کارت را راه انداخته و می‌خواهی تشکر کنی.',
    '«Gracias» خنثی است، «Muchas gracias» مودبانه و «Le estoy agradecido» رسمی. «Ya era hora» کنایه است، نه تشکر.',
    e('Le estoy muy agradecido por su amabilidad.', 'برای لطف شما بسیار سپاسگزارم.'),
    e('Muchas gracias.', 'خیلی ممنون.'),
    e('Gracias.', 'ممنون.'),
    e('¡Mil gracias!', 'هزار بار ممنون!'),
    e('Ya era hora.', 'بالاخره!')),
  ladder('apology', 'دیر به جلسه رسیده‌ای.',
    '«Le ruego que acepte…» رسمی‌ترین عذرخواهی است؛ «Perdona» خودمانی و «¿y qué?» طلبکارانه. تفاوتِ «perdón/perdone/perdona» همان محورِ ادب است.',
    e('Le ruego que acepte mis sinceras disculpas por la demora.', 'خواهش می‌کنم عذرخواهی صمیمانهٔ مرا برای تأخیر بپذیرید.'),
    e('Siento mucho llegar tarde.', 'خیلی متأسفم که دیر رسیدم.'),
    e('Perdón, llego tarde.', 'ببخشید، دیر رسیدم.'),
    e('Perdona, me retrasé.', 'ببخشید، دیر کردم.'),
    e('Llego tarde, ¿y qué?', 'دیر رسیدم، که چی؟')),
  ladder('disagreement', 'صورت‌حساب رستوران اشتباه است.',
    '«Creo que» و «Disculpe» مخالفت را نرم می‌کنند. «Me has estafado» اتهامِ کلاهبرداری است و مکالمه را به درگیری می‌کشاند.',
    e('Me pregunto si podría haber un pequeño error en esta cuenta.', 'گمان می‌کنم شاید خطای کوچکی در این صورت‌حساب باشد.'),
    e('Disculpe, creo que hay un error en la cuenta.', 'ببخشید، فکر می‌کنم صورت‌حساب خطایی دارد.'),
    e('Esta cuenta no está bien.', 'این صورت‌حساب درست نیست.'),
    e('Oye, la cuenta está mal.', 'هی، صورت‌حساب غلطه.'),
    e('Me has estafado. Arréglalo ahora.', 'سرم کلاه گذاشتی. همین حالا درستش کن.')),
];

// ---------------------------------------------------------------------------
// Arabic — Gulf/MSA blend, matching the course's own vowelled style
// ---------------------------------------------------------------------------

const ARABIC: RegisterLadder[] = [
  ladder('request', 'در یک اتاق مشترک سردت است و می‌خواهی پنجره بسته شود.',
    'عربی سه لایه دارد: فصیح («هل يمكنك»)، مؤدبانهٔ روزمره («مِنْ فَضْلِك») و عامی («تقدر»). «لو سمحت» پرکاربردترین نشانگر ادب است و جنس مخاطب را هم می‌گیرد: «لو سَمَحْت / لو سَمَحْتِ».',
    e('هَلْ تَتَكَرَّمُ بِإِغْلَاقِ النَّافِذَة لَوْ سَمَحْت؟', 'ممکن است لطف کنید پنجره را ببندید؟', 'hal tatakarram bi-ighlāq an-nāfidha law samaḥt'),
    e('مِنْ فَضْلِك، هَلْ يُمْكِنُك إِغْلَاقُ النَّافِذَة؟', 'لطفاً، می‌توانی پنجره را ببندی؟', 'min faḍlik, hal yumkinuk ighlāq an-nāfidha'),
    e('أَغْلِقِ النَّافِذَة مِنْ فَضْلِك.', 'لطفاً پنجره را ببند.', 'aghliq an-nāfidha min faḍlik'),
    e('تِقْدَر تْسَكِّر الشّبّاك؟', 'می‌تونی پنجره رو ببندی؟', 'tigdar itsakkir ish-shubbāk'),
    e('سَكِّر الشّبّاك!', 'پنجره رو ببند!', 'sakkir ish-shubbāk')),
  ladder('permission', 'در یک کافهٔ شلوغ می‌خواهی روی صندلی خالی بنشینی.',
    '«هَلْ يُمْكِنُنِي» فصیح و خنثی است؛ «مُمْكِن» کوتاه و روزمره. «أَتْسَمَح لِي» (اجازه می‌دهی) رسمی‌ترین شکل است.',
    e('أَتْسَمَحُ لِي أَنْ أَجْلِسَ هُنَا؟', 'اجازه می‌فرمایید اینجا بنشینم؟', 'at-samaḥu lī an ajlisa hunā'),
    e('هَلْ يُمْكِنُنِي الْجُلُوس هُنَا، مِنْ فَضْلِك؟', 'اجازه هست لطفاً اینجا بنشینم؟', 'hal yumkinunī al-julūs hunā, min faḍlik'),
    e('هَلْ هَذَا الْمَقْعَد فَارِغ؟', 'این صندلی خالی است؟', 'hal hādhā al-maqʿad fārigh'),
    e('مُمْكِن أَقْعُد هِنا؟', 'می‌تونم اینجا بشینم؟', 'mumkin aqʿud hina'),
    e('قُوم، بَقْعُد هِنا.', 'پاشو، من اینجا می‌نشینم.', 'qūm, baqʿud hina')),
  ladder('offer', 'همکارت با چند جعبهٔ سنگین درگیر است.',
    '«هَلْ تَرْغَب» (آیا مایلید) تعارفِ فصیح است و حق رد کردن می‌دهد؛ «أَساعْدَك؟» کوتاه و خودمانی است.',
    e('إِذَا احْتَجْتُم إِلَى مُسَاعَدَة، يَسُرُّنِي أَنْ أُسَاعِدَكُم.', 'اگر کمکی لازم داشتید، خوشحال می‌شوم کمک کنم.', 'idhā iḥtajtum ilā musāʿada, yasurrunī an usāʿidakum'),
    e('هَلْ تَرْغَب أَنْ أُسَاعِدَك؟', 'مایلید کمکتان کنم؟', 'hal targhab an usāʿidak'),
    e('هَلْ تَحْتَاج مُسَاعَدَة؟', 'کمک لازم دارید؟', 'hal taḥtāj musāʿada'),
    e('تْحَاج مُساعْدَة؟', 'کمک لازم داری؟', 'tiḥāj musāʿda'),
    e('أَعْطِنِي، إِنْتَ بَطِيء.', 'بده من، تو کندی.', 'aʿṭinī, inta baṭīʾ')),
  ladder('thanks', 'کسی کارت را راه انداخته و می‌خواهی تشکر کنی.',
    '«شُكْرًا» خنثی است؛ «شُكْرًا جَزِيلًا» مودبانه و «أَشْكُرُكُم جَزِيل الشُّكْر» رسمی. «أَخِيرًا» کنایه است، نه تشکر.',
    e('أَشْكُرُكُم جَزِيلَ الشُّكْر عَلَى لُطْفِكُم.', 'برای لطف شما بسیار سپاسگزارم.', 'ashkurukum jazīla ash-shukr ʿalā luṭfikum'),
    e('شُكْرًا جَزِيلًا.', 'خیلی ممنون.', 'shukran jazīlan'),
    e('شُكْرًا.', 'ممنون.', 'shukran'),
    e('يَعْطِيك الْعَافْيَة!', 'خدا قوت!', 'yaʿṭīk al-ʿāfya'),
    e('أَخِيرًا.', 'بالاخره.', 'akhīran')),
  ladder('apology', 'دیر به جلسه رسیده‌ای.',
    '«أَعْتَذِر» فصیح و «آسِف» روزمره است. ساختارِ «أَرْجُو أَنْ تَقْبَل اعْتِذَارِي» رسمی‌ترین شکل است.',
    e('أَرْجُو أَنْ تَقْبَلُوا اعْتِذَارِي الصَّادِق عَنِ التَّأْخِير.', 'خواهش می‌کنم عذرخواهی صمیمانهٔ مرا برای تأخیر بپذیرید.', 'arjū an taqbalū iʿtidhārī aṣ-ṣādiq ʿan at-taʾkhīr'),
    e('أَعْتَذِر جِدًّا، تَأَخَّرْت.', 'خیلی عذر می‌خواهم، دیر کردم.', 'aʿtadhir jiddan, taʾakhkhart'),
    e('آسِف، تَأَخَّرْت.', 'ببخشید، دیر کردم.', 'āsif, taʾakhkhart'),
    e('مَعْلِيش، تْأَخَّرْت.', 'ببخشید، دیر کردم.', 'maʿlēsh, taʾakhkhart'),
    e('تْأَخَّرْت، وْشُو يَعْني؟', 'دیر کردم، که چی؟', 'taʾakhkhart, wushū yaʿni')),
  ladder('disagreement', 'صورت‌حساب رستوران اشتباه است.',
    '«أَظُنّ» (گمان می‌کنم) و «لَوْ سَمَحْت» مخالفت را نرم می‌کنند. اتهامِ «غَشَشْتَنِي» حتی وقتی درست باشد، مکالمه را می‌بندد.',
    e('أَتَسَاءَل إِنْ كَانَ هُنَاكَ خَطَأ صَغِير فِي هَذِهِ الْفَاتُورَة.', 'گمان می‌کنم شاید خطای کوچکی در این صورت‌حساب باشد.', 'atasaʾal in kāna hunāka khaṭaʾ ṣaghīr fī hādhihi al-fātūra'),
    e('لَوْ سَمَحْت، أَظُنّ أَنَّ فِي الْفَاتُورَة خَطَأ.', 'ببخشید، گمان می‌کنم صورت‌حساب خطایی دارد.', 'law samaḥt, aẓunn anna fī al-fātūra khaṭaʾ'),
    e('هَذِهِ الْفَاتُورَة غَيْر صَحِيحَة.', 'این صورت‌حساب درست نیست.', 'hādhihi al-fātūra ghayr ṣaḥīḥa'),
    e('شُوف، الْفَاتُورَة غَلَط.', 'ببین، صورت‌حساب غلطه.', 'shūf, al-fātūra ghalaṭ'),
    e('غَشَشْتَنِي. صَحِّحْهَا الْحِين.', 'سرم کلاه گذاشتی. همین حالا درستش کن.', 'ghashashtanī, ṣaḥḥiḥhā al-ḥīn')),
];

// ---------------------------------------------------------------------------
// Iraqi — Baghdad dialect, matching the course
// ---------------------------------------------------------------------------

const IRAQI: RegisterLadder[] = [
  ladder('request', 'در یک اتاق مشترک سردت است و می‌خواهی پنجره بسته شود.',
    'عراقی «لو سَمَحْت» را پیش یا پس از فعل می‌آورد و «تِكْدَر» (می‌توانی) درخواست را از دستور به خواهش بدل می‌کند. «بسرعة» (زودباش) همان دستور را تهاجمی می‌کند.',
    e('تِتْكَرَّم تْسِدّ الشّبّاك لَو سَمَحْت؟', 'ممکن است لطف کنی پنجره را ببندی؟', 'titkarram itsidd ish-shubbāk law samaḥt'),
    e('لَو سَمَحْت، تِكْدَر تْسِدّ الشّبّاك؟', 'ببخشید، می‌تونی پنجره رو ببندی؟', 'law samaḥt, tikdar itsidd ish-shubbāk'),
    e('سِدّ الشّبّاك لَو سَمَحْت.', 'لطفاً پنجره رو ببند.', 'sidd ish-shubbāk law samaḥt'),
    e('تْسِدّ الشّبّاك؟', 'پنجره رو می‌بندی؟', 'itsidd ish-shubbāk'),
    e('سِدّ الشّبّاك بِسُرْعَة!', 'پنجره رو زود ببند!', 'sidd ish-shubbāk bisurʿa')),
  ladder('permission', 'در یک کافهٔ شلوغ می‌خواهی روی صندلی خالی بنشینی.',
    '«أَكَدْر» (می‌توانم) خنثی است؛ «تِسْمَح لِي» (اجازه می‌دی) رسمی‌تر. «فارِغ» فصیح و «خالْي» عامی است.',
    e('تِسْمَح لِي أَكْعُد هِنا؟', 'اجازه می‌دی اینجا بشینم؟', 'tismaḥ lī akʿud hina'),
    e('أَكَدْر أَكْعُد هِنا، لَو سَمَحْت؟', 'می‌تونم لطفاً اینجا بشینم؟', 'akdar akʿud hina, law samaḥt'),
    e('هذا الْمَكان فارِغ؟', 'اینجا خالی است؟', 'hādhā al-makān fārigh'),
    e('خالي هِنا؟', 'اینجا خالیه؟', 'khāli hina'),
    e('نُوض، أَكْعُد هِنا.', 'پاشو، من اینجا می‌شینم.', 'nūḍ, akʿud hina')),
  ladder('offer', 'همکارت با چند جعبهٔ سنگین درگیر است.',
    '«تِحْب» (دوست داری) تعارفِ عراقی است و حق رد کردن می‌دهد؛ «تِحْتاج» مستقیم‌تر است.',
    e('إِذا تِحْتاجُون مُساعْدَة، يْسِرّني أَساعْدَكُم.', 'اگر کمکی لازم داشتید، خوشحال می‌شم کمک کنم.', 'idhā tiḥtājūn musāʿda, ysirrni asāʿdakum'),
    e('تِحْب أَساعْدَك؟', 'دوست داری کمکت کنم؟', 'tiḥibb asāʿdak'),
    e('تِحْتاج مُساعْدَة؟', 'کمک لازم داری؟', 'tiḥtāj musāʿda'),
    e('مُساعْدَة تِرِيد؟', 'کمک می‌خوای؟', 'musāʿda tirīd'),
    e('أَنْطيني، إِنْتَ بَطيء.', 'بده من، تو کندی.', 'anṭīni, inta baṭī')),
  ladder('thanks', 'کسی کارت را راه انداخته و می‌خواهی تشکر کنی.',
    '«شُكْرًا» خنثی است؛ «عَفْيَة» و «يَعْطِيك الْعافْيَة» دعای خیرِ عراقی و گرم‌تر است. «أَخيراً» کنایه است.',
    e('أَشْكُرَكُم كَثِير عَلَى لُطْفَكُم.', 'برای لطف شما بسیار سپاسگزارم.', 'ashkurakum kathīr ʿalā luṭfakum'),
    e('شُكْرًا جَزِيلًا.', 'خیلی ممنون.', 'shukran jazīlan'),
    e('شُكْرًا.', 'ممنون.', 'shukran'),
    e('يَعْطِيك الْعافْيَة!', 'خدا قوت!', 'yaʿṭīk il-ʿāfya'),
    e('أَخيراً.', 'بالاخره.', 'akhīran')),
  ladder('apology', 'دیر به جلسه رسیده‌ای.',
    '«أَعْتَذِر» فصیح، «آسِف» روزمره و «مَعْلِيش» خودمانیِ عراقی است. «شْتِسَوّي» (می‌خوای چیکار کنی) عذرخواهی را به طلبکاری بدل می‌کند.',
    e('أَرْجُو تِكْبَلُون اعْتِذاري عَن التَّأخير.', 'خواهش می‌کنم عذرخواهی مرا برای تأخیر بپذیرید.', 'arjū tikbalūn iʿtidhārī ʿan it-taʾkhīr'),
    e('أَعْتَذِر كُلِش، تْأَخَّرْت.', 'خیلی عذر می‌خوام، دیر کردم.', 'aʿtadhir kullish, taʾakhkhart'),
    e('آسِف، تْأَخَّرْت.', 'ببخشید، دیر کردم.', 'āsif, taʾakhkhart'),
    e('مَعْلِيش، تْأَخَّرْت.', 'ببخشید، دیر کردم.', 'maʿlēsh, taʾakhkhart'),
    e('تْأَخَّرْت، شْتِسَوّي؟', 'دیر کردم، می‌خوای چیکار کنی؟', 'taʾakhkhart, shtisawwi')),
  ladder('disagreement', 'صورت‌حساب رستوران اشتباه است.',
    '«أَظُنّ» و «لَو سَمَحْت» مخالفت را نرم می‌کنند. «غَشّيتني» اتهام است و راهِ حل را می‌بندد.',
    e('أَتْسَاءَل إِذا كان اكو خَطَا صَغير بِهاي الْفاتُورة.', 'گمان می‌کنم شاید خطای کوچکی در این صورت‌حساب باشد.', 'atasaʾal idhā kān aku khaṭa ṣaghīr bihāy il-fātūra'),
    e('لَو سَمَحْت، أَظُنّ اكو خَطَا بِالْفاتُورة.', 'ببخشید، فکر می‌کنم صورت‌حساب خطایی دارد.', 'law samaḥt, aẓunn aku khaṭa bil-fātūra'),
    e('هاي الْفاتُورة مُو صَحيحة.', 'این صورت‌حساب درست نیست.', 'hāy il-fātūra mū ṣaḥīa'),
    e('شُوف، الْفاتُورة غَلَط.', 'ببین، صورت‌حساب غلطه.', 'shūf, il-fātūra ghalaṭ'),
    e('غَشّيتني. صَحّحها هَسّة.', 'سرم کلاه گذاشتی. همین حالا درستش کن.', 'ghashshētani, ṣaḥiḥha hassa')),
];

export const REGISTER_LADDERS: Record<SentenceLabLanguage, readonly RegisterLadder[]> = {
  en: ENGLISH, ru: RUSSIAN, tr: TURKISH, de: GERMAN, fr: FRENCH, es: SPANISH, ar: ARABIC, iq: IRAQI,
};

// ---------------------------------------------------------------------------
// Imperative catalogue — امری, its polite form, and the prohibition
// ---------------------------------------------------------------------------

const imp = (id: string, command: string, polite: string, negative: string, fa: string, noteFa: string): ImperativeEntry =>
  ({ id, command, polite, negative, fa, noteFa });

export const IMPERATIVES: Record<SentenceLabLanguage, readonly ImperativeEntry[]> = {
  en: [
    imp('sit', 'Sit down.', 'Please sit down.', "Don't sit down.", 'بنشین.', 'انگلیسی فعلِ فرمان را بدون فاعل و در شکلِ پایه می‌آورد؛ منفی با «Don’t» پیش از فعل ساخته می‌شود.'),
    imp('wait', 'Wait here.', 'Please wait here.', "Don't wait here.", 'اینجا منتظر بمان.', '«please» جای فعل را عوض نمی‌کند؛ فقط لحن را نرم می‌کند.'),
    imp('open', 'Open the door.', 'Please open the door.', "Don't open the door.", 'در را باز کن.', 'ترتیب «فعل + مفعول» در فرمان ثابت است.'),
    imp('listen', 'Listen carefully.', 'Please listen carefully.', "Don't listen.", 'دقت کن و گوش بده.', 'قید پس از فعل می‌آید و در منفی حذف می‌شود تا فرمان کلی بماند.'),
    imp('write', 'Write here.', 'Please write here.', "Don't write here.", 'اینجا بنویس.', 'منفیِ فرمان همیشه «Don’t + پایه» است، حتی برای سوم‌شخص.'),
  ],
  ru: [
    imp('sit', 'Садитесь.', 'Садитесь, пожалуйста.', 'Не садитесь.', 'بنشینید.', 'روسی دو شکلِ فرمان دارد: «-те» برای «вы» و بدون آن برای «ты». ادب یعنی انتخاب شکلِ درست.'),
    imp('wait', 'Подождите здесь.', 'Подождите здесь, пожалуйста.', 'Не ждите здесь.', 'اینجا منتظر بمانید.', '«пожалуйста» با ویرگول جدا می‌شود.'),
    imp('open', 'Откройте дверь.', 'Откройте дверь, пожалуйста.', 'Не открывайте дверь.', 'در را باز کنید.', 'منفیِ فرمان با «не» + فعلِ ناقص ساخته می‌شود.'),
    imp('listen', 'Слушайте внимательно.', 'Слушайте внимательно, пожалуйста.', 'Не слушайте.', 'دقت کنید و گوش بدهید.', 'وجه فعل در منفیِ فرمان عوض می‌شود؛ این نکتهٔ اصلی روسی است.'),
    imp('write', 'Пишите здесь.', 'Пишите здесь, пожалуйста.', 'Не пишите здесь.', 'اینجا بنویسید.', '«пишите» شکلِ محترمانه و «пиши» شکلِ خودمانی است.'),
  ],
  tr: [
    imp('sit', 'Oturun.', 'Oturun lütfen.', 'Oturmayın.', 'بنشینید.', 'فرمانِ محترمانه با «-ın/-in/-un/-ün» و خودمانی بدون پسوند ساخته می‌شود.'),
    imp('wait', 'Burada bekleyin.', 'Burada bekleyin lütfen.', 'Burada beklemeyin.', 'اینجا منتظر بمانید.', 'منفیِ فرمان با «-ma/-me» پیش از پسوندِ شخص ساخته می‌شود.'),
    imp('open', 'Kapıyı açın.', 'Kapıyı açın lütfen.', 'Kapıyı açmayın.', 'در را باز کنید.', '«açın» محترمانه، «aç» خودمانی؛ «lütfen» صرف را عوض نمی‌کند.'),
    imp('listen', 'Dikkatli dinleyin.', 'Dikkatli dinleyin lütfen.', 'Dinlemeyin.', 'دقت کنید و گوش بدهید.', 'منفی: dinle + me + yin ← dinlemeyin.'),
    imp('write', 'Buraya yazın.', 'Buraya yazın lütfen.', 'Buraya yazmayın.', 'اینجا بنویسید.', 'هماهنگیِ واکه‌ای پسوند را تعیین می‌کند: yaz → yazın، otur → oturun.'),
  ],
  de: [
    imp('sit', 'Setzen Sie sich.', 'Setzen Sie sich bitte.', 'Setzen Sie sich nicht.', 'بنشینید.', 'فرمانِ رسمیِ آلمانی «فعل + Sie + sich» است؛ ضمیر حذف نمی‌شود.'),
    imp('wait', 'Warten Sie hier.', 'Warten Sie bitte hier.', 'Warten Sie hier nicht.', 'اینجا منتظر بمانید.', '«bitte» معمولاً پس از ضمیر می‌آید.'),
    imp('open', 'Öffnen Sie die Tür.', 'Öffnen Sie bitte die Tür.', 'Öffnen Sie die Tür nicht.', 'در را باز کنید.', '«nicht» در فرمانِ رسمی پیش از مفعول یا در پایان می‌آید.'),
    imp('listen', 'Hören Sie genau zu.', 'Hören Sie bitte genau zu.', 'Hören Sie nicht zu.', 'دقت کنید و گوش بدهید.', 'فعلِ جدایی‌پذیر «zuhören» در فرمان دو تکه می‌شود: hören … zu.'),
    imp('write', 'Schreiben Sie hier.', 'Schreiben Sie bitte hier.', 'Schreiben Sie hier nicht.', 'اینجا بنویسید.', 'شکلِ خودمانی «Schreib hier» است و «Sie» را حذف می‌کند.'),
  ],
  fr: [
    imp('sit', 'Asseyez-vous.', 'Asseyez-vous, s’il vous plaît.', 'Ne vous asseyez pas.', 'بنشینید.', 'فرمانِ رسمی با «-ez» و ضمیرِ بازگردان پس از فعل ساخته می‌شود.'),
    imp('wait', 'Attendez ici.', 'Attendez ici, s’il vous plaît.', 'N’attendez pas ici.', 'اینجا منتظر بمانید.', 'در منفی، «ne … pas» دور فعل می‌آید و «ne» پیش از واکه به «n’» کوتاه می‌شود.'),
    imp('open', 'Ouvrez la porte.', 'Ouvrez la porte, s’il vous plaît.', 'N’ouvrez pas la porte.', 'در را باز کنید.', '«Ouvrez» محترمانه و «Ouvre» خودمانی است.'),
    imp('listen', 'Écoutez attentivement.', 'Écoutez attentivement, s’il vous plaît.', 'N’écoutez pas.', 'دقت کنید و گوش بدهید.', 'قیدِ «-ment» پس از فعل می‌آید.'),
    imp('write', 'Écrivez ici.', 'Écrivez ici, s’il vous plaît.', 'N’écrivez pas ici.', 'اینجا بنویسید.', 'در منفیِ فرمان، ضمیرِ بازگردان پیش از فعل برمی‌گردد: «Ne vous asseyez pas».'),
  ],
  es: [
    imp('sit', 'Siéntese.', 'Siéntese, por favor.', 'No se siente.', 'بنشینید.', 'فرمانِ «usted» از وجهِ التزامی ساخته می‌شود و ضمیر به پایانِ فعل مثبت می‌چسبد.'),
    imp('wait', 'Espere aquí.', 'Espere aquí, por favor.', 'No espere aquí.', 'اینجا منتظر بمانید.', 'در منفی، ضمیر از پایان جدا و پیش از فعل می‌آید.'),
    imp('open', 'Abra la puerta.', 'Abra la puerta, por favor.', 'No abra la puerta.', 'در را باز کنید.', '«Abra» برای usted و «Abre» برای tú است.'),
    imp('listen', 'Escuche con atención.', 'Escuche con atención, por favor.', 'No escuche.', 'دقت کنید و گوش بدهید.', 'منفیِ فرمان با «no» + التزامی ساخته می‌شود، نه با شکلِ مثبت.'),
    imp('write', 'Escriba aquí.', 'Escriba aquí, por favor.', 'No escriba aquí.', 'اینجا بنویسید.', 'تغییرِ واکه در التزامی: escribir → escriba.'),
  ],
  ar: [
    imp('sit', 'اِجْلِسْ.', 'اِجْلِسْ مِنْ فَضْلِك.', 'لَا تَجْلِسْ.', 'بنشین.', 'فرمانِ فصیح از فعلِ ثلاثی با سکونِ پایان ساخته می‌شود؛ منفی با «لَا» + فعلِ مجزوم.'),
    imp('wait', 'اِنْتَظِرْ هُنَا.', 'اِنْتَظِرْ هُنَا مِنْ فَضْلِك.', 'لَا تَنْتَظِرْ هُنَا.', 'اینجا منتظر بمان.', '«مِنْ فَضْلِك» نشانگرِ ادبِ فصیح است و با جنسِ مخاطب هماهنگ می‌شود.'),
    imp('open', 'اِفْتَحِ الْبَابَ.', 'اِفْتَحِ الْبَابَ مِنْ فَضْلِك.', 'لَا تَفْتَحِ الْبَابَ.', 'در را باز کن.', 'کسرهٔ پایانِ «اِفْتَحِ» برای پرهیز از التقای ساکنین است.'),
    imp('listen', 'اِسْمَعْ جَيِّدًا.', 'اِسْمَعْ جَيِّدًا مِنْ فَضْلِك.', 'لَا تَسْمَعْ.', 'خوب گوش بده.', 'منفیِ فرمان فعل را از امر به مضارعِ مجزوم می‌برد: اِسْمَعْ ← لَا تَسْمَعْ.'),
    imp('write', 'اُكْتُبْ هُنَا.', 'اُكْتُبْ هُنَا مِنْ فَضْلِك.', 'لَا تَكْتُبْ هُنَا.', 'اینجا بنویس.', 'همین سه‌گانه در عامی هم می‌آید: اُكْتُب / لو سمحت / لا تِكْتُب.'),
  ],
  iq: [
    imp('sit', 'اُكْعُد.', 'اُكْعُد لَو سَمَحْت.', 'لا تُكْعُد.', 'بشین.', 'عراقی «كْعُد» را برای نشستن به‌کار می‌برد، نه «اِجْلِس»ِ فصیح.'),
    imp('wait', 'انْتَظِر هِنا.', 'انْتَظِر هِنا لَو سَمَحْت.', 'لا تِنْتَظِر هِنا.', 'اینجا منتظر بمون.', '«هِنا» شکلِ عراقیِ «هُنَا» است.'),
    imp('open', 'اِفْتَح الباب.', 'اِفْتَح الباب لَو سَمَحْت.', 'لا تِفْتَح الباب.', 'در رو باز کن.', '«لَو سَمَحْت» رایج‌ترین نشانگرِ ادبِ عراقی است.'),
    imp('listen', 'اِسْمَع زِين.', 'اِسْمَع زِين لَو سَمَحْت.', 'لا تِسْمَع.', 'خوب گوش بده.', '«زِين» یعنی «خوب» و جای «جَيِّدًا»ِ فصیح را می‌گیرد.'),
    imp('write', 'اِكْتُب هِنا.', 'اِكْتُب هِنا لَو سَمَحْت.', 'لا تِكْتُب هِنا.', 'اینجا بنویس.', 'منفی با «لا» + مضارعِ بی‌«بـ» ساخته می‌شود: تِكْتُب، نه بْتِكْتُب.'),
  ],
};

// ---------------------------------------------------------------------------
// Register drills
// ---------------------------------------------------------------------------

function pick<T>(items: readonly T[], rng: () => number): T {
  return items[Math.floor(rng() * items.length)]!;
}

function options4(correct: string, distractors: readonly string[], rng: () => number): { options: string[]; correctIndex: number } | null {
  const seen = new Set<string>();
  const unique = [correct, ...distractors].filter(value => {
    if (!value || seen.has(value)) return false;
    seen.add(value);
    return true;
  });
  if (unique.length < 2) return null;
  const options = [...unique.slice(0, 4)];
  for (let i = options.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [options[i], options[j]] = [options[j]!, options[i]!];
  }
  return { options, correctIndex: options.indexOf(correct) };
}

/**
 * Three drill families over the same ladder:
 *  · repair    — the blunt rung is shown and must be turned into the polite rung;
 *  · situation — a formal/casual scene decides which rung fits;
 *  · compare   — which of two rungs is more deferential.
 *
 * The blunt text is only ever a PROMPT or a wrong option, never the answer.
 */
export function registerDrills(language: SentenceLabLanguage, limit = 12, seed = 23): LabDrill[] {
  const ladders = REGISTER_LADDERS[language] ?? [];
  const out: LabDrill[] = [];
  const rng = labRng(seed);
  if (!ladders.length) return out;
  const order = [...ladders].sort(() => rng() - 0.5);
  let index = 0;
  while (out.length < limit && index < order.length * 3) {
    const current = order[index % order.length]!;
    // Cycle the FAMILY on the outer loop and the ladder on the inner one. `index % 3` against
    // six ladders shares a factor of 3, so it would only ever reach two of the six scenes.
    const family = Math.floor(index / order.length) % 3;
    const { rungs, act, situationFa, noteFa } = current;
    if (family === 0) {
      const built = options4(rungs.polite.text, [rungs.ceremonial.text, rungs.neutral.text, rungs.casual.text], rng);
      if (built) {
        out.push({
          axis: 'register', kind: 'repair', id: `repair-${language}-${act}`, act, rung: 'polite',
          promptFa: `این جمله بی‌ادبانه است: «${rungs.blunt.text}» — در همین موقعیت، مودبانه‌اش کدام است؟`,
          options: built.options, correctIndex: built.correctIndex,
          explanationFa: `«${rungs.polite.text}» یعنی «${rungs.polite.fa}». ${noteFa}`,
          situationFa,
        });
      }
    } else if (family === 1) {
      const formalScene = rng() < 0.5;
      const correct = formalScene ? rungs.ceremonial.text : rungs.casual.text;
      const sceneFa = formalScene
        ? `${situationFa} این بار با یک مقام رسمی یا کسی که اصلاً نمی‌شناسی طرفی.`
        : `${situationFa} این بار با دوست نزدیکت طرفی.`;
      const built = options4(correct, [rungs.blunt.text, formalScene ? rungs.casual.text : rungs.ceremonial.text, rungs.neutral.text], rng);
      if (built) {
        out.push({
          axis: 'register', kind: 'situation', id: `situation-${language}-${act}-${formalScene ? 'f' : 'c'}`, act,
          rung: formalScene ? 'ceremonial' : 'casual',
          promptFa: `${sceneFa} کدام گزینه برای این موقعیت مناسب است؟`,
          options: built.options, correctIndex: built.correctIndex,
          explanationFa: `${REGISTER_FA[formalScene ? 'ceremonial' : 'casual']}: ${REGISTER_HINT_FA[formalScene ? 'ceremonial' : 'casual']} ${noteFa}`,
          situationFa: sceneFa,
        });
      }
    } else {
      const pair: [RegisterRung, RegisterRung] = pick([['ceremonial', 'neutral'], ['polite', 'casual'], ['neutral', 'blunt'], ['polite', 'blunt']] as const, rng);
      const [higher, lower] = pair;
      const built = options4(rungs[higher].text, [rungs[lower].text], rng);
      if (built) {
        out.push({
          axis: 'register', kind: 'compare', id: `compare-${language}-${act}-${higher}`, act, rung: higher,
          promptFa: `کدام‌یک مودبانه‌تر است؟ (${SPEECH_ACT_FA[act]})`,
          options: built.options, correctIndex: built.correctIndex,
          explanationFa: `«${rungs[higher].text}» ${REGISTER_FA[higher]} است و «${rungs[lower].text}» ${REGISTER_FA[lower]}. ${REGISTER_HINT_FA[higher]}`,
          situationFa,
        });
      }
    }
    index += 1;
  }
  return out;
}

/** Imperative drills: name the command, soften it, or turn it into a prohibition. */
export function imperativeDrills(language: SentenceLabLanguage, limit = 8, seed = 29): LabDrill[] {
  const entries = IMPERATIVES[language] ?? [];
  const out: LabDrill[] = [];
  const rng = labRng(seed);
  let index = 0;
  while (out.length < limit && entries.length && index < entries.length * 3) {
    const entry = entries[index % entries.length]!;
    // Same outer-family / inner-entry cycle, so every command is drilled in every family.
    const family = Math.floor(index / entries.length) % 3;
    if (family === 0) {
      const built = options4(entry.command, [entry.polite, entry.negative, `${entry.command}?`], rng);
      if (built) out.push({
        axis: 'mood', kind: 'identify', id: `imp-cmd-${language}-${entry.id}`,
        item: { id: `imp-${entry.id}`, lessonId: 'imperative', lessonTitle: 'جملهٔ امری', levelId: 0, text: entry.command, fa: entry.fa, vocabulary: [], analysis: { mood: 'imperative', polarity: 'affirmative', courteous: false, address: 'none', aggressive: false } },
        promptFa: `«${entry.fa}» — شکلِ امریِ ساده کدام است؟`,
        options: built.options, correctIndex: built.correctIndex, explanationFa: entry.noteFa,
      });
    } else if (family === 1) {
      const built = options4(entry.polite, [entry.command, entry.negative], rng);
      if (built) out.push({
        axis: 'mood', kind: 'identify', id: `imp-pol-${language}-${entry.id}`,
        item: { id: `imp-${entry.id}`, lessonId: 'imperative', lessonTitle: 'جملهٔ امری', levelId: 0, text: entry.command, fa: entry.fa, vocabulary: [], analysis: { mood: 'imperative', polarity: 'affirmative', courteous: false, address: 'none', aggressive: false } },
        promptFa: `همین فرمان را مودبانه بگو: «${entry.command}»`,
        options: built.options, correctIndex: built.correctIndex, explanationFa: entry.noteFa,
      });
    } else {
      const built = options4(entry.negative, [entry.command, entry.polite], rng);
      if (built) out.push({
        axis: 'mood', kind: 'identify', id: `imp-neg-${language}-${entry.id}`,
        item: { id: `imp-${entry.id}`, lessonId: 'imperative', lessonTitle: 'جملهٔ امری', levelId: 0, text: entry.command, fa: entry.fa, vocabulary: [], analysis: { mood: 'imperative', polarity: 'affirmative', courteous: false, address: 'none', aggressive: false } },
        promptFa: `منهیِ همین فرمان (نهی = امرِ منفی) کدام است؟ «${entry.command}»`,
        options: built.options, correctIndex: built.correctIndex, explanationFa: entry.noteFa,
      });
    }
    index += 1;
  }
  return out;
}
