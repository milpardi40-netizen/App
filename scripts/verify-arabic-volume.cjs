// Volume report and regression gate for both Arabic varieties.
// Standard: docs/ARABIC-VOLUME-FA.md — the numbers below are the measured baseline, not a claim of
// CEFR volume. Any content that shrinks the input is a failure; any growth has to restate the doc.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { buildSync } = require('esbuild');

const root = path.resolve(__dirname, '..');
const BASELINE = JSON.parse(fs.readFileSync(path.join(root, 'docs/arabic-volume-baseline.json'), 'utf8'));

function load(entry, name) {
  const bundle = buildSync({ entryPoints: [path.join(root, entry)], bundle: true, format: 'cjs', platform: 'node', write: false, logLevel: 'silent' });
  const mod = { exports: {} };
  new Function('module', 'exports', 'require', bundle.outputFiles[0].text)(mod, mod.exports, () => ({}));
  return mod.exports[name];
}

const strip = (text) => String(text || '')
  .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
  .replace(/[إأآٱ]/g, 'ا').replace(/[ىي]/g, 'ي').replace(/ة/g, 'ه')
  .replace(/[^\u0621-\u064A\s]/g, ' ');
const tokens = (text) => strip(text).split(/\s+/).filter(Boolean);
const keyOf = (word) => strip(word).replace(/\s+/g, '');

const TRACKS = [
  { id: 'ar', label: 'Emirati', entry: 'lib/arabic/content.ts', name: 'ARABIC_LESSONS' },
  { id: 'iq', label: 'Iraqi', entry: 'lib/iraqi/content.ts', name: 'IRAQI_LESSONS' },
];
const LEVEL_NAMES = { 0: 'Pre-A1', 1: 'A1', 2: 'A2', 3: 'B1', 4: 'B2', 5: 'C1' };

const report = [];
for (const track of TRACKS) {
  const lessons = load(track.entry, track.name);
  const levels = [...new Set(lessons.map((lesson) => lesson.levelId))].sort((a, b) => a - b);
  const cumulative = new Set();
  for (const levelId of levels) {
    const bank = lessons.filter((lesson) => lesson.levelId === levelId);
    const own = new Set();
    const targets = new Map();
    let sentences = 0;
    let turns = 0;
    let passages = 0;
    let passageWords = 0;
    const blocks = [];
    const add = (text) => {
      const words = tokens(text);
      blocks.push(new Set(words));
      for (const word of words) { own.add(word); cumulative.add(word); }
    };

    for (const lesson of bank) {
      for (const sentence of lesson.sentences || []) {
        sentences += 1;
        add(sentence.ar);
        for (const item of sentence.vocabulary || []) {
          const key = keyOf(item.word);
          if (key) targets.set(key, (targets.get(key) || 0) + 1);
        }
      }
      for (const turn of lesson.dialogue || []) { turns += 1; add(turn.ar); }
      for (const check of lesson.checks || []) if (check.audio) add(check.audio);
    }
    // Skill tasks (reading/listening messages) live beside the lessons, not inside them.
    const levelTag = LEVEL_NAMES[levelId] === 'Pre-A1' ? null : LEVEL_NAMES[levelId];
    const practiceFile = levelTag ? `lib/${track.id === 'ar' ? 'arabic' : 'iraqi'}/${levelTag.toLowerCase()}Practice.ts` : null;
    if (practiceFile && fs.existsSync(path.join(root, practiceFile))) {
      const prefix = track.id === 'ar' ? 'arabic' : 'iraqi';
      const skillsFor = load(practiceFile, `${prefix}${levelTag}Skills`);
      for (const lesson of bank) {
        for (const task of skillsFor(lesson.id) || []) {
          if (!task.passage) continue;
          passages += 1;
          passageWords += tokens(task.passage).length;
          add(task.passage);
        }
      }
    }

    // Recycling: how many times the input introduces each level target. The audit measured under
    // two meets per target, so this is tracked next to the volume itself.
    const meets = [...targets.keys()].map((word) => blocks.filter((block) => block.has(word)).length);
    const recycling = meets.length ? Number((meets.reduce((sum, count) => sum + count, 0) / meets.length).toFixed(2)) : 0;
    const metTwice = meets.filter((count) => count >= 2).length;
    const targetEntries = [...targets.values()].reduce((sum, count) => sum + count, 0);
    report.push({
      track: track.label, level: LEVEL_NAMES[levelId], lessons: bank.length, sentences, turns,
      passages, passageWords,
      uniqueWords: own.size, cumulativeWords: cumulative.size,
      targets: targets.size, targetEntries, recycling, metTwice,
    });
  }
}

