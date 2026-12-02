#!/usr/bin/env node
/**
 * Verifies that both Pre-A1 Arabic levels (Emirati Gulf and Iraqi) still match their CEFR dossiers.
 *
 * Two directions per track, so the document and the content cannot drift apart:
 *  1. Matrix -> content: every descriptor points at lessons that exist, every lesson is covered by
 *     at least one in-scope descriptor, and the declared inventory numbers equal the live content.
 *  2. Doc -> matrix: the Persian document mentions every descriptor code, the revision and every
 *     open gap, so a matrix edit without a document edit fails the build.
 *
 * It does NOT certify a CEFR level: both matrices say the alignment is internal.
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { buildSync } = require('esbuild');

const root = path.join(__dirname, '..');
const SKILLS = new Set(['listening', 'reading', 'spoken-interaction', 'spoken-production', 'writing', 'mediation', 'phonology']);
const STATUSES = new Set(['covered', 'partial', 'out-of-scope']);

const strip = (value) => value.replace(/[\u064b-\u065f\u0670\u0640]/g, '');
const tokens = (sentence) => (sentence.text ?? sentence.ar).split(/\s+/).filter(Boolean).length;

function load(entry, name) {
  const bundle = buildSync({ entryPoints: [path.join(root, entry)], bundle: true, format: 'cjs', platform: 'node', write: false, logLevel: 'silent' });
  const mod = { exports: {} };
  new Function('module', 'exports', 'require', bundle.outputFiles[0].text)(mod, mod.exports, () => ({}));
  return mod.exports[name];
}

function checkTrack({ matrixPath, docPath, lessons, language, fullSkillSet }) {
  const byId = new Map(lessons.map((lesson) => [lesson.id, lesson]));
  const matrix = JSON.parse(fs.readFileSync(path.join(root, matrixPath), 'utf8'));
  const doc = fs.readFileSync(path.join(root, docPath), 'utf8');

  // ── shape of the dossier ───────────────────────────────────────────────────
  assert.ok(matrix.revision && matrix.cefrBand === 'Pre-A1' && matrix.language === language, `${language}: matrix header`);
  assert.equal(matrix.alignmentType, 'internal-alignment', `${language}: alignment must not claim certification`);
  assert.equal(matrix.certification, 'none', `${language}: certification stays none`);
  assert.ok(Array.isArray(matrix.nonClaims) && matrix.nonClaims.length >= 3, `${language}: non-claim list`);
  assert.ok(matrix.descriptorBasis.includes('CEFR'), `${language}: descriptor basis names its source`);

  const codes = matrix.descriptors.map((descriptor) => descriptor.code);
  assert.equal(new Set(codes).size, codes.length, `${language}: descriptor codes are unique`);
  const seenSkills = new Set();
  const coveredLessons = new Set();
  for (const descriptor of matrix.descriptors) {
    assert.match(descriptor.code, /^[A-Z]+\.(PRE|PRE\.1|PRE\.2)/, `${language}: code shape ${descriptor.code}`);
    assert.ok(SKILLS.has(descriptor.skill), `${language}: unknown skill on ${descriptor.code}`);
    assert.ok(STATUSES.has(descriptor.status), `${language}: unknown status on ${descriptor.code}`);
    assert.ok(descriptor.fa && descriptor.fa.length > 20, `${language}: descriptor text on ${descriptor.code}`);
    assert.ok(Array.isArray(descriptor.lessons), `${language}: lesson list on ${descriptor.code}`);
    assert.ok(Array.isArray(descriptor.evidence) && descriptor.evidence.length, `${language}: evidence on ${descriptor.code}`);
    if (descriptor.status === 'out-of-scope') {
      assert.equal(descriptor.lessons.length, 0, `${language}: ${descriptor.code} is out of scope and cannot point at lessons`);
      continue;
    }
    assert.ok(descriptor.lessons.length, `${language}: ${descriptor.code} must point at lessons`);
    seenSkills.add(descriptor.skill);
    for (const id of descriptor.lessons) {
      assert.ok(byId.has(id), `${language}: ${descriptor.code} references unknown lesson ${id}`);
      coveredLessons.add(id);
    }
  }
  for (const skill of fullSkillSet) {
    assert.ok(seenSkills.has(skill), `${language}: no descriptor claims the ${skill} skill`);
  }
  for (const lesson of lessons) assert.ok(coveredLessons.has(lesson.id), `${language}: ${lesson.id} is not covered by any descriptor`);

  // ── declared inventory equals the live content ─────────────────────────────
  const coverage = matrix.coverage;
  const sentences = lessons.flatMap((lesson) => lesson.sentences);
  const lengths = sentences.map(tokens);
  const checks = {};
  for (const lesson of lessons) for (const check of lesson.checks ?? []) checks[check.skill] = (checks[check.skill] ?? 0) + 1;
  const targets = [...new Set(sentences.flatMap((sentence) => sentence.vocabulary.map((item) => strip(item.word))))];
  const texts = sentences.map((sentence) => strip(sentence.text ?? sentence.ar));
  const exposures = targets.map((word) => texts.filter((text) => text.includes(word)).length);
  const avg = (values) => values.reduce((a, b) => a + b, 0) / values.length;

  assert.equal(coverage.lessons, lessons.length, `${language}: declared lesson count`);
  assert.equal(coverage.sentences, sentences.length, `${language}: declared sentence count`);
  assert.equal(coverage.targets, targets.length, `${language}: declared target count`);
  for (const [skill, count] of Object.entries(coverage.checks)) assert.equal(checks[skill], count, `${language}: declared ${skill} check count`);
  assert.equal(coverage.checkTotal, Object.values(checks).reduce((a, b) => a + b, 0), `${language}: declared check total`);
  assert.equal(coverage.dialogueLines, lessons.reduce((n, lesson) => n + lesson.dialogue.length, 0), `${language}: declared dialogue lines`);
  assert.equal(coverage.maxSentenceTokens, Math.max(...lengths), `${language}: declared sentence ceiling`);
  assert.ok(avg(lengths) >= coverage.minAvgTokens, `${language}: average sentence length fell below the declared floor`);
  assert.ok(avg(exposures) >= coverage.minAvgExposures, `${language}: vocabulary recycling fell below the declared floor`);
  assert.ok(Math.max(...lengths) >= 5, `${language}: the level must reach five-word sentences, not stay at word lists`);
  assert.ok(lengths.filter((n) => n >= 5).length >= 10, `${language}: not enough five-word-plus sentences`);

  for (const lesson of lessons) {
    assert.ok((lesson.checks ?? []).length >= 2, `${language}: ${lesson.id} needs at least two checks`);
    assert.ok((lesson.checks ?? []).some((check) => check.skill === 'listening'), `${language}: ${lesson.id} has no listening check`);
    assert.ok((lesson.checks ?? []).some((check) => check.skill === 'writing'), `${language}: ${lesson.id} has no writing check`);
  }

  // ── bands and gap register ─────────────────────────────────────────────────
  const known = new Set(codes);
  for (const band of matrix.bands) {
    assert.ok(band.band && Number.isInteger(band.maxTokens), `${language}: band shape`);
    assert.ok(band.maxTokens <= coverage.maxSentenceTokens, `${language}: band ceiling exceeds level ceiling: ${band.band}`);
    for (const code of band.descriptors) assert.ok(known.has(code), `${language}: band references unknown descriptor ${code}`);
  }
  const gapIds = [...matrix.openGaps, ...matrix.closedInThisPass].map((gap) => gap.id);
  assert.equal(new Set(gapIds).size, gapIds.length, `${language}: gap ids are unique`);
  for (const gap of matrix.openGaps) assert.equal(gap.status, 'open', `${language}: ${gap.id} must be an open gap`);
  for (const gap of matrix.closedInThisPass) assert.equal(gap.status, 'closed', `${language}: ${gap.id} must be a closed gap`);

  // ── document and matrix stay in step ───────────────────────────────────────
  for (const code of codes) assert.ok(doc.includes(code), `${language}: alignment document omits descriptor ${code}`);
  assert.ok(doc.includes(matrix.revision), `${language}: alignment document omits the current revision`);
  assert.ok(doc.includes('گواهی') && doc.includes('نیست'), `${language}: alignment document must repeat the non-certification statement`);
  for (const gap of matrix.openGaps) assert.ok(doc.includes(gap.id), `${language}: alignment document omits open gap ${gap.id}`);

  return {
    revision: matrix.revision,
    codes: codes.length,
    covered: matrix.descriptors.filter((d) => d.status === 'covered').length,
    partial: matrix.descriptors.filter((d) => d.status === 'partial').length,
    out: matrix.descriptors.filter((d) => d.status === 'out-of-scope').length,
    lessons: lessons.length,
    sentences: sentences.length,
    targets: targets.length,
    checks,
    ceiling: Math.max(...lengths),
    avg: avg(lengths).toFixed(2),
    exposures: avg(exposures).toFixed(2),
    gaps: matrix.openGaps.length,
  };
}

(async () => {
  const { loadInventory } = require('./helpers/practical-inventory.cjs');
  const inventory = await loadInventory();
  const emirati = inventory.ar.filter((lesson) => lesson.levelId === 0);
  const iraqi = load('lib/iraqi/preA1.ts', 'IRAQI_PRE_A1_LESSONS').filter((lesson) => lesson.levelId === 0);

  const tracks = [
    checkTrack({
      matrixPath: path.join('docs', 'arabic-prea1-cefr', 'alignment.json'),
      docPath: path.join('docs', 'AR-PREA1-GULF-CEFR-ALIGNMENT-FA.md'),
      lessons: emirati,
      language: 'ar',
      fullSkillSet: ['listening', 'reading', 'spoken-interaction', 'spoken-production', 'writing'],
    }),
    checkTrack({
      matrixPath: path.join('docs', 'iraqi-prea1-cefr', 'alignment.json'),
      docPath: path.join('docs', 'IQ-PREA1-CEFR-ALIGNMENT-FA.md'),
      lessons: iraqi,
      language: 'iq',
      fullSkillSet: ['listening', 'reading', 'spoken-interaction', 'spoken-production', 'writing'],
    }),
  ];

  const summary = tracks
    .map((track) => `${track.revision} — ${track.codes} descriptors (${track.covered} covered, ${track.partial} partial, ${track.out} out of scope), ${track.lessons} lessons / ${track.sentences} sentences / ${track.targets} targets, avg ${track.avg} tokens, exposures ${track.exposures}, ${track.gaps} open gaps`)
    .join(' | ');
  console.log(`CEFR Pre-A1 alignment passed for both varieties: ${summary}; no certification claimed.`);
})().catch((error) => {
  console.error('CEFR Pre-A1 alignment FAILED:', error.message);
  process.exit(1);
});
