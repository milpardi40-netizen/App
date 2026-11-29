const assert=require('node:assert/strict'),fs=require('node:fs'),esbuild=require('esbuild'),React=require('react');
const {create,act}=require('react-test-renderer');
globalThis.IS_REACT_ACT_ENVIRONMENT=true;
globalThis.__travelAppListeners=new Set();
const built=esbuild.buildSync({stdin:{contents:fs.readFileSync('features/russianTravel/useTravelAutoMic.ts','utf8').replace("import { AppState } from 'react-native';","const AppState={currentState:'active',addEventListener:(_:string,fn:(s:string)=>void)=>{(globalThis as any).__travelAppListeners.add(fn);return {remove:()=>(globalThis as any).__travelAppListeners.delete(fn)}}};"),loader:'ts',resolveDir:require('node:path').resolve('features/russianTravel')},bundle:true,platform:'node',format:'cjs',write:false,external:['react']});
const m={exports:{}};new Function('module','exports','require',built.outputFiles[0].text)(m,m.exports,require);
(async()=>{
 const calls=[];let stops=0,value,view,checks=0;
 const stop=()=>{stops++;};
 const speak=(text,slow,done,error)=>calls.push({text,slow,done,error});
 const Probe=p=>{value=m.exports.useTravelAutoMic({...p,speak,stop});return null;};
 const render=async p=>act(async()=>{if(view)view.update(React.createElement(Probe,p));else view=create(React.createElement(Probe,p));});
 try{
  await render({text:'Где метро?',enabled:false});assert.equal(calls.length,0);checks++;
  await render({text:'Где метро?',enabled:true});assert.equal(calls.length,1);assert.equal(value.micReady,false);checks+=2;
  const first=calls.at(-1);await act(async()=>first.done());assert.equal(value.micReady,true);checks++;
  await act(async()=>value.cancel());await act(async()=>first.done());assert.equal(value.micReady,false,'late TTS callback cannot rearm after stop');checks++;
  await act(async()=>value.replay());assert.equal(value.micReady,false);await act(async()=>calls.at(-1).error());assert.equal(value.micReady,false);assert.equal(value.failed,true);checks+=3;
  await act(async()=>value.replay());const stale=calls.at(-1);
  await render({text:'Спасибо!',enabled:true});assert.equal(calls.at(-1).text,'Спасибо!');await act(async()=>stale.done());assert.equal(value.micReady,false,'old sentence cannot arm next sentence');checks+=2;
  await act(async()=>calls.at(-1).done());assert.equal(value.micReady,true);checks++;
  await act(async()=>{for(const f of globalThis.__travelAppListeners)f('background');});assert.equal(value.micReady,false,'background stops microphone');checks++;
  const hidden=calls.at(-1);await act(async()=>hidden.done());assert.equal(value.micReady,false);checks++;
  const completedCount=calls.length;await act(async()=>{for(const f of globalThis.__travelAppListeners)f('active');});assert.equal(calls.length,completedCount,'return resumes the learner turn without replay');assert.equal(value.micReady,true);checks+=2;
  await render({text:'Спасибо!',enabled:true,autoMic:false});assert.equal(calls.length,completedCount,'switching to study does not repeat a completed sample');assert.equal(value.micReady,false);checks+=2;
  await render({text:'Спасибо!',enabled:true,autoMic:true});assert.equal(calls.length,completedCount,'switching back gives the learner the microphone');assert.equal(value.micReady,true);checks+=2;
  const old=calls.at(-1);await render({text:'Спасибо!',enabled:false});assert.equal(value.micReady,false);await act(async()=>old.done());assert.equal(value.micReady,false,'blur/sheet/choice mode cannot rearm');checks+=2;
  await render({text:'Спасибо!',enabled:true});assert.equal(value.micReady,true,'focus return retains actual completion');assert.equal(calls.length,completedCount,'focus return never restarts the operator');checks+=2;
  await render({text:'Спасибо!',enabled:false});const count=calls.length;await render({text:'Пожалуйста!',enabled:false});assert.equal(calls.length,count,'disabled sequence text changes do not autoplay');checks++;
  await act(async()=>value.replay(false,true));assert.equal(calls.at(-1).text,'Пожалуйста!');await act(async()=>calls.at(-1).done());assert.equal(value.micReady,false,'manual audio in choice mode never opens mic');checks+=2;
  await render({text:'Пожалуйста!',enabled:true});const pending=calls.at(-1);const before=stops;await act(async()=>view.unmount());view=null;assert.ok(stops>before);await act(async()=>pending.done());checks++;
  await render({text:'метро',itemKey:'word-one',enabled:true,autoMic:false});const study=calls.at(-1);assert.equal(study.text,'метро');await act(async()=>study.done());assert.equal(value.micReady,false,'study mode reads automatically without recording');checks+=2;
  const previousCount=calls.length;await render({text:'метро',itemKey:'word-two',enabled:true,autoMic:true});assert.equal(calls.length,previousCount+1,'identical text in a new item is read again');assert.equal(value.micReady,false);checks+=2;
  const word=calls.at(-1);await act(async()=>word.done());assert.equal(value.micReady,true);await act(async()=>word.error());assert.equal(value.failed,false,'one successful completion cannot later turn into a failure');checks+=2;
  await render({text:'банк',itemKey:'word-three',enabled:true,autoMic:true});assert.equal(value.micReady,false,'next word never inherits microphone readiness');const failed=calls.at(-1);await act(async()=>failed.error());await act(async()=>failed.done());assert.equal(value.micReady,false,'failed sample cannot later open the mic');checks+=2;
  await render({text:'такси',itemKey:'word-four',enabled:true,autoMic:true});const instant=calls.at(-1);await act(async()=>{for(const f of globalThis.__travelAppListeners)f('background');instant.done();});assert.equal(value.micReady,false,'background invalidation is immediate');checks++;
  const interruptedCount=calls.length;await act(async()=>{for(const f of globalThis.__travelAppListeners)f('active');});assert.equal(calls.length,interruptedCount+1,'an interrupted sample still needs a successful playback');assert.equal(value.micReady,false);checks+=2;
  await act(async()=>calls.at(-1).done());const resumedCount=calls.length;await render({text:'такси',itemKey:'word-four',enabled:true});assert.equal(calls.length,resumedCount,'ordinary rerenders do not replay');checks++;
  await act(async()=>value.replay());assert.equal(calls.length,resumedCount+1,'manual replay is still available');assert.equal(value.micReady,false,'manual replay must finish before recording');await act(async()=>calls.at(-1).done());assert.equal(value.micReady,true);checks+=3;
  const source=fs.readFileSync('features/russianTravel/LinearTravelLesson.tsx','utf8');assert.ok(source.includes('useState(true)'));assert.ok(source.includes('autoStart={handoff.micReady}'));assert.ok(source.includes('recordActivity={false}'));checks+=3;
  const screen=fs.readFileSync('features/russianTravel/TravelScreen.tsx','utf8');assert.ok(screen.includes('onFailure?.();'),'TTS failure is distinct from success');checks++;

  const report={result:'PASS',checks,scope:'real automatic TTS→mic handoff hook, cancellation on text/mode/phase/focus changes, errors never treated as playback success, manual fallback never arms microphone',successfulSampleRetainedAcrossPermissionAndFocus:true,noAutomaticReplayAfterCompletion:true,physicalDeviceVerified:false};fs.writeFileSync('reports/russian-travel/auto-mic-tests.json',JSON.stringify(report,null,2)+'\n');console.log(`PASS: ${checks} automatic travel microphone lifecycle checks.`);
 }finally{if(view)await act(async()=>view.unmount());}
})().catch(e=>{console.error(e);process.exitCode=1;});
