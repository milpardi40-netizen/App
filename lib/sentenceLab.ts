/**
 * «جمله‌سازی» — the sentence-construction lab.
 *
 * A sentence is not one label. It is described on several INDEPENDENT axes at once, and a
 * learner who only ever sees «خبری» never learns to move a meaning between forms. This module
 * models those axes explicitly:
 *
 *   1. mood       خبری / پرسشی / امری / تعجبی
 *   2. polarity   مثبت / منفی
 *   3. register   تشریفاتی / مودبانه / خنثی / خودمانی / بی‌ادبانه
 *   4. speech act درخواست / اجازه / پیشنهاد / تشکر / عذرخواهی / مخالفت
 *
 * GRAMMAR IS NEVER RE-IMPLEMENTED HERE. Every generated form comes from
 * `transformQuestionFor` in lib/realAssessment.ts — the engine the CI gates already validate
 * against all ~17k authored sentences, whose per-language rules only ever emit output that is
 * grammatical by construction. The lab reads that engine's own verified answer instead of
 * copying its rules, so the two can never drift apart. `verify-sentence-lab.cjs` proves it.
 *
 * Nothing here writes to course content. Only the local mastery record is stored.
 */
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { LanguageId } from '@/lib/languages/registry';
import { sentenceTypeOf, transformQuestionFor, type NormalizedSentence } from '@/lib/realAssessment';

export type SentenceLabLanguage = LanguageId;

// ---------------------------------------------------------------------------
// 1. The taxonomy
// ---------------------------------------------------------------------------

export const SENTENCE_MOODS = ['declarative', 'interrogative', 'imperative', 'exclamative'] as const;
export type SentenceMood = (typeof SENTENCE_MOODS)[number];

export const MOOD_FA: Record<SentenceMood, string> = {
  declarative: 'خبری',
  interrogative: 'پرسشی',
  imperative: 'امری',
  exclamative: 'تعجبی',
};

export const MOOD_HINT_FA: Record<SentenceMood, string> = {
  declarative: 'خبر می‌دهد؛ ترتیب معمولِ واژه‌ها و نقطه در پایان.',
  interrogative: 'اطلاعات می‌خواهد؛ با ابزار پرسش یا فقط آهنگ صدا.',
  imperative: 'دستور یا خواهش است؛ فعل فرمان پایهٔ جمله است.',
  exclamative: 'احساس را برجسته می‌کند؛ واژه‌ها همان‌اند، آهنگ و علامت عوض می‌شود.',
};

export type SentencePolarity = 'affirmative' | 'negative';
export const POLARITY_FA: Record<SentencePolarity, string> = { affirmative: 'مثبت', negative: 'منفی' };

/** Ordered from most deferential to most face-threatening. The last rung is recognised, never produced. */
export const REGISTER_RUNGS = ['ceremonial', 'polite', 'neutral', 'casual', 'blunt'] as const;
export type RegisterRung = (typeof REGISTER_RUNGS)[number];

export const REGISTER_FA: Record<RegisterRung, string> = {
  ceremonial: 'تشریفاتی',
  polite: 'مودبانه',
  neutral: 'خنثی',
  casual: 'خودمانی',
  blunt: 'بی‌ادبانه',
};

export const REGISTER_HINT_FA: Record<RegisterRung, string> = {
  ceremonial: 'برای موقعیت رسمی، نامه و کسی که نمی‌شناسی.',
  polite: 'پیش‌فرضِ امن با غریبه، فروشنده و همکار.',
  neutral: 'خبرِ ساده؛ نه گرم، نه سرد.',
  casual: 'با دوست و خانواده؛ با غریبه فاصله را می‌شکند.',
  blunt: 'تهاجمی است. برای شناختن و پرهیز کردن، نه برای گفتن.',
};

export const SPEECH_ACTS = ['request', 'permission', 'offer', 'thanks', 'apology', 'disagreement'] as const;
export type SpeechAct = (typeof SPEECH_ACTS)[number];

export const SPEECH_ACT_FA: Record<SpeechAct, string> = {
  request: 'درخواست',
  permission: 'اجازه گرفتن',
  offer: 'پیشنهاد و تعارف',
  thanks: 'تشکر',
  apology: 'عذرخواهی',
  disagreement: 'مخالفت و شکایت',
};

