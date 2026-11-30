/**
 * «سنجش واقعی» — a full, per-lesson assessment built entirely from the lesson's own content.
 * Nothing in the course content is modified: questions are generated at runtime from the
 * lesson's sentences, vocabulary and dialogue, with course-wide pools only as distractor fallback.
 * Results are stored locally and are independent of lesson completion progress.
 */
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const REAL_ASSESSMENT_KEY = 'lesson_real_assessment_v1';

export type RealAssessmentLanguage = 'en' | 'ru' | 'ar';
export type RealAssessmentSection = 'درک معنی' | 'بازیابی فعال' | 'ترتیب واژه‌ها' | 'واژگان' | 'شنیدن' | 'درک گفت‌وگو' | 'نگارش';
export type RealAssessmentQuestion =
  | { id: string; section: RealAssessmentSection; kind: 'mcq' | 'listen'; promptFa: string; audioText?: string; options: string[]; correctIndex: number; explanationFa: string }
  | { id: string; section: RealAssessmentSection; kind: 'order'; promptFa: string; words: string[]; correctOrder: string[]; explanationFa: string }
  | { id: string; section: RealAssessmentSection; kind: 'write'; promptFa: string; answers: string[]; explanationFa: string };

export interface NormalizedSentence { id: string; text: string; fa: string; vocabulary: Array<{ word: string; meaning: string }>; /** Unvowelled/plain form accepted as an answer in writing tasks (Arabic). */ plain?: string }
export interface NormalizedDialogueLine { text: string; fa: string }
export interface NormalizedAssessmentLesson {
  id: string;
  sentences: readonly NormalizedSentence[];
  dialogue: readonly NormalizedDialogueLine[];
  /** Course-wide fallbacks used only when a lesson cannot supply 3 distinct distractors. */
  poolSentences?: ReadonlyArray<{ text: string; fa: string }>;
  poolVocabulary?: ReadonlyArray<{ word: string; meaning: string }>;
}

