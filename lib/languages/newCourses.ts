import {arrangeSpanishA1} from './spanishA1Practice';
import {arrangeFrenchA1} from './frenchA1Practice';
import {arrangeGermanA1} from './germanA1Practice';
import { enrichEuropeanPreA1 } from './preA1Practical/european';
import type { LearningLesson } from './types';
import type { CourseLevelId } from '../courseContent';
import { createCourseProgressStore } from '../createCourseProgressStore';
import { createStarterSessions } from './starterSessions';
import { PRE_A1_EXPANSION } from './preA1Expansion';
import { PRE_A1_MORE } from './preA1More';
import { A1_FIRST_UNITS, type A1Seed } from './a1FirstUnits';
import { A1_NEXT_UNITS } from './a1NextUnits';
import { A1_GREETINGS } from './a1Greetings';
import { A1_CORE_UNITS } from './a1CoreUnits';
import { A1_NATIONALITIES } from './a1Nationalities';
import { A1_PEOPLE_UNITS } from './a1People';
import { A1_POSSESSIVES } from './a1Possessives';
import { A1_SHOPPING } from './a1Shopping';
import { A1_DIRECTIONS } from './a1Directions';
import { A1_HELP } from './a1Help';
import { A1_TOPIC_INTROS, toTopicSeed } from './a1TopicIntroductions';
import { A1_SCENARIO_INTROS } from './a1ScenarioIntroductions';
import { A1_GRAMMAR_INTROS } from './a1GrammarIntroductions';
import { A1_EVERYDAY_INTROS } from './a1EverydayIntroductions';
import { A1_SOCIAL_INTROS } from './a1SocialIntroductions';
import { A1_TIME_FEELINGS_INTROS } from './a1TimeFeelingsIntroductions';
import { A1_PRACTICAL_INTROS } from './a1PracticalIntroductions';
import { A1_REMAINING_INTROS } from './a1RemainingIntroductions';
import { topicExtensionRows, topicExtensionNote } from './a1TopicExtensions';
import { getA1Curriculum } from './a1Curriculum';
import { A2_FIRST_LESSONS } from './a2FirstLessons';
import { a2Units } from './a2Units';
import { a2ExpansionUnits } from './a2Expansion';
import { b1Units } from './b1Units';
import { b2Units } from './b2Units';
import { labLessonsOf } from '../content/labLessons';
import type { LabLesson } from '../content/labLessonTypes';
import { STARTER_FOUNDATIONS, type FoundationMode, type FoundationSeed } from './starterFoundations';
import { GERMAN_PRE_A1 } from './germanPreA1';
import { FRENCH_PRE_A1 } from './frenchPreA1';
import { SPANISH_PRE_A1 } from './spanishPreA1';

