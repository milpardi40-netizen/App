import type { SharedLanguage } from './sharedLevel';

/**
 * «بررسی محلی» — an on-device correction engine for the conversation room.
 *
 * No network, no paid model: the learner's sentence is checked against four
 * honest layers, and every mark carries a Persian reason.
 *
 *   1. script and mechanics  — wrong alphabet, spacing, repeats, punctuation;
 *   2. authored error rules  — the mistakes learners of this language actually make;
 *   3. level vocabulary      — a near neighbour means a typo (red, with a fix),
 *                              an unknown word only means «outside this level» (amber);
 *   4. the lesson model      — in a guided room the model sentence's own words are
 *                              always allowed, so a correct answer is never punished.
 *
 * It deliberately does NOT claim to catch every possible mistake: an unknown
 * word is a warning, never an error, unless a rule or a spelling neighbour proves
 * otherwise.
 */

export type CorrectionState = 'ok' | 'error' | 'warn';

export interface CorrectionToken {
  text: string;
  /** True for the separators between words, so the sentence can be rebuilt exactly. */
  separator?: boolean;
  state: CorrectionState;
  suggestion?: string;
  reasonFa?: string;
  ruleId?: string;
  /**
   * This word disappears when the definite fixes are applied: it is either the
   * tail of a replaced phrase («am agree» → «agree») or a repeated word. The
   * renderer still shows it in red — only «اصلاح و ارسال دوباره» removes it.
   */
  drop?: boolean;
}

export interface CorrectionIssue {
  ruleId: string;
  titleFa: string;
  detailFa: string;
  severity: 'error' | 'warn';
  word?: string;
  suggestion?: string;
}

export interface CorrectionResult {
  tokens: CorrectionToken[];
  issues: CorrectionIssue[];
  errorCount: number;
  warnCount: number;
  /** Writing quality only (0–100); conversation scoring lives in the room. */
  quality: number;
  words: number;
  checkedLocally: true;
}

export interface CorrectionContext {
  language: SharedLanguage;
  /** Lower-cased words taught up to the agreed level. */
  vocabulary: ReadonlySet<string>;
  /** Guided rooms pass the mission's model sentence; its words are always allowed. */
  model?: string | null;
  /** Minimum words for a complete turn. */
  minWords?: number;
}

interface ErrorRule {
  id: string;
  /** Tested against a lower-cased n-gram of 1–4 words. */
  pattern: RegExp;
  /** Words in the n-gram the rule replaces (0-based); defaults to the whole n-gram. */
  replacement?: string;
  titleFa: string;
  detailFa: string;
  severity?: 'error' | 'warn';
  /** Match the original spelling instead of the lower-cased window (capitalisation rules). */
  raw?: boolean;
}

// ---------------------------------------------------------------------------
// Tokenising
// ---------------------------------------------------------------------------

const WORD_RE = /[\p{L}\p{M}\p{N}'’\-]+/gu;

interface RawToken { text: string; start: number; end: number }

function tokenize(text: string): RawToken[] {
  const out: RawToken[] = [];
  WORD_RE.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = WORD_RE.exec(text))) {
    out.push({ text: match[0], start: match.index, end: match.index + match[0].length });
  }
  return out;
}

const ARABIC_SCRIPT = /[\u0600-\u06FF\u0750-\u077F]/;
const CYRILLIC = /[\u0400-\u04FF]/;
const LATIN = /[A-Za-z\u00C0-\u024F]/;

const SCRIPT_OF: Record<SharedLanguage, RegExp> = {
  en: LATIN, ru: CYRILLIC, tr: LATIN, de: LATIN, fr: LATIN, es: LATIN, iq: ARABIC_SCRIPT,
};

const SCRIPT_NAME_FA: Record<SharedLanguage, string> = {
  en: 'انگلیسی', ru: 'روسی', tr: 'ترکی', de: 'آلمانی', fr: 'فرانسوی', es: 'اسپانیایی', iq: 'عربی',
};

/** Persian-only letters inside an Iraqi answer: the keyboard, not the grammar. */
const PERSIAN_LETTERS: Record<string, string> = { 'ی': 'ي', 'ک': 'ك', '۰': '0', '۱': '1', '۲': '2', '۳': '3', '۴': '4', '۵': '5', '۶': '6', '۷': '7', '۸': '8', '۹': '9' };

export const normalizeWord = (value: string): string =>
  value.toLocaleLowerCase().replace(/[’]/g, "'").replace(/\u200c/g, ' ').trim();

