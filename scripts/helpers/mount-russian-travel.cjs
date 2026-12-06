const esbuild=require('esbuild'),React=require('react'),assert=require('node:assert/strict');
const {create,act}=require('react-test-renderer');
globalThis.IS_REACT_ACT_ENVIRONMENT=true;
module.exports=async function mountTravelHarness(){
 globalThis.__travelTest={disk:new Map(),writes:[],reads:[],speech:[],routes:[],params:{},focus:true,enabled:true,readFail:false,writeFail:false};
 const state=globalThis.__travelTest;
const mocks={
 '@/lib/russianTravel/book/sourceAssets':`export const SOURCE_PAGE_ASSETS=Object.fromEntries(Array.from({length:236},(_,i)=>[i+1,i+1]));`,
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
 const built=await esbuild.build({entryPoints:['features/russianTravel/TravelScreen.tsx'],bundle:true,platform:'node',format:'cjs',write:false,jsx:'automatic',loader:{'.jpg':'dataurl','.png':'dataurl','.webp':'dataurl'},external:['react','react/jsx-runtime'],plugins:[{name:'travel-boundaries',setup(b){
  b.onResolve({filter:/.*/},a=>mocks[a.path]?{path:a.path,namespace:'mock'}:undefined);
  b.onLoad({filter:/.*/,namespace:'mock'},a=>({contents:mocks[a.path],loader:'js'}));
 }}]});
 const m={exports:{}};new Function('module','exports','require',built.outputFiles[0].text)(m,m.exports,require);const Screen=m.exports.default;

 let view;
 const text=()=>view.root.findAllByType('Text').map(n=>n.children.filter(x=>typeof x==='string'||typeof x==='number').join(''));
 const button=label=>{const b=view.root.findAllByType('Pressable').find(n=>n.props.accessibilityLabel===label||(!n.props.accessibilityLabel&&['button','radio'].includes(n.props.accessibilityRole)&&n.findAllByType('Text').some(t=>t.children.join('')===label)));assert.ok(b,`missing ${label}`);return b;};
 const tap=async label=>{const b=button(label);assert.ok(!b.props.disabled,`disabled ${label}`);await act(async()=>b.props.onPress());};
 return {state,text,tap,get view(){return view;},
  async mount(params={}){state.params=params;await act(async()=>{view=create(React.createElement(Screen));});},
  async unmount(){if(view){await act(async()=>view.unmount());view=null;}},
 };
};