/** The three practice axes the mastery profile reports separately. */
export const LAB_AXES = ['mood', 'register', 'frame'] as const;
export type LabAxis = (typeof LAB_AXES)[number];
export const AXIS_FA: Record<LabAxis, string> = { mood: 'چرخش نوع جمله', register: 'نردبان ادب', frame: 'قالب‌سازی' };

// ---------------------------------------------------------------------------
// 2. Per-language surface markers (analysis only — never used to generate text)
// ---------------------------------------------------------------------------

/**
 * Unicode-aware token split. JS `\b` is ASCII-only, so a `\bне\b` test silently matches
 * nothing in Cyrillic and nothing in Arabic. Everything below compares whole tokens.
 */
const HARAKAT = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;
export const labTokens = (text: string): string[] =>
  text.replace(HARAKAT, '').toLocaleLowerCase().replace(/[.,!?؟،؛:«»“”"'()[\]{}\-—–_/\\¡¿]/g, ' ').split(/\s+/).filter(Boolean);

type MarkerTable = {
  /** Courtesy particles and softeners. */
  polite: readonly string[];
  /** Deferential address: the pronoun AND the agreement it forces on the verb. */
  formal: readonly string[];
  /** Familiar address. */
  familiar: readonly string[];
  /** Aggression markers — the blunt rung is detected from these, never generated. */
  blunt: readonly string[];
};

const MARKERS: Record<SentenceLabLanguage, MarkerTable> = {
  en: {
    polite: ['please', 'kindly', 'sorry', 'excuse', 'pardon', 'thank', 'thanks', 'would', 'could', 'may'],
    formal: ['sir', 'madam', 'would', 'could', 'shall'],
    familiar: ['hey', 'yeah', 'gonna', 'wanna', 'mate', 'dude'],
    blunt: ['shut', 'stupid', 'idiot', 'damn', 'hell'],
  },
  ru: {
    polite: ['пожалуйста', 'извините', 'простите', 'спасибо', 'будьте', 'добрый', 'пожалуй'],
    formal: ['вы', 'вас', 'вам', 'вами', 'ваш'],
    familiar: ['ты', 'тебя', 'тебе', 'твой', 'эй', 'давай'],
    blunt: ['заткнись', 'дурак', 'идиот', 'черт', 'чёрт'],
  },
  tr: {
    polite: ['lütfen', 'affedersiniz', 'pardon', 'teşekkür', 'teşekkürler', 'rica', 'mümkün'],
    // Turkish deference is carried by the verb suffix, not only by the pronoun.
    formal: ['siz', 'size', 'sizi', 'sizin', 'siniz', 'sınız', 'sunuz', 'sünüz', 'iniz', 'ınız', 'unuz', 'ünüz'],
    familiar: ['sen', 'sana', 'seni', 'senin', 'sin', 'sın', 'sun', 'sün'],
    blunt: ['kes', 'aptal', 'salak', 'lan', 'sus'],
  },
  de: {
    polite: ['bitte', 'danke', 'entschuldigung', 'entschuldigen', 'gern', 'höflich', 'könnten', 'würden', 'dürfte'],
    formal: ['sie', 'ihnen', 'ihr', 'ihre'],
    familiar: ['du', 'dich', 'dir', 'dein', 'euch'],
    blunt: ['halt', 'blöd', 'dumm', 'idiot', 'verdammt'],
  },
  fr: {
    polite: ['merci', 'pardon', 'excusez', 'excuse', 'veuillez', 'pourriez', 'voudriez', 'aimerais', 'plaît', 'plait'],
    formal: ['vous', 'votre', 'vos'],
    familiar: ['tu', 'toi', 'ton', 'ta', 'tes', 'salut'],
    blunt: ['tais', 'ferme', 'stupide', 'idiot', 'imbécile'],
  },
  es: {
    polite: ['favor', 'gracias', 'perdón', 'perdon', 'disculpe', 'disculpa', 'podría', 'podria', 'quisiera', 'amable'],
    formal: ['usted', 'ustedes', 'su', 'sus'],
    familiar: ['tú', 'tu', 'ti', 'tuyo', 'oye'],
    blunt: ['cállate', 'callate', 'tonto', 'idiota', 'estúpido', 'estupido'],
  },
  ar: {
    polite: ['فضلك', 'فضلک', 'لو', 'سمحت', 'شكرا', 'شکرا', 'عفوا', 'أرجو', 'ارجو', 'ممكن', 'رجاء'],
    formal: ['حضرتك', 'حضرتكم', 'سيادتك', 'سعادة'],
    familiar: ['إنت', 'انت', 'إنتي', 'انتي'],
    blunt: ['اسكت', 'إسكت', 'غبي', 'أحمق', 'احمق', 'اخرس'],
  },
  iq: {
    polite: ['لو', 'سمحت', 'فضلك', 'فضلک', 'شكرا', 'شکرا', 'ممكن', 'أرجو', 'ارجو', 'عفية', 'عفیه'],
    formal: ['حضرتك', 'حضرتكم'],
    familiar: ['إنت', 'انت', 'إنتي', 'انتي'],
    blunt: ['اسكت', 'إسكت', 'غبي', 'أحمق', 'احمق', 'اخرس'],
  },
};

export interface SentenceAnalysis {
  mood: SentenceMood;
  polarity: SentencePolarity;
  /** True when a courtesy particle is present. */
  courteous: boolean;
  /** Deferential address, familiar address, or neither. */
  address: 'formal' | 'familiar' | 'none';
  /** Aggression marker present — the item belongs to the recognise-and-repair track. */
  aggressive: boolean;
}

/**
 * Classify a sentence on the mood / polarity / register axes.
 *
 * Mood and polarity come from the gated `sentenceTypeOf`; the exclamation test runs first
 * because a trailing «!» is decisive in every shipped language. Imperative is NOT guessed
 * from morphology — a verb form cannot be told from a declarative by spelling alone — so it
 * is only reported for the authored imperative catalogue, via `imperativeMoodOf`.
 */
export function analyzeSentence(text: string, language: SentenceLabLanguage): SentenceAnalysis {
  const trimmed = text.trim();
  const tokens = labTokens(trimmed);
  const table = MARKERS[language] ?? MARKERS.en;
  const has = (list: readonly string[]) => tokens.some(token => list.includes(token));
  const base = sentenceTypeOf(trimmed, language);
  const exclamative = /[!！]\s*$/.test(trimmed) || /^¡/.test(trimmed);
  const mood: SentenceMood = exclamative ? 'exclamative' : base === 'پرسشی' ? 'interrogative' : 'declarative';
  return {
    mood,
    polarity: base === 'منفی' ? 'negative' : 'affirmative',
    courteous: has(table.polite),
    address: has(table.formal) ? 'formal' : has(table.familiar) ? 'familiar' : 'none',
    aggressive: has(table.blunt),
  };
}

// ---------------------------------------------------------------------------
// 3. Generated forms — read from the gated engine, never re-derived
// ---------------------------------------------------------------------------

export type GeneratedFormKind = 'interrogative' | 'negative' | 'affirmative';

export interface GeneratedForm {
  kind: GeneratedFormKind;
  /** The transformed sentence, exactly as the gated engine produced it. */
  text: string;
  /** The engine's own Persian explanation of the rule that produced it. */
  ruleFa: string;
}

/**
 * Two deterministic probes cover both branches of the engines that randomise between the
 * interrogative and the negative (English and Russian). Every other language is deterministic,
 * so the second probe simply repeats the first and is deduplicated.
 *
 * `correctIndex` always points at the engine's verified answer regardless of option order,
 * so reading it is independent of the shuffle.
 */
const RNG_PROBES = [0, 0.99] as const;

export function generatedFormsFor(language: SentenceLabLanguage, sentence: NormalizedSentence): GeneratedForm[] {
  const out: GeneratedForm[] = [];
  const seen = new Set<string>();
  for (const probe of RNG_PROBES) {
    const question = transformQuestionFor(language, sentence, () => probe);
    if (!question || question.kind !== 'mcq' || !question.options) continue;
    const text = question.options[question.correctIndex ?? -1];
    if (!text || seen.has(text)) continue;
    seen.add(text);
    const analysis = analyzeSentence(text, language);
    const kind: GeneratedFormKind = analysis.mood === 'interrogative'
      ? 'interrogative'
      : analysis.polarity === 'negative' ? 'negative' : 'affirmative';
    // The English engine puts the answer itself in explanationFa; every other engine writes a rule.
    const ruleFa = question.explanationFa && question.explanationFa !== text ? question.explanationFa : '';
    out.push({ kind, text, ruleFa });
  }
  return out;
}

/**
 * The exclamatory declarative: the same words with exclamatory prosody. This is the one
 * exclamative that is grammatical in all eight languages without touching morphology, and it
 * is genuinely how a speaker exclaims a statement. Wh-exclamatives («What a …!») need authored
 * frames and live in the content module instead.
 */
export function exclamativeFormOf(text: string, language: SentenceLabLanguage): string | null {
  const trimmed = text.trim();
  if (!trimmed || /[?؟!]$/.test(trimmed)) return null;
  const body = trimmed.replace(/[.۔]+\s*$/, '');
  if (!body || body.split(/\s+/).length < 2) return null;
  if (language === 'es') return `¡${body}!`;
  if (language === 'fr') return `${body} !`;
  return `${body}!`;
}

// ---------------------------------------------------------------------------
// 4. Frames — the authored `pattern` field, turned into a slot template
// ---------------------------------------------------------------------------

export interface SentenceFrame {
  /** The raw authored pattern, shown verbatim so nothing is invented. */
  pattern: string;
  /** Slot names between the «+» separators, when the pattern actually declares slots. */
  slots: string[];
  /** True when the pattern is a compact reusable frame rather than a prose note. */
  reusable: boolean;
}

/**
 * A pattern is a reusable frame when it is short and declares «+» slots. Long Persian prose
 * notes (the German/French/Spanish courses carry many) are teaching commentary, not templates,
 * and are shown as explanation rather than drilled as a frame.
 */
export function frameOf(pattern: string | undefined): SentenceFrame | null {
  if (!pattern) return null;
  const trimmed = pattern.trim();
  if (!trimmed) return null;
  const parts = trimmed.split('+').map(part => part.trim()).filter(Boolean);
  const slots = trimmed.includes('+') && parts.length > 1 ? parts.slice(1) : [];
  const reusable = trimmed.length <= 48 && !/[؛;]/.test(trimmed) && parts.length >= 2;
  return { pattern: trimmed, slots, reusable };
}

/**
 * A derived frame, for courses whose authored `pattern` is prose rather than a template.
 *
 * The German/French/Spanish courses carry long Persian teaching notes in `pattern` (only 64–68
 * distinct strings for 2,200 sentences), so `frameOf` correctly refuses to drill them. But the
 * sentence itself still has a slot: the vocabulary anchor the lesson is teaching. Replacing that
 * anchor with its Persian meaning turns the authored sentence into an honest template —
 * «Je viens de + شهر» — without inventing a single word of the target language.
 */
export function derivedFrameOf(item: { text: string; vocabulary: readonly { word: string; meaning: string }[] }): SentenceFrame | null {
  const words = item.text.split(/\s+/);
  const normalized = words.map(word => labTokens(word).join(''));
  let best: { start: number; length: number; meaning: string } | null = null;
  for (const anchor of item.vocabulary) {
    const anchorTokens = labTokens(anchor.word);
    if (!anchorTokens.length || !anchor.meaning) continue;
    const key = anchorTokens.join('');
    for (let start = 0; start + anchorTokens.length <= words.length; start += 1) {
      const slice = normalized.slice(start, start + anchorTokens.length).join('');
      if (slice !== key) continue;
      if (!best || anchorTokens.length > best.length) best = { start, length: anchorTokens.length, meaning: anchor.meaning };
      break;
    }
  }
  if (!best) return null;
  const before = words.slice(0, best.start).join(' ').trim();
  const after = words.slice(best.start + best.length).join(' ').replace(/[.!?؟]+\s*$/, '').trim();
  const literalWords = `${before} ${after}`.trim().split(/\s+/).filter(Boolean);
  // A frame needs at least two fixed words, otherwise it is just the word itself.
  if (literalWords.length < 2) return null;
  const pattern = [before, `+ ${best.meaning}`, after].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
  return { pattern, slots: [best.meaning], reusable: true };
}

// ---------------------------------------------------------------------------
// 5. Items and drills
// ---------------------------------------------------------------------------

export interface SentenceLabItem {
  id: string;
  lessonId: string;
  lessonTitle: string;
  levelId: number;
  text: string;
  fa: string;
  pronunciation?: string;
  pattern?: string;
  vocabulary: { word: string; meaning: string }[];
  analysis: SentenceAnalysis;
}

/**
 * The authored shapes differ per course: English uses `en`, Arabic/Iraqi use `ar`, the rest use
 * `text`. Every optional field below is a real field of one of those shapes, so each course's
 * own lesson array satisfies this structurally and no cast is needed at the call site.
 */
export type RawSentence = { id: string; fa: string; pronunciation?: string; pattern?: string; vocabulary?: { word: string; meaning: string }[]; en?: string; ar?: string; arPlain?: string; text?: string };
export type RawLesson = { id: string; title: string; levelId?: number; sentences: readonly RawSentence[] };

export const sentenceTextOf = (sentence: RawSentence): string => (sentence.text ?? sentence.en ?? sentence.ar ?? '').trim();

export function labItemsOf(language: SentenceLabLanguage, lessons: readonly RawLesson[]): SentenceLabItem[] {
  const out: SentenceLabItem[] = [];
  for (const lesson of lessons) {
    for (const sentence of lesson.sentences) {
      const text = sentenceTextOf(sentence);
      if (!text) continue;
      out.push({
        id: sentence.id,
        lessonId: lesson.id,
        lessonTitle: lesson.title,
        levelId: lesson.levelId ?? 0,
        text,
        fa: sentence.fa,
        pronunciation: sentence.pronunciation,
        pattern: sentence.pattern,
        vocabulary: sentence.vocabulary ?? [],
        analysis: analyzeSentence(text, language),
      });
    }
  }
  return out;
}

export type LabDrill =
  | { axis: 'mood'; kind: 'rotate'; id: string; item: SentenceLabItem; promptFa: string; options: string[]; correctIndex: number; explanationFa: string; target: GeneratedFormKind }
  | { axis: 'mood'; kind: 'exclaim'; id: string; item: SentenceLabItem; promptFa: string; options: string[]; correctIndex: number; explanationFa: string }
  | { axis: 'mood'; kind: 'identify'; id: string; item: SentenceLabItem; promptFa: string; options: string[]; correctIndex: number; explanationFa: string }
  | { axis: 'register'; kind: 'repair' | 'situation' | 'compare'; id: string; promptFa: string; options: string[]; correctIndex: number; explanationFa: string; act: SpeechAct; rung: RegisterRung; situationFa?: string }
  | { axis: 'frame'; kind: 'build'; id: string; item: SentenceLabItem; frame: SentenceFrame; promptFa: string };

/** Deterministic PRNG so a drill set is reproducible for a given seed (same as the assessment engine). */
export function labRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled<T>(items: readonly T[], rng: () => number): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j]!, result[i]!];
  }
  return result;
}

