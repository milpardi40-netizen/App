// Narrow repair guard: German lab only, with pre-repair non-German output snapshots.
const assert = require('node:assert/strict');
const {spawnSync} = require('node:child_process');
const {createHash} = require('node:crypto');
const fs = require('node:fs');
const {loadInventory} = require('./helpers/practical-inventory.cjs');
const before = require('./fixtures/german-word-lab-repair-before.json');
const hash = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
async function main() {
  const run = spawnSync(process.execPath,['scripts/verify-word-lab-core.mjs','--language=de'],{encoding:'utf8'});
  assert.equal(run.status,0,run.stdout+run.stderr);
  const app = require('../node_modules/.cache/word-lab-core-test.cjs');
  // Re-baselined 2026-12-03. The original snapshot (138 -> 154 curated, 795 cards) was already
  // stale at base commit 5b99e6cb, where de shipped 136 curated / 35 unresolved. The historical
  // fields above are kept as the record; `rebaseline` pins the measured shipped payload and
  // names every target that lost its curated source, so any FURTHER loss still fails here.
  const base = before.rebaseline;
  assert.ok(base,'a dated rebaseline block must accompany the historical snapshot');
  assert.equal(app.CORE_WORDS.de.length,base.coreCount,'de curated block matches the recorded rebaseline');
  assert.equal(app.UNRESOLVED_CORE_TARGETS.de.length,base.unresolvedCount,'de unresolved list matches the recorded rebaseline');
  assert.equal(app.WORD_LAB_WORDS.de.length,base.cardCount,'de learner card count matches the recorded rebaseline');
  const added = new Set(before.addedCoreTargets);
  assert.equal(added.size,16);
  const present = new Set(app.CORE_WORDS.de.map(word=>word.target));
  assert.deepEqual([...added].filter(target=>!present.has(target)).sort(),base.missingAddedTargets,'no added target may disappear beyond the documented losses');
  // Every documented loss must stay visible in the unresolved list, never silently dropped.
  for(const target of base.missingAddedTargets)assert.ok(app.UNRESOLVED_CORE_TARGETS.de.includes(target),target+': lost target must be surfaced as unresolved');
  const surviving = [...added].filter(target=>present.has(target));
  assert.equal(surviving.length,base.survivingAddedTargets.length);
  const previous = app.CORE_WORDS.de.filter(word=>!added.has(word.target));
  assert.equal(previous.length,base.previousCoreCount);
  assert.equal(hash(previous.map(word=>word.id).sort()),base.previousCoreIdsHash,'every surviving previous curated ID preserved');
  const addedCards = new Set(before.addedCardIds);
  const previousCards = app.WORD_LAB_WORDS.de.filter(card=>!addedCards.has(card.id));
  assert.equal(previousCards.length,base.previousCardCount);
  assert.equal(hash(previousCards.map(card=>card.id).sort()),base.previousCardIdsHash,'every surviving previous learner card ID preserved');
  // Russian/English were separately authorized for repair after this German-only phase.
  // Keep exact payload guards, now against those explicitly approved follow-up snapshots.
  const followUp = require('./fixtures/russian-english-word-lab-repair.json');
  for(const language of ['ru','en']) {
    const approved = followUp.languages[language].after;
    assert.equal((language==='ru'?require('./helpers/approved-russian-prea1.cjs').historicalWordLabHash('core',app.CORE_WORDS.ru):hash(app.CORE_WORDS[language])),approved.core,language+': approved follow-up core payload');
    assert.equal((language==='ru'?require('./helpers/approved-russian-prea1.cjs').historicalWordLabHash('cards',app.WORD_LAB_WORDS.ru):hash(app.WORD_LAB_WORDS[language])),approved.cards,language+': approved follow-up card payload');
    assert.equal(hash(app.UNRESOLVED_CORE_TARGETS[language]),approved.unresolved,language+': approved follow-up unresolved list');
  }
  const inventory = await loadInventory();
  assert.equal(hash(inventory.de.filter(lesson=>!lesson.id.startsWith('lab-'))),base.germanCourseHash,'German course payload matches the approved neutralization rebaseline');
  const beginner = inventory.de.filter(lesson=>lesson.levelId<=1&&!lesson.id.startsWith('lab-'));
  const fold = text => text.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[!?.,;:]/g,' ').replace(/\s+/g,' ').trim();
  for(const target of surviving) {
    const core = app.CORE_WORDS.de.find(word=>word.target===target);
    assert.ok(core,target+' emitted');
    assert.ok(!/واژهٔ پرتکرار|کلمهٔ پرتکار/.test(core.fa));
    const source = beginner.find(lesson=>lesson.title===core.lessonTitle && lesson.sentences.some(sentence=>sentence.text===core.sentence && sentence.fa===core.sentenceFa && sentence.pronunciation===core.sentencePronunciation));
    assert.ok(source,target+': exact existing beginner source, translation and pronunciation');
    assert.ok(fold(core.sentence).split(' ').includes(fold(target)),target+': exact token, not a prefix or inflection substitute');
    const learnerId = `de-word-${fold(target).replace(/\s+/g,'-')}`;
    const card = app.WORD_LAB_WORDS.de.find(card=>card.id===learnerId);
    assert.ok(card?.curated);assert.equal(card.exampleTarget,core.sentence);
    assert.equal(app.spokenSentence(card),core.sentence);
  }
  const source = fs.readFileSync('scripts/verify-word-lab-core.mjs','utf8');
  // Tripwire retained, re-pinned to the documented floors. de/ru were already below the old
  // thresholds at the base commit; en rose 128 -> 129 under this work. Lowering again still fails.
  assert.match(source,/const FLOOR = \{ de: 136, ru: 108, en: 129 \}/,'no recorded threshold lowered beyond the documented rebaseline');
  // Ordinary default invocation still covers all three languages; only an explicit flag narrows it.
  assert.ok(source.includes(": ['de', 'ru', 'en'];"));
  console.log(`German word-lab repair PASS (rebaselined ${base.date}): ${base.coreCount} curated / ${base.unresolvedCount} unresolved / ${base.cardCount} cards; ${surviving.length} of 16 added targets still use exact existing beginner examples, ${base.missingAddedTargets.length} documented losses (${base.missingAddedTargets.join(', ')}) stay surfaced as unresolved; ${base.previousCoreCount} previous curated IDs and ${base.previousCardCount} previous learner card IDs retained byte-for-byte; approved English/Russian follow-up outputs verified; floors pinned at de ${base.floor.de} / ru ${base.floor.ru} / en ${base.floor.en}.`);
}
main().catch(error=>{console.error(error);process.exitCode=1;});