const keyOf = (value: string) => value.normalize('NFKC').toLocaleLowerCase()
  .replace(/[.!?؟،؛:«»“”"'()\[\]{}\-—–_/\\]/g, ' ')
  // Arabic orthography: harakat/tatweel out, letter variants folded — so typed Arabic matches the vowelled lesson text.
  .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
  .replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/[ىی]/g, 'ي').replace(/ک/g, 'ك').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
  .replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
  .replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
  .replace(/\s+/g, ' ').trim();

export function gradeWriteAnswer(input: string, answers: readonly string[]): boolean {
  const target = keyOf(input);
  if (!target) return false;
  return answers.some(answer => keyOf(answer) === target);
}

function shuffle<T>(items: readonly T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** Pick `count` evenly spread items so the assessment covers the whole lesson, not just its opening. */
function spread<T>(items: readonly T[], count: number): T[] {
  if (count <= 0 || items.length === 0) return [];
  if (items.length <= count) return [...items];
  if (count === 1) return [items[0]];
  const step = (items.length - 1) / (count - 1);
  const out: T[] = [];
  for (let i = 0; i < count; i += 1) out.push(items[Math.round(i * step)]);
  return [...new Set(out)];
}

function distinct(values: readonly string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const value of values) {
    const key = keyOf(value);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(value);
  }
  return out;
}

const rotate = <T,>(items: T[]): T[] => (items.length > 1 ? [...items.slice(1), items[0]] : items);

function withRotation<T>(items: T[], seed: number): T[] {
  let result = items;
  for (let i = 0; i < ((seed % items.length) + items.length) % items.length; i += 1) result = rotate(result);
  return result;
}

function pickDistractors(answer: string, candidates: readonly string[], count: number): string[] {
  const out: string[] = [];
  for (const candidate of candidates) {
    if (keyOf(candidate) === keyOf(answer) || out.some(item => keyOf(item) === keyOf(candidate))) continue;
    out.push(candidate);
    if (out.length >= count) break;
  }
  return out;
}

function meaningDistractors(answer: string, lessonFa: readonly string[], poolFa: readonly string[]): string[] {
  return [
    ...pickDistractors(answer, shuffle(lessonFa), 3),
    ...pickDistractors(answer, shuffle(poolFa), 3),
  ].slice(0, 3).filter((item, index, all) => all.findIndex(other => keyOf(other) === keyOf(item)) === index);
}

function textDistractors(answer: string, lessonTexts: readonly string[], poolTexts: readonly string[]): string[] {
  const primary = pickDistractors(answer, shuffle(lessonTexts), 3);
  const fallback = primary.length >= 3 ? [] : pickDistractors(answer, shuffle(poolTexts), 3);
  return distinct([...primary, ...fallback]).slice(0, 3);
}

export function buildRealAssessment(lesson: NormalizedAssessmentLesson): RealAssessmentQuestion[] {
  const sentences = lesson.sentences.filter(item => item.text.trim() && item.fa.trim());
  if (sentences.length < 2) return [];
  const poolFa = distinct((lesson.poolSentences ?? []).map(item => item.fa));
  const poolTexts = distinct((lesson.poolSentences ?? []).map(item => item.text));
  const lessonFa = sentences.map(item => item.fa);
  const lessonTexts = sentences.map(item => item.text);
  const questions: RealAssessmentQuestion[] = [];
  const pushMcq = (section: RealAssessmentSection, promptFa: string, answer: string, distractors: string[], explanationFa: string, audioText?: string, id = '') => {
    const options = withRotation([answer, ...distractors.slice(0, 3)], questions.length + 1);
    if (options.length < 2) return;
    questions.push({
      id: id || `${section}-${questions.length}`,
      section,
      kind: audioText ? 'listen' : 'mcq',
      promptFa,
      ...(audioText ? { audioText } : {}),
      options,
      correctIndex: options.findIndex(item => keyOf(item) === keyOf(answer)),
      explanationFa,
    });
  };

  // 1) درک معنی — even spread across the whole lesson (5)
  const meaningTargets = spread(sentences, Math.min(5, sentences.length));
  for (const sentence of meaningTargets) {
    const distractors = meaningDistractors(sentence.fa, lessonFa.filter(item => item !== sentence.fa), poolFa);
    pushMcq('درک معنی', `«${sentence.text}» چه معنایی دارد؟`, sentence.fa, distractors, `${sentence.text} — ${sentence.fa}`, undefined, `meaning-${sentence.id}`);
  }

  // 2) بازیابی فعال — Persian prompt, pick the foreign sentence (5, different sentences where possible)
  const retrievalTargets = spread(sentences, Math.min(5, sentences.length)).slice().reverse();
  for (const sentence of retrievalTargets) {
    const distractors = textDistractors(sentence.text, lessonTexts.filter(item => item !== sentence.text), poolTexts);
    pushMcq('بازیابی فعال', `برای «${sentence.fa}» کدام عبارت از متن همین درس است؟`, sentence.text, distractors, `${sentence.text} — ${sentence.fa}`, undefined, `retrieve-${sentence.id}`);
  }

  // 3) شنیدن — TTS playback, pick the meaning (3)
  const listenTargets = spread(sentences, Math.min(3, sentences.length));
  for (const sentence of listenTargets) {
    const distractors = meaningDistractors(sentence.fa, lessonFa.filter(item => item !== sentence.fa), poolFa);
    pushMcq('شنیدن', 'عبارت درس را گوش کن؛ معنی درست را انتخاب کن.', sentence.fa, distractors, `${sentence.text} — ${sentence.fa}`, sentence.text, `listen-${sentence.id}`);
  }

  // 4) ترتیب واژه‌ها — short sentences only (up to 4)
  const orderTargets = sentences
    .map(sentence => ({ sentence, words: sentence.text.trim().split(/\s+/).filter(Boolean) }))
    .filter(item => item.words.length >= 3 && item.words.length <= 9)
    .slice(0, Math.min(4, sentences.length));
  for (const { sentence, words } of orderTargets) {
    let shuffled = shuffle(words);
    for (let tries = 0; tries < 8 && keyOf(shuffled.join(' ')) === keyOf(words.join(' ')); tries += 1) shuffled = shuffle(words);
    questions.push({
      id: `order-${sentence.id}`,
      section: 'ترتیب واژه‌ها',
      kind: 'order',
      promptFa: `واژه‌ها را به ترتیب متن همین درس بچین: «${[...words].reverse().join(' / ')}»\nمعنی: ${sentence.fa}`,
      words: shuffled,
      correctOrder: words,
      explanationFa: `${sentence.text} — ${sentence.fa}`,
    });
  }

  // 5) واژگان — word→meaning and meaning→word (up to 4)
  const vocab = distinctVocab(sentences.flatMap(sentence => sentence.vocabulary ?? []));
  // At most one entry per word reaches the questions, so two entries that share a word with different glosses can never collide.
  const vocabByWord: typeof vocab = [];
  const seenWords = new Set<string>();
  for (const entry of vocab) {
    const key = keyOf(entry.word);
    if (seenWords.has(key)) continue;
    seenWords.add(key);
    vocabByWord.push(entry);
  }
  const poolVocab = distinctVocab(lesson.poolVocabulary ?? []);
  const vocabTargets = spread(vocabByWord, Math.min(4, vocabByWord.length));
  vocabTargets.forEach((entry, index) => {
    const meaningPool = [...vocabByWord.filter(item => item.word !== entry.word).map(item => item.meaning), ...poolVocab.filter(item => item.word !== entry.word).map(item => item.meaning)];
    const wordPool = [...vocabByWord.filter(item => item.word !== entry.word).map(item => item.word), ...poolVocab.filter(item => item.word !== entry.word).map(item => item.word)];
    if (index % 2 === 0) {
      const distractors = distinct(shuffle(meaningPool.filter(item => keyOf(item) !== keyOf(entry.meaning)))).slice(0, 3);
      pushMcq('واژگان', `واژهٔ «${entry.word}» در همین درس چه معنایی دارد؟`, entry.meaning, distractors, `${entry.word} — ${entry.meaning}`, undefined, `vocab-wm-${keyOf(entry.word)}-${keyOf(entry.meaning)}`);
    } else {
      const distractors = distinct(shuffle(wordPool.filter(item => keyOf(item) !== keyOf(entry.word)))).slice(0, 3);
      pushMcq('واژگان', `کدام واژهٔ درس به معنای «${entry.meaning}» است؟`, entry.word, distractors, `${entry.word} — ${entry.meaning}`, undefined, `vocab-mw-${keyOf(entry.word)}-${keyOf(entry.meaning)}`);
    }
  });

  // 6) درک گفت‌وگو — what comes next in the lesson dialogue (1)
  const dialogue = lesson.dialogue.filter(line => line.text.trim() && line.fa.trim());
  if (dialogue.length >= 4) {
    const pair = dialogue.slice(0, dialogue.length - 1).findIndex((line, index) => keyOf(dialogue[index + 1].text) !== keyOf(line.text));
    const anchorIndex = pair >= 0 ? pair : 0;
    const nextLine = dialogue[anchorIndex + 1];
    const options = distinct([nextLine.text, ...dialogue.filter(line => line !== nextLine).slice(0, 3).map(line => line.text)]).slice(0, 4);
    if (options.length >= 2) {
      const rotated = withRotation(options, questions.length + anchorIndex);
      questions.push({
        id: `dialogue-${anchorIndex}`,
        section: 'درک گفت‌وگو',
        kind: 'mcq',
        promptFa: `در گفت‌وگوی این درس، پس از «${dialogue[anchorIndex].text}» (${dialogue[anchorIndex].fa}) چه می‌آید؟`,
        options: rotated,
        correctIndex: rotated.findIndex(item => keyOf(item) === keyOf(nextLine.text)),
        explanationFa: `${nextLine.text} — ${nextLine.fa}`,
      });
    }
  }

  // 7) نگارش — type the foreign sentence for a Persian prompt (2)
  const writeTargets = spread(sentences, Math.min(2, sentences.length));
  for (const sentence of writeTargets) {
    const sameFa = sentences.filter(item => keyOf(item.fa) === keyOf(sentence.fa));
    const answers = distinct([
      sentence.text,
      ...(sentence.plain ? [sentence.plain] : []),
      ...sameFa.flatMap(item => [item.text, ...(item.plain ? [item.plain] : [])]),
    ]);
    questions.push({
      id: `write-${sentence.id}`,
      section: 'نگارش',
      kind: 'write',
      promptFa: `عبارت همین درس را برای «${sentence.fa}» بنویس.`,
      answers,
      explanationFa: `${sentence.text} — ${sentence.fa}`,
    });
  }

  // Stable interleave: recognition first, then production, but keep every generated question.
  return questions.filter(question => question.kind !== 'mcq' || question.correctIndex >= 0);
}

function distinctVocab(entries: ReadonlyArray<{ word: string; meaning: string }>) {
  const seen = new Set<string>();
  const out: Array<{ word: string; meaning: string }> = [];
  for (const entry of entries) {
    const key = `${keyOf(entry.word)}::${keyOf(entry.meaning)}`;
    if (!keyOf(entry.word) || !keyOf(entry.meaning) || seen.has(key)) continue;
    seen.add(key);
    out.push(entry);
  }
  return out;
}

// ---------- Persistence (best result per language+lesson) ----------

export interface RealAssessmentResult { percent: number; correct: number; total: number; at: string; attempts: number }
type RealAssessmentStoreShape = { version: 1; results: Record<string, RealAssessmentResult> };

export function parseRealAssessmentStore(raw: string | null): RealAssessmentStoreShape {
  if (!raw) return { version: 1, results: {} };
  try {
    const parsed = JSON.parse(raw) as Partial<RealAssessmentStoreShape> | null;
    if (!parsed || parsed.version !== 1 || !parsed.results || typeof parsed.results !== 'object') return { version: 1, results: {} };
    const results: Record<string, RealAssessmentResult> = {};
    for (const [key, value] of Object.entries(parsed.results)) {
      const entry = value as Partial<RealAssessmentResult> | null;
      if (entry && Number.isFinite(entry.percent) && Number.isFinite(entry.correct) && Number.isFinite(entry.total) && typeof entry.at === 'string') {
        const percent = Number(entry.percent); const correct = Number(entry.correct); const total = Number(entry.total);
        const rawAttempts = Number((entry as { attempts?: unknown }).attempts);
        const attempts = Number.isFinite(rawAttempts) ? Math.max(1, Math.round(rawAttempts)) : 1;
        results[key] = { percent: Math.max(0, Math.min(100, Math.round(percent))), correct: Math.round(correct), total: Math.max(1, Math.round(total)), at: entry.at, attempts };
      }
    }
    return { version: 1, results };
  } catch {
    return { version: 1, results: {} };
  }
}

const storeKey = (language: RealAssessmentLanguage, lessonId: string) => `${language}:${lessonId}`;

/**
 * Keep the strongest result; a re-take only replaces the record when it is not worse.
 * The attempts counter always grows, even on a worse re-take.
 */
export function mergeBestResult(store: RealAssessmentStoreShape, key: string, incoming: RealAssessmentResult): RealAssessmentStoreShape {
  const previous = store.results[key];
  const previousAttempts = previous?.attempts ?? 0;
  const rawAttempts = Number(incoming.attempts);
  const attempts = Math.max(previousAttempts + 1, Number.isFinite(rawAttempts) ? Math.round(rawAttempts) : previousAttempts + 1);
  const better = !previous || incoming.percent > previous.percent
    || (incoming.percent === previous.percent && incoming.at > previous.at);
  if (better) return { version: 1, results: { ...store.results, [key]: { ...incoming, attempts } } };
  if (!previous) return { version: 1, results: { ...store.results, [key]: { ...incoming, attempts } } };
  return { version: 1, results: { ...store.results, [key]: { ...previous, attempts } } };
}

export type RealAssessmentMap = Record<string, RealAssessmentResult>;

export function lessonMapFromStore(store: RealAssessmentStoreShape, language: RealAssessmentLanguage): RealAssessmentMap {
  const prefix = `${language}:`;
  const out: RealAssessmentMap = {};
  for (const [key, value] of Object.entries(store.results)) {
    if (key.startsWith(prefix)) out[key.slice(prefix.length)] = value;
  }
  return out;
}

export async function readRealAssessmentStore(): Promise<RealAssessmentStoreShape> {
  const raw = Platform.OS === 'web'
    ? (typeof window === 'undefined' ? null : window.localStorage.getItem(REAL_ASSESSMENT_KEY))
    : await AsyncStorage.getItem(REAL_ASSESSMENT_KEY);
  return parseRealAssessmentStore(raw);
}

export async function readRealAssessmentMap(language: RealAssessmentLanguage): Promise<RealAssessmentMap> {
  try {
    return lessonMapFromStore(await readRealAssessmentStore(), language);
  } catch {
    return {};
  }
}

export async function saveRealAssessmentResult(language: RealAssessmentLanguage, lessonId: string, correct: number, total: number): Promise<RealAssessmentResult> {
  const existing = await readRealAssessmentStore();
  const previousAttempts = existing.results[storeKey(language, lessonId)]?.attempts ?? 0;
  const incoming: RealAssessmentResult = { percent: total > 0 ? Math.round((correct / total) * 100) : 0, correct, total, at: new Date().toISOString(), attempts: previousAttempts + 1 };
  const merged = mergeBestResult(existing, storeKey(language, lessonId), incoming);
  const raw = JSON.stringify(merged);
  if (Platform.OS === 'web') {
    if (typeof window === 'undefined') throw new Error('ذخیره‌سازی در دسترس نیست.');
    window.localStorage.setItem(REAL_ASSESSMENT_KEY, raw);
  } else {
    await AsyncStorage.setItem(REAL_ASSESSMENT_KEY, raw);
  }
  return merged.results[storeKey(language, lessonId)];
}
