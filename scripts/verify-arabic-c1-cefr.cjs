// Two-way check: live Emirati + Iraqi C1 content ↔ docs/arabic-c1-cefr/alignment.json ↔ Persian doc.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { buildSync } = require('esbuild');
const { computeTrackMetrics } = require('./helpers/arabic-a1-cefr.cjs');

const root = path.resolve(__dirname, '..');

function load(entry, name) {
  const bundle = buildSync({ entryPoints: [path.join(root, entry)], bundle: true, format: 'cjs', platform: 'node', write: false, logLevel: 'silent' });
  const mod = { exports: {} };
  new Function('module', 'exports', 'require', bundle.outputFiles[0].text)(mod, mod.exports, () => ({}));
  return mod.exports[name];
}

const alignment = JSON.parse(fs.readFileSync(path.join(root, 'docs/arabic-c1-cefr/alignment.json'), 'utf8'));
const docRaw = fs.readFileSync(path.join(root, 'docs/AR-C1-CEFR-ALIGNMENT-FA.md'), 'utf8');
const doc = docRaw.replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));

assert.equal(alignment.alignmentType, 'internal-alignment');
assert.equal(alignment.certification, 'none');
assert.ok(alignment.claimFa.includes('گواهی'), 'the alignment must state that no certificate is claimed');
assert.equal(alignment.tracks.length, 2, 'both varieties must be tracked');

const live = {
  'ar-c1-gulf': {
    lessons: load('lib/arabic/c1.ts', 'ARABIC_C1_LESSONS'),
    b2: load('lib/arabic/b2.ts', 'ARABIC_B2_LESSONS'),
    skills: load('lib/arabic/c1Skills.generated.ts', 'ARABIC_C1_SKILLS'),
    production: load('lib/arabic/c1Production.generated.ts', 'ARABIC_C1_PRODUCTION'),
  },
  'iq-c1': {
    lessons: load('lib/iraqi/c1.ts', 'IRAQI_C1_LESSONS'),
    b2: load('lib/iraqi/b2.ts', 'IRAQI_B2_LESSONS'),
    skills: load('lib/iraqi/c1Skills.generated.ts', 'IRAQI_C1_SKILLS'),
    production: load('lib/iraqi/c1Production.generated.ts', 'IRAQI_C1_PRODUCTION'),
  },
};

const METRIC_KEYS = ['lessons', 'sentences', 'dialogueTurns', 'checks', 'targets', 'avgSentenceTokens', 'maxSentenceTokens', 'targetExposureInSentences', 'targetExposureInInput', 'targetsNeverInSentences', 'totalMinutes'];
const RENAME = { checks: 'authoredChecks', targets: 'vocabularyTargets' };
const STATUSES = new Set(['covered', 'partial', 'out-of-scope']);
let covered = 0;
let partial = 0;
let out = 0;

