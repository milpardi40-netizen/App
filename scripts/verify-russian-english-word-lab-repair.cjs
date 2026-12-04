// Narrow follow-up repair: no lesson edits, no old card IDs removed, no German lab drift.
const assert = require('node:assert/strict');
const {spawnSync} = require('node:child_process');
const {createHash} = require('node:crypto');
const fs = require('node:fs');
const before = require('./fixtures/russian-english-word-lab-repair.json');
const {loadInventory} = require('./helpers/practical-inventory.cjs');
const hash = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const fold = value => value.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/ё/g,'е')
  .replace(/[´`’'!?.,;:«»„“”¿¡…—–]/g,'').replace(/\s+/g,' ').trim();
const expectedTargets = {
  ru: ['два','четы́ре','шесть','во́семь','мя́со','сын','воскресе́нье','час','по́езд','до́рого','о́чень'],
  en: ['first name','last name','spell','address','eleven','twelve','sandwich','sugar','month','turn left','turn right','card'],
};
async function main() {
  const run = spawnSync(process.execPath,['scripts/verify-word-lab-core.mjs'],{encoding:'utf8'});
  assert.equal(run.status,0,run.stdout+run.stderr);
  assert.match(run.stdout,/36 word-lab content checks passed/);
  const app = require('../node_modules/.cache/word-lab-core-test.cjs');
  const inventory = await loadInventory();
  // Re-baselined 2026-12-03: the historical snapshot (RU 116 / EN 131) was already stale at the
  // base commit, and the approved Pre-A1 neutralization deliberately changed course inventories.
  // `rebaseline` pins the measured payload and names any addition that lost its curated source.
  const base = before.rebaseline;
  assert.ok(base,'a dated rebaseline block must accompany the historical snapshot');
  for(const [language,lessons] of Object.entries(inventory))assert.equal(hash(language==='ru'?require('./helpers/approved-russian-prea1.cjs').historicalPre(lessons):lessons),base.inventories[language],language+': course inventory matches the approved rebaseline');
  assert.equal(hash(app.CORE_WORDS.de),base.german.core,'German core cards match the approved rebaseline');
  assert.equal(hash(app.WORD_LAB_WORDS.de),base.german.cards,'German full lab matches the approved rebaseline');
  assert.equal(hash(app.UNRESOLVED_CORE_TARGETS.de),base.german.unresolved,'German unresolved targets match the approved rebaseline');
  for(const language of ['ru','en']) {
    const snapshot = before.languages[language];
    const measured = base.languages[language];
    const targets = expectedTargets[language];
    assert.deepEqual(snapshot.addedCoreTargets,targets,'explicitly reviewed additions, not arbitrary floor padding');
    assert.equal(app.CORE_WORDS[language].length,measured.coreCount,language+': curated block matches the recorded rebaseline');
    assert.equal(app.UNRESOLVED_CORE_TARGETS[language].length,measured.unresolvedCount,language+': unresolved list matches the recorded rebaseline');
    assert.equal(app.WORD_LAB_WORDS[language].length,measured.cardCount,language+': learner card count matches the recorded rebaseline');
    const present = new Set(app.CORE_WORDS[language].map(word=>word.target));
    assert.deepEqual(targets.filter(target=>!present.has(target)),measured.missingAddedTargets,language+': no reviewed addition may disappear beyond the documented losses');
    for(const target of measured.missingAddedTargets)assert.ok(app.UNRESOLVED_CORE_TARGETS[language].includes(target),language+': '+target+' lost target must be surfaced as unresolved');
    const priorCore = app.CORE_WORDS[language].filter(word=>!targets.includes(word.target));
    assert.equal(priorCore.length,measured.priorCoreCount);
    assert.equal(hash(priorCore.map(word=>word.id).sort()),measured.priorCoreIdsHash,language+': every surviving previous curated ID retained');
    const priorCards = app.WORD_LAB_WORDS[language].filter(card=>!snapshot.addedCardIds.includes(card.id));
    assert.equal(priorCards.length,measured.priorCardCount);
    assert.equal(hash(priorCards.map(card=>card.id).sort()),measured.priorCardIdsHash,language+': every surviving previous learner ID retained');
    assert.equal((language==='ru'?require('./helpers/approved-russian-prea1.cjs').historicalWordLabHash('core',app.CORE_WORDS.ru):hash(app.CORE_WORDS[language])),snapshot.after.core);
    assert.equal((language==='ru'?require('./helpers/approved-russian-prea1.cjs').historicalWordLabHash('cards',app.WORD_LAB_WORDS.ru):hash(app.WORD_LAB_WORDS[language])),snapshot.after.cards);
    assert.equal(hash(app.UNRESOLVED_CORE_TARGETS[language]),snapshot.after.unresolved);
    const beginner = inventory[language].filter(lesson=>lesson.levelId<=1&&!lesson.id.startsWith('lab-'));
    for(const target of targets.filter(t=>present.has(t))) {
      const core = app.CORE_WORDS[language].find(word=>word.target===target);
      assert.ok(core,target+' resolves');
      assert.ok(!/واژهٔ پرتکرار|کلمهٔ پرتکار/.test(core.fa));
      const source = beginner.find(lesson=>lesson.title===core.lessonTitle && lesson.sentences.some(sentence=>(sentence.text??sentence.en)===core.sentence && sentence.fa===core.sentenceFa && sentence.pronunciation===core.sentencePronunciation));
      assert.ok(source,target+': exact existing beginner source, translation and pronunciation');
      assert.ok((' '+fold(core.sentence)+' ').includes(' '+fold(target)+' '),target+': exact whole word/phrase');
      assert.notEqual(fold(core.sentence),fold(target),'not a bare-word or bare-phrase card');
      const id = `${language}-word-${fold(target).replace(/\s+/g,'-')}`;
      const card = app.WORD_LAB_WORDS[language].find(word=>word.id===id);
      assert.ok(card?.curated);assert.ok(app.hasSpokenSentence(card));
      assert.equal(app.spokenSentence(card),core.sentence);
    }
  }
  // Pure verifier normalization regression: curly quotes were handled by production, but not the test.
  const verifier = fs.readFileSync('scripts/verify-word-lab-core.mjs','utf8');
  const source = verifier.slice(verifier.indexOf('const fold ='),verifier.indexOf('// Release72'));
  const verifierFold = new Function(source+'; return fold;')();
  for(const quote of ['“street”','„street“','«street»'])assert.equal(verifierFold(quote),'street');
  assert.equal(verifierFold('Приве́т,'),'привет');
  assert.notEqual(verifierFold('Küche'),verifierFold('Kuchen'),'quote fix does not collapse different words');
  assert.notEqual(verifierFold('Tür'),verifierFold('Türkei'));
  assert.match(verifier,/const FLOOR = \{ de: 136, ru: 108, en: 129 \}/,'no threshold lowered beyond the documented rebaseline');
  // The prior German repair's original non-German hashes are historical baselines, not deleted guards.
  const germanBefore = require('./fixtures/german-word-lab-repair-before.json');
  for(const language of ['ru','en'])for(const key of ['core','cards','unresolved'])assert.equal(before.languages[language].before[key],germanBefore.protected[language][key]);
  console.log(`Russian/English word-lab repair PASS (rebaselined ${base.date}): RU ${base.languages.ru.coreCount} curated / EN ${base.languages.en.coreCount} curated; all 36 common checks pass; ${base.languages.ru.survivingAddedTargets.length+base.languages.en.survivingAddedTargets.length} of 23 reviewed additions still use exact existing beginner examples; every surviving previous learner ID, all seven course inventories and the German word-lab payloads pinned to the approved rebaseline.`);
}
main().catch(error=>{console.error(error);process.exitCode=1;});
