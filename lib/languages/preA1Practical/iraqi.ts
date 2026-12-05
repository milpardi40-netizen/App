import { shuffleChecks } from '../../shuffleChecks';
import type { IraqiCheck, IraqiLesson, IraqiSentence, IraqiVocabularyItem } from '../../iraqi/content';
import plans from './iraqi.json';
import roots from './iraqiRoots.json';
import type { PracticalRow } from './model';

/**
 * Iraqi (Baghdadi) Pre-A1 is split into two tracks that share the same twenty lesson IDs:
 *
 *  - WORD TRACK (1–5, 8–10, 12–14, 16, 17): the «واژه‌های شاخص» bank carries one standalone word
 *    per row with its Persian meaning and a reading aid. No pronouns, verbs, prepositions,
 *    demonstratives, possessive suffixes or grammar rules are taught as vocabulary, and no row is
 *    a multiword combination. Lessons 1, 3 and 4 keep every authored sentence and only lose the
 *    non-word entries from their vocabulary; the other word lessons teach the words directly.
 *  - SENTENCE TRACK (6, 7, 11, 15, 18, 19): the authored phrases, requests, combinations and
 *    conversations stay exactly as they were written. They are NOT deleted — they simply stop
 *    feeding the standalone word bank.
 *
 * The capstone (20) assesses both: standalone words and the phrases built from them.
 */
const WORD_TRACK = new Set([
  'iq-prea1-01-first-words-politeness',
  'iq-prea1-02-first-words-core-nouns',
  'iq-prea1-03-basic-family-home-objects',
  'iq-prea1-04-food-colors-numbers-places',
  'iq-prea1-05-adjectives-verbs-time-feelings',
  'iq-prea1-08-word-pairs-nouns-adjectives',
  'iq-prea1-09-word-pairs-verbs-time-place',
  'iq-prea1-10-first-sentences-identity',
  'iq-prea1-12-simple-questions-who-what-where',
  'iq-prea1-13-simple-questions-yesno-count-age',
  'iq-prea1-14-basic-grammar-nouns-pronouns',
  'iq-prea1-16-everyday-people-family-home-class',
  'iq-prea1-17-everyday-shopping-food-directions',
]);

/** True when this Pre-A1 lesson teaches standalone words only. */
export function isIraqiWordTrack(lessonId: string): boolean {
  return WORD_TRACK.has(lessonId);
}

/** Bumped whenever the word bank changes, so stored evidence from the old items cannot pass. */
export const IRAQI_WORD_TRACK_REVISION = 'iq-prea1-word-track-v2';

type KeepWord = readonly [word: string, meaning: string];
interface KeepPlan {
  mode: 'keep';
  label: string;
  tip: string;
  words: readonly KeepWord[];
}
interface RowsPlan {
  mode: 'rows';
  label: string;
  goal: string;
  scene: string;
  tip: string;
  change: string;
  rows: readonly PracticalRow[];
}
type IraqiPlan = KeepPlan | RowsPlan;

const HARAKAT = /[\u064B-\u065F\u0670\u0640]/g;
const strip = (text: string) => text.replace(HARAKAT, '');
/** Iraqi glues «و» and «ب/ف/ل/ك» to the next word; the glued and the bare token both count. */
const tokensOf = (text: string) => {
  const bare = strip(text).split(/[^\u0621-\u064A\u0671-\u06D3]+/).filter(Boolean);
  const forms = new Set<string>();
  for (const token of bare) {
    const stems = token.length > 2 && token.startsWith('و') ? [token, token.slice(1)] : [token];
    for (const stem of stems) {
      forms.add(stem);
      if (stem.length > 3 && 'بفلک'.includes(stem[0])) forms.add(stem.slice(1));
    }
  }
  return forms;
};

const rootOf = (word: string) => (roots as Record<string, string>)[word];

/** Every standalone word of a lesson, in teaching order, with its Persian meaning. */
function lessonWords(lesson: IraqiLesson, plan: IraqiPlan): KeepWord[] {
  if (plan.mode === 'rows') return plan.rows.map(row => [row[3], row[4]] as const);
  return keepPlan(lesson, plan).flatMap(sentence => sentence.vocabulary.map(item => [item.word, item.meaning] as const));
}