import { isNewLanguage, type NewLanguageId, type EuropeanLanguageId } from './newLanguageIds';
import { IRAQI_COURSE } from './iraqiCourse';
export { isNewLanguage };
export type { NewLanguageId, EuropeanLanguageId };
export type StarterLesson = LearningLesson & { levelId: CourseLevelId; order: number; subtitle: string; learningMode?: FoundationMode };
export type SentenceSeed = [string, string, string, string, string, string?];
export type LessonSeed = { title: string; subtitle: string; situation: string; teachingFa: string; sentences: SentenceSeed[]; check: [string, number, string]; dialogue?: number[] };
const seeds: Record<EuropeanLanguageId, LessonSeed[]> = {
  de: [
    { title:'سلام و خداحافظی', subtitle:'نخستین برخورد', situation:'با کسی سلام می‌کنید و هنگام رفتن خداحافظی می‌کنید.', teachingFa:'Hallo دوستانه و عمومی است؛ Guten Tag در موقعیت رسمی‌تر به کار می‌رود. آوانویسی فارسی تنها راهنمای تقریبی است.', sentences:[
      ['Hallo!','سلام!','هالو','Hallo','سلام'], ['Guten Morgen!','صبح بخیر!','گوتِن مورگِن','Morgen','صبح'], ['Guten Tag!','روز بخیر!','گوتِن تاک','Tag','روز'], ['Guten Abend!','عصر بخیر!','گوتِن آبِنت','Abend','عصر'], ['Tschüss!','خداحافظ! (دوستانه)','چوس','Tschüss','خداحافظ'], ['Auf Wiedersehen!','خداحافظ! (رسمی)','آوف ویدِرزِهِن','Auf Wiedersehen','خداحافظ رسمی']
    ], check:['برای خداحافظی رسمی کدام را می‌گوییم؟',5,'Auf Wiedersehen خداحافظی رسمی است.'] },
    { title:'معرفی و احوال‌پرسی', subtitle:'گفت‌وگوی کوتاه', situation:'نام خود را می‌گویید و حال طرف مقابل را می‌پرسید.', teachingFa:'در آلمانی حالت رسمی Sie با حرف بزرگ نوشته می‌شود. «Ich heiße …» برای گفتن نام است.', sentences:[
      ['Ich heiße Sara.','اسم من سارا است.','ایش هایسِه سارا','heiße','نام دارم','Ich heiße …'], ['Wie heißt du?','اسم تو چیست؟','وی هایست دو','wie','چگونه'], ['Ich bin Sara.','من سارا هستم.','ایش بین سارا','bin','هستم','Ich bin …'], ['Wie geht\'s dir?','حالت چطوره؟','وی گیتس دیر','dir','به تو'], ['Mir geht es gut.','حالم خوب است.','میر گیت اِس گوت','gut','خوب'], ['Danke, gut.','ممنون، خوبم.','دانکِه گوت','Danke','ممنون']
    ], check:['برای گفتن «اسم من سارا است» کدام را می‌گوییم؟',0,'Ich heiße Sara یعنی اسم من سارا است.'] },
  ],
  fr: [
    { title:'سلام و خداحافظی', subtitle:'نخستین برخورد', situation:'با کسی سلام می‌کنید و هنگام رفتن خداحافظی می‌کنید.', teachingFa:'Bonjour در روز و Bonsoir در عصر به کار می‌رود. Salut غیررسمی است و می‌تواند سلام یا خداحافظی باشد.', sentences:[
      ['Bonjour !','سلام / روز بخیر!','بونژور','Bonjour','سلام'], ['Bonsoir !','عصر بخیر!','بونسوار','Bonsoir','عصر بخیر'], ['Salut !','سلام! (دوستانه)','سَلو','Salut','سلام دوستانه'], ['Au revoir !','خداحافظ!','اُ رُووار','Au revoir','خداحافظ'], ['À bientôt !','به‌زودی می‌بینمت!','آ بیَنتو','bientôt','به‌زودی'], ['Bonne journée !','روز خوبی داشته باشید!','بُن ژورنه','journée','روز']
    ], check:['برای خداحافظی کدام عبارت مناسب است؟',3,'Au revoir عبارت رایج خداحافظی است.'] },
    { title:'معرفی و احوال‌پرسی', subtitle:'گفت‌وگوی کوتاه', situation:'نام خود را می‌گویید و حال طرف مقابل را می‌پرسید.', teachingFa:'«Je m’appelle …» برای گفتن نام به کار می‌رود. Ça va? پرسشی رایج و غیررسمی برای احوال‌پرسی است.', sentences:[
      ['Je m’appelle Sara.','اسم من سارا است.','ژُ مَپِل سارا','m’appelle','نام دارم','Je m’appelle …'], ['Comment tu t’appelles ?','اسم تو چیست؟','کُمان تو تَپِل','comment','چگونه'], ['Je suis Sara.','من سارا هستم.','ژُ سوی سارا','suis','هستم','Je suis …'], ['Ça va ?','حالت چطور است؟','سا وا','Ça va','حالت چطور است'], ['Ça va bien.','حالم خوب است.','سا وا بیَن','bien','خوب'], ['Merci, ça va.','ممنون، خوبم.','مِرسی، سا وا','Merci','ممنون']
    ], check:['برای گفتن «اسم من سارا است» کدام را می‌گوییم؟',0,'Je m’appelle Sara یعنی اسم من سارا است.'] },
  ],
  es: [
    { title:'سلام و خداحافظی', subtitle:'نخستین برخورد در اسپانیا', situation:'با کسی سلام می‌کنید و هنگام رفتن خداحافظی می‌کنید.', teachingFa:'در اسپانیا Hola سلامی رایج است؛ Buenos días در صبح و ابتدای روز استفاده می‌شود.', sentences:[
      ['¡Hola!','سلام!','اُلا','Hola','سلام'], ['¡Buenos días!','صبح بخیر!','بوئِنوس دیاس','días','روزها'], ['¡Buenas tardes!','عصر بخیر!','بوئِناس تاردِس','tardes','عصرها'], ['¡Buenas noches!','شب بخیر!','بوئِناس نوچِس','noches','شب‌ها'], ['¡Adiós!','خداحافظ!','آدیوس','Adiós','خداحافظ'], ['¡Hasta luego!','بعداً می‌بینمت!','آستا لوئِگو','luego','بعداً']
    ], check:['برای خداحافظی کدام عبارت مناسب است؟',4,'Adiós عبارت رایج خداحافظی است.'] },
    { title:'معرفی و احوال‌پرسی', subtitle:'گفت‌وگوی کوتاه', situation:'نام خود را می‌گویید و حال طرف مقابل را می‌پرسید.', teachingFa:'«Me llamo …» برای گفتن نام استفاده می‌شود. علامت پرسش در اسپانیایی در ابتدا و انتهای پرسش می‌آید.', sentences:[
      ['Me llamo Sara.','اسم من سارا است.','مِه یامو سارا','llamo','نام دارم','Me llamo …'], ['¿Cómo te llamas?','اسم تو چیست؟','کومو تِه یاماس','cómo','چگونه'], ['Soy Sara.','من سارا هستم.','سوی سارا','soy','هستم','Soy …'], ['¿Qué tal?','حالت چطور است؟','کِه تال','qué tal','حالت چطور است'], ['Estoy bien.','حالم خوب است.','اِستوی بیِن','bien','خوب'], ['Gracias, bien.','ممنون، خوبم.','گرا‌ثیاس، بیِن','Gracias','ممنون']
    ], check:['برای گفتن «اسم من سارا است» کدام را می‌گوییم؟',0,'Me llamo Sara یعنی اسم من سارا است.'] },
  ],
};

