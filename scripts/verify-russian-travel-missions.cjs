#!/usr/bin/env node
const assert = require('node:assert/strict');
const fs = require('node:fs');
const a = require('./helpers/load-russian-travel.cjs')();
let checks = 0;
const check = (v, msg) => { assert.ok(v, msg); checks++; };
const now = 1795651200000;
assert.equal(a.MISSION_GROUPS.length, 8); assert.equal(a.MISSION_STAGES.length, 8); checks += 2;
assert.deepEqual([...a.MISSION_ORDER].sort(), a.TRAVEL_LESSONS.map(l => l.id).sort()); checks++;
assert.deepEqual(a.TRAVEL_MISSIONS.map(l => l.lessonId).sort(), [...a.MISSION_ORDER].sort()); checks++;
for (const l of a.TRAVEL_LESSONS) {
  const scene = a.travelMissionFor(l.id);
  for (const p of [...scene.partner, scene.transfer.partner]) check(p.ru && p.fa, `${l.id}: bilingual partner`);
  for (const i of [...scene.replies, scene.transfer.reply]) check(Number.isInteger(i) && !!l.phrases[i], `${l.id}: existing phrase target`);
  check(scene.transfer.situation.length > 20, `${l.id}: contextual transfer`);
  const parts = a.builderParts(l.phrases[l.answer].ru);
  assert.equal(parts.parts.join(parts.joiner), l.phrases[l.answer].ru); checks++;
  assert.deepEqual([...a.builderTray(l)].sort((x,y)=>x-y), parts.parts.map((_,i)=>i)); checks++;
  for (const i of a.missionTargets(l)) {
    const choices = a.missionChoices(l, i);
    check(choices.includes(i) && choices.length === new Set(choices).size && choices.every(n=>!!l.phrases[n]), 'valid distinct choices');
  }
  let m = a.newMissionSession();
  let p = { ...a.emptyTravelProgress(), lessons: { [l.id]: { ...a.newTravelSession(), mission: m } } };
  assert.throws(()=>a.finishTravelMission(p,l.id,now)); checks++;
  m = { ...m, stage: 2, furthest: 2 };
  check(!a.missionCanAdvance(l.id,m), 'listening locked');
  m.listeningAnswer=l.answer;check(a.missionCanAdvance(l.id,m), 'correct comprehension');
  m = { ...m, stage:4, furthest:4, built:parts.parts.map((_,i)=>i) };
  check(a.missionBuiltCorrect(l.id,m) && !a.missionCanAdvance(l.id,m), 'builder requires explicit check');
  m.builderAccepted=true;check(a.missionCanAdvance(l.id,m),'accepted build');
  assert.throws(()=>a.validateMissionSession(l.id,{...m,built:[0,0]})); checks++;
  assert.throws(()=>a.validateMissionSession(l.id,{...m,stage:8})); checks++;
  m = { ...m, stage:5, furthest:5, roleAnswers:[scene.replies[0],null] };
  check(!a.missionCanAdvance(l.id,m),'both role turns required');
  m.roleAnswers=[...scene.replies];check(a.missionCanAdvance(l.id,m),'role complete');
  m = { ...m, stage:6, furthest:6 };
  check(!a.missionCanAdvance(l.id,m),'transfer required');
  m.transferAnswer=scene.transfer.reply;m.stage=7;m.furthest=7;
  check(!a.missionCanFinish(l.id,m),'active recall required');
  m.recalled=true;p.lessons[l.id].mission=m;
  for(const [n,days] of [1,3,7,14,30,30].entries()) {
    p.lessons[l.id].mission={...m};
    p=a.finishTravelMission(p,l.id,now+n*1000);
    assert.equal(p.lessons[l.id].dueAt-p.lessons[l.id].completedAt,days*86400000); checks++;
  }
  assert.throws(()=>a.finishTravelMission(p,l.id,now));checks++;
  assert.deepEqual(a.parseTravelProgress(JSON.stringify(p)),p);checks++;
  // Reviewing an already-finished mission must not corrupt its saved completion.
  p.lessons[l.id].mission.stage=0;
  a.parseTravelProgress(JSON.stringify(p));checks++;
  const old=p.lessons[l.id];p=a.restartTravelMission(p,l.id);
  check(p.lessons[l.id].completedAt===old.completedAt&&p.lessons[l.id].dueAt===old.dueAt&&p.lessons[l.id].reviews===old.reviews,'restart preserves schedule/history');
  p.lessons[l.id].mission=a.missionMistake({...m},l.answer);
  p=a.finishTravelMission(p,l.id,now+10000);
  assert.deepEqual(p.lessons[l.id].difficult,[l.answer]); checks++;
  assert.equal(p.lessons[l.id].dueAt-p.lessons[l.id].completedAt,86400000);checks++;
  p=a.restartTravelMission(p,l.id);p.lessons[l.id].mission={...m};
  p=a.finishTravelMission(p,l.id,now+20000);
  assert.deepEqual(p.lessons[l.id].difficult,[]);checks++;
  const legacy={...a.newTravelSession(),stage:4,answers:a.travelQuizAnswers(l.id),recalled:true,reviews:2,completedAt:now,dueAt:now+86400000};
  const legacyProgress={...a.emptyTravelProgress(),lessons:{[l.id]:legacy}};
  assert.deepEqual(a.parseTravelProgress(JSON.stringify(legacyProgress)),legacyProgress);checks++;
  check(a.newMissionSession(legacy).stage===0&&a.newMissionSession({...legacy,completedAt:undefined}).stage===2,'legacy stage mapping');
}
const report={date:'2026-11-26',lessons:63,groups:8,stages:8,checks,result:'PASS',scope:'Mission structure, stage gates, additive legacy compatibility, review schedules, mistake queue and serialization; not expert language certification.'};
fs.writeFileSync('reports/russian-travel/mission-tests.json',JSON.stringify(report,null,2)+'\n');
console.log(`PASS: ${checks} mission data/state assertions across all 63 lessons.`);