/**
 * The word bank of a «keep» lesson: the authored sentence stays untouched, but its vocabulary
 * lists only the standalone words that the sentence actually contains. Verbs, prepositions,
 * possessive forms and multiword combinations leave the bank without touching the sentence.
 * A word is introduced once per lesson; a sentence whose only word already appeared keeps it,
 * because every Iraqi sentence must carry at least one vocabulary item.
 */
function keepPlan(lesson: IraqiLesson, plan: KeepPlan): IraqiSentence[] {
  const used = new Set<string>();
  const match = (sentence: IraqiSentence, fresh: boolean) => {
    const tokens = tokensOf(sentence.ar);
    return plan.words.filter(([word]) => tokens.has(strip(word)) && (!fresh || !used.has(word)));
  };
  return lesson.sentences.map(sentence => {
    const hits = match(sentence, true);
    const chosen = hits.length ? hits : match(sentence, false).slice(0, 1);
    const vocabulary: IraqiVocabularyItem[] = chosen.map(([word, meaning]) => {
      used.add(word);
      const root = rootOf(word) ?? sentence.vocabulary.find(item => item.word === word)?.root;
      return { word, meaning, ...(root ? { root } : {}), core: true };
    });
    return { ...sentence, vocabulary };
  });
}

/**
 * Assessment for the word track. Every skill asks about a standalone word: hear it, read its
 * meaning, write it, or pick the word for a meaning. Nothing here tests a pronoun, a gender
 * rule, negation or word order — those belong to the sentence track.
 */
function wordChecks(lesson: IraqiLesson, words: readonly KeepWord[]): IraqiCheck[] {
  const pool = words.map(([word]) => word);
  const meanings = [...new Set(words.map(([, meaning]) => meaning))];
  const others = <T,>(list: readonly T[], correct: T, count: number): T[] => {
    const rest = list.filter(item => item !== correct);
    const start = list.indexOf(correct);
    return Array.from({ length: count }, (_, i) => rest[(start + i) % rest.length]);
  };
  const checks = (lesson.checks ?? []).map((check, index) => {
    const [word, meaning] = words[(index * 3 + 1) % words.length];
    const id = `${check.id}:${IRAQI_WORD_TRACK_REVISION}`;
    if (check.skill === 'writing') {
      return {
        id, skill: check.skill, prompt: 'واژهٔ عراقیِ تمرین‌شده را بنویسید.', source: meaning,
        options: [word, ...others(pool, word, 3)], answers: [word],
        explanation: `${word} یعنی ${meaning}. اعراب‌گذاری در پاسخ اجباری نیست.`,
      };
    }
    if (check.skill === 'grammar') {
      return {
        id, skill: check.skill, prompt: `کدام واژه به معنی «${meaning}» است؟`,
        options: [word, ...others(pool, word, 3)], answers: [word],
        explanation: `${word} یعنی ${meaning}. این بخش واژهٔ مستقل را می‌سنجد، نه قاعدهٔ دستوری.`,
      };
    }
    if (check.skill === 'listening') {
      return {
        id, skill: check.skill, prompt: 'همان واژه‌ای را که می‌شنوید انتخاب کنید.', audio: word,
        options: [word, ...others(pool, word, 3)], answers: [word],
        explanation: `${word} — ${meaning}`,
      };
    }
    return {
      id, skill: check.skill, prompt: `در همین درس، «${word}» چه معنی می‌دهد؟`, source: word,
      options: [meaning, ...others(meanings, meaning, 3)], answers: [meaning],
      explanation: `${word} — ${meaning}`,
    };
  });
  const shuffled = shuffleChecks(`${lesson.id}:${IRAQI_WORD_TRACK_REVISION}`, checks.map(check => ({
    promptFa: check.prompt, choices: check.options ?? [], correctIndex: 0, explanationFa: check.explanation,
  })));
  return checks.map((check, index) => ({ ...check, options: shuffled[index].choices }));
}

const CAPSTONE = 'iq-prea1-20-language-skills-capstone';

/**
 * The closing assessment covers BOTH tracks. The first four items ask for a standalone word
 * (read it, hear it, write it, name it); the last four keep the authored phrase-level items of
 * the Karbala scene. No item tests a pronoun, a gender rule or word formation.
 */
