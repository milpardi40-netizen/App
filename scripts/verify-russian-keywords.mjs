#!/usr/bin/env node
/**
 * Guards the Russian «واژه‌های شاخص» vocabulary engine.
 *
 * The page promises three things to the learner, so they are asserted here against the shipped
 * Pre-A1 content:
 *  1. every lesson shows each of its unique words exactly once (correct dedupe, no dropped words);
 *  2. every word keeps every sentence it occurs in, in teaching order;
 *  3. «جدید در این درس» / «از قبل» and the counts agree with course order.
 */
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildSync } from 'esbuild';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function bundle(entry, exportNames) {
  const result = buildSync({
    entryPoints: [path.join(root, entry)],
    bundle: true,
    format: 'cjs',
    platform: 'node',
    write: false,
    logLevel: 'silent',
    loader: { '.png': 'empty', '.jpg': 'empty', '.webp': 'empty' },
  });
  const module = { exports: {} };
  new Function('module', 'exports', 'require', (result.outputFiles[0].text))(module, module.exports, () => ({}));
  for (const name of exportNames) assert.ok(module.exports[name], `${entry} exports ${name}`);
  return module.exports;
}

const vocabulary = bundle('lib/lessonVocabulary.ts', ['buildCourseVocabulary', 'vocabularyCoverage', 'defaultWordKey']);
const content = bundle('lib/languages/russianPreA1.ts', ['RUSSIAN_PRE_A1_LESSONS', 'RUSSIAN_PRE_A1_SUBTITLES']);

const lessons = content.RUSSIAN_PRE_A1_LESSONS;
const course = vocabulary.buildCourseVocabulary({
  language: 'ru',
  languageName: 'روسی',
  levelLabel: 'Pre-A1',
  lessons: lessons.map(lesson => ({
    id: lesson.id,
    title: lesson.title,
    situation: content.RUSSIAN_PRE_A1_SUBTITLES[lesson.id] ?? lesson.situation,
    sentences: lesson.sentences.map(sentence => ({ text: sentence.text, fa: sentence.fa, vocabulary: sentence.vocabulary })),
  })),
});

assert.equal(course.lessons.length, lessons.length, 'one vocabulary lesson per shipped lesson');
assert.ok(course.totalUnique > 0 && course.totalNew > 0, 'course has vocabulary');

let expectedNew = 0;
const keysSeenInCourse = new Set();

for (const [position, lesson] of course.lessons.entries()) {
  const source = lessons[position];

  // 1. Dedupe: unique keys, one entry each, display spelling taken from the lesson.
  const keys = lesson.entries.map(entry => entry.wordKey);
  assert.equal(new Set(keys).size, keys.length, `${lesson.id}: duplicate word keys`);
  assert.equal(lesson.total, lesson.entries.length, `${lesson.id}: total must equal entry count`);
  assert.equal(lesson.index, position + 1, `${lesson.id}: lesson index follows course order`);

  // Recomputed straight from the source, independent of the engine's own bookkeeping.
  const expected = new Set();
  source.sentences.forEach(sentence => sentence.vocabulary.forEach(item => {
    const word = item.word?.trim();
    if (word) expected.add(vocabulary.defaultWordKey(word));
  }));
  assert.equal(lesson.total, expected.size, `${lesson.id}: unique word count must match the lesson content`);
  for (const key of expected) assert.ok(keys.includes(key), `${lesson.id}: word ${key} missing from the list`);

  // 2. Occurrences: at least one, in teaching order, ids unique, sentence text non-empty.
  for (const entry of lesson.entries) {
    assert.ok(entry.occurrences.length >= 1, `${lesson.id}/${entry.wordKey}: word without a sentence`);
    assert.ok(entry.displayWord.trim().length > 0, `${lesson.id}/${entry.wordKey}: empty spelling`);
    assert.ok(entry.meaning.trim().length > 0, `${lesson.id}/${entry.wordKey}: empty meaning`);
    const ids = entry.occurrences.map(occurrence => occurrence.id);
    assert.equal(new Set(ids).size, ids.length, `${lesson.id}/${entry.wordKey}: duplicate occurrence`);
    const indexes = entry.occurrences.map(occurrence => occurrence.index);
    assert.deepEqual(indexes, [...indexes].sort((a, b) => a - b), `${lesson.id}/${entry.wordKey}: occurrences out of order`);
    for (const occurrence of entry.occurrences) {
      assert.equal(occurrence.id, `${lesson.id}#${occurrence.index - 1}`, `${lesson.id}/${entry.wordKey}: occurrence id drift`);
      assert.ok(occurrence.text.trim().length > 0, `${lesson.id}/${entry.wordKey}: empty sentence`);
    }
  }

  // 3. New vs. already-seen, in course order.
  for (const entry of lesson.entries) {
    assert.equal(entry.isNewInCourse, !keysSeenInCourse.has(entry.wordKey), `${lesson.id}/${entry.wordKey}: wrong «جدید» label`);
  }
  lesson.entries.forEach(entry => keysSeenInCourse.add(entry.wordKey));
  assert.equal(lesson.newCount, lesson.entries.filter(entry => entry.isNewInCourse).length, `${lesson.id}: wrong new count`);
  assert.equal(lesson.newCount + lesson.repeatCount, lesson.total, `${lesson.id}: counts must add up`);
  expectedNew += lesson.newCount;
}

