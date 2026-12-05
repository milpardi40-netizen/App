#!/usr/bin/env node
/**
 * Guards the unified «واژه‌های شاخص» page logic.
 *
 * Two promises are asserted against the real shipped content, with react-native / AsyncStorage /
 * the speech narrators replaced by the small test stubs (the same approach as verify-app-logic):
 *  1. the data adapter builds one honest, deduplicated word list per language — every word keeps its
 *     first real sentence, ids are unique, and the lesson groups cover every word exactly once;
 *  2. the learner's marks are REAL — «بلدم» removes a word from the practice queue and «نیاز به مرور»
 *     pulls it to the front, and the marks persist on both the native and web storage paths.
 *
 * Run: node scripts/verify-keywords-unified.mjs
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { writeFileSync, mkdirSync, existsSync, statSync } from 'node:fs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const APP = path.resolve(HERE, '..');
const STUBS = path.join(HERE, 'test-stubs');
const TMP = path.join(APP, 'node_modules', '.cache', 'keywords-unified-test');
mkdirSync(TMP, { recursive: true });

let esbuild;
try {
  esbuild = await import('esbuild');
} catch {
  console.log('SKIPPED — esbuild is required: npm install -D esbuild');
  process.exit(0);
}

const SPEECH_STUB = [
  'const noop = async () => {};',
  'export const playRussianSpeech = noop;',
  'export const playStarterSpeech = noop;',
  'export const playTurkishSpeech = noop;',
  'export const playArabicSpeech = noop;',
  'export const playIraqiSpeech = noop;',
  'export const stopRussianSpeech = noop;',
  'export const stopStarterSpeech = noop;',
  'export const stopTurkishSpeech = noop;',
  'export default {};',
].join('\n');

const REACT_STUB = [
  'export const useState = (v) => [typeof v === "function" ? v() : v, () => {}];',
  'export const useEffect = () => {};',
  'export const useCallback = (f) => f;',
  'export const useMemo = (f) => f();',
  'export const useRef = (v) => ({ current: v });',
  'export default {};',
].join('\n');

async function bundle(entry) {
  const result = await esbuild.build({
    entryPoints: [entry],
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'node',
    external: ['@supabase/supabase-js'],
    target: 'node22',
    logLevel: 'silent',
    absWorkingDir: APP,
    define: {
      'process.env.EXPO_PUBLIC_SUPABASE_URL': '""',
      'process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY': '""',
      'process.env.EXPO_PUBLIC_ENABLE_EDUCATION_ADMIN': '"false"',
    },
    plugins: [
      {
        name: 'stubs',
        setup(b) {
          b.onResolve({ filter: /^@\// }, (args) => {
            const base = path.join(APP, args.path.slice(2));
            const candidates = [base, `${base}.ts`, `${base}.tsx`, `${base}.js`, `${base}/index.ts`, `${base}/index.tsx`];
            const hit = candidates.find((candidate) => existsSync(candidate) && statSync(candidate).isFile());
            return hit ? { path: hit } : { errors: [{ text: `Cannot resolve ${args.path}` }] };
          });
          b.onResolve({ filter: /^@react-native-async-storage\/async-storage$/ }, () => ({ path: path.join(STUBS, 'async-storage.js') }));
          b.onResolve({ filter: /^react-native$/ }, () => ({ path: path.join(STUBS, 'react-native.js') }));
          b.onResolve({ filter: /^react$/ }, () => ({ path: 'react-stub', namespace: 'stub' }));
          b.onResolve({ filter: /(russianSpeech|starterSpeech|turkishSpeech|arabic\/speech|iraqi\/speech)$/ }, () => ({ path: 'speech-stub', namespace: 'stub' }));
          b.onResolve({ filter: /^expo$/ }, () => ({ path: 'expo-noop', namespace: 'stub' }));
          b.onResolve({ filter: /^expo-(speech|audio|camera|fonts|linear-gradient|haptics|device|application|constants|location|network|battery|file-system|crypto|secure-store)\b/ }, () => ({ path: 'expo-noop', namespace: 'stub' }));
          b.onResolve({ filter: /^\.\.?\/supabase$/, namespace: 'file' }, () => ({ path: path.join(STUBS, 'supabase.js') }));
          b.onResolve({ filter: /supabase\.public\.json$/ }, () => ({ path: 'public-config', namespace: 'stub-json' }));
          b.onLoad({ filter: /.*/, namespace: 'stub-json' }, () => ({ contents: '{}', loader: 'json' }));
          b.onLoad({ filter: /^react-stub$/, namespace: 'stub' }, () => ({ contents: REACT_STUB, loader: 'js' }));
          b.onLoad({ filter: /^speech-stub$/, namespace: 'stub' }, () => ({ contents: SPEECH_STUB, loader: 'js' }));
          b.onLoad({ filter: /^expo-noop$/, namespace: 'stub' }, () => ({
            contents: 'export default {}; export const requireNativeModule = () => null; export const RecordingPresets = { HIGH_QUALITY: {} }; export const useFonts = () => [true, null]; export const SplashScreen = { preventAutoHideAsync() {}, hideAsync() {} };',
            loader: 'js',
          }));
        },
      },
    ],
  });
  return result.outputFiles[0].text;
}

