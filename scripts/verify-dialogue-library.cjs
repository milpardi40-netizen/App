const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const esbuild = require('esbuild');
const React = require('react');
const { act, create } = require('react-test-renderer');
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
globalThis.__completed = ['l1'];

const mocks = {
  'react-native': `export const View='View', Pressable='Pressable', ScrollView='ScrollView', ActivityIndicator='ActivityIndicator'; export const StyleSheet={create:x=>x,absoluteFillObject:{}};`,
  'expo-router': `import React,{useEffect} from 'react'; export const useRouter=()=>({push:arg=>{ globalThis.__pushed.push(arg); }}); export const useFocusEffect=cb=>{ globalThis.__focusReload=cb; useEffect(()=>cb(),[]); };`,
  'lucide-react-native': `export const ChevronLeft='ChevronLeft', Lock='Lock', MessagesSquare='MessagesSquare';`,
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
    BottomNav: 'BottomNav',
    backFallback: '/lang',
  };
  let tree;
  const button = label => tree.root.findAllByType('Pressable').find(node => node.props.accessibilityLabel === label);
  const text = () => tree.root.findAllByType('Text').map(node =>
    node.children.filter(child => typeof child === 'string').join(''),
  ).join(' ');

  await act(async () => { tree = create(React.createElement(Library, props)); });

  // Levels render as separate sections; only levels that own lessons are listed.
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

  // Tapping a completed lesson opens its closing dialogue room with the exact lesson id.
  await act(async () => { openL1.props.onPress(); });
  assert.deepEqual(globalThis.__pushed, [{ pathname: '/dialogue-room/[language]', params: { language: 'en', lessonId: 'l1' } }]);

  // Auto-unlock: once completion is stored, the focus refresh opens the row without any manual step.
  globalThis.__completed = ['l1', 'l2'];
  await act(async () => { await globalThis.__focusReload(); });
  const nowOpenL2 = button('گفت‌وگوی درس 2: معرفی خود');
  assert.ok(nowOpenL2, 'the newly completed lesson unlocks on focus');
  assert.equal(nowOpenL2.props.accessibilityState.disabled, false);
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

  console.log('Dialogue library: 12 gating, unlock and navigation checks passed.');
})().catch(error => { console.error(error); process.exit(1); });
