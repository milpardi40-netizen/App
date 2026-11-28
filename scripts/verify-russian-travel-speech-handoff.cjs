// Real travel hook + real shared SpeakCheck. Only OS speech/permission/TTS boundaries are mocked.
const assert=require('node:assert/strict'),fs=require('node:fs'),esbuild=require('esbuild'),React=require('react');
const {create,act}=require('react-test-renderer');globalThis.IS_REACT_ACT_ENVIRONMENT=true;
globalThis.__travelSpeech={events:{},calls:[],permission:async()=>({granted:true}),listeners:new Set(),activity:0};
const state=globalThis.__travelSpeech;
const mocks={
 'react-native':`export const View='View',Pressable='Pressable',StyleSheet={create:x=>x},Platform={OS:'android'},AppState={currentState:'active',addEventListener:(_,fn)=>{globalThis.__travelSpeech.listeners.add(fn);return{remove:()=>globalThis.__travelSpeech.listeners.delete(fn)}}};`,
 'expo-speech-recognition':`import {useEffect,useRef} from 'react';export const useSpeechRecognitionEvent=(name,fn)=>{const r=useRef(fn);r.current=fn;useEffect(()=>{globalThis.__travelSpeech.events[name]=(...a)=>r.current(...a);return()=>delete globalThis.__travelSpeech.events[name]},[name])};export const ExpoSpeechRecognitionModule={isRecognitionAvailable:()=>true,requestPermissionsAsync:()=>globalThis.__travelSpeech.permission(),start:o=>globalThis.__travelSpeech.calls.push(['start',o]),abort:()=>globalThis.__travelSpeech.calls.push(['abort']),stop:()=>globalThis.__travelSpeech.calls.push(['stop'])};`,
 'lucide-react-native':`export const ChevronLeft='Icon',Mic2='Icon',RefreshCw='Icon',Square='Icon',Volume2='Icon';`,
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
 function Probe(props){hook=a.useTravelAutoMic({...props,speak,stop});return hook.micReady?React.createElement(a.SpeakCheck,{key:props.itemKey,text:props.text,locale:'ru-RU',autoStart:hook.micReady,roomMode:true,compact:true,recordActivity:false,onResult:r=>results.push(r)}):null;}
 const render=async props=>act(async()=>{if(tree)tree.update(React.createElement(Probe,props));else tree=create(React.createElement(Probe,props));});
 const starts=()=>state.calls.filter(c=>c[0]==='start');const wait=()=>act(async()=>new Promise(r=>setTimeout(r,480)));
 try{
  for(const [itemKey,text] of [['sentence','Где метро?'],['word','метро']]){
   const before=starts().length;await render({itemKey,text,enabled:true});assert.equal(samples.at(-1).text,text);checks++;
   await wait();assert.equal(starts().length,before,'mic must not record the narrator');checks++;
   await act(async()=>samples.at(-1).done());await wait();assert.equal(starts().length,before+1,'real SpeakCheck starts without pressing a button');checks++;
   assert.deepEqual(starts().at(-1)[1],{lang:'ru-RU',interimResults:true,continuous:false,maxAlternatives:5,contextualStrings:[text],requiresOnDeviceRecognition:false,addsPunctuation:false});checks++;
   await act(async()=>state.events.start());await act(async()=>{state.events.result({isFinal:true,results:[{transcript:text}]});state.events.end();});assert.equal(results.at(-1).score,100);checks++;
  }
  await render({itemKey:'denied',text:'банк',enabled:true});state.permission=async()=>({granted:false});const count=starts().length;await act(async()=>samples.at(-1).done());await wait();assert.equal(starts().length,count);assert.ok(tree.root.findAllByType('Text').some(n=>n.children.join('').includes('اجازهٔ میکروفن')));checks+=2;
  await render({itemKey:'study',text:'такси',enabled:true,autoMic:false});assert.equal(samples.at(-1).text,'такси');await act(async()=>samples.at(-1).done());await wait();assert.equal(starts().length,count);checks+=2;
  state.permission=async()=>({granted:true});await render({itemKey:'background',text:'аптека',enabled:true});await act(async()=>samples.at(-1).done());await act(async()=>{for(const fn of state.listeners)fn('background');});await wait();assert.equal(starts().length,count,'background cancels pending recognizer startup');checks++;
  let allow;state.permission=()=>new Promise(r=>allow=r);await act(async()=>{for(const fn of state.listeners)fn('active');});await act(async()=>samples.at(-1).done());await wait();assert.ok(allow);checks++;
  await act(async()=>tree.unmount());tree=null;await act(async()=>allow({granted:true}));assert.equal(starts().length,count,'late permission after departure cannot capture');assert.equal(state.activity,0);checks+=2;
  const result={result:'PASS',checks,realComponents:['useTravelAutoMic','SpeakCheck'],automaticSentenceAndWordReading:true,automaticNativeMicWithoutTap:true,permissionDenialHandled:true,latePermissionAndBackgroundCancelled:true,otherCourseActivityUntouched:true,boundaries:'simulated Android TTS, permissions and recognizer; not a physical device audio test'};fs.writeFileSync('reports/russian-travel/speech-handoff-tests.json',JSON.stringify(result,null,2)+'\n');console.log(result);
 }finally{if(tree)await act(async()=>tree.unmount());}
})().catch(e=>{console.error(e);process.exitCode=1;});