async function load(name) {
  const entryPath = path.join(TMP, 'entry', `${name}.ts`);
  mkdirSync(path.dirname(entryPath), { recursive: true });
  writeFileSync(entryPath, "export * as progress from '@/lib/keyWordsProgress';\nexport * as unified from '@/lib/keyWordsUnified';\n");
  const code = await bundle(entryPath);
  const outFile = path.join(TMP, `${name}.mjs`);
  writeFileSync(outFile, code);
  return import(`${outFile}?v=${Date.now()}`);
}

let pass = 0;
const problems = [];
function check(label, condition, detail = '') {
  if (condition) pass += 1;
  else problems.push(label + (detail ? ` — ${detail}` : ''));
  console.log(`  ${condition ? 'PASS' : 'FAIL'}  ${label}${!condition && detail ? ' — ' + detail : ''}`);
}
const section = (title) => console.log(`\n=== ${title} ===`);

const LANGUAGES = ['en', 'ru', 'tr', 'de', 'fr', 'es', 'ar', 'iq'];

async function runPath(OS) {
  globalThis.__RN_OS__ = OS;
  if (OS === 'web') {
    const map = new Map();
    globalThis.window = { localStorage: { getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => map.set(k, String(v)), removeItem: (k) => map.delete(k) } };
  } else {
    delete globalThis.window;
  }

  const { progress: P, unified: U } = await load(`kw-${OS}`);

  section(`A. practice queue logic (storage path: ${OS})`);
  const words = [
    { id: 'x:a', target: 'a', meaning: 'الف', example: 'A.', exampleFa: '', lessonId: 'l1', lessonTitle: 'L1', lessonIndex: 1, order: 1 },
    { id: 'x:b', target: 'b', meaning: 'ب', example: 'B.', exampleFa: '', lessonId: 'l1', lessonTitle: 'L1', lessonIndex: 1, order: 2 },
    { id: 'x:c', target: 'c', meaning: 'ج', example: 'C.', exampleFa: '', lessonId: 'l2', lessonTitle: 'L2', lessonIndex: 2, order: 3 },
    { id: 'x:d', target: 'd', meaning: 'د', example: 'D.', exampleFa: '', lessonId: 'l2', lessonTitle: 'L2', lessonIndex: 2, order: 4 },
  ];
  const empty = P.EMPTY_KEY_WORDS_PROGRESS;
  check('empty progress has no known words', P.knownCount(empty) === 0);
  check('unmarked word is new', P.statusOf(empty, 'x:a') === 'new');
  check('fresh queue keeps teaching order', P.buildKeyWordsQueue(words, empty).map(w => w.id).join('|') === 'x:a|x:b|x:c|x:d');

  const marked = { version: 1, words: { 'x:a': { status: 'known', updatedAt: 't' }, 'x:c': { status: 'review', updatedAt: 't' } } };
  check('known count reflects marks', P.knownCount(marked) === 1);
  check('status reads back the mark', P.statusOf(marked, 'x:a') === 'known' && P.statusOf(marked, 'x:c') === 'review');
  const queue = P.buildKeyWordsQueue(words, marked);
  check('«بلدم» removes the word from the queue', !queue.some(w => w.id === 'x:a'));
  check('«نیاز به مرور» is pulled to the front', queue[0]?.id === 'x:c');
  check('the rest stay in teaching order', queue.map(w => w.id).join('|') === 'x:c|x:b|x:d');

  section(`B. marks persist (storage path: ${OS})`);
  const lang = 'ru';
  await P.saveKeyWordsProgress(lang, marked);
  const reloaded = await P.loadKeyWordsProgress(lang);
  check('saved marks reload identically', JSON.stringify(reloaded.words) === JSON.stringify(marked.words));
  check('reload drives the same queue', P.buildKeyWordsQueue(words, reloaded).map(w => w.id).join('|') === 'x:c|x:b|x:d');
  await P.saveKeyWordsProgress(lang, { version: 1, words: { 'x:b': { status: 'bogus', updatedAt: 't' }, 'x:d': { status: 'known', updatedAt: 't' } } });
  const sanitized = await P.loadKeyWordsProgress(lang);
  check('invalid status is dropped on load', sanitized.words['x:b'] === undefined && sanitized.words['x:d']?.status === 'known');
  await P.saveKeyWordsProgress(lang, P.EMPTY_KEY_WORDS_PROGRESS);

  section(`C. data adapter — every language (storage path: ${OS})`);
  for (const language of LANGUAGES) {
    const data = await U.loadKeyWordsData(language);
    check(`[${language}] loads a word list`, !!data && data.language === language && data.words.length > 0, data ? `${data.words.length} words` : 'null');
    if (!data) continue;
    const ids = data.words.map(w => w.id);
    check(`[${language}] total equals word count`, data.total === data.words.length);
    check(`[${language}] word ids are unique (course-wide dedupe)`, new Set(ids).size === ids.length);
    check(`[${language}] every word has target + meaning + a real example`, data.words.every(w => w.target.trim() && w.meaning.trim() && w.example.trim()));
    check(`[${language}] every word is owned by a lesson`, data.words.every(w => w.lessonId && w.lessonTitle && w.order >= 1));
    check(`[${language}] words follow course order`, data.words.every((w, i) => w.order === i + 1));
    const grouped = data.lessons.flatMap(g => g.wordIds);
    check(`[${language}] lesson groups cover every word exactly once`, grouped.length === ids.length && new Set(grouped).size === ids.length && grouped.every(id => ids.includes(id)));
    check(`[${language}] exposes a speak function`, typeof data.speak === 'function');
  }

  section(`D. marks reshape a real course queue (storage path: ${OS})`);
  const ru = await U.loadKeyWordsData('ru');
  if (ru && ru.words.length >= 3) {
    const first = ru.words[0].id;
    const second = ru.words[1].id;
    const real = { version: 1, words: { [first]: { status: 'known', updatedAt: 't' }, [second]: { status: 'review', updatedAt: 't' } } };
    const q = P.buildKeyWordsQueue(ru.words, real);
    check('real course: known word leaves the queue', !q.some(w => w.id === first));
    check('real course: review word leads the queue', q[0]?.id === second);
    check('real course: queue size drops by exactly the known word', q.length === ru.words.length - 1);
  }
}

let totalPass = 0;
let totalFail = 0;
for (const OS of ['ios', 'web']) {
  pass = 0;
  problems.length = 0;
  await runPath(OS);
  totalPass += pass;
  totalFail += problems.length;
  console.log(`\n${'-'.repeat(56)}\nstorage path: ${OS}   PASS: ${pass}   FAIL: ${problems.length}`);
  if (problems.length) {
    console.log('failed checks:');
    problems.forEach((item) => console.log('  - ' + item));
    process.exitCode = 1;
  }
}
console.log(`\nTOTAL: ${totalPass} checks passed, ${totalFail} failed`);
