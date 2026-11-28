const assert=require('node:assert/strict'),fs=require('node:fs');
const t=require('./helpers/load-russian-travel.cjs')();let checks=0,items=0,refs=0;
const eq=(a,b)=>{assert.deepEqual(a,b);checks++;},bad=f=>{assert.throws(f);checks++;};
let p=t.emptyTravelProgress();
for(const l of t.LINEAR_TRAVEL_LESSONS){
 const original=t.TRAVEL_LESSONS.find(o=>o.id===l.id);eq(l.number,t.LINEAR_TRAVEL_LESSONS.indexOf(l)+1);
 const expected=[...original.dialogue.map((_,i)=>`dialogue:${i}`),...original.phrases.map((_,i)=>`phrase:${i}`),'note','prompt'];
 eq(l.items.flatMap(i=>i.sourceRefs).sort(),expected.sort());refs+=expected.length;items+=l.items.length;
 for(const [kind,values] of [['dialogue',original.dialogue],['phrase',original.phrases]])values.forEach((value,i)=>{const item=l.items.find(it=>it.sourceRefs.includes(`${kind}:${i}`));eq({ru:item.ru,fa:item.fa},value);});
 eq(l.items.at(-2).fa,l.id==='rt-alphabet'?t.travelPilotFor(l.id).note:original.note);eq(l.items.at(-1).options,original.phrases);eq(l.items.at(-1).correct,original.answer);
 const legacy={...t.newTravelSession(),reviews:2,completedAt:100,dueAt:200,experience:t.newExperienceSession()};p={...p,lessons:{...p.lessons,[l.id]:legacy}};
 bad(()=>t.recordLinearTravel(p,l.id,1,{status:'spoken',score:90}));
 for(let cursor=0;cursor<l.items.length;cursor++){
  const item=l.items[cursor];const status=item.kind==='usage'?'viewed':item.kind==='check'?'correct':'spoken';
  const outcome=status==='correct'?{status,answer:item.correct}:status==='spoken'?{status,score:80}:{status};
  p=t.recordLinearTravel(p,l.id,cursor,outcome);eq(t.parseTravelProgress(JSON.stringify(p)),p);
  if(status==='spoken'){p=t.recordLinearTravel(p,l.id,cursor,{status:'deferred',score:15});eq(p.lessons[l.id].linear.outcomes[item.id].status,'spoken');}
  p=t.advanceLinearTravel(p,l.id,{status:'deferred'},1000);eq(t.parseTravelProgress(JSON.stringify(p)),p);
 }
 eq(p.lessons[l.id].experience,legacy.experience);eq(p.lessons[l.id].reviews,3);eq(p.lessons[l.id].linear.completedAt,1000);
 bad(()=>t.advanceLinearTravel(p,l.id,{status:'deferred'},2000));
 p=t.restartLinearTravel(p,l.id);eq(p.lessons[l.id].completedAt,1000);eq(p.lessons[l.id].reviews,3);eq(p.lessons[l.id].experience,legacy.experience);
 p=t.advanceLinearTravel(p,l.id,{status:'deferred'},2000);p=t.previousLinearTravel(p,l.id);eq(p.lessons[l.id].linear.cursor,0);eq(p.lessons[l.id].linear.furthest,1);
 p=t.advanceLinearTravel(p,l.id,{status:'deferred'},2000);while(!p.lessons[l.id].linear.completedAt)p=t.advanceLinearTravel(p,l.id,{status:'deferred'},2000);
 eq(Object.values(p.lessons[l.id].linear.outcomes).every(o=>o.status!=='spoken'),true);eq(t.parseTravelProgress(JSON.stringify(p)),p);
}
eq(t.LINEAR_TRAVEL_LESSONS.length,63);eq(new Set(t.LINEAR_TRAVEL_LESSONS.map(l=>l.id)).size,63);
const id=t.LINEAR_TRAVEL_LESSONS[0].id,first=t.LINEAR_TRAVEL_LESSONS[0].items[0].id;
for(const patch of [{cursor:-1},{cursor:1},{furthest:100},{outcomes:{[first]:{status:'spoken',score:69}}},{outcomes:{unknown:{status:'viewed'}}},{completedAt:100},{outcomes:{[first]:{status:'correct',answer:0}}}])bad(()=>t.validateLinearTravelSession(id,{...t.newLinearTravelSession(),...patch}));
const result={result:'PASS',checks,lessons:63,items,canonicalSourceReferences:refs,allCanonicalContentInMainPath:true,firstAlphabetNoteReplacedAsRequested:true,legacySessionsPreserved:true,deferredIsNotSpeechPass:true};fs.writeFileSync('reports/russian-travel/linear-tests.json',JSON.stringify(result,null,2)+'\n');console.log(result);
