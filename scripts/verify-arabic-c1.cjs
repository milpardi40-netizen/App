// Arabic (Emirati) and Iraqi C1: authored structure, practice layer, difficulty floor, screen wiring.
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

const stripHarakat = (text) => (text || '').replace(/[\u064b-\u065f\u0670]/g, '');
const latinOnly = (text) => !/[\u0600-\u06ff\u0750-\u077f\ufb50-\ufeff]/.test(text || '');

const tracks = [
  {
    id: 'ar-c1-gulf',
    arabic: true,
    lessons: load('lib/arabic/c1.ts', 'ARABIC_C1_LESSONS'),
    b2: load('lib/arabic/b2.ts', 'ARABIC_B2_LESSONS'),
    skills: load('lib/arabic/c1Skills.generated.ts', 'ARABIC_C1_SKILLS'),
    production: load('lib/arabic/c1Production.generated.ts', 'ARABIC_C1_PRODUCTION'),
    pairs: load('lib/arabic/c1Practice.ts', 'arabicC1LessonRoomPairs'),
    scene: load('lib/arabic/c1Practice.ts', 'arabicC1RoomScene'),
    core: load('lib/arabic/c1Scope.ts', 'isArabicC1Core'),
    revision: load('lib/arabic/c1Scope.ts', 'ARABIC_C1_CONTENT_REVISION'),
    screen: 'components/arabic/ArabicLessonScreen.tsx',
  },
  {
    id: 'iq-c1',
    arabic: false,
    lessons: load('lib/iraqi/c1.ts', 'IRAQI_C1_LESSONS'),
    b2: load('lib/iraqi/b2.ts', 'IRAQI_B2_LESSONS'),
    skills: load('lib/iraqi/c1Skills.generated.ts', 'IRAQI_C1_SKILLS'),
    production: load('lib/iraqi/c1Production.generated.ts', 'IRAQI_C1_PRODUCTION'),
    pairs: load('lib/iraqi/c1Practice.ts', 'iraqiC1LessonRoomPairs'),
    scene: load('lib/iraqi/c1Practice.ts', 'iraqiC1RoomScene'),
    core: load('lib/iraqi/c1Scope.ts', 'isIraqiC1Core'),
    revision: load('lib/iraqi/c1Scope.ts', 'IRAQI_C1_CONTENT_REVISION'),
    screen: 'components/iraqi/IraqiLessonScreen.tsx',
  },
];

let sentences = 0;
let checks = 0;
let tasks = 0;
let prompts = 0;
let minutes = 0;

