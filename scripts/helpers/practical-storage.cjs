const esbuild = require('esbuild');
async function modules() {
  const result = await esbuild.build({ stdin: { contents: `export * as arabicA1 from './lib/arabic/a1Practice';export * as arabicA2 from './lib/arabic/a2Practice';export {ARABIC_A2_ROOM_REVISION} from './lib/arabic/a2Scope';export * as arabicB1 from './lib/arabic/b1Practice';export {ARABIC_B1_ROOM_REVISION} from './lib/arabic/b1Scope';export * as arabicB2 from './lib/arabic/b2Practice';export {ARABIC_B2_ROOM_REVISION, isArabicB2Core} from './lib/arabic/b2Scope';export * as arabicC1 from './lib/arabic/c1Practice';export {ARABIC_C1_ROOM_REVISION, isArabicC1Core} from './lib/arabic/c1Scope';export * as turkishA1 from './lib/languages/turkishA1Practice';export * as spanishA1 from './lib/languages/spanishA1Practice';export {isSpanishA1Core} from './lib/languages/spanishA1Scope';export * as frenchA1 from './lib/languages/frenchA1Practice';export {isFrenchA1Core} from './lib/languages/frenchA1Scope';export * as germanA1 from './lib/languages/germanA1Practice';export * as englishA1 from './lib/englishA1Practice';export { russianChecksRevisionFor as previousRussianRevisionFor } from './lib/languages/russianPreA1';export * as assessment from './lib/lessonAssessment';export * as pairs from './lib/lessonDialoguePairs';export * as bank from './lib/lessonEvidenceBank';export * as ru from './lib/languages/russianStudyState';export {normalizeArabic} from './lib/arabic/text';export * as balanceRevision from './lib/languages/preA1Practical/balanceRevision';export * as chunks from './lib/lessonChunks';export * as starter from './lib/languages/starterSessions'; export * as tr from './lib/languages/turkishStudyState';export * as en from './lib/englishStudyState';export * as ar from './lib/arabic/studyState';export * as revisions from './lib/languages/preA1Practical/revisions';export * as evidence from './lib/englishSupplement/content';export * as outcomes from './lib/lessonOutcomes';`, resolveDir: process.cwd() }, bundle: true, platform: 'node', format: 'cjs', write: false, plugins: [{ name: 'storage-stubs', setup(build) {
    build.onResolve({ filter: /^react-native$/ }, () => ({ path: 'platform', namespace: 'stub' }));
    build.onResolve({ filter: /^@react-native-async-storage\/async-storage$/ }, () => ({ path: 'storage', namespace: 'stub' }));
    build.onResolve({ filter: /personalLearningSync$|learningChanges$|createCourseProgressStore$/ }, args => ({ path: args.path.split('/').at(-1), namespace: 'stub' }));
    build.onLoad({ filter: /.*/, namespace: 'stub' }, args => ({ contents: {
      platform: 'export const Platform = {get OS(){return globalThis.__practicalOS;}};',
      storage: 'export default {async getItem(k){return globalThis.__practicalMemory.get(k)??null},async setItem(k,v){globalThis.__practicalMemory.set(k,v)}};',
      personalLearningSync: 'export const schedulePersonalLearningSync=()=>{};',
      learningChanges: 'export const notifyLearningChange=()=>{};export const positionTimestamp=()=>new Date().toISOString();',
      createCourseProgressStore: 'export const createCourseProgressStore=()=>({});',
    }[args.path] }));
  } }] });
  const mod = { exports: {} }; new Function('module', 'exports', result.outputFiles[0].text)(mod, mod.exports); return mod.exports;
}
module.exports = { modules };