// Two extra pilot sentences for the first two French/Spanish lessons; German teaches the same ideas
// inside the authored `germanPreA1.ts` instead.
const pilotExtras: Partial<Record<EuropeanLanguageId, SentenceSeed[][]>> = {
  fr: [
    [['Bonne soirée !','عصر خوبی داشته باشید!','بُن سواره','soirée','عصر'], ['À demain !','فردا می‌بینمت!','آ دُمَن','demain','فردا']],
    [['Et toi ?','و تو؟','اِ توا','toi','تو'], ['Bien, merci.','خوبم، ممنون.','بیَن، مِرسی','merci','ممنون']],
  ],
  es: [
    [['¡Hasta mañana!','تا فردا!','آستا مانیانا','mañana','فردا'], ['¡Hasta pronto!','به‌زودی می‌بینمت!','آستا پرونتو','pronto','به‌زودی']],
    [['¿Y tú?','و تو؟','ای تو','tú','تو'], ['Muy bien, gracias.','خیلی خوبم، ممنون.','موی بیِن، گرا‌ثیاس','bien','خوب']],
  ],
};
function starterLabLesson(lab: LabLesson): StarterLesson {
  return {
    id: lab.id, levelId: lab.levelId, order: 0,
    title: lab.title, subtitle: lab.subtitle, situation: lab.situation,
    teachingFa: lab.teachingFa, durationMinutes: lab.durationMinutes,
    sentences: lab.sentences.map((sentence, index) => ({
      id: `${lab.id}-s${index + 1}`, text: sentence.text, fa: sentence.fa,
      pronunciation: sentence.pronunciation,
      ...(sentence.pattern ? { pattern: sentence.pattern } : {}),
      vocabulary: sentence.vocabulary,
    })),
    dialogue: lab.dialogue, checks: lab.checks,
  };
}