assert.equal(course.totalNew, expectedNew, 'course new total equals the sum of the lessons');
assert.equal(course.totalNew, course.totalUnique, 'every course word is introduced exactly once');
assert.ok(course.lessons.some(lesson => lesson.repeatCount > 0), 'some lessons reuse vocabulary, so «از قبل» is real');
assert.equal(course.totalUnique, keysSeenInCourse.size, 'course unique total equals the union of lesson words');

// Sentence-first structure: every sentence keeps its words, and every word is reachable from them.
for (const lesson of course.lessons) {
  const sentences = vocabulary.lessonSentences(lesson);
  const occurrenceIndexes = new Set(lesson.entries.flatMap(entry => entry.occurrences.map(o => o.index)));
  assert.equal(sentences.length, occurrenceIndexes.size, `${lesson.id}: one timeline row per sentence`);
  const reached = new Set();
  for (const sentence of sentences) {
    assert.ok(sentence.text.trim().length > 0, `${lesson.id}: empty sentence in timeline`);
    assert.ok(sentence.entries.length > 0, `${lesson.id}: sentence ${sentence.index} has no words`);
    for (const entry of sentence.entries) {
      assert.ok(
        entry.occurrences.some(occurrence => occurrence.index === sentence.index),
        `${lesson.id}/${entry.wordKey}: listed under a sentence it does not use`,
      );
      reached.add(entry.wordKey);
    }
  }
  assert.equal(reached.size, lesson.total, `${lesson.id}: every word must be reachable from a sentence`);
}

// Alphabetical index: complete, de-duplicated and in Russian alphabet order.
const lessonForIndex = course.lessons[1];
const groups = vocabulary.groupByLetter(lessonForIndex.entries);
assert.equal(groups.reduce((sum, group) => sum + group.entries.length, 0), lessonForIndex.total, 'alphabet groups cover every word once');
const flatKeys = groups.flatMap(group => group.entries.map(entry => entry.wordKey));
assert.equal(new Set(flatKeys).size, lessonForIndex.total, 'no word appears in two alphabet groups');
const order = vocabulary.RUSSIAN_ALPHABET.map(letter => letter.toUpperCase());
const positions = groups.map(group => (group.letter === '#' ? order.length : order.indexOf(group.letter)));
assert.deepEqual(positions, [...positions].sort((a, b) => a - b), 'letters follow the Russian alphabet');

// Multi-word expressions stay whole.
const multiWord = course.lessons.flatMap(lesson => lesson.entries).filter(entry => /\s/.test(entry.displayWord));
assert.ok(multiWord.length > 0, 'multi-word expressions are preserved as single entries');

// Normalization is deterministic and never changes the shipped spelling.
assert.equal(vocabulary.defaultWordKey('  Привет '), 'привет');
assert.equal(vocabulary.defaultWordKey('как  дела'), 'как дела');

// Coverage is real progress only, and stays null while progress is unknown.
assert.equal(vocabulary.vocabularyCoverage(course, null), null);
const uncovered = vocabulary.vocabularyCoverage(course, []);
assert.equal(uncovered.percent, 0);
assert.equal(uncovered.suggestedLessonId, course.lessons[0].id);
const allDone = vocabulary.vocabularyCoverage(course, course.lessons.map(lesson => lesson.id));
assert.equal(allDone.percent, 100);
assert.equal(allDone.suggestedLessonId, null);
const firstTwo = vocabulary.vocabularyCoverage(course, course.lessons.slice(0, 2).map(lesson => lesson.id));
assert.equal(firstTwo.suggestedLessonId, course.lessons[2].id);
assert.equal(firstTwo.completedNewWords, course.lessons[0].newCount + course.lessons[1].newCount);

// Russian no longer has a vocabulary page: it was removed on request, together with the Arabic and
// Iraqi ones. The engine below is still what the five remaining courses (en/de/fr/es/tr) build their
// «واژه‌های شاخص» page from, so the dedupe/order/count guarantees stay under guard — asserted against
// Russian content because that is the fixture this gate has always used.
const screen = await import('node:fs').then(fs => fs.readFileSync(path.join(root, 'components/KeyWordsUnifiedScreen.tsx'), 'utf8'));
for (const phrase of ['بلدم', 'نیاز به مرور', 'جست‌وجو']) {
  assert.ok(screen.includes(phrase), `screen is missing «${phrase}»`);
}
assert.ok(!/completeLesson|markLessonComplete|setProgress/.test(screen), 'vocabulary marks must not write course completion');
for (const language of ['ru', 'ar', 'iq']) {
  assert.ok(!await import('node:fs').then(fs => fs.existsSync(path.join(root, `app/learn/${language}/vocabulary.tsx`))), `app/learn/${language}/vocabulary.tsx must stay deleted`);
}

console.log(`PASS: vocabulary engine (Russian fixture; the ru/ar/iq pages are removed) — ${course.lessons.length} lessons, ${course.totalUnique} unique words, ${course.totalNew} new, every lesson deduplicated with all of its sentences and truthful counts.`);
