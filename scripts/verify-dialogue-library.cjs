const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const esbuild = require('esbuild');
const React = require('react');
const { act, create } = require('react-test-renderer');
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
globalThis.__completed = ['l1'];
globalThis.__best = {};

const mocks = {
  'react-native': `export const View='View', Pressable='Pressable', ScrollView='ScrollView', ActivityIndicator='ActivityIndicator'; export const StyleSheet={create:x=>x,absoluteFillObject:{}};`,
  'expo-router': `import React,{useEffect} from 'react'; export const useRouter=()=>({push:arg=>{ globalThis.__pushed.push(arg); }}); export const useFocusEffect=cb=>{ globalThis.__focusReload=cb; useEffect(()=>cb(),[]); };`,
  'lucide-react-native': `export const ChevronLeft='ChevronLeft', ClipboardCheck='ClipboardCheck', Lock='Lock', MessagesSquare='MessagesSquare',Activity='Activity',AlertCircle='AlertCircle',AlertTriangle='AlertTriangle',ArrowDownToLine='ArrowDownToLine',ArrowLeft='ArrowLeft',ArrowLeftRight='ArrowLeftRight',ArrowRight='ArrowRight',ArrowRightLeft='ArrowRightLeft',ArrowUpRight='ArrowUpRight',AudioLines='AudioLines',Award='Award',BadgeCheck='BadgeCheck',Bell='Bell',BellOff='BellOff',BellRing='BellRing',BookMarked='BookMarked',BookOpen='BookOpen',BookOpenCheck='BookOpenCheck',Bookmark='Bookmark',Bot='Bot',Brain='Brain',Briefcase='Briefcase',Bug='Bug',CalendarDays='CalendarDays',Check='Check',CheckCircle2='CheckCircle2',ChevronDown='ChevronDown',ChevronRight='ChevronRight',ChevronUp='ChevronUp',CircleHelp='CircleHelp',ClipboardList='ClipboardList',Clock='Clock',Clock3='Clock3',Cloud='Cloud',Coffee='Coffee',Compass='Compass',CornerUpLeft='CornerUpLeft',Database='Database',Download='Download',Dumbbell='Dumbbell',Ear='Ear',Eye='Eye',EyeOff='EyeOff',FileAudio='FileAudio',FileCheck2='FileCheck2',Fingerprint='Fingerprint',Flag='Flag',Flame='Flame',Gift='Gift',Globe='Globe',GraduationCap='GraduationCap',Headphones='Headphones',Heart='Heart',HeartHandshake='HeartHandshake',Home='Home',KeyRound='KeyRound',Languages='Languages',Layers='Layers',Library='Library',LifeBuoy='LifeBuoy',Lightbulb='Lightbulb',Link2='Link2',ListChecks='ListChecks',ListFilter='ListFilter',ListOrdered='ListOrdered',LockKeyhole='LockKeyhole',LogOut='LogOut',Mail='Mail',MessageCircle='MessageCircle',MessageSquareQuote='MessageSquareQuote',MessageSquareWarning='MessageSquareWarning',Mic='Mic',Mic2='Mic2',Palette='Palette',PartyPopper='PartyPopper',Pause='Pause',PenLine='PenLine',Pencil='Pencil',PencilLine='PencilLine',Plane='Plane',Play='Play',Podcast='Podcast',RefreshCw='RefreshCw',Repeat='Repeat',RotateCcw='RotateCcw',RotateCw='RotateCw',Search='Search',Send='Send',Settings2='Settings2',ShieldAlert='ShieldAlert',ShieldCheck='ShieldCheck',SkipBack='SkipBack',SkipForward='SkipForward',Smartphone='Smartphone',Snail='Snail',Sparkles='Sparkles',Sprout='Sprout',Square='Square',Star='Star',Target='Target',Timer='Timer',Trash2='Trash2',Trophy='Trophy',Type='Type',Unlock='Unlock',UserRound='UserRound',Users='Users',Volume2='Volume2',X='X';`,
  '@/lib/realAssessment': `export const readRealAssessmentMap = async () => globalThis.__best ?? {};`,
  '@/components/LocalizedText': `export const LocalizedText='Text';`,
  '@/components/PageNavigation': `export const PageNavigation='PageNavigation';`,
  '@/components/ProgressTrack': `export const ProgressTrack='ProgressTrack';`,
  '@/components/EnglishSupplementTask': `export const EnglishPalette=new Proxy({},{get:()=> '#5146E5'});`,
  '@/lib/theme': `export const Radius={}, Spacing={}, Typography={fontFamily:'System',sizes:{}};`,
  '@/lib/format': `export const toPersianDigits=String;`,
};

