// Audio policy gate: the Arabic courses play device speech synthesis only, and the text we hand to
// the engine is speech-safe. Standard: docs/ARABIC-AUDIO-POLICY-FA.md
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execSync } = require('node:child_process');
const { buildSync } = require('esbuild');

const root = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

function load(entry, name) {
  const bundle = buildSync({ entryPoints: [path.join(root, entry)], bundle: true, format: 'cjs', platform: 'node', write: false, logLevel: 'silent' });
  const mod = { exports: {} };
  new Function('module', 'exports', 'require', bundle.outputFiles[0].text)(mod, mod.exports, () => ({}));
  return mod.exports[name];
}

// --- 1. Both varieties speak through the device engine with their own locale tag.
const arabicSpeech = read('lib/arabic/speech.ts');
const iraqiSpeech = read('lib/iraqi/speech.ts');
assert.ok(/ARABIC_SPEECH_LOCALE = 'ar-AE'/.test(arabicSpeech), 'Emirati speech must declare the ar-AE locale');
assert.ok(/IRAQI_SPEECH_LOCALE = 'ar-IQ'/.test(iraqiSpeech), 'Iraqi speech must declare the ar-IQ locale');
for (const [name, source] of [['Emirati', arabicSpeech], ['Iraqi', iraqiSpeech]]) {
  assert.ok(source.includes('speechTagFor('), `${name}: the locale must pass through speechTagFor (Android needs the bare tag)`);
  assert.ok(source.includes('ttsSafeText('), `${name}: spoken text must be cleaned by ttsSafeText before it reaches the engine`);
}

// --- 1b. The cleaner itself does what the policy says: it only removes what an engine misreads.
const ttsSafeText = load('lib/arabic/ttsText.ts', 'ttsSafeText');
assert.equal(ttsSafeText('بَيــض'), 'بَيض', 'an elongation kashida inside a word must be collapsed');
assert.equal(ttsSafeText('بـ«غير أن»'), 'بـ«غير أن»', 'a connector kashida before a quote must survive');
assert.equal(ttsSafeText('  مَاء\u200b  وَشَاي  '), 'مَاء وَشَاي', 'controls go, spacing is collapsed, harakat stay');
assert.equal(ttsSafeText('شِحَالَكْ؟'), 'شِحَالَكْ؟', 'harakat and punctuation must never be stripped');
assert.equal(ttsSafeText(''), '');
assert.equal(ttsSafeText(undefined), '');

// --- 2. No recorded pack exists for Arabic, so a device without an Arabic voice simply stays silent
// and the UI says so instead of pretending a native recording is playing.
assert.ok(/language === 'ar' \|\| language === 'iq'/.test(read('lib/content/coreAudio.ts')),
  'coreAudio must keep short-circuiting ar/iq: there is no recorded Arabic pack to load');
for (const dir of ['ar', 'iq']) {
  assert.ok(!fs.existsSync(path.join(root, 'content-packs', dir)), `content-packs/${dir} must not exist: Arabic audio is TTS-only`);
}
const trackedAudio = execSync('git ls-files', { cwd: root, encoding: 'utf8' })
  .split('\n')
  .filter((file) => /\.(mp3|wav|m4a|ogg|aac)$/i.test(file));
for (const file of trackedAudio) {
  assert.ok(!/(^|\/)(ar|iq|arabic|iraqi)(\/|\.|-|_)/i.test(file), `${file}: no Arabic audio binaries in the repo`);
}
assert.ok(trackedAudio.every((file) => !file.startsWith('content-packs/')), 'recorded packs must not be checked in');

// --- 3. The lesson screen tells the learner that the voice is synthesized, not a native speaker.
assert.ok(read('components/arabic/ArabicLessonScreen.tsx').includes('ضبط گویندهٔ بومی نیست'),
  'the Emirati lesson must disclose that the audio is device speech');
assert.ok(read('components/iraqi/IraqiLessonScreen.tsx').includes('ضبط گویندهٔ عراقی نیست'),
  'the Iraqi lesson must disclose that the audio is device speech');

