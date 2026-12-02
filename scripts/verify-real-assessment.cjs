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
  const { buildRealAssessment, gradeWriteAnswer, parseRealAssessmentStore, mergeBestResult, lessonMapFromStore, readRealAssessmentMap, saveRealAssessmentResult, sentenceTypeOf, englishTransformQuestion, russianTransformQuestion, arabicTransformQuestion, transformQuestionFor, recordRealAssessmentErrors, readRealAssessmentErrorsTop } = RA;

  const fixture = {
    id: 'fixture-1',
    language: 'en',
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
  for (const required of ['درک معنی', 'بازیابی فعال', 'ترتیب واژه‌ها', 'واژگان', 'شنیدن', 'درک گفت‌وگو', 'نگارش', 'جاخالی جمله', 'دیکته', 'ساختار جمله', 'تبدیل جمله', 'گفتار', 'غلط‌یابی', 'تطبیق واژگان']) {
    assert.ok(sections.has(required), `missing section: ${required}`);
  }

  // Seeded builds are deterministic and actually vary with the seed.
  const seededA = buildRealAssessment(fixture, 1234);
  const seededB = buildRealAssessment(fixture, 1234);
  const seededC = buildRealAssessment(fixture, 4321);
  assert.deepEqual(seededA.map(q => [q.id, q.correctIndex]), seededB.map(q => [q.id, q.correctIndex]), 'the same seed must reproduce the same question draw');
  assert.notDeepEqual(seededA.map(q => [q.id, q.correctIndex]), seededC.map(q => [q.id, q.correctIndex]), 'different seeds should present different draws');
  assert.ok(seededA.some(q => q.kind === 'speak' && q.audioText), 'the speaking question carries the lesson audio text');
  assert.ok(questions.some(q => q.slowListen), 'at least one listening item uses slow playback');
  assert.ok(questions.filter(q => q.kind !== 'mcq' || q.section !== 'درک گفت‌وگو').filter(q => q.kind !== 'match').every(q => q.focus), 'focus metadata is attached to every question that can carry it');
  const match = questions.find(q => q.kind === 'match');
  assert.ok(match && match.pairs.length === 4, 'the matching question carries four pairs');
  assert.equal(new Set(match.pairs.map(pair => pair.right)).size, 4, 'matching rights are distinct');
  assert.deepEqual([...match.rightOrder].sort(), [0, 1, 2, 3], 'rightOrder is a permutation of the pair indexes');
  const odd = questions.find(q => q.section === 'غلط‌یابی');
  assert.ok(odd, 'error-spotting question generated');
  assert.ok(/[^\s«»]{3,}/.test(odd.options[odd.correctIndex]), 'error-spotting answer is a real word');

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

  // Sentence-structure classifier (orthographic markers only).
  assert.equal(sentenceTypeOf('Where is the station?', 'en'), 'پرسشی');
  assert.equal(sentenceTypeOf('I live in Tehran now', 'en'), 'خبری');
  assert.equal(sentenceTypeOf('I do not understand.', 'en'), 'منفی');
  assert.equal(sentenceTypeOf("He doesn't like tea.", 'en'), 'منفی');
  assert.equal(sentenceTypeOf('Do you come here?', 'en'), 'پرسشی');
  assert.equal(sentenceTypeOf('Я не люблю чай.', 'ru'), 'منفی');
  assert.equal(sentenceTypeOf('Кто это?', 'ru'), 'پرسشی');
  assert.equal(sentenceTypeOf('Ты ли любишь чай?', 'ru'), 'پرسشی');
  assert.equal(sentenceTypeOf('Это мой дом.', 'ru'), 'خبری');
  assert.equal(sentenceTypeOf('هل تحب القهوة؟', 'ar'), 'پرسشی');
  assert.equal(sentenceTypeOf('لا أحب القهوة.', 'ar'), 'منفی');
  assert.equal(sentenceTypeOf('هذا بيتي.', 'ar'), 'خبری');

  // English transformation engine (safe patterns: present auxiliary fronting only).
  const transformSource = { id: 't1', text: 'I am fine, thank you', fa: 'خوب', vocabulary: [] };
  const negBuilt = englishTransformQuestion(transformSource, () => 0.9);
  assert.ok(negBuilt && negBuilt.kind === 'mcq', 'negative transform built');
  assert.ok(negBuilt.options.some(option => option === 'I am not fine, thank you'), 'negative option present');
  assert.equal(negBuilt.options[negBuilt.correctIndex], 'I am not fine, thank you', 'negative is the keyed answer');
  const questionBuilt = englishTransformQuestion({ id: 't2', text: 'She is very kind', fa: 'مهربان', vocabulary: [] }, () => 0.0);
  assert.ok(questionBuilt, 'interrogative transform built when subject+auxiliary detected');
  assert.equal(questionBuilt.options[questionBuilt.correctIndex], 'Is she very kind?', 'interrogative form with auxiliary fronting');
  assert.equal(englishTransformQuestion({ id: 't3', text: 'Questions go unanswered?', fa: '؟', vocabulary: [] }, () => 0), null, 'sentences ending with a question mark are not transformed');
  assert.equal(englishTransformQuestion({ id: 't4', text: 'I do not understand', fa: 'نمی‌فهمم', vocabulary: [] }, () => 0.9), null, 'already-negative sentences are not transformed');

  // Classifier regressions and per-language transform rules (RU/AR).
  assert.equal(sentenceTypeOf('أحب القهوة.', 'ar'), 'خبری', 'a present-tense Arabic statement that begins with أ is NOT a question');
  assert.equal(sentenceTypeOf('أحب القهوة؟', 'ar'), 'پرسشی', 'question mark decides in Arabic');
  assert.equal(sentenceTypeOf('هل تحب القهوة؟', 'ar'), 'پرسشی', 'هل marks a polar question');
  assert.equal(sentenceTypeOf('هذا بيت.', 'ar'), 'خبری', 'plain Arabic nominal statement is declarative');
  assert.equal(sentenceTypeOf('Разве он пришёл', 'ru'), 'پرسشی', 'разве without question mark still marks a Russian polar question');
  assert.equal(sentenceTypeOf('Неужели он пришёл?', 'ru'), 'پرسشی', 'неужели marks a Russian polar question');
  const ruDeclarative = { id: 'ru1', text: 'Я люблю чай.', fa: 'چای', vocabulary: [] };
  const ruQuestion = russianTransformQuestion(ruDeclarative, () => 0.0);
  assert.ok(ruQuestion && ruQuestion.correctIndex >= 0, 'Russian interrogative transform built');
  assert.equal(ruQuestion.options[ruQuestion.correctIndex], 'Я люблю чай?', 'Russian polar question keeps word order and only adds a question mark');
  const ruNegative = russianTransformQuestion(ruDeclarative, () => 0.9);
  assert.equal(ruNegative.options[ruNegative.correctIndex], 'Я не люблю чай.', 'Russian negation inserts не right after the subject');
  assert.equal(ruNegative.options.length, 4, 'Russian negative ships four options (punctuation variants are distinct)');
  assert.equal(russianTransformQuestion({ id: 'ru2', text: 'Кто это?', fa: 'او', vocabulary: [] }, () => 0.0), null, 'Russian questions are not transformed again');
  assert.equal(russianTransformQuestion({ id: 'ru3', text: 'Я не люблю чай.', fa: 'چای', vocabulary: [] }, () => 0.9), null, 'Russian negatives are not transformed again');
  const arDeclarative = { id: 'ar1', text: 'أحب القهوة.', fa: 'قهوه', vocabulary: [] };
  const arQuestion = arabicTransformQuestion(arDeclarative, () => 0.5);
  assert.ok(arQuestion && arQuestion.correctIndex >= 0, 'Arabic interrogative transform built');
  assert.equal(arQuestion.options[arQuestion.correctIndex], 'هل أحب القهوة؟', 'Arabic polar question prepends هل and ends with ؟');
  assert.equal(arabicTransformQuestion({ id: 'ar2', text: 'هل تحب القهوة؟', fa: 'قهوه', vocabulary: [] }, () => 0.5), null, 'Arabic هل-questions are not transformed again');
  assert.equal(arabicTransformQuestion({ id: 'ar3', text: 'لا أحب القهوة.', fa: 'قهوه', vocabulary: [] }, () => 0.5), null, 'Arabic negative statements are not transformed');
  assert.equal(transformQuestionFor('ar', arDeclarative, () => 0.5).section, 'تبدیل جمله', 'the dispatcher routes Arabic to the Arabic rule');
  assert.equal(transformQuestionFor('ru', ruDeclarative, () => 0.9).section, 'تبدیل جمله', 'the dispatcher routes Russian to the Russian rule');
  assert.equal(transformQuestionFor('en', { id: 'en1', text: 'She is very kind', fa: 'مهربان', vocabulary: [] }, () => 0.0).section, 'تبدیل جمله', 'the dispatcher routes English to the English rule');
  // Vowelled real-lesson Arabic questions must classify as questions (harakat are ignored).
  assert.equal(sentenceTypeOf('مَنْ هَؤُلَاءِ فِي الصُّورَةِ يَا سَلْمَى؟', 'ar'), 'پرسشی');
  assert.equal(sentenceTypeOf('عَفْوًا، كَمِ السَّاعَةُ الْآنَ؟', 'ar'), 'پرسشی');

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
  const masteredMerge = mergeBestResult(mergedHigher, 'en:l1', { percent: 40, correct: 2, total: 5, at: '2026-01-04T00:00:00.000Z', attempts: 4, mastered: true });
  assert.equal(masteredMerge.results['en:l1'].mastered, true, 'mastery flag persists once earned');
  assert.equal(masteredMerge.results['en:l1'].percent, 100, 'mastery flag never replaces the better stored percent');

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
  await saveRealAssessmentResult('en', 'lesson-a', 4, 4, { mastered: true });
  map = await readRealAssessmentMap('en');
  assert.equal(map['lesson-a'].mastered, true, 'mastery flag survives a save round trip');
  assert.equal(lessonMapFromStore(parseRealAssessmentStore(window.localStorage.getItem('lesson_real_assessment_v1')), 'ru')['lesson-a'], undefined, 'languages are namespaced apart');

  // Error-analysis log: accumulate, namespace per language, sorted heaviest-first.
  window.localStorage.removeItem('lesson_real_assessment_errors_v1');
  await recordRealAssessmentErrors('en', [
    { section: 'شنیدن', focus: { type: 'sentence', id: 's3', text: 'Where is the station?', fa: 'ایستگاه؟' } },
    { section: 'شنیدن', focus: { type: 'vocab', word: 'station', meaning: 'ایستگاه' } },
    { section: 'دیکته', focus: { type: 'vocab', word: 'station', meaning: 'ایستگاه' } },
  ]);
  await recordRealAssessmentErrors('en', [{ section: 'شنیدن', focus: { type: 'vocab', word: 'please', meaning: 'لطفاً' } }]);
  const topEn = await readRealAssessmentErrorsTop('en', 5);
  assert.equal(topEn.length > 0 && topEn[0].count >= 2 || topEn.filter(e => e.kind === 'section' && e.label === 'شنیدن')[0].count === 3, true, 'section miss accumulates to three across both attempts');
  const listenEntry = topEn.find(entry => entry.kind === 'section' && entry.label === 'شنیدن');
  assert.equal(listenEntry && listenEntry.count, 3, 'the listening section shows three misses');
  const stationEntry = topEn.find(entry => entry.kind === 'vocab' && entry.label.startsWith('station'));
  assert.equal(stationEntry && stationEntry.count, 2, 'the vocabulary miss accumulates to two');
  const topRu = await readRealAssessmentErrorsTop('ru', 5);
  assert.deepEqual(topRu, [], 'the error log is namespaced per language');

  console.log(`Real assessment: generator, grading and persistence checks passed (${questions.length} questions built from the fixture lesson).`);
})().catch(error => { console.error(error); process.exit(1); });
