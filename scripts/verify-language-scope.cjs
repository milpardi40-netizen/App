const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const ts = require('typescript');
const source = read('lib/features.ts');
const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true } }).outputText;
const libCache = new Map();
function loadLibModule(name, parentRequire) {
  const file = path.join(__dirname, '..', 'lib', `${name.replace(/^\.\//, '')}.ts`);
  if (libCache.has(file)) return libCache.get(file).exports;
  const code = ts.transpileModule(read(path.relative(path.join(__dirname, '..'), file)), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true },
  }).outputText;
  const module = { exports: {} };
  libCache.set(file, module);
  vm.runInNewContext(code, { exports: module.exports, module, process: { env: {} }, require: parentRequire });
  return module.exports;
}
function load(platform, env = {}, admin = false) {
  const exports = {};
  const localRequire = name => {
    if (name === 'expo-constants') return { __esModule: true, default: { expoConfig: { extra: { appRole: admin ? 'admin' : 'learner' } } } };
    if (name === 'react-native') return { Platform: { OS: platform } };
    if (/^\.\/languages\/[a-z]+$/.test(name)) return loadLibModule(name, localRequire);
    throw new Error(`Unexpected dependency ${name}`);
  };
  const module = { exports };
  vm.runInNewContext(js, { exports, module, process: { env }, require: localRequire });
  return exports;
}
const allLanguages = ['en', 'ru', 'tr', 'de', 'fr', 'es', 'ar', 'iq'];
const values = scope => Array.from(scope.LANGUAGE_SCOPE);
for (const platform of ['web', 'android', 'ios']) {
  assert.equal(load(platform).FEATURES.learnerLogin, false, `${platform}: unset login flag is off`);
  for (const value of ['false', '', 'TRUE', '1', ' true ']) {
    assert.equal(load(platform, { EXPO_PUBLIC_LEARNER_LOGIN: value }).FEATURES.learnerLogin, false, `${platform}: ${JSON.stringify(value)} does not enable login`);
  }
  assert.equal(load(platform, { EXPO_PUBLIC_LEARNER_LOGIN: 'true' }).FEATURES.learnerLogin, true, `${platform}: explicit true enables login`);
}
assert.deepEqual(values(load('web')), allLanguages);
assert.equal(load('web').isLanguageEnabled('tr'), true);
assert.equal(load('web').isLanguageEnabled('ar'), true);
assert.deepEqual(values(load('android')), allLanguages);
assert.deepEqual(values(load('web', {}, true)), ['en', 'tr']);
assert.deepEqual(values(load('web', { EXPO_PUBLIC_LANGUAGE_SCOPE: ' en,fr, en ' })), ['en', 'fr']);
assert.equal(load('web', { EXPO_PUBLIC_LANGUAGE_SCOPE: 'en,fr' }).isLanguageEnabled('tr'), false);
for (const platform of ['web', 'android', 'ios']) {
  const ru = load(platform, { EXPO_PUBLIC_RUSSIAN_ONLY: 'true', EXPO_PUBLIC_LANGUAGE_SCOPE: 'en,fr' });
  assert.deepEqual(values(ru), ['ru']);
  assert.deepEqual(allLanguages.filter(l => ru.isLanguageEnabled(l)), ['ru']);
  for (const path of ['/lang', '/lang/lesson', '/course/lesson', '/review', '/learn/en', '/learn/fr', '/foundation/tr', '/admin']) assert.ok(ru.outsideRussianScope(path));
  for (const path of ['/languages', '/profile', '/learn/ru/grammar', '/foundation/ru', '/feedback']) assert.ok(!ru.outsideRussianScope(path));
}
const learnerScript = require('../package.json').scripts['build:web:learner'];
assert(learnerScript.includes('EXPO_PUBLIC_LANGUAGE_SCOPE=en,ru,tr,de,fr,es,ar'));
assert(read('app/languages.tsx').includes('LANGUAGE_SCOPE.includes(language.id)'));
assert(read('app/learn/[language]/_layout.tsx').includes('!isLanguageEnabled(language)'));
console.log('Web and native learner defaults include all eight languages; explicit and admin scopes remain isolated.');
