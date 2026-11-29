#!/usr/bin/env node
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { execFileSync } = require('node:child_process');
const yaml = require('yaml');
const { transformSync } = require('esbuild');
const expected = {
  'MiloLang.3.apk': 'com.devicecontrol.companion',
  'login.MiloLang.3.apk': 'com.devicecontrol.milolang2',
  'MiloLang.apk': 'com.devicecontrol.milofive',
  'login.MiloLang.apk': 'com.devicecontrol.milomultilang',
  'english.apk': 'com.devicecontrol.miloenglish',
  'AdminApp.apk': 'com.devicecontrol.miloadmin',
};
const parse = text => yaml.parse(text, { maxAliasCount: 10000 });
const read = path => fs.readFileSync(path, 'utf8');
const workflowPath = '.github/workflows/apk-requested.yml';
const current = parse(read(workflowPath));
const previous = parse(execFileSync('git', ['show', `HEAD:${workflowPath}`], { encoding: 'utf8' }));
const jobs = Object.entries(current.jobs).filter(([, job]) => job.env?.APK_NAME);
assert.equal(jobs.length, 6);
assert.deepEqual(Object.fromEntries(jobs.map(([, job]) => [job.env.APK_NAME, job.env.EXPECTED_PACKAGE])), expected);
for (const [id, job] of jobs) {
  assert.deepEqual(job.env, { ...previous.jobs[id].env, APK_NAME: job.env.APK_NAME }, `${id}: no package, scope, login, ABI or signing env change`);
  assert.deepEqual(job.if, previous.jobs[id].if, `${id}: build inclusion unchanged`);
}
const workflow = read(workflowPath);
for (const [name, pkg] of Object.entries(expected)) {
  assert.ok(workflow.includes(`${pkg}|${name}`), `in-app update registration: ${name}`);
  assert.ok(workflow.includes(`out/${name}/${name}`), `release artifact: ${name}`);
  assert.ok(workflow.includes(`out/${name}/${name}.sha256`), `checksum artifact: ${name}`);
}
const activeWorkflow = workflow.split('\n').filter(line => !line.trimStart().startsWith('#')).join('\n');
assert.ok(!/(?:login\.)?[25]update\.apk/.test(activeWorkflow), 'no old output paths (historical comments allowed)');
const dialogue = parse(read('.github/workflows/build-dialogue-apks.yml'));
const matrix = Object.values(dialogue.jobs).find(job => job.strategy?.matrix?.include)?.strategy.matrix.include;
assert.deepEqual(matrix.map(row => row.apk_name).sort(), ['MiloLang.3.apk', 'english.apk'].sort());
const m = { exports: {} };
new Function('module', 'exports', transformSync(read('lib/appReleases.ts'), { loader: 'ts', format: 'cjs' }).code)(m, m.exports);
assert.deepEqual(Object.fromEntries(m.exports.APP_TARGETS.map(t => [t.apk, t.package])), expected);

async function siteFixture(releases, fail = false) {
  const nodes = new Map();
  const querySelectorAll = selector => {
    if (!nodes.has(selector)) nodes.set(selector, [{ textContent: 'unchanged', attrs: {}, setAttribute(k, v) { this.attrs[k] = v; } }]);
    return nodes.get(selector);
  };
  vm.runInNewContext(read('site/app.js'), {
    document: { querySelectorAll },
    fetch: async () => { if (fail) throw Error('offline'); return { ok: true, json: async () => releases }; },
  });
  await new Promise(resolve => setImmediate(resolve));
  return selector => nodes.get(selector)?.[0];
}
const asset = name => ({ name, size: 42, browser_download_url: `https://example.test/${name}` });
const release = names => ({ draft: false, tag_name: 'milo-requested-84', assets: names.map(asset) });
(async () => {
  for (const names of [
    ['MiloLang.apk', 'MiloLang.3.apk', 'english.apk'],
    ['5update.apk', '2update.apk', 'english.apk'],
    ['5update.apk', 'MiloLang.apk', '2update.apk', 'MiloLang.3.apk', 'english.apk'],
  ]) {
    const get = await siteFixture([release(names)]);
    const primary = names.includes('MiloLang.apk') ? 'MiloLang.apk' : '5update.apk';
    const three = names.includes('MiloLang.3.apk') ? 'MiloLang.3.apk' : '2update.apk';
    assert.equal(get('[data-apk-primary]').attrs.href, `https://example.test/${primary}`);
    assert.equal(get('[data-apk-two]').attrs.href, `https://example.test/${three}`);
    assert.equal(get('[data-apk-name="primary"]').textContent, primary);
    assert.equal(get('[data-apk-name="three"]').textContent, three);
    assert.equal(get('[data-apk-english]').attrs.href, 'https://example.test/english.apk');
  }
  const newer = release(['MiloLang.apk', 'MiloLang.3.apk']);
  const get = await siteFixture([newer, release(['5update.apk', '2update.apk'])]);
  assert.equal(get('[data-apk-name="primary"]').textContent, 'MiloLang.apk');
  for (const [releases, fail] of [[[], false], [[release(['AdminApp.apk'])], false], [[], true]]) {
    const untouched = await siteFixture(releases, fail);
    assert.equal(untouched('[data-apk-primary]'), undefined, 'valid static fallback left untouched');
  }
  // Never rewrite already-published URLs to names which are not in those releases.
  const html = read('site/index.html');
  assert.ok(html.includes('milo-requested-60/5update.apk') && html.includes('milo-requested-60/2update.apk'));
  assert.equal((html.match(/>5update\.apk</g) || []).length, (html.match(/data-apk-name="primary"/g) || []).length);
  assert.ok(html.includes('data-apk-name="three">2update.apk'));
  console.log(execFileSync('python3', ['scripts/verify-apk-filename-history.py'], { encoding: 'utf8', env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' } }).trim());
  console.log('PASS: six canonical APK names, unchanged build identities/scopes, publish/checksum/update paths and website new/legacy/offline compatibility. No APK build or install performed.');
})().catch(error => { console.error(error); process.exitCode = 1; });
