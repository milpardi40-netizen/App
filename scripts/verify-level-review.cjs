// «مرور کامل سطح» (full level review) — functional build checks + static wiring guards.
// The functional part bundles the real lib/levelAssessment.ts and exercises the shipped
// round builder and storage, with the same AsyncStorage stub used elsewhere in scripts/test-stubs.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const es = require('esbuild');

(async () => {
  // ---------- functional: the shipped review engine ----------
  const result = await es.build({
    stdin: { contents: `export * from './lib/levelAssessment'`, resolveDir: process.cwd() },
    platform: 'node', format: 'cjs', bundle: true, write: false,
    plugins: [{ name: 'local-stores', setup(b) {
      b.onResolve({ filter: /^react-native$/ }, () => ({ path: path.resolve('scripts/test-stubs/react-native.js') }));
      b.onResolve({ filter: /^@react-native-async-storage\/async-storage$/ }, () => ({ path: 'disk', namespace: 'qa' }));
      b.onResolve({ filter: /learningChanges$/ }, () => ({ path: 'notify', namespace: 'qa' }));
      b.onLoad({ filter: /.*/, namespace: 'qa' }, a => ({ contents: a.path === 'notify'
        ? 'export const notifyLearningChange = () => {}'
        : 'export default {getItem:async k=>globalThis.storage.get(k)??null,setItem:async(k,v)=>globalThis.storage.set(k,v),removeItem:async k=>globalThis.storage.delete(k)}' }));
    } }],
  });
  const mod = { exports: {} };
  new Function('module', 'exports', result.outputFiles[0].text)(mod, mod.exports);
  const x = mod.exports;
  globalThis.storage = new Map();

  const makeLesson = (id, levelId, title) => ({
    id, title, levelId,
    sentences: Array.from({ length: 6 }, (_, i) => ({ id: `${id}-${String(i + 1).padStart(2, '0')}`, text: `Sentence ${i + 1} of ${id}`, fa: `معنای ${i + 1}` })),
  });
  const lessons = [
    makeLesson('demo-a1-one', 1, 'درس اول'),
    makeLesson('demo-a1-two', 1, 'درس دوم'),
    makeLesson('demo-a1-three', 1, 'درس سوم'),
    makeLesson('demo-a1-four', 1, 'درس چهارم'),
    makeLesson('demo-a2-other', 2, 'درس سطح دیگر'),
  ];
  const levelOne = lessons.filter(l => l.levelId === 1);
  const inLevel = new Set(levelOne.flatMap(l => l.sentences.map(s => s.id)));

  const items = x.buildLevelReview(lessons, 1, 1);
  assert.equal(items.length, levelOne.length * x.LEVEL_REVIEW_ITEMS_PER_LESSON, 'two hits per lesson of the level');
  for (const item of items) assert(inLevel.has(item.sentenceId), 'review draws only from the level');
  for (const lesson of levelOne) assert(items.some(item => item.sentenceId.startsWith(lesson.id)), `lesson ${lesson.id} is covered`);
  assert.deepEqual(x.buildLevelReview(lessons, 1, 1), items, 'same attempt rewrote the same paper');
  assert.notDeepEqual(x.buildLevelReview(lessons, 1, 2), items, 'a new attempt must deal a fresh paper');

  const first = await x.saveLevelReview('demo', 1, 60, ['demo-a1-one']);
  const second = await x.saveLevelReview('demo', 1, 90, []);
  assert.equal(second.attempts, 2, 'attempts accumulate');
  assert.equal(second.bestPercent, 90, 'best percent kept');
  assert.equal(second.completedAt, first.completedAt, 'first completion timestamp preserved');
  const state = await x.loadLevelReviews('demo');
  assert.equal(state[1].lastPercent, 90);
  assert.deepEqual(state[1].weakLessonIds, []);
  assert(globalThis.storage.has('milo.demo.levelReview.v1'), 'storage key must be milo.<course>.levelReview.v1');

  // ---------- static: the wiring stays consistent ----------
  const read = rel => fs.readFileSync(path.join(process.cwd(), rel), 'utf8');
  const studio = read('components/LanguageLevelStudio.tsx');
  assert(!/warmup/i.test(studio), 'the studio no longer offers a warm-up mode');
  assert(studio.includes("'review'"), 'the studio knows the review mode');
  assert(studio.includes('مرور کامل سطح'), 'the studio names the full level review');
  assert(studio.includes('done >= lessons.length'), 'the review unlocks only after every lesson of the level is done');
  assert(studio.includes('lessonHref'), 'the review result deep-links weak lessons');
  const celebration = read('components/LessonCelebration.tsx');
  assert(celebration.includes('مرور کامل سطح') && celebration.includes('BookOpenCheck'), 'the celebration CTA opens the review');
  for (const rel of ['components/EnglishLessonRoute.tsx', 'components/RussianLesson.tsx', 'components/TurkishLesson.tsx', 'components/StarterLesson.tsx']) {
    const src = read(rel);
    assert(src.includes("mode: 'review'"), `${rel} level-end CTA must open the review`);
    assert(!src.includes("mode: 'warmup'"), `${rel} must not route to a warm-up anymore`);
  }
  const routes = read('components/LevelStudioRoutes.tsx');
  assert((routes.match(/lessonHref/g) ?? []).length >= 4, 'every studio wiring deep-links weak lessons');
  const levelAssessment = read('lib/levelAssessment.ts');
  assert(levelAssessment.includes('levelReview.v1'), 'storage key lives in lib/levelAssessment.ts');
  console.log('level review verification passed');
})().catch(err => { console.error(err); process.exit(1); });
