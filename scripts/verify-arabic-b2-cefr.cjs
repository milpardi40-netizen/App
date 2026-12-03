// Two-way check: live Emirati + Iraqi B2 content ↔ docs/arabic-b2-cefr/alignment.json ↔ Persian doc.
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

const alignment = JSON.parse(fs.readFileSync(path.join(root, 'docs/arabic-b2-cefr/alignment.json'), 'utf8'));
const docRaw = fs.readFileSync(path.join(root, 'docs/AR-B2-CEFR-ALIGNMENT-FA.md'), 'utf8');
const doc = docRaw.replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));

assert.equal(alignment.alignmentType, 'internal-alignment');
assert.equal(alignment.certification, 'none');
assert.ok(alignment.claimFa.includes('گواهی'), 'the alignment must state that no certificate is claimed');
assert.equal(alignment.tracks.length, 2, 'both varieties must be tracked');

const live = {
  'ar-b2-gulf': {
    lessons: load('lib/arabic/b2.ts', 'ARABIC_B2_LESSONS'),
    skills: load('lib/arabic/b2Sequenced.generated.ts', 'ARABIC_B2_SKILLS'),
    production: load('lib/arabic/b2Sequenced.generated.ts', 'ARABIC_B2_PRODUCTION'),
  },
  'iq-b2': {
    lessons: load('lib/iraqi/b2.ts', 'IRAQI_B2_LESSONS'),
    skills: load('lib/iraqi/b2Sequenced.generated.ts', 'IRAQI_B2_SKILLS'),
    production: load('lib/iraqi/b2Sequenced.generated.ts', 'IRAQI_B2_PRODUCTION'),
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
  assert.equal(track.level, 'B2');
  const metrics = computeTrackMetrics(source.lessons);
  assert.equal(metrics.lessons, 14, `${track.id}: 14 lessons`);
  assert.equal(metrics.sentences, 112, `${track.id}: 112 sentences`);
  for (const key of METRIC_KEYS) assert.equal(track.metrics[RENAME[key] || key], metrics[key], `${track.id}: ${key} drifted`);
  assert.equal(track.metrics.sentencesPerLesson, 8);
  assert.deepEqual(track.metrics.checksBySkill, metrics.checksBySkill);
  for (const skill of ['listening', 'reading', 'grammar', 'writing']) {
    assert.ok((track.metrics.checksBySkill[skill] || 0) >= 8, `${track.id}: ${skill} needs at least eight authored checks (audit item 5)`);
  }

  for (const lesson of source.lessons) {
    assert.equal(lesson.sentences.length, 8, `${lesson.id}: 8 sentences`);
    assert.ok((lesson.dialogue || []).length >= 4, `${lesson.id}: authored scene`);
    for (const turn of lesson.dialogue) {
      assert.ok(turn.pronunciation, `${lesson.id}: every scene turn needs a reading aid`);
      assert.ok(!/[\u0600-\u06ff]/.test(turn.pronunciation), `${lesson.id}: scene reading aid must stay Latin`);
    }
    assert.ok((lesson.checks || []).length >= 3, `${lesson.id}: authored checks`);
    for (const sentence of lesson.sentences) assert.ok(sentence.pronunciation && sentence.fa && sentence.vocabulary?.length, `${sentence.id}: readable row`);
  }

  const transliterated = source.lessons.flatMap((l) => l.dialogue || []).filter((turn) => turn.pronunciation && !/[\u0600-\u06ff]/.test(turn.pronunciation)).length;
  assert.equal(transliterated, metrics.dialogueTurns, `${track.id}: every scene turn must be transliterated`);
  assert.equal(track.metrics.dialogueTransliteratedTurns, transliterated, `${track.id}: declared scene transliteration drifted`);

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
    assert.ok(source.skills[lesson.id] && source.production[lesson.id]?.speaking && source.production[lesson.id]?.writing, `${lesson.id}: practice layer`);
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
  covered += recomputed.covered;
  partial += recomputed.partial;
  out += recomputed['out-of-scope'];

  assert.ok(doc.includes(track.variety), `doc must name ${track.variety}`);
  for (const n of [track.metrics.lessons, track.metrics.sentences, track.metrics.authoredChecks, track.metrics.independentSkillTasks, track.metrics.vocabularyTargets]) {
    assert.ok(doc.includes(String(n)), `doc must cite ${n}`);
  }
}

assert.ok(doc.includes('گواهی') && doc.includes('هم‌ترازی'), 'doc must carry the honest framing');
assert.ok(alignment.sharedOpenGaps.length >= 4, 'open gaps must be tracked');
for (const gap of alignment.sharedOpenGaps) assert.ok(gap.id && gap.fa && gap.targetFa, 'each gap needs id, text and target');
assert.equal(alignment.trackNotes.length, 2);

console.log(
  `CEFR B2 alignment passed: ${alignment.revision} — 2 tracks (Emirati 14×8, Iraqi 14×8), ` +
  `${covered} covered / ${partial} partial / ${out} out of scope descriptors, 28+28 independent skill tasks, ` +
  '14+14 production prompts, ' + alignment.sharedOpenGaps.length + ' open gaps tracked; no certification claimed.'
);