const labels = { de: {name:'آلمانی', native:'Deutsch', locale:'de-DE', brand:'GERMAN'}, fr:{name:'فرانسوی',native:'Français',locale:'fr-FR',brand:'FRENCH'}, es:{name:'اسپانیایی',native:'Español',locale:'es-ES',brand:'SPANISH'} } as const;
const levelSeeds: Array<[CourseLevelId,string,string,string,string]> = [
  [0,'Absolute Beginner','Pre-A1','نخستین واژه‌ها و جمله‌ها','#94a3b8'], [1,'A1 · Foundation & Survival','A1 · پایه و کاربرد روزمره','بخش پایه و موقعیت‌های روزمره در یک سطح','#27A1D6'], [2,'A2 · Foundation & Survival','A2 · ارتباط پایه','درس‌های مرتبط با سرفصل‌ها در دسترس‌اند؛ پوشش هر موضوع جزئی است','#19A88B'], [3,'B1 · Foundation & Survival','B1 · ارتباط مستقل','نقشه و درس‌های مرتبط؛ پوشش هر سرفصل جزئی است','#E4A436'], [4,'B2 · Foundation & Survival','B2 · ارتباط پیشرفته','نقشه و درس‌های مرتبط؛ پوشش سرفصل‌ها جزئی است','#9A68E8'], [5,'Advanced Communication','C1 · پیشرفته','بیان دقیق، ساختارهای پیشرفته و ارتباط مؤثر در موقعیت‌های حرفه‌ای و دانشگاهی','#D56788'],
];
/**
 * German overlaps fixed at the source (rev 119 review).
 *
 * The beginner band shipped six «foundation» word lists and then twenty-one numbered lessons that
 * repeated the same six greetings, politeness words and object names, and three A1 lessons re-taught
 * the «Woher kommst du?» / «Ich wohne in Berlin» block word for word. Instead of hiding the repeats:
 *
 *   • the foundation lists are now word-only (a word, not the same greeting as a sentence), so they
 *     teach spelling and sound, which is what they are named for;
 *   • four new bridge lessons at the end of Pre-A1 take the *situations* that were missing (numbers
 *     21–100 and age, the time of day, rooms and furniture, weather) — no sentence is reused;
 *   • the three duplicated A1 sentences in «پروفایل و کشورها» and «ملیت و زبان» are replaced with the
 *     questions and answers those lessons actually need.
 * IDs and sentence indexes stay identical, so saved progress and review cards remain valid.
 */
function buildFoundation(id: EuropeanLanguageId, seed: FoundationSeed): StarterLesson {
  const lessonId = `${id}-foundation-${seed.id}`;
  const sentences = seed.rows.map(([text, fa, pronunciation], index) => ({
    id: `${lessonId}-s${index + 1}`, text, fa, pronunciation,
    vocabulary: [{word: text, meaning: fa}],
  }));
  // Three short checks in both directions; all distractors come from this
  // same lesson and every prompt and answer remains stable for saved sessions.
  const check = (target: number, meaningFirst: boolean) => {
    const indexes = [target, (target + 1) % sentences.length, (target + 3) % sentences.length, (target + 5) % sentences.length];
    const rotated = [...indexes.slice(1), indexes[0]];
    const item = sentences[target];
    return {
      promptFa: meaningFirst ? `کدام گزینه یعنی «${item.fa}»؟` : `«${item.text}» یعنی چه؟`,
      choices: rotated.map(index => meaningFirst ? sentences[index].text : sentences[index].fa),
      correctIndex: rotated.indexOf(target),
      explanationFa: `${item.text} یعنی ${item.fa}.`,
    };
  };
  return {
    id: lessonId, levelId: 0, order: 0, learningMode: seed.mode,
    title: seed.title, subtitle: seed.subtitle, situation: seed.situation,
    teachingFa: seed.teachingFa, durationMinutes: 6, sentences,
    dialogue: [], checks: [check(0, true), check(3, false), check(6, true)],
  };
}