for (const track of alignment.tracks) {
  const source = live[track.id];
  assert.ok(source, `${track.id}: unknown track`);
  assert.equal(track.level, 'C1');
  const metrics = computeTrackMetrics(source.lessons);
  assert.equal(metrics.lessons, 14, `${track.id}: 14 lessons`);
  assert.equal(metrics.sentences, 112, `${track.id}: 112 sentences`);
  for (const key of METRIC_KEYS) assert.equal(track.metrics[RENAME[key] || key], metrics[key], `${track.id}: ${key} drifted`);
  assert.equal(track.metrics.sentencesPerLesson, 8);
  assert.deepEqual(track.metrics.checksBySkill, metrics.checksBySkill);
  assert.deepEqual(track.metrics.checksBySkill, { listening: 14, reading: 14, grammar: 14, writing: 14 }, `${track.id}: balanced checks`);

  // C1 has to be a real step above B2, not a longer label.
  const b2 = computeTrackMetrics(source.b2);
  assert.ok(metrics.avgSentenceTokens >= 14, `${track.id}: C1 sentence length (${metrics.avgSentenceTokens})`);
  assert.ok(metrics.avgSentenceTokens >= b2.avgSentenceTokens + 4, `${track.id}: C1 must clear B2 by four words (${metrics.avgSentenceTokens} vs ${b2.avgSentenceTokens})`);
  assert.ok(metrics.maxSentenceTokens <= 24, `${track.id}: C1 ceiling (${metrics.maxSentenceTokens})`);

  for (const lesson of source.lessons) {
    assert.equal(lesson.sentences.length, 8, `${lesson.id}: 8 sentences`);
    assert.equal((lesson.dialogue || []).length, 4, `${lesson.id}: authored scene`);
    for (const sentence of lesson.sentences) assert.ok(sentence.pronunciation && sentence.fa && sentence.vocabulary?.length, `${sentence.id}: readable row`);
  }

  const skillTasks = Object.values(source.skills).flat();
  assert.equal(track.metrics.independentSkillTasks, skillTasks.length);
  assert.deepEqual(track.metrics.independentSkillsByKind, { listening: 14, reading: 14 });
  for (const task of skillTasks) {
    assert.equal(task.choices.length, 3, `${track.id}: three choices`);
    assert.equal(new Set(task.choices).size, 3, `${track.id}: distinct choices`);
    assert.ok(task.choices[task.correctIndex]);
  }
  assert.equal(track.metrics.productionPrompts, Object.keys(source.production).length);
  for (const lesson of source.lessons) {
    const prompt = source.production[lesson.id];
    assert.ok(source.skills[lesson.id] && prompt?.speaking && prompt?.writing, `${lesson.id}: practice layer`);
    assert.ok(prompt.minWords >= 80, `${lesson.id}: C1 production length`);
  }

  assert.equal(track.descriptors.length, 16, `${track.id}: 16 descriptors`);
  const ids = new Set();
  for (const row of track.descriptors) {
    assert.ok(!ids.has(row.id), `${track.id}: duplicate ${row.id}`);
    ids.add(row.id);
    assert.ok(STATUSES.has(row.status));
    assert.ok(row.descriptorFa.length > 20);
    if (row.status !== 'out-of-scope') {
      assert.ok(row.evidence.lessonIds.length || row.evidence.checkSkills.length || row.evidence.artifacts.length || row.evidence.production, `${row.id}: evidence`);
    }
    for (const lessonId of row.evidence.lessonIds) assert.ok(source.lessons.some((l) => l.id === lessonId), `${track.id}: unknown lesson ${lessonId}`);
    for (const skill of row.evidence.checkSkills) assert.ok(metrics.checksBySkill[skill] > 0, `${track.id}: no ${skill} checks`);
    if (row.status !== 'covered') assert.ok(row.noteFa && row.noteFa.length > 10, `${row.id}: non-covered rows must explain`);
  }
  const recomputed = { covered: 0, partial: 0, 'out-of-scope': 0 };
  for (const row of track.descriptors) recomputed[row.status] += 1;
  assert.deepEqual(track.coverage, recomputed, `${track.id}: coverage counts`);
  assert.ok(recomputed.covered >= 8, `${track.id}: at least eight covered descriptors`);
  assert.ok(recomputed['out-of-scope'] <= 2, `${track.id}: claims stay inside what the product can assess`);
  covered += recomputed.covered;
  partial += recomputed.partial;
  out += recomputed['out-of-scope'];

  assert.ok(doc.includes(track.variety), `doc must name ${track.variety}`);
  for (const n of [track.metrics.lessons, track.metrics.sentences, track.metrics.authoredChecks, track.metrics.independentSkillTasks, track.metrics.vocabularyTargets]) {
    assert.ok(doc.includes(String(n)), `doc must cite ${n}`);
  }
  assert.ok(doc.includes(String(track.metrics.avgSentenceTokens)), `doc must cite the measured average of ${track.id}`);
}

assert.ok(doc.includes('گواهی') && doc.includes('هم‌ترازی'), 'doc must carry the honest framing');
assert.ok(alignment.sharedOpenGaps.length >= 4, 'open gaps must be tracked');
for (const gap of alignment.sharedOpenGaps) assert.ok(gap.id && gap.fa && gap.targetFa, 'each gap needs id, text and target');
assert.equal(alignment.trackNotes.length, 2);
assert.ok(alignment.closedGaps.some((gap) => gap.id === 'CLOSED-CORE-IQ-C1'), 'the Iraqi C1 rebuild must be recorded');

console.log(
  `CEFR C1 alignment passed: ${alignment.revision} — 2 tracks (Emirati 14×8, Iraqi 14×8), ` +
  `${covered} covered / ${partial} partial / ${out} out of scope descriptors, 14+14 listening and 14+14 reading tasks, ` +
  '14+14 production prompts, balanced 14-per-skill checks, ' + alignment.sharedOpenGaps.length + ' open gaps tracked; no certification claimed.',
);
