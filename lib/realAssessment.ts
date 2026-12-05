/**
 * «سنجش واقعی» — a full, per-lesson assessment built entirely from the lesson's own content.
 * Nothing in the course content is modified: questions are generated at runtime from the
 * lesson's sentences, vocabulary and dialogue, with course-wide pools only as distractor fallback.
 * Results are stored locally and are independent of lesson completion progress.
 */
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { LanguageId } from '@/lib/languages/registry';

export const REAL_ASSESSMENT_KEY = 'lesson_real_assessment_v1';

/** Every shipped course may run «سنجش واقعی»; the structural stations below carry per-language rules. */
export type RealAssessmentLanguage = LanguageId;
export type RealAssessmentSection = 'درک معنی' | 'بازیابی فعال' | 'ترتیب واژه‌ها' | 'واژگان' | 'شنیدن' | 'درک گفت‌وگو' | 'نگارش'
  | 'جاخالی جمله' | 'دیکته' | 'ساختار جمله' | 'تبدیل جمله' | 'گفتار' | 'غلط‌یابی' | 'تطبیق واژگان';
export type RealAssessmentFocus =
  | { type: 'sentence'; id: string; text: string; fa: string }
  | { type: 'vocab'; word: string; meaning: string; sourceId?: string };
export type RealAssessmentQuestion =
  | { id: string; section: RealAssessmentSection; kind: 'mcq' | 'listen'; promptFa: string; audioText?: string; slowListen?: boolean; options: string[]; correctIndex: number; explanationFa: string; focus?: RealAssessmentFocus }
  | { id: string; section: RealAssessmentSection; kind: 'order'; promptFa: string; words: string[]; correctOrder: string[]; explanationFa: string; focus?: RealAssessmentFocus }
  | { id: string; section: RealAssessmentSection; kind: 'write'; promptFa: string; answers: string[]; audioText?: string; explanationFa: string; focus?: RealAssessmentFocus }
  | { id: string; section: RealAssessmentSection; kind: 'speak'; promptFa: string; audioText?: string; explanationFa: string; focus?: RealAssessmentFocus }
  | { id: string; section: RealAssessmentSection; kind: 'match'; promptFa: string; pairs: Array<{ left: string; right: string }>; rightOrder: number[]; explanationFa: string; focus?: RealAssessmentFocus };