function buildA1(id: EuropeanLanguageId, seed: A1Seed, level: 1 | 2 | 3 | 4 = 1): StarterLesson {
  const lessonId = `${id}-${level === 4 ? 'b2' : level === 3 ? 'b1' : `a${level}`}-${seed.slug}`;
  const sentences = seed.rows.map(([text, fa, pronunciation, word, meaning, pattern], index) => ({
    id: `${lessonId}-s${index + 1}`, text, fa, pronunciation,
    vocabulary: [{word, meaning}], ...(pattern ? {pattern} : {}),
  }));
  return {
    id: lessonId, levelId: level, order: 0, title: seed.title, subtitle: seed.subtitle,
    situation: seed.situation, teachingFa: seed.teachingFa, durationMinutes: 20, sentences,
    dialogue: seed.dialogue.map((index, turn) => ({speaker: turn % 2 ? 'همراه' : 'زبان‌آموز', text: sentences[index].text, fa: sentences[index].fa})),
    checks: seed.checks.map(question => ({...question, choices: question.choices.map(index => sentences[index].text)})),
  };
}

/**
 * German Pre-A1 is authored as one set in `germanPreA1.ts`: the same lesson and sentence ids the level
 * already published, but one sequence with no repeated sentence, no alphabet detour at the start and
 * no single-word row inside a lesson the engine plays as a sentence lesson. The seed batches below
 * still build French and Spanish, and German's own A1 band is untouched.
 */
function arrangeSequencedA1IfNeeded(id: EuropeanLanguageId, lessons: StarterLesson[]) { return id === 'de' ? arrangeGermanA1(lessons) : id === 'fr' ? arrangeFrenchA1(lessons) : id === 'es' ? arrangeSpanishA1(lessons) : lessons; }

