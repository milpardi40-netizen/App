/**
 * The in-lesson vocabulary stage is retired for good.
 *
 * Requested: «صفحهٔ مرور واژگان را از همهٔ درس‌های همهٔ سطح‌های همهٔ زبان‌ها به صورت
 * کامل حذف کن». The removed screen is the sixth stage of the old ten-stage lesson
 * ladder — «واژگان از جمله» / «واژگان از دل جمله‌ها», «مرور واژه‌های مستقل» in word
 * mode, «واژه‌ها و معنی‌ها» in the German/French/Spanish foundation lessons.
 *
 * This gate pins three things so the stage cannot come back by accident:
 *   1. every ladder is nine steps and none of them is a vocabulary step;
 *   2. every lesson screen renders exactly stages 0–8 and mounts no vocabulary UI;
 *   3. a save written while the stage existed still resumes on a real stage.
 *
 * The library's vocabulary practice groups and the assessment's «مرور واژگان
 * پرتکرار مشکل‌دار» button are deliberately NOT part of this removal.
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const esbuild = require('esbuild');

const root = process.cwd();
let checks = 0;
const ok = (condition, message) => { assert.ok(condition, message); checks++; };
const equal = (actual, expected, message) => { assert.deepEqual(actual, expected, message); checks++; };
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

/** Load a TypeScript content module without pulling React Native into the process. */
async function loadModule(entry, mocks = {}) {
  const result = await esbuild.build({
    stdin: { contents: entry, resolveDir: root },
    bundle: true, platform: 'node', format: 'cjs', write: false,
    plugins: [{
      name: 'content-only',
      setup(build) {
        for (const filter of Object.keys(mocks)) {
          build.onResolve({ filter: new RegExp(filter) }, () => ({ path: filter, namespace: 'mock' }));
        }
        build.onLoad({ filter: /.*/, namespace: 'mock' }, args => ({ contents: mocks[args.path] }));
      },
    }],
  });
  const mod = { exports: {} };
  new Function('module', 'exports', result.outputFiles[0].text)(mod, mod.exports);
  return mod.exports;
}

const contentMocks = {
  'createCourseProgressStore$': 'export const createCourseProgressStore=()=>({});',
  'starterSessions$': 'export const createStarterSessions=()=>({});',
};

(async () => {
const ladders = await loadModule(`
  export {ENGLISH_ENGINE_STEPS as en} from './lib/englishLearningEngine';
  export {RUSSIAN_LESSON_STAGES as ru} from './lib/languages/russian';
  export {TURKISH_LESSON_STAGES as tr} from './lib/languages/turkish';
  export {ARABIC_ENGINE_STEPS as ar} from './lib/arabic/engine';
  export {IRAQI_ENGINE_STEPS as iq} from './lib/iraqi/engine';
`, contentMocks);

// 1. Nine steps, no vocabulary step, and the surviving order is unchanged.
const expectedIds = [
  'situation', 'core-sentences', 'listening', 'shadowing',
  'sentence-building', 'grammar-through-usage', 'short-assessment',
  'speaking-check', 'dialogue-room',
];
for (const [language, steps] of Object.entries(ladders)) {
  equal(steps.length, 9, `${language}: the lesson ladder is nine stages`);
  equal(steps.map(step => step.id ?? step.key), expectedIds, `${language}: stage order preserved without the vocabulary stage`);
  ok(!steps.some(step => (step.id ?? step.key) === 'vocabulary'), `${language}: no vocabulary stage`);
  ok(!steps.some(step => /واژگان/.test(step.labelFa ?? step.title ?? '')), `${language}: no vocabulary label in the stepper`);
}

// 2. Every lesson screen renders 0–8 and mounts no vocabulary stage UI.
const screens = [
  'components/EnglishLessonRoute.tsx',
  'components/RussianLesson.tsx',
  'components/TurkishLesson.tsx',
  'components/StarterLesson.tsx',
  'components/arabic/ArabicLessonScreen.tsx',
  'components/iraqi/IraqiLessonScreen.tsx',
  'features/russianTravel/EnglishTravelLesson.tsx',
];
for (const file of screens) {
  const source = read(file);
  const rendered = [...new Set([...source.matchAll(/\bstage === (\d+)/g)].map(match => Number(match[1])))].sort((a, b) => a - b);
  equal(rendered, [0, 1, 2, 3, 4, 5, 6, 7, 8], `${file}: renders exactly the nine surviving stages`);
  ok(!/واژگان از جمله|واژگان از دل جمله|واژه‌ها و معنی‌ها|واژگان درس/.test(source), `${file}: no vocabulary stage heading`);
  ok(!source.includes('vocabCardYsRef') && !source.includes('vocabListOffsetRef'), `${file}: vocabulary scroll bookkeeping removed`);
}
ok(!fs.existsSync(path.join(root, 'components/RussianKeyWordsStage.tsx')), 'the Russian vocabulary stage component is deleted');
ok(!read('components/RussianLesson.tsx').includes('RussianKeyWordsStage'), 'Russian no longer imports the vocabulary stage');

// 3. Saved sessions from the ten-stage ladder still land on a real stage.
const { resumeStage, LESSON_STAGE_VERSION } = await loadModule(`export {resumeStage, LESSON_STAGE_VERSION} from './lib/lessonStages';`);
equal(LESSON_STAGE_VERSION, 3, 'the stage shape version moved forward');
for (let stage = 0; stage < 9; stage++) equal(resumeStage(stage, 3, 9), stage, `current save at stage ${stage} is untouched`);
for (let stage = 0; stage <= 5; stage++) equal(resumeStage(stage, 2, 9), stage, `ten-stage save at ${stage} keeps its index`);
equal(resumeStage(6, 2, 9), 5, 'a save on grammar moves to the new grammar index');
equal(resumeStage(7, 2, 9), 6, 'a save on the short assessment moves back one');
equal(resumeStage(8, 2, 9), 7, 'a save on the speaking check moves back one');
equal(resumeStage(9, 2, 9), 8, 'a save in the dialogue room still finishes the lesson');
equal(resumeStage(9, 3, 9), null, 'an index past the ladder is rejected instead of rendering nothing');
equal(resumeStage(-1, 3, 9), null, 'a negative index is rejected');

// The library groups and the assessment shortcut are explicitly out of scope.
ok(read('app/lang/library.tsx').includes('مرور واژگان · بستهٔ'), 'library vocabulary practice groups are preserved');
ok(read('components/LessonRealAssessment.tsx').includes('مرور واژگان پرتکرار مشکل‌دار'), 'the assessment vocabulary shortcut is preserved');

console.log(`VOCABULARY_STAGE_REMOVED_OK (${checks} checks: 5 ladders × 9 stages, 7 lesson screens, saved-session migration, library and assessment shortcuts preserved)`);
})().catch(error => { console.error(error); process.exitCode = 1; });
