#!/usr/bin/env node
const assert = require('node:assert/strict');
const fs = require('node:fs');
const api = require('./helpers/load-russian-travel.cjs')();
const lessons = api.TRAVEL_LESSONS;
const now = Date.UTC(2026,10,26);
let checks = 0;
const check=(value,message)=>{assert.ok(value,message);checks++;};
(async()=>{
  check(lessons.length===63,'63 independently authored lessons');
  check(new Set(lessons.map(l=>l.id)).size===63,'stable unique independent IDs');
  check(new Set(lessons.map(l=>l.section)).size===12,'all ten chapters, preliminaries and guide have topical routes');
  check(lessons.reduce((s,l)=>s+l.phrases.length,0)===320,'phrase entries not unique vocabulary count');
  const source=fs.readFileSync('lib/russianTravel/content.ts','utf8');
  const raw=source.split('const source = `')[1].split('`;')[0].trim().split('\n');
  raw.forEach((line,i)=>check([9,10].includes(line.split('~').length),`DSL row shape ${i}`));
  const ids=new Set();
  for (const l of lessons) {
    check(l.id.startsWith('rt-')&&!ids.has(l.id),'stable separate IDs'); ids.add(l.id);
    check(l.sourcePages.length && l.sourcePages.every(p=>api.TRAVEL_PAGE_LINKS[p]?.includes(l.id)), 'precise cross-checked printed source pages');
    check(l.pages.every(Number.isInteger)&&l.pages[0]<=l.pages[1]&&l.pages[0]>=11&&l.pages[1]<=240,'printed page range');
    check(l.title&&l.situation&&l.note&&l.prompt,'authored scaffold');
    check(l.phrases.length>=4&&l.dialogue.length===2,'vocabulary + two-turn conversation');
    check(Number.isInteger(l.answer)&&l.answer>=0&&l.answer<l.phrases.length,'answer points to real choice');
    check(new Set(l.phrases.map(p=>p.ru)).size===l.phrases.length,'unambiguous RU choices');
    check(new Set(l.phrases.map(p=>p.fa)).size===l.phrases.length,'unambiguous FA choices');
    for(const p of [...l.phrases,...l.dialogue]) {
      check(/\p{Script=Cyrillic}/u.test(p.ru)&&!/[\p{Script=Arabic}\p{Script=Latin}~=]/u.test(p.ru),'clean Cyrillic speech input');
      check(/\p{Script=Arabic}/u.test(p.fa)&&p.fa.trim()===p.fa,'Persian meaning');
      check(!/[\[\]()/]/.test(p.ru),'no alternatives/brackets sent to speech');
    }
    let progress=api.emptyTravelProgress();
    progress=api.restartTravelLesson(progress,l.id);
    check(!api.travelCanFinish(l.id,progress.lessons[l.id]),'cannot complete a fresh lesson');
    assert.throws(()=>api.finishTravelLesson(progress,l.id,now)); checks++;
    const answers=api.travelQuizAnswers(l.id);
    progress.lessons[l.id]={...progress.lessons[l.id],stage:4,answers,recalled:false};
    assert.throws(()=>api.finishTravelLesson(progress,l.id,now)); checks++;
    progress.lessons[l.id].recalled=true;
    progress=api.finishTravelLesson(progress,l.id,now);
    check(progress.lessons[l.id].dueAt===now+86400000,'first review tomorrow');
    check(JSON.stringify(api.parseTravelProgress(JSON.stringify(progress)))===JSON.stringify(progress),'session roundtrip');
    const restarted=api.restartTravelLesson(progress,l.id);
    check(restarted.lessons[l.id].stage===0&&!restarted.lessons[l.id].recalled&&restarted.lessons[l.id].answers.every(a=>a===null),'restart clears assessment, not history');
    check(restarted.lessons[l.id].completedAt===now&&restarted.lessons[l.id].dueAt===now+86400000,'restart retains completed history');
  }
  check(api.TRAVEL_ALPHABET.split(' ').length===33,'all 33 uppercase/lowercase pairs');
  check(api.travelSearch('داروخانه').some(l=>l.id==='rt-pharmacy'),'Persian reference search');
  check(api.travelSearch('اپتكا').length===0,'no accidental transliteration promise');
  check(api.travelSearch('СПАСИБО').length>0,'case-insensitive Russian');
  check(api.travelSearch('كيف').some(l=>l.id==='rt-location'),'Arabic/Persian letter normalization');
  check(api.travelSearch('небо',1).every(l=>l.section===1),'topic filter');
  check(api.travelSearch('not-a-phrase').length===0,'empty search result');
  const invalids=[{},[],{schema:2,revision:1,lessons:{}},{schema:1,revision:99,lessons:{}},{schema:1,revision:1,lessons:[]}];
  for(const bad of invalids){assert.throws(()=>api.parseTravelProgress(JSON.stringify(bad)));checks++;}
  const id=lessons[0].id;
  const base=api.newTravelSession();
  for(const patch of [{stage:-1},{stage:5},{stage:1.5},{answers:[]},{answers:[99,null]},{recalled:'yes'},{reviews:-1},{reviews:100001},{completedAt:now},{dueAt:now},{completedAt:now,dueAt:now,reviews:1}]) {
    assert.throws(()=>api.parseTravelProgress(JSON.stringify({schema:1,revision:1,lessons:{[id]:{...base,...patch}}})));checks++;
  }
  assert.throws(()=>api.parseTravelProgress('{broken'));checks++;
  const data=new Map([['russianCourseProgress','unchanged'],['other:course','unchanged']]);
  const writes=[];let fail=false;
  const store=api.createTravelStore({async getItem(k){return data.get(k)??null;},async setItem(k,v){if(fail)throw Error('disk full');writes.push(k);data.set(k,v);}});
  let p=await store.read();p=api.restartTravelLesson(p,id);
  await store.save(p);check((await store.read()).lessons[id].stage===0,'store roundtrip');
  fail=true;await assert.rejects(store.save(api.emptyTravelProgress()));checks++;
  check((await store.read()).lessons[id].stage===0,'failed write leaves old progress');
  fail=false;await store.save(p);check(writes.every(k=>k===api.TRAVEL_STORAGE_KEY),'all writes isolated');
  check(data.get('russianCourseProgress')==='unchanged'&&data.get('other:course')==='unchanged','existing course keys untouched');
  const sessions=Array.from({length:5},(_,i)=>({...p,lessons:{...p.lessons,[id]:{...base,stage:i}}}));
  await Promise.all(sessions.map(s=>store.save(s)));check((await store.read()).lessons[id].stage===4,'serialized writes do not reorder');
  let schedule=api.restartTravelLesson(api.emptyTravelProgress(),id);
  for(const [i,days]of [1,3,7,14,30,30].entries()) {
    schedule.lessons[id]={...schedule.lessons[id],stage:4,answers:api.travelQuizAnswers(id),recalled:true};
    schedule=api.finishTravelLesson(schedule,id,now+i*1000);
    check(schedule.lessons[id].dueAt===now+i*1000+days*86400000,'review spacing by attempts');
  }
  const coverage=JSON.parse(fs.readFileSync('reports/russian-travel/teaching-coverage.json','utf8'));
  check(coverage.mappings.length===2614&&new Set(coverage.mappings.map(m=>m.pdf_page)).size===221,'every body review record has page-topic route');
  check(coverage.mappings.every(m=>m.topic_lesson_ids.every(id=>lessons.find(l=>l.id===id).sourcePages.includes(m.printed_page))), 'no broad guessed page-range assignment');
  check(coverage.mappings.every(m=>m.topic_lesson_ids.length&&m.topic_lesson_ids.every(id=>ids.has(id))&&!m.source_reproduced_in_app&&!m.individual_item_teaching_verified),'honest non-verbatim coverage');
  check(coverage.mappings.filter(m=>m.disposition==='historical_claim_held_no_current_advice').length===55,'all guide claims held');
  check(coverage.mappings.filter(m=>m.disposition==='fragment_excluded_standard_word_independently_authored').length===1,'fragment not falsely certified');
  const screen=fs.readFileSync('features/russianTravel/TravelScreen.tsx','utf8');
  check(screen.includes('isLanguageEnabled(\'ru\')'),'six-language scope respected');
  check(screen.includes("narrationRate('ru-RU', slow ? 'slow' : 'listen')"),'shared narration pace');
  check(!/supabase|fetch\(|completeSentenceLesson|completeLesson\(|recordStudyDay|personalLearningSync|expo-speech/.test(screen),'no course mutation, cloud or bypassed speech engine');
  const homeDiff=require('node:child_process').execFileSync('git',['diff','--','components/RussianHome.tsx'],{encoding:'utf8'});
  // The travel entry may only be added, never take existing UI away. The one authorised subtraction
  // is the «واژه‌های شاخص» quick action (and its now-unused icon), removed on request together with
  // the Russian vocabulary page itself.
  const authorisedRemoval=line=>line.includes("'/learn/ru/vocabulary'")||/^-\s*Sparkles,\s*$/.test(line);
  check(!homeDiff.split('\n').some(line=>line.startsWith('-')&&!line.startsWith('---')&&!authorisedRemoval(line)),'home only gains entry, loses no existing UI');
  const summary={date:'2026-11-26',checks,lessons:63,phraseEntries:320,scope:'Data/state/metadata coverage/isolation tests. Not an expert pronunciation review or native device test.'};
  fs.writeFileSync('reports/russian-travel/implementation-tests.json',JSON.stringify(summary,null,2)+'\n');
  console.log(`PASS: ${checks} travel content/state/isolation checks; 63 lessons, 320 phrase entries.`);
})().catch(e=>{console.error(e);process.exitCode=1;});