function capstoneChecks(lesson: IraqiLesson): IraqiCheck[] {
  const words: readonly KeepWord[] = [['الفندق', 'هتل'], ['اليمين', 'راست (جهت)'], ['الأكلة', 'غذا'], ['زيارة', 'زیارت']];
  const pool = ['الفندق', 'اليمين', 'الأكلة', 'زيارة', 'الاستقبال', 'بكم'];
  const meanings = ['هتل', 'راست (جهت)', 'غذا', 'زیارت', 'میزبانی', 'چند (قیمت)'];
  return (lesson.checks ?? []).map((check, index) => {
    if (index >= 4) return check;
    const [word, meaning] = words[index];
    const id = `${check.id}:${IRAQI_WORD_TRACK_REVISION}`;
    const distractors = pool.filter(item => item !== word).slice(0, 3);
    if (check.skill === 'reading') {
      return { id, skill: check.skill, prompt: `واژهٔ «${word}» در عراقی چه معنی می‌دهد؟`, source: word, options: [meaning, ...meanings.filter(item => item !== meaning).slice(0, 3)], answers: [meaning], explanation: `${word} — ${meaning}` };
    }
    if (check.skill === 'listening') {
      return { id, skill: check.skill, prompt: 'واژهٔ مستقلی را که می‌شنوید انتخاب کنید.', audio: word, options: [word, ...distractors], answers: [word], explanation: `${word} — ${meaning}` };
    }
    if (check.skill === 'writing') {
      return { id, skill: check.skill, prompt: 'واژهٔ عراقیِ تمرین‌شده را بنویسید.', source: meaning, options: [word, ...distractors], answers: [word], explanation: `${word} یعنی ${meaning}. اعراب‌گذاری در پاسخ اجباری نیست.` };
    }
    return { id, skill: check.skill, prompt: `کدام واژه به معنی «${meaning}» است؟`, options: [word, ...distractors], answers: [word], explanation: `${word} یعنی ${meaning}. این بخش واژهٔ مستقل را می‌سنجد، نه قاعدهٔ دستوری.` };
  });
}

export function enrichIraqiPreA1(lesson: IraqiLesson): IraqiLesson {
  if (lesson.levelId === 0 && lesson.id === CAPSTONE) {
    return {
      ...lesson,
      teachingFa: `${lesson.teachingFa ?? ''}\nاین آزمون هر دو مسیر را می‌سنجد: چهار پرسش واژهٔ مستقل و چهار پرسش عبارت کوتاه.`.trim(),
      checks: capstoneChecks(lesson),
    };
  }
  const plan = (plans as unknown as Record<string, IraqiPlan>)[lesson.id];
  if (lesson.levelId !== 0 || !plan) return lesson;
  const words = lessonWords(lesson, plan);
  const checks = wordChecks(lesson, words);
  const notes = plan.mode === 'rows'
    ? { situation: `هدف: بتوانم ${plan.goal}\nموقعیت: ${plan.scene}`, teachingFa: `${plan.tip}\nتمرین اصلی: ${plan.change}` }
    : { situation: lesson.situation, teachingFa: `${lesson.teachingFa ?? ''}\n${plan.tip}`.trim() };

  if (plan.mode === 'keep') {
    return { ...lesson, ...notes, sentences: keepPlan(lesson, plan), checks };
  }

  const sentences: IraqiSentence[] = lesson.sentences.map((sentence, index) => {
    const row = plan.rows[index];
    return {
      ...sentence,
      ar: row[0],
      arPlain: strip(row[0]),
      fa: row[1],
      pronunciation: row[2],
      pattern: plan.label,
      vocabulary: [{ word: row[3], meaning: row[4], ...(rootOf(row[3]) ? { root: rootOf(row[3]) } : {}), core: true }],
    };
  });
  // The dialogue room keeps its authored number of turns; on a word lesson it drills the words.
  const dialogue = lesson.dialogue.map((line, turn) => {
    const row = plan.rows[turn % plan.rows.length];
    return { ...line, speaker: turn % 2 ? 'learner' as const : 'partner' as const, ar: row[0], fa: row[1], pronunciation: row[2] };
  });
  return { ...lesson, ...notes, sentences, dialogue, checks };
}