export interface NormalizedSentence { id: string; text: string; fa: string; vocabulary: Array<{ word: string; meaning: string }>; /** Unvowelled/plain form accepted as an answer in writing tasks (Arabic). */ plain?: string }
export interface NormalizedDialogueLine { text: string; fa: string }
export interface NormalizedAssessmentLesson {
  id: string;
  sentences: readonly NormalizedSentence[];
  dialogue: readonly NormalizedDialogueLine[];
  /** Course language; enables the language-specific structural sections (ساختار جمله / تبدیل جمله) and the speaking task. */
  language?: RealAssessmentLanguage;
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

/** Deterministic PRNG so a seeded assessment build is stable (tests, replays). */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** Stratified random pick: one item per bucket, so coverage spans the lesson while the selection still varies between attempts. */
function spread<T>(items: readonly T[], count: number, rng: () => number = Math.random): T[] {
  if (count <= 0 || items.length === 0) return [];
  if (items.length <= count) return [...items];
  const step = items.length / count;
  const out: T[] = [];
  for (let bucket = 0; bucket < count; bucket += 1) {
    const start = Math.floor(bucket * step);
    const end = Math.max(start + 1, Math.floor((bucket + 1) * step));
    out.push(items[start + Math.floor(rng() * (end - start))]);
  }
  return out;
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

function pickDistractors(answer: string, candidates: readonly string[], count: number): string[] {
  const out: string[] = [];
  for (const candidate of candidates) {
    if (keyOf(candidate) === keyOf(answer) || out.some(item => keyOf(item) === keyOf(candidate))) continue;
    out.push(candidate);
    if (out.length >= count) break;
  }
  return out;
}

function meaningDistractors(answer: string, lessonFa: readonly string[], poolFa: readonly string[], rng: () => number = Math.random): string[] {
  return [
    ...pickDistractors(answer, shuffle(lessonFa, rng), 3),
    ...pickDistractors(answer, shuffle(poolFa, rng), 3),
  ].slice(0, 3).filter((item, index, all) => all.findIndex(other => keyOf(other) === keyOf(item)) === index);
}

function textDistractors(answer: string, lessonTexts: readonly string[], poolTexts: readonly string[], rng: () => number = Math.random): string[] {
  const primary = pickDistractors(answer, shuffle(lessonTexts, rng), 3);
  const fallback = primary.length >= 3 ? [] : pickDistractors(answer, shuffle(poolTexts, rng), 3);
  return distinct([...primary, ...fallback]).slice(0, 3);
}

export function buildRealAssessment(lesson: NormalizedAssessmentLesson, seed?: number): RealAssessmentQuestion[] {
  const rand = seed === undefined ? Math.random : mulberry32(seed);
  const language = lesson.language;
  const sentences = lesson.sentences.filter(item => item.text.trim() && item.fa.trim());
  if (sentences.length < 2) return [];
  const poolFa = distinct((lesson.poolSentences ?? []).map(item => item.fa));
  const poolTexts = distinct((lesson.poolSentences ?? []).map(item => item.text));
  const lessonFa = sentences.map(item => item.fa);
  const lessonTexts = sentences.map(item => item.text);
  const questions: RealAssessmentQuestion[] = [];
  const pushMcq = (section: RealAssessmentSection, promptFa: string, answer: string, distractors: string[], explanationFa: string, extras: { audioText?: string; id?: string; focus?: RealAssessmentFocus; slowListen?: boolean } = {}) => {
    const options = shuffle(distinct([answer, ...distractors.slice(0, 3)]), rand);
    if (options.length < 2) return;
    questions.push({
      id: extras.id || `${section}-${questions.length}`,
      section,
      kind: extras.audioText ? 'listen' : 'mcq',
      promptFa,
      ...(extras.audioText ? { audioText: extras.audioText } : {}),
      ...(extras.slowListen ? { slowListen: true } : {}),
      options,
      correctIndex: options.findIndex(item => keyOf(item) === keyOf(answer)),
      explanationFa,
      ...(extras.focus ? { focus: extras.focus } : {}),
    });
  };
  const sentenceFocus = (sentence: NormalizedSentence): RealAssessmentFocus => ({ type: 'sentence', id: sentence.id, text: sentence.text, fa: sentence.fa });

  // 1) درک معنی — spread across the whole lesson (4)
  const meaningTargets = spread(sentences, Math.min(4, sentences.length), rand);
  for (const sentence of meaningTargets) {
    const distractors = meaningDistractors(sentence.fa, lessonFa.filter(item => item !== sentence.fa), poolFa, rand);
    pushMcq('درک معنی', `«${sentence.text}» چه معنایی دارد؟`, sentence.fa, distractors, `${sentence.text} — ${sentence.fa}`, { id: `meaning-${sentence.id}`, focus: sentenceFocus(sentence) });
  }

  // 2) بازیابی فعال — Persian prompt, pick the foreign sentence (4)
  const retrievalTargets = spread(sentences, Math.min(4, sentences.length), rand);
  for (const sentence of retrievalTargets) {
    const distractors = textDistractors(sentence.text, lessonTexts.filter(item => item !== sentence.text), poolTexts, rand);
    pushMcq('بازیابی فعال', `برای «${sentence.fa}» کدام عبارت از متن همین درس است؟`, sentence.text, distractors, `${sentence.text} — ${sentence.fa}`, { id: `retrieve-${sentence.id}`, focus: sentenceFocus(sentence) });
  }

  // 3) شنیدن — TTS playback, pick the meaning (3; the last one is read slowly)
  const listenTargets = spread(sentences, Math.min(3, sentences.length), rand);
  listenTargets.forEach((sentence, position) => {
    const slow = position === listenTargets.length - 1;
    const distractors = meaningDistractors(sentence.fa, lessonFa.filter(item => item !== sentence.fa), poolFa, rand);
    pushMcq('شنیدن', slow ? 'عبارت درس را آهسته گوش کن؛ معنی درست را انتخاب کن.' : 'عبارت درس را گوش کن؛ معنی درست را انتخاب کن.', sentence.fa, distractors, `${sentence.text} — ${sentence.fa}`, { audioText: sentence.text, id: `listen-${sentence.id}`, focus: sentenceFocus(sentence), ...(slow ? { slowListen: true } : {}) });
  });

  // 4) ترتیب واژه‌ها — short sentences only (up to 3)
  const orderTargets = shuffle(sentences.filter(sentence => {
    const words = sentence.text.trim().split(/\s+/).filter(Boolean);
    return words.length >= 3 && words.length <= 9;
  }), rand).slice(0, Math.min(3, sentences.length));
  for (const sentence of orderTargets) {
    const words = sentence.text.trim().split(/\s+/).filter(Boolean);
    let shuffled = shuffle(words, rand);
    for (let tries = 0; tries < 8 && keyOf(shuffled.join(' ')) === keyOf(words.join(' ')); tries += 1) shuffled = shuffle(words, rand);
    questions.push({
      id: `order-${sentence.id}`,
      section: 'ترتیب واژه‌ها',
      kind: 'order',
      promptFa: `واژه‌ها را به ترتیب متن همین درس بچین: «${[...words].reverse().join(' / ')}»\nمعنی: ${sentence.fa}`,
      words: shuffled,
      correctOrder: words,
      explanationFa: `${sentence.text} — ${sentence.fa}`,
      focus: sentenceFocus(sentence),
    });
  }

  // 5) ساختار جمله — classify a sentence from this lesson (1)
  if (language) {
    const target = sentences[Math.floor(rand() * sentences.length)];
    const correct = sentenceTypeOf(target.text, language);
    const options = shuffle(['خبری', 'پرسشی', 'منفی'] as const, rand);
    questions.push({
      id: `type-${target.id}`,
      section: 'ساختار جمله',
      kind: 'mcq',
      promptFa: `جملهٔ «${target.text}» از همین درس، چگونه جمله‌ای است؟`,
      options: [...options],
      correctIndex: options.indexOf(correct as 'خبری' | 'پرسشی' | 'منفی'),
      explanationFa: `${target.text} — ${target.fa}`,
      focus: sentenceFocus(target),
    });
  }

  // 6) تبدیل جمله — reproduce the sentence in its negative/interrogative form (1); per-language safe rules only
  if (language) {
    for (const sentence of shuffle(sentences, rand)) {
      const built = transformQuestionFor(language, sentence, rand);
      if (built) { questions.push(built); break; }
    }
  }

  // 7) واژگان — word→meaning and meaning→word (up to 3)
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
  const vocabTargets = spread(vocabByWord, Math.min(3, vocabByWord.length), rand);
  vocabTargets.forEach((entry, index) => {
    const source = sentences.find(sentence => (sentence.vocabulary ?? []).some(item => keyOf(item.word) === keyOf(entry.word)));
    const entryFocus: RealAssessmentFocus = { type: 'vocab', word: entry.word, meaning: entry.meaning, ...(source ? { sourceId: source.id } : {}) };
    const meaningPool = [...vocabByWord.filter(item => item.word !== entry.word).map(item => item.meaning), ...poolVocab.filter(item => item.word !== entry.word).map(item => item.meaning)];
    const wordPool = [...vocabByWord.filter(item => item.word !== entry.word).map(item => item.word), ...poolVocab.filter(item => item.word !== entry.word).map(item => item.word)];
    if (index % 2 === 0) {
      const distractors = distinct(shuffle(meaningPool.filter(item => keyOf(item) !== keyOf(entry.meaning)), rand)).slice(0, 3);
      pushMcq('واژگان', `واژهٔ «${entry.word}» در همین درس چه معنایی دارد؟`, entry.meaning, distractors, `${entry.word} — ${entry.meaning}`, { id: `vocab-wm-${keyOf(entry.word)}-${keyOf(entry.meaning)}`, focus: entryFocus });
    } else {
      const distractors = distinct(shuffle(wordPool.filter(item => keyOf(item) !== keyOf(entry.word)), rand)).slice(0, 3);
      pushMcq('واژگان', `کدام واژهٔ درس به معنای «${entry.meaning}» است؟`, entry.word, distractors, `${entry.word} — ${entry.meaning}`, { id: `vocab-mw-${keyOf(entry.word)}-${keyOf(entry.meaning)}`, focus: entryFocus });
    }
  });

  // 8) جاخالی جمله — fill the blank with a word from this lesson (2)
  const clozeCandidates = shuffle(sentences.filter(sentence => (sentence.vocabulary ?? []).length > 0 && sentence.text.trim().split(/\s+/).length >= 4), rand);
  const clozeWords = distinct([...vocabByWord.map(item => item.word), ...poolVocab.map(item => item.word)]);
  let clozeBuilt = 0;
  for (const sentence of clozeCandidates) {
    if (clozeBuilt >= 2) break;
    const tokens = sentence.text.trim().split(/\s+/);
    const blankable = (sentence.vocabulary ?? [])
      .filter(entry => tokens.some(token => keyOf(token) === keyOf(entry.word)))
      .sort((a, b) => b.word.length - a.word.length);
    const target = blankable[0];
    if (!target) continue;
    const blankIndex = tokens.findIndex(token => keyOf(token) === keyOf(target.word));
    const clozeText = tokens.map((token, position) => (position === blankIndex ? '____' : token)).join(' ');
    const distractors = distinct(shuffle(clozeWords.filter(word => keyOf(word) !== keyOf(target.word)), rand)).slice(0, 3);
    if (distractors.length < 1) continue;
    pushMcq('جاخالی جمله', `جای خالی را از واژگان همین درس پر کن: «${clozeText}»`, target.word, distractors, `${sentence.text} — ${sentence.fa}`, { id: `cloze-${sentence.id}`, focus: sentenceFocus(sentence) });
    clozeBuilt += 1;
  }

  // 9) غلط‌یابی — one swapped word from this lesson; find the impostor (1)
  const singleWordVocab = vocab.filter(entry => !/\s/.test(entry.word.trim()) && keyOf(entry.word).length >= 3);
  if (singleWordVocab.length >= 2) {
    const stripEdges = (token: string) => token.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
    const vocabByKey = new Map(singleWordVocab.map(entry => [keyOf(entry.word), entry] as const));
    const swappable = sentences.flatMap(sentence => {
      const tokens = sentence.text.split(/\s+/).filter(Boolean);
      const hitIndexes = tokens.map((token, index) => (vocabByKey.has(keyOf(stripEdges(token))) ? index : -1)).filter(index => index >= 0);
      return hitIndexes.length ? [{ sentence, tokens, hitIndexes }] : [];
    });
    if (swappable.length) {
      const picked = swappable[Math.floor(rand() * swappable.length)]!;
      const tokenIndex = picked.hitIndexes[Math.floor(rand() * picked.hitIndexes.length)]!;
      const genuine = stripEdges(picked.tokens[tokenIndex]!);
      const replacementPool = singleWordVocab.filter(entry => keyOf(entry.word) !== keyOf(genuine));
      const replacement = replacementPool[Math.floor(rand() * replacementPool.length)]!;
      const mutatedTokens = [...picked.tokens];
      mutatedTokens[tokenIndex] = replacement.word;
      const siblingWords = singleWordVocab.map(entry => entry.word).filter(word => keyOf(word) !== keyOf(genuine) && keyOf(word) !== keyOf(replacement.word) && !/\s/.test(word));
      const tokenWords = picked.tokens.map(stripEdges).filter(token => keyOf(token) !== keyOf(genuine) && keyOf(token) !== keyOf(replacement.word) && token.length >= 3);
      const distractorPool = distinct([...siblingWords, ...tokenWords]);
      const impostorDistractors = shuffle(distractorPool, rand).slice(0, 3);
      const impostorOptions = distinct([replacement.word, ...impostorDistractors]);
      if (impostorOptions.length >= 2) {
        pushMcq('غلط‌یابی', `عبارت زیر از همین درس است اما یک واژهٔ اشتباه در آن جابه‌جا شده است؛ کدام واژه اشتباه است؟\n«${mutatedTokens.join(' ')}»`, replacement.word, impostorOptions.filter(option => keyOf(option) !== keyOf(replacement.word)), `درست: «${picked.sentence.text}» — ${picked.sentence.fa}`, { id: `odd-${picked.sentence.id}-${keyOf(replacement.word)}`, focus: sentenceFocus(picked.sentence) });
      }
    }
  }

  // 10) تطبیق واژگان — match four lesson words to their meanings (1)
  if (vocab.length >= 4) {
    const chosen = spread(vocab, 4, rand);
    const rightOrder = shuffle([0, 1, 2, 3], rand);
    questions.push({
      id: 'match-vocab-1',
      section: 'تطبیق واژگان',
      kind: 'match',
      promptFa: 'هر واژهٔ درس را به معنای درستش وصل کن.',
      pairs: chosen.map(entry => ({ left: entry.word, right: entry.meaning })),
      rightOrder,
      explanationFa: chosen.map(entry => `${entry.word} = ${entry.meaning}`).join(' · '),
    });
  }

  // 11) درک گفت‌وگو — what comes next in the lesson dialogue (1)
  const dialogue = lesson.dialogue.filter(line => line.text.trim() && line.fa.trim());
  if (dialogue.length >= 4) {
    const pair = dialogue.slice(0, dialogue.length - 1).findIndex((line, index) => keyOf(dialogue[index + 1].text) !== keyOf(line.text));
    const anchorIndex = pair >= 0 ? pair : 0;
    const nextLine = dialogue[anchorIndex + 1];
    const options = distinct([nextLine.text, ...dialogue.filter(line => line !== nextLine).slice(0, 3).map(line => line.text)]).slice(0, 4);
    if (options.length >= 2) {
      const rotated = shuffle(options, rand);
      const dialogueFocus = sentences.find(sentence => keyOf(sentence.text) === keyOf(nextLine.text));
      questions.push({
        id: `dialogue-${anchorIndex}`,
        section: 'درک گفت‌وگو',
        kind: 'mcq',
        promptFa: `در گفت‌وگوی این درس، پس از «${dialogue[anchorIndex].text}» (${dialogue[anchorIndex].fa}) چه می‌آید؟`,
        options: rotated,
        correctIndex: rotated.findIndex(item => keyOf(item) === keyOf(nextLine.text)),
        explanationFa: `${nextLine.text} — ${nextLine.fa}`,
        ...(dialogueFocus ? { focus: sentenceFocus(dialogueFocus) } : {}),
      });
    }
  }

  // 12) نگارش — type the foreign sentence for a Persian prompt (2)
  const writeTargets = spread(sentences, Math.min(2, sentences.length), rand);
  const writtenIds = new Set<string>();
  for (const sentence of writeTargets) {
    const sameFa = sentences.filter(item => keyOf(item.fa) === keyOf(sentence.fa));
    const answers = distinct([
      sentence.text,
      ...(sentence.plain ? [sentence.plain] : []),
      ...sameFa.flatMap(item => [item.text, ...(item.plain ? [item.plain] : [])]),
    ]);
    writtenIds.add(sentence.id);
    questions.push({
      id: `write-${sentence.id}`,
      section: 'نگارش',
      kind: 'write',
      promptFa: `عبارت همین درس را برای «${sentence.fa}» بنویس.`,
      answers,
      explanationFa: `${sentence.text} — ${sentence.fa}`,
      focus: sentenceFocus(sentence),
    });
  }

  // 13) دیکته — hear it, then type it (2; skipped when audio target overlaps the writing items)
  const dictationTargets = spread(sentences.filter(item => !writtenIds.has(item.id)), Math.min(2, sentences.length), rand);
  for (const sentence of dictationTargets) {
    questions.push({
      id: `dictate-${sentence.id}`,
      section: 'دیکته',
      kind: 'write',
      promptFa: 'عبارت درس را گوش کن؛ آن را دقیق بنویس.',
      audioText: sentence.text,
      answers: distinct([sentence.text, ...(sentence.plain ? [sentence.plain] : [])]),
      explanationFa: `${sentence.text} — ${sentence.fa}`,
      focus: sentenceFocus(sentence),
    });
  }

  // 14) گفتار — say a lesson sentence aloud; the device recognizer transcribes it (1)
  if (language) {
    const spoken = [...sentences].sort((a, b) => a.text.length - b.text.length)[0];
    questions.push({
      id: `speak-${spoken.id}`,
      section: 'گفتار',
      kind: 'speak',
      promptFa: `همین عبارت را با صدای رسا بگو: «${spoken.text}»`,
      audioText: spoken.text,
      explanationFa: `${spoken.text} — ${spoken.fa}`,
      focus: sentenceFocus(spoken),
    });
  }

  // Station order: reading/listening → sentence craft → vocabulary → dialogue → writing → speaking. Every generated question is kept.
  return questions.filter(question => question.kind !== 'mcq' || question.correctIndex >= 0);
}


/** Classify a lesson sentence as خبری / پرسشی / منفی using orthographic markers only (no NLP). */
export function sentenceTypeOf(text: string, language: RealAssessmentLanguage): 'خبری' | 'پرسشی' | 'منفی' {
  const t = text.trim();
  if (/[?؟]\s*$/.test(t)) return 'پرسشی';
  if (language === 'en') {
    const raw = t.toLowerCase();
    if (/\b(not|never|no)\b/.test(raw) || /\wn't/.test(raw)) return 'منفی';
    const first = (raw.match(/[a-z']+/) ?? [''])[0]!;
    const starters = ['who', 'what', 'where', 'when', 'why', 'how', 'which', 'whom', 'whose', 'do', 'does', 'did', 'is', 'are', 'am', 'was', 'were', 'can', 'could', 'will', 'would', 'shall', 'should', 'must', 'may', 'might'];
    if (first && starters.includes(first)) return 'پرسشی';
    return 'خبری';
  }
  if (language === 'ru') {
    const toks = t.toLowerCase().replace(/[.,!؟،؛:«»“”"'()\[\]{}\-—–_/\\]/g, ' ').split(/\s+/).filter(Boolean);
    if (toks.some(token => token === 'не' || token === 'ни' || token === 'нет')) return 'منفی';
    const starters = ['кто', 'что', 'где', 'когда', 'как', 'почему', 'зачем', 'сколько', 'куда', 'откуда', 'чей', 'чья', 'чьё', 'разве', 'неужели', 'неуж'];
    if (toks.some(token => token === 'ли' || token === 'разве' || token === 'неужели' || token === 'неуж') || (toks.length && starters.includes(toks[0]!))) return 'پرسشی';
    return 'خبری';
  }
  if (language === 'tr') {
    const toks = t.toLocaleLowerCase('tr-TR').replace(/[.,!?؟،؛:«»“”"'()\[\]{}\-—–_/\\]/g, ' ').split(/\s+/).filter(Boolean);
    if (toks.some(token => token === 'değil' || token === 'yok' || token === 'hayır' || token === 'hiç')) return 'منفی';
    const starters = ['ne', 'nerede', 'nereden', 'nereye', 'nasıl', 'kim', 'kaç', 'neden', 'niye', 'hangi', 'kimin', 'neyle'];
    // The question particle is written separately; attached personal forms (mısın / musunuz …) stay one token.
    if (toks.some(token => /^(mı|mi|mu|mü)(sın|sin|sun|sün|sınız|siniz|sunuz|sünüz|yım|yim|yum|yüm|yız|yiz|yuz|yüz)?$/.test(token))
      || (toks.length && starters.includes(toks[0]!))) return 'پرسشی';
    return 'خبری';
  }
  if (language === 'de') {
    const toks = t.toLocaleLowerCase('de-DE').replace(/[.,!?؟،؛:«»“”"'()\[\]{}\-—–_/\\]/g, ' ').split(/\s+/).filter(Boolean);
    const negatives = ['nicht', 'kein', 'keine', 'keinen', 'keinem', 'keiner', 'keines', 'nie', 'nein', 'nichts', 'niemand', 'nirgends', 'nirgendwo'];
    if (toks.some(token => negatives.includes(token))) return 'منفی';
    const starters = ['wer', 'wen', 'wem', 'wessen', 'was', 'wo', 'woher', 'wohin', 'wann', 'warum', 'wieso', 'weshalb', 'wie', 'welche', 'welcher', 'welches', 'wieviel'];
    if (toks.length && starters.includes(toks[0]!)) return 'پرسشی';
    return 'خبری';
  }
  if (language === 'fr') {
    const toks = t.toLocaleLowerCase('fr-FR').replace(/[.,!?؟،؛:«»“”"’'()\[\]{}\-—–_/\\]/g, ' ').split(/\s+/).filter(Boolean);
    const negatives = ['pas', 'jamais', 'rien', 'personne', 'aucun', 'aucune', 'non', 'ni'];
    if (toks.some(token => negatives.includes(token))) return 'منفی';
    const starters = ['qui', 'que', 'qu', 'quoi', 'où', 'quand', 'pourquoi', 'comment', 'combien', 'quel', 'quelle', 'quels', 'quelles'];
    if ((toks.length && starters.includes(toks[0]!)) || (toks[0] === 'est' && toks[1] === 'ce')) return 'پرسشی';
    return 'خبری';
  }
  if (language === 'es') {
    // Spanish marks a question on both sides; the opening «¿» alone is decisive.
    if (/^¿/.test(t)) return 'پرسشی';
    const toks = t.toLocaleLowerCase('es-ES').replace(/[.,!?¿؟،؛:«»“”"'()\[\]{}\-—–_/\\]/g, ' ').split(/\s+/).filter(Boolean);
    const negatives = ['no', 'nunca', 'jamás', 'nada', 'nadie', 'ningún', 'ninguno', 'ninguna', 'tampoco'];
    if (toks.some(token => negatives.includes(token))) return 'منفی';
    const starters = ['qué', 'que', 'quién', 'quiénes', 'dónde', 'donde', 'cuándo', 'cuando', 'cómo', 'como', 'cuál', 'cuáles', 'cuánto', 'cuánta', 'cuántos', 'cuántas', 'adónde'];
    if (toks.length >= 2 && toks[0] === 'por' && toks[1] === 'qué') return 'پرسشی';
    if (toks.length && starters.includes(toks[0]!)) return 'پرسشی';
    return 'خبری';
  }
  // Arabic: strip harakat/tatweel for token comparison (same ranges as lib/arabic/text.ts).
  const stripHarakat = (value: string) => value.replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '');
  const toks = stripHarakat(t).replace(/[.,!?؟،؛:«»“”"'()\[\]{}\-—–_/\\]/g, ' ').split(/\s+/).filter(Boolean);
  // Note: no أ-prefix rule — hamzat al-istifham is indistinguishable from a present-tense (أ…) verb by spelling alone, and mislabelling declaratives was a real bug.
  const questionStarters = ['هل', 'ماذا', 'من', 'ما', 'أين', 'متى', 'كيف', 'كم', 'لماذا', 'أي'];
  if (toks.length && questionStarters.includes(toks[0]!)) return 'پرسشی';
  const negTokens = ['لا', 'لم', 'لن', 'ليس', 'ليست', 'لست', 'لستم', 'لسنا', 'لسن', 'ما', 'بلا', 'بدون', 'غير'];
  if (toks.some(token => negTokens.includes(token))) return 'منفی';
  return 'خبری';
}

const EN_AUX = ['is', 'are', 'am', 'was', 'were', 'do', 'does', 'did', 'have', 'has', 'had', 'can', 'could', 'will', 'would', 'shall', 'should', 'must', 'may', 'might'];
const EN_PRONOUNS = ['i', 'you', 'he', 'she', 'it', 'we', 'they', 'this', 'that', 'these', 'those'];
const cleanEnToken = (token: string) => token.toLowerCase().replace(/^[^a-z']+|[^a-z']+$/g, '');

const ruFirstToken = (text: string) => text.split(/\s+/).filter(Boolean)[0] ?? '';
const ruRest = (text: string) => text.split(/\s+/).filter(Boolean).slice(1).join(' ');
const stripFinalPeriod = (text: string) => text.replace(/[.!]+\s*$/, '');
const stripFinalQuestionMark = (text: string) => text.replace(/[?؟]+\s*$/, '');
const makeTransformMcq = (language: RealAssessmentLanguage, sentence: NormalizedSentence, promptFa: string, correct: string, distractors: string[], explanationFa: string, rng: () => number, id: string): RealAssessmentQuestion | null => {
  // Plain-string dedupe on purpose: punctuation differences ARE the tested concept here («?» vs «.» vs «!»), so keyOf folding must not collapse them.
  const seen = new Set<string>();
  const raw = [correct, ...distractors].filter(item => {
    const key = item.trim();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  const options = shuffle(raw.slice(0, 4), rng);
  if (options.length < 2) return null;
  return {
    id,
    section: 'تبدیل جمله',
    kind: 'mcq',
    promptFa,
    options,
    correctIndex: options.findIndex(item => item === correct),
    explanationFa,
    focus: { type: 'sentence', id: sentence.id, text: sentence.text, fa: sentence.fa },
  };
};

/** Russian safe patterns: polar questions keep word order (only the question mark changes); «не» right after the subject negates any affirmative declarative. */
export function russianTransformQuestion(sentence: NormalizedSentence, rng: () => number = Math.random): RealAssessmentQuestion | null {
  if (sentenceTypeOf(sentence.text, 'ru') !== 'خبری') return null;
  const base = stripFinalPeriod(sentence.text.trim());
  if (base.split(/\s+/).length < 2) return null;
  const wantQuestion = rng() < 0.5;
  if (wantQuestion) {
    const correct = `${base}?`;
    return makeTransformMcq('ru', sentence, `صورت پرسشیِ همین جمله کدام است؟ «${base}»`, correct,
      [`${base}.`, `${base}!`, `${ruFirstToken(base)} не ${ruRest(base)}.`],
      `در روسی پرسش بله/خیر واژه‌ها را جابه‌جا نمی‌کند؛ فقط لحن و علامت سؤال می‌آید: «${correct}»`,
      rng, `transform-ru-q-${sentence.id}`);
  }
  const correct = `${ruFirstToken(base)} не ${ruRest(base)}.`;
  return makeTransformMcq('ru', sentence, `صورت منفیِ همین جمله کدام است؟ «${base}»`, correct,
    [`${base}.`, `${base}?`, `${base}!`],
    `برای منفی کردن، «не» بلافاصله بعد از شخص آورده می‌شود: «${correct}»`,
    rng, `transform-ru-neg-${sentence.id}`);
}

/** Arabic safe pattern (also used for Iraqi): polar questions prepend «هل» to the same declarative and end with «؟» — no word-order change, no tense guessing. */
export function arabicTransformQuestion(sentence: NormalizedSentence, rng: () => number = Math.random): RealAssessmentQuestion | null {
  if (sentenceTypeOf(sentence.text, 'ar') !== 'خبری') return null;
  const raw = sentence.text.trim();
  const tokens = raw.split(/\s+/).filter(Boolean);
  if (tokens.length < 2) return null;
  const base = stripFinalPeriod(stripFinalQuestionMark(raw));
  if (keyOf(tokens[0]!) === keyOf('هل')) return null; // already marked as a yes/no question stem
  const correct = `هل ${base}؟`;
  return makeTransformMcq('ar', sentence, `کدام گزینه، صورت پرسشیِ همین جمله است؟ «${base}»`, correct,
    [`${base}.`, `${base}!`, `هل ${base}.`],
    `در عربی برای ساختن پرسشِ بله/خیر، «هل» به ابتدای جملهٔ اخباری اضافه می‌شود و پایان جمله «؟» می‌گیرد: «${correct}»`,
    rng, `transform-ar-q-${sentence.id}`);
}

/**
 * A transform stem must be a complete authored sentence, not a vocabulary fragment or a
 * courtesy formula: it ends in a full stop, starts with a capital, and is not a fixed greeting.
 * Turning «Merci beaucoup» or «un libro» into a question would teach nonsense.
 */
const TRANSFORM_FORMULAS = new Set([
  'merci', 'merci beaucoup', 'merci bien', "s'il vous plaît", "s'il te plaît", 'de rien', 'pardon', 'bonjour', 'bonsoir',
  'salut', 'bonne journée', 'bonne soirée', 'bonne nuit', 'à bientôt', 'à demain', "à tout à l'heure", 'au revoir',
  'enchanté', 'enchantée', 'bienvenue', 'bon appétit', 'félicitations', 'bravo', 'excusez-moi', 'excuse-moi',
  'gracias', 'muchas gracias', 'por favor', 'de nada', 'perdón', 'disculpe', 'disculpa', 'hola', 'buenos días',
  'buenas tardes', 'buenas noches', 'hasta luego', 'hasta mañana', 'hasta el lunes', 'adiós', 'bienvenido',
  'bienvenida', 'salud', 'buen provecho', 'felicidades', 'encantado', 'encantada', 'mucho gusto',
  'danke', 'danke schön', 'bitte', 'bitte schön', 'gern geschehen', 'entschuldigung', 'hallo', 'guten morgen',
  'guten tag', 'guten abend', 'gute nacht', 'tschüss', 'auf wiedersehen', 'willkommen', 'guten appetit',
  'teşekkürler', 'teşekkür ederim', 'lütfen', 'rica ederim', 'affedersiniz', 'merhaba', 'günaydın',
  'iyi akşamlar', 'iyi geceler', 'hoş geldiniz', 'görüşürüz', 'hoşça kal', 'evet', 'hayır', 'tamam',
  'très bien', 'avec plaisir', 'oui', 'non', 'bien', "d'accord", 'pas de problème', 'je vous en prie',
  'muy bien', 'un poco', 'sí', 'con permiso', 'lo siento', 'claro', 'vale', 'bueno', 'no pasa nada',
  'sehr gut', 'gern', 'ja', 'nein', 'alles klar', 'kein problem', 'bitte sehr',
]);
function isTransformStem(raw: string, locale: string): boolean {
  if (!/\.\s*$/.test(raw)) return false;
  // A comma or colon marks a list, a label or an attached courtesy phrase — not a clause.
  if (/[,;:]/.test(raw)) return false;
  // Exactly one sentence: a second full stop means two clauses that cannot be wrapped as one.
  if (raw.replace(/\.\s*$/, '').includes('.')) return false;
  const first = raw.charAt(0);
  if (first.toLocaleLowerCase(locale) === first.toLocaleUpperCase(locale)) return false;
  if (first !== first.toLocaleUpperCase(locale)) return false;
  const bare = raw.replace(/\.\s*$/, '').replace(/[’‘]/g, "'").trim().toLocaleLowerCase(locale);
  return !TRANSFORM_FORMULAS.has(bare);
}

/**
 * Turkish safe patterns — no verb morphology is guessed:
 *  · «… var.» ↔ «… yok.» is the existence predicate, always grammatical either way.
 *  · a nominal predicate already ending in «değil» becomes affirmative by dropping it.
 * Everything else returns null, exactly as the English/Russian rules do for unsafe shapes.
 */
export function turkishTransformQuestion(sentence: NormalizedSentence, rng: () => number = Math.random): RealAssessmentQuestion | null {
  const raw = sentence.text.trim();
  // A question or an exclamation is never a transform stem; «Evet/Hayır, …» already answers one.
  if (/[?؟!]/.test(raw)) return null;
  if (/^(evet|hayır)\b/i.test(raw)) return null;
  const base = stripFinalPeriod(raw);
  const tokens = base.split(/\s+/).filter(Boolean);
  if (tokens.length < 2) return null;
  const last = tokens[tokens.length - 1]!.toLocaleLowerCase('tr-TR');
  if (last === 'var') {
    const correct = `${tokens.slice(0, -1).join(' ')} yok.`;
    return makeTransformMcq('tr', sentence, `صورت منفیِ همین جمله کدام است؟ «${base}»`, correct,
      [`${base}.`, `${base}?`, `${tokens.slice(0, -1).join(' ')} değil.`],
      `در ترکی، «var» (هست) در جملهٔ وجودی با «yok» (نیست) عوض می‌شود؛ ترتیب واژه‌ها تغییر نمی‌کند: «${correct}»`,
      rng, `transform-tr-neg-${sentence.id}`);
  }
  if (last === 'yok') {
    const correct = `${tokens.slice(0, -1).join(' ')} var.`;
    return makeTransformMcq('tr', sentence, `صورت مثبتِ همین جمله کدام است؟ «${base}»`, correct,
      [`${base}.`, `${base}?`, `${tokens.slice(0, -1).join(' ')} değil.`],
      `«yok» یعنی «نیست»؛ صورت مثبتِ همان جمله با «var» ساخته می‌شود: «${correct}»`,
      rng, `transform-tr-pos-${sentence.id}`);
  }
  if (last === 'değil') {
    const correct = `${tokens.slice(0, -1).join(' ')}.`;
    return makeTransformMcq('tr', sentence, `صورت مثبتِ همین جمله کدام است؟ «${base}»`, correct,
      [`${base}.`, `${base}?`, `${tokens.slice(0, -1).join(' ')} yok.`],
      `«değil» ابزار منفی‌کردنِ جملهٔ اسمی است؛ با برداشتن آن، همان جمله مثبت می‌شود: «${correct}»`,
      rng, `transform-tr-pos-${sentence.id}`);
  }
  // «Bu/Şu/O …» is a third-person nominal subject: the predicate takes «değil» with no
  // personal ending. Only a plain nominal predicate qualifies — never a conjugated verb,
  // an infinitive, or a predicate that already carries a personal suffix.
  const first = tokens[0]!.toLocaleLowerCase('tr-TR');
  if (!isTransformStem(raw, 'tr-TR')) return null;
  if (!['bu', 'şu', 'o'].includes(first) || tokens.length > 7 || base.includes(',')) return null;
  if (sentenceTypeOf(base, 'tr') !== 'خبری') return null;
  if (/(yor|acak|ecek|malı|meli|mış|miş|muş|müş|dı|di|du|dü|tı|ti|tu|tü)/.test(last)) return null;
  if (/(mak|mek)$/.test(last)) return null;
  if (/(y?[ıiuü]m|s?[ıiuü]n|s?[ıiuü]n[ıiuü]z|y?[ıiuü]z|lar|ler)$/.test(last)) return null;
  const negative = `${base} değil.`;
  return makeTransformMcq('tr', sentence, `صورت منفیِ همین جمله کدام است؟ «${base}»`, negative,
    [`${base}.`, `${base}?`, `${base} yok.`],
    `جملهٔ اسمیِ سوم‌شخص با «değil» منفی می‌شود و ترتیب واژه‌ها تغییر نمی‌کند: «${negative}»`,
    rng, `transform-tr-neg-${sentence.id}`);
}

/**
 * German safe pattern: with a form of «sein», «nicht» directly after the verb is always
 * grammatical. Removing that same «nicht» gives the affirmative back. No other verb is touched.
 */
const DE_SEIN = ['bin', 'bist', 'ist', 'sind', 'seid', 'war', 'warst', 'waren', 'wart'];
const DE_MODAL = ['kann', 'kannst', 'können', 'könnt', 'muss', 'musst', 'müssen', 'müsst', 'will', 'willst', 'wollen', 'wollt', 'soll', 'sollst', 'sollen', 'sollt', 'darf', 'darfst', 'dürfen', 'dürft', 'mag', 'magst', 'mögen', 'mögt', 'möchte', 'möchtest', 'möchten', 'möchtet'];
const deToken = (token: string) => token.toLocaleLowerCase('de-DE').replace(/[^a-zäöüß]/g, '');
/** «kein» takes exactly the endings of «ein». */
const DE_EIN: Record<string, string> = { ein: 'kein', eine: 'keine', einen: 'keinen', einem: 'keinem', einer: 'keiner', eines: 'keines' };
const DE_NUMERALS = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf', 'zwanzig', 'dreißig', 'hundert'];
export function germanTransformQuestion(sentence: NormalizedSentence, rng: () => number = Math.random): RealAssessmentQuestion | null {
  const raw = sentence.text.trim();
  if (/[?؟!:]/.test(raw)) return null;
  if (/^(ja|nein)\b/i.test(raw)) return null;
  if (!isTransformStem(raw, 'de-DE')) return null;
  const base = stripFinalPeriod(raw);
  const tokens = base.split(/\s+/).filter(Boolean);
  if (tokens.length < 3 || tokens.length > 9) return null;
  const clean = tokens.map(deToken);
  // Removing «nicht» always yields a grammatical affirmative — word order never changes.
  const nichtIndex = clean.indexOf('nicht');
  if (nichtIndex >= 0) {
    const affirmative = [...tokens.slice(0, nichtIndex), ...tokens.slice(nichtIndex + 1)].join(' ');
    if (!affirmative.trim()) return null;
    const correct = `${affirmative}.`;
    return makeTransformMcq('de', sentence, `صورت مثبتِ همین جمله کدام است؟ «${base}»`, correct,
      [`${base}.`, `${base}?`, `${tokens[0]} nicht ${tokens.slice(1).join(' ')}.`],
      `«nicht» تنها نشانهٔ منفی‌سازی است؛ با برداشتن آن، ترتیب واژه‌ها دست‌نخورده می‌ماند و جمله مثبت می‌شود: «${correct}»`,
      rng, `transform-de-pos-${sentence.id}`);
  }
  if (clean.some(token => ['kein', 'keine', 'keinen', 'keinem', 'keiner', 'keines', 'nie', 'nichts', 'niemand'].includes(token))) return null;
  // «sein»: «nicht» directly after the verb is always grammatical.
  const verbIndex = clean.findIndex(token => DE_SEIN.includes(token));
  if (verbIndex >= 1 && verbIndex < tokens.length - 1) {
    const next = clean[verbIndex + 1]!;
    // A numeral is negated contrastively, not with a plain «nicht» — leave it out.
    if (DE_NUMERALS.includes(next) || /^\d+$/.test(next)) return null;
    // An indefinite noun is negated with «kein», which declines exactly like «ein».
    if (DE_EIN[next]) {
      const replaced = [...tokens];
      replaced[verbIndex + 1] = tokens[verbIndex + 1]!.replace(/ein/i, DE_EIN[next]!);
      const correct = `${replaced.join(' ')}.`;
      return makeTransformMcq('de', sentence, `صورت منفیِ همین جمله کدام است؟ «${base}»`, correct,
        [`${base}.`, `${base}?`, `${[...tokens.slice(0, verbIndex + 1), 'nicht', ...tokens.slice(verbIndex + 1)].join(' ')}.`],
        `در آلمانی اسمِ نکره با «kein» منفی می‌شود، نه با «nicht ein»؛ «kein» دقیقاً مثل «ein» صرف می‌شود: «${correct}»`,
        rng, `transform-de-kein-${sentence.id}`);
    }
    const correct = `${[...tokens.slice(0, verbIndex + 1), 'nicht', ...tokens.slice(verbIndex + 1)].join(' ')}.`;
    return makeTransformMcq('de', sentence, `صورت منفیِ همین جمله کدام است؟ «${base}»`, correct,
      [`${base}.`, `${base}?`, `${tokens[0]} nicht ${tokens.slice(1).join(' ')}.`],
      `با فعلِ «sein»، «nicht» بلافاصله بعد از فعل قرار می‌گیرد: «${correct}»`,
      rng, `transform-de-neg-${sentence.id}`);
  }
  // «Subjekt + Modalverb + Infinitiv» (exactly three words): «nicht» stands before the infinitive.
  if (tokens.length === 3 && DE_MODAL.includes(clean[1]!) && /en$/.test(clean[2]!)) {
    const correct = `${tokens[0]} ${tokens[1]} nicht ${tokens[2]}.`;
    return makeTransformMcq('de', sentence, `صورت منفیِ همین جمله کدام است؟ «${base}»`, correct,
      [`${base}.`, `${base}?`, `${tokens[0]} nicht ${tokens[1]} ${tokens[2]}.`],
      `در جملهٔ «فاعل + فعل کمکی + مصدر»، «nicht» درست پیش از مصدر می‌آید: «${correct}»`,
      rng, `transform-de-neg-${sentence.id}`);
  }
  return null;
}

/**
 * French safe patterns: «Est-ce que …?» turns any declarative into a yes/no question with no
 * word-order change (elided to «Est-ce qu'» before a vowel); «ne … pas» is removed for the affirmative.
 */
export function frenchTransformQuestion(sentence: NormalizedSentence, rng: () => number = Math.random): RealAssessmentQuestion | null {
  const raw = sentence.text.trim();
  if (/[?؟!]/.test(raw)) return null;
  const base = stripFinalPeriod(raw);
  const tokens = base.split(/\s+/).filter(Boolean);
  if (tokens.length < 2) return null;
  if (!isTransformStem(raw, 'fr-FR')) return null;
  const lower = base.toLocaleLowerCase('fr-FR');
  const negative = /\b(ne|n')\b|\bn'\S/i.test(base) && /\bpas\b/i.test(base);
  if (negative && /\bpas\s+(de|d')\b/i.test(base)) return null;
  if (negative) {
    const affirmative = base
      .replace(/\bn'\s*/i, '').replace(/\bne\s+/i, '')
      .replace(/\s*\bpas\b\s*/i, ' ')
      .replace(/\s+/g, ' ').trim();
    if (!affirmative || keyOf(affirmative) === keyOf(base)) return null;
    const correct = `${affirmative.charAt(0).toLocaleUpperCase('fr-FR')}${affirmative.slice(1)}.`;
    return makeTransformMcq('fr', sentence, `صورت مثبتِ همین جمله کدام است؟ «${base}»`, correct,
      [`${base}.`, `${base} ?`, `Est-ce que ${lower} ?`],
      `در فرانسوی «ne … pas» دو تکهٔ منفی‌سازی‌اند؛ با برداشتن هر دو، جمله مثبت می‌شود: «${correct}»`,
      rng, `transform-fr-pos-${sentence.id}`);
  }
  if (/\b(pas|jamais|rien|personne)\b/i.test(base)) return null;
  const elide = /^[aeiouâàäéèêëîïôöûüùh]/i.test(base);
  const stem = elide ? `Est-ce qu'${base.charAt(0).toLocaleLowerCase('fr-FR')}${base.slice(1)}` : `Est-ce que ${base.charAt(0).toLocaleLowerCase('fr-FR')}${base.slice(1)}`;
  const correct = `${stem} ?`;
  return makeTransformMcq('fr', sentence, `صورت پرسشیِ همین جمله کدام است؟ «${base}»`, correct,
    [`${base}.`, `${base} ?`, `${stem}.`],
    `«Est-ce que» ابتدای جملهٔ اخباری می‌آید و ترتیب واژه‌ها را تغییر نمی‌دهد؛ پیش از واکه به «Est-ce qu'» کوتاه می‌شود: «${correct}»`,
    rng, `transform-fr-q-${sentence.id}`);
}

/**
 * Spanish safe patterns: a yes/no question only needs «¿ … ?» (word order is unchanged),
 * and a leading «No » is dropped for the affirmative.
 */
export function spanishTransformQuestion(sentence: NormalizedSentence, rng: () => number = Math.random): RealAssessmentQuestion | null {
  const raw = sentence.text.trim();
  if (/[¿?؟!]/.test(raw)) return null;
  if (!isTransformStem(raw, 'es-ES')) return null;
  const base = stripFinalPeriod(raw);
  const tokens = base.split(/\s+/).filter(Boolean);
  if (tokens.length < 2) return null;
  if (tokens[0]!.toLocaleLowerCase('es-ES') === 'no') {
    // «No pasa nada» needs «algo» in the affirmative, so a second negative word blocks the rule.
    if (tokens.slice(1).some(token => ['nada', 'nadie', 'nunca', 'jamás', 'ningún', 'ninguno', 'ninguna', 'tampoco'].includes(token.toLocaleLowerCase('es-ES')))) return null;
    const rest = tokens.slice(1).join(' ');
    const correct = `${rest.charAt(0).toLocaleUpperCase('es-ES')}${rest.slice(1)}.`;
    return makeTransformMcq('es', sentence, `صورت مثبتِ همین جمله کدام است؟ «${base}»`, correct,
      [`${base}.`, `¿${base}?`, `¿${rest}?`],
      `در اسپانیایی «no» پیش از فعل، جمله را منفی می‌کند؛ با برداشتن آن جمله مثبت می‌شود: «${correct}»`,
      rng, `transform-es-pos-${sentence.id}`);
  }
  if (sentenceTypeOf(base, 'es') !== 'خبری') return null;
  const correct = `¿${base}?`;
  return makeTransformMcq('es', sentence, `صورت پرسشیِ همین جمله کدام است؟ «${base}»`, correct,
    [`${base}.`, `${base}?`, `¿${base}.`],
    `در اسپانیایی پرسشِ بله/خیر ترتیب واژه‌ها را عوض نمی‌کند؛ فقط «¿» در آغاز و «?» در پایان می‌آید: «${correct}»`,
    rng, `transform-es-q-${sentence.id}`);
}

/** Same-kind transformation for every language — only rules that always produce grammatical output. */
export function transformQuestionFor(language: RealAssessmentLanguage, sentence: NormalizedSentence, rng: () => number = Math.random): RealAssessmentQuestion | null {
  if (language === 'en') return englishTransformQuestion(sentence, rng);
  if (language === 'ru') return russianTransformQuestion(sentence, rng);
  if (language === 'tr') return turkishTransformQuestion(sentence, rng);
  if (language === 'de') return germanTransformQuestion(sentence, rng);
  if (language === 'fr') return frenchTransformQuestion(sentence, rng);
  if (language === 'es') return spanishTransformQuestion(sentence, rng);
  return arabicTransformQuestion(sentence, rng);
}

/** Reproduce a lesson sentence in its negative or interrogative form (English safe patterns only). */
export function englishTransformQuestion(sentence: NormalizedSentence, rng: () => number = Math.random): RealAssessmentQuestion | null {
  const original = sentence.text.trim();
  if (/[?؟!]/.test(original)) return null;
  if (/(^|\s)(not|never)\b|n't/i.test(original)) return null;
  const tokens = original.split(/\s+/);
  const cleaned = tokens.map(cleanEnToken);
  const auxIndex = cleaned.findIndex(token => EN_AUX.includes(token));
  if (auxIndex < 0) return null;
  const negativeTokens = [...tokens];
  negativeTokens[auxIndex] = `${tokens[auxIndex]!} not`;
  const negativeTarget = negativeTokens.join(' ');
  let questionTarget: string | null = null;
  if (EN_PRONOUNS.includes(cleaned[0]!) && auxIndex > 0) {
    const aux = tokens[auxIndex]!;
    const auxCased = aux.charAt(0).toUpperCase() + aux.slice(1).toLowerCase();
    const rest = [...tokens.slice(1, auxIndex), ...tokens.slice(auxIndex + 1)];
    const subjectWord = cleaned[0] === 'i' ? 'I' : cleaned[0]!;
    questionTarget = `${auxCased} ${subjectWord} ${rest.join(' ')}`.replace(/[.!]+$/, '?');
    if (!/[?؟]$/.test(questionTarget)) questionTarget = `${questionTarget}?`;
  }
  const wantQuestion = questionTarget !== null && rng() < 0.5;
  let correct: string; let mode: 'neg' | 'q';
  if (wantQuestion && questionTarget !== null) { correct = questionTarget; mode = 'q'; } else { correct = negativeTarget; mode = 'neg'; }
  const promptFa = mode === 'neg'
    ? `صورت منفیِ همین جمله کدام است؟ «${original}»`
    : `پرسشیِ همین جمله کدام است؟ «${original}»`;
  const distractors = [...new Set([original, mode === 'neg' ? questionTarget : negativeTarget].filter((item): item is string => Boolean(item)))]
    .filter(item => keyOf(item) !== keyOf(correct));
  if (distractors.length === 0) return null;
  const options = shuffle(distinct([correct, ...distractors]).slice(0, 4), rng);
  const focus: RealAssessmentFocus = { type: 'sentence', id: sentence.id, text: sentence.text, fa: sentence.fa };
  return {
    id: `transform-${mode}-${sentence.id}`,
    section: 'تبدیل جمله',
    kind: 'mcq',
    promptFa,
    options,
    correctIndex: options.findIndex(item => keyOf(item) === keyOf(correct)),
    explanationFa: correct,
    focus,
  };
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

export interface RealAssessmentResult { percent: number; correct: number; total: number; at: string; attempts: number; /** True once the learner met the mastery bar (overall ≥75, شنیدن ≥80, نگارش+دیکته ≥80); never un-sets. */ mastered?: boolean }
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
        results[key] = { percent: Math.max(0, Math.min(100, Math.round(percent))), correct: Math.round(correct), total: Math.max(1, Math.round(total)), at: entry.at, attempts, ...((entry as { mastered?: unknown }).mastered === true ? { mastered: true } : {}) };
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
  const mastered = !!previous?.mastered || !!incoming.mastered || undefined;
  const withFlags = (value: RealAssessmentResult): RealAssessmentResult => {
    const next = { ...value, attempts };
    if (mastered) next.mastered = true; else delete next.mastered;
    return next;
  };
  const better = !previous || incoming.percent > previous.percent
    || (incoming.percent === previous.percent && incoming.at > previous.at);
  if (better) return { version: 1, results: { ...store.results, [key]: withFlags(incoming) } };
  if (!previous) return { version: 1, results: { ...store.results, [key]: withFlags(incoming) } };
  return { version: 1, results: { ...store.results, [key]: withFlags(previous) } };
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

// ---------- Error-analysis log (most-missed sections & vocabulary, per language) ----------

export const REAL_ASSESSMENT_ERRORS_KEY = 'lesson_real_assessment_errors_v1';
export interface RealAssessmentErrorEntry { kind: 'section' | 'vocab' | 'sentence'; label: string; count: number; lastAt: string }
type RealAssessmentErrorsShape = { version: 1; entries: Record<string, RealAssessmentErrorEntry> };
const ERROR_STORE_LIMIT = 400;

export function parseRealAssessmentErrors(raw: string | null): RealAssessmentErrorsShape {
  if (!raw) return { version: 1, entries: {} };
  try {
    const parsed = JSON.parse(raw) as Partial<RealAssessmentErrorsShape> | null;
    if (!parsed || parsed.version !== 1 || !parsed.entries || typeof parsed.entries !== 'object') return { version: 1, entries: {} };
    const entries: Record<string, RealAssessmentErrorEntry> = {};
    for (const [key, value] of Object.entries(parsed.entries)) {
      const entry = value as Partial<RealAssessmentErrorEntry> | null;
      if (entry && (entry.kind === 'section' || entry.kind === 'vocab' || entry.kind === 'sentence')
        && typeof entry.label === 'string' && entry.label.trim().length > 0
        && Number.isFinite(Number(entry.count)) && typeof entry.lastAt === 'string') {
        entries[key] = { kind: entry.kind, label: entry.label.slice(0, 200), count: Math.max(1, Math.round(Number(entry.count))), lastAt: entry.lastAt };
      }
    }
    return { version: 1, entries };
  } catch {
    return { version: 1, entries: {} };
  }
}

const errorKeyOf = (language: RealAssessmentLanguage, kind: RealAssessmentErrorEntry['kind'], label: string) =>
  `${language}:${kind}:${keyOf(label).slice(0, 120)}`;

/** Merge wrong-answer misses from one attempt into the cumulative local log. Never throws. */
export async function recordRealAssessmentErrors(language: RealAssessmentLanguage, misses: ReadonlyArray<{ section: string; focus?: RealAssessmentFocus }>): Promise<void> {
  if (misses.length === 0) return;
  try {
    const raw = Platform.OS === 'web'
      ? (typeof window === 'undefined' ? null : window.localStorage.getItem(REAL_ASSESSMENT_ERRORS_KEY))
      : await AsyncStorage.getItem(REAL_ASSESSMENT_ERRORS_KEY);
    const store = parseRealAssessmentErrors(raw);
    const now = new Date().toISOString();
    const bump = (kind: RealAssessmentErrorEntry['kind'], label: string) => {
      const key = errorKeyOf(language, kind, label);
      const previous = store.entries[key];
      store.entries[key] = { kind, label: label.slice(0, 200), count: (previous?.count ?? 0) + 1, lastAt: now };
    };
    for (const miss of misses) {
      bump('section', miss.section);
      if (miss.focus?.type === 'vocab') bump('vocab', `${miss.focus.word} — ${miss.focus.meaning}`);
      else if (miss.focus?.type === 'sentence') bump('sentence', miss.focus.text);
    }
    // Cap the log: keep the 400 heaviest entries so storage stays small.
    const ordered = Object.entries(store.entries).sort((a, b) => b[1].count - a[1].count);
    if (ordered.length > ERROR_STORE_LIMIT) {
      const keep = new Set(ordered.slice(0, ERROR_STORE_LIMIT).map(([key]) => key));
      for (const key of Object.keys(store.entries)) if (!keep.has(key)) delete store.entries[key];
    }
    const serialized = JSON.stringify(store);
    if (Platform.OS === 'web') {
      if (typeof window === 'undefined') return;
      window.localStorage.setItem(REAL_ASSESSMENT_ERRORS_KEY, serialized);
    } else {
      await AsyncStorage.setItem(REAL_ASSESSMENT_ERRORS_KEY, serialized);
    }
  } catch {
    // best effort only
  }
}

/** Top-N heaviest misses for a language, heaviest first. Never throws. */
export async function readRealAssessmentErrorsTop(language: RealAssessmentLanguage, limit = 5): Promise<RealAssessmentErrorEntry[]> {
  try {
    const raw = Platform.OS === 'web'
      ? (typeof window === 'undefined' ? null : window.localStorage.getItem(REAL_ASSESSMENT_ERRORS_KEY))
      : await AsyncStorage.getItem(REAL_ASSESSMENT_ERRORS_KEY);
    const store = parseRealAssessmentErrors(raw);
    const prefix = `${language}:`;
    return Object.entries(store.entries)
      .filter(([key]) => key.startsWith(prefix))
      .map(([, value]) => value)
      .sort((a, b) => b.count - a.count || b.lastAt.localeCompare(a.lastAt))
      .slice(0, limit);
  } catch {
    return [];
  }
}

export async function saveRealAssessmentResult(language: RealAssessmentLanguage, lessonId: string, correct: number, total: number, extra?: { mastered?: boolean }): Promise<RealAssessmentResult> {
  const existing = await readRealAssessmentStore();
  const previousAttempts = existing.results[storeKey(language, lessonId)]?.attempts ?? 0;
  const incoming: RealAssessmentResult = { percent: total > 0 ? Math.round((correct / total) * 100) : 0, correct, total, at: new Date().toISOString(), attempts: previousAttempts + 1, ...(extra?.mastered ? { mastered: true } : {}) };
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

/** The seven-station arc of a «سنجش واقعی» attempt: reading/listening first, then sentence craft, vocabulary, dialogue, writing and finally speaking. */
export type RealAssessmentStationId = 'meaning' | 'listening' | 'sentence' | 'vocab' | 'dialogue' | 'writing' | 'speaking';
export interface RealAssessmentStation {
  id: RealAssessmentStationId;
  title: string;
  hint: string;
  sections: readonly RealAssessmentSection[];
}

export const ASSESSMENT_STATIONS: readonly RealAssessmentStation[] = [
  {
    id: 'meaning',
    title: 'معنا و بازیابی',
    hint: 'معنای عبارت‌ها را تشخیص بده و صورت درستشان را از متن همین درس پیدا کن.',
    sections: ['درک معنی', 'بازیابی فعال'],
  },
  {
    id: 'listening',
    title: 'شنیدن',
    hint: 'صدا را گوش کن و معنی درست را انتخاب کن.',
    sections: ['شنیدن'],
  },
  {
    id: 'sentence',
    title: 'جمله‌سازی',
    hint: 'واژه‌ها را به ترتیب بچین و ساختار جمله را بشناس.',
    sections: ['ترتیب واژه‌ها', 'ساختار جمله', 'تبدیل جمله'],
  },
  {
    id: 'vocab',
    title: 'واژگان',
    hint: 'واژه‌های همین درس را مثل کف دستت بشناس.',
    sections: ['واژگان', 'جاخالی جمله', 'غلط‌یابی', 'تطبیق واژگان'],
  },
  {
    id: 'dialogue',
    title: 'گفت‌وگو',
    hint: 'گفت‌وگوی پایان درس را دنبال کن.',
    sections: ['درک گفت‌وگو'],
  },
  {
    id: 'writing',
    title: 'نگارش',
    hint: 'بدون نگاه به درس، با قلمت بنویس.',
    sections: ['نگارش', 'دیکته'],
  },
  {
    id: 'speaking',
    title: 'گفتار',
    hint: 'با صدای رسا، همان عبارت درس را بگو.',
    sections: ['گفتار'],
  },
];

const STATION_INDEX_BY_SECTION = ASSESSMENT_STATIONS.reduce((map, station, index) => {
  for (const section of station.sections) map[section] = index;
  return map;
}, {} as Record<RealAssessmentSection, number>);

export function stationIndexForSection(section: RealAssessmentSection): number {
  return STATION_INDEX_BY_SECTION[section] ?? 0;
}

export interface RealAssessmentStationGroup {
  station: RealAssessmentStation;
  sections: readonly RealAssessmentSection[];
  startIndex: number;
  endIndex: number;
  questions: RealAssessmentQuestion[];
}

/** Group a generated question list into its contiguous station runs (builder emits questions in station order). */
export function groupIntoStations(questions: readonly RealAssessmentQuestion[]): RealAssessmentStationGroup[] {
  const out: RealAssessmentStationGroup[] = [];
  questions.forEach((question, index) => {
    const station = ASSESSMENT_STATIONS[stationIndexForSection(question.section)]!;
    const last = out[out.length - 1];
    if (last && last.station.id === station.id) {
      last.questions.push(question);
      last.endIndex = index;
    } else {
      out.push({ station, sections: station.sections, startIndex: index, endIndex: index, questions: [question] });
    }
  });
  return out;
}

/**
 * One remedial (unscored) question, built from the same lesson, targeting the most recent missed
 * sentence. Used when a learner misses two questions in a row — it never reaches the score, the
 * report card or the mistake log; it only re-drills the sentence that tripped them up.
 */
export function buildRemedialQuestion(
  lesson: NormalizedAssessmentLesson,
  seed: number,
  missed: ReadonlyArray<RealAssessmentFocus | undefined> = [],
): RealAssessmentQuestion | null {
  const rand = mulberry32((seed >>> 0) || 1);
  const sentences = lesson.sentences.filter(item => item.text.trim() && item.fa.trim());
  if (sentences.length < 2) return null;
  const missedFocus = [...missed].reverse().find(focus => focus?.type === 'sentence');
  const missedId = missedFocus && missedFocus.type === 'sentence' ? missedFocus.id : null;
  const found = missedId ? sentences.find(item => item.id === missedId) : undefined;
  const target = found ?? sentences[Math.floor(rand() * sentences.length)]!;
  const meaningPool = distinct([...sentences.map(item => item.fa), ...(lesson.poolSentences ?? []).map(item => item.fa)]);
  const distractors = distinct(shuffle(meaningPool.filter(value => keyOf(value) !== keyOf(target.fa)), rand)).slice(0, 3);
  const options = distinct(shuffle([target.fa, ...distractors], rand));
  if (options.length < 2) return null;
  return {
    id: `remedial-${target.id}-${Math.floor(rand() * 1e9)}`,
    section: 'درک معنی',
    kind: 'mcq',
    promptFa: `سؤال کمکی (بدون نمره) — «${target.text}» چه معنایی دارد؟`,
    options,
    correctIndex: options.findIndex(option => keyOf(option) === keyOf(target.fa)),
    explanationFa: `${target.text} — ${target.fa}`,
    focus: { type: 'sentence', id: target.id, text: target.text, fa: target.fa },
  };
}
