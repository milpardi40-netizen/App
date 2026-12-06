// «مرور فصل» (chapter review) — functional build checks + static wiring guards.
// The functional part bundles the real lib/levelAssessment.ts and lib/levelReviewPlan.ts and
// exercises the shipped round builder, the station plan, durable progress and storage, with the
// same AsyncStorage stub used elsewhere in scripts/test-stubs.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const es = require('esbuild');

const plugins = [{ name: 'local-stores', setup(b) {
  b.onResolve({ filter: /^react-native$/ }, () => ({ path: path.resolve('scripts/test-stubs/react-native.js') }));
  b.onResolve({ filter: /^@react-native-async-storage\/async-storage$/ }, () => ({ path: 'disk', namespace: 'qa' }));
  b.onResolve({ filter: /learningChanges$/ }, () => ({ path: 'notify', namespace: 'qa' }));
  b.onLoad({ filter: /.*/, namespace: 'qa' }, a => ({ contents: a.path === 'notify'
    ? 'export const notifyLearningChange = () => {}'
    : 'export default {getItem:async k=>globalThis.storage.get(k)??null,setItem:async(k,v)=>globalThis.storage.set(k,v),removeItem:async k=>globalThis.storage.delete(k)}' }));
} }];

async function loadModule(entry) {
  const result = await es.build({
    stdin: { contents: `export * from './${entry}'`, resolveDir: process.cwd() },
    platform: 'node', format: 'cjs', bundle: true, write: false, plugins,
  });
  const mod = { exports: {} };
  new Function('module', 'exports', result.outputFiles[0].text)(mod, mod.exports);
  return mod.exports;
}

