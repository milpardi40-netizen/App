// Real travel hook + real shared SpeakCheck. Only OS speech/permission/TTS boundaries are mocked.
const assert=require('node:assert/strict'),fs=require('node:fs'),esbuild=require('esbuild'),React=require('react');
const {create,act}=require('react-test-renderer');globalThis.IS_REACT_ACT_ENVIRONMENT=true;
globalThis.__travelSpeech={events:{},calls:[],permission:async()=>({granted:true}),listeners:new Set(),activity:0,permissionGranted:false};
const state=globalThis.__travelSpeech;
const mocks={
 'react-native':`export const View='View',Pressable='Pressable',StyleSheet={create:x=>x},Platform={OS:'android'},AppState={currentState:'active',addEventListener:(_,fn)=>{globalThis.__travelSpeech.listeners.add(fn);return{remove:()=>globalThis.__travelSpeech.listeners.delete(fn)}}};`,
 'expo-speech-recognition':`import {useEffect,useRef} from 'react';export const useSpeechRecognitionEvent=(name,fn)=>{const r=useRef(fn);r.current=fn;useEffect(()=>{globalThis.__travelSpeech.events[name]=(...a)=>r.current(...a);return()=>delete globalThis.__travelSpeech.events[name]},[name])};export const ExpoSpeechRecognitionModule={isRecognitionAvailable:()=>true,getPermissionsAsync:async()=>{globalThis.__travelSpeech.calls.push(['permission-read']);return {granted:globalThis.__travelSpeech.permissionGranted}},requestPermissionsAsync:()=>globalThis.__travelSpeech.permission(),start:o=>globalThis.__travelSpeech.calls.push(['start',o]),abort:()=>globalThis.__travelSpeech.calls.push(['abort']),stop:()=>globalThis.__travelSpeech.calls.push(['stop'])};`,
 'lucide-react-native':`export const ChevronLeft='Icon',Mic2='Icon',RefreshCw='Icon',Square='Icon',Volume2='Icon',Activity='Activity',AlertCircle='AlertCircle',AlertTriangle='AlertTriangle',ArrowDownToLine='ArrowDownToLine',ArrowLeft='ArrowLeft',ArrowLeftRight='ArrowLeftRight',ArrowRight='ArrowRight',ArrowRightLeft='ArrowRightLeft',ArrowUpRight='ArrowUpRight',AudioLines='AudioLines',Award='Award',BadgeCheck='BadgeCheck',Bell='Bell',BellOff='BellOff',BellRing='BellRing',BookMarked='BookMarked',BookOpen='BookOpen',BookOpenCheck='BookOpenCheck',Bookmark='Bookmark',Bot='Bot',Brain='Brain',Briefcase='Briefcase',Bug='Bug',CalendarDays='CalendarDays',Check='Check',CheckCircle2='CheckCircle2',ChevronDown='ChevronDown',ChevronRight='ChevronRight',ChevronUp='ChevronUp',CircleHelp='CircleHelp',ClipboardCheck='ClipboardCheck',ClipboardList='ClipboardList',Clock='Clock',Clock3='Clock3',Cloud='Cloud',Coffee='Coffee',Compass='Compass',CornerUpLeft='CornerUpLeft',Database='Database',Download='Download',Dumbbell='Dumbbell',Ear='Ear',Eye='Eye',EyeOff='EyeOff',FileAudio='FileAudio',FileCheck2='FileCheck2',Fingerprint='Fingerprint',Flag='Flag',Flame='Flame',Gift='Gift',Globe='Globe',GraduationCap='GraduationCap',Headphones='Headphones',Heart='Heart',HeartHandshake='HeartHandshake',Home='Home',KeyRound='KeyRound',Languages='Languages',Layers='Layers',Library='Library',LifeBuoy='LifeBuoy',Lightbulb='Lightbulb',Link2='Link2',ListChecks='ListChecks',ListFilter='ListFilter',ListOrdered='ListOrdered',Lock='Lock',LockKeyhole='LockKeyhole',LogOut='LogOut',Mail='Mail',MessageCircle='MessageCircle',MessageSquareQuote='MessageSquareQuote',MessageSquareWarning='MessageSquareWarning',MessagesSquare='MessagesSquare',Mic='Mic',Palette='Palette',PartyPopper='PartyPopper',Pause='Pause',PenLine='PenLine',Pencil='Pencil',PencilLine='PencilLine',Plane='Plane',Play='Play',Podcast='Podcast',Repeat='Repeat',RotateCcw='RotateCcw',RotateCw='RotateCw',Search='Search',Send='Send',Settings2='Settings2',ShieldAlert='ShieldAlert',ShieldCheck='ShieldCheck',SkipBack='SkipBack',SkipForward='SkipForward',Smartphone='Smartphone',Snail='Snail',Sparkles='Sparkles',Sprout='Sprout',Star='Star',Target='Target',Timer='Timer',Trash2='Trash2',Trophy='Trophy',Type='Type',Unlock='Unlock',UserRound='UserRound',Users='Users',X='X';`,
 '@/components/LocalizedText':`export const LocalizedText='Text';`,
 '@/lib/theme':`export const Typography={};`,
 '@/lib/courseSpeech':`export const stop=async()=>{};export const speak=()=>{};`,
 '@/lib/practiceActivity':`export const addPracticeActivity=async()=>{globalThis.__travelSpeech.activity++;};`,
 '@/lib/reviewHistory':`export const localDay=()=> '2026-11-26';`,
 '@/lib/languages/registry':`export const isLanguageId=()=>true;`,
};
(async()=>{
 const built=await esbuild.build({stdin:{contents:"export {default as SpeakCheck} from './components/SpeakCheck';export {useTravelAutoMic} from './features/russianTravel/useTravelAutoMic';",resolveDir:process.cwd()},bundle:true,platform:'node',format:'cjs',jsx:'automatic',write:false,external:['react','react/jsx-runtime'],plugins:[{name:'os-boundaries',setup(b){b.onResolve({filter:/.*/},a=>mocks[a.path]?{path:a.path,namespace:'mock'}:undefined);b.onLoad({filter:/.*/,namespace:'mock'},a=>({contents:mocks[a.path],loader:'js'}));}}]});
 const m={exports:{}};new Function('module','exports','require',built.outputFiles[0].text)(m,m.exports,require);const a=m.exports;
 let tree,hook,checks=0;const samples=[],results=[];
 const speak=(text,slow,done,error)=>samples.push({text,done,error});const stop=()=>state.calls.push(['tts-stop']);
 function Probe(props){hook=a.useTravelAutoMic({...props,speak,stop});return hook.micReady?React.createElement(a.SpeakCheck,{key:props.itemKey,text:props.text,locale:'ru-RU',autoStart:hook.micReady,roomMode:true,compact:true,recordActivity:false,reuseGrantedPermission:props.reuseGrantedPermission??true,onResult:r=>results.push(r)}):null;}
 const render=async props=>act(async()=>{if(tree)tree.update(React.createElement(Probe,props));else tree=create(React.createElement(Probe,props));});
 const starts=()=>state.calls.filter(c=>c[0]==='start');const wait=()=>act(async()=>new Promise(r=>setTimeout(r,480)));
 try{
  // Android's microphone permission Activity backgrounds the lesson. Completing
  // that round trip must not read the narrator again or request permission forever.
  const emit=status=>{for(const fn of state.listeners)fn(status);};
  let grant;let permissionRequests=0;
  state.permission=()=>{permissionRequests++;emit('background');return new Promise(resolve=>{grant=()=>{state.permissionGranted=true;resolve({granted:true});};});};
  await render({itemKey:'permission-roundtrip',text:'Здравствуйте!',enabled:true});
  const completedSample=samples.at(-1);await act(async()=>completedSample.done());await wait();
  assert.equal(permissionRequests,1);assert.equal(hook.micReady,false);checks+=2;
  await act(async()=>{grant();emit('active');});
  assert.equal(samples.length,1,'permission return must not replay the completed sample');checks++;
  await wait();assert.equal(starts().length,1,'permission return gives the learner the microphone');assert.equal(permissionRequests,1,'reuse permission after the OS granted it');checks+=2;
  await act(async()=>state.events.start());
  for(let i=0;i<3;i++){
   const aborted=state.calls.filter(c=>c[0]==='abort').length;await act(async()=>emit('background'));const before=starts().length;assert.equal(state.calls.filter(c=>c[0]==='abort').length,aborted+1,'background aborts the active capture');checks++;
   await wait();assert.equal(starts().length,before,'never record in background');checks++;
   await act(async()=>emit('active'));await wait();
   assert.equal(samples.length,1,'completed sample never repeats on foreground churn');checks++;await act(async()=>state.events.start());
  }
  await act(async()=>state.events.start());await act(async()=>{state.events.result({isFinal:true,results:[{transcript:'Здравствуйте!'}]});state.events.end();});assert.equal(results.at(-1).score,100);checks++;
  state.permissionGranted=false;state.permission=async()=>({granted:true});
  for(const [itemKey,text] of [['sentence','Где метро?'],['word','метро']]){
   const before=starts().length;await render({itemKey,text,enabled:true});assert.equal(samples.at(-1).text,text);checks++;
   await wait();assert.equal(starts().length,before,'mic must not record the narrator');checks++;
   await act(async()=>samples.at(-1).done());await wait();assert.equal(starts().length,before+1,'real SpeakCheck starts without pressing a button');checks++;
   assert.deepEqual(starts().at(-1)[1],{lang:'ru-RU',interimResults:true,continuous:false,maxAlternatives:5,contextualStrings:[text],requiresOnDeviceRecognition:false,addsPunctuation:false});checks++;
   await act(async()=>state.events.start());await act(async()=>{state.events.result({isFinal:true,results:[{transcript:text}]});state.events.end();});assert.equal(results.at(-1).score,100);checks++;
  }
  await render({itemKey:'denied',text:'банк',enabled:true});state.permission=async()=>({granted:false});let count=starts().length;await act(async()=>samples.at(-1).done());await wait();assert.equal(starts().length,count);assert.ok(tree.root.findAllByType('Text').some(n=>n.children.join('').includes('اجازهٔ میکروفن')));checks+=2;
  await render({itemKey:'study',text:'такси',enabled:true,autoMic:false});assert.equal(samples.at(-1).text,'такси');await act(async()=>samples.at(-1).done());await wait();assert.equal(starts().length,count);checks+=2;
  // Android-16 fix (react-native#53887): the default non-travel path now ALSO reads the OS
  // permission first, so an already-granted mic starts without re-opening the system dialog
  // (which would hang forever on Android 16). reuseGrantedPermission is subsumed by this.
  state.permissionGranted=true;state.permission=async()=>{throw Error('already-granted mic must not re-request on Android 16')};const permissionReads=state.calls.filter(c=>c[0]==='permission-read').length;const beforeOther=starts().length;await render({itemKey:'other-course-contract',text:'тест',enabled:true,reuseGrantedPermission:false});await act(async()=>samples.at(-1).done());await wait();assert.equal(state.calls.filter(c=>c[0]==='permission-read').length,permissionReads+1,'the default path reads the OS permission first too');assert.equal(starts().length,beforeOther+1,'already-granted mic starts without re-requesting');checks+=2;count=starts().length;
  state.permissionGranted=false;state.permission=async()=>({granted:true});await render({itemKey:'background',text:'аптека',enabled:true});await act(async()=>samples.at(-1).done());await act(async()=>{for(const fn of state.listeners)fn('background');});await wait();assert.equal(starts().length,count,'background cancels pending recognizer startup');checks++;
  let allow;state.permission=()=>new Promise(r=>allow=r);await act(async()=>{for(const fn of state.listeners)fn('active');});await act(async()=>samples.at(-1).done());await wait();assert.ok(allow);checks++;
  await act(async()=>tree.unmount());tree=null;await act(async()=>allow({granted:true}));assert.equal(starts().length,count,'late permission after departure cannot capture');assert.equal(state.activity,0);checks+=2;
  const result={result:'PASS',checks,realComponents:['useTravelAutoMic','SpeakCheck'],automaticSentenceAndWordReading:true,automaticNativeMicWithoutTap:true,permissionDenialHandled:true,permissionActivityDoesNotReplayOperator:true,alreadyGrantedTravelPermissionNotRequestedAgain:true,backgroundNeverRecords:true,otherCoursesKeepDefaultPermissionPath:true,latePermissionAndBackgroundCancelled:true,otherCourseActivityUntouched:true,boundaries:'simulated Android TTS, permissions and recognizer; not a physical device audio test'};fs.writeFileSync('reports/russian-travel/speech-handoff-tests.json',JSON.stringify(result,null,2)+'\n');console.log(result);
 }finally{if(tree)await act(async()=>tree.unmount());}
})().catch(e=>{console.error(e);process.exitCode=1;});
