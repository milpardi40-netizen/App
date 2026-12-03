#!/usr/bin/env node
/**
 * Guarantee under test: leaving the app and signing back in with the same account must never show an
 * empty course. Course progress is device-first by design, so the account has to carry a copy and the
 * restore has to be a union merge — never a replace, never a delete.
 */
import assert from 'node:assert/strict';
import path from 'node:path';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = file => readFileSync(path.join(root, file), 'utf8');
let checks = 0;
const check = (condition, message) => { assert.ok(condition, message); checks += 1; };

const module = read('lib/accountProgress.ts');
const sync = read('lib/personalLearningSync.ts');
const profile = read('app/profile.tsx');
const personalSync = read('app/personal-sync.tsx');
const registration = read('lib/userRegistration.ts');
const languages = read('app/languages.tsx');

// 1. Nothing in the app deletes learning progress in bulk (a logout must not be a wipe).
for (const file of ['app/profile.tsx', 'app/personal-sync.tsx', 'lib/personalLearningSync.ts', 'lib/accountProgress.ts', 'lib/userRegistration.ts']) {
  const source = read(file);
  check(!/AsyncStorage\.clear\(|multiRemove\(|localStorage\.clear\(/.test(source), `${file}: no bulk storage wipe`);
}
check(/export async function restoreAccountProgress/.test(module) && /restoreProgress\(text\)/.test(module),
  'account restore goes through each store\'s union merge (restoreProgress), never a raw overwrite');
check(!/removeItem\(/.test(module), 'the account module cannot delete a stored course');
check(/collectAccountProgress/.test(module) && /ACCOUNT_PROGRESS_COURSES/.test(module),
  'every course store is collected under a stable id');

// 2. The sync pulls the account copy into the device before it decides what to write back.
const restoreAt = sync.indexOf('await restoreAccountProgress(');
const collectAt = sync.indexOf('const accountProgress = await collectAccountProgress()');
const writeAt = sync.indexOf('[ACCOUNT_PROGRESS_KEY]: accountProgress');
check(restoreAt > 0 && collectAt > restoreAt && writeAt > collectAt,
  'sync restores the account copy, then collects the merged result, then publishes it');
check(/sameAccountProgress\(await collectAccountProgress\(\), remoteLanguageProgress\[ACCOUNT_PROGRESS_KEY\]\)/.test(sync),
  'a device that already matches the account does not rewrite either side');
check(/const mergedLanguages = \{ \.\.\.remoteLanguageProgress, en: mergedEnglish, \[ACCOUNT_PROGRESS_KEY\]: accountProgress \}/.test(sync),
  'other languages\' cloud keys are preserved while the account payload is added');

// 3. Sign-out uploads first and keeps the device copy.
for (const [file, source] of [['app/profile.tsx', profile], ['app/personal-sync.tsx', personalSync]]) {
  const pushAt = source.indexOf('await syncPersonalLearningData().catch(() => undefined);');
  const outAt = source.indexOf('supabase.auth.signOut()');
  check(pushAt > 0 && outAt > pushAt, `${file}: progress is pushed to the account before the session ends`);
}

// 4. Login and launch both restore.
check(/import\('\.\/personalLearningSync'\)\s*\n?\s*\.then\(\(\{ syncPersonalLearningData \}\) => syncPersonalLearningData\(\)\)/.test(registration),
  'a verified login restores the account copy');
check(/syncPersonalLearningData\(\)/.test(languages) && /useEffect/.test(languages),
  'launch restores the account copy before any course screen reads progress');

// 5. Runtime behaviour of the payload contract (no course module is loaded for an invalid payload).
const cache = path.join(root, 'node_modules', '.cache', 'account-progress-test');
mkdirSync(cache, { recursive: true });
const entry = path.join(cache, 'entry.ts');
const output = path.join(cache, 'bundle.mjs');
writeFileSync(entry, `export * from '${path.join(root, 'lib/accountProgress.ts')}';`);
const esbuild = await import('esbuild');
const bundle = await esbuild.build({
  entryPoints: [entry], bundle: true, write: false, format: 'esm', platform: 'node', target: 'node22', logLevel: 'silent',
  plugins: [{ name: 'account-progress-doubles', setup(build) {
    const stubs = {
      './learningChanges': 'export function notifyLearningChange() { globalThis.__notified = (globalThis.__notified || 0) + 1; }',
      './arabic/progress': 'export const exportArabicProgress = async () => globalThis.__stores.ar(); export const restoreArabicProgress = async text => globalThis.__restore(\'ar\', text);',
      './iraqi/progress': 'export const exportIraqiProgress = async () => globalThis.__stores.iq(); export const restoreIraqiProgress = async text => globalThis.__restore(\'iq\', text);',
      './languages/russian': 'export const russianProgress = { exportProgress: async () => globalThis.__stores.ru(), restoreProgress: async text => globalThis.__restore(\'ru\', text) };',
      './languages/turkish': 'export const turkishProgress = { exportProgress: async () => globalThis.__stores.tr(), restoreProgress: async text => globalThis.__restore(\'tr\', text) };',
      './languages/newCourses': 'export const NEW_COURSES = new Proxy({}, { get: (_, id) => ({ progress: { exportProgress: async () => globalThis.__stores[id](), restoreProgress: async text => globalThis.__restore(id, text) } }) });',
    };
    build.onResolve({ filter: /^(\.\/arabic\/progress|\.\/iraqi\/progress|\.\/languages\/(russian|turkish|newCourses)|\.\/learningChanges)$/ }, args => ({ path: args.path, namespace: 'stub' }));
    build.onLoad({ filter: /.*/, namespace: 'stub' }, args => ({ contents: stubs[args.path], loader: 'js' }));
  } }],
});
writeFileSync(output, bundle.outputFiles[0].text);
const api = await import(output);
globalThis.__notified = 0;
globalThis.__stores = {};
globalThis.__restore = (id, text) => { if (text === 'bad') throw new Error('reject'); (globalThis.__restored ||= []).push(id); };

check(api.isAccountProgressPayload({ schema: 1, stores: { ar: '{}' } }), 'a valid payload is accepted');
check(!api.isAccountProgressPayload({ schema: 2, stores: { ar: '{}' } }), 'an unknown schema is refused');
check(!api.isAccountProgressPayload({ schema: 1, stores: {} }), 'an empty payload is refused, so a blank copy can never be treated as progress');
check(!api.isAccountProgressPayload({ schema: 1, stores: { zz: '{}' } }), 'an unknown course id is refused');
check(!api.isAccountProgressPayload({ schema: 1, stores: { ar: '' } }), 'an empty course blob is refused');
check(api.sameAccountProgress({ stores: { ar: '{"progress":{"updatedAt":"1","n":1}}' } }, { stores: { ar: '{"progress":{"updatedAt":"2","n":1}}' } }),
  'two copies with the same learning compare equal even after a re-save moved the timestamp');
check(!api.sameAccountProgress({ stores: { ar: '{"n":1}' } }, { stores: { ar: '{"n":2}' } }), 'a real difference is still detected');

const rejected = await api.restoreAccountProgress({ schema: 9 });
check(rejected.restored.length === 0, 'a foreign payload restores nothing and throws nothing');
const partial = await api.restoreAccountProgress({ schema: 1, stores: { ar: 'ok', iq: 'bad' } });
check(partial.restored.includes('ar') && partial.failed.includes('iq'),
  'one course that refuses its blob does not stop the others and never wipes it');
check(globalThis.__notified > 0, 'a restore tells the open screens to re-read progress');

const collected = await api.collectAccountProgress();
check(collected.schema === 1 && Object.keys(collected.stores).length === 0,
  'a course that cannot be exported is skipped instead of being written as empty');

console.log(`Account progress checks passed: ${checks} guarantees (logout never wipes, restore is a union merge, login and launch pull the account copy).`);
