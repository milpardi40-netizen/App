#!/usr/bin/env node
/** Real travel screen/state with simulated native views, router, disk and TTS boundary. */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const esbuild=require('esbuild');
const React=require('react');
const {create,act}=require('react-test-renderer');
const {LINEAR_TRAVEL_LESSONS:linearLessons,TRAVEL_STORAGE_KEY:key}=require('./helpers/load-russian-travel.cjs')();
globalThis.IS_REACT_ACT_ENVIRONMENT=true;
globalThis.__travelTest={disk:new Map([['ru:legacy','preserved']]),writes:[],reads:[],speech:[],routes:[],params:{},focus:true,enabled:true,readFail:false,writeFail:false};
const state=globalThis.__travelTest;
const mocks={
 './LocalizedText':`export const LocalizedText='Text',LocalizedTextInput='TextInput',PERSIAN_TRANSLATION_COLOR='#475569';`,
 'lucide-react-native':`export const Search='Icon',Volume2='Icon',Check='Icon',BookOpen='Icon',ChevronLeft='Icon',Mic='Icon',Play='Icon',ArrowLeft='Icon',ArrowRight='Icon',Home='Icon',Sparkles='Icon',Headphones='Icon',Mic2='Icon',RotateCcw='Icon',Eye='Icon',EyeOff='Icon',X='Icon',CheckCircle2='Icon',ClipboardCheck='Icon',TrainFront='Icon',MapPin='Icon',MessageCircle='Icon',Square='Icon',Minus='Icon',Plus='Icon',Activity='Activity',AlertCircle='AlertCircle',AlertTriangle='AlertTriangle',ArrowDownToLine='ArrowDownToLine',ArrowLeftRight='ArrowLeftRight',ArrowRightLeft='ArrowRightLeft',ArrowUpRight='ArrowUpRight',AudioLines='AudioLines',Award='Award',BadgeCheck='BadgeCheck',Bell='Bell',BellOff='BellOff',BellRing='BellRing',BookMarked='BookMarked',BookOpenCheck='BookOpenCheck',Bookmark='Bookmark',Bot='Bot',Brain='Brain',Briefcase='Briefcase',Bug='Bug',CalendarDays='CalendarDays',ChevronDown='ChevronDown',ChevronRight='ChevronRight',ChevronUp='ChevronUp',CircleHelp='CircleHelp',ClipboardList='ClipboardList',Clock='Clock',Clock3='Clock3',Cloud='Cloud',Coffee='Coffee',Compass='Compass',CornerUpLeft='CornerUpLeft',Database='Database',Download='Download',Dumbbell='Dumbbell',Ear='Ear',FileAudio='FileAudio',FileCheck2='FileCheck2',Fingerprint='Fingerprint',Flag='Flag',Flame='Flame',Gift='Gift',Globe='Globe',GraduationCap='GraduationCap',Heart='Heart',HeartHandshake='HeartHandshake',KeyRound='KeyRound',Languages='Languages',Layers='Layers',Library='Library',LifeBuoy='LifeBuoy',Lightbulb='Lightbulb',Link2='Link2',ListChecks='ListChecks',ListFilter='ListFilter',ListOrdered='ListOrdered',Lock='Lock',LockKeyhole='LockKeyhole',LogOut='LogOut',Mail='Mail',MessageSquareQuote='MessageSquareQuote',MessageSquareWarning='MessageSquareWarning',MessagesSquare='MessagesSquare',Palette='Palette',PartyPopper='PartyPopper',Pause='Pause',PenLine='PenLine',Pencil='Pencil',PencilLine='PencilLine',Plane='Plane',Podcast='Podcast',RefreshCw='RefreshCw',Repeat='Repeat',RotateCw='RotateCw',Send='Send',Settings2='Settings2',ShieldAlert='ShieldAlert',ShieldCheck='ShieldCheck',SkipBack='SkipBack',SkipForward='SkipForward',Smartphone='Smartphone',Snail='Snail',Sprout='Sprout',Star='Star',Target='Target',Timer='Timer',Trash2='Trash2',Trophy='Trophy',Type='Type',Unlock='Unlock',UserRound='UserRound',Users='Users';`,
 '@/components/EnglishSupplementTask':`export const EnglishSupplementTask='Assessment';export const EnglishPalette={primary:'#5146e5',ink:'#211a68',success:'#07886a',danger:'#b4233b',border:'#e3e7f3',muted:'#7c8aa5'};`,
 'react-native':`export const ActivityIndicator='ActivityIndicator',Pressable='Pressable',ScrollView='ScrollView',Modal='Modal',View='View',Image='Image',TextInput='TextInput';export const AppState={currentState:'active',addEventListener:(_,fn)=>{globalThis.__travelTest.appListener=fn;return {remove(){}}}};export const AccessibilityInfo={isReduceMotionEnabled:async()=>true,addEventListener:()=>({remove(){}})};export const Animated={View:'AnimatedView',Value:class{setValue(){}interpolate(){return 0;}},timing:()=>({start(){},stop(){}})};export const StyleSheet={create:x=>x,hairlineWidth:1,absoluteFillObject:{position:'absolute'}};export const Platform={OS:'web',select:x=>x.web??x.default};export const useWindowDimensions=()=>({width:390,height:844});`,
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
 const built=await esbuild.build({entryPoints:['features/russianTravel/TravelScreen.tsx'],bundle:true,platform:'node',format:'cjs',write:false,jsx:'automatic',loader:{'.jpg':'dataurl','.png':'dataurl','.webp':'dataurl'},external:['react','react/jsx-runtime'],plugins:[{name:'travel-boundaries',setup(b){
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
 const mount=async id=>{state.params=id?{id,edition:"legacy"}:{edition:"legacy"};await act(async()=>{view=create(React.createElement(Screen));});};
 const unmount=async()=>{if(view){await act(async()=>view.unmount());view=null;}};
 try{
  for(const lesson of linearLessons){
   state.disk.delete(key);state.speech=[];await mount(lesson.id);
   assert.ok(text().includes(lesson.title));assert.equal(state.speech.filter(s=>s.text).at(-1).text,lesson.items[0].ru);checks+=2;
   assert.equal(view.root.findAllByType('SpeakCheck').length,0);const sample=state.speech.filter(s=>s.text).at(-1);
   await act(async()=>sample.onDone());const mic=view.root.findByType('SpeakCheck');assert.equal(mic.props.recordActivity,false);assert.equal(mic.props.autoStart,true);checks+=3;
   await act(async()=>mic.props.onResult({score:35}));assert.equal(saved(lesson.id).linear.cursor,0);assert.equal(saved(lesson.id).linear.outcomes[lesson.items[0].id].status,'deferred');checks+=2;
   await tap('ادامه بدون میکروفن');await act(async()=>sample.onDone());assert.equal(view.root.findAllByType('SpeakCheck').length,0);checks++;
   state.writeFail=true;await tap('مورد بعدی');assert.equal(saved(lesson.id).linear.cursor,0);assert.ok(text().some(t=>t.includes('ذخیره انجام نشد')));checks+=2;
   state.writeFail=false;
   for(let i=0;i<lesson.items.length;i++){
    const item=lesson.items[i];assert.ok(text().includes(item.fa),`${lesson.id}/${i} meaning is on main path`);checks++;
    if(item.ru){assert.ok(text().includes(item.ru));assert.equal(state.speech.filter(s=>s.text).at(-1).text,item.ru,'every sentence and word autoplays, including study mode');checks+=2;}
    if(item.kind==='check'){
     await tap(item.options[(item.correct+1)%item.options.length].ru);assert.equal(saved(lesson.id).linear.outcomes[item.id].status,'deferred');checks++;
     await tap(item.options[item.correct].ru);assert.equal(saved(lesson.id).linear.outcomes[item.id].status,'correct');checks++;
    }
    await tap(i===lesson.items.length-1?'ثبت پایان درس':item.kind==='usage'?'خواندم؛ ادامه':'مورد بعدی');
    assert.equal(saved(lesson.id).linear.cursor,Math.min(i+1,lesson.items.length-1));checks++;
   }
   assert.ok(text().includes('همهٔ محتوای این درس مرور شد.'));assert.equal(saved(lesson.id).reviews,1);assert.ok(saved(lesson.id).linear.completedAt);checks+=3;
   assert.ok(Object.values(saved(lesson.id).linear.outcomes).every(o=>o.status!=='spoken'));checks++;
   await unmount();await mount(lesson.id);assert.ok(text().includes('همهٔ محتوای این درس مرور شد.'));checks++;
   await tap('آموزش دوبارهٔ همین درس');assert.equal(saved(lesson.id).linear.cursor,0);assert.equal(saved(lesson.id).reviews,1);checks+=2;
   await unmount();walks++;
  }
  state.disk.delete(key);state.speech=[];await mount(linearLessons[0].id);
  const first=state.speech.filter(s=>s.text).at(-1);await tap('شنیدن آهسته');const slow=state.speech.filter(s=>s.text).at(-1);assert.ok(slow.rate<first.rate);checks++;
  await act(async()=>first.onDone());assert.equal(view.root.findAllByType('SpeakCheck').length,0);checks++;
  await act(async()=>slow.onError());assert.equal(view.root.findAllByType('SpeakCheck').length,0);checks++;
  await tap('شنیدن نمونه');await act(async()=>state.speech.filter(s=>s.text).at(-1).onDone());
  const staleMic=view.root.findByType('SpeakCheck').props.onResult;
  await act(async()=>staleMic({score:85}));await act(async()=>new Promise(r=>setTimeout(r,1000)));assert.equal(saved(linearLessons[0].id).linear.cursor,1);checks++;
  await act(async()=>staleMic({score:90}));assert.equal(saved(linearLessons[0].id).linear.cursor,1);checks++;
  const nextSample=state.speech.filter(s=>s.text).at(-1);await act(async()=>state.appListener('background'));await act(async()=>nextSample.onDone());assert.equal(view.root.findAllByType('SpeakCheck').length,0);checks++;
  await act(async()=>state.appListener('active'));await act(async()=>state.speech.filter(s=>s.text).at(-1).onDone());
  await act(async()=>view.root.findByType('SpeakCheck').props.onResult({score:90}));await tap('فهرست درس‌های سفر');await unmount();await act(async()=>new Promise(r=>setTimeout(r,1000)));assert.equal(saved(linearLessons[0].id).linear.cursor,1);checks++;
  await mount();assert.equal(buttons().filter(b=>/^بازکردن درس /.test(b.props.accessibilityLabel??'')).length,63);assert.ok(text().includes('جمله‌به‌جمله، برای سفر آماده شو.'));checks+=2;
  await act(async()=>view.root.findByType('TextInput').props.onChangeText('аптека'));assert.ok(buttons().some(b=>b.props.accessibilityLabel==='بازکردن درس ۱: مترو کجاست؟'));checks++;
  await unmount();state.params={id:'not-valid'};await mount('not-valid');assert.ok(text().some(t=>t.includes('شناسهٔ درس معتبر نیست')));checks++;await unmount();
  const before=state.disk.get(key);state.readFail=true;await mount(linearLessons[0].id);assert.ok(button('مورد بعدی').props.disabled);assert.equal(state.disk.get(key),before);checks+=2;state.readFail=false;await tap('تلاش دوباره برای خواندن پیشرفت');assert.equal(button('مورد بعدی').props.disabled,false);checks++;await unmount();
  assert.ok(state.writes.every(k=>k===key));assert.equal(state.disk.get('ru:legacy'),'preserved');checks+=2;
  state.enabled=false;await mount();assert.equal(view.root.findAllByType('Redirect').length,1);checks++;await unmount();
  const result={result:'PASS',checks,fullLinearLessonWalks:walks,nativeBoundaries:'mocked disk, router, TTS, recognition',actualRouteRendered:true,oneItemAtATime:true,automaticMicAndAdvance:true,writeFailureAndReload:true};fs.writeFileSync('reports/russian-travel/ui-tests.json',JSON.stringify(result,null,2)+'\n');console.log(result);
 }finally{await unmount();console.error=originalError;}
})().catch(e=>{console.error(e);process.exitCode=1;});
