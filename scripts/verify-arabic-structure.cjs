// Structure gate: sentence volume per lesson and the `pattern` model for every Arabic and Iraqi track.
// Standard: docs/ARABIC-STRUCTURE-STANDARD-FA.md
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { buildSync } = require('esbuild');

const root = path.resolve(__dirname, '..');

function load(entry, name) {
  const bundle = buildSync({ entryPoints: [path.join(root, entry)], bundle: true, format: 'cjs', platform: 'node', write: false, logLevel: 'silent' });
  const mod = { exports: {} };
  new Function('module', 'exports', 'require', bundle.outputFiles[0].text)(mod, mod.exports, () => ({}));
  return mod.exports[name];
}

const EIGHT = Array(14).fill(8);

const tracks = [
  {
    id: 'ar-prea1', level: 'Pre-A1', sentences: [8, 17, 14, 16, 12, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 10],
    lessons: load('lib/arabic/preA1.ts', 'ARABIC_PRE_A1_LESSONS'), patternModel: 'lesson',
  },
  {
    id: 'iq-prea1', level: 'Pre-A1', sentences: [8, 12, 8, 12, 10, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 10],
    lessons: load('lib/iraqi/preA1.ts', 'IRAQI_PRE_A1_LESSONS'), patternModel: 'phrase',
  },
  { id: 'ar-a1', level: 'A1', sentences: EIGHT, lessons: load('lib/arabic/a1.ts', 'ARABIC_A1_LESSONS'), patternModel: 'sentence' },
  { id: 'iq-a1', level: 'A1', sentences: EIGHT, lessons: load('lib/iraqi/content.ts', 'IRAQI_LESSONS').filter((l) => l.levelId === 1), patternModel: 'sentence' },
  { id: 'ar-a2', level: 'A2', sentences: EIGHT, lessons: load('lib/arabic/a2.ts', 'ARABIC_A2_LESSONS'), patternModel: 'sentence' },
  { id: 'iq-a2', level: 'A2', sentences: EIGHT, lessons: load('lib/iraqi/a2.ts', 'IRAQI_A2_LESSONS'), patternModel: 'sentence' },
  { id: 'ar-b1', level: 'B1', sentences: EIGHT, lessons: load('lib/arabic/b1.ts', 'ARABIC_B1_LESSONS'), patternModel: 'sentence' },
  { id: 'iq-b1', level: 'B1', sentences: EIGHT, lessons: load('lib/iraqi/b1.ts', 'IRAQI_B1_LESSONS'), patternModel: 'sentence' },
  { id: 'ar-b2', level: 'B2', sentences: EIGHT, lessons: load('lib/arabic/b2.ts', 'ARABIC_B2_LESSONS'), patternModel: 'sentence' },
  { id: 'iq-b2', level: 'B2', sentences: EIGHT, lessons: load('lib/iraqi/b2.ts', 'IRAQI_B2_LESSONS'), patternModel: 'sentence' },
  { id: 'ar-c1', level: 'C1', sentences: EIGHT, lessons: load('lib/arabic/c1.ts', 'ARABIC_C1_LESSONS'), patternModel: 'sentence' },
  { id: 'iq-c1', level: 'C1', sentences: EIGHT, lessons: load('lib/iraqi/c1.ts', 'IRAQI_C1_LESSONS'), patternModel: 'sentence' },
];

const LABEL_LIMIT = 100;
const MIN_DISTINCT = 8;
const MAX_DISTINCT = 8;
let sentences = 0;
let labels = 0;

for (const track of tracks) {
  const lessons = [...track.lessons].sort((a, b) => a.order - b.order);
  assert.equal(lessons.length, track.sentences.length, `${track.id}: lesson count must match the documented volume table`);
  assert.equal(new Set(lessons.map((lesson) => lesson.order)).size, lessons.length, `${track.id}: lesson order must be unique`);

  for (const [index, lesson] of lessons.entries()) {
    const expected = track.sentences[index];
    assert.equal(lesson.sentences.length, expected, `${lesson.id}: documented sentence count is ${expected}, found ${lesson.sentences.length}`);
    const seen = new Set();
    for (const sentence of lesson.sentences) {
      const label = (sentence.pattern || '').trim();
      assert.ok(label, `${sentence.id}: every sentence needs a pattern label`);
      assert.ok(label.length <= LABEL_LIMIT, `${sentence.id}: pattern label is too long (${label.length} > ${LABEL_LIMIT})`);
      assert.equal(label, (sentence.pattern || ''), `${sentence.id}: pattern label must not carry outer whitespace`);
      seen.add(label);
      sentences += 1;
      labels += 1;
    }
    if (track.patternModel === 'sentence') {
      assert.equal(seen.size, MIN_DISTINCT, `${lesson.id}: a level lesson needs ${MIN_DISTINCT} distinct sentence patterns, found ${seen.size}`);
      assert.ok(seen.size <= MAX_DISTINCT, `${lesson.id}: more labels than sentences`);
    }
    if (track.patternModel === 'lesson') {
      assert.equal(seen.size, 1, `${lesson.id}: Pre-A1 Emirati lessons carry one lesson-level pattern`);
    }
  }
}

// Documentation must state the same standard, and the audit table must point at it.
const doc = fs.readFileSync(path.join(root, 'docs/ARABIC-STRUCTURE-STANDARD-FA.md'), 'utf8');
const persian = (value) => String(value).replace(/[0-9]/g, (digit) => '۰۱۲۳۴۵۶۷۸۹'[Number(digit)]);
assert.ok(doc.includes('۸ جمله'), 'the standard must state the eight-sentence rule');
assert.ok(doc.includes('الگو'), 'the standard must define the pattern model');
for (const value of [189, 172, 112]) assert.ok(doc.includes(persian(value)), `the standard must cite ${value}`);
const audit = fs.readFileSync(path.join(root, 'docs/ARABIC-CEFR-AUDIT-FA.md'), 'utf8');
assert.ok(audit.includes('ARABIC-STRUCTURE-STANDARD-FA'), 'the audit must link the structure standard');

console.log(
  `Arabic structure passed: ${tracks.length} tracks, ${sentences} sentences, ${labels} pattern labels — ` +
  'A1-C1 exactly 8 sentences and 8 distinct sentence patterns per lesson (both varieties), ' +
  'Pre-A1 volume documented (189 Emirati / 172 Iraqi sentences) with lesson-level Emirati and per-phrase Iraqi labels.',
);