// --- 4. Whatever we hand to the engine is speech-safe: no elongation kashida inside a word, no
// zero-width or bidi controls, no Latin letters in Arabic text, no double spacing, and short enough
// that no engine truncates it.
const tracks = [
  ['ar-prea1', 'lib/arabic/preA1.ts', 'ARABIC_PRE_A1_LESSONS'],
  ['ar-a1', 'lib/arabic/a1.ts', 'ARABIC_A1_LESSONS'],
  ['ar-a2', 'lib/arabic/a2.ts', 'ARABIC_A2_LESSONS'],
  ['ar-b1', 'lib/arabic/b1.ts', 'ARABIC_B1_LESSONS'],
  ['ar-b2', 'lib/arabic/b2.ts', 'ARABIC_B2_LESSONS'],
  ['ar-c1', 'lib/arabic/c1.ts', 'ARABIC_C1_LESSONS'],
  ['iq-prea1', 'lib/iraqi/preA1.ts', 'IRAQI_PRE_A1_LESSONS'],
  ['iq-a1', 'lib/iraqi/a1.ts', 'IRAQI_A1_LESSONS'],
  ['iq-a2', 'lib/iraqi/a2.ts', 'IRAQI_A2_LESSONS'],
  ['iq-b1', 'lib/iraqi/b1.ts', 'IRAQI_B1_LESSONS'],
  ['iq-b2', 'lib/iraqi/b2.ts', 'IRAQI_B2_LESSONS'],
  ['iq-c1', 'lib/iraqi/c1.ts', 'IRAQI_C1_LESSONS'],
];

const ELONGATION = /[\u0621-\u064A]\u0640+[\u0621-\u064A]/;
const CONTROLS = /[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/;
const LATIN = /[A-Za-z]/;
const MAX_LENGTH = 240;
let spoken = 0;
let harakat = 0;

for (const [id, entry, name] of tracks) {
  const lessons = load(entry, name);
  for (const lesson of lessons) {
    const texts = [];
    for (const sentence of lesson.sentences || []) {
      for (const value of [sentence.ar, sentence.arabic, sentence.text]) if (value) texts.push([sentence.id, value]);
      for (const word of sentence.vocabulary || []) if (word.word) texts.push([`${sentence.id}/word`, word.word]);
    }
    for (const turn of lesson.turns || []) {
      for (const value of [turn.ar, turn.arabic, turn.text]) if (value) texts.push([turn.id || lesson.id, value]);
    }
    for (const [where, text] of texts) {
      assert.ok(!ELONGATION.test(text), `${where}: remove the elongation kashida — an engine reads it as an extra vowel (${text})`);
      assert.ok(!CONTROLS.test(text), `${where}: zero-width/bidi control characters must not reach the engine`);
      assert.ok(!LATIN.test(text), `${where}: Latin letters inside Arabic text make the engine switch voice (${text})`);
      assert.ok(text === text.trim() && !/ {2}/.test(text), `${where}: spoken text must be single-spaced and trimmed`);
      assert.ok(text.length <= MAX_LENGTH, `${where}: spoken text over ${MAX_LENGTH} characters may be truncated (${text.length})`);
      assert.ok(!/[\u0640]{2,}/.test(text), `${where}: repeated kashida is decoration, not text`);
      if (/[\u064B-\u0652]/.test(text)) harakat += 1;
      spoken += 1;
    }
  }
}

// --- 5. The standard document exists, keeps the honest claim, and the audit links it.
const doc = read('docs/ARABIC-AUDIO-POLICY-FA.md');
for (const needle of ['TTS', 'گویندهٔ بومی', 'ضبط', 'گواهی']) {
  assert.ok(doc.includes(needle), `the audio policy must discuss «${needle}»`);
}
for (const value of ['۱۲', '۳٬۹۶۰']) assert.ok(doc.includes(value), `the audio policy must cite ${value}`);
assert.ok(read('docs/ARABIC-CEFR-AUDIT-FA.md').includes('ARABIC-AUDIO-POLICY-FA'), 'the audit must link the audio policy');

console.log(
  `Arabic audio policy passed: device TTS only (ar-AE / ar-IQ), no recorded Arabic pack, ` +
  `${spoken} spoken strings (${harakat} vocalised) are engine-safe, and both lesson screens say the voice is synthesized.`,
);