// Bootstrapping after an authorised content change: `node scripts/verify-arabic-volume.cjs --write-baseline`.
if (process.argv.includes('--write-baseline')) {
  const file = path.join(root, 'docs/arabic-volume-baseline.json');
  const current = JSON.parse(fs.readFileSync(file, 'utf8'));
  fs.writeFileSync(file, `${JSON.stringify({ ...current, rows: report }, null, 2)}\n`);
  console.log(`baseline written: ${report.length} rows`);
  process.exit(0);
}

// --- 1. Nothing may shrink: every measured number has to match or exceed the recorded baseline.
for (const row of report) {
  const base = (BASELINE.rows || []).find((item) => item.track === row.track && item.level === row.level);
  assert.ok(base, `${row.track} ${row.level}: add the level to docs/arabic-volume-baseline.json`);
  for (const field of ['lessons', 'sentences', 'turns', 'passages', 'uniqueWords', 'cumulativeWords', 'targets', 'targetEntries', 'recycling', 'metTwice']) {
    assert.ok(row[field] >= base[field], `${row.track} ${row.level}: ${field} fell from ${base[field]} to ${row[field]}`);
  }
}

// --- 2. The input has to grow with the level, or the ladder is not a ladder.
for (const track of TRACKS.map((item) => item.label)) {
  const rows = report.filter((row) => row.track === track);
  for (let index = 1; index < rows.length; index += 1) {
    assert.ok(rows[index].cumulativeWords > rows[index - 1].cumulativeWords,
      `${track}: cumulative words must grow from ${rows[index - 1].level} to ${rows[index].level}`);
  }
}

// --- 3. The document must carry the same table, so the gap is stated where people read it.
const doc = fs.readFileSync(path.join(root, 'docs/ARABIC-VOLUME-FA.md'), 'utf8');
const persian = (value) => String(value).replace(/[0-9]/g, (digit) => '۰۱۲۳۴۵۶۷۸۹'[Number(digit)]);
const withSeparator = (value) => persian(String(value).replace(/\B(?=(\d{3})+(?!\d))/g, '٬'));
for (const row of report) {
  assert.ok(doc.includes(`${row.level}`), `the volume document must list ${row.level}`);
  assert.ok(
    doc.includes(withSeparator(row.cumulativeWords)) || doc.includes(persian(row.cumulativeWords)),
    `the volume document must state the cumulative word count for ${row.track} ${row.level} (${row.cumulativeWords})`,
  );
}
assert.ok(doc.includes('CEFR'), 'the volume document must compare against the CEFR reference thresholds');

// --- 4. Print the table so a regression is visible in CI logs.
const pad = (value, width) => String(value).padEnd(width);
console.log(`${pad('track', 8)}${pad('level', 8)}${pad('lessons', 8)}${pad('sents', 7)}${pad('turns', 7)}${pad('passages', 10)}${pad('unique', 8)}${pad('cumulative', 12)}${pad('targets', 9)}${pad('entries', 9)}${pad('recycle', 9)}met>=2`);
for (const row of report) {
  console.log(`${pad(row.track, 8)}${pad(row.level, 8)}${pad(row.lessons, 8)}${pad(row.sentences, 7)}${pad(row.turns, 7)}${pad(row.passages, 10)}${pad(row.uniqueWords, 8)}${pad(row.cumulativeWords, 12)}${pad(row.targets, 9)}${pad(row.targetEntries, 9)}${pad(row.recycling, 9)}${row.metTwice}`);
}
console.log(`Arabic volume measured: ${report.length} level tracks match or exceed docs/arabic-volume-baseline.json and every level adds new input.`);