/** Options are deduplicated on the RAW string: here punctuation IS the concept being taught. */
function mcq(correct: string, distractors: readonly string[], rng: () => number): { options: string[]; correctIndex: number } | null {
  const seen = new Set<string>();
  const unique = [correct, ...distractors].filter(value => {
    const key = value.trim();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  if (unique.length < 2) return null;
  const options = shuffled(unique.slice(0, 4), rng);
  return { options, correctIndex: options.indexOf(correct) };
}

const KIND_PROMPT_FA: Record<GeneratedFormKind, string> = {
  interrogative: 'پرسشی',
  negative: 'منفی',
  affirmative: 'مثبت',
};

/**
 * Mood rotation: one meaning, several forms. Only stems the gated engine accepts produce a
 * drill, so an ungrammatical option can never reach the learner.
 */
export function rotationDrills(language: SentenceLabLanguage, items: readonly SentenceLabItem[], limit = 12, seed = 7): LabDrill[] {
  const out: LabDrill[] = [];
  const rng = labRng(seed);
  for (const item of shuffled(items, rng)) {
    if (out.length >= limit) break;
    if (item.analysis.mood !== 'declarative' || item.analysis.polarity !== 'affirmative') continue;
    if (item.analysis.aggressive) continue;
    const normalized: NormalizedSentence = { id: item.id, text: item.text, fa: item.fa, vocabulary: item.vocabulary };
    const forms = generatedFormsFor(language, normalized);
    if (!forms.length) continue;
    const target = forms[0]!;
    const others = forms.slice(1).map(form => form.text);
    const built = mcq(target.text, [item.text, ...others, exclamativeFormOf(item.text, language) ?? ''], rng);
    if (!built) continue;
    out.push({
      axis: 'mood',
      kind: 'rotate',
      id: `rotate-${item.id}`,
      item,
      promptFa: `صورت ${KIND_PROMPT_FA[target.kind]}ِ همین جمله کدام است؟`,
      options: built.options,
      correctIndex: built.correctIndex,
      explanationFa: target.ruleFa || MOOD_HINT_FA[target.kind === 'interrogative' ? 'interrogative' : 'declarative'],
      target: target.kind,
    });
  }
  return out;
}

/** Exclamatory prosody: the same words, a different tune. Safe in every shipped language. */
export function exclamationDrills(language: SentenceLabLanguage, items: readonly SentenceLabItem[], limit = 6, seed = 11): LabDrill[] {
  const out: LabDrill[] = [];
  const rng = labRng(seed);
  for (const item of shuffled(items, rng)) {
    if (out.length >= limit) break;
    if (item.analysis.mood !== 'declarative' || item.analysis.polarity !== 'affirmative') continue;
    if (item.analysis.aggressive) continue;
    const correct = exclamativeFormOf(item.text, language);
    if (!correct) continue;
    const base = item.text.trim().replace(/[.۔]+\s*$/, '');
    const questionMark = language === 'ar' || language === 'iq' ? '؟' : '?';
    const built = mcq(correct, [`${base}.`, `${base}${questionMark}`, item.text], rng);
    if (!built) continue;
    out.push({
      axis: 'mood',
      kind: 'exclaim',
      id: `exclaim-${item.id}`,
      item,
      promptFa: 'همین جمله را با آهنگ تعجبی بنویس؛ واژه‌ها عوض نمی‌شوند.',
      options: built.options,
      correctIndex: built.correctIndex,
      explanationFa: `جملهٔ تعجبی همیشه واژه‌های تازه نمی‌خواهد؛ همان واژه‌ها با آهنگ برآمده و علامت تعجب، احساس را می‌رسانند: «${correct}»`,
    });
  }
  return out;
}

/** Name the mood/polarity of a real lesson sentence — the recognition half of the axis. */
export function identifyDrills(language: SentenceLabLanguage, items: readonly SentenceLabItem[], limit = 8, seed = 13): LabDrill[] {
  const out: LabDrill[] = [];
  const rng = labRng(seed);
  const labels = ['جملهٔ خبریِ مثبت', 'جملهٔ خبریِ منفی', 'جملهٔ پرسشی', 'جملهٔ تعجبی'];
  for (const item of shuffled(items, rng)) {
    if (out.length >= limit) break;
    if (item.analysis.aggressive) continue;
    const correct = item.analysis.mood === 'exclamative'
      ? 'جملهٔ تعجبی'
      : item.analysis.mood === 'interrogative'
        ? 'جملهٔ پرسشی'
        : item.analysis.polarity === 'negative' ? 'جملهٔ خبریِ منفی' : 'جملهٔ خبریِ مثبت';
    const built = mcq(correct, labels.filter(label => label !== correct), rng);
    if (!built) continue;
    out.push({
      axis: 'mood',
      kind: 'identify',
      id: `identify-${item.id}`,
      item,
      promptFa: 'این جمله روی محور «نوع» و «قطبیت» چه است؟',
      options: built.options,
      correctIndex: built.correctIndex,
      explanationFa: `${MOOD_FA[item.analysis.mood]} · ${POLARITY_FA[item.analysis.polarity]}. ${MOOD_HINT_FA[item.analysis.mood]}`,
    });
  }
  return out;
}

/** Frame drills reuse the gated tile builder; the frame is the scaffolding shown above it. */
export function frameDrills(items: readonly SentenceLabItem[], limit = 10, seed = 17): LabDrill[] {
  const out: LabDrill[] = [];
  const rng = labRng(seed);
  for (const item of shuffled(items, rng)) {
    if (out.length >= limit) break;
    // Prefer the authored pattern; fall back to the frame the lesson's own anchor implies.
    const authored = frameOf(item.pattern);
    const frame = authored?.reusable ? authored : derivedFrameOf(item);
    if (!frame) continue;
    if (item.analysis.aggressive) continue;
    if (item.text.split(/\s+/).length < 3) continue;
    out.push({
      axis: 'frame',
      kind: 'build',
      id: `frame-${item.id}`,
      item,
      frame,
      promptFa: 'با همین قالب، جمله را بساز.',
    });
  }
  return out;
}

// ---------------------------------------------------------------------------
// 6. Mastery record — a profile per axis, not one global score
// ---------------------------------------------------------------------------

export const SENTENCE_LAB_KEY = 'sentence_lab_mastery_v1';

export interface AxisMastery { attempts: number; correct: number; lastAt: string }
export type SentenceLabRecord = Partial<Record<LabAxis, AxisMastery>>;
export type SentenceLabStore = { version: 1; languages: Record<string, SentenceLabRecord> };

export const emptySentenceLabStore = (): SentenceLabStore => ({ version: 1, languages: {} });

export function parseSentenceLabStore(raw: string | null): SentenceLabStore {
  if (!raw) return emptySentenceLabStore();
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') return emptySentenceLabStore();
    const source = (parsed as { languages?: unknown }).languages;
    if (!source || typeof source !== 'object') return emptySentenceLabStore();
    const languages: Record<string, SentenceLabRecord> = {};
    for (const [language, record] of Object.entries(source as Record<string, unknown>)) {
      if (!record || typeof record !== 'object') continue;
      const clean: SentenceLabRecord = {};
      for (const axis of LAB_AXES) {
        const value = (record as Record<string, unknown>)[axis];
        if (!value || typeof value !== 'object') continue;
        const attempts = Number((value as AxisMastery).attempts);
        const correct = Number((value as AxisMastery).correct);
        if (!Number.isFinite(attempts) || attempts <= 0) continue;
        const safeCorrect = Number.isFinite(correct) ? Math.max(0, Math.min(correct, attempts)) : 0;
        clean[axis] = { attempts: Math.floor(attempts), correct: Math.floor(safeCorrect), lastAt: String((value as AxisMastery).lastAt ?? '') };
      }
      if (Object.keys(clean).length) languages[language] = clean;
    }
    return { version: 1, languages };
  } catch {
    return emptySentenceLabStore();
  }
}

export function mergeAxisResult(store: SentenceLabStore, language: string, axis: LabAxis, correct: boolean, at = new Date().toISOString()): SentenceLabStore {
  const record = store.languages[language] ?? {};
  const previous = record[axis] ?? { attempts: 0, correct: 0, lastAt: '' };
  return {
    version: 1,
    languages: {
      ...store.languages,
      [language]: {
        ...record,
        [axis]: { attempts: previous.attempts + 1, correct: previous.correct + (correct ? 1 : 0), lastAt: at },
      },
    },
  };
}

export const axisPercent = (mastery: AxisMastery | undefined): number | null =>
  mastery && mastery.attempts > 0 ? Math.round((mastery.correct / mastery.attempts) * 100) : null;

export async function readSentenceLabStore(): Promise<SentenceLabStore> {
  try {
    const raw = Platform.OS === 'web'
      ? (typeof window === 'undefined' ? null : window.localStorage.getItem(SENTENCE_LAB_KEY))
      : await AsyncStorage.getItem(SENTENCE_LAB_KEY);
    return parseSentenceLabStore(raw);
  } catch {
    return emptySentenceLabStore();
  }
}

export async function writeSentenceLabStore(store: SentenceLabStore): Promise<void> {
  const raw = JSON.stringify(store);
  try {
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined') window.localStorage.setItem(SENTENCE_LAB_KEY, raw);
      return;
    }
    await AsyncStorage.setItem(SENTENCE_LAB_KEY, raw);
  } catch {
    // Mastery is a convenience record; losing a write must never break the lesson flow.
  }
}

export async function recordSentenceLabResult(language: string, axis: LabAxis, correct: boolean): Promise<SentenceLabStore> {
  const next = mergeAxisResult(await readSentenceLabStore(), language, axis, correct);
  await writeSentenceLabStore(next);
  return next;
}
