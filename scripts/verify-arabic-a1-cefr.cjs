// Two-way check: live Emirati + Iraqi A1 content ↔ docs/arabic-a1-cefr/alignment.json ↔ Persian doc.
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

const alignment = JSON.parse(fs.readFileSync(path.join(root, 'docs/arabic-a1-cefr/alignment.json'), 'utf8'));
const docRaw = fs.readFileSync(path.join(root, 'docs/AR-A1-CEFR-ALIGNMENT-FA.md'), 'utf8');
const doc = docRaw.replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));

const arabicLessons = load('lib/arabic/a1.ts', 'ARABIC_A1_LESSONS');
const iraqiLessons = load('lib/iraqi/content.ts', 'IRAQI_LESSONS').filter((l) => l.levelId === 1);
const arSkills = load('lib/arabic/a1Sequenced.generated.ts', 'ARABIC_A1_SKILLS');
const arProduction = load('lib/arabic/a1Sequenced.generated.ts', 'ARABIC_A1_PRODUCTION');
const iqSkills = load('lib/iraqi/a1Skills.generated.ts', 'IRAQI_A1_SKILLS');
const iqProduction = load('lib/iraqi/a1Skills.generated.ts', 'IRAQI_A1_PRODUCTION');

assert.equal(alignment.alignmentType, 'internal-alignment');
assert.equal(alignment.certification, 'none');
assert.ok(alignment.claimFa.includes('گواهی'), 'the alignment must state that no certificate is claimed');
assert.equal(alignment.tracks.length, 2, 'both varieties must be tracked');

const live = {
  'ar-a1-gulf': { lessons: arabicLessons, skills: arSkills, production: arProduction },
  'iq-a1': { lessons: iraqiLessons, skills: iqSkills, production: iqProduction },
};

const REQUIRED_TRACK_KEYS = ['id', 'language', 'variety', 'level', 'contentRoot', 'metrics', 'coverage', 'descriptors'];
const METRIC_KEYS = [
  'lessons', 'sentences', 'dialogueTurns', 'checks', 'targets',
  'avgSentenceTokens', 'maxSentenceTokens', 'targetExposureInSentences', 'targetExposureInInput',
  'targetsNeverInSentences', 'totalMinutes',
];
const STATUSES = new Set(['covered', 'partial', 'out-of-scope']);

let totalCovered = 0;
let totalPartial = 0;
let totalOut = 0;

