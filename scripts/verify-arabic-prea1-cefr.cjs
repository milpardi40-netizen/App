#!/usr/bin/env node
/**
 * Verifies that the Arabic (Emirati Gulf) Pre-A1 level still matches the CEFR alignment dossier.
 *
 * Two directions are checked so the document and the content cannot drift apart:
 *  1. Matrix -> content: every descriptor points at lessons that exist, every lesson is covered by
 *     at least one in-scope descriptor, and the declared inventory numbers equal the live content.
 *  2. Doc -> matrix: the human-readable alignment document mentions every descriptor code and the
 *     current revision, so a matrix edit without a document edit fails the build.
 *
 * It does NOT certify a CEFR level: the alignment is internal, and the matrix says so.
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const MATRIX = path.join('docs', 'arabic-prea1-cefr', 'alignment.json');
const DOC = path.join('docs', 'AR-PREA1-GULF-CEFR-ALIGNMENT-FA.md');
const SKILLS = new Set(['listening', 'reading', 'spoken-interaction', 'spoken-production', 'writing', 'mediation', 'phonology']);
const STATUSES = new Set(['covered', 'partial', 'out-of-scope']);

const strip = value => value.replace(/[\u064b-\u065f\u0670\u0640]/g, '');
const tokens = sentence => (sentence.text ?? sentence.ar).split(/\s+/).filter(Boolean).length;

(async () => {
  const { loadInventory } = require('./helpers/practical-inventory.cjs');
  const inventory = await loadInventory();
  const lessons = inventory.ar.filter(lesson => lesson.levelId === 0);
  const byId = new Map(lessons.map(lesson => [lesson.id, lesson]));
  const matrix = JSON.parse(fs.readFileSync(MATRIX, 'utf8'));
  const doc = fs.readFileSync(DOC, 'utf8');

  // ── shape of the dossier ───────────────────────────────────────────────────
  assert.ok(matrix.revision && matrix.cefrBand === 'Pre-A1' && matrix.language === 'ar', 'matrix header');
  assert.equal(matrix.alignmentType, 'internal-alignment', 'alignment must not claim certification');
  assert.equal(matrix.certification, 'none', 'certification stays none');
  assert.ok(Array.isArray(matrix.nonClaims) && matrix.nonClaims.length >= 3, 'non-claim list');
  assert.ok(matrix.descriptorBasis.includes('CEFR'), 'descriptor basis names its source');

  const codes = matrix.descriptors.map(descriptor => descriptor.code);
  assert.equal(new Set(codes).size, codes.length, 'descriptor codes are unique');
  const seenSkills = new Set();
  const coveredLessons = new Set();
  for (const descriptor of matrix.descriptors) {
    assert.match(descriptor.code, /^[A-Z]+\.(PRE|PRE\.1|PRE\.2)/, `code shape: ${descriptor.code}`);
    assert.ok(SKILLS.has(descriptor.skill), `unknown skill on ${descriptor.code}`);
    assert.ok(STATUSES.has(descriptor.status), `unknown status on ${descriptor.code}`);
    assert.ok(descriptor.fa && descriptor.fa.length > 20, `descriptor text on ${descriptor.code}`);
    assert.ok(Array.isArray(descriptor.lessons), `lesson list on ${descriptor.code}`);
    assert.ok(Array.isArray(descriptor.evidence) && descriptor.evidence.length, `evidence on ${descriptor.code}`);
    if (descriptor.status === 'out-of-scope') {
      assert.equal(descriptor.lessons.length, 0, `${descriptor.code} is out of scope and cannot point at lessons`);
      continue;
    }
    assert.ok(descriptor.lessons.length, `${descriptor.code} must point at lessons`);
    seenSkills.add(descriptor.skill);
    for (const id of descriptor.lessons) {
      assert.ok(byId.has(id), `${descriptor.code} references unknown lesson ${id}`);
      coveredLessons.add(id);
    }
  }
  for (const skill of ['listening', 'reading', 'spoken-interaction', 'spoken-production', 'writing']) {
    assert.ok(seenSkills.has(skill), `no descriptor claims the ${skill} skill`);
  }
  for (const lesson of lessons) {
    assert.ok(coveredLessons.has(lesson.id), `${lesson.id} is not covered by any descriptor`);
  }

  // ── declared inventory equals the live content ─────────────────────────────
  const coverage = matrix.coverage;
  const sentences = lessons.flatMap(lesson => lesson.sentences);
  const lengths = sentences.map(tokens);
  const checks = {};
  for (const lesson of lessons) for (const check of lesson.checks ?? []) checks[check.skill] = (checks[check.skill] ?? 0) + 1;
  const targets = [...new Set(sentences.flatMap(sentence => sentence.vocabulary.map(item => strip(item.word))))];
  const texts = sentences.map(sentence => strip(sentence.text ?? sentence.ar));
  const exposures = targets.map(word => texts.filter(text => text.includes(word)).length);
  const avg = values => values.reduce((a, b) => a + b, 0) / values.length;

  assert.equal(coverage.lessons, lessons.length, 'declared lesson count');
  assert.equal(coverage.sentences, sentences.length, 'declared sentence count');
  assert.equal(coverage.targets, targets.length, 'declared target count');
  for (const [skill, count] of Object.entries(coverage.checks)) assert.equal(checks[skill], count, `declared ${skill} check count`);
  assert.equal(coverage.checkTotal, Object.values(checks).reduce((a, b) => a + b, 0), 'declared check total');
  assert.equal(coverage.dialogueLines, lessons.reduce((n, lesson) => n + lesson.dialogue.length, 0), 'declared dialogue lines');
  assert.equal(coverage.maxSentenceTokens, Math.max(...lengths), 'declared sentence ceiling');
  assert.ok(avg(lengths) >= coverage.minAvgTokens, 'average sentence length fell below the declared floor');
  assert.ok(avg(exposures) >= coverage.minAvgExposures, 'vocabulary recycling fell below the declared floor');
  assert.ok(Math.max(...lengths) >= 5, 'the level must reach five-word sentences, not stay at word lists');
  assert.ok(lengths.filter(n => n >= 5).length >= 10, 'not enough five-word-plus sentences');

  for (const lesson of lessons) {
    assert.ok((lesson.checks ?? []).length >= 2, `${lesson.id} needs at least two checks`);
    assert.ok((lesson.checks ?? []).some(check => check.skill === 'listening'), `${lesson.id} has no listening check`);
    assert.ok((lesson.checks ?? []).some(check => check.skill === 'writing'), `${lesson.id} has no writing check`);
  }

  // ── bands and gap register ─────────────────────────────────────────────────
  const known = new Set(codes);
  for (const band of matrix.bands) {
    assert.ok(band.band && Number.isInteger(band.maxTokens), 'band shape');
    assert.ok(band.maxTokens <= coverage.maxSentenceTokens, `band ceiling exceeds level ceiling: ${band.band}`);
    for (const code of band.descriptors) assert.ok(known.has(code), `band references unknown descriptor ${code}`);
  }
  const gapIds = [...matrix.openGaps, ...matrix.closedInThisPass].map(gap => gap.id);
  assert.equal(new Set(gapIds).size, gapIds.length, 'gap ids are unique');
  for (const gap of matrix.openGaps) assert.equal(gap.status, 'open', `${gap.id} must be an open gap`);
  for (const gap of matrix.closedInThisPass) assert.equal(gap.status, 'closed', `${gap.id} must be closed`);

  // ── document and matrix stay in step ───────────────────────────────────────
  for (const code of codes) assert.ok(doc.includes(code), `alignment document omits descriptor ${code}`);
  assert.ok(doc.includes(matrix.revision), 'alignment document omits the current revision');
  assert.ok(doc.includes('گواهی') && doc.includes('نیست'), 'alignment document must repeat the non-certification statement');
  for (const gap of matrix.openGaps) assert.ok(doc.includes(gap.id), `alignment document omits open gap ${gap.id}`);

  console.log(
    `CEFR Pre-A1 alignment passed: ${matrix.revision} — ${codes.length} descriptors (${matrix.descriptors.filter(d => d.status === 'covered').length} covered, ${matrix.descriptors.filter(d => d.status === 'partial').length} partial, ${matrix.descriptors.filter(d => d.status === 'out-of-scope').length} out of scope), ` +
      `${lessons.length} lessons / ${sentences.length} sentences / ${targets.length} targets, 4 assessed skills (${Object.entries(checks).map(([k, v]) => `${k} ${v}`).join(', ')}), ` +
      `sentence ceiling ${Math.max(...lengths)} tokens, avg ${avg(lengths).toFixed(2)}, vocabulary exposures ${avg(exposures).toFixed(2)}, ${matrix.openGaps.length} open gaps tracked; no certification claimed.`,
  );
})().catch(error => {
  console.error('CEFR Pre-A1 alignment FAILED:', error.message);
  process.exit(1);
});
