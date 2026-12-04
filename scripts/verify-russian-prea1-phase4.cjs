// Russian Pre-A1 phase 4: the approved de-duplication (reports/RU-PREA1-REPLACEMENT-PROPOSAL-FA.md).
// 73 repeated word slots + 4 repeated multi-word sentences + 9 repeated dialogue lines were replaced
// with new same-topic Pre-A1 content; every first occurrence is kept. Structure is frozen: 31 lessons,
// 252 sentences, all lesson/sentence IDs, titles and per-lesson counts. Word-track banks must hold 182
// unique words with zero cross-lesson re-teaching. The exact approved payload is pinned by the phase-4
// fixture; restoring its deltas reproduces the phase-3 approved hash, so historical guards stay intact.
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const esbuild = require('esbuild');
const helper = require('./helpers/approved-russian-prea1.cjs');
const approved = require('./fixtures/russian-prea1-phase4-dedup-approved.json');
const phase3 = require('./fixtures/russian-prea1-phase3-approved.json');
const digest = x => createHash('sha256').update(JSON.stringify(x)).digest('hex');
const fold = t => String(t).toLowerCase().replace(/\u0301/g, '').replace(/ё/g, 'е').replace(/[^\p{L}\p{N}-]/gu, '').trim();
const mockPlugin = { name: 'content-only', setup(b) {
  b.onResolve({ filter: /createCourseProgressStore$|starterSessions$/ }, a => ({ path: a.path, namespace: 'mock' }));
  b.onLoad({ filter: /.*/, namespace: 'mock' }, a => ({ contents: a.path.endsWith('starterSessions') ? 'export const createStarterSessions=()=>({});' : 'export const createCourseProgressStore=()=>({});' }));
} };
async function load() {
  const built = await esbuild.build({ stdin: { contents: "export { RUSSIAN_LESSONS } from './lib/languages/russian'; export { isRussianWordTrack } from './lib/languages/russianPreA1Practical';", resolveDir: process.cwd() }, bundle: true, platform: 'node', format: 'cjs', write: false, plugins: [mockPlugin] });
  const mod = { exports: {} }; new Function('module', 'exports', built.outputFiles[0].text)(mod, mod.exports);
  return mod.exports;
}
(async () => {
  const api = await load();
  const pre = api.RUSSIAN_LESSONS.filter(l => l.id.startsWith('ru-pre-'));
  const isWT = api.isRussianWordTrack;

  // 1) Exact approved payload, and restoring it reproduces the phase-3 approved hash.
  assert.equal(digest(pre), approved.preHash, 'exact approved de-dup payload');
  const restored = helper.dedupPre(pre);
  assert.equal(digest(restored), phase3.preHash, 'restoring de-dup deltas reproduces the phase-3 approved payload');
  assert.equal(approved.contexts.length, 23, '23 lessons carry approved de-dup deltas');

  // 2) Frozen structure: IDs, titles, per-lesson counts and sentence IDs match the pre-dedup baseline.
  assert.equal(pre.length, 31); assert.equal(pre.flatMap(l => l.sentences).length, 252);
  const beforeById = new Map(approved.contexts.map(d => [d.id, d.before]));
  for (const l of pre) {
    const b = beforeById.get(l.id);
    if (!b) continue;
    assert.equal(l.title, b.title, `${l.id}: title unchanged`);
    assert.equal(l.sentences.length, b.sentences.length, `${l.id}: sentence count unchanged`);
    assert.deepEqual(l.sentences.map(s => s.id), b.sentences.map(s => s.id), `${l.id}: sentence IDs unchanged`);
  }

  // 3) Word-track banks: 182 unique words, zero cross-lesson re-teaching.
  const seen = new Set(); let unique = 0; const cross = [];
  for (const l of pre.filter(l => isWT(l.id))) {
    const bank = new Set();
    for (const s of l.sentences) for (const e of s.vocabulary) {
      const k = fold(e.word); if (bank.has(k)) continue; bank.add(k);
      if (seen.has(k)) cross.push(`${l.id}:${e.word}`); else { seen.add(k); unique++; }
    }
  }
  assert.equal(unique, 182, '182 unique word-track words');
  assert.deepEqual(cross, [], 'zero cross-lesson word-track repeats');

  // 4) Exactly 73 new word slots entered the banks across the changed word-track lessons.
  let added = 0;
  for (const d of approved.contexts) {
    if (!isWT(d.id)) continue;
    const oldBank = new Set(d.before.sentences.flatMap(s => s.vocabulary.map(e => fold(e.word))));
    for (const s of d.after.sentences) for (const e of s.vocabulary) if (!oldBank.has(fold(e.word))) added++;
  }
  assert.equal(added, 73, '73 new word slots replaced the repeated ones');

  // 5) The four repeated multi-word sentences were swapped; first occurrences stay.
  const text = (id, i) => pre.find(l => l.id === id).sentences[i].text;
  assert.equal(text('ru-pre-14-polite-phrases', 0), 'Спаси́бо! Не́ за что.');
  assert.equal(text('ru-pre-14-polite-phrases', 5), 'Спаси́бо, не на́до.');
  assert.equal(text('ru-pre-14-polite-phrases', 7), 'До свида́ния!');
  assert.equal(text('ru-pre-24-conv-greeting-intro', 7), 'До встре́чи!');
  assert.ok(pre.find(l => l.id === 'ru-pre-01-hello').sentences.some(s => s.text === 'Спаси́бо. Пожа́луйста.'), 'lesson 1 keeps the first thank-you');
  assert.ok(pre.find(l => l.id === 'ru-pre-13-greeting-name-phrases').sentences.some(s => s.text === 'Пока́! Уви́димся!'), 'lesson 13 keeps the first goodbye');

  // 6) The nine repeated dialogue lines were swapped in their lessons.
  const dlg = id => pre.find(l => l.id === id).dialogue.map(d => d.text);
  assert.ok(dlg('ru-pre-18-sentences-verbs').includes('Благодарю́!'));
  assert.ok(dlg('ru-pre-26-conv-objects').includes('Большо́е спаси́бо!'));
  assert.ok(dlg('ru-pre-27-conv-food-shopping').includes('Спаси́бо, о́чень вку́сно!'));
  assert.ok(dlg('ru-pre-14-polite-phrases').includes('Чай и́ли сок?'));
  assert.ok(dlg('ru-pre-22-daily-likes-needs-wants').includes('Ка́ша, ры́ба.'));
  assert.ok(dlg('ru-pre-31-more-descriptions').includes('Ора́нжевый, ро́зовый.'));
  assert.ok(dlg('ru-pre-31-more-descriptions').includes('Се́рый, кори́чневый.'));
  assert.ok(dlg('ru-pre-28-conv-classroom').includes('Извини́те, повтори́те ещё раз, пожа́луйста.'));
  assert.ok(dlg('ru-pre-25-conv-family-home').includes('Э́то ваш дом?'));

  console.log('Russian Pre-A1 phase 4 PASS: exact approved de-dup payload, 31/252 frozen structure, 182 unique word-track words with zero cross-lesson repeats, 73 new word slots, 4 sentence swaps and 9 dialogue swaps; restoring deltas reproduces the phase-3 approved hash.');
})().catch(e => { console.error(e); process.exitCode = 1; });
