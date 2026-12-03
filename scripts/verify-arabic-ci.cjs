// CI wiring gate: the Arabic gates must run before a build, and no gate may quietly drop out of the
// list. Standard: docs/ARABIC-CI-FA.md
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const scripts = require(path.join(root, 'package.json')).scripts;

// --- 1. Every Arabic gate is in the aggregate chain, so `npm run validate:arabic` is the whole suite.
const gateNames = Object.keys(scripts)
  .filter((name) => /^validate:(arabic|iq-prea1)/.test(name))
  .filter((name) => name !== 'validate:arabic' && name !== 'validate:arabic-ci')
  .sort();
assert.ok(gateNames.length >= 14, `expected the full Arabic gate list, found ${gateNames.length}`);
const chain = scripts['validate:arabic'];
assert.ok(chain, 'package.json must expose validate:arabic');
for (const name of gateNames) {
  assert.ok(chain.includes(`npm run ${name} `) || chain.endsWith(`npm run ${name}`),
    `${name} is missing from the validate:arabic chain`);
}
assert.equal((chain.match(/npm run /g) || []).length, gateNames.length,
  'the validate:arabic chain must not contain anything beyond the gate list');
assert.ok(scripts['validate:arabic-ci'], 'package.json must expose validate:arabic-ci');

// --- 2. Every gate the chain names must exist as a script that points at a real file.
for (const name of gateNames) {
  const command = scripts[name];
  const files = [...command.matchAll(/(?:node|python3) (\S+)/g)].map((match) => match[1]);
  assert.ok(files.length > 0, `${name} does not call a script file`);
  for (const file of files) assert.ok(fs.existsSync(path.join(root, file)), `${name}: ${file} does not exist`);
}

// --- 3. The dedicated workflow exists, watches Arabic paths, and runs the suite.
const workflowPath = '.github/workflows/arabic-gates.yml';
assert.ok(fs.existsSync(path.join(root, workflowPath)), `${workflowPath} must exist`);
const workflow = read(workflowPath);
assert.ok(/^\s{2}pull_request:/m.test(workflow), 'the Arabic workflow must run on pull requests');
assert.ok(/^\s{2}push:/m.test(workflow), 'the Arabic workflow must run on push');
assert.ok(/^\s{2}workflow_dispatch:/m.test(workflow), 'the Arabic workflow must be startable by hand');
for (const watched of ["'lib/arabic/**'", "'lib/iraqi/**'", "'scripts/**'", "'package.json'"]) {
  assert.ok(workflow.includes(watched), `the Arabic workflow must trigger on ${watched}`);
}
assert.ok(workflow.includes('npm run validate:arabic\n'), 'the Arabic workflow must run the full suite');
assert.ok(workflow.includes('npm run validate:arabic-ci'), 'the Arabic workflow must run this gate too');
assert.ok(workflow.includes('npm ci --ignore-scripts'), 'the Arabic workflow must use a clean install');
assert.ok(workflow.includes('node-version: 22'), 'the Arabic workflow must pin Node 22');

// --- 4. The release pipelines run the same suite, so a broken course cannot ship.
for (const release of ['.github/workflows/android-build.yml', '.github/workflows/apk-learner.yml']) {
  const file = read(release);
  assert.ok(file.includes('npm run validate:arabic'), `${release} must run npm run validate:arabic before it builds`);
  const gateIndex = file.indexOf('npm run validate:arabic');
  // Everything that produces a binary starts after the Java/SDK step; the gates must run before it.
  const packagingIndex = Math.min(
    ...[file.indexOf('name: Set up Java'), file.indexOf('name: Generate native Android project'), file.indexOf('name: Build the release APK')]
      .filter((index) => index > -1),
  );
  assert.ok(Number.isFinite(packagingIndex), `${release} must package something so the order can be checked`);
  assert.ok(gateIndex < packagingIndex, `${release} must run the Arabic gates before it packages anything`);
}

// `apk-requested.yml` shares its steps through YAML anchors, so the order lives in the `- *validate`
// / `- *build` references, not in the step definitions: every build must follow its validate run.
{
  const release = '.github/workflows/apk-requested.yml';
  const file = read(release);
  assert.ok(file.includes('npm run validate:arabic'), `${release} must run npm run validate:arabic before it builds`);
  const builds = (file.match(/^\s+- \*build$/gm) || []).length;
  const ordered = (file.match(/^\s+- \*validate\n\s+- \*build$/gm) || []).length;
  assert.ok(builds > 0, `${release} must build at least one APK`);
  assert.equal(ordered, builds, `${release}: every *build must be preceded by *validate`);
}

// --- 5. The documentation describes the wiring, and the audit links it.
const doc = read('docs/ARABIC-CI-FA.md');
for (const needle of ['validate:arabic', 'arabic-gates.yml', 'pull_request', 'گیت', 'validate:arabic-ci']) {
  assert.ok(doc.includes(needle), `the CI document must mention «${needle}»`);
}
const persian = String(gateNames.length).replace(/[0-9]/g, (digit) => '۰۱۲۳۴۵۶۷۸۹'[Number(digit)]);
assert.ok(doc.includes(persian), `the CI document must state the gate count (${persian})`);
assert.ok(read('docs/ARABIC-CEFR-AUDIT-FA.md').includes('ARABIC-CI-FA'), 'the audit must link the CI document');

console.log(
  `Arabic CI wiring passed: ${gateNames.length} gates chained into validate:arabic, ` +
  `${workflowPath} runs them on pull requests touching Arabic content, and the three release pipelines run them before packaging.`,
);