(async () => {
  globalThis.__pushed = [];
  const outfile = path.resolve('node_modules/.cache/dialogue-library-test.cjs');
  await esbuild.build({ entryPoints: ['components/LessonDialogueLibrary.tsx'], outfile, bundle: true, platform: 'node', format: 'cjs', jsx: 'automatic', external: ['react', 'react/jsx-runtime'], plugins: [{ name: 'library-mocks', setup(build) {
    build.onResolve({ filter: /.*/ }, args => mocks[args.path] ? { path: args.path, namespace: 'library-mock' } : undefined);
    build.onLoad({ filter: /.*/, namespace: 'library-mock' }, args => ({ contents: mocks[args.path], loader: 'js', resolveDir: process.cwd() }));
  }}] });
  const Library = require(outfile).default;
  const levels = [
    { id: 0, title: 'Absolute Beginner', cefr: 'Pre-A1', color: '#94a3b8' },
    { id: 1, title: 'A1', cefr: 'A1', color: '#27A1D6' },
    { id: 2, title: 'سطح بدون درس', cefr: 'B2' },
  ];
  const lessons = [
    { id: 'l1', title: 'سلام و احوالپرسی', levelId: 0 },
    { id: 'l2', title: 'معرفی خود', levelId: 0 },
    { id: 'l3', title: 'آزمودن در فروشگاه', levelId: 1 },
  ];
  const props = {
    language: 'en',
    courseNameFa: 'انگلیسی',
    levels,
    lessons,
    readCompleted: async () => globalThis.__completed.slice(),
    readBest: async () => globalThis.__best,
    BottomNav: 'BottomNav',
    backFallback: '/lang',
    assessmentPath: '/lang/assessment',
  };
  let tree;
  const button = label => tree.root.findAllByType('Pressable').find(node => node.props.accessibilityLabel === label);
  const text = () => tree.root.findAllByType('Text').map(node =>
    node.children.filter(child => typeof child === 'string').join(''),
  ).join(' ');

  await act(async () => { tree = create(React.createElement(Library, props)); });

  assert.ok(text().includes('Absolute Beginner'), 'first level section renders');
  assert.ok(text().includes('A1'), 'second level section renders');
  assert.ok(!text().includes('سطح بدون درس'), 'levels without lessons are hidden');
  assert.ok(text().includes('گفت‌وگوهای درس‌های انگلیسی'), 'heading renders');
  assert.ok(text().includes('1 از 3 گفت‌وگو باز است'), 'open count summary renders');

  // Locked lessons are visible but disabled; completed ones are tappable.
  const openL1 = button('گفت‌وگوی درس 1: سلام و احوالپرسی');
  const lockedL2 = button('درس 2: معرفی خود؛ با تکمیل این درس باز می‌شود');
  const lockedL3 = button('درس 1: آزمودن در فروشگاه؛ با تکمیل این درس باز می‌شود');
  assert.ok(openL1, 'completed lesson opens');
  assert.ok(lockedL2, 'unfinished lesson stays visible as locked');
  assert.ok(lockedL3, 'unfinished lesson in the next level stays locked');
  assert.equal(openL1.props.accessibilityState.disabled, false);
  assert.equal(lockedL2.props.accessibilityState.disabled, true);
  assert.equal(lockedL3.props.accessibilityState.disabled, true);

  // Every unlocked row carries a «سنجش واقعی» chip that opens the per-lesson assessment.
  const assessL1 = button('سنجش واقعی «سلام و احوالپرسی»');
  assert.ok(assessL1, 'assessment chip renders for a completed lesson');
  assert.equal(button('سنجش واقعی «سلام و احوالپرسی»؛ بهترین نتیجه 90٪'), undefined, 'no best badge before any attempt');
  globalThis.__pushed = [];
  await act(async () => { assessL1.props.onPress(); });
  assert.deepEqual(globalThis.__pushed, [{ pathname: '/lang/assessment', params: { lessonId: 'l1' } }]);

  // Best result badge appears after an attempt and updates the summary line.
  globalThis.__best = { l1: { percent: 90 } };
  await act(async () => { await globalThis.__focusReload(); });
  assert.ok(button('سنجش واقعی «سلام و احوالپرسی»؛ بهترین نتیجه 90٪'), 'best percent badge shows after an attempt');
  assert.ok(text().includes('سنجش واقعی: 1 از 1 درسِ باز نمره گرفته'), 'assessment summary counts graded lessons');
  globalThis.__best = {};
  await act(async () => { await globalThis.__focusReload(); });

  // Tapping a completed lesson opens its closing dialogue room with the exact lesson id.
  globalThis.__pushed = [];
  await act(async () => { openL1.props.onPress(); });
  assert.deepEqual(globalThis.__pushed, [{ pathname: '/dialogue-room/[language]', params: { language: 'en', lessonId: 'l1' } }]);

  // Auto-unlock: once completion is stored, the focus refresh opens the row without any manual step.
  globalThis.__completed = ['l1', 'l2'];
  await act(async () => { await globalThis.__focusReload(); });
  const nowOpenL2 = button('گفت‌وگوی درس 2: معرفی خود');
  assert.ok(nowOpenL2, 'the newly completed lesson unlocks on focus');
  assert.equal(nowOpenL2.props.accessibilityState.disabled, false);
  const lockedChip = tree.root.findAllByType('Pressable').find(node => node.props.accessibilityLabel === 'سنجش واقعی «آزمودن در فروشگاه»');
  assert.ok(!lockedChip, 'locked lessons must not render the assessment chip');
  assert.ok(text().includes('2 از 3 گفت‌وگو باز است'), 'summary updates after unlock');
  globalThis.__pushed = [];
  await act(async () => { nowOpenL2.props.onPress(); });
  assert.deepEqual(globalThis.__pushed, [{ pathname: '/dialogue-room/[language]', params: { language: 'en', lessonId: 'l2' } }]);

  // Every lesson completed unlocks the whole library.
  globalThis.__completed = ['l1', 'l2', 'l3'];
  await act(async () => { await globalThis.__focusReload(); });
  const nowOpenL3 = button('گفت‌وگوی درس 1: آزمودن در فروشگاه');
  assert.ok(nowOpenL3, 'last lesson unlocks once completed');
  assert.equal(nowOpenL3.props.accessibilityState.disabled, false);


  console.log('Dialogue library: gating, unlock, assessment-chip and navigation checks passed.');
})().catch(error => { console.error(error); process.exit(1); });
