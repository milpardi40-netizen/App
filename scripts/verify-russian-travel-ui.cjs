#!/usr/bin/env node
/** Real travel screen/state with simulated native views, router, disk and TTS boundary. */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const esbuild=require('esbuild');
const React=require('react');
const {create,act}=require('react-test-renderer');
const {TRAVEL_LESSONS:lessons,TRAVEL_STORAGE_KEY:key,missionTargets,travelMissionFor,builderParts,missionChoices,TRAVEL_EXPERIENCES,experienceFor,emptyTravelProgress,newTravelSession,parseTravelProgress,validateExperienceSession,finishTravelExperience}=require('./helpers/load-russian-travel.cjs')();
globalThis.IS_REACT_ACT_ENVIRONMENT=true;
globalThis.__travelTest={disk:new Map([['ru:legacy','preserved']]),writes:[],reads:[],speech:[],routes:[],params:{},focus:true,enabled:true,readFail:false,writeFail:false};
const state=globalThis.__travelTest;
const missionLessons=lessons.filter(l=>!experienceFor(l.id));
const mocks={
 './LocalizedText':`export const LocalizedText='Text',LocalizedTextInput='TextInput',PERSIAN_TRANSLATION_COLOR='#475569';`,
 'lucide-react-native':`export const Volume2='Icon',Check='Icon',BookOpen='Icon',ChevronLeft='Icon',Mic='Icon',Play='Icon',ArrowLeft='Icon',ArrowRight='Icon',Home='Icon',Sparkles='Icon',Headphones='Icon',Mic2='Icon',RotateCcw='Icon',Eye='Icon',EyeOff='Icon',X='Icon',CheckCircle2='Icon',ClipboardCheck='Icon',TrainFront='Icon',MapPin='Icon',MessageCircle='Icon',Square='Icon';`,
 '@/components/EnglishSupplementTask':`export const EnglishSupplementTask='Assessment';export const EnglishPalette={primary:'#5146e5',ink:'#211a68',success:'#07886a',danger:'#b4233b',border:'#e3e7f3',muted:'#7c8aa5'};`,
 'react-native':`export const ActivityIndicator='ActivityIndicator',Pressable='Pressable',ScrollView='ScrollView',Modal='Modal',View='View',Image='Image',TextInput='TextInput';export const AppState={currentState:'active',addEventListener:()=>({remove(){}})};export const AccessibilityInfo={isReduceMotionEnabled:async()=>true,addEventListener:()=>({remove(){}})};export const Animated={View:'AnimatedView',Value:class{setValue(){}interpolate(){return 0;}},timing:()=>({start(){},stop(){}})};export const StyleSheet={create:x=>x,hairlineWidth:1,absoluteFillObject:{position:'absolute'}};export const Platform={OS:'web',select:x=>x.web??x.default};export const useWindowDimensions=()=>({width:390,height:844});`,
 'expo-router':`export const Redirect='Redirect';const router={push:p=>globalThis.__travelTest.routes.push(['push',p]),replace:p=>globalThis.__travelTest.routes.push(['replace',p]),canGoBack:()=>false};export const useRouter=()=>router,useLocalSearchParams=()=>globalThis.__travelTest.params;`,
 '@react-navigation/native':`export const useIsFocused=()=>globalThis.__travelTest.focus;`,
 '@react-native-async-storage/async-storage':`export default {async getItem(k){const s=globalThis.__travelTest;s.reads.push(k);if(s.readFail)throw Error('read failure');return s.disk.get(k)??null;},async setItem(k,v){const s=globalThis.__travelTest;if(s.writeFail)throw Error('disk full');s.writes.push(k);s.disk.set(k,v);}};`,
 '@/components/LocalizedText':`export const LocalizedText='Text',LocalizedTextInput='TextInput',PERSIAN_TRANSLATION_COLOR='#475569';`,
 '@/lib/features':`export const MANAGEMENT_BUILD=false;export const isLanguageEnabled=()=>globalThis.__travelTest.enabled;`,
 '@/lib/russianSpeech':`export const stopRussianSpeech=async()=>{globalThis.__travelTest.speech.push({stop:true});};export const playRussianSpeech=async(text,rate,onError,onDone)=>{globalThis.__travelTest.speech.push({text,rate,onError,onDone});};`,
};
mocks['./EnglishSupplementTask']=mocks['@/components/EnglishSupplementTask'];
Object.assign(mocks,{
 'expo-linear-gradient':`export const LinearGradient='Gradient';`,
 '@/components/FitScrollView':`import React from 'react';export const DisplayTypographyContext=React.createContext({fontPreset:'app',scale:1});export const FitScrollView=React.forwardRef((p,r)=>React.createElement('ScrollView',{...p,ref:r}));`,
 '@/components/MiloBrandMark':`export const MiloGlobeHeadphoneMark='Brand';`,
 './MiloBrandMark':`export const MiloGlobeHeadphoneMark='Brand';`,
 '@/components/SpeakCheck':`export default 'SpeakCheck';`,
 '@/components/SpeakDrill':`export default 'SpeakDrill';`,
 '@/components/LessonDialogueRoom':`export default 'DialogueRoom';`,
 '@/components/LessonCelebration':`import React from 'react';export default function Done(p){return p.visible?React.createElement('Celebration',p,React.createElement('Pressable',{accessibilityLabel:'ادامه پس از پایان',onPress:p.onContinue}),React.createElement('Pressable',{accessibilityLabel:'شروع دوباره',onPress:p.onRestart})):null;}`,
});
(async()=>{
 const built=await esbuild.build({entryPoints:['features/russianTravel/TravelScreen.tsx'],bundle:true,platform:'node',format:'cjs',write:false,jsx:'automatic',loader:{'.jpg':'dataurl','.png':'dataurl'},external:['react','react/jsx-runtime'],plugins:[{name:'travel-boundaries',setup(b){
  b.onResolve({filter:/.*/},a=>mocks[a.path]?{path:a.path,namespace:'mock'}:undefined);
  b.onLoad({filter:/.*/,namespace:'mock'},a=>({contents:mocks[a.path],loader:'js'}));
 }}]});
 const m={exports:{}};new Function('module','exports','require',built.outputFiles[0].text)(m,m.exports,require);const Screen=m.exports.default;
 const originalError=console.error;
 console.error=(...args)=>{if(!String(args[0]).includes('react-test-renderer is deprecated'))originalError(...args);};
 let view;let walks=0,checks=0;
 const text=()=>view.root.findAllByType('Text').map(n=>n.children.filter(x=>typeof x==='string'||typeof x==='number').join(''));
 const buttons=()=>view.root.findAllByType('Pressable');
 const button=label=>{const b=buttons().find(n=>n.props.accessibilityLabel===label || (!n.props.accessibilityLabel && ['button','radio'].includes(n.props.accessibilityRole) && n.findAllByType('Text').some(t=>t.children.join('')===label)));assert.ok(b,`missing ${label}`);return b;};
 const tap=async label=>{const b=button(label);assert.ok(!b.props.disabled,`disabled ${label}`);await act(async()=>b.props.onPress());};
 const saved=id=>JSON.parse(state.disk.get(key)).lessons[id];
 const mount=async id=>{state.params=id?{id}:{};await act(async()=>{view=create(React.createElement(Screen));});};
 const unmount=async()=>{if(view){await act(async()=>view.unmount());view=null;}};
 try{
   for(const lesson of TRAVEL_EXPERIENCES) {
    const original=lessons.find(l=>l.id===lesson.id);
    assert.deepEqual(lesson.words,original.phrases);assert.deepEqual(lesson.dialogue,original.dialogue);checks+=2;
    state.disk.delete(key);state.speech=[];await mount(lesson.id);
    assert.ok(text().includes(lesson.title));assert.equal(state.speech.filter(s=>s.text).at(-1).text,lesson.dialogue[0].ru,'sample automatically starts');assert.equal(view.root.findAllByType('SpeakCheck').length,0,'mic waits for sample');checks+=3;
    await tap('توقف صدا');await tap('پخش کامل گفت‌وگو');const first=state.speech.filter(s=>s.text).at(-1);assert.equal(first.text,lesson.dialogue[0].ru);checks++;
    await act(async()=>first.onDone());assert.equal(state.speech.filter(s=>s.text).at(-1).text,lesson.dialogue[1].ru);checks++;
    await tap('توقف صدا');
    for(const word of lesson.words){assert.ok(text().includes(word.ru));checks++;}
    await tap(`یادگیری عبارت: ${lesson.words[0].ru}`);assert.ok(text().includes(lesson.words[0].fa));checks++;await tap('جزئیات عبارت انتخابی');await tap('پخش آهستهٔ عبارت');assert.equal(state.speech.filter(s=>s.text).at(-1).text,lesson.words[0].ru);checks++;
    await tap('بستن راهنما');
    state.writeFail=true;await tap('حالا با هم تمرین کنیم');assert.ok(!state.disk.has(key));assert.ok(text().some(t=>t.includes('ذخیره انجام نشد')));checks+=2;
    state.writeFail=false;await tap('حالا با هم تمرین کنیم');assert.equal(saved(lesson.id).experience.phase,1);checks++;
    for(let i=0;i<3;i++){
     const task=lesson.guide[i];const next=i<2?'تمرین بعدی':'حالا نوبت توست';assert.ok(button(next).props.disabled);checks++;
     if(task.kind==='build'){
      await tap(`قطعه: ${task.options[0]}`);await tap('بررسی عبارت');assert.ok(button(next).props.disabled);checks++;
      await tap('پاک‌کردن چیدمان');for(const index of task.solution??[1,0])await tap(`قطعه: ${task.options[index]}`);await tap('بررسی عبارت');
     }else{
      const wrong=(task.correct+1)%task.options.length;await tap(task.options[wrong]);assert.ok(button(next).props.disabled);checks++;
      await tap(task.options[task.correct]);
     }
     assert.equal(saved(lesson.id).experience.answers[i],task.correct);assert.ok(text().includes(task.kind==='build'?(task.target??lesson.dialogue[0].ru):task.options[task.correct]));checks+=2;
     if(i===1){await unmount();await mount(lesson.id);assert.equal(saved(lesson.id).experience.task,1);checks++;}
     await tap(next);
    }
    assert.equal(saved(lesson.id).experience.phase,2);assert.ok(button('دریافت کارت همراه').props.disabled);checks+=2;
    assert.equal(view.root.findAllByType('SpeakCheck').length,0);const sample=state.speech.filter(s=>s.text).at(-1);assert.equal(sample.text,lesson.challenge.target);await act(async()=>sample.onDone());const mic=view.root.findByType('SpeakCheck');assert.equal(mic.props.locale,'ru-RU');assert.equal(mic.props.recordActivity,false);assert.equal(mic.props.autoStart,true);checks+=3;
    await act(async()=>mic.props.onResult({score:40}));assert.ok(button('دریافت کارت همراه').props.disabled);checks++;
    await tap('پاسخ با انتخاب');await tap(lesson.challenge.options[(lesson.challenge.correct+1)%lesson.challenge.options.length]);assert.ok(button('دریافت کارت همراه').props.disabled);checks++;
    await tap(lesson.challenge.options[lesson.challenge.correct]);await tap('دریافت کارت همراه');
    assert.equal(saved(lesson.id).experience.phase,3);assert.equal(saved(lesson.id).reviews,1);assert.ok(saved(lesson.id).experience.completedAt);assert.equal(saved(lesson.id).experience.response,'choice');checks+=4;
    assert.equal(view.root.findAllByType('SpeakCheck').length,0);checks++;
    await unmount();await mount(lesson.id);assert.equal(saved(lesson.id).reviews,1);checks++;
    await tap(lesson.number<TRAVEL_EXPERIENCES.length?'تجربهٔ بعدی':'بازگشت به فهرست درس‌ها');assert.ok(JSON.stringify(state.routes.at(-1)).includes(TRAVEL_EXPERIENCES[lesson.number]?.id??'/learn/ru/travel'));checks++;
    const before=saved(lesson.id);await tap('تمرین دوبارهٔ این تجربه');assert.equal(saved(lesson.id).experience.phase,0);assert.equal(saved(lesson.id).completedAt,before.completedAt);assert.equal(saved(lesson.id).dueAt,before.dueAt);checks+=3;
    await unmount();walks++;
   }
   for(const lesson of missionLessons) {
    state.disk.delete(key);state.speech=[];await mount(lesson.id);
    assert.ok(text().includes(lesson.situation));checks++;
    assert.equal(state.speech.filter(s=>s.text).length,0,'no autoplay');checks++;
    await tap('ادامه');assert.equal(saved(lesson.id).mission.stage,1);checks++;
    for(const i of missionTargets(lesson)) {assert.ok(text().includes(lesson.phrases[i].ru));checks++;}
    await tap(`شنیدن: ${lesson.phrases[lesson.answer].ru}`);
    assert.equal(state.speech.filter(s=>s.text).at(-1).text,lesson.phrases[lesson.answer].ru);checks++;
    await tap('توقف صدا');
    await tap('ادامه');assert.equal(saved(lesson.id).mission.stage,2);checks++;
    assert.ok(button('ادامه').props.disabled,'listening gates continuation');checks++;
    await tap('صدا در دسترس نیست؛ تمرین متنی');
    assert.equal(saved(lesson.id).mission.listeningMode,'text');checks++;
    const wrong=missionChoices(lesson,lesson.answer).find(i=>i!==lesson.answer);
    await tap(lesson.phrases[wrong].fa);assert.ok(button('ادامه').props.disabled);checks++;
    await tap(lesson.phrases[lesson.answer].fa);
    await tap('ادامه');assert.equal(saved(lesson.id).mission.stage,3);checks++;
    for(const p of lesson.dialogue)assert.ok(text().includes(p.ru));checks+=2;
    await tap('دیدن همهٔ عبارت‌ها و واژه‌های این درس');
    for(const p of lesson.phrases)assert.ok(text().includes(p.ru));checks+=lesson.phrases.length;
    await tap('ادامه');assert.equal(saved(lesson.id).mission.stage,4);checks++;
    assert.ok(button('ادامه').props.disabled);checks++;
    const parts=builderParts(lesson.phrases[lesson.answer].ru).parts;
    await tap(`قطعه ${parts.length}: ${parts.at(-1)}`);
    await tap('بررسی ساختهٔ من');assert.ok(button('ادامه').props.disabled);checks++;
    await tap('پاک‌کردن چیدمان');
    for(let i=0;i<parts.length;i++)await tap(`قطعه ${i+1}: ${parts[i]}`);
    await tap('بررسی ساختهٔ من');await tap('ادامه');
    assert.equal(saved(lesson.id).mission.stage,5);checks++;
    const scene=travelMissionFor(lesson.id);
    await tap(lesson.phrases[scene.replies[0]].ru);
    assert.ok(button('ادامه').props.disabled);checks++;
    await tap('نوبت دوم گفت‌وگو');await tap(lesson.phrases[scene.replies[1]].ru);
    await tap('ادامه');assert.equal(saved(lesson.id).mission.stage,6);checks++;
    assert.ok(text().includes(scene.transfer.situation));checks++;
    assert.ok(button('ادامه').props.disabled);checks++;
    await tap(lesson.phrases[scene.transfer.reply].ru);
    await tap('ادامه');assert.equal(saved(lesson.id).mission.stage,7);checks++;
    assert.ok(button('ثبت پایان مأموریت').props.disabled);checks++;
    await tap('نمایش پاسخ مرور');await tap('پاسخم را با نمونه مقایسه کردم');
    await tap('ثبت پایان مأموریت');
    assert.equal(saved(lesson.id).reviews,1);assert.ok(saved(lesson.id).completedAt);checks+=2;
    assert.equal(saved(lesson.id).dueAt-saved(lesson.id).completedAt,86400000);checks++;
    assert.ok(button('ثبت پایان مأموریت').props.disabled,'double submission blocked');checks++;
    await tap('گام قبل');assert.equal(saved(lesson.id).mission.stage,6);checks++;
    await unmount();await mount(lesson.id);
    assert.equal(saved(lesson.id).mission.stage,6,'resume stage survives remount');checks++;
    await tap('شروع دوبارهٔ همین مأموریت');assert.equal(saved(lesson.id).mission.stage,0);assert.ok(saved(lesson.id).completedAt);checks+=2;
    await unmount();walks++;
   }
  state.disk.delete(key);await mount();
  await tap('همراه سفر؛ عبارت‌های فوری');
  assert.ok(text().includes('Вызовите скорую помощь, пожалуйста.'));checks++;
  const input=view.root.findByType('TextInput');
  await act(async()=>input.props.onChangeText('СПАСИБО'));
  assert.ok(text().some(t=>t.includes('Спасибо')));checks++;
  await act(async()=>input.props.onChangeText('no-such-phrase'));
  assert.ok(text().some(t=>t.includes('چیزی پیدا نشد')));checks++;
  await tap('عبارت فوری: درخواست پزشک');assert.ok(text().includes('Мне нужен врач.'));checks++;
  assert.ok(!state.disk.has(key),'reference never creates progress');checks++;
  await unmount();
  const dueId='rt-courtesy';const dueLesson=lessons.find(l=>l.id===dueId);
  state.disk.set(key,JSON.stringify({schema:1,revision:1,lessons:{[dueId]:{stage:4,answers:[dueLesson.answer,(dueLesson.answer+1)%dueLesson.phrases.length],recalled:true,reviews:1,completedAt:Date.now()-172800000,dueAt:Date.now()-86400000}}}));
  await mount();await tap('مرور تجربه‌ها');
  assert.ok(text().some(t=>t.startsWith(dueLesson.title)));assert.ok(!text().includes(lessons[0].title));checks+=2;
  await tap('انتخاب موضوع');await tap('۲. ورود و اقامت');
  assert.ok(text().some(t=>t.includes('مرور موعدرسیده‌ای')));checks++;
  await tap('همهٔ موضوع‌ها');assert.ok(text().some(t=>t.startsWith(dueLesson.title)));checks++;
  await unmount();
  const legacy=JSON.parse(state.disk.get(key)).lessons[dueId];
  await mount(dueId);await tap('حالا با هم تمرین کنیم');
  assert.equal(saved(dueId).completedAt,legacy.completedAt);assert.equal(saved(dueId).dueAt,legacy.dueAt);assert.equal(saved(dueId).reviews,legacy.reviews);checks+=3;
  await unmount();state.disk.delete(key);
  const old={...newTravelSession(),stage:4,reviews:2,completedAt:1000,dueAt:86401000};
  state.disk.set(key,JSON.stringify({...emptyTravelProgress(),lessons:{'rt-alphabet':old}}));
  await mount('rt-alphabet');await tap('حالا با هم تمرین کنیم');
  assert.equal(saved('rt-alphabet').completedAt,old.completedAt);assert.equal(saved('rt-alphabet').dueAt,old.dueAt);assert.equal(saved('rt-alphabet').reviews,old.reviews);checks+=3;
  const withPilot=JSON.parse(state.disk.get(key));assert.deepEqual(parseTravelProgress(JSON.stringify(withPilot)),withPilot);checks++;
  for(const change of [{phase:4},{task:3},{answers:[0]},{response:'speech',score:40},{difficult:[5]},{completedAt:1}]){assert.throws(()=>validateExperienceSession('rt-alphabet',{...saved('rt-alphabet').experience,...change}));checks++;}
  const countBefore=state.writes.length;
  await unmount();state.readFail=true;await mount('rt-sounds');
  assert.ok(button('حالا با هم تمرین کنیم').props.disabled);assert.equal(view.root.findAllByType('SpeakCheck').length,0);assert.equal(state.writes.length,countBefore);checks+=3;
  state.readFail=false;await unmount();await mount('rt-alphabet');
  assert.throws(()=>finishTravelExperience(withPilot,'rt-alphabet',2000));checks++;
  await unmount();state.disk.delete(key);
  // Corrupt progress is not overwritten even with automatic narration enabled.
  state.disk.set(key,'{corrupt');await mount('rt-alphabet');
  assert.ok(button('حالا با هم تمرین کنیم').props.disabled);assert.equal(state.disk.get(key),'{corrupt');assert.equal(view.root.findAllByType('SpeakCheck').length,0);checks+=3;
  await unmount();state.disk.delete(key);
  await mount('invalid');assert.ok(text().some(t=>t.includes('شناسهٔ درس معتبر نیست')));checks++;await unmount();
  const reads=state.reads.length;state.enabled=false;await mount();
  assert.equal(view.root.findByType('Redirect').props.href,'/languages');assert.equal(state.reads.length,reads);checks+=2;await unmount();
  assert.ok(state.writes.every(k=>k===key));assert.equal(state.disk.get('ru:legacy'),'preserved');checks+=2;
  const result={date:'2026-11-26',lessonWalks:walks,experienceWalks:TRAVEL_EXPERIENCES.length,unchangedMissionWalks:missionLessons.length,checks,platformBoundaries:['platform-neutral React renderer; native UI/storage/TTS simulated'],realScreen:true,realTravelState:true,deviceTTSVerified:false,nativeLayoutVerified:false,scope:'React integration with simulated native views, AsyncStorage, route/focus and TTS. Not a physical-device or screenshot test.'};
  fs.writeFileSync('reports/russian-travel/ui-integration-tests.json',JSON.stringify(result,null,2)+'\n');
  console.log(`PASS: ${walks} real travel lesson flows, ${checks} UI/storage assertions; simulated platform boundaries.`);
 }finally{await unmount();console.error=originalError;}
})().catch(e=>{console.error(e);process.exitCode=1;});
