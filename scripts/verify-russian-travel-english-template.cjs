// Legacy English-template preview compatibility; the active travel route is linear.
const assert=require('node:assert/strict'),fs=require('node:fs'),{createHash}=require('node:crypto');
const a=require('./helpers/load-russian-travel.cjs')();
let checks=0;const check=(v,m)=>{assert.ok(v,m);checks++;};
const body=fs.readFileSync('components/EnglishLessonStyles.ts','utf8').split('export const englishLessonStyles = StyleSheet.create(')[1];
// Exact shipped English style body from ca5ac62, before extraction into the shared module.
assert.equal(createHash('sha256').update(body).digest('hex'),'65367ab93b3e0014b9b0e213754a0eea7485846cbacf1d4b61279b40d263d497');checks++;
const english=fs.readFileSync('components/EnglishLessonRoute.tsx','utf8'),travel=fs.readFileSync('features/russianTravel/EnglishTravelLesson.tsx','utf8');
for(const component of ['CourseLessonHeader','CourseSentenceCard','CourseLessonFooter','EnglishSentenceBuilder','BlindListeningList','SpeakCheck','SpeakDrill','GrammarPatternCard','LessonFinalHub','LessonDialogueRoom','LessonCelebration'])check(english.includes(`<${component}`)&&travel.includes(`<${component}`),`actual shared ${component}`);
check(fs.readFileSync('app/lang/index.tsx','utf8').includes('<CourseContinueCard')&&fs.readFileSync('features/russianTravel/EnglishTravelHome.tsx','utf8').includes('<CourseContinueCard'),'same home continue component');
check(travel.includes('ENGLISH_ENGINE_STEPS')&&!travel.includes('MISSION_STAGES'),'same English stage inventory');
check(!/completeSentenceLesson|recordStudyDay|saveLessonOutcome|recordEvidence\(|trackLessonCompleted/.test(travel),'no calls to English/Russian main progress');
for(const id of a.MISSION_ORDER)assert.equal(a.usesEnglishTravelTemplate(id),['rt-alphabet','rt-sounds'].includes(id));checks+=63;
for(const lesson of a.TRAVEL_PILOTS){
 const original=a.TRAVEL_LESSONS.find(l=>l.id===lesson.id);
 assert.deepEqual(lesson.words,original.phrases);checks++;
 assert.deepEqual(lesson.sentences.map(s=>({ru:s.text,fa:s.fa})),original.dialogue);checks++;
 const tasks=a.travelEnglishChecks(lesson);check(tasks.length===3&&tasks.every(t=>t.answers.length&&(!t.options||t.options.includes(t.answers[0]))),'authored assessment choices');
 let p=a.emptyTravelProgress();
 const legacy={...a.newTravelSession(),stage:4,completedAt:1000,dueAt:86401000,reviews:2};
 p.lessons[lesson.id]=legacy;
 p=a.restartEnglishTravel(p,lesson.id);
 assert.equal(p.lessons[lesson.id].completedAt,legacy.completedAt);assert.equal(p.lessons[lesson.id].dueAt,legacy.dueAt);checks+=2;
 assert.throws(()=>a.finishEnglishTravel(p,lesson.id,2000));checks++;
 for(let stage=0;stage<10;stage++)for(let sentenceIndex=0;sentenceIndex<2;sentenceIndex++){
  p.lessons[lesson.id].englishTemplate={...p.lessons[lesson.id].englishTemplate,stage,sentenceIndex};
  assert.deepEqual(a.parseTravelProgress(JSON.stringify(p)),p);checks++;
 }
 // As in English, completion records the path, not imaginary passing checks/speech scores.
 p=a.finishEnglishTravel(p,lesson.id,2000);
 assert.equal(p.lessons[lesson.id].reviews,3);assert.deepEqual(p.lessons[lesson.id].englishTemplate.checks,{});assert.equal(p.lessons[lesson.id].englishTemplate.speakingAverage,undefined);checks+=3;
 assert.throws(()=>a.finishEnglishTravel(p,lesson.id,3000));checks++;
 const finished=p.lessons[lesson.id];p=a.restartEnglishTravel(p,lesson.id);
 assert.equal(p.lessons[lesson.id].completedAt,finished.completedAt);assert.equal(p.lessons[lesson.id].dueAt,finished.dueAt);checks+=2;
 const s=p.lessons[lesson.id].englishTemplate;
 for(const patch of [{stage:10},{stage:-1},{sentenceIndex:2},{checks:{unrelated:true}},{checks:[]},{built:['bad']},{built:[lesson.sentences[0].id,lesson.sentences[0].id]},{speakingAverage:101},{speakingAverage:NaN},{completedAt:0}]){assert.throws(()=>a.validateEnglishTravelSession(lesson.id,{...s,...patch}));checks++;}
}
fs.writeFileSync('reports/russian-travel/english-template-tests.json',JSON.stringify({result:'PASS',checks,lessons:2,englishStyleBodyUnchanged:true,originalCourseProgressCalls:false,completionIsNotMastery:true},null,2)+'\n');
console.log(`PASS: ${checks} English-template travel structure/state checks; shared shipped styles unchanged.`);
