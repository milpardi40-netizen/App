const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const esbuild = require('esbuild');

/**
 * «شروع از ابتدای این درس» / «شروع از ابتدای این سطح» must really go back to zero.
 *
 * These checks run the real progress and study stores against an in-memory
 * device storage, so a tick that is only hidden in the UI cannot pass: after the
 * restart the stored state itself is read back and must show the erase, while
 * every other lesson, band and language keeps its own history.
 */

const memory = new Map();
globalThis.__RESTART_STORE__ = memory;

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
        storage: 'const m=globalThis.__RESTART_STORE__;const api={getItem:async k=>m.has(k)?m.get(k):null,setItem:async(k,v)=>{m.set(k,v)},removeItem:async k=>{m.delete(k)},multiGet:async ks=>ks.map(k=>[k,m.has(k)?m.get(k):null]),multiSet:async ps=>{for(const[k,v]of ps)m.set(k,v)},multiRemove:async ks=>{for(const k of ks)m.delete(k)},getAllKeys:async()=>[...m.keys()]};module.exports={__esModule:true,default:api};',
      };
      return { contents: bodies[args.path], loader: 'js' };
    });
  },
};

let checks = 0;
const ok = (condition, label) => { assert.ok(condition, label); checks += 1; };

(async () => {
  const outfile = path.resolve('node_modules/.cache/restart-reset-test.cjs');
  await esbuild.build({
    stdin: {
      contents: `
        export * from './lib/levelRestart';
        export * from './lib/lessonRestart';
        export * from './lib/restartCourse';
        export * from './lib/restartConfirm';
        export { ENGLISH_LEARNER_LESSONS } from './lib/courseContent';
        export { RUSSIAN_LESSONS, russianProgress } from './lib/languages/russian';
        export { TURKISH_LESSONS, turkishProgress } from './lib/languages/turkish';
        export { ARABIC_LESSONS } from './lib/arabic/content';
        export { IRAQI_LESSONS } from './lib/iraqi/content';
        export { NEW_COURSES } from './lib/languages/newCourses';
        export * as enProgress from './lib/courseProgress';
        export * as enStudy from './lib/englishStudyState';
        export * as ruStudy from './lib/languages/russianStudyState';
        export * as trStudy from './lib/languages/turkishStudyState';
        export * as arStudy from './lib/arabic/studyState';
        export * as iqStudy from './lib/iraqi/studyState';
        export * as arProgress from './lib/arabic/progress';
        export * as iqProgress from './lib/iraqi/progress';
        export { mergeCourseProgress } from './lib/createCourseProgressStore';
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

  const COURSES = [
    {
      id: 'en', path: '/course/lesson', lessons: api.ENGLISH_LEARNER_LESSONS,
      read: () => api.enProgress.readLocalProgress(),
      complete: id => api.enProgress.completeSentenceLesson(id),
      review: (sentenceId, lessonId) => api.enProgress.addSentenceToReview(sentenceId, lessonId),
      session: async (id) => ((await api.enStudy.loadStudy()).sessions[id] ?? null),
      advance: async (id) => {
        const current = (await api.enStudy.loadStudy()).sessions[id] ?? api.enStudy.freshSession();
        await api.enStudy.saveLessonSession(id, { ...current, stage: 3, sentenceIndex: 2, revealed: true });
      },
      stageOf: s => s?.stage,
    },
    {
      id: 'ru', path: '/learn/ru/lesson', lessons: api.RUSSIAN_LESSONS,
      read: () => api.russianProgress.getCourseProgress(),
      complete: id => api.russianProgress.completeSentenceLesson(id),
      review: (sentenceId, lessonId) => api.russianProgress.addSentenceToReview(sentenceId, lessonId),
      session: id => api.ruStudy.loadRussianLessonSession(id),
      advance: async (id) => {
        const current = await api.ruStudy.loadRussianLessonSession(id);
        await api.ruStudy.saveRussianLessonSession(id, { ...current, stage: 3, sentenceIndex: 2 });
      },
      stageOf: s => s?.stage,
    },
    {
      id: 'tr', path: '/learn/tr/lesson', lessons: api.TURKISH_LESSONS,
      read: () => api.turkishProgress.getCourseProgress(),
      complete: id => api.turkishProgress.completeSentenceLesson(id),
      review: (sentenceId, lessonId) => api.turkishProgress.addSentenceToReview(sentenceId, lessonId),
      session: id => api.trStudy.loadTurkishLessonSession(id),
      advance: async (id) => {
        const current = await api.trStudy.loadTurkishLessonSession(id);
        await api.trStudy.saveTurkishLessonSession(id, { ...current, stage: 3, sentenceIndex: 2 });
      },
      stageOf: s => s?.stage,
    },
    {
      id: 'ar', path: '/learn/ar/lesson', lessons: api.ARABIC_LESSONS,
      read: () => api.arProgress.getArabicProgress(),
      complete: id => api.arProgress.completeArabicLesson(id),
      review: (sentenceId, lessonId) => api.arProgress.addArabicSentenceToReview(sentenceId, lessonId),
      session: async id => ((await api.arStudy.loadArabicStudy()).sessions[id] ?? null),
      advance: async (id) => {
        const state = await api.arStudy.loadArabicStudy();
        const current = state.sessions[id] ?? api.arStudy.freshArabicSession(id);
        await api.arStudy.saveArabicLessonSession(id, { ...current, stage: 3 });
      },
      stageOf: s => s?.stage,
    },
    {
      id: 'iq', path: '/learn/iq/lesson', lessons: api.IRAQI_LESSONS,
      read: () => api.iqProgress.getIraqiProgress(),
      complete: id => api.iqProgress.completeIraqiLesson(id),
      review: (sentenceId, lessonId) => api.iqProgress.addIraqiSentenceToReview(sentenceId, lessonId),
      session: async id => ((await api.iqStudy.loadIraqiStudy()).sessions[id] ?? null),
      advance: async (id) => {
        const state = await api.iqStudy.loadIraqiStudy();
        const current = state.sessions[id] ?? api.iqStudy.freshIraqiSession(id);
        await api.iqStudy.saveIraqiLessonSession(id, { ...current, stage: 3 });
      },
      stageOf: s => s?.stage,
    },
    ...['de', 'fr', 'es'].map(id => ({
      id, path: `/learn/${id}/lesson`, lessons: api.NEW_COURSES[id].lessons,
      read: () => api.NEW_COURSES[id].progress.getCourseProgress(),
      complete: lessonId => api.NEW_COURSES[id].progress.completeSentenceLesson(lessonId),
      review: (sentenceId, lessonId) => api.NEW_COURSES[id].progress.addSentenceToReview(sentenceId, lessonId),
      session: lessonId => api.NEW_COURSES[id].sessions.loadStarterLessonSession(lessonId),
      advance: async (lessonId) => {
        // A fresh session carries the revision/version fields the validator requires.
        const fresh = await api.NEW_COURSES[id].sessions.resetStarterLessonSession(lessonId);
        const count = api.NEW_COURSES[id].lessons.find(lesson => lesson.id === lessonId).sentences.length;
        await api.NEW_COURSES[id].sessions.saveStarterLessonSession(lessonId, { ...fresh, stage: 3, sentenceIndex: Math.min(2, count - 1) });
      },
      stageOf: s => s?.stage,
    })),
  ];

  for (const course of COURSES) {
    const label = course.id;
    const band0 = course.lessons.filter(lesson => lesson.levelId === 0);
    const band1 = course.lessons.filter(lesson => lesson.levelId === 1);
    ok(band0.length >= 2 && band1.length >= 1, `${label}: two bands available`);
    const [a, b] = band0;
    const other = band1[0];

    // Seed real history: two finished lessons in band 0, one in band 1, review cards for all three.
    await course.complete(a.id);
    await course.complete(b.id);
    await course.complete(other.id);
    for (const lesson of [a, b, other]) {
      await course.review(lesson.sentences[0].id, lesson.id);
      await course.advance(lesson.id);
    }
    const seeded = await course.read();
    ok(seeded.completedLessonIds.includes(a.id) && seeded.completedLessonIds.includes(b.id) && seeded.completedLessonIds.includes(other.id), `${label}: history seeded`);
    ok(seeded.reviewCards.some(card => card.lessonId === a.id), `${label}: review cards seeded`);
    ok(course.stageOf(await course.session(a.id)) === 3, `${label}: attempt advanced before restart`);

    // --- one lesson: only that lesson goes to zero -------------------------
    const lessonTarget = await api.prepareLessonRestart(course.path, a.id);
    ok(lessonTarget.params.id === a.id && lessonTarget.params.fromStart === '1' && Boolean(lessonTarget.params.restartToken), `${label}: lesson restart opens that lesson from the start`);
    let state = await course.read();
    ok(!state.completedLessonIds.includes(a.id), `${label}: the restarted lesson lost its completion tick`);
    ok(state.completedLessonIds.includes(b.id), `${label}: the sibling lesson keeps its tick`);
    ok(state.completedLessonIds.includes(other.id), `${label}: the other band keeps its tick`);
    ok(!state.reviewCards.some(card => card.lessonId === a.id), `${label}: the restarted lesson lost its review cards`);
    ok(state.reviewCards.some(card => card.lessonId === b.id), `${label}: the sibling lesson keeps its review cards`);
    ok(course.stageOf(await course.session(a.id)) === 0, `${label}: the restarted attempt is back at stage 0`);
    ok(course.stageOf(await course.session(b.id)) === 3, `${label}: the sibling attempt is untouched`);
    // A second read must not resurrect the erased tick through normalization.
    state = await course.read();
    ok(!state.completedLessonIds.includes(a.id), `${label}: the erased tick stays erased on the next read`);

    // --- whole band: every lesson of that band goes to zero ----------------
    await course.complete(a.id);
    await course.review(a.sentences[0].id, a.id);
    const levelTarget = await api.prepareLevelRestart(course.path, b.id);
    ok(levelTarget.params.id === band0[0].id, `${label}: level restart opens the FIRST lesson of that band`);
    state = await course.read();
    for (const lesson of band0) {
      ok(!state.completedLessonIds.includes(lesson.id), `${label}: band lesson ${lesson.id} lost its tick`);
      ok(!state.reviewCards.some(card => card.lessonId === lesson.id), `${label}: band lesson ${lesson.id} lost its review cards`);
      ok(course.stageOf(await course.session(lesson.id)) === 0, `${label}: band lesson ${lesson.id} attempt is at stage 0`);
    }
    ok(state.completedLessonIds.includes(other.id), `${label}: the other band still keeps its tick`);
    ok(state.reviewCards.some(card => card.lessonId === other.id), `${label}: the other band still keeps its review cards`);
    ok(course.stageOf(await course.session(other.id)) === 3, `${label}: the other band attempt is untouched`);
    ok(state.currentLessonId === band0[0].id, `${label}: course pointer is the first lesson of the band`);

    console.log(`${label}: lesson + level restart erase only the selection (${band0.length} lessons in band 0, band 1 untouched)`);
  }

  // --- a cloud sync or backup restore must not resurrect the wipe ----------
  // The stored tombstone is older than any later real study, so new progress still wins.
  for (const course of COURSES) {
    const label = `${course.id} restart durability`;
    const band0 = course.lessons.filter(lesson => lesson.levelId === course.lessons[0].levelId);
    const a = band0[0];
    const other = course.lessons.find(lesson => lesson.levelId !== a.levelId);
    await course.complete(a.id);
    await course.complete(other.id);
    await course.review(a.sentences[0].id, a.id);
    const cloud = JSON.parse(JSON.stringify(await course.read()));
    ok(cloud.completedLessonIds.includes(a.id), `${label}: the pre-restart snapshot really holds the tick`);

    await api.prepareLessonRestart(course.path, a.id);
    const local = await course.read();
    ok(local.lessonResets && typeof local.lessonResets[a.id] === 'string', `${label}: the confirmed restart is recorded as a tombstone`);
    ok(!local.lessonResets[other.id], `${label}: no tombstone is written for an untouched lesson`);

    // An older cloud copy comes back: the union must not re-add the erased tick or cards.
    const stale = { ...cloud, updatedAt: new Date(Date.parse(local.updatedAt) - 60000).toISOString() };
    const merged = api.mergeCourseProgress(local, stale);
    ok(!merged.completedLessonIds.includes(a.id), `${label}: sync with an older cloud copy does not resurrect the tick`);
    ok(!merged.reviewCards.some(card => card.lessonId === a.id), `${label}: sync does not resurrect the erased review cards`);
    ok(merged.completedLessonIds.includes(other.id), `${label}: sync keeps the untouched lesson's tick`);
    ok(merged.lessonResets && merged.lessonResets[a.id] === local.lessonResets[a.id], `${label}: the tombstone itself survives the merge`);

    // Studying the lesson again is newer than the tombstone and must survive.
    await course.complete(a.id);
    const studied = await course.read();
    const afterStudy = api.mergeCourseProgress(studied, stale);
    ok(afterStudy.completedLessonIds.includes(a.id), `${label}: real study after the restart survives the next sync`);
  }

  // --- the confirmation copy names exactly what is erased ------------------
  const lessonCopy = api.restartConfirmCopy('lesson');
  ok(lessonCopy.message.includes('تیک تکمیل این درس'), 'lesson confirmation names the completion tick');
  ok(lessonCopy.message.includes('کارت‌های مرور'), 'lesson confirmation names the review cards');
  ok(lessonCopy.message.includes('درس‌های دیگر'), 'lesson confirmation promises other lessons are untouched');
  const levelCopy = api.restartConfirmCopy('level', 20);
  ok(levelCopy.message.includes('۲۰') || levelCopy.message.includes('20'), 'level confirmation names the lesson count');
  ok(levelCopy.message.includes('درصد سطح صفر'), 'level confirmation says the level percent goes to zero');
  ok(levelCopy.message.includes('سطح‌های دیگر'), 'level confirmation promises other bands are untouched');

  // --- unknown lessons and excluded languages still fail cleanly -----------
  await assert.rejects(() => api.prepareLevelRestart('/learn/ru/lesson', 'not-a-lesson'), /Unknown lesson/);
  await assert.rejects(() => api.prepareLessonRestart('/learn/iq/lesson', 'not-a-lesson'), /Unknown lesson/);
  checks += 2;

  // --- the screen wiring asks before erasing -------------------------------
  const actions = fs.readFileSync('components/LessonRestartActions.tsx', 'utf8');
  ok(/confirmRestart\(level \? 'level' : 'lesson'\)/.test(actions), 'the two home/library buttons confirm first');
  const celebration = fs.readFileSync('components/LessonCelebration.tsx', 'utf8');
  ok(/confirmRestart\('lesson'\)/.test(celebration), 'the end-of-lesson restart confirms first');

  console.log(`Restart reset checks passed: ${checks} assertions across 8 languages, real stores, selection-scoped erase, sync/restore durability.`);
})().catch((error) => { console.error(error); process.exit(1); });
