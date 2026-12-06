#!/usr/bin/env node
/* Exercise real non-English stores on native and web, plus screen entry wiring. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const esbuild = require('esbuild');

(async () => {
  const root = path.resolve(__dirname, '..');
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'nonenglish-restart-'));
  const output = path.join(temp, 'stores.cjs');
  await esbuild.build({
    stdin: {
      contents: `export { NEW_COURSES } from './lib/languages/newCourses';
        export { TURKISH_LESSONS } from './lib/languages/turkish';
        export { RUSSIAN_LESSONS } from './lib/languages/russian';
        export * from './lib/languages/turkishStudyState';
        export * from './lib/languages/russianStudyState';
        export {assessmentRevisionFor} from './lib/lessonAssessment';`,
      resolveDir: root,
    },
    outfile: output, bundle: true, platform: 'node', format: 'cjs', logLevel: 'silent',
    plugins: [{ name: 'storage-stubs', setup(build) {
      build.onResolve({ filter: /^@react-native-async-storage\/async-storage$/ }, () => ({ path: 'storage', namespace: 'stub' }));
      build.onResolve({ filter: /^react-native$/ }, () => ({ path: 'native', namespace: 'stub' }));
      build.onResolve({ filter: /^\.{1,2}\/supabase$/ }, () => ({ path: 'supabase', namespace: 'stub' }));
      build.onLoad({ filter: /.*/, namespace: 'stub' }, ({ path: name }) => ({ loader: 'js', contents: name === 'storage' ? `
        export default {
          async getItem(key) { return globalThis.__restartData.get(key) ?? null; },
          async setItem(key, value) {
            const hold = globalThis.__restartHold;
            if (hold && hold.key === key) { globalThis.__restartHold = null; hold.started(); await hold.wait; }
            if (globalThis.__restartFailKey === key) { globalThis.__restartFailKey = null; throw Error('write failed'); }
            globalThis.__restartData.set(key, value);
          },
          async removeItem(key) { globalThis.__restartData.delete(key); }
        };` : name === 'native' ? `export const Platform = { get OS() { return globalThis.__restartPlatform; } };`
        : `export const supabase = {};` }));
    } }],
  });
  const app = require(output);
  const data = globalThis.__restartData = new Map();
  globalThis.window = { localStorage: {
    getItem(key) { return data.get(key) ?? null; },
    setItem(key, value) {
      if (globalThis.__restartFailKey === key) { globalThis.__restartFailKey = null; throw Error('write failed'); }
      data.set(key, value);
    },
    removeItem(key) { data.delete(key); },
  } };
  const suites = [
    ...['de', 'fr', 'es'].map(id => ({
      id, key: `${id}_starter_lesson_sessions_v1`, lessons: app.NEW_COURSES[id].lessons,
      save: app.NEW_COURSES[id].sessions.saveStarterLessonSession,
      reset: app.NEW_COURSES[id].sessions.resetStarterLessonSession,
      load: app.NEW_COURSES[id].sessions.loadStarterLessonSessionWithPresence,
    })),
    { id: 'tr', key: app.TURKISH_STUDY_STORAGE_KEY, lessons: app.TURKISH_LESSONS, save: app.saveTurkishLessonSession, reset: app.resetTurkishLessonSession, load: app.loadTurkishLessonSessionWithPresence },
    { id: 'ru', key: app.RUSSIAN_STUDY_STORAGE_KEY, lessons: app.RUSSIAN_LESSONS, save: app.saveRussianLessonSession, reset: app.resetRussianLessonSession, load: app.loadRussianLessonSessionWithPresence },
  ];
  const fresh = { stageVersion: 3, stage: 0, sentenceIndex: 0, revealed: false, answers: {}, showCheckAnswers: false };
  function savedPosition(value) {
    const { updatedAt, checksRevision, sampleRevision, ...position } = value;
    if(checksRevision!==undefined) assert.ok(typeof checksRevision==='string'&&checksRevision.length>0,'stored assessment revision is explicit');
    if(sampleRevision!==undefined) assert.ok(typeof sampleRevision==='string'&&sampleRevision.length>0,'stored content revision is explicit');
    assert.ok(Number.isFinite(Date.parse(updatedAt)), 'durable position has a resume timestamp');
    return position;
  }
  let checks = 0;
  const check = (value, message) => { assert.ok(value, message); checks++; };
  for (const platform of ['ios', 'web']) {
    globalThis.__restartPlatform = platform;
    for (const suite of suites) {
      data.clear();
      const target = suite.lessons.find((item, index) => index > 0 && item.sentences.length > 1 && item.checks?.[0]?.choices?.length);
      const other = suite.lessons.find(item => item.id !== target.id && item.sentences.length > 1);
      assert.ok(target && other, `${suite.id} test lessons exist`);
      const absent = suite.lessons.find(item => item.id !== target.id && item.id !== other.id);
      assert.ok(absent, `${suite.id} has a separate absent lesson`);
      // An explicit current stage version: this test is about restart/reset, not ladder migration.
      const old = { stage: 8, stageVersion: 3, sentenceIndex: 1, revealed: true, answers: { '0': 0 }, showCheckAnswers: true };
      const otherSession = { stage: 3, sentenceIndex: 1, revealed: true, answers: {}, showCheckAnswers: false };
      data.set('progress-history-reviews-streaks', '{"completion":[1],"reviews":[2],"streak":7}');
      data.set('unrelated-draft', 'draft must survive');
      await suite.save(target.id, old);
      await suite.save(other.id, otherSession);
      check(!(await suite.load(absent.id)).hasSavedSession, `${platform}/${suite.id}: absent session is distinct from fresh`);
      if (platform === 'ios') {
        let started, release;
        const startedPromise = new Promise(resolve => { started = resolve; });
        const wait = new Promise(resolve => { release = resolve; });
        globalThis.__restartHold = { key: suite.key, started, wait };
        const previousSave = suite.save(target.id, old);
        await startedPromise;
        const reset = suite.reset(target.id);
        const resume = suite.load(target.id);
        release();
        await previousSave;
        assert.deepEqual(await reset, fresh);
        const saved = await resume; assert.ok(saved.hasSavedSession); assert.deepEqual(savedPosition(saved.session), fresh);
        checks += 2;
      } else {
        const previousSave = suite.save(target.id, old);
        const reset = suite.reset(target.id);
        const resume = suite.load(target.id);
        await previousSave;
        assert.deepEqual(await reset, fresh);
        const saved = await resume; assert.ok(saved.hasSavedSession); assert.deepEqual(savedPosition(saved.session), fresh);
        checks += 2;
      }
      assert.deepEqual(savedPosition((await suite.load(other.id)).session), { ...otherSession, stageVersion: 3 }); checks++;
      check(data.get('unrelated-draft') === 'draft must survive' && data.get('progress-history-reviews-streaks') === '{"completion":[1],"reviews":[2],"streak":7}', `${platform}/${suite.id}: unrelated history and drafts survive`);
      await suite.save(target.id, old);
      const beforeFailure = data.get(suite.key);
      globalThis.__restartFailKey = suite.key;
      await assert.rejects(suite.reset(target.id), /write failed/); checks++;
      check(data.get(suite.key) === beforeFailure, `${platform}/${suite.id}: failed write does not claim or persist reset`);
      assert.deepEqual(savedPosition((await suite.load(target.id)).session), { ...old, stageVersion: 3 }); checks++;
      await suite.reset(target.id);
      assert.deepEqual(savedPosition((await suite.load(target.id)).session), fresh); checks++;
      await suite.save(target.id, old);
      assert.deepEqual(savedPosition((await suite.load(target.id)).session), { ...old, stageVersion: 3 }); checks++;
      await assert.rejects(suite.reset('not-a-lesson')); checks++;
      data.set(suite.key, '{bad json');
      await assert.rejects(suite.reset(target.id)); checks++;
      check(data.get(suite.key) === '{bad json', `${platform}/${suite.id}: corrupt store is not overwritten`);
    }
  }
  // Static integration checks complement the runtime store checks; they do not replace device UI testing.
  for (const lang of ['Starter', 'Turkish', 'Russian']) {
    const lesson = fs.readFileSync(path.join(root, 'components', `${lang}Lesson.tsx`), 'utf8');
    const home = fs.readFileSync(path.join(root, 'components', `${lang}Home.tsx`), 'utf8');
    const library = fs.readFileSync(path.join(root, 'components', `${lang}Library.tsx`), 'utf8');
    const handler = lesson.slice(lesson.indexOf('const startCurrentLessonFromBeginning'), lesson.indexOf('const selectSentence'));
    check(handler.includes(`reset${lang}LessonSession(lesson.id)`) && handler.includes(`stop${lang}Speech()`), `${lang}: header immediately queues same-lesson reset and stops speech`);
    check(lesson.includes(`? (restartPromise.current ??= reset${lang}LessonSession(lesson.id))`) && lesson.includes('replayingLevel && result.hasSavedSession') && !lesson.includes('lesson.id === lessons[0].id'), `${lang}: fromStart resets any lesson rather than using the separate level-replay mode`);
    check((lesson.includes('setStage(saved.stage)') || lesson.includes('setStage(Math.min(saved.stage')) && lesson.includes('setAnswers(saved.answers)') && lesson.includes('شروع مجدد ذخیره نشد'), `${lang}: successful reset hydrates fresh state and failure is visible`);
    const actions=fs.readFileSync(path.join(root,'components/LessonRestartActions.tsx'),'utf8');
    check(home.includes('LessonRestartActions') && home.includes('lessonId={heroLesson.id}') && home.includes('firstLessonId=') && actions.includes('prepareLevelRestart(lessonPath, id) : prepareLessonRestart(lessonPath, id)'), `${lang}: home passes distinct lesson/level targets to the shared restart actions`);
    check(library.includes('snapshot?.sessions ?? {}') && library.includes('openLesson(item.id)'), `${lang}: library distinguishes absent sessions and resumes selected lesson`);
    check(library.includes("fromStart ? '&fromStart=1' : ''") && library.includes('firstLessonId={selectedLessons[0]?.id}') && library.includes('lessonId={levelStartLesson?.id}') && library.includes('openLesson(levelStartLesson.id)'), `${lang}: start-from-beginning resets the first lesson while normal start resumes saved progress`);
  }
  // The language screens moved into their own modules, so the reset signal is checked where it is read.
  const newCourseScreen = fs.readFileSync(path.join(root, 'components/routes/NewCourseLessonScreen.tsx'), 'utf8');
  const ruScreen = fs.readFileSync(path.join(root, 'components/routes/RussianLessonScreen.tsx'), 'utf8');
  const ruRoute = fs.readFileSync(path.join(root, 'app/learn/ru/lesson.tsx'), 'utf8');
  check(newCourseScreen.includes("fromStart === '1' ? 'listen'")
    && ruScreen.includes("fromStart={fromStart === '1'}") && ruRoute.includes("fromStart={fromStart === '1'}"),
    'all route variants pass the home reset signal');
  fs.rmSync(temp, { recursive: true, force: true });
  console.log(`${checks} non-English restart checks passed (native + web; DE/FR/ES/TR/RU).`);
})().catch(error => { console.error(error); process.exitCode = 1; });
