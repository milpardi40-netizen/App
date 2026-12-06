// Pre-A1 word-track guard: the remediation invariants, checked against the REAL enriched content.
// Unlike the legacy phase approval snapshots, this guard does not pin historical bytes; it asserts
// the current policy: standalone word banks carry no grammar pattern/gender, and the European
// foundations stay free of pronouns, possessives and gender pairs.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const esbuild = require('esbuild');

const mockPlugin = {
  name: 'content-only',
  setup(build) {
    build.onResolve({ filter: /createCourseProgressStore$|starterSessions$/ }, args => ({ path: args.path, namespace: 'mock' }));
    build.onLoad({ filter: /.*/, namespace: 'mock' }, args => ({
      contents: args.path.endsWith('starterSessions') ? 'export const createStarterSessions=()=>({});' : 'export const createCourseProgressStore=()=>({});',
    }));
  },
};

async function load() {
  const built = await esbuild.build({
    stdin: {
      contents: `
        export { RUSSIAN_LESSONS as ru } from './lib/languages/russian';
        export { NEW_COURSES } from './lib/languages/newCourses';
        export { isRussianWordTrack } from './lib/languages/russianPreA1Practical';
      `,
      resolveDir: process.cwd(),
    },
    bundle: true, platform: 'node', format: 'cjs', write: false, plugins: [mockPlugin],
  });
  const mod = { exports: {} };
  new Function('module', 'exports', built.outputFiles[0].text)(mod, mod.exports);
  return mod.exports;
}

const GENDER_FA = /مذکر|مؤنث|مونث/;

async function main() {
  const api = await load();
  const ru = api.ru.filter(l => l.levelId === 0);
  const de = api.NEW_COURSES.de.lessons;
  const es = api.NEW_COURSES.es.lessons;
  const isWordTrack = api.isRussianWordTrack;

  // 1) Russian standalone word banks: no grammar pattern, no gendered Persian gloss.
  const wordLessons = ru.filter(l => isWordTrack(l.id));
  assert.equal(wordLessons.length, 21, '21 standalone Russian word-track lessons');
  for (const lesson of wordLessons) {
    for (const sentence of lesson.sentences) {
      assert.equal(sentence.pattern, undefined, `${lesson.id}/${sentence.id}: word-track sentence carries no grammar pattern`);
      assert.ok(!GENDER_FA.test(sentence.fa), `${lesson.id}/${sentence.id}: neutral Persian gloss`);
      for (const entry of sentence.vocabulary) {
        assert.ok(!GENDER_FA.test(entry.meaning), `${lesson.id}/${sentence.id}: neutral vocabulary gloss`);
      }
    }
  }
  // Phrase-track lessons keep their grammar support: the gate is precise, not a blanket strip.
  const phraseWithPattern = ru.filter(l => !isWordTrack(l.id) && l.sentences.some(s => s.pattern));
  assert.equal(phraseWithPattern.length, 10, 'only the 10 phrase/conversation lessons keep grammar patterns');

  // 2) European foundations: no pronoun, possessive or gender pair in the neutralized lessons.
  const byId = (lessons, id) => { const l = lessons.find(x => x.id === id); assert.ok(l, `${id} exists`); return l; };
  const texts = l => l.sentences.map(s => s.text);
  assert.ok(!texts(byId(de, 'de-foundation-chunks-2')).some(t => /\bmein\b|\bmeine\b/i.test(t)), 'German chunks-2: no possessive mein/meine');
  const esW1 = texts(byId(es, 'es-foundation-words-1'));
  assert.ok(!esW1.includes('Amiga'), 'Spanish words-1: gender pair Amiga removed');
  assert.ok(esW1.includes('Amigo'), 'Spanish words-1: neutral Amigo retained');
  assert.ok(!texts(byId(es, 'es-foundation-words-2')).some(t => /^(yo|tú|nosotros|nosotras)$/i.test(t)), 'Spanish words-2: no personal pronouns');
  assert.ok(!texts(byId(es, 'es-foundation-chunks-2')).some(t => /\bmi\b/i.test(t)), 'Spanish chunks-2: no possessive mi');

  // 3) The display gate and the removed verb panel are wired in the actual components.
  const route = fs.readFileSync('components/RussianLesson.tsx', 'utf8');
  assert.ok(route.includes('isRussianWordTrack'), 'RussianLesson imports the word-track helper');
  assert.ok(/const wordTrack = lesson\.levelId === 0 && isRussianWordTrack\(lesson\.id\)/.test(route), 'RussianLesson computes the word-track gate');
  assert.ok(route.includes('!wordTrack ? <LessonGenderCard'), 'gender card gated off for word-track');
  // Corrected 2026-12-03: the everyday panel must NOT be gated off. Three of its five host lessons
  // (06/07/15) are word-track, so gating it made those panels unreachable. The optional panel is
  // keyed by lesson id, and that map is the only gate; the verb-pacing panel stays gated because
  // conjugation steps are meaningless for standalone nouns.
  assert.ok(route.includes('lesson.levelId === 0 ? <RussianPreA1Everyday'), 'everyday panel reachable on every host lesson, including word-track');
  assert.ok(!route.includes('!wordTrack ? <RussianPreA1Everyday'), 'everyday panel must not be gated off for word-track');
  assert.ok(route.includes('!wordTrack ? <RussianPreA1VerbPacing'), 'verb pacing stays gated off for word-track');
  const scaffold = fs.readFileSync('components/RussianPreA1Scaffold.tsx', 'utf8');
  assert.ok(!/function VerbSteps/.test(scaffold), 'lesson-12 VerbSteps panel removed');

  // 4) The retired masculine-only framing is gone from the gender copy and the bridge.
  const gender = fs.readFileSync('lib/gender/russian.ts', 'utf8');
  assert.ok(!gender.includes('فقط صورت مذکر و عبارت‌های بدون جنسیت تمرین می‌شوند'), 'retired masculine-only note removed');
  const bridge = fs.readFileSync('lib/languages/russianPersianBridge.ts', 'utf8');
  assert.ok(!bridge.includes('و مذکر است') && !bridge.includes('هر دو اسم پایه مذکرند'), 'bridge masculine framing neutralized');

  console.log(`Pre-A1 word-track guard PASS: 21 Russian standalone word banks (no pattern/gender), 10 phrase lessons keep grammar, DE/ES foundations neutral, display gate wired, VerbSteps removed, masculine-only copy retired.`);
}

main().catch(e => { console.error(e); process.exitCode = 1; });
