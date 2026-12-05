const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const esbuild = require('esbuild');

/**
 * «میان‌برهای تو» must offer the same seven cards in every shipped language, and each
 * card must open real content from that language's own current lessons.
 *
 * Two halves:
 *  1. structural — every home screen declares the six cards, and every route they
 *     point at exists (static page or the shared [language] page);
 *  2. real content — the «سنجش واقعی» engine is run against every lesson of all eight
 *     courses, so a card that opens an empty or broken player cannot pass.
 */

const memory = new Map();
globalThis.__PARITY_STORE__ = memory;

const stub = {
  name: 'device',
  setup(build) {
    build.onResolve({ filter: /^react-native$/ }, () => ({ path: 'react-native', namespace: 'device' }));
    build.onResolve({ filter: /^@react-native-async-storage\/async-storage$/ }, () => ({ path: 'storage', namespace: 'device' }));
    build.onResolve({ filter: /^expo$/ }, () => ({ path: 'expo', namespace: 'device' }));
    build.onResolve({ filter: /milo-chat-foreground/ }, () => ({ path: 'fg', namespace: 'device' }));
    build.onResolve({ filter: /supabase/ }, () => ({ path: 'backend', namespace: 'device' }));
    build.onResolve({ filter: /^@\// }, (args) => {
      const base = path.resolve(args.path.replace(/^@\//, ''));
      const candidates = [base, `${base}.ts`, `${base}.tsx`, `${base}.js`, path.join(base, 'index.ts'), path.join(base, 'index.tsx')];
      const found = candidates.find(candidate => { try { return fs.statSync(candidate).isFile(); } catch { return false; } });
      return { path: found || base };
    });
    build.onLoad({ filter: /.*/, namespace: 'device' }, (args) => {
      const bodies = {
        'react-native': 'module.exports={Platform:{OS:"ios"},Alert:{alert:()=>{}},AppState:{addEventListener:()=>({remove(){}})}};',
        expo: 'module.exports={requireNativeModule:()=>({})};',
        fg: 'module.exports={startChatForegroundService:()=>{},stopChatForegroundService:()=>{}};',
        backend: 'module.exports={supabase:null};',
        storage: 'const m=globalThis.__PARITY_STORE__;const api={getItem:async k=>m.has(k)?m.get(k):null,setItem:async(k,v)=>{m.set(k,v)},removeItem:async k=>{m.delete(k)},multiGet:async ks=>ks.map(k=>[k,m.has(k)?m.get(k):null]),multiSet:async ps=>{for(const[k,v]of ps)m.set(k,v)},multiRemove:async ks=>{for(const k of ks)m.delete(k)},getAllKeys:async()=>[...m.keys()]};module.exports={__esModule:true,default:api};',
      };
      return { contents: bodies[args.path], loader: 'js' };
    });
  },
};

let checks = 0;
const ok = (condition, label) => { assert.ok(condition, label); checks += 1; };

/**
 * The shortcut cards, identified by what they open rather than by their Persian wording.
 *
 * «واژه‌های شاخص» is the one card that is not universal any more: the Russian, Arabic and Iraqi
 * vocabulary pages were removed on request, so those three homes must NOT offer it. Everywhere
 * else the seven-card parity still holds.
 */
const NO_VOCABULARY_PAGE = ['ru', 'ar', 'iq'];
const CARDS = [
  { id: 'review', title: 'مرور', match: route => /\/review$/.test(route) },
  { id: 'vocabulary', title: 'واژه‌های شاخص', match: route => /\/vocabulary$/.test(route), skip: NO_VOCABULARY_PAGE },
  { id: 'studio', title: 'آزمون و مسیر تکمیلی', match: route => /\/studio$/.test(route) },
  { id: 'dialogues', title: 'گفت‌وگوهای پایان درس', match: route => /\/dialogues$/.test(route) },
  { id: 'assessments', title: 'سنجش واقعی', match: route => /\/assessments$/.test(route) },
  { id: 'library', title: 'کتابخانه', match: route => /\/library$/.test(route) },
  // «جمله‌سازی» is universal: the lab is a separate section every course offers.
  { id: 'sentences', title: 'جمله‌سازی', match: route => /\/sentences$/.test(route) },
];

const HOMES = [
  { id: 'en', file: 'app/lang/index.tsx', home: '/lang', staticDir: 'app/lang' },
  { id: 'ru', file: 'components/RussianHome.tsx', home: '/learn/ru', staticDir: 'app/learn/ru' },
  { id: 'tr', file: 'components/TurkishHome.tsx', home: '/learn/tr', staticDir: null },
  { id: 'de', file: 'components/StarterHome.tsx', home: '/learn/de', staticDir: null },
  { id: 'fr', file: 'components/StarterHome.tsx', home: '/learn/fr', staticDir: null },
  { id: 'es', file: 'components/StarterHome.tsx', home: '/learn/es', staticDir: null },
  { id: 'ar', file: 'components/arabic/ArabicHomeScreen.tsx', home: '/learn/ar', staticDir: 'app/learn/ar' },
  { id: 'iq', file: 'components/iraqi/IraqiHomeScreen.tsx', home: '/learn/iq', staticDir: 'app/learn/iq' },
];

/** Every HomeQuickAction of the shortcut grid, with the route it opens. */
function cardsOf(file, home) {
  const source = fs.readFileSync(file, 'utf8');
  const gridStart = source.indexOf('میان‌برهای تو');
  assert.ok(gridStart > 0, `${file}: the shortcut section exists`);
  const grid = source.slice(gridStart);
  const cards = [];
  const pattern = /<HomeQuickAction\b[\s\S]*?\/>/g;
  for (const match of grid.matchAll(pattern)) {
    const chunk = match[0];
    const title = /title="([^"]+)"/.exec(chunk)?.[1] ?? '';
    const literal = /router\.push\('([^']+)'/.exec(chunk)?.[1];
    const templated = /open\(`\$\{course\.home\}([^`]*)`\)/.exec(chunk)?.[1];
    const route = literal ?? (templated !== undefined ? `${home}${templated}` : null);
    if (route) cards.push({ title, route });
  }
  return cards;
}

/** A route is real if a static page or the shared dynamic page provides it. */
function routeExists(route) {
  const clean = route.split('?')[0].replace(/^\//, '');
  const candidates = [
    `app/${clean}.tsx`,
    `app/${clean}/index.tsx`,
    `app/${clean.replace(/^learn\/[^/]+/, 'learn/[language]')}.tsx`,
    `app/${clean.replace(/^lang/, 'learn/[language]')}.tsx`,
  ];
  return candidates.some(candidate => fs.existsSync(candidate));
}

(async () => {
  // ---------- 1. structural parity --------------------------------------
  for (const home of HOMES) {
    const cards = cardsOf(home.file, home.home);
    for (const card of CARDS) {
      const found = cards.filter(item => card.match(item.route));
      if (card.skip?.includes(home.id)) {
        ok(found.length === 0, `${home.id}: no «${card.title}» card — the page was removed (found ${found.length})`);
        continue;
      }
      ok(found.length === 1, `${home.id}: exactly one «${card.title}» card (found ${found.length})`);
      ok(routeExists(found[0].route), `${home.id}: «${card.title}» opens a real route (${found[0].route})`);
    }
    console.log(`${home.id}: ${CARDS.filter(card => !card.skip?.includes(home.id)).length} shortcut cards present and routed`);
  }

  // The shared studio screen covers every language, including the two Arabic courses.
  const studioRoutes = fs.readFileSync('components/LevelStudioRoutes.tsx', 'utf8');
  for (const name of ['EnglishLevelStudio', 'RussianLevelStudio', 'TurkishLevelStudio', 'ArabicLevelStudio', 'IraqiLevelStudio', 'StarterLevelStudio']) {
    ok(studioRoutes.includes(`export function ${name}`), `studio wiring exports ${name}`);
  }
  ok(fs.existsSync('app/learn/ar/studio.tsx') && fs.existsSync('app/learn/iq/studio.tsx'), 'Arabic and Iraqi studio pages exist');

  // The Iraqi dialogue room must read the real Iraqi course, not the starter bundle.
  const room = fs.readFileSync('app/dialogue-room/[language].tsx', 'utf8');
  const iraqiBranch = room.slice(room.indexOf("case 'iq': {"), room.indexOf("case 'es': {"));
  ok(iraqiBranch.includes('IRAQI_LESSONS'), 'the Iraqi dialogue room opens IRAQI_LESSONS');
  ok(!iraqiBranch.includes('NEW_COURSES'), 'the Iraqi dialogue room no longer reads the starter bundle');
  ok(/case 'iq':[\s\S]{0,220}playIraqiSpeech/.test(room), 'the Iraqi dialogue room uses the Iraqi voice');

  // ---------- 2. real assessment content for every lesson ---------------
  const outfile = path.resolve('node_modules/.cache/shortcut-parity-test.cjs');
  await esbuild.build({
    stdin: {
      contents: `
        export { buildRealAssessment, sentenceTypeOf, transformQuestionFor } from './lib/realAssessment';
        export { ENGLISH_LEARNER_LESSONS } from './lib/courseContent';
        export { RUSSIAN_LESSONS } from './lib/languages/russian';
        export { TURKISH_LESSONS } from './lib/languages/turkish';
        export { ARABIC_LESSONS } from './lib/arabic/content';
        export { IRAQI_LESSONS } from './lib/iraqi/content';
        export { NEW_COURSES } from './lib/languages/newCourses';
        export { stripArabicDiacritics } from './lib/arabic/text';
      `,
      resolveDir: '.',
    },
    bundle: true, platform: 'node', format: 'cjs', outfile, plugins: [stub],
    define: {
      'process.env.EXPO_PUBLIC_LANGUAGE_SCOPE': '"en,ru,tr,de,fr,es,ar,iq"',
      'process.env.EXPO_PUBLIC_MILO_ADMIN_APP': '"false"',
      'process.env.MILO_ADMIN_APP': '"false"',
      'process.env.EXPO_PUBLIC_RUSSIAN_ONLY': '"false"',
    },
    logLevel: 'error',
  });
  const mod = { exports: {} };
  new Function('module', 'exports', 'require', fs.readFileSync(outfile, 'utf8'))(mod, mod.exports, require);
  const api = mod.exports;

  const englishLesson = lesson => ({
    id: lesson.id, language: 'en',
    sentences: lesson.sentences.map(sentence => ({ id: sentence.id, text: sentence.en, fa: sentence.fa, vocabulary: sentence.vocabulary })),
    dialogue: (lesson.dialogue ?? []).map(line => ({ text: line.en ?? line.text, fa: line.fa })),
  });
  const arabicLesson = (language, strip) => lesson => ({
    id: lesson.id, language,
    sentences: lesson.sentences.map(sentence => ({ id: sentence.id, text: sentence.ar, fa: sentence.fa, vocabulary: sentence.vocabulary, plain: sentence.arPlain ?? strip(sentence.ar) })),
    dialogue: lesson.dialogue.map(line => ({ text: line.ar, fa: line.fa })),
  });
  const plainLesson = language => lesson => ({
    id: lesson.id, language,
    sentences: lesson.sentences.map(sentence => ({ id: sentence.id, text: sentence.text, fa: sentence.fa, vocabulary: sentence.vocabulary })),
    dialogue: (lesson.dialogue ?? []).map(line => ({ text: line.text, fa: line.fa })),
  });

  const COURSES = [
    { id: 'en', lessons: api.ENGLISH_LEARNER_LESSONS, normalize: englishLesson },
    { id: 'ru', lessons: api.RUSSIAN_LESSONS, normalize: plainLesson('ru') },
    { id: 'tr', lessons: api.TURKISH_LESSONS, normalize: plainLesson('tr') },
    { id: 'de', lessons: api.NEW_COURSES.de.lessons, normalize: plainLesson('de') },
    { id: 'fr', lessons: api.NEW_COURSES.fr.lessons, normalize: plainLesson('fr') },
    { id: 'es', lessons: api.NEW_COURSES.es.lessons, normalize: plainLesson('es') },
    { id: 'ar', lessons: api.ARABIC_LESSONS, normalize: arabicLesson('ar', api.stripArabicDiacritics) },
    { id: 'iq', lessons: api.IRAQI_LESSONS, normalize: arabicLesson('iq', api.stripArabicDiacritics) },
  ];

  const TYPES = ['خبری', 'پرسشی', 'منفی'];
  for (const course of COURSES) {
    const poolSentences = course.lessons.flatMap(lesson => course.normalize(lesson).sentences.map(sentence => ({ text: sentence.text, fa: sentence.fa })));
    const poolVocabulary = course.lessons.flatMap(lesson => course.normalize(lesson).sentences.flatMap(sentence => sentence.vocabulary));
    let built = 0;
    let stations = new Set();
    let transforms = 0;
    for (const lesson of course.lessons) {
      const normalized = { ...course.normalize(lesson), poolSentences, poolVocabulary };
      const questions = api.buildRealAssessment(normalized, 20261205);
      ok(questions.length >= 8, `${course.id}/${lesson.id}: the real assessment builds a full run (${questions.length} questions)`);
      const ids = new Set();
      for (const question of questions) {
        ok(!ids.has(question.id), `${course.id}/${lesson.id}: question ids are unique (${question.id})`);
        ids.add(question.id);
        stations.add(question.section);
        if (question.kind === 'mcq' || question.kind === 'listen') {
          ok(question.correctIndex >= 0 && question.correctIndex < question.options.length, `${course.id}/${lesson.id}: «${question.section}» has a valid correct option`);
          ok(new Set(question.options).size === question.options.length, `${course.id}/${lesson.id}: «${question.section}» options are distinct`);
        }
        if (question.kind === 'order') ok(question.correctOrder.length === question.words.length, `${course.id}/${lesson.id}: word-order task keeps every word`);
        if (question.kind === 'write') ok(question.answers.length > 0 && question.answers.every(answer => answer.trim()), `${course.id}/${lesson.id}: dictation has a real answer`);
      }
      built += questions.length;
      // Structural stations must never label a sentence with another language's grammar.
      for (const sentence of normalized.sentences) {
        ok(TYPES.includes(api.sentenceTypeOf(sentence.text, course.id)), `${course.id}: sentence type is one of the three labels`);
        const transform = api.transformQuestionFor(course.id, sentence, () => 0.42);
        if (transform) {
          transforms += 1;
          ok(transform.section === 'تبدیل جمله', `${course.id}: the transform stays in its own station`);
          ok(transform.correctIndex >= 0, `${course.id}: the transform has a correct option`);
          ok(transform.options[transform.correctIndex] !== sentence.text.trim(), `${course.id}: the transform answer really differs from the original`);
          ok(new Set(transform.options).size === transform.options.length, `${course.id}: transform options are distinct`);
        }
      }
    }
    ok(stations.has('درک معنی') && stations.has('شنیدن') && stations.has('واژگان') && stations.has('ساختار جمله'), `${course.id}: the core stations are all present`);
    ok(transforms > 0, `${course.id}: the sentence-transform station has real coverage (${transforms} sentences)`);
    console.log(`${course.id}: ${course.lessons.length} lessons → ${built} real questions, ${stations.size} stations, ${transforms} safe transforms`);
  }

  console.log(`Shortcut parity checks passed: ${checks} assertions — shortcut cards in 8 languages (vocabulary only where the page exists), every route real, every assessment built from its own lessons.`);
})().catch((error) => { console.error(error); process.exit(1); });