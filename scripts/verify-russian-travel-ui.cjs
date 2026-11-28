#!/usr/bin/env node
/** Real travel screen/state with simulated native views, router, disk and TTS boundary. */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const esbuild=require('esbuild');
const React=require('react');
const {create,act}=require('react-test-renderer');
const {TRAVEL_LESSONS:lessons,TRAVEL_STORAGE_KEY:key,missionTargets,travelMissionFor,builderParts,missionChoices}=require('./helpers/load-russian-travel.cjs')();
globalThis.IS_REACT_ACT_ENVIRONMENT=true;
globalThis.__travelTest={disk:new Map([['ru:legacy','preserved']]),writes:[],reads:[],speech:[],routes:[],params:{},focus:true,enabled:true,readFail:false,writeFail:false};
const state=globalThis.__travelTest;
const mocks={
 'react-native':`export const ActivityIndicator='ActivityIndicator',Pressable='Pressable',ScrollView='ScrollView',View='View';export const StyleSheet={create:x=>x};`,
 'expo-router':`export const Redirect='Redirect';const router={push:p=>globalThis.__travelTest.routes.push(['push',p]),replace:p=>globalThis.__travelTest.routes.push(['replace',p])};export const useRouter=()=>router,useLocalSearchParams=()=>globalThis.__travelTest.params;`,
 '@react-navigation/native':`export const useIsFocused=()=>globalThis.__travelTest.focus;`,
 '@react-native-async-storage/async-storage':`export default {async getItem(k){const s=globalThis.__travelTest;s.reads.push(k);if(s.readFail)throw Error('read failure');return s.disk.get(k)??null;},async setItem(k,v){const s=globalThis.__travelTest;if(s.writeFail)throw Error('disk full');s.writes.push(k);s.disk.set(k,v);}};`,
 '@/components/LocalizedText':`export const LocalizedText='Text',LocalizedTextInput='TextInput';`,
 '@/lib/features':`export const isLanguageEnabled=()=>globalThis.__travelTest.enabled;`,
 '@/lib/russianSpeech':`export const stopRussianSpeech=async()=>{globalThis.__travelTest.speech.push({stop:true});};export const playRussianSpeech=async(text,rate,onError,onDone)=>{globalThis.__travelTest.speech.push({text,rate,onError,onDone});};`,
};
(async()=>{
 const built=await esbuild.build({entryPoints:['features/russianTravel/TravelScreen.tsx'],bundle:true,platform:'node',format:'cjs',write:false,jsx:'automatic',external:['react','react/jsx-runtime'],plugins:[{name:'travel-boundaries',setup(b){
  b.onResolve({filter:/.*/},a=>mocks[a.path]?{path:a.path,namespace:'mock'}:undefined);
  b.onLoad({filter:/.*/,namespace:'mock'},a=>({contents:mocks[a.path],loader:'js'}));
 }}]});
 const m={exports:{}};new Function('module','exports','require',built.outputFiles[0].text)(m,m.exports,require);const Screen=m.exports.default;
 const originalError=console.error;
 console.error=(...args)=>{if(!String(args[0]).includes('react-test-renderer is deprecated'))originalError(...args);};
 let view;let walks=0,checks=0;
 const text=()=>view.root.findAllByType('Text').map(n=>n.children.filter(x=>typeof x==='string'||typeof x==='number').join(''));
 const buttons=()=>view.root.findAllByType('Pressable');
 const button=label=>{const b=buttons().find(n=>n.props.accessibilityLabel===label);assert.ok(b,`missing ${label}`);return b;};
 const tap=async label=>{const b=button(label);assert.ok(!b.props.disabled,`disabled ${label}`);await act(async()=>b.props.onPress());};
 const saved=id=>JSON.parse(state.disk.get(key)).lessons[id];
 const mount=async id=>{state.params=id?{id}:{};await act(async()=>{view=create(React.createElement(Screen));});};
 const unmount=async()=>{if(view){await act(async()=>view.unmount());view=null;}};
 try{
   for(const lesson of lessons) {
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
  await tap('مرجع آزاد سفر');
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
  await mount();await tap('مرور موعدرسیده');
  assert.ok(text().some(t=>t.startsWith(dueLesson.title)));assert.ok(!text().includes(lessons[0].title));checks+=2;
  await tap('انتخاب موضوع');await tap('۲. ورود و اقامت');
  assert.ok(text().some(t=>t.includes('مرور موعدرسیده‌ای')));checks++;
  await tap('همهٔ موضوع‌ها');assert.ok(text().some(t=>t.startsWith(dueLesson.title)));checks++;
  await unmount();
  const legacy=JSON.parse(state.disk.get(key)).lessons[dueId];
  await mount(dueId);await tap('ادامه');
  assert.equal(saved(dueId).completedAt,legacy.completedAt);assert.equal(saved(dueId).dueAt,legacy.dueAt);assert.equal(saved(dueId).reviews,legacy.reviews);checks+=3;
  await unmount();state.disk.delete(key);
  // Disk failures do not pretend to save; retry is non-destructive.
  state.readFail=true;await mount(lessons[0].id);
  assert.ok(text().some(t=>t.includes('پیشرفت سفر خوانده نشد')));assert.ok(button('ادامه').props.disabled);checks+=2;
  state.readFail=false;await tap('تلاش دوباره برای خواندن پیشرفت');
  state.writeFail=true;await tap('ادامه');
  assert.ok(text().some(t=>t.includes('ذخیره انجام نشد')));assert.ok(!state.disk.has(key));checks+=2;
  state.writeFail=false;await tap('ادامه');assert.equal(saved(lessons[0].id).mission.stage,1);checks++;
  await tap(`شنیدن: ${lessons[0].phrases[lessons[0].answer].ru}`);
  const request=state.speech.filter(s=>s.text).at(-1);
  await act(async()=>request.onError());assert.ok(text().some(t=>t.includes('صدای روسی پخش نشد')));checks++;
  await tap(`آهسته: ${lessons[0].phrases[lessons[0].answer].ru}`);
  assert.ok(state.speech.filter(s=>s.text).at(-1).rate<request.rate);checks++;
  const stops=state.speech.filter(s=>s.stop).length;
  state.focus=false;await act(async()=>view.update(React.createElement(Screen)));
  assert.ok(state.speech.filter(s=>s.stop).length>stops,'stop on navigation blur');checks++;
  state.focus=true;await unmount();
  state.disk.set(key,'{corrupt');await mount(lessons[0].id);
  assert.ok(button('ادامه').props.disabled);assert.equal(state.disk.get(key),'{corrupt');checks+=2;
  await unmount();state.disk.delete(key);
  await mount('invalid');assert.ok(text().some(t=>t.includes('شناسهٔ درس معتبر نیست')));checks++;await unmount();
  const reads=state.reads.length;state.enabled=false;await mount();
  assert.equal(view.root.findByType('Redirect').props.href,'/languages');assert.equal(state.reads.length,reads);checks+=2;await unmount();
  assert.ok(state.writes.every(k=>k===key));assert.equal(state.disk.get('ru:legacy'),'preserved');checks+=2;
  const result={date:'2026-11-26',lessonWalks:walks,checks,platformBoundaries:['platform-neutral React renderer; native UI/storage/TTS simulated'],realScreen:true,realTravelState:true,deviceTTSVerified:false,nativeLayoutVerified:false,scope:'React integration with simulated native views, AsyncStorage, route/focus and TTS. Not a physical-device or screenshot test.'};
  fs.writeFileSync('reports/russian-travel/ui-integration-tests.json',JSON.stringify(result,null,2)+'\n');
  console.log(`PASS: ${walks} real travel lesson flows, ${checks} UI/storage assertions; simulated platform boundaries.`);
 }finally{await unmount();console.error=originalError;}
})().catch(e=>{console.error(e);process.exitCode=1;});
