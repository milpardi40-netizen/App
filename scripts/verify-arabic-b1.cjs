// Arabic (Emirati) and Iraqi B1: stable inventory, authored structure, practice layer, CEFR inputs.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { buildSync } = require('esbuild');
const arabicFixture = require('./fixtures/arabic-b1-before.json');
const iraqiFixture = require('./fixtures/iraqi-b1-before.json');

const root = path.resolve(__dirname, '..');

function load(entry, name) {
  const bundle = buildSync({ entryPoints: [path.join(root, entry)], bundle: true, format: 'cjs', platform: 'node', write: false, logLevel: 'silent' });
  const mod = { exports: {} };
  new Function('module', 'exports', 'require', bundle.outputFiles[0].text)(mod, mod.exports, () => ({}));
  return mod.exports[name];
}

const strip = (s) => (s || '').replace(/[\u064b-\u065f\u0670ـ]/g, '');

const tracks = [
  {
    id: 'ar-b1-gulf',
    lessons: load('lib/arabic/b1.ts', 'ARABIC_B1_LESSONS'),
    content: load('lib/arabic/b1Sequenced.generated.ts', 'ARABIC_B1_CONTENT'),
    skills: load('lib/arabic/b1Sequenced.generated.ts', 'ARABIC_B1_SKILLS'),
    production: load('lib/arabic/b1Sequenced.generated.ts', 'ARABIC_B1_PRODUCTION'),
    pairs: load('lib/arabic/b1Practice.ts', 'arabicB1LessonRoomPairs'),
    scene: load('lib/arabic/b1Practice.ts', 'arabicB1RoomScene'),
    core: load('lib/arabic/b1Scope.ts', 'isArabicB1Core'),
    revision: load('lib/arabic/b1Scope.ts', 'ARABIC_B1_CONTENT_REVISION'),
    fixture: arabicFixture,
    authoredChecks: 46,
  },
  {
    id: 'iq-b1',
    lessons: load('lib/iraqi/b1.ts', 'IRAQI_B1_LESSONS'),
    content: load('lib/iraqi/b1Sequenced.generated.ts', 'IRAQI_B1_CONTENT'),
    skills: load('lib/iraqi/b1Sequenced.generated.ts', 'IRAQI_B1_SKILLS'),
    production: load('lib/iraqi/b1Sequenced.generated.ts', 'IRAQI_B1_PRODUCTION'),
    pairs: load('lib/iraqi/b1Practice.ts', 'iraqiB1LessonRoomPairs'),
    scene: load('lib/iraqi/b1Practice.ts', 'iraqiB1RoomScene'),
    core: load('lib/iraqi/b1Scope.ts', 'isIraqiB1Core'),
    revision: load('lib/iraqi/b1Scope.ts', 'IRAQI_B1_CONTENT_REVISION'),
    fixture: iraqiFixture,
    authoredChecks: 48,
  },
];

let sentences = 0;
let checks = 0;
let tasks = 0;
let prompts = 0;
let minutes = 0;