(async () => {
  // ---------- functional: the shipped review engine ----------
  const x = await loadModule('lib/levelAssessment');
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

  // ---------- functional: stations, durable progress, chapter map ----------
  const p = await loadModule('lib/levelReviewPlan');
  const chapter = Array.from({ length: 12 }, (_, i) => makeLesson(`demo-a1-l${i + 1}`, 1, `درس ${i + 1}`));
  chapter.push(makeLesson('demo-a2-x', 2, 'درس سطح دیگر'));
  const chapterLessons = chapter.filter(l => l.levelId === 1);
  const perLesson = x.LEVEL_REVIEW_ITEMS_PER_LESSON;

  assert.equal(p.REVIEW_STATION_LESSONS, 5, 'a station is five lessons');
  const stations = p.reviewStations(chapter, 1);
  assert.deepEqual(stations.map(s => s.lessons.length), [5, 5, 2], 'the last station may be shorter');
  assert.deepEqual(stations.map(s => [s.from, s.to]), [[0, 10], [10, 20], [20, 24]], 'station ranges tile the whole paper');
  assert.deepEqual(p.reviewStations(chapter, 9), [], 'an unknown level has no stations');

  const fullPaper = x.buildLevelReview(chapter, 1, 3);
  const stitched = stations.flatMap(s => p.buildStationItems(chapter, 1, 3, s.index));
  assert.deepEqual(stitched, fullPaper, 'the stations are exactly the single-pass paper, in order');
  assert.deepEqual(p.buildStationItems(chapter, 1, 3, 1), p.buildStationItems(chapter, 1, 3, 1), 'a resumed station deals the same items');
  assert.notDeepEqual(p.buildStationItems(chapter, 1, 4, 0), p.buildStationItems(chapter, 1, 3, 0), 'a new attempt deals a fresh paper');
  assert.deepEqual(p.buildStationItems(chapter, 1, 3, 99), [], 'a station beyond the plan is empty');

  const weakIds = [chapterLessons[1].id, chapterLessons[3].id];
  const secondRound = p.buildSecondRoundItems(chapter, 1, weakIds, 3);
  assert.equal(secondRound.length, weakIds.length * perLesson, 'the second round re-tests only the weak lessons');
  const owner = new Map(chapterLessons.flatMap(l => l.sentences.map(s => [s.id, l.id])));
  for (const item of secondRound) assert(weakIds.includes(owner.get(item.sentenceId)), 'second-round items belong to a weak lesson');
  const kindsOf = id => new Set(secondRound.filter(i => owner.get(i.sentenceId) === id).map(i => i.kind));
  for (const kind of kindsOf(chapterLessons[1].id)) assert(['order', 'listen'].includes(kind), 'a warm-up lesson is re-tested in another format');
  for (const kind of kindsOf(chapterLessons[3].id)) assert(['truefalse', 'listen', 'fill'].includes(kind), 'a matching lesson is re-tested in the warm-up formats');
  assert.deepEqual(p.buildSecondRoundItems(chapter, 1, [], 3), [], 'no weak lessons, no second round');

  const sentenceLesson = new Map(chapterLessons.flatMap(l => l.sentences.map(s => [s.id, l.id])));
  const stationHits = p.buildStationItems(chapter, 1, 3, 0).map((item, index) => ({ sentenceId: item.sentenceId, correct: index !== 2 }));
  let progress = p.advanceProgress(null, chapterLessons, 0, 3, stationHits, 40, sentenceLesson);
  assert.equal(progress.stationIndex, 1, 'finishing a station moves the cursor');
  assert.equal(progress.hits.length, 10, 'every first-try outcome is kept');
  assert.equal(progress.seconds, 40);
  assert.equal(progress.lessonHits[chapterLessons[1].id].correct, 1, 'the missed hit is charged to its own lesson');
  assert.equal(progress.lessonHits[chapterLessons[0].id].correct, 2, 'a clean lesson stays clean');
  progress = p.advanceProgress(progress, chapterLessons, 1, 3, p.buildStationItems(chapter, 1, 3, 1).map(i => ({ sentenceId: i.sentenceId, correct: true })), 30, sentenceLesson);
  assert.equal(progress.stationIndex, 2);
  assert.equal(progress.hits.length, 20, 'stations accumulate into one pass');
  assert.equal(progress.seconds, 70);
  const restarted = p.advanceProgress(progress, chapterLessons, 0, 4, [{ sentenceId: chapterLessons[0].sentences[0].id, correct: true }], 5, sentenceLesson);
  assert.equal(restarted.hits.length, 1, 'a new attempt never inherits the old tally');
  assert.equal(restarted.stationIndex, 1);

  assert.deepEqual(p.tallyAccuracy({ a: { correct: 2, total: 2 }, b: { correct: 1, total: 2 } }), { correct: 3, total: 4, percent: 75 }, 'the headline reads the per-lesson scoreboard');
  assert.deepEqual(p.tallyAccuracy({ a: { correct: 2, total: 2 }, b: { correct: 2, total: 2 } }), { correct: 4, total: 4, percent: 100 }, 'a repaired lesson makes the chapter clean instead of diluting it');
  assert.deepEqual(p.accuracyOf(stationHits), { correct: 9, total: 10, percent: 90 });
  assert.deepEqual(p.accuracyOf([]), { correct: 0, total: 0, percent: 0 }, 'an empty pass is not a division by zero');
  assert.deepEqual(p.weakLessonIdsOf(chapterLessons, progress.lessonHits), [chapterLessons[1].id], 'only lessons with a miss are weak');
  assert.equal(p.remainingHits(chapter, 1, 1), 14, 'the resume button names the hits that are left');
  assert.equal(p.remainingHits(chapter, 1, 9), 0);

  const cleanTally = { [chapterLessons[0].id]: { correct: 2, total: 2 } };
  const weakTally = { [chapterLessons[1].id]: { correct: 1, total: 2 } };
  assert.deepEqual(p.reviewLessonMap(chapterLessons.slice(0, 2), undefined, undefined), ['fresh', 'fresh'], 'nothing reviewed yet');
  assert.deepEqual(p.reviewLessonMap(chapterLessons.slice(0, 2), undefined, { ...cleanTally, ...weakTally }), ['clean', 'weak'], 'this pass colours the map');
  assert.deepEqual(p.reviewLessonMap(chapterLessons.slice(0, 2), { weakLessonIds: [chapterLessons[1].id] }, undefined), ['clean', 'weak'], 'the stored record colours the cover');

  assert.deepEqual(p.reviewPlanSummary(29), { lessons: 29, hits: 58, stations: 6 }, 'the level-end card announces the real shape');
  assert.deepEqual(p.reviewPlanSummary(0), { lessons: 0, hits: 0, stations: 0 });
  assert.deepEqual(p.lessonPlaceInLevel(chapter, 'demo-a1-l7', 'سطح A1'), { index: 7, total: 12, levelTitle: 'سطح A1' }, 'the modal spine counts inside the level, not the course');
  assert.equal(p.lessonPlaceInLevel(chapter, 'nope'), undefined);

  await p.saveReviewProgress('demo', 1, progress);
  assert(globalThis.storage.has('milo.demo.levelReviewProgress.v1'), 'progress key must be milo.<course>.levelReviewProgress.v1');
  assert.deepEqual(await p.loadReviewProgress('demo', 1), progress, 'a saved pass resumes exactly where it stopped');
  await p.saveReviewProgress('demo', 2, { ...progress, stationIndex: 1 });
  assert.equal((await p.loadReviewProgress('demo', 2)).stationIndex, 1, 'levels keep separate passes');
  await p.clearReviewProgress('demo', 1);
  assert.equal(await p.loadReviewProgress('demo', 1), null, 'a finished pass leaves no resume point');
  assert.ok(await p.loadReviewProgress('demo', 2), 'clearing one level keeps the other');
  await p.clearReviewProgress('demo', 2);
  assert(!globalThis.storage.has('milo.demo.levelReviewProgress.v1'), 'the last cleared level removes the key');
  globalThis.storage.set('milo.demo.levelReviewProgress.v1', '{not json');
  assert.equal(await p.loadReviewProgress('demo', 1), null, 'corrupt progress never breaks the cover');
  globalThis.storage.set('milo.demo.levelReviewProgress.v1', JSON.stringify({ 1: { attempt: 1, stationIndex: -3, hits: [], lessonHits: {} } }));
  assert.equal(await p.loadReviewProgress('demo', 1), null, 'an impossible cursor is discarded');
  globalThis.storage.delete('milo.demo.levelReviewProgress.v1');

  // ---------- static: the wiring stays consistent ----------
  const read = rel => fs.readFileSync(path.join(process.cwd(), rel), 'utf8');
  const studio = read('components/LanguageLevelStudio.tsx');
  assert(!/warmup/i.test(studio), 'the studio no longer offers a warm-up mode');
  assert(studio.includes("'review'"), 'the studio knows the review mode');
  assert(studio.includes('مرور کامل سطح'), 'the studio names the full level review');
  assert(studio.includes('done >= lessons.length'), 'the review unlocks only after every lesson of the level is done');
  assert(studio.includes('lessonHref'), 'the review result deep-links weak lessons');
  assert(studio.includes('<LevelReviewFlow') && studio.includes("running?.mode === 'review'"), 'every course delegates the review to the four-screen flow');

  const flow = read('components/LevelReviewFlow.tsx');
  for (const marker of ["'cover' | 'station' | 'break' | 'report'", 'loadReviewProgress', 'saveReviewProgress', 'clearReviewProgress', 'contextLabel']) {
    assert(flow.includes(marker), `the chapter flow keeps ${marker}`);
  }
  assert(flow.includes('calm'), 'the chapter player runs without a countdown');
  assert(flow.includes('کارنامهٔ فصل'), 'the pass ends on a chapter report');
  assert(flow.includes('addPracticeActivity'), 'a finished pass still counts as a practice round');

  const block = read('components/LessonPracticeBlock.tsx');
  assert(block.includes('!calm && combo'), 'the combo streak is exam/daily only');
  assert(block.includes('دقت تا اینجا'), 'calm mode shows accuracy instead of a timer');

  const celebration = read('components/LessonCelebration.tsx');
  assert(celebration.includes('مرور کامل سطح') && celebration.includes('BookOpenCheck'), 'the celebration CTA opens the review');
  assert(celebration.includes('گزینه‌های دیگر'), 'the destructive restart lives behind progressive disclosure');
  assert(/confirmRestart\('lesson'\)/.test(celebration), 'the end-of-lesson restart still confirms first');
  assert(celebration.includes('reviewPlanSummary'), 'the modal announces the real review plan');
  for (const rel of ['components/EnglishLessonRoute.tsx', 'components/RussianLesson.tsx', 'components/TurkishLesson.tsx', 'components/StarterLesson.tsx', 'components/arabic/ArabicLessonScreen.tsx', 'components/iraqi/IraqiLessonScreen.tsx']) {
    const src = read(rel);
    assert(src.includes("mode: 'review'"), `${rel} level-end CTA must open the review`);
    assert(!src.includes("mode: 'warmup'"), `${rel} must not route to a warm-up anymore`);
    assert(src.includes('position={lessonPlaceInLevel('), `${rel} shows the lesson place inside its level`);
    assert(src.includes('onBackToLevels='), `${rel} keeps a way back to the levels inside the sheet`);
  }
  const routes = read('components/LevelStudioRoutes.tsx');
  assert((routes.match(/lessonHref/g) ?? []).length >= 4, 'every studio wiring deep-links weak lessons');
  const levelAssessment = read('lib/levelAssessment.ts');
  assert(levelAssessment.includes('levelReview.v1'), 'storage key lives in lib/levelAssessment.ts');
  assert(read('lib/levelReviewPlan.ts').includes('levelReviewProgress.v1'), 'station progress has its own storage key');
  console.log('level review verification passed: paper, stations, resume, second round, chapter map, report wiring and the one-action celebration');
})().catch(err => { console.error(err); process.exit(1); });