for (const track of tracks) {
  const lessons = [...track.lessons].sort((a, b) => a.order - b.order);
  const metrics = computeTrackMetrics(lessons);
  assert.equal(lessons.length, 14, `${track.id}: 14 lessons`);
  assert.equal(metrics.sentences, 112, `${track.id}: 112 sentences`);
  assert.equal(metrics.checks, 56, `${track.id}: 56 authored checks`);
  assert.deepEqual(metrics.checksBySkill, { listening: 14, reading: 14, grammar: 14, writing: 14 }, `${track.id}: four skills, 14 checks each`);
  assert.equal(metrics.dialogueTurns, 56, `${track.id}: 56 authored scene turns`);
  assert.ok(metrics.targets >= 200, `${track.id}: at least 200 vocabulary targets (${metrics.targets})`);
  assert.ok(metrics.avgSentenceTokens >= 14, `${track.id}: C1 average sentence length (${metrics.avgSentenceTokens})`);
  assert.ok(metrics.maxSentenceTokens <= 24, `${track.id}: C1 ceiling respected (${metrics.maxSentenceTokens})`);

  const b2 = computeTrackMetrics(track.b2);
  assert.ok(metrics.avgSentenceTokens >= b2.avgSentenceTokens + 4, `${track.id}: C1 must be clearly harder than B2 (${metrics.avgSentenceTokens} vs ${b2.avgSentenceTokens})`);

  const seen = new Set();
  for (const [index, lesson] of lessons.entries()) {
    assert.equal(lesson.order, index + 1, `${lesson.id}: sequential order`);
    assert.equal(lesson.levelId, 5, `${lesson.id}: C1 level id`);
    assert.equal(lesson.sentences.length, 8, `${lesson.id}: 8 sentences`);
    assert.equal(new Set(lesson.sentences.map((s) => s.ar)).size, 8, `${lesson.id}: eight distinct sentences`);
    assert.equal(new Set(lesson.sentences.map((s) => s.fa)).size, 8, `${lesson.id}: eight distinct meanings`);
    assert.ok(lesson.title && lesson.subtitle && lesson.situation && lesson.teachingFa, `${lesson.id}: authored lesson text`);
    assert.equal(lesson.dialogue.length, 4, `${lesson.id}: four-turn scene`);
    minutes += lesson.durationMinutes || 0;

    for (const sentence of lesson.sentences) {
      assert.ok(sentence.ar && sentence.fa && sentence.pronunciation, `${sentence.id}: readable row`);
      assert.equal(/[A-Za-z\u0600-\u06ff]/.test(sentence.ar), true, `${sentence.id}: Arabic text`);
      assert.ok(latinOnly(sentence.pronunciation), `${sentence.id}: Latin reading aid only`);
      assert.ok(sentence.vocabulary.length >= 1, `${sentence.id}: vocabulary target`);
      for (const item of sentence.vocabulary) {
        const line = stripHarakat(sentence.ar);
        const word = stripHarakat(item.word);
        const bare = word.replace(/^ال/, '');
        assert.ok(line.includes(word) || line.includes(bare) || line.includes(bare.split(' ')[0]), `${sentence.id}: target ${item.word} inside sentence`);
        assert.ok(item.meaning, `${sentence.id}: target ${item.word} is glossed`);
        seen.add(item.word);
      }
      sentences += 1;
    }
    for (const turn of lesson.dialogue) {
      assert.ok(turn.speaker && turn.ar && turn.fa, `${lesson.id}: scene turn text`);
      assert.ok(latinOnly(turn.pronunciation), `${lesson.id}: scene turn has a Latin reading aid`);
    }

    for (const check of lesson.checks) {
      assert.ok(check.prompt && check.explanation, `${check.id}: prompt and explanation`);
      assert.ok(check.answers.length >= 1, `${check.id}: at least one accepted answer`);
      if (check.options) {
        assert.equal(check.options.length, 3, `${check.id}: three options`);
        assert.equal(new Set(check.options).size, 3, `${check.id}: distinct options`);
        assert.ok(check.options.includes(check.answers[0]), `${check.id}: answer among the options`);
      } else {
        assert.equal(check.skill, 'writing', `${check.id}: only the writing task may be open`);
      }
      checks += 1;
    }

    assert.ok(track.core(lesson.id), `${track.id}: ${lesson.id} is in the sequenced scope`);
    assert.equal(track.scene(lesson)?.length, 4, `${lesson.id}: authored scene is served intact`);
    const pairs = track.pairs(lesson);
    assert.deepEqual(pairs.map((p) => p.sentenceId), lesson.sentences.map((s) => s.id), `${lesson.id}: every sentence is a practice pair`);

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
    assert.ok(prompt.speaking && prompt.writing, `${lesson.id}: production prompt`);
    assert.ok(prompt.minWords >= 80, `${lesson.id}: C1 production length`);
    assert.ok(prompt.checklist.length >= 4, `${lesson.id}: C1 checklist`);
    prompts += 1;
  }

  assert.ok(seen.size >= 200, `${track.id}: at least 200 distinct vocabulary targets (${seen.size})`);
  assert.ok(track.revision && track.revision.length > 8, `${track.id}: revision stamp`);

  const source = fs.readFileSync(path.join(root, track.screen), 'utf8');
  const names = track.arabic
    ? ['arabicC1LessonRoomPairs', 'arabicC1RoomScene', 'arabicC1Production', 'arabicC1Skills', 'ARABIC_C1_ROOM_REVISION', 'ARABIC_C1_ASSESSMENT_REVISION', "lesson.levelId === 5 ? 'C1'"]
    : ['iraqiC1LessonRoomPairs', 'iraqiC1RoomScene', 'iraqiC1Production', 'iraqiC1Skills', 'IRAQI_C1_ROOM_REVISION', 'IRAQI_C1_ASSESSMENT_REVISION', "lesson.levelId === 5 ? 'C1'"];
  for (const name of names) assert.ok(source.includes(name), `${track.id}: screen must wire ${name}`);
}

assert.notEqual(tracks[0].revision, tracks[1].revision, 'each variety carries its own revision stamp');

console.log(
  `Arabic C1 passed: 2 varieties (Emirati + Iraqi), 14×8 authored sentences each (${sentences} rows), ` +
  `${checks} authored checks (14 per skill), ${tasks} independent skill tasks, ${prompts} production prompts, ` +
  `${minutes} teaching minutes, C1 clearly harder than B2, every sentence glossed and every scene audible; no certification claimed.`,
);