function buildCourse(id: EuropeanLanguageId) {
  const allSeeds = [...seeds[id], ...(PRE_A1_EXPANSION[id] ?? []), ...(PRE_A1_MORE[id] ?? [])];
  const legacy: StarterLesson[] = allSeeds.map((seed, n) => {
    const sentenceSeeds = n < 2 ? [...seed.sentences, ...(pilotExtras[id]?.[n] ?? [])] : seed.sentences;
    const sentences = sentenceSeeds.map(([text,fa,pronunciation,word,meaning,pattern], i) => ({ id:`${id}-pre${n+1}-s${i+1}`, text, fa, pronunciation, vocabulary:[{word,meaning}], ...(pattern ? {pattern} : {}) }));
    const [promptFa, correctIndex, explanationFa] = seed.check;
    // Choices use actual sentences from the lesson; no generated or cross-language content.
    const choices = sentences.map(sentence => sentence.text);
    const checks = [{promptFa,choices,correctIndex,explanationFa}];
    // The new bridge lessons include an additional comprehension question.
    // Existing check indexes must not change: saved sessions contain answers.
    if (n >= 10) {
      const secondIndex = sentences.findIndex((sentence, index) => index !== correctIndex
        && sentences.filter(other => other.text === sentence.text || other.fa === sentence.fa).length === 1);
      if (secondIndex >= 0) {
        const sentence = sentences[secondIndex];
        checks.push({promptFa:`«${sentence.fa}» به این زبان کدام است؟`, choices, correctIndex:secondIndex, explanationFa:`${sentence.text} یعنی ${sentence.fa}`});
      }
    }
    return { id:`${id}-pre-${n+1}`, levelId:0 as const, order:n+1, title:seed.title, subtitle:seed.subtitle, situation:seed.situation, teachingFa:seed.teachingFa, durationMinutes:8, sentences, dialogue: (seed.dialogue ?? (n === 0 ? [0,0,4,4] : [1,0,3,4])).map((idx, i) => ({speaker:i % 2 === 1 ? 'همراه' : 'زبان‌آموز', text:sentences[idx].text, fa:sentences[idx].fa})), checks };
  });
  // The original records retain every ID, sentence, check and review card.
  // Only their presentation order changes; returning learners keep their saved
  // current lesson and may optionally visit the new foundations.
  const legacyOrder = [11, 1, 3, 4, 5, 2, 7, 6, 8, 9, 10, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21];
  // German, French and Spanish are authored as one whole Pre-A1 ladder each; the seed batches below
  // stay as the fallback and keep every published ID reachable.
  const authoredPreA1: Partial<Record<EuropeanLanguageId, readonly StarterLesson[]>> = {
    de: GERMAN_PRE_A1,
    fr: FRENCH_PRE_A1,
    es: SPANISH_PRE_A1,
  };
  const preA1: StarterLesson[] = [
    ...STARTER_FOUNDATIONS[id].map(seed => buildFoundation(id, seed)),
    ...(authoredPreA1[id] ?? legacyOrder.map(number => legacy[number - 1])),
  ];
  const lessons: StarterLesson[] = [
    ...preA1,
    buildA1(id, A1_GREETINGS[id]),
    buildA1(id, A1_FIRST_UNITS[id][0]),
    ...A1_CORE_UNITS[id].map(seed => buildA1(id, seed)),
    buildA1(id, A1_NATIONALITIES[id]),
    ...A1_PEOPLE_UNITS[id].map(seed => buildA1(id, seed)),
    buildA1(id, A1_POSSESSIVES[id]),
    ...A1_TOPIC_INTROS[id].map(intro => buildA1(id, toTopicSeed({...intro, teachingFa:`${intro.teachingFa} ${topicExtensionNote(id, intro.slug)}`, rows:[...intro.rows, ...topicExtensionRows(id, intro.slug)]}))),
    ...A1_GRAMMAR_INTROS[id].map(intro => buildA1(id, toTopicSeed({...intro, teachingFa:`${intro.teachingFa} ${topicExtensionNote(id, intro.slug)}`, rows:[...intro.rows, ...topicExtensionRows(id, intro.slug)]}))),
    ...A1_EVERYDAY_INTROS[id].map(intro => buildA1(id, toTopicSeed({...intro, teachingFa:`${intro.teachingFa} ${topicExtensionNote(id, intro.slug)}`, rows:[...intro.rows, ...topicExtensionRows(id, intro.slug)]}))),
    buildA1(id, A1_SHOPPING[id]),
    ...A1_FIRST_UNITS[id].slice(1).map(seed => buildA1(id, seed)),
    buildA1(id, A1_DIRECTIONS[id]),
    buildA1(id, A1_HELP[id]),
    ...A1_NEXT_UNITS[id].map(seed => buildA1(id, seed)),
    ...A1_SCENARIO_INTROS[id].map(intro => buildA1(id, toTopicSeed({...intro, teachingFa:`${intro.teachingFa} ${topicExtensionNote(id, intro.slug)}`, rows:[...intro.rows, ...topicExtensionRows(id, intro.slug)]}))),
    ...A1_SOCIAL_INTROS[id].map(intro => buildA1(id, toTopicSeed({...intro, teachingFa:`${intro.teachingFa} ${topicExtensionNote(id, intro.slug)}`, rows:[...intro.rows, ...topicExtensionRows(id, intro.slug)]}))),
    ...A1_TIME_FEELINGS_INTROS[id].map(intro => buildA1(id, toTopicSeed({...intro, teachingFa:`${intro.teachingFa} ${topicExtensionNote(id, intro.slug)}`, rows:[...intro.rows, ...topicExtensionRows(id, intro.slug)]}))),
    ...A1_PRACTICAL_INTROS[id].map(intro => buildA1(id, toTopicSeed({...intro, teachingFa:`${intro.teachingFa} ${topicExtensionNote(id, intro.slug)}`, rows:[...intro.rows, ...topicExtensionRows(id, intro.slug)]}))),
    ...A1_REMAINING_INTROS[id].map(intro => buildA1(id, toTopicSeed({...intro, teachingFa:`${intro.teachingFa} ${topicExtensionNote(id, intro.slug)}`, rows:[...intro.rows, ...topicExtensionRows(id, intro.slug)]}))),
    buildA1(id, toTopicSeed(A2_FIRST_LESSONS[id]), 2),
    ...a2Units(id).map(unit => buildA1(id, toTopicSeed(unit), 2)),
    ...a2ExpansionUnits(id).map(unit => buildA1(id, toTopicSeed(unit), 2)),
    ...b1Units(id).map(unit => buildA1(id, toTopicSeed(unit), 3)),
    ...b2Units(id).map(unit => buildA1(id, toTopicSeed(unit), 4)),
    ...labLessonsOf(id).map(starterLabLesson),
  ];
  // Navigation follows the requested topic order; saved state remains keyed by ID.
  const a1Order = getA1Curriculum(id).flatMap(section => section.topics.flatMap(topic => [...topic.relatedLessonIds]));
  const a1Rank = new Map(a1Order.map((lessonId, index) => [lessonId, index]));
  const orderedLessons = arrangeSequencedA1IfNeeded(id, [
    ...lessons.filter(lesson => lesson.levelId === 0),
    ...lessons.filter(lesson => lesson.levelId === 1).sort((a,b) => (a1Rank.get(a.id) ?? Number.MAX_SAFE_INTEGER) - (a1Rank.get(b.id) ?? Number.MAX_SAFE_INTEGER)),
    ...lessons.filter(lesson => lesson.levelId === 2),
    ...lessons.filter(lesson => lesson.levelId === 3),
    ...lessons.filter(lesson => lesson.levelId === 4),
    ...lessons.filter(lesson => lesson.levelId === 5),
  ].map((lesson, index) => ({...enrichEuropeanPreA1(lesson), order: index + 1})));
  const b1Title: Record<EuropeanLanguageId, string> = {fr:'B1 · Communication autonome', de:'B1 · Selbstständige Kommunikation', es:'B1 · Comunicación independiente'};
  const b2Title: Record<EuropeanLanguageId, string> = {fr:'B2 · Communication avancée', de:'B2 · Selbstständige und differenzierte Kommunikation', es:'B2 · Comunicación avanzada'};
  const c1Title: Record<EuropeanLanguageId, string> = {fr:'C1 · Communication avancée', de:'C1 · Fortgeschrittene Kommunikation', es:'C1 · Comunicación avanzada'};
  const levels = levelSeeds.map(([levelId,title,cefr,description,color])=>({ id:levelId,title: levelId === 5 ? c1Title[id] : levelId === 4 ? b2Title[id] : levelId === 3 ? b1Title[id] : title,cefr,description,color,modules:orderedLessons.filter(l=>l.levelId===levelId).map(l=>l.title),status:(levelId === 0 || levelId === 1 || levelId === 2 || levelId === 3 || levelId === 4 || levelId === 5 ? 'available' : 'planned') as 'available'|'planned' }));
  const progress = createCourseProgressStore({key:`sentence_course_progress_${id}_starter_v1`,lessons:orderedLessons,cloudSync:false,recordEstimatedTime:false,markVocabularyOnCompletion:false});
  return { id,...labels[id], lessons:orderedLessons,levels,progress,sessions:createStarterSessions(id,orderedLessons), home:`/learn/${id}` };
}
export type StarterCourse = {
  id: NewLanguageId;
  name: string;
  native: string;
  locale: string;
  brand: string;
  lessons: StarterLesson[];
  levels: {
    id: CourseLevelId;
    title: string;
    cefr: string;
    description: string;
    color: string;
    modules: string[];
    status: 'available' | 'planned';
  }[];
  progress: ReturnType<typeof createCourseProgressStore>;
  sessions: ReturnType<typeof createStarterSessions>;
  home: string;
};

/**
 * A course is built the first time it is opened, not when this module loads.
 *
 * Building German, French and Spanish together cost every language screen the work of the other two:
 * a German lesson created the French and Spanish lesson objects, sentences, checks and review cards as
 * well. The property getters keep `NEW_COURSES[language]` working and cache each course, so repeated
 * reads return the same object. Enumerating the map (e.g. for lesson totals) still builds all three.
 */
const builtCourses: Partial<Record<NewLanguageId, StarterCourse>> = {};
function courseFor(id: NewLanguageId): StarterCourse {
  const cached = builtCourses[id];
  if (cached) return cached;
  // The Iraqi dialect is its own course module authored for travel and زیارت;
  // it never passes through the European A1 pipeline.
  const course = id === 'iq' ? IRAQI_COURSE : buildCourse(id);
  builtCourses[id] = course;
  return course;
}
export const NEW_COURSES = {} as Record<NewLanguageId, StarterCourse>;
for (const id of ['de', 'fr', 'es', 'iq'] as const) {
  Object.defineProperty(NEW_COURSES, id, { get: () => courseFor(id), enumerable: true });
}