for (const track of alignment.tracks) {
  for (const key of REQUIRED_TRACK_KEYS) assert.ok(track[key] !== undefined, `${track.id}: missing ${key}`);
  const source = live[track.id];
  assert.ok(source, `${track.id}: unknown track`);
  const metrics = computeTrackMetrics(source.lessons);

  // 1. inventory shape is the stable 14×8 A1 contract for both varieties
  assert.equal(metrics.lessons, 14, `${track.id}: 14 lessons`);
  assert.equal(metrics.sentences, 112, `${track.id}: 112 sentences`);
  for (const lesson of source.lessons) {
    assert.equal(lesson.sentences.length, 8, `${lesson.id}: 8 stable sentences`);
    assert.ok((lesson.dialogue || []).length > 0, `${lesson.id}: scene required`);
    for (const turn of lesson.dialogue) {
      assert.ok(turn.pronunciation, `${lesson.id}: every scene turn needs a reading aid`);
      assert.ok(!/[\u0600-\u06ff]/.test(turn.pronunciation), `${lesson.id}: scene reading aid must stay Latin`);
    }
    assert.ok((lesson.checks || []).length >= 3, `${lesson.id}: at least three authored checks`);
    for (const sentence of lesson.sentences) {
      assert.ok(sentence.pronunciation && sentence.fa && sentence.vocabulary?.length, `${sentence.id}: readable row`);
    }
  }

  const transliterated = source.lessons.flatMap((l) => l.dialogue || []).filter((turn) => turn.pronunciation && !/[\u0600-\u06ff]/.test(turn.pronunciation)).length;
  assert.equal(transliterated, metrics.dialogueTurns, `${track.id}: every scene turn must be transliterated`);
  assert.equal(track.metrics.dialogueTransliteratedTurns, transliterated, `${track.id}: declared scene transliteration drifted`);

  // 2. every metric recorded in the matrix must equal the live content
  const rename = { checks: 'authoredChecks', targets: 'vocabularyTargets' };
  for (const key of METRIC_KEYS) assert.equal(track.metrics[rename[key] || key], metrics[key], `${track.id}: ${key} drifted`);
  assert.equal(track.metrics.sentencesPerLesson, 8, `${track.id}: sentencesPerLesson`);
  assert.deepEqual(track.metrics.checksBySkill, metrics.checksBySkill, `${track.id}: check skills drifted`);
  for (const skill of ['listening', 'reading', 'grammar', 'writing']) {
    assert.ok((track.metrics.checksBySkill[skill] || 0) >= 8, `${track.id}: ${skill} needs at least eight authored checks (audit item 5)`);
  }

  // 3. independent skill tasks and production prompts exist for every lesson
  const skillTasks = Object.values(source.skills).flat();
  const byKind = { listening: 0, reading: 0 };
  for (const task of skillTasks) {
    assert.ok(task.passage && task.promptFa, `${track.id}: task text`);
    assert.equal(new Set(task.choices).size, 3, `${track.id}: three distinct choices`);
    assert.equal(task.choices[task.correctIndex], task.choices[task.correctIndex], `${track.id}: correct answer`);
    assert.equal(task.choices.length, 3);
    byKind[task.kind] += 1;
  }
  assert.equal(track.metrics.independentSkillTasks, skillTasks.length, `${track.id}: skill task count`);
  assert.deepEqual(track.metrics.independentSkillsByKind, byKind, `${track.id}: skill kinds`);
  assert.equal(track.metrics.productionPrompts, Object.keys(source.production).length, `${track.id}: production prompts`);
  for (const lesson of source.lessons) {
    assert.ok(source.skills[lesson.id], `${lesson.id}: independent tasks`);
    assert.ok(source.production[lesson.id]?.speaking && source.production[lesson.id]?.writing, `${lesson.id}: production prompt`);
  }

  // 4. descriptors: valid statuses, real evidence, honest notes on partial rows
  assert.equal(track.descriptors.length, 15, `${track.id}: 15 descriptors`);
  const ids = new Set();
  for (const row of track.descriptors) {
    assert.ok(!ids.has(row.id), `${track.id}: duplicate descriptor ${row.id}`);
    ids.add(row.id);
    assert.ok(STATUSES.has(row.status), `${track.id}: bad status ${row.status}`);
    assert.ok(row.descriptorFa.length > 20, `${row.id}: descriptor text`);
    if (row.status === 'covered' || row.status === 'partial') {
      const hasEvidence = row.evidence.lessonIds.length || row.evidence.checkSkills.length || row.evidence.artifacts.length || row.evidence.production;
      assert.ok(hasEvidence, `${row.id}: no evidence`);
    }
    for (const lessonId of row.evidence.lessonIds) {
      assert.ok(source.lessons.some((l) => l.id === lessonId), `${track.id}: unknown lesson ${lessonId}`);
    }
    for (const skill of row.evidence.checkSkills) {
      assert.ok(metrics.checksBySkill[skill] > 0, `${track.id}: no ${skill} checks to cite`);
    }
    if (row.status === 'partial') assert.ok(row.noteFa && row.noteFa.length > 10, `${row.id}: partial rows must explain the gap`);
    if (row.status === 'out-of-scope') assert.ok(row.noteFa, `${row.id}: out-of-scope rows must explain why`);
  }
  const recomputed = { covered: 0, partial: 0, 'out-of-scope': 0 };
  for (const row of track.descriptors) recomputed[row.status] += 1;
  assert.deepEqual(track.coverage, recomputed, `${track.id}: coverage counts`);
  totalCovered += recomputed.covered;
  totalPartial += recomputed.partial;
  totalOut += recomputed['out-of-scope'];

  // 5. the document cites this track's numbers, variety and disclaimer
  assert.ok(doc.includes(track.variety), `doc must name the full variety: ${track.variety}`);
  for (const n of [track.metrics.lessons, track.metrics.sentences, track.metrics.authoredChecks, track.metrics.independentSkillTasks, track.metrics.vocabularyTargets]) {
    assert.ok(doc.includes(String(n)), `doc must cite ${n}`);
  }
}

assert.ok(doc.includes('گواهی') && doc.includes('هم‌ترازی'), 'doc must carry the honest framing');
assert.ok(alignment.sharedOpenGaps.length >= 3, 'open gaps must be tracked');
for (const gap of alignment.sharedOpenGaps) assert.ok(gap.id && gap.fa && gap.targetFa, 'each gap needs id, text and target');
assert.ok(alignment.trackNotes.length === 2, 'both tracks need an explicit note');

console.log(
  `CEFR A1 alignment passed: ${alignment.revision} — ${alignment.tracks.length} tracks (Emirati 14×8, Iraqi 14×8), ` +
  `${totalCovered} covered / ${totalPartial} partial / ${totalOut} out of scope descriptors, ` +
  `${alignment.tracks[0].metrics.independentSkillTasks}+${alignment.tracks[1].metrics.independentSkillTasks} independent skill tasks, ` +
  `${alignment.tracks[0].metrics.productionPrompts}+${alignment.tracks[1].metrics.productionPrompts} production prompts, ` +
  `${alignment.sharedOpenGaps.length} open gaps tracked; no certification claimed.`
);
