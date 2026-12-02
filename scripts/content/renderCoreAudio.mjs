#!/usr/bin/env node
/**
 * Render and bundle offline speech for every core lesson, word-lab item and
 * pronunciation drill across all six languages (`en`, `de`, `fr`, `es`, `ru`, `tr`).
 *
 *   node scripts/content/renderCoreAudio.mjs --workers 8
 *   node scripts/content/renderCoreAudio.mjs --dry-run
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { mp3DurationMs } from './mp3Duration.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve('content-packs');
const audioRoot = path.join(root, 'core-audio');
const bundleDir = path.join(root, 'core-bundles');
const argv = process.argv.slice(2);
const dryRun = argv.includes('--dry-run');
const arg = (name, fallback) => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : fallback; };
const workers = Number(arg('--workers', Math.max(2, Math.min(8, os.cpus().length))));
const chunkSize = Number(arg('--chunk-size', 700));
// `--only=iq` renders and bundles just Iraqi (no re-render of the other languages,
// and the index is written to a SEPARATE file so a partial run can never clobber the published one).
const onlyFlag = argv.find(a => a === '--only' || a.startsWith('--only='));
const onlyRaw = onlyFlag ? (onlyFlag.includes('=') ? onlyFlag.slice(onlyFlag.indexOf('=') + 1) : argv[argv.indexOf(onlyFlag) + 1]) : '';
const only = (onlyRaw || '').split(',').map(v => v.trim()).filter(Boolean); // `--only iq` or `--only=iq` (never other languages)

const bundled = await build({
  stdin: {
    contents: `
      import { RUSSIAN_LESSONS } from './lib/languages/russian';
      import { TURKISH_LESSONS } from './lib/languages/turkish';
      import { NEW_COURSES } from './lib/languages/newCourses';
      import { SENTENCE_LESSONS } from './lib/courseContent';
      import { WORD_LAB_WORDS } from './lib/languages/wordLab';
      import { pronunciationUnits } from './lib/languages/pronunciationCourse';
      import { ARABIC_LESSONS } from './lib/arabic/content';
      import { ARABIC_PRONUNCIATION_UNITS } from './lib/arabic/pronunciation';
      import { IRAQI_LESSONS } from './lib/iraqi/content';
      export { RUSSIAN_LESSONS, TURKISH_LESSONS, NEW_COURSES, SENTENCE_LESSONS, WORD_LAB_WORDS, pronunciationUnits, ARABIC_LESSONS, ARABIC_PRONUNCIATION_UNITS, IRAQI_LESSONS };
    `,
    resolveDir: process.cwd(),
    loader: 'ts',
  },
  bundle: true,
  write: false,
  format: 'esm',
  platform: 'node',
  logLevel: 'silent',
  plugins: [{
    name: 'course-stubs',
    setup(b) {
      b.onResolve({ filter: /^(react-native|@react-native-async-storage\/async-storage|expo.*|@expo\/.*|.*\/supabase)$/ }, a => ({ path: a.path, namespace: 'stub' }));
      b.onLoad({ filter: /.*/, namespace: 'stub' }, ({ path: p }) => {
        if (p === 'react-native') return { contents: "export const Platform = { OS: 'node', select: v => v.default ?? v.native }; export const StyleSheet = { create: s => s }; export const Dimensions = { get: () => ({ width: 390, height: 844 }) }; export const I18nManager = {};" };
        if (p.includes('async-storage')) return { contents: 'const s = { getItem: async () => null, setItem: async () => {}, removeItem: async () => {} }; export default s;' };
        if (p.includes('supabase')) return { contents: 'export const supabase = {};' };
        return { contents: 'export default {};' };
      });
    },
  }],
});

const mod = await import(`data:text/javascript;base64,${Buffer.from(bundled.outputFiles[0].text).toString('base64')}`);

const ALL_LANGUAGES = ['en', 'de', 'fr', 'es', 'ru', 'tr', 'ar', 'iq'];
const LANGUAGES = only.length ? ALL_LANGUAGES.filter(l => only.includes(l)) : ALL_LANGUAGES;
if (!LANGUAGES.length) { console.error('--only matched nothing; expected a subset of ' + ALL_LANGUAGES.join(',')); process.exit(2); }
const norm = text => String(text || '').normalize('NFC').replace(/\s+/g, ' ').trim().toLowerCase();
const byLang = Object.fromEntries(LANGUAGES.map(l => [l, new Map()]));
const add = (lang, raw) => {
  const text = String(raw || '').replace(/\s+/g, ' ').trim();
  if (!text || !byLang[lang]) return;
  const k = norm(text);
  if (!byLang[lang].has(k)) byLang[lang].set(k, text);
};

