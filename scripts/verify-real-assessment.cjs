const assert = require('node:assert/strict');
const path = require('node:path');
const esbuild = require('esbuild');
const store = {};
globalThis.window = {
  localStorage: {
    getItem: key => (key in store ? store[key] : null),
    setItem: (key, value) => { store[key] = String(value); },
    removeItem: key => { delete store[key]; },
    clear: () => { for (const key of Object.keys(store)) delete store[key]; },
  },
};

const mocks = {
  'react-native': `export const Platform = { OS: 'web' };`,
  '@react-native-async-storage/async-storage': `export default { getItem: async () => null, setItem: async () => undefined };`,
};

(async () => {
  const outfile = path.resolve('node_modules/.cache/real-assessment-test.cjs');
  await esbuild.build({ entryPoints: ['lib/realAssessment.ts'], outfile, bundle: true, platform: 'node', format: 'cjs', jsx: 'automatic', plugins: [{ name: 'ra-mocks', setup(build) {
    build.onResolve({ filter: /.*/ }, args => mocks[args.path] ? { path: args.path, namespace: 'ra-mock' } : undefined);
    build.onLoad({ filter: /.*/, namespace: 'ra-mock' }, args => ({ contents: mocks[args.path], loader: 'js', resolveDir: process.cwd() }));
  }}] });
  const RA = require(outfile);
  const { buildRealAssessment, gradeWriteAnswer, parseRealAssessmentStore, mergeBestResult, lessonMapFromStore, readRealAssessmentMap, saveRealAssessmentResult } = RA;

  const fixture = {
    id: 'fixture-1',
    sentences: [
      { id: 's1', text: 'Hello, how are you?', fa: 'سلام، حال شما چطور است؟', vocabulary: [{ word: 'hello', meaning: 'سلام' }, { word: 'how', meaning: 'چطور' }] },
      { id: 's2', text: 'I am fine, thank you', fa: 'خوب هستم، ممنون', vocabulary: [{ word: 'fine', meaning: 'خوب' }, { word: 'thank you', meaning: 'ممنون' }] },
      { id: 's3', text: 'Where is the station?', fa: 'ایستگاه کجاست؟', vocabulary: [{ word: 'station', meaning: 'ایستگاه' }, { word: 'where', meaning: 'کجا' }] },
      { id: 's4', text: 'I would like a tea please', fa: 'یک چای می‌خواهم لطفاً', vocabulary: [{ word: 'tea', meaning: 'چای' }] },
      { id: 's5', text: 'How much does this cost?', fa: 'این چند قیمت دارد؟', vocabulary: [{ word: 'cost', meaning: 'قیمت' }, { word: 'much', meaning: 'چند' }] },
      { id: 's6', text: 'My name is Sara', fa: 'اسم من سارا است', vocabulary: [{ word: 'name', meaning: 'اسم' }] },
      { id: 's7', text: 'I live in Tehran now', fa: 'من اکنون در تهران زندگی می‌کنم', vocabulary: [{ word: 'live', meaning: 'زندگی می‌کنم' }, { word: 'now', meaning: 'اکنون' }] },
      { id: 's8', text: 'See you tomorrow morning', fa: 'فردا صبح می‌بینمت', vocabulary: [{ word: 'tomorrow', meaning: 'فردا' }] },
    ],
    dialogue: [
      { text: 'Good morning, welcome.', fa: 'صبح بخیر، خوش آمدید.' },
      { text: 'Good morning, thank you.', fa: 'صبح بخیر، ممنونم.' },
      { text: 'Do you have a reservation?', fa: 'رزرو داری؟' },
      { text: 'Yes, one room for two nights.', fa: 'بله، یک اتاق برای دو شب.' },
      { text: 'Your room is on the second floor.', fa: 'اتاق شما طبقه دوم است.' },
      { text: 'Perfect, thank you very much.', fa: 'عالی است، خیلی ممنون.' },
    ],
    poolSentences: [
      { text: 'What time is it?', fa: 'ساعت چند است؟' },
      { text: 'How old are you?', fa: 'چند سالتان است؟' },
      { text: 'Where do you work?', fa: 'کجا کار می‌کنید؟' },
      { text: 'Please speak slowly.', fa: 'لطفاً آهسته صحبت کنید.' },
      { text: 'I do not understand.', fa: 'متوجه نمی‌شوم.' },
    ],
    poolVocabulary: [{ word: 'please', meaning: 'لطفاً' }, { word: 'yes', meaning: 'بله' }],
  };

  const questions = buildRealAssessment(fixture);
  assert.ok(questions.length >= 20, `expected at least 20 questions, got ${questions.length}`);
  const ids = new Set(questions.map(q => q.id));
  assert.equal(ids.size, questions.length, 'question ids must be unique');

  const sections = new Set(questions.map(q => q.section));
  for (const required of ['درک معنی', 'بازیابی فعال', 'ترتیب واژه‌ها', 'واژگان', 'شنیدن', 'درک گفت‌وگو', 'نگارش']) {
    assert.ok(sections.has(required), `missing section: ${required}`);
  }

  for (const question of questions) {
    if (question.kind === 'mcq' || question.kind === 'listen') {
      assert.ok(question.options.length >= 2, `${question.id}: needs at least two options`);
      assert.ok(question.correctIndex >= 0 && question.correctIndex < question.options.length, `${question.id}: correctIndex in range`);
      const normalized = question.options.map(o => o.toLocaleLowerCase().trim());
      assert.equal(new Set(normalized).size, normalized.length, `${question.id}: options must be distinct`);
    }
    if (question.kind === 'order') {
      assert.equal(question.correctOrder.length, question.words.length, `${question.id}: word bank matches`);
      assert.deepEqual([...question.words].sort(), [...question.correctOrder].sort(), `${question.id}: word bank contains the same words`);
    }
    if (question.kind === 'write') {
      assert.ok(question.answers.length >= 1, `${question.id}: write task needs accepted answers`);
    }
  }

  const listening = questions.filter(q => q.kind === 'listen');
  assert.ok(listening.every(q => q.audioText && q.audioText.trim().length > 0), 'listening questions must carry audio text');

  assert.equal(gradeWriteAnswer('hello, how ARE you??', ['Hello, how are you?']), true, 'write grading is punctuation/case-insensitive');
  assert.equal(gradeWriteAnswer('completely different', ['Hello, how are you?']), false, 'write grading rejects wrong answers');
  assert.equal(gradeWriteAnswer('  ', ['Hello, how are you?']), false, 'write grading rejects empty answers');

  const empty = buildRealAssessment({ id: 'empty', sentences: [{ id: 'x', text: 'Hello.', fa: 'سلام.', vocabulary: [] }], dialogue: [] });
  assert.deepEqual(empty, [], 'lessons with a single sentence produce no assessment');

  const parsed = parseRealAssessmentStore('{"version":1,"results":{"en:l1":{"percent":140,"correct":4,"total":5,"at":"2026-01-01"},"bad":null}}');
  assert.equal(parsed.results['en:l1'].percent, 100, 'stored percent clamps to 100');
  assert.equal(parsed.results['en:l1'].attempts, 1, 'legacy records without an attempts counter default to one');
  assert.equal(parsed.results.bad, undefined, 'invalid entries are dropped');
  assert.deepEqual(parseRealAssessmentStore('not json'), { version: 1, results: {} }, 'corrupt store falls back to empty');

  const mergedHigh = mergeBestResult({ version: 1, results: {} }, 'en:l1', { percent: 80, correct: 4, total: 5, at: '2026-01-01T00:00:00.000Z', attempts: 1 });
  const mergedLow = mergeBestResult(mergedHigh, 'en:l1', { percent: 60, correct: 3, total: 5, at: '2026-01-02T00:00:00.000Z', attempts: 2 });
  assert.equal(mergedLow.results['en:l1'].percent, 80, 'a worse retake never overwrites the best result');
  assert.equal(mergedLow.results['en:l1'].attempts, 2, 'attempts counter grows even on a worse retake');
  const mergedHigher = mergeBestResult(mergedLow, 'en:l1', { percent: 100, correct: 5, total: 5, at: '2026-01-03T00:00:00.000Z', attempts: 3 });
  assert.equal(mergedHigher.results['en:l1'].percent, 100, 'a better retake replaces the best result');
  assert.equal(mergedHigher.results['en:l1'].attempts, 3, 'attempts counter grows on a better retake');

  // Persistence round-trip through the real save/read functions (web localStorage mock).
  window.localStorage.clear();
  await saveRealAssessmentResult('en', 'lesson-a', 3, 4);
  let map = await readRealAssessmentMap('en');
  assert.equal(map['lesson-a'].percent, 75, 'first attempt stored');
  await saveRealAssessmentResult('en', 'lesson-a', 2, 4);
  map = await readRealAssessmentMap('en');
  assert.equal(map['lesson-a'].percent, 75, 'worse attempt is not persisted over the best');
  await saveRealAssessmentResult('en', 'lesson-a', 4, 4);
  map = await readRealAssessmentMap('en');
  assert.equal(map['lesson-a'].percent, 100, 'better attempt is stored');
  assert.equal(map['lesson-a'].attempts, 3, 'attempts counter persisted and incremented across saves');
  assert.equal(lessonMapFromStore(parseRealAssessmentStore(window.localStorage.getItem('lesson_real_assessment_v1')), 'ru')['lesson-a'], undefined, 'languages are namespaced apart');

  console.log(`Real assessment: generator, grading and persistence checks passed (${questions.length} questions built from the fixture lesson).`);
})().catch(error => { console.error(error); process.exit(1); });