for (const track of tracks) {
  const lessons = [...track.lessons].sort((a, b) => a.order - b.order);
  assert.equal(lessons.length, 14, `${track.id}: 14 lessons`);
  assert.equal(lessons.reduce((n, l) => n + l.sentences.length, 0), 112, `${track.id}: 112 sentences`);
  assert.equal(lessons.reduce((n, l) => n + l.checks.length, 0), track.authoredChecks, `${track.id}: ${track.authoredChecks} authored checks`);
  const checksBySkill = {};
  for (const lesson of lessons) for (const check of lesson.checks) checksBySkill[check.skill] = (checksBySkill[check.skill] || 0) + 1;
  for (const skill of ['listening', 'reading', 'grammar', 'writing']) assert.ok((checksBySkill[skill] || 0) >= 8, `${track.id}: ${skill} needs at least eight authored checks`);
  assert.equal(lessons.reduce((n, l) => n + l.dialogue.length, 0), track.fixture.lessons.reduce((n, l) => n + l.dialogueLength, 0), `${track.id}: scene turns`);

  for (const [index, lesson] of lessons.entries()) {
    const expected = track.fixture.lessons.find((l) => l.order === index + 1);
    assert.equal(lesson.levelId, 3, `${lesson.id}: B1 level id`);
    assert.equal(lesson.sentences.length, 8, `${lesson.id}: 8 stable sentences`);
    assert.deepEqual(lesson.sentences.map((s) => s.id), expected.sentenceIds, `${lesson.id}: sentence ids stay stable`);
    assert.equal(lesson.dialogue.length, expected.dialogueLength, `${lesson.id}: scene length stays stable`);
    assert.deepEqual(lesson.checks.map((c) => c.id), expected.checks.map((c) => c.id), `${lesson.id}: check ids stay stable`);
    assert.deepEqual(lesson.checks.map((c) => c.skill), expected.checks.map((c) => c.skill), `${lesson.id}: check skills stay stable`);
    assert.equal(new Set(lesson.sentences.map((s) => strip(s.ar))).size, 8, `${lesson.id}: eight distinct sentences`);
    assert.equal(new Set(lesson.sentences.map((s) => s.fa)).size, 8, `${lesson.id}: eight distinct meanings`);
    assert.ok(lesson.title && lesson.subtitle && lesson.situation && lesson.teachingFa, `${lesson.id}: authored lesson text`);
    assert.ok(lesson.dialogue.length >= 4, `${lesson.id}: authored scene`);
    minutes += lesson.durationMinutes || 0;

    for (const sentence of lesson.sentences) {
      assert.ok(sentence.ar && sentence.fa && sentence.pronunciation, `${sentence.id}: readable row`);
      if (track.id.startsWith('ar-')) assert.match(sentence.ar, /[\u064b-\u0652]/, `${sentence.id}: vocalised Arabic`);
      assert.ok(!/[ء-ي]/.test(sentence.pronunciation), `${sentence.id}: Latin reading aid only`);
      if (sentence.arPlain) assert.equal(sentence.arPlain, strip(sentence.ar), `${sentence.id}: plain form derived from text`);
      assert.ok(sentence.vocabulary.length, `${sentence.id}: vocabulary target`);
      for (const item of sentence.vocabulary) assert.ok(strip(sentence.ar).includes(strip(item.word)) && item.meaning, `${sentence.id}: target ${item.word} inside sentence`);
      sentences += 1;
    }
    for (const check of lesson.checks) {
      assert.ok(check.prompt && check.explanation, `${check.id}: prompt and explanation`);
      assert.ok(check.answers.length, `${check.id}: answer`);
      if (check.options) assert.ok(check.options.length >= 3 && new Set(check.options).size >= 3, `${check.id}: distinct options`);
      checks += 1;
    }

    const content = track.content[lesson.id];
    assert.ok(content, `${lesson.id}: generated content`);
    assert.ok(content.teachingFa.includes('دستور در کاربرد'), `${lesson.id}: grammar line`);
    assert.ok(content.teachingFa.includes('مرز سطح'), `${lesson.id}: level boundary line`);
    assert.ok(content.teachingFa.includes('تولید اختیاری'), `${lesson.id}: production line`);

    assert.ok(track.core(lesson.id), `${track.id}: ${lesson.id} is in the sequenced scope`);
    assert.equal(track.scene(lesson)?.length, lesson.dialogue.length, `${lesson.id}: authored scene is served intact`);
    const pairs = track.pairs(lesson);
    assert.deepEqual(pairs.map((p) => p.sentenceId), lesson.sentences.map((s) => s.id), `${lesson.id}: every sentence is a practice pair`);
    assert.ok(pairs.every((p) => p.kind === 'echo'), `${lesson.id}: echo practice for B1`);

    const ownTasks = track.skills[lesson.id];
    assert.equal(ownTasks.length, 2, `${lesson.id}: two independent tasks`);
    assert.deepEqual(ownTasks.map((t) => t.kind), ['listening', 'reading'], `${lesson.id}: listening then reading`);
    for (const task of ownTasks) {
      assert.ok(task.passage && task.promptFa && task.explanationFa, `${lesson.id}: task text`);
      assert.equal(task.choices.length, 3, `${lesson.id}: three choices`);
      assert.equal(new Set(task.choices).size, 3, `${lesson.id}: distinct choices`);
      assert.ok(task.choices[task.correctIndex], `${lesson.id}: correct answer present`);
      tasks += 1;
    }
    const prompt = track.production[lesson.id];
    assert.ok(prompt.speaking && prompt.writing && prompt.minWords >= 20, `${lesson.id}: production prompt`);
    assert.ok(prompt.checklist.length >= 3, `${lesson.id}: production checklist`);
    prompts += 1;
  }
  assert.ok(track.revision && track.revision.length > 8, `${track.id}: revision stamp`);
}

assert.notEqual(tracks[0].revision, tracks[1].revision, 'each variety carries its own revision stamp');

// The lesson screens must serve the B1 practice layer, not only expose it.
const screens = {
  'ar-b1-gulf': fs.readFileSync(path.join(root, 'components/arabic/ArabicLessonScreen.tsx'), 'utf8'),
  'iq-b1': fs.readFileSync(path.join(root, 'components/iraqi/IraqiLessonScreen.tsx'), 'utf8'),
};
for (const [id, source] of Object.entries(screens)) {
  const arabic = id.startsWith('ar-');
  const names = arabic
    ? ['arabicB1LessonRoomPairs', 'arabicB1RoomScene', 'arabicB1Production', 'arabicB1Skills', 'ARABIC_B1_ROOM_REVISION', 'ARABIC_B1_ASSESSMENT_REVISION']
    : ['iraqiB1LessonRoomPairs', 'iraqiB1RoomScene', 'iraqiB1Production', 'iraqiB1Skills', 'IRAQI_B1_ROOM_REVISION', 'IRAQI_B1_ASSESSMENT_REVISION'];
  for (const name of names) assert.ok(source.includes(name), `${id}: screen must wire ${name}`);
  assert.ok(source.includes("lesson.levelId === 3 ? 'B1'"), `${id}: production stage labels the B1 level`);
  assert.ok(source.includes('lesson.levelId === 3 ? '), `${id}: room and production choose the B1 branch`);
}

console.log(
  `Arabic B1 passed: 2 varieties (Emirati + Iraqi), 14×8 stable sentences each (${sentences} rows), ` +
  `${checks} authored checks, ${tasks} independent skill tasks, ${prompts} production prompts, ${minutes} teaching minutes, ` +
  'stable ids/scenes/check skills, echo practice for every sentence, intact authored scenes; no certification claimed.'
);
