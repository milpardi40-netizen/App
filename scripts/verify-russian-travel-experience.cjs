// Legacy scene data/state regression only; this is not the active teaching route.
const assert=require('node:assert/strict'),fs=require('node:fs');
const a=require('./helpers/load-russian-travel.cjs')();let checks=0;
assert.deepEqual(a.TRAVEL_EXPERIENCES.map(l=>l.id),a.missionLessonOrder().map(l=>l.id));checks++;
for(const l of a.TRAVEL_EXPERIENCES){
 const original=a.TRAVEL_LESSONS.find(x=>x.id===l.id);
 assert.deepEqual(l.words,original.phrases);assert.deepEqual(l.dialogue,original.dialogue);checks+=2;
 const ru=[...l.words,...l.dialogue].map(w=>w.ru);
 assert.ok(ru.includes(l.challenge.target));assert.equal(l.challenge.options[l.challenge.correct],l.challenge.target);checks+=2;
 for(const t of l.guide){assert.ok(t.correct<t.options.length);if(t.audio)assert.ok(ru.includes(t.audio));checks++;}
 const legacy={...a.newTravelSession(),stage:4,completedAt:1000,dueAt:86401000,reviews:2,mission:a.newMissionSession(),...(l.number<3?{englishTemplate:{...a.newEnglishTravelSession(),stage:4},pilot:a.newPilotSession()}:{} )};
 let p={...a.emptyTravelProgress(),lessons:{[l.id]:legacy,[l.id==='rt-border'?'rt-guide':'rt-border']:a.newTravelSession()}};
 p=a.restartTravelExperience(p,l.id);
 assert.deepEqual({...p.lessons[l.id],experience:undefined},{...legacy,experience:undefined});checks++;
 assert.throws(()=>a.finishTravelExperience(p,l.id,2000));checks++;
 for(const change of [{phase:4},{task:3},{task:1},{phase:2},{phase:3},{answers:[null]},{answers:[99,null,null]},{response:'speech',score:40},{score:Infinity},{score:-1},{response:'fake'},{difficult:[0,0]},{difficult:[4]},{attempts:-1},{completedAt:1000}]){
  assert.throws(()=>a.validateExperienceSession(l.id,{...a.newExperienceSession(),...change}));checks++;
 }
 const answers=l.guide.map(t=>t.correct);
 for(const response of ['choice','speech']){
  let s={...a.newExperienceSession(),phase:2,task:2,answers,response,...(response==='speech'?{score:75}:{}),difficult:[0,3]};
  a.validateExperienceSession(l.id,s);checks++;
  let run={...p,lessons:{...p.lessons,[l.id]:{...p.lessons[l.id],experience:s}}};
  assert.deepEqual(a.parseTravelProgress(JSON.stringify(run)),run);checks++;
  run=a.finishTravelExperience(run,l.id,2000);
  assert.equal(run.lessons[l.id].reviews,3);assert.equal(run.lessons[l.id].experience.phase,3);assert.equal(run.lessons[l.id].experience.response,response);assert.deepEqual(run.lessons[l.id==='rt-border'?'rt-guide':'rt-border'],p.lessons[l.id==='rt-border'?'rt-guide':'rt-border']);checks+=4;
  assert.deepEqual(a.parseTravelProgress(JSON.stringify(run)),run);checks++;
  assert.throws(()=>a.finishTravelExperience(run,l.id,3000));checks++;
  const finished=run.lessons[l.id];run=a.restartTravelExperience(run,l.id);
  assert.equal(run.lessons[l.id].completedAt,finished.completedAt);assert.equal(run.lessons[l.id].dueAt,finished.dueAt);assert.deepEqual(run.lessons[l.id].experience.difficult,[0,3]);assert.deepEqual(run.lessons[l.id].englishTemplate,legacy.englishTemplate);assert.deepEqual(run.lessons[l.id].pilot,legacy.pilot);assert.deepEqual(run.lessons[l.id].mission,legacy.mission);checks+=6;
 }
}
const source=fs.readFileSync('features/russianTravel/TravelExperienceLesson.tsx','utf8');
assert.ok(source.includes('recordActivity={false}')&&source.includes('autoStart={handoff.micReady}'));checks++;
assert.ok(!/recordStudyDay|recordEvidence\(|completeSentenceLesson|addPracticeActivity|persistHistory/.test(source));checks++;
assert.throws(()=>a.validateExperienceSession('invalid-id',a.newExperienceSession()));checks++;
const report={result:'PASS',lessons:a.TRAVEL_EXPERIENCES.length,chapters:[...new Set(a.TRAVEL_EXPERIENCES.map(l=>l.section))].filter(n=>n>=1&&n<=10).length,checks,scope:'canonical content, strict state parser, additive compatibility with legacy/mission/English-template previews, completion-once, speech/choice distinction and activity isolation'};
fs.writeFileSync('reports/russian-travel/experience-tests.json',JSON.stringify(report,null,2)+'\n');console.log(`PASS: ${checks} legacy scene content/state compatibility checks (inactive UI).`);