// ---------------------------------------------------------------------------
// Authored error rules per language
// ---------------------------------------------------------------------------

const EN_RULES: readonly ErrorRule[] = [
  { id: 'en-i', raw: true, pattern: /^i$/, replacement: 'I', titleFa: 'حرف بزرگ I', detailFa: 'ضمیر «I» همیشه با حرف بزرگ نوشته می‌شود.' },
  { id: 'en-agree', pattern: /^i am agree$/, replacement: 'I agree', titleFa: 'فعل اضافه', detailFa: '«agree» خودش فعل است؛ «am» لازم ندارد.' },
  { id: 'en-age', pattern: /^i have (\d+|twenty|thirty) years$/, replacement: 'I am … years old', titleFa: 'سن گفتن', detailFa: 'در انگلیسی سن با «to be» گفته می‌شود، نه «have».' },
  { id: 'en-third-s', pattern: /^(he|she|it) (don't|dont)$/, replacement: "doesn't", titleFa: 'سوم شخص', detailFa: 'برای he/she/it از «doesn’t» استفاده کن.' },
  { id: 'en-third-have', pattern: /^(he|she|it) have$/, replacement: 'has', titleFa: 'سوم شخص', detailFa: 'برای he/she/it شکل «has» درست است.' },
  { id: 'en-be', pattern: /^(i) are$/, replacement: 'I am', titleFa: 'فعل to be', detailFa: 'با «I» شکل «am» می‌آید.' },
  { id: 'en-be-you', pattern: /^(you|we|they) is$/, replacement: 'are', titleFa: 'فعل to be', detailFa: 'با you/we/they شکل «are» می‌آید.' },
  { id: 'en-be-he', pattern: /^(he|she|it) are$/, replacement: 'is', titleFa: 'فعل to be', detailFa: 'با he/she/it شکل «is» می‌آید.' },
  { id: 'en-double-comp', pattern: /^more (better|worse|bigger|smaller|easier|faster)$/, replacement: 'better', titleFa: 'صفت برتر', detailFa: 'صفت برترِ کوتاه خودش «-er» می‌گیرد؛ «more» اضافه است.' },
  { id: 'en-double-sup', pattern: /^most (best|worst|biggest|smallest)$/, replacement: 'best', titleFa: 'صفت عالی', detailFa: '«most» با شکل عالی نمی‌آید.' },
  { id: 'en-discuss', pattern: /^discuss about$/, replacement: 'discuss', titleFa: 'حرف اضافهٔ اضافه', detailFa: '«discuss» بدون «about» می‌آید.' },
  { id: 'en-explain', pattern: /^(explain|say|tell) me$/, replacement: 'explain to me', titleFa: 'حرف اضافه', detailFa: '«explain/say» با «to me» می‌آیند.' },
  { id: 'en-married', pattern: /^married with$/, replacement: 'married to', titleFa: 'حرف اضافه', detailFa: '«married to» درست است.' },
  { id: 'en-depend', pattern: /^depends? of$/, replacement: 'depends on', titleFa: 'حرف اضافه', detailFa: '«depend on» درست است.' },
  { id: 'en-listen', pattern: /^listen music$/, replacement: 'listen to music', titleFa: 'حرف اضافه', detailFa: '«listen to» لازم است.' },
  { id: 'en-uncountable', pattern: /^(informations|advices|furnitures|luggages|equipments)$/, replacement: 'information', titleFa: 'اسم غیرقابل‌شمارش', detailFa: 'این اسم‌ها جمع نمی‌شوند.' },
  { id: 'en-irregular-plural', pattern: /^(childrens|peoples|mans|womans|feet?s)$/, replacement: 'children', titleFa: 'جمع بی‌قاعده', detailFa: 'جمع این واژه‌ها بی‌قاعده است.' },
  { id: 'en-modal-to', pattern: /^(can|must|should|will|would|could) to$/, replacement: 'can', titleFa: 'فعل کمکی', detailFa: 'بعد از فعل کمکی، مصدر بدون «to» می‌آید.' },
  { id: 'en-past-did', pattern: /^(did|didn't|didnt) (went|saw|ate|took|made|came|got)$/, replacement: 'did … go', titleFa: 'گذشتهٔ ساده', detailFa: 'با «did» فعل ساده می‌آید.' },
  { id: 'en-going', pattern: /^i am (go|goes|went)$/, replacement: 'I am going', titleFa: 'حال استمراری', detailFa: 'بعد از «am» شکل «-ing» لازم است.' },
  { id: 'en-home', pattern: /^(go|went|going) to home$/, replacement: 'go home', titleFa: 'حرف اضافهٔ اضافه', detailFa: '«home» با «go» حرف اضافه نمی‌گیرد.' },
  { id: 'en-article-a', pattern: /^a (apple|orange|hour|egg|idea|english|umbrella)$/, replacement: 'an …', titleFa: 'حرف تعریف', detailFa: 'پیش از صدای واکه‌ای «an» می‌آید.' },
  { id: 'en-article-an', pattern: /^an (university|user|european|book|car|house)$/, replacement: 'a …', titleFa: 'حرف تعریف', detailFa: 'پیش از صدای همخوانی «a» می‌آید.' },
  { id: 'en-weekday', pattern: /^(in|at) (monday|tuesday|wednesday|thursday|friday|saturday|sunday)$/, replacement: 'on …', titleFa: 'حرف اضافهٔ زمان', detailFa: 'برای روز هفته «on» می‌آید.' },
  { id: 'en-internet', pattern: /^in internet$/, replacement: 'on the internet', titleFa: 'حرف اضافه', detailFa: '«on the internet» درست است.' },
  { id: 'en-question-order', pattern: /^how (is|are) (it|this|that) called$/, replacement: 'what is it called', titleFa: 'ترتیب سؤال', detailFa: 'در انگلیسی «What is it called?» می‌پرسند.' },
  { id: 'en-what-means', pattern: /^what means$/, replacement: 'what does … mean', titleFa: 'ساختار سؤال', detailFa: 'سؤال با «does … mean» ساخته می‌شود.' },
  { id: 'en-no-verb', pattern: /^i (no|not) (like|want|know|have)$/, replacement: "I don't …", titleFa: 'منفی‌سازی', detailFa: 'منفیِ حال ساده با «don’t» ساخته می‌شود.' },
  { id: 'en-mistake', pattern: /^do a mistake$/, replacement: 'make a mistake', titleFa: 'هم‌آیندی', detailFa: '«make a mistake» درست است.' },
  { id: 'en-question-do', pattern: /^make a question$/, replacement: 'ask a question', titleFa: 'هم‌آیندی', detailFa: '«ask a question» درست است.' },
  { id: 'en-very-thanks', pattern: /^very thanks$/, replacement: 'thanks a lot', titleFa: 'عبارت', detailFa: '«thanks a lot» یا «thank you very much» درست است.' },
];

const RU_RULES: readonly ErrorRule[] = [
  { id: 'ru-ya-est', pattern: /^я есть$/, replacement: 'я', titleFa: 'فعل اضافه', detailFa: 'در جملهٔ حال، «есть» بعد از «я» نمی‌آید.' },
  { id: 'ru-infinitive', pattern: /^(я|ты|он|она|мы|вы|они) (идти|говорить|делать|знать|хотеть|жить)$/, replacement: 'я иду', titleFa: 'صرف فعل', detailFa: 'فعل باید صرف شود، نه مصدر.' },
  { id: 'ru-prep-case', pattern: /^(в|на) (москва|россия|работа|школа|дом|магазин)$/, replacement: 'в Москве', titleFa: 'حالت اسم', detailFa: 'بعد از «в/на» اسم حالت پیشین می‌گیرد.' },
  { id: 'ru-age', pattern: /^мне (\d+) год$/, replacement: 'мне … лет', titleFa: 'سن گفتن', detailFa: 'برای بیشتر عددها «лет» می‌آید.' },
  { id: 'ru-ya-dumayu', pattern: /^я думаю что$/, titleFa: 'نشانه‌گذاری', detailFa: 'پیش از «что» ویرگول لازم است.', severity: 'warn' },
  { id: 'ru-spasibo', pattern: /^спасибо за (\p{L}+)$/u, titleFa: 'حالت اسم', detailFa: 'بعد از «за» معمولاً حالت accusative می‌آید.', severity: 'warn' },
  { id: 'ru-netu', pattern: /^нету$/, replacement: 'нет', titleFa: 'واژهٔ محاوره‌ای', detailFa: 'شکل نوشتاری «нет» است.', severity: 'warn' },
  { id: 'ru-chto-za', pattern: /^как дела ты$/, titleFa: 'ترتیب جمله', detailFa: 'دو جمله را با نقطه یا ویرگول جدا کن.', severity: 'warn' },
];

const TR_RULES: readonly ErrorRule[] = [
  { id: 'tr-ben-var', pattern: /^ben var$/, replacement: 'benim var', titleFa: 'مالکیت', detailFa: 'برای «دارم» شکل «benim var» درست است.' },
  { id: 'tr-ben-yok', pattern: /^ben yok$/, replacement: 'bende yok', titleFa: 'مالکیت', detailFa: 'برای «ندارم» شکل «bende yok» درست است.' },
  { id: 'tr-infinitive', pattern: /^(ben|sen|o|biz|siz|onlar) (gitmek|gelmek|yapmak|istemek|olmak)$/, replacement: 'ben gidiyorum', titleFa: 'صرف فعل', detailFa: 'فعل باید صرف شود، نه مصدر.' },
  { id: 'tr-age', pattern: /^ben (\d+) yaş$/, replacement: '… yaşındayım', titleFa: 'سن گفتن', detailFa: 'سن با «yaşındayım» گفته می‌شود.' },
  { id: 'tr-plural-harmony', pattern: /^(evlar|kitapler|arabalar|okullar)$/, replacement: 'evler', titleFa: 'هماهنگی واکه‌ای', detailFa: 'پسوند جمع باید با واکهٔ واژه هماهنگ باشد.' },
  { id: 'tr-question-particle', pattern: /^(geliyor|gidiyor|oluyor) (misın|misin|musun|müsün)$/, titleFa: 'ذرهٔ پرسش', detailFa: 'شکل ذرهٔ پرسش به واکهٔ پیش از خود بستگی دارد.', severity: 'warn' },
  { id: 'tr-de-da', pattern: /^(bende|sende|evde|okulda) (mi|mı)$/, titleFa: 'نوشتار', detailFa: 'ذرهٔ پرسش جدا نوشته می‌شود.', severity: 'warn' },
  { id: 'tr-cok-guzel', pattern: /^çok güzel bir$/, titleFa: 'جملهٔ ناقص', detailFa: 'بعد از «bir» یک اسم لازم است.', severity: 'warn' },
];

const DE_RULES: readonly ErrorRule[] = [
  { id: 'de-age', pattern: /^ich habe (\d+) jahre$/, replacement: 'ich bin … Jahre alt', titleFa: 'سن گفتن', detailFa: 'سن با «sein … Jahre alt» گفته می‌شود.' },
  { id: 'de-sein-inf', pattern: /^ich bin (gehen|machen|essen|kommen)$/, replacement: 'ich gehe', titleFa: 'فعل اضافه', detailFa: 'در آلمانی «bin» با مصدر نمی‌آید.' },
  { id: 'de-interest', pattern: /^ich interessiere für$/, replacement: 'ich interessiere mich für', titleFa: 'فعل بازتابی', detailFa: '«sich interessieren» ضمیر بازتابی می‌خواهد.' },
  { id: 'de-weil-order', pattern: /^weil ich (bin|habe|kann)$/, titleFa: 'ترتیب جمله', detailFa: 'در جملهٔ «weil» فعل صرف‌شده به پایان می‌رود.', severity: 'warn' },
  { id: 'de-nach-hause', raw: true, pattern: /^ich gehe (zu|nach) hause$/, titleFa: 'حرف بزرگ', detailFa: '«Hause» اسم است و با حرف بزرگ نوشته می‌شود.', severity: 'warn' },
  { id: 'de-article', raw: true, pattern: /^(der|die|das) (mann|frau|kind|haus|schule)$/, titleFa: 'حرف بزرگ اسم', detailFa: 'اسم در آلمانی همیشه با حرف بزرگ آغاز می‌شود.' },
  { id: 'de-moechten', pattern: /^ich möchte zu$/, titleFa: 'حرف اضافهٔ اضافه', detailFa: 'پس از «möchte» مصدر بدون «zu» می‌آید.', severity: 'warn' },
];

const FR_RULES: readonly ErrorRule[] = [
  { id: 'fr-age', pattern: /^je suis (\d+) ans$/, replacement: "j'ai … ans", titleFa: 'سن گفتن', detailFa: 'سن با «avoir» گفته می‌شود.' },
  { id: 'fr-beaucoup', pattern: /^beaucoup des$/, replacement: 'beaucoup de', titleFa: 'حرف اضافه', detailFa: 'بعد از «beaucoup» شکل «de» می‌آید.' },
  { id: 'fr-il-y-a', pattern: /^il y as$/, replacement: 'il y a', titleFa: 'عبارت ثابت', detailFa: 'شکل درست «il y a» است.' },
  { id: 'fr-je-suis-aller', pattern: /^je suis aller$/, replacement: 'je suis allé', titleFa: 'اسم مفعول', detailFa: 'بعد از «suis» اسم مفعول می‌آید، نه مصدر.' },
  { id: 'fr-aller-a', pattern: /^je vais à le$/, replacement: 'je vais au', titleFa: 'ترکیب حرف', detailFa: '«à + le» می‌شود «au».' },
  { id: 'fr-de-le', pattern: /^de le$/, replacement: 'du', titleFa: 'ترکیب حرف', detailFa: '«de + le» می‌شود «du».' },
  { id: 'fr-cest', pattern: /^ces est$/, replacement: "c'est", titleFa: 'نوشتار', detailFa: 'شکل درست «c’est» است.' },
  { id: 'fr-question', pattern: /^est-ce que tu (est|es)$/, titleFa: 'صرف فعل', detailFa: 'با «tu» شکل «es» می‌آید.', severity: 'warn' },
];

const ES_RULES: readonly ErrorRule[] = [
  { id: 'es-age', pattern: /^yo soy (\d+) años$/, replacement: 'tengo … años', titleFa: 'سن گفتن', detailFa: 'سن با «tener» گفته می‌شود.' },
  { id: 'es-acuerdo', pattern: /^soy de acuerdo$/, replacement: 'estoy de acuerdo', titleFa: 'ser/estar', detailFa: '«de acuerdo» با «estar» می‌آید.' },
  { id: 'es-muy-mucho', pattern: /^muy mucho$/, replacement: 'mucho', titleFa: 'قید اضافه', detailFa: '«muy» و «mucho» با هم نمی‌آیند.' },
  { id: 'es-gender', pattern: /^la (problema|día|mapa|planeta)$/, replacement: 'el problema', titleFa: 'جنس اسم', detailFa: 'این اسم‌ها مذکر هستند.' },
  { id: 'es-a-el', pattern: /^a el$/, replacement: 'al', titleFa: 'ترکیب حرف', detailFa: '«a + el» می‌شود «al».' },
  { id: 'es-de-el', pattern: /^de el$/, replacement: 'del', titleFa: 'ترکیب حرف', detailFa: '«de + el» می‌شود «del».' },
  { id: 'es-gustar', pattern: /^yo gusto$/, replacement: 'me gusta', titleFa: 'ساختار gustar', detailFa: '«gustar» با ضمیر «me» می‌آید.' },
  { id: 'es-question-open', pattern: /^¿$/, titleFa: 'نشانهٔ پرسش', detailFa: 'جملهٔ پرسشی با «¿» باز می‌شود.', severity: 'warn' },
];

const IQ_RULES: readonly ErrorRule[] = [
  { id: 'iq-persian-ye', pattern: /^[\p{L}]*ی[\p{L}]*$/u, titleFa: 'حرف فارسی', detailFa: 'در نوشتار عراقی «ي» به‌کار می‌رود، نه «ی».', severity: 'warn' },
  { id: 'iq-persian-kaf', pattern: /^[\p{L}]*ک[\p{L}]*$/u, titleFa: 'حرف فارسی', detailFa: 'در نوشتار عراقی «ك» به‌کار می‌رود، نه «ک».', severity: 'warn' },
  { id: 'iq-ana-areed', pattern: /^اني اريد ان$/, titleFa: 'ساختار', detailFa: 'بعد از «اريد» فعل مستقیم می‌آید.', severity: 'warn' },
  { id: 'iq-shlon', pattern: /^شلون انت$/, titleFa: 'عبارت', detailFa: 'شکل رایج «شلونك؟» است.', severity: 'warn' },
];

const RULES: Record<SharedLanguage, readonly ErrorRule[]> = {
  en: EN_RULES, ru: RU_RULES, tr: TR_RULES, de: DE_RULES, fr: FR_RULES, es: ES_RULES, iq: IQ_RULES,
};

// ---------------------------------------------------------------------------
// Spelling neighbours
// ---------------------------------------------------------------------------

/** Bounded edit distance; returns `limit + 1` as soon as it is exceeded. */
export function editDistance(a: string, b: string, limit = 2): number {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > limit) return limit + 1;
  const previous = new Array<number>(b.length + 1);
  const current = new Array<number>(b.length + 1);
  for (let j = 0; j <= b.length; j += 1) previous[j] = j;
  for (let i = 1; i <= a.length; i += 1) {
    current[0] = i;
    let rowMin = current[0];
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      current[j] = Math.min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + cost);
      if (current[j] < rowMin) rowMin = current[j];
    }
    if (rowMin > limit) return limit + 1;
    for (let j = 0; j <= b.length; j += 1) previous[j] = current[j];
  }
  return previous[b.length];
}

interface VocabularyIndex {
  words: ReadonlySet<string>;
  byShape: Map<string, string[]>;
}

const indexCache = new WeakMap<ReadonlySet<string>, VocabularyIndex>();

function indexOfVocabulary(words: ReadonlySet<string>): VocabularyIndex {
  const cached = indexCache.get(words);
  if (cached) return cached;
  const byShape = new Map<string, string[]>();
  for (const word of words) {
    if (word.length < 3) continue;
    const key = `${word[0]}:${word.length}`;
    const bucket = byShape.get(key);
    if (bucket) bucket.push(word);
    else byShape.set(key, [word]);
  }
  const index = { words, byShape };
  indexCache.set(words, index);
  return index;
}

/** Closest taught word, or null. One edit is a typo; two edits is only a hint. */
function nearestWord(word: string, index: VocabularyIndex): { word: string; distance: number } | null {
  if (word.length < 4) return null;
  let best: { word: string; distance: number } | null = null;
  for (const delta of [0, -1, 1]) {
    const bucket = index.byShape.get(`${word[0]}:${word.length + delta}`);
    if (!bucket) continue;
    for (const candidate of bucket) {
      const distance = editDistance(word, candidate, 2);
      if (distance <= 2 && (!best || distance < best.distance)) best = { word: candidate, distance };
      if (best?.distance === 1) return best;
    }
  }
  return best;
}

// ---------------------------------------------------------------------------
// The check
// ---------------------------------------------------------------------------

const isNumber = (value: string) => /^[\p{N}\d.,:]+$/u.test(value);

export function checkAnswer(text: string, context: CorrectionContext): CorrectionResult {
  const raw = text ?? '';
  const words = tokenize(raw);
  const index = indexOfVocabulary(context.vocabulary);
  const modelWords = new Set(tokenize(context.model ?? '').map(token => normalizeWord(token.text)));
  const rules = RULES[context.language] ?? [];
  const script = SCRIPT_OF[context.language];
  const tokens: CorrectionToken[] = [];
  const issues: CorrectionIssue[] = [];
  const marks = new Map<number, CorrectionToken>();
  const seenRules = new Set<string>();

  const pushIssue = (issue: CorrectionIssue) => {
    const key = `${issue.ruleId}:${issue.word ?? ''}`;
    if (seenRules.has(key)) return;
    seenRules.add(key);
    issues.push(issue);
  };

  // Rebuild the sentence with its separators so nothing is lost in rendering.
  let cursor = 0;
  const wordTokens: CorrectionToken[] = [];
  words.forEach((token, position) => {
    if (token.start > cursor) {
      tokens.push({ text: raw.slice(cursor, token.start), separator: true, state: 'ok' });
    }
    const placeholder: CorrectionToken = { text: token.text, state: 'ok' };
    wordTokens.push(placeholder);
    tokens.push(placeholder);
    cursor = token.end;
    void position;
  });
  if (cursor < raw.length) tokens.push({ text: raw.slice(cursor), separator: true, state: 'ok' });

  const normalized = wordTokens.map(token => normalizeWord(token.text));

  // 1. authored rules over 1–4-word windows
  for (let size = 4; size >= 1; size -= 1) {
    for (let start = 0; start + size <= normalized.length; start += 1) {
      const window = normalized.slice(start, start + size).join(' ');
      const rawWindow = wordTokens.slice(start, start + size).map(token => token.text).join(' ');
      for (const rule of rules) {
        if (!rule.pattern.test(rule.raw ? rawWindow : window)) continue;
        const severity = rule.severity ?? 'error';
        for (let offset = 0; offset < size; offset += 1) {
          const position = start + offset;
          if (marks.has(position)) continue;
          const mark: CorrectionToken = {
            ...wordTokens[position],
            state: severity,
            reasonFa: rule.detailFa,
            ruleId: rule.id,
            ...(offset === 0 && rule.replacement ? { suggestion: rule.replacement } : {}),
            ...(offset > 0 && rule.replacement ? { drop: true } : {}),
          };
          marks.set(position, mark);
        }
        pushIssue({
          ruleId: rule.id,
          titleFa: rule.titleFa,
          detailFa: rule.detailFa,
          severity,
          word: window,
          ...(rule.replacement ? { suggestion: rule.replacement } : {}),
        });
        break;
      }
    }
  }

  // 2. script, spelling and mechanics per word
  wordTokens.forEach((token, position) => {
    if (marks.has(position)) return;
    const value = token.text;
    const lower = normalized[position];
    if (isNumber(value)) return;

    if (!script.test(value)) {
      const mark: CorrectionToken = { ...token, state: 'error', reasonFa: `این واژه به خط ${SCRIPT_NAME_FA[context.language]} نیست.`, ruleId: 'script' };
      marks.set(position, mark);
      pushIssue({ ruleId: 'script', titleFa: 'خط اشتباه', detailFa: `پاسخ را به ${SCRIPT_NAME_FA[context.language]} بنویس.`, severity: 'error', word: value });
      return;
    }

    if (context.language === 'iq') {
      const fixed = [...value].map(char => PERSIAN_LETTERS[char] ?? char).join('');
      if (fixed !== value) {
        marks.set(position, { ...token, state: 'warn', suggestion: fixed, reasonFa: 'نویسهٔ فارسی در نوشتار عراقی.', ruleId: 'iq-script' });
        pushIssue({ ruleId: 'iq-script', titleFa: 'نویسهٔ فارسی', detailFa: 'کیبورد عربی، «ي» و «ك» می‌نویسد.', severity: 'warn', word: value, suggestion: fixed });
        return;
      }
    }

    if (index.words.has(lower) || modelWords.has(lower)) return;

    // A capitalised word inside the sentence is usually a name, not a mistake.
    const sentenceStart = position === 0 || /[.!?؟]$/.test(wordTokens[position - 1]?.text ?? '');
    if (context.language !== 'iq' && /^[A-Z\u00C0-\u024F\u0400-\u04FF]/.test(value) && !sentenceStart) return;

    const neighbour = nearestWord(lower, index);
    if (neighbour && neighbour.distance === 1) {
      marks.set(position, { ...token, state: 'error', suggestion: neighbour.word, reasonFa: 'احتمالاً غلط املایی است.', ruleId: 'spelling' });
      pushIssue({ ruleId: 'spelling', titleFa: 'املا', detailFa: `«${value}» در واژه‌های این سطح نیست.`, severity: 'error', word: value, suggestion: neighbour.word });
      return;
    }
    if (neighbour && neighbour.distance === 2) {
      marks.set(position, { ...token, state: 'warn', suggestion: neighbour.word, reasonFa: 'شاید منظورت این واژه بوده باشد.', ruleId: 'spelling-hint' });
      pushIssue({ ruleId: 'spelling-hint', titleFa: 'واژهٔ نزدیک', detailFa: `«${value}» شبیه «${neighbour.word}» است.`, severity: 'warn', word: value, suggestion: neighbour.word });
      return;
    }
    marks.set(position, { ...token, state: 'warn', reasonFa: 'خارج از واژه‌های آموخته‌شدهٔ این سطح.', ruleId: 'outside-level' });
    pushIssue({ ruleId: 'outside-level', titleFa: 'واژهٔ خارج از سطح', detailFa: `«${value}» در درس‌های این سطح نیست؛ ممکن است درست باشد.`, severity: 'warn', word: value });
  });

  // 3. repeats and end punctuation
  for (let position = 1; position < normalized.length; position += 1) {
    if (normalized[position] !== normalized[position - 1] || normalized[position].length < 2) continue;
    if (marks.has(position)) continue;
    marks.set(position, { ...wordTokens[position], state: 'error', drop: true, reasonFa: 'واژهٔ تکراری.', ruleId: 'repeat' });
    pushIssue({ ruleId: 'repeat', titleFa: 'تکرار واژه', detailFa: `«${wordTokens[position].text}» دو بار پشت سر هم آمده است.`, severity: 'error', word: wordTokens[position].text });
  }
  const trimmed = raw.trim();
  if (trimmed && !/[.!?؟…»"']$/.test(trimmed)) {
    pushIssue({ ruleId: 'punctuation', titleFa: 'نشانهٔ پایان', detailFa: 'جمله را با نقطه یا علامت پرسش تمام کن.', severity: 'warn' });
  }
  if (context.language === 'es' && /\?\s*$/.test(trimmed) && !trimmed.includes('¿')) {
    pushIssue({ ruleId: 'es-open-question', titleFa: 'علامت پرسش', detailFa: 'در اسپانیایی جملهٔ پرسشی با «¿» باز می‌شود.', severity: 'warn' });
  }

  // Apply the marks to the render tokens.
  wordTokens.forEach((token, position) => {
    const mark = marks.get(position);
    if (!mark) return;
    token.state = mark.state;
    if (mark.suggestion) token.suggestion = mark.suggestion;
    if (mark.reasonFa) token.reasonFa = mark.reasonFa;
    if (mark.ruleId) token.ruleId = mark.ruleId;
    if (mark.drop) token.drop = true;
  });

  const errorCount = issues.filter(issue => issue.severity === 'error').length;
  const warnCount = issues.filter(issue => issue.severity === 'warn').length;
  const minWords = context.minWords ?? 0;
  const shortBy = Math.max(0, minWords - wordTokens.length);
  const quality = Math.max(0, Math.min(100, 100 - errorCount * 12 - warnCount * 4 - shortBy * 6));

  return { tokens, issues, errorCount, warnCount, quality, words: wordTokens.length, checkedLocally: true };
}

/** Plain text of a checked sentence (used by tests and the transcript preview). */
export const correctionText = (result: CorrectionResult): string => result.tokens.map(token => token.text).join('');

/**
 * The sentence with only the *definite* fixes applied.
 *
 * Amber tokens are never rewritten: the engine is not sure about them, so the
 * learner keeps their own word. Separators are preserved so the result reads
 * like the original sentence, not like a token dump.
 */
export function applySuggestions(result: CorrectionResult): string {
  const out: string[] = [];
  let pendingSeparator = '';
  for (const token of result.tokens) {
    if (token.separator) {
      pendingSeparator += token.text;
      continue;
    }
    // A removed word takes the space in front of it with it.
    if (token.drop) {
      pendingSeparator = '';
      continue;
    }
    out.push(pendingSeparator);
    pendingSeparator = '';
    out.push(token.state === 'error' && token.suggestion ? token.suggestion : token.text);
  }
  out.push(pendingSeparator);
  return out.join('');
}

/** True when applying the fixes would actually change the sentence. */
export const hasApplicableFix = (result: CorrectionResult): boolean =>
  applySuggestions(result) !== correctionText(result);


// ---------------------------------------------------------------------------
// Free-mode conversation score
// ---------------------------------------------------------------------------

export interface FreeTurnScore {
  score: number;
  length: number;
  interaction: number;
  variety: number;
  quality: number;
  positiveFa: string;
  nextFa: string;
}

const contentWords = (value: string) => tokenize(value).map(token => normalizeWord(token.text)).filter(word => word.length > 2);

/**
 * A free conversation has no mission sentence to compare with, so the score
 * rewards a real contribution: enough words, a link to the partner, and clean
 * writing. It never invents a pronunciation number for a typed answer.
 */
export function scoreFreeTurn(
  text: string,
  correction: CorrectionResult,
  options: { partnerText?: string | null; minWords?: number } = {},
): FreeTurnScore {
  const words = contentWords(text);
  const unique = new Set(words);
  const target = Math.max(4, options.minWords ?? 5);
  const length = Math.max(0, Math.min(100, Math.round((words.length / target) * 100)));
  const asks = /[?؟]/.test(text);
  const partnerWords = new Set(contentWords(options.partnerText ?? ''));
  const followsPartner = words.some(word => partnerWords.has(word));
  const interaction = Math.max(0, Math.min(100, (asks ? 45 : 0) + (followsPartner ? 35 : 0) + (words.length >= target ? 20 : 0)));
  const variety = words.length ? Math.round((unique.size / words.length) * 100) : 0;
  const quality = correction.quality;
  const score = Math.round(length * 0.3 + interaction * 0.35 + quality * 0.35);
  const positiveFa = interaction >= 65
    ? 'پاسخ، گفت‌وگو را واقعاً جلو برد.'
    : length >= 70
      ? 'پاسخ کامل و کافی بود.'
      : quality >= 90
        ? 'جملهٔ تمیز و بی‌خطایی نوشتی.'
        : 'تلاش کردی پاسخ مرتبط بدهی.';
  const nextFa = correction.errorCount > 0
    ? 'واژه‌های قرمز را با پیشنهاد زیرشان عوض کن.'
    : !asks
      ? 'در پایان پاسخ، یک سؤال کوتاه از هم‌صحبت بپرس.'
      : !followsPartner && options.partnerText
        ? 'به گفتهٔ هم‌صحبت وصل شو؛ یک واژه از پاسخ او را بردار.'
        : length < 70
          ? 'یک جزئیات یا دلیل تازه به جمله اضافه کن.'
          : 'همین روند را ادامه بده.';
  return { score, length, interaction, variety, quality, positiveFa, nextFa };
}
