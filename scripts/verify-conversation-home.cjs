const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const React = require('react');
const {act, create} = require('react-test-renderer');
const esbuild = require('esbuild');
const mocks = {
  'react-native': `export const View='View',ScrollView='ScrollView',Pressable='Pressable',ActivityIndicator='ActivityIndicator';export const StyleSheet={create:x=>x};export const Alert={alert:(...args)=>{globalThis.__hubAlert=args}};`,
  'expo-router': `import {useEffect} from 'react';export const useRouter=()=>({push:route=>globalThis.__hubRoutes.push(route)});export const useLocalSearchParams=()=>globalThis.__hubParams;export const useFocusEffect=effect=>useEffect(effect,[effect]);`,
  'lucide-react-native': `export const ChevronLeft='ChevronLeft',CircleHelp='CircleHelp',Headphones='Headphones',Plus='Plus',Search='Search',Trash2='Trash2',UserRound='UserRound',BookOpen='BookOpen',ClipboardList='ClipboardList',MessageCircle='MessageCircle',RefreshCw='RefreshCw',Sparkles='Sparkles',Volume2='Volume2',Activity='Activity',AlertCircle='AlertCircle',AlertTriangle='AlertTriangle',ArrowDownToLine='ArrowDownToLine',ArrowLeft='ArrowLeft',ArrowLeftRight='ArrowLeftRight',ArrowRight='ArrowRight',ArrowRightLeft='ArrowRightLeft',ArrowUpRight='ArrowUpRight',AudioLines='AudioLines',Award='Award',BadgeCheck='BadgeCheck',Bell='Bell',BellOff='BellOff',BellRing='BellRing',BookMarked='BookMarked',BookOpenCheck='BookOpenCheck',Bookmark='Bookmark',Bot='Bot',Brain='Brain',Briefcase='Briefcase',Bug='Bug',CalendarDays='CalendarDays',Check='Check',CheckCircle2='CheckCircle2',ChevronDown='ChevronDown',ChevronRight='ChevronRight',ChevronUp='ChevronUp',ClipboardCheck='ClipboardCheck',Clock='Clock',Clock3='Clock3',Cloud='Cloud',Coffee='Coffee',Compass='Compass',CornerUpLeft='CornerUpLeft',Database='Database',Download='Download',Dumbbell='Dumbbell',Ear='Ear',Eye='Eye',EyeOff='EyeOff',FileAudio='FileAudio',FileCheck2='FileCheck2',Fingerprint='Fingerprint',Flag='Flag',Flame='Flame',Gift='Gift',Globe='Globe',GraduationCap='GraduationCap',Heart='Heart',HeartHandshake='HeartHandshake',Home='Home',KeyRound='KeyRound',Languages='Languages',Layers='Layers',Library='Library',LifeBuoy='LifeBuoy',Lightbulb='Lightbulb',Link2='Link2',ListChecks='ListChecks',ListFilter='ListFilter',ListOrdered='ListOrdered',Lock='Lock',LockKeyhole='LockKeyhole',LogOut='LogOut',Mail='Mail',MessageSquareQuote='MessageSquareQuote',MessageSquareWarning='MessageSquareWarning',MessagesSquare='MessagesSquare',Mic='Mic',Mic2='Mic2',Palette='Palette',PartyPopper='PartyPopper',Pause='Pause',PenLine='PenLine',Pencil='Pencil',PencilLine='PencilLine',Plane='Plane',Play='Play',Podcast='Podcast',Repeat='Repeat',RotateCcw='RotateCcw',RotateCw='RotateCw',Send='Send',Settings2='Settings2',ShieldAlert='ShieldAlert',ShieldCheck='ShieldCheck',SkipBack='SkipBack',SkipForward='SkipForward',Smartphone='Smartphone',Snail='Snail',Sprout='Sprout',Square='Square',Star='Star',Target='Target',Timer='Timer',Trophy='Trophy',Type='Type',Unlock='Unlock',Users='Users',X='X';`,
  '@/components/LocalizedText': `export const LocalizedText='Text',LocalizedTextInput='TextInput';`,
  '@/lib/languages/newCourses': `export const NEW_COURSES={de:{language:'de'},fr:{language:'fr'},es:{language:'es'}};`,
  '@/lib/appResume': `export const readResumeSnapshot=async()=>({language:globalThis.__hubResume});`,
  '@/lib/conversations': `export const listRealContacts=async()=>{globalThis.__hubFetches++;if(globalThis.__hubError)throw Error(globalThis.__hubError);return [...globalThis.__hubContacts]};export const syncMyEnglishLevel=async()=>{};export const ensureSupportConversation=async()=>{globalThis.__hubSupport++;return 'support-id'};export const deleteConversationForMe=async id=>{globalThis.__hubDeleted.push(id)};`,
  '@/lib/sharedLevel': `export const cefrOfLevel=()=> 'Pre-A1',encodeCourseLevels=()=>'',highestLevelOf=()=>null,levelMeta=()=>({color:'#5146E5'}),myAllCompletedLevels=async()=>({}),parseStoredCourseLevels=()=>Object.fromEntries(['en','ru','tr','de','fr','es','ar','iq'].map(l=>[l,{completed:[]}]));`,
  '@/lib/errors': `export const readableSupabaseError=error=>error.message;`,
  '@/lib/supabaseConfig': `export const isSupabaseConfigured=()=>globalThis.__hubConfigured;`,
  '@/lib/features': `export const isLanguageEnabled=()=>true,MANAGEMENT_BUILD=false,RUSSIAN_ONLY_BUILD=false;`,
  '@/lib/format': `export const timeAgo=()=> 'امروز';`,
  '@/lib/theme': `export const Colors={primary:{50:'#F1F7FF',100:'#E9E7FF',400:'#635BFF',500:'#5146E5',600:'#4338CA'},neutral:{0:'#0F172A',100:'#334155',200:'#475569',300:'#475569',400:'#64748B',500:'#94A3B8',800:'#E6EAF0',850:'#FFFFFF',900:'#F8FAFC',950:'#F8FAFF'},success:{500:'#22C55E'},error:{300:'#B91C1C'},onColor:'#FFFFFF'};export const Radius={full:999,lg:16,xl:22},Spacing={sm:8,md:16,lg:24},Typography={fontFamily:'Beiruti',latinFontFamily:'Inter',sizes:{xs:12,sm:14,md:16,lg:20},weights:{bold:'700'}};`,
};
for (const [file,name] of Object.entries({
  '@/components/AppBottomNav':'EnglishNav',
  '@/components/arabic/ArabicBottomNav':'ArabicNav',
  '@/components/RussianBottomNav':'RussianNav',
  '@/components/TurkishBottomNav':'TurkishNav',
  '@/components/iraqi/IraqiBottomNav':'IraqiNav',
  '@/components/StarterBottomNav':'StarterNav',
  '@/components/PageNavigation':'PageNavigation',
  '@/components/SupabaseSetupNotice':'SupabaseSetupNotice',
  '@/components/ChatAlertSettingsCard':'ChatAlertSettingsCard',
})) mocks[file] = `export const ${file.split('/').at(-1)}='${name}';`;
function defaults() {
  Object.assign(globalThis,{IS_REACT_ACT_ENVIRONMENT:true,__hubParams:{language:'en'},__hubResume:null,__hubConfigured:true,__hubContacts:[],__hubRoutes:[],__hubDeleted:[],__hubSupport:0,__hubError:null,__hubFetches:0});
}
async function verify() {
  defaults();
  const outfile = path.resolve('node_modules/.cache/conversation-home-test.cjs');
  await esbuild.build({entryPoints:['features/chat/screens/ConversationsHome.tsx'],outfile,bundle:true,platform:'node',format:'cjs',jsx:'automatic',external:['react','react/jsx-runtime'],plugins:[{name:'hub-platform',setup(b){
    b.onResolve({filter:/.*/},a=>mocks[a.path]?{path:a.path,namespace:'hub-mock'}:undefined);
    b.onLoad({filter:/.*/,namespace:'hub-mock'},a=>({contents:mocks[a.path],loader:'js',resolveDir:process.cwd()}));
  }}]});
  const Home=require(outfile).default;
  let tree;
  const button=label=>tree.root.findAllByType('Pressable').find(n=>n.props.accessibilityLabel===label);
  const text=()=>tree.root.findAllByType('Text').map(n=>n.children.filter(c=>typeof c==='string').join('')).join(' ');
  const mount=async()=>{if(tree)await act(async()=>tree.unmount());await act(async()=>{tree=create(React.createElement(Home))});};
  try {
    for(const [language,name] of Object.entries({en:'انگلیسی',ru:'روسی',tr:'ترکی استانبولی',de:'آلمانی',fr:'فرانسوی',es:'اسپانیایی',ar:'عربی',iq:'عربی عراقی'})) {
      defaults();globalThis.__hubParams={language,lessonId:'stable-id',lessonTitle:'درس فعلی',levelId:'1',situation:'stable-situation'};
      await mount();
      assert.ok(text().includes('تمرین مکالمه')&&text().includes('گفت‌وگوهای من'));
      assert.ok(!/کمک هوشمند|پیام متنی|پیام صوتی|فضای خصوصی تمرین|۳ تا ۶/.test(text()));
      const invites=tree.root.findAllByType('Pressable').filter(n=>n.props.accessibilityLabel==='گفت‌وگوی جدید، افزودن مخاطب');
      assert.equal(invites.length,1,language+': one invitation action in the empty state');
      assert.equal(tree.root.findAllByType('TextInput').length,0,'no empty-list search clutter');
      assert.equal(tree.root.findByType('PageNavigation').props.tone,'light','navigation remains visible on the light header');
      await act(async()=>button(`رفتن به اتاق گفت‌وگوی ${name}`).props.onPress());
      assert.deepEqual(globalThis.__hubRoutes.at(-1),{pathname:'/dialogue-room/[language]',params:{language,lessonId:'stable-id'}});
      await act(async()=>invites[0].props.onPress());
      assert.equal(globalThis.__hubRoutes.at(-1).params.lessonId,'stable-id');
      assert.equal(globalThis.__hubRoutes.at(-1).params.situation,'stable-situation');
      await act(async()=>button('پشتیبانی Milo').props.onPress());
      assert.equal(globalThis.__hubSupport,1,'support remains reachable without a competing card');
      assert.equal(globalThis.__hubRoutes.at(-1).params.support,'1');
    }
    defaults();globalThis.__hubContacts=[{id:'a',conversationId:'chat-a',displayName:'علی',avatarEmoji:'🙂'},{id:'b',conversationId:'chat-b',displayName:'سارا',avatarEmoji:'🙂'}];
    await mount();
    assert.equal(tree.root.findAllByType('TextInput').length,1);
    await act(async()=>tree.root.findByType('TextInput').props.onChangeText('علي'));
    assert.ok(button('گفت‌وگو با علی'));assert.equal(button('گفت‌وگو با سارا'),undefined,'Persian search normalization retained');
    await act(async()=>button('گفت‌وگو با علی').props.onPress());assert.equal(globalThis.__hubRoutes.at(-1).params.conversationId,'chat-a');
    await act(async()=>button('حذف مخاطب و گفتگو با علی').props.onPress({stopPropagation(){}}));
    assert.deepEqual(globalThis.__hubDeleted,[],'opening confirmation does not delete');
    await act(async()=>globalThis.__hubAlert[2].find(a=>a.style==='destructive').onPress());
    assert.deepEqual(globalThis.__hubDeleted,['chat-a']);assert.equal(button('گفت‌وگو با علی'),undefined);
    defaults();globalThis.__hubError='شبکه در دسترس نیست';await mount();
    assert.ok(text().includes('شبکه در دسترس نیست'));
    const count=globalThis.__hubFetches;globalThis.__hubError=null;
    await act(async()=>button('تلاش دوباره برای دریافت مخاطبان').props.onPress());
    assert.equal(globalThis.__hubFetches,count+1);assert.equal(button('تلاش دوباره برای دریافت مخاطبان'),undefined);
    defaults();globalThis.__hubConfigured=false;await mount();assert.equal(button('پشتیبانی Milo'),undefined);
    assert.ok(tree.root.findByType('SupabaseSetupNotice'));
    console.log('PASS conversation home: eight course entries, preserved lesson context/navigation, one invite CTA, support, normalized search, confirmed deletion, offline retry and unconfigured state.');
  } finally {if(tree)await act(async()=>tree.unmount());fs.rmSync(outfile,{force:true});}
}
module.exports={mocks,defaults};
if(require.main===module)verify().catch(error=>{console.error(error);process.exitCode=1;});