for (const lesson of mod.SENTENCE_LESSONS) {
  for (const s of lesson.sentences || []) add('en', s.en);
  for (const d of lesson.dialogue || []) add('en', d.text);
  for (const q of lesson.practice || []) add('en', q.prompt);
}
for (const [lang, course] of Object.entries(mod.NEW_COURSES || {})) {
  for (const lesson of course.lessons || []) {
    for (const s of lesson.sentences || []) add(lang, s.text);
    for (const d of lesson.dialogue || []) add(lang, d.text);
  }
}
for (const lesson of mod.RUSSIAN_LESSONS || []) {
  for (const s of lesson.sentences || []) add('ru', s.text);
  for (const d of lesson.dialogue || []) add('ru', d.text);
}
for (const lesson of mod.TURKISH_LESSONS || []) {
  for (const s of lesson.sentences || []) add('tr', s.text);
  for (const d of lesson.dialogue || []) add('tr', d.text);
}
for (const [lang, list] of Object.entries(mod.WORD_LAB_WORDS || {})) {
  for (const w of list || []) {
    add(lang, w.word);
    add(lang, w.text);
    add(lang, w.example);
  }
}
for (const lesson of mod.ARABIC_LESSONS || []) {
  for (const s of lesson.sentences || []) {
    add('ar', s.ar);
    for (const vocab of s.vocabulary || []) add('ar', vocab.word);
  }
  for (const d of lesson.dialogue || []) add('ar', d.ar);
}
for (const unit of mod.ARABIC_PRONUNCIATION_UNITS || []) {
  for (const ex of unit.examples || []) add('ar', ex.text);
  add('ar', unit.practiceText);
}
for (const lesson of mod.IRAQI_LESSONS || []) {
  for (const s of lesson.sentences || []) {
    add('iq', s.ar);
    for (const vocab of s.vocabulary || []) add('iq', vocab.word);
  }
  for (const d of lesson.dialogue || []) add('iq', d.ar);
}
for (const lang of LANGUAGES) {
  if (lang === 'ar') continue; // the Arabic workshop units ship with the Arabic voice separately
  for (const unit of mod.pronunciationUnits(lang) || []) {
    for (const ex of unit.examples || []) add(lang, ex.text);
    add(lang, unit.practiceText);
  }
}

const tasks = [];
const perLangLists = {};
for (const lang of LANGUAGES) {
  const list = [...byLang[lang].values()];
  perLangLists[lang] = list;
  for (const text of list) {
    const id = crypto.createHash('sha1').update(`${lang}:${text}`).digest('hex').slice(0, 16);
    tasks.push({
      id: `${lang}-${id}`,
      lang,
      text,
      out: path.join(audioRoot, lang, `${id}.mp3`),
    });
  }
}

console.log(`core audio: ${tasks.length} unique phrases (${LANGUAGES.map(l => `${l}=${perLangLists[l].length}`).join(', ')})`);
if (dryRun) process.exit(0);

const chunks = Array.from({ length: workers }, () => []);
tasks.forEach((task, i) => chunks[i % workers].push(task));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'milo-core-tts-'));
const chunkFiles = chunks.map((chunk, i) => {
  const file = path.join(tmp, `chunk-${i}.json`);
  fs.writeFileSync(file, JSON.stringify(chunk));
  return file;
});
const results = await Promise.all(chunkFiles.map(file => new Promise(resolve => {
  const child = spawn(process.execPath, [path.join(here, 'offlineTtsWorker.mjs'), file], { stdio: ['ignore', 'pipe', 'pipe'] });
  child.stdout.on('data', d => process.stdout.write(d));
  child.stderr.on('data', d => process.stderr.write(d));
  child.on('exit', code => resolve(code ?? 1));
})));
fs.rmSync(tmp, { recursive: true, force: true });

if (results.some(code => code !== 0)) {
  console.error('Some core audio renders failed; aborting bundle step.');
  process.exit(1);
}

fs.mkdirSync(bundleDir, { recursive: true });
const index = { schema: 1, languages: {} };
let totalBundles = 0, totalBytes = 0;

for (const lang of LANGUAGES) {
  const list = perLangLists[lang];
  const entries = [];
  for (let start = 0, part = 0; start < list.length; start += chunkSize, part++) {
    const slice = list.slice(start, start + chunkSize);
    const bundleName = `core-${lang}-${part}.mp3`;
    const buffers = [];
    let offset = 0;
    for (const text of slice) {
      const id = crypto.createHash('sha1').update(`${lang}:${text}`).digest('hex').slice(0, 16);
      const mp3Path = path.join(audioRoot, lang, `${id}.mp3`);
      const mp3 = fs.readFileSync(mp3Path);
      const ms = Math.max(120, Math.round(mp3DurationMs(mp3)));
      entries.push({ text, audio: `milo-segment:${bundleName}?start=${offset}&dur=${ms}` });
      buffers.push(mp3);
      offset += ms;
    }
    const bundle = Buffer.concat(buffers);
    fs.writeFileSync(path.join(bundleDir, bundleName), bundle);
    totalBundles++;
    totalBytes += bundle.length;
    console.log(`${bundleName}: ${slice.length} phrases · ${(bundle.length / 1048576).toFixed(2)} MB · ${(offset / 1000).toFixed(1)} s`);
  }
  index.languages[lang] = entries;
}

const indexName = only.length ? `core-audio-index.${only.join('-')}.json` : 'core-audio-index.json';
// Partial (--only) runs write their index inside the gitignored bundle dir so a
// local verification pass never leaves an untracked near-duplicate of the published index.
const indexPath = only.length ? path.join(bundleDir, indexName) : path.join(root, indexName);
fs.writeFileSync(indexPath, JSON.stringify(index));
console.log(`${indexPath}: ${totalBundles} bundles · ${(totalBytes / 1048576).toFixed(1)} MB total`);
if (only.length) {
  console.log('NOTE: partial index only — the published core-audio-index.json must be merged/rebuilt on the full CI render, this file is NOT a drop-in replacement.');
}
