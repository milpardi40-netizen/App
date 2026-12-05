const assert = require('node:assert/strict');
const fs = require('node:fs');
const esbuild = require('esbuild');
const React = require('react');
const { act, create } = require('react-test-renderer');
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
globalThis.__chunkStorage = new Map();
globalThis.__wakeCalls = [];
globalThis.__appState = { currentState: 'active', addEventListener: (_, callback) => { globalThis.__stateChanged = callback; return { remove() {} }; } };
const mocks = {
  'expo-router': `export const useRouter=()=>({push:target=>{globalThis.__restartNavigation=target;}});`,
  '@/lib/levelRestart': `export const prepareLevelRestart=async(pathname,id)=>({pathname,params:{id,fromStart:'1'}});`,
  // The real per-language erase is proved by verify-restart-reset.cjs against the real stores;
  // this gate owns the UI lifecycle, so the course wiring is a recording double here.
  '@/lib/restartCourse': `export const restartLanguageOf=p=>p==='/course/lesson'?'en':p.split('/')[2];export const assertRestartLanguage=()=>{};export const restartCourseFor=async language=>({lessons:[{id:'long',levelId:0},{id:'other',levelId:0},{id:'first',levelId:1},{id:'current',levelId:1}],resetSessions:async ids=>{globalThis.__restartErased=[...(globalThis.__restartErased||[]),['sessions',language,ids]]},resetProgress:async ids=>{globalThis.__restartErased=[...(globalThis.__restartErased||[]),['progress',language,ids]]},setCurrentLesson:async id=>{globalThis.__restartPointer=id}});`,
  './restartCourse': `export const restartLanguageOf=p=>p==='/course/lesson'?'en':p.split('/')[2];export const assertRestartLanguage=()=>{};export const restartCourseFor=async language=>({lessons:[{id:'long',levelId:0},{id:'other',levelId:0},{id:'first',levelId:1},{id:'current',levelId:1}],resetSessions:async ids=>{globalThis.__restartErased=[...(globalThis.__restartErased||[]),['sessions',language,ids]]},resetProgress:async ids=>{globalThis.__restartErased=[...(globalThis.__restartErased||[]),['progress',language,ids]]},setCurrentLesson:async id=>{globalThis.__restartPointer=id}});`,
  '@/lib/restartConfirm': `export const confirmRestart=async scope=>{globalThis.__restartConfirms=[...(globalThis.__restartConfirms||[]),scope];return globalThis.__restartAnswer!==false;};`,
  './LocalizedText': `export const LocalizedText='Text';`,
  'react-native': `export const View='View',Pressable='Pressable',ScrollView='ScrollView',Modal='Modal';export const StyleSheet={create:x=>x};export const useWindowDimensions=()=>globalThis.__viewport||({width:360,height:480});export const AppState=globalThis.__appState,Platform={OS:'android'};export const Animated={View:'AnimatedView',Value:class{setValue(){}},parallel:()=>({start(){}}),spring:()=>({}),timing:()=>({})};`,
  'expo-keep-awake': `export const activateKeepAwakeAsync=async()=>{globalThis.__wakeCalls.push('activate')};export const deactivateKeepAwake=async()=>{globalThis.__wakeCalls.push('deactivate')};`,
  'react-native-safe-area-context': `export const useSafeAreaInsets=()=>({top:24,bottom:16,left:0,right:0});`,
  'lucide-react-native': `export const ArrowLeft='ArrowLeft',BookOpenCheck='BookOpenCheck',CheckCircle2='CheckCircle2',Flame='Flame',RefreshCw='RefreshCw',RotateCcw='RotateCcw',Trophy='Trophy',Activity='Activity',AlertCircle='AlertCircle',AlertTriangle='AlertTriangle',ArrowDownToLine='ArrowDownToLine',ArrowLeftRight='ArrowLeftRight',ArrowRight='ArrowRight',ArrowRightLeft='ArrowRightLeft',ArrowUpRight='ArrowUpRight',AudioLines='AudioLines',Award='Award',BadgeCheck='BadgeCheck',Bell='Bell',BellOff='BellOff',BellRing='BellRing',BookMarked='BookMarked',BookOpen='BookOpen',Bookmark='Bookmark',Bot='Bot',Brain='Brain',Briefcase='Briefcase',Bug='Bug',CalendarDays='CalendarDays',Check='Check',ChevronDown='ChevronDown',ChevronLeft='ChevronLeft',ChevronRight='ChevronRight',ChevronUp='ChevronUp',CircleHelp='CircleHelp',ClipboardCheck='ClipboardCheck',ClipboardList='ClipboardList',Clock='Clock',Clock3='Clock3',Cloud='Cloud',Coffee='Coffee',Compass='Compass',CornerUpLeft='CornerUpLeft',Database='Database',Download='Download',Dumbbell='Dumbbell',Ear='Ear',Eye='Eye',EyeOff='EyeOff',FileAudio='FileAudio',FileCheck2='FileCheck2',Fingerprint='Fingerprint',Flag='Flag',Gift='Gift',Globe='Globe',GraduationCap='GraduationCap',Headphones='Headphones',Heart='Heart',HeartHandshake='HeartHandshake',Home='Home',KeyRound='KeyRound',Languages='Languages',Layers='Layers',Library='Library',LifeBuoy='LifeBuoy',Lightbulb='Lightbulb',Link2='Link2',ListChecks='ListChecks',ListFilter='ListFilter',ListOrdered='ListOrdered',Lock='Lock',LockKeyhole='LockKeyhole',LogOut='LogOut',Mail='Mail',MessageCircle='MessageCircle',MessageSquareQuote='MessageSquareQuote',MessageSquareWarning='MessageSquareWarning',MessagesSquare='MessagesSquare',Mic='Mic',Mic2='Mic2',Palette='Palette',PartyPopper='PartyPopper',Pause='Pause',PenLine='PenLine',Pencil='Pencil',PencilLine='PencilLine',Plane='Plane',Play='Play',Podcast='Podcast',Repeat='Repeat',RotateCw='RotateCw',Search='Search',Send='Send',Settings2='Settings2',ShieldAlert='ShieldAlert',ShieldCheck='ShieldCheck',SkipBack='SkipBack',SkipForward='SkipForward',Smartphone='Smartphone',Snail='Snail',Sparkles='Sparkles',Sprout='Sprout',Square='Square',Star='Star',Target='Target',Timer='Timer',Trash2='Trash2',Type='Type',Unlock='Unlock',UserRound='UserRound',Users='Users',Volume2='Volume2',X='X';`,
  '@/components/LocalizedText': `export const LocalizedText='Text';`,
  '@/components/EnglishSupplementTask': `export const EnglishPalette=new Proxy({},{get:()=> '#5146E5'});`,
  '@/lib/theme': `export const Typography={fontFamily:'Test'};`,
  '@/lib/haptics': `export const hapticTap=()=>{};`,
  '@react-native-async-storage/async-storage': `export default {getItem:async key=>globalThis.__chunkStorage.get(key)??null,setItem:async(key,value)=>{if(globalThis.__storageFail)throw Error('unavailable');globalThis.__chunkStorage.set(key,value)}};`,
};
async function bundle(contents) {
  const output = await esbuild.build({ stdin: { contents, resolveDir: process.cwd() }, bundle:true,platform:'node',format:'cjs',write:false,jsx:'automatic',external:['react','react/jsx-runtime'], plugins:[{name:'feature-mocks',setup(build){
    build.onResolve({filter:/.*/},args=>mocks[args.path]?{path:args.path,namespace:'mock'}:/learningChanges$/.test(args.path)?{path:'changes',namespace:'mock'}:undefined);
    build.onLoad({filter:/.*/,namespace:'mock'},args=>({contents:mocks[args.path]||'export const notifyLearningChange=()=>{};export const positionTimestamp=()=>new Date().toISOString();',loader:'js'}));
  }}] });
  const module={exports:{}};new Function('module','exports','require',output.outputFiles[0].text)(module,module.exports,require);return module.exports;
}
(async()=>{
  const api=await bundle(`export * from './hooks/useForegroundKeepAwake';export * from './lib/lessonRestart';export * from './lib/lessonChunks';export {default as Celebration} from './components/LessonCelebration';export {LessonRestartActions} from './components/LessonRestartActions';`);
  let tree;
  function Screen(){api.useForegroundKeepAwake();return null;}
  await act(async()=>{tree=create(React.createElement(Screen));});
  assert.deepEqual(globalThis.__wakeCalls,['activate']);
  await act(async()=>{globalThis.__appState.currentState='background';globalThis.__stateChanged();});
  assert.equal(globalThis.__wakeCalls.at(-1),'deactivate');
  await act(async()=>{globalThis.__appState.currentState='active';globalThis.__stateChanged();});
  assert.equal(globalThis.__wakeCalls.at(-1),'activate');
  await act(async()=>{tree.unmount();});
  assert.equal(globalThis.__wakeCalls.at(-1),'deactivate');
  const order=[];let release;
  const lease=api.foregroundWakeLease(()=>new Promise(resolve=>{order.push('start');release=resolve;}),async()=>order.push('release'));
  const activating=lease.setActive(true);await Promise.resolve();await Promise.resolve();
  const closing=lease.dispose();release();await activating;await closing;
  assert.deepEqual(order,['start','release'],'late native activation is released after background/unmount');
  const throwing=api.foregroundWakeLease(async()=>{throw Error('unsupported');},async()=>{});
  await throwing.setActive(true);await throwing.dispose();

  const key='milo_lesson_chunks_done_v1';
  globalThis.__chunkStorage.set(key,JSON.stringify({long:[1,2,3],other:[1,2]}));
  const a=await api.prepareLessonRestart('/course/lesson','long');
  const b=await api.prepareLessonRestart('/course/lesson','long');
  assert.equal(a.params.id,'long');assert.equal(a.params.fromStart,'1');assert.notEqual(a.params.restartToken,b.params.restartToken);
  assert.deepEqual(JSON.parse(globalThis.__chunkStorage.get(key)),{other:[1,2]});
  assert.deepEqual(globalThis.__restartErased.slice(-2),[['sessions','en',['long']],['progress','en',['long']]],'the single-lesson restart erases that lesson only');
  assert.equal(globalThis.__restartPointer,'long');
  assert.equal(api.lessonChunks('long',50,await api.loadCompletedChunks('long')).start,0);
  await Promise.all([api.markChunkDone('other',3),api.resetLessonChunks('long')]);
  assert.deepEqual(await api.loadCompletedChunks('other'),[1,2,3]);
  assert.equal(api.firstLessonInLevel([{id:'pre',levelId:0},{id:'a2-first',levelId:2},{id:'a2-second',levelId:2}],2).id,'a2-first');
  globalThis.__storageFail=true;await assert.rejects(()=>api.prepareLessonRestart('/course/lesson','long'));globalThis.__storageFail=false;

  const stats={sentences:50,practiceTotal:8,practiceFirstTry:5,practiceSeconds:120,speakingAverage:80,assessmentTotal:8,assessmentCorrect:7,streak:20,streakExtendedToday:true};
  const props={visible:true,lessonTitle:'عنوان بلند درس برای آزمایش',stats,hasNextLesson:true,onContinue(){},onRestart:async()=>{},dueReviews:42,onReview(){},newAchievements:Array.from({length:8},(_,id)=>({id:String(id),title:'مدال '+id,description:'توضیح کامل مدال بدون حذف محتوا'})),levelFinished:{title:'سطح پایان‌یافته',lessons:31,onStart(){}}};
  await act(async()=>{tree=create(React.createElement(api.Celebration,{...props,position:{index:7,total:29,levelTitle:'سطح A1'},nextLessonTitle:'ساعت و تقویم کاربردی'}));});
  const card=tree.root.findByType('AnimatedView');
  const flatten=style=>Object.assign({},...(Array.isArray(style)?style:[style]));
  assert.equal(flatten(card.props.style).maxHeight,408,'480px height minus safe areas and margins');
  const scroll=tree.root.findByType('ScrollView');
  const byLabel=label=>tree.root.findAllByType('Pressable').filter(node=>node.props.accessibilityLabel===label);
  const bodyTexts=()=>scroll.findAllByType('Text').map(node=>node.children.join(''));
  // One screen, one primary action: the destructive restart is behind «گزینه‌های دیگر».
  assert.equal(scroll.findAllByType('Pressable').filter(node=>node.props.accessibilityLabel==='شروع از ابتدای این درس').length,0,'the destructive restart stays hidden until the sheet opens');
  assert.equal(byLabel('مرور کامل سطح').length,1,'a level end offers exactly one next step: the chapter review');
  assert.equal(byLabel('مرور کارت‌های سررسید').length,0,'due cards never compete with the chapter review');
  assert.ok(bodyTexts().includes('\u062f\u0631\u0633 \u06f7 \u0627\u0632 \u06f2\u06f9'),'the modal names the lesson place inside its level');
  assert.equal(scroll.findAllByType('Pressable').filter(node=>node.props.accessibilityLabel==='درس بعدی').length,0,'the primary action is pinned outside the scrolling body');
  assert.equal(byLabel('درس بعدی').length,1,'one pinned primary action');
  const more=()=>byLabel('گزینه‌های دیگر')[0];
  await act(async()=>{more().props.onPress();});
  assert.equal(scroll.findAllByType('Text').filter(node=>node.children.join('').startsWith('مدال ')).length,8,'all medals remain available inside scroll');
  assert.ok(bodyTexts().includes('\u06f5/\u06f8'),'the raw challenge count is still reachable in the sheet');
  const restart=()=>tree.root.findAllByType('Pressable').find(node=>node.props.accessibilityLabel==='شروع از ابتدای این درس');
  assert.ok(restart(),'the restart appears only inside the opened sheet');
  let count=0,complete;
  await act(async()=>{tree.update(React.createElement(api.Celebration,{...props,onRestart:()=>{count++;return new Promise(resolve=>{complete=resolve;});}}));});
  await act(async()=>{restart().props.onPress();restart().props.onPress();});assert.equal(count,1);assert.equal(restart().props.disabled,true);
  await act(async()=>{complete();});assert.equal(restart().props.disabled,false);
  globalThis.__viewport={width:640,height:320};
  await act(async()=>{tree.update(React.createElement(api.Celebration,{...props,onRestart:async()=>{throw Error('failed');}}));});
  assert.equal(flatten(tree.root.findByType('AnimatedView').props.style).maxHeight,248);
  await act(async()=>{restart().props.onPress();});assert.ok(tree.root.findAllByType('Text').some(node=>node.props.accessibilityRole==='alert'));
  await act(async()=>{tree.update(React.createElement(api.Celebration,{...props,levelFinished:undefined}));});
  assert.equal(byLabel('مرور کارت‌های سررسید').length,1,'mid-level the due cards become the single next step');
  assert.equal(byLabel('مرور کامل سطح').length,0,'no chapter review is offered mid-level');
  await act(async()=>{tree.update(React.createElement(api.Celebration,{...props,levelFinished:undefined,dueReviews:0}));});
  assert.equal(byLabel('مرور جمله‌های خطادار').length,1,'with nothing due the missed sentences become the next step');
  await act(async()=>{tree.unmount();});
  await act(async()=>{tree=create(React.createElement(api.LessonRestartActions,{lessonPath:'/learn/ru/lesson',firstLessonId:'first',lessonId:'current'}));});
  const restartButtons=tree.root.findAllByType('Pressable');
  assert.deepEqual(restartButtons.map(node=>node.props.accessibilityLabel),['شروع از ابتدای سطح','شروع از ابتدای این درس']);
  for (const node of restartButtons) {
    const style=flatten(node.props.style({pressed:false}));
    assert.equal(style.minHeight,44);assert.equal(style.flex,1);assert.equal(style.minWidth,0);
    const label=node.findByType('Text');assert.equal(label.props.numberOfLines,1);assert.equal(label.props.adjustsFontSizeToFit,true);
    assert.equal(flatten(label.props.style).fontSize,11);assert.equal(flatten(label.props.style).lineHeight,16);
    assert.equal(node.findByType('RotateCcw').props.size,13);
  }
  globalThis.__restartConfirms=[];globalThis.__restartNavigation=null;
  await act(async()=>{restartButtons[1].props.onPress();});
  assert.deepEqual(globalThis.__restartConfirms,['lesson'],'the lesson button asks before erasing');
  assert.equal(globalThis.__restartNavigation.params.id,'current');
  globalThis.__restartAnswer=false;globalThis.__restartConfirms=[];globalThis.__restartNavigation=null;
  await act(async()=>{restartButtons[0].props.onPress();});
  assert.deepEqual(globalThis.__restartConfirms,['level'],'the level button asks before erasing');
  assert.equal(globalThis.__restartNavigation,null,'a cancelled confirmation changes nothing');
  globalThis.__restartAnswer=true;globalThis.__restartConfirms=[];
  await act(async()=>{restartButtons[0].props.onPress();});
  assert.deepEqual(globalThis.__restartConfirms,['level']);
  assert.equal(globalThis.__restartNavigation.params.fromStart,'1');
  await act(async()=>{tree.unmount();});
  for(const file of ['components/RussianHome.tsx','components/TurkishHome.tsx','components/StarterHome.tsx','app/lang/index.tsx','components/arabic/ArabicHomeScreen.tsx','components/RussianLibrary.tsx','components/TurkishLibrary.tsx','components/StarterLibrary.tsx','app/lang/library.tsx','components/arabic/ArabicLibraryScreen.tsx'])assert.ok(fs.readFileSync(file,'utf8').includes('<LessonRestartActions'),file);
  for(const file of ['components/RussianLesson.tsx','components/TurkishLesson.tsx','components/StarterLesson.tsx','components/EnglishLessonRoute.tsx','components/arabic/ArabicLessonScreen.tsx'])assert.ok(fs.readFileSync(file,'utf8').includes('<LessonCelebration onRestart='),file);
  console.log('Foreground wake lifecycle, delayed-activation cleanup, same-route restart tokens, selected-level targeting, chunk reset/isolation, small/landscape modal bounds, one smart next step, progressive-disclosure sheet with all medals, pinned action and retry guards passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
