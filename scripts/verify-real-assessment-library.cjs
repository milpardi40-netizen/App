const assert = require('node:assert/strict');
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
  'lucide-react-native': `export const ChevronLeft='ChevronLeft', ClipboardCheck='ClipboardCheck', Lock='Lock', Star='Star',Activity='Activity',AlertCircle='AlertCircle',AlertTriangle='AlertTriangle',ArrowDownToLine='ArrowDownToLine',ArrowLeft='ArrowLeft',ArrowLeftRight='ArrowLeftRight',ArrowRight='ArrowRight',ArrowRightLeft='ArrowRightLeft',ArrowUpRight='ArrowUpRight',AudioLines='AudioLines',Award='Award',BadgeCheck='BadgeCheck',Bell='Bell',BellOff='BellOff',BellRing='BellRing',BookMarked='BookMarked',BookOpen='BookOpen',BookOpenCheck='BookOpenCheck',Bookmark='Bookmark',Bot='Bot',Brain='Brain',Briefcase='Briefcase',Bug='Bug',CalendarDays='CalendarDays',Check='Check',CheckCircle2='CheckCircle2',ChevronDown='ChevronDown',ChevronRight='ChevronRight',ChevronUp='ChevronUp',CircleHelp='CircleHelp',ClipboardList='ClipboardList',Clock='Clock',Clock3='Clock3',Cloud='Cloud',Coffee='Coffee',Compass='Compass',CornerUpLeft='CornerUpLeft',Database='Database',Download='Download',Dumbbell='Dumbbell',Ear='Ear',Eye='Eye',EyeOff='EyeOff',FileAudio='FileAudio',FileCheck2='FileCheck2',Fingerprint='Fingerprint',Flag='Flag',Flame='Flame',Gift='Gift',Globe='Globe',GraduationCap='GraduationCap',Headphones='Headphones',Heart='Heart',HeartHandshake='HeartHandshake',Home='Home',KeyRound='KeyRound',Languages='Languages',Layers='Layers',Library='Library',LifeBuoy='LifeBuoy',Lightbulb='Lightbulb',Link2='Link2',ListChecks='ListChecks',ListFilter='ListFilter',ListOrdered='ListOrdered',LockKeyhole='LockKeyhole',LogOut='LogOut',Mail='Mail',MessageCircle='MessageCircle',MessageSquareQuote='MessageSquareQuote',MessageSquareWarning='MessageSquareWarning',MessagesSquare='MessagesSquare',Mic='Mic',Mic2='Mic2',Palette='Palette',PartyPopper='PartyPopper',Pause='Pause',PenLine='PenLine',Pencil='Pencil',PencilLine='PencilLine',Plane='Plane',Play='Play',Podcast='Podcast',RefreshCw='RefreshCw',Repeat='Repeat',RotateCcw='RotateCcw',RotateCw='RotateCw',Search='Search',Send='Send',Settings2='Settings2',ShieldAlert='ShieldAlert',ShieldCheck='ShieldCheck',SkipBack='SkipBack',SkipForward='SkipForward',Smartphone='Smartphone',Snail='Snail',Sparkles='Sparkles',Sprout='Sprout',Square='Square',Target='Target',Timer='Timer',Trash2='Trash2',Trophy='Trophy',Type='Type',Unlock='Unlock',UserRound='UserRound',Users='Users',Volume2='Volume2',X='X';`,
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
  const outfile = path.resolve('node_modules/.cache/real-assessment-library-test.cjs');
  await esbuild.build({ entryPoints: ['components/LessonRealAssessmentLibrary.tsx'], outfile, bundle: true, platform: 'node', format: 'cjs', jsx: 'automatic', external: ['react', 'react/jsx-runtime'], plugins: [{ name: 'library-mocks', setup(build) {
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

  // Locked lessons never render an openable row.
  const l2 = button('درس 2: معرفی خود؛ با تکمیل این درس باز می‌شود');
  assert.ok(l2, 'locked lesson shows the locked accessibility label');
  assert.equal(l2.props.disabled, true, 'locked lesson row is disabled');
  const l3 = button('درس 1: آزمودن در فروشگاه؛ با تکمیل این درس باز می‌شود');
  assert.ok(l3, 'locked A1 lesson shows the locked label');
  assert.ok(!button('سنجش واقعی «آزمودن در فروشگاه»'), 'locked lessons never expose the openable assessment row');

  // A completed lesson opens the per-lesson assessment route with its lessonId.
  const open = button('سنجش واقعی «سلام و احوالپرسی»');
  assert.ok(open, 'completed lesson exposes the assessment row');
  await act(async () => { open.props.onPress(); });
  assert.deepEqual(globalThis.__pushed.pop(), { pathname: '/lang/assessment', params: { lessonId: 'l1' } }, 'tapping the row opens the per-lesson assessment route');

  // Summary counts completed/unlocked lessons.
  assert.ok(text().includes('1 از 3 درس باز است'), 'summary shows unlocked count');
  assert.ok(!text().includes('سنجش گرفته‌شده: 1'), 'no graded lesson before any attempt');

  // After an attempt is recorded, the row shows the best percent and the attempts count.
  globalThis.__best = { l1: { percent: 90, attempts: 3 } };
  await act(async () => { globalThis.__focusReload(); });
  assert.ok(button('سنجش واقعی «سلام و احوالپرسی»؛ بهترین نتیجه 90٪ در 3 تلاش'), 'best badge includes the attempts count');
  assert.ok(text().includes('بهترین نتیجه 90٪ · 3 تلاش'), 'row hint shows best percent and attempts');
  assert.ok(text().includes('سنجش گرفته‌شده: 1 از 1 درسِ باز'), 'summary counts graded lessons');

  // Unlocking happens live: completing another lesson opens its row on the next focus read.
  globalThis.__completed = ['l1', 'l2'];
  await act(async () => { globalThis.__focusReload(); });
  assert.ok(button('سنجش واقعی «معرفی خود»'), 'freshly completed lesson unlocks its assessment row');
  assert.ok(!button('درس 2: معرفی خود؛ با تکمیل این درس باز می‌شود'), 'stale locked label is gone after unlock');

  // Phase 2: mastery strip and filters.
  assert.ok(text().includes('نشان تسلط: 0 از 2 درسِ باز'), 'summary starts with zero mastered lessons');
  globalThis.__best = { l1: { percent: 90, attempts: 3, mastered: true } };
  await act(async () => { globalThis.__focusReload(); });
  assert.ok(text().includes('نشان تسلط: 1 از 2 درسِ باز'), 'summary counts the mastered badge');
  assert.ok(text().includes('نشانه‌های تسلط این سطح: 1 از 2'), 'level strip counts mastered lessons');
  const tapFilter = async label => {
    const chip = tree.root.findAllByType('Pressable').find(node => node.props.accessibilityLabel === `فیلتر ${label}`);
    assert.ok(chip, `filter chip not found: ${label}`);
    await act(async () => { chip.props.onPress(); });
  };
  await tapFilter('نشانه‌دار');
  assert.ok(button('سنجش واقعی «سلام و احوالپرسی»؛ بهترین نتیجه 90٪ در 3 تلاش · نشان تسلط'), 'mastered filter keeps the mastered row');
  assert.ok(!button('درس 2: معرفی خود؛ با تکمیل این درس باز می‌شود'), 'mastered filter hides non-mastered rows');
  assert.ok(!button('درس 1: آزمودن در فروشگاه؛ با تکمیل این درس باز می‌شود'), 'mastered filter hides locked rows');
  await tapFilter('بازشده');
  assert.ok(button('سنجش واقعی «معرفی خود»'), 'open filter shows unlocked lessons without a record');
  assert.ok(button('سنجش واقعی «سلام و احوالپرسی»؛ بهترین نتیجه 90٪ در 3 تلاش · نشان تسلط'), 'open filter also shows attempted lessons');
  assert.ok(!button('درس 1: آزمودن در فروشگاه؛ با تکمیل این درس باز می‌شود'), 'open filter hides locked rows');
  await tapFilter('همه');
  assert.ok(button('درس 2: معرفی خود؛ با تکمیل این درس باز می‌شود') || button('سنجش واقعی «معرفی خود»'), 'resetting to all restores every row');

  console.log('Real assessment library: gating, unlock, attempts badge and navigation checks passed.');
})().catch(error => { console.error(error); process.exit(1); });
