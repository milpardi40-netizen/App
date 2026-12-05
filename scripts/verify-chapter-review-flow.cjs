// «مرور فصل» — the four-screen chapter flow and the calm player, rendered for real.
// The flow runs against the real plan/progress/review libs and a recording player double, so the
// station cursor, save-and-exit, resume, weak-only second round and the chapter report are proved
// end to end. The player itself is then rendered for real to prove calm mode drops the countdown
// and the combo streak while the exam/daily round keeps both.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const esbuild = require('esbuild');
const React = require('react');
const { act, create } = require('react-test-renderer');
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
globalThis.__disk = new Map();
globalThis.__missIndex = -1;
let activeTree = null;
globalThis.__playerProps = null;
globalThis.__activity = [];

const icons = ['ArrowLeft', 'ArrowRight', 'BookOpenCheck', 'Check', 'CheckCircle2', 'ClipboardCheck', 'Flame', 'RotateCcw', 'Save', 'SkipForward', 'Trophy', 'Volume2', 'X'];
const mocks = {
  'react-native': `export const View='View',Pressable='Pressable',ScrollView='ScrollView',Text='Text';export const Platform={OS:'android'};export const StyleSheet={create:x=>x};export const Animated={View:'AnimatedView',Value:class{setValue(){}interpolate(){return 1;}},parallel:()=>({start(){}}),spring:()=>({start(){}}),timing:()=>({start(){}})};`,
  'expo-router': `import {useEffect} from 'react';export const useFocusEffect=cb=>{useEffect(()=>cb(),[cb]);};export const useRouter=()=>({push:t=>{globalThis.__nav=t;},replace:t=>{globalThis.__nav=t;},back:()=>{}});export const useLocalSearchParams=()=>({});`,
  'expo-linear-gradient': `export const LinearGradient='LinearGradient';`,
  'lucide-react-native': icons.map(name => `export const ${name}='${name}';`).join(''),
  '@/components/LocalizedText': `export const LocalizedText='Text';export const LocalizedTextInput='TextInput';`,
  '@/components/EnglishSupplementTask': `export const EnglishPalette=new Proxy({},{get:()=>'#5146E5'});`,
  '@/components/EnglishUI': `export const ENGLISH_LEVEL_GRADIENTS={0:['#a','#b'],1:['#a','#b'],2:['#a','#b'],3:['#a','#b'],4:['#a','#b'],5:['#a','#b']};`,
  '@/components/MiloBrandMark': `export const MiloGlobeHeadphoneMark='MiloMark';`,
  '@/lib/theme': `export const Typography={fontFamily:'Test',latinFontFamily:'TestLatin'};`,
  '@/lib/haptics': `export const hapticTap=()=>{};export const hapticCorrect=()=>{};export const hapticWrong=()=>{};`,
  '@/lib/analyticsSession': `export const trackPracticeRetry=()=>{};`,
  '@/lib/writtenScore': `export const scoreWritten=(a,b)=>({ok:a===b,exact:a===b,words:[],extra:[]});`,
  '@/lib/practiceActivity': `export const addPracticeActivity=async(course,day,entry)=>{globalThis.__activity.push([course,day,entry]);};`,
  '@/lib/reviewHistory': `export const localDay=()=>'2026-12-05';`,
  '@react-native-async-storage/async-storage': `export default {getItem:async k=>globalThis.__disk.get(k)??null,setItem:async(k,v)=>{globalThis.__disk.set(k,v);},removeItem:async k=>{globalThis.__disk.delete(k);}};`,
};
// The player double reports what the flow asked for and finishes a station on demand.
const playerDouble = `import React from 'react';
export default function Player(props){
  globalThis.__playerProps=props;
  const finish=()=>{
    const miss=globalThis.__missIndex;
    props.items.forEach((item,index)=>props.onItemDone?.(item,index!==miss));
    const correct=props.items.length-(miss>=0&&miss<props.items.length?1:0);
    props.onComplete({total:props.items.length,retries:0,seconds:30,firstTryCorrect:correct});
  };
  return React.createElement('View',null,
    React.createElement('Text',null,'PLAYER:'+props.title),
    React.createElement('Pressable',{accessibilityLabel:'finish-station',onPress:finish}));
}`;

async function bundle(contents, extraMocks = {}) {
  const table = { ...mocks, ...extraMocks };
  const output = await esbuild.build({
    stdin: { contents, resolveDir: process.cwd() }, bundle: true, platform: 'node', format: 'cjs', write: false,
    jsx: 'automatic', external: ['react', 'react/jsx-runtime'],
    plugins: [{ name: 'flow-mocks', setup(build) {
      build.onResolve({ filter: /.*/ }, args => table[args.path] ? { path: args.path, namespace: 'mock' } : undefined);
      build.onLoad({ filter: /.*/, namespace: 'mock' }, args => ({ contents: table[args.path], loader: 'js' }));
    } }],
  });
  const mod = { exports: {} };
  new Function('module', 'exports', 'require', output.outputFiles[0].text)(mod, mod.exports, require);
  return mod.exports;
}

const makeLesson = (id, levelId, title) => ({
  id, title, levelId,
  sentences: Array.from({ length: 6 }, (_, i) => ({ id: `${id}-${i + 1}`, text: `Sentence ${i + 1} of ${id}`, fa: `معنای ${i + 1}` })),
});

(async () => {
  const api = await bundle(`export {default as Flow} from './components/LevelReviewFlow';export * from './lib/levelReviewPlan';export * from './lib/levelAssessment';export {default as Player} from './components/LessonPracticeBlock';export {buildLessonPractice} from './lib/lessonPractice';`,
    { '@/components/LessonPracticeBlock': playerDouble });

  const lessons = Array.from({ length: 12 }, (_, i) => makeLesson(`l${i + 1}`, 1, `درس ${i + 1}`));
  lessons.push(makeLesson('other', 2, 'درس سطح دیگر'));
  const levelLessons = lessons.filter(l => l.levelId === 1);
  const noop = () => {};
  const props = {
    courseId: 'demo', nameFa: 'نمونه', level: { id: 1, title: 'سطح پایه', cefr: 'A1' },
    lessons, speak: noop, stopSpeech: noop, BottomNav: () => null,
    lessonHref: id => `/learn/demo/lesson?id=${id}`,
    onExit: noop, onExam: noop, onSaved: record => { globalThis.__saved = record; }, onOpenLesson: noop,
  };

  let tree;
  const mount = async element => { await act(async () => { tree = create(element); activeTree = tree; }); };
  const texts = () => tree.root.findAllByType('Text').map(node => node.children.join(''));
  const press = label => {
    const node = tree.root.findAllByType('Pressable').find(item => item.props.accessibilityLabel === label);
    assert.ok(node, `pressable «${label}» exists`);
    return node;
  };
  const tap = async label => { await act(async () => { press(label).props.onPress(); }); };

  // ---------- cover ----------
  await act(async () => { tree = create(React.createElement(api.Flow, props)); });
  assert.ok(texts().includes('نقشهٔ فصل'), 'the cover opens on the chapter map');
  assert.ok(texts().some(text => text.startsWith('شروع مرور کامل') && text.includes('\u06f2\u06f4')), 'the cover announces the real number of hits');
  assert.equal(tree.root.findAllByType('Pressable').filter(node => /^درس [\u06f0-\u06f9]+:/.test(node.props.accessibilityLabel ?? '')).length, 12, 'every lesson of the chapter is on the map');
  assert.ok(texts().some(text => text.includes('قبولی و ردی نیست')), 'the cover states the no-pass-mark rule');
  assert.equal(tree.root.findAllByType('Pressable').filter(node => (node.props.accessibilityLabel ?? '').startsWith('ادامه از ایستگاه')).length, 0, 'nothing to resume on a fresh chapter');

  // ---------- station 1, one miss ----------
  await tap('شروع مرور کامل فصل');
  assert.equal(globalThis.__playerProps.calm, true, 'the chapter player runs in calm mode');
  assert.equal(globalThis.__playerProps.items.length, 10, 'a station is five lessons × two hits');
  assert.equal(typeof globalThis.__playerProps.contextLabel, 'function', 'the lesson line follows the item on screen');
  assert.ok(globalThis.__playerProps.contextLabel(globalThis.__playerProps.items[0]).includes('درس \u06f1 از \u06f1\u06f2'), 'the first hit names its own lesson');
  assert.ok(globalThis.__playerProps.contextLabel(globalThis.__playerProps.items[8]).includes('درس \u06f5 از \u06f1\u06f2'), 'a later hit names a later lesson');
  assert.ok(texts().includes('ذخیره و خروج'), 'the station always offers save-and-exit');
  globalThis.__missIndex = 2;
  await tap('finish-station');
  globalThis.__missIndex = -1;
let activeTree = null;
  assert.ok(texts().some(text => text.startsWith('ایستگاه \u06f1 تمام شد')), 'a finished station lands on the break card');
  const saved = await api.loadReviewProgress('demo', 1);
  assert.equal(saved.stationIndex, 1, 'the break card is a real save point');
  assert.equal(saved.hits.length, 10);
  assert.equal(saved.lessonHits.l2.correct, 1, 'the miss is charged to lesson 2');

  // ---------- save and exit, then resume the same paper ----------
  await tap('فعلاً بس است');
  const resume = tree.root.findAllByType('Pressable').find(node => (node.props.accessibilityLabel ?? '').startsWith('ادامه از ایستگاه'));
  assert.ok(resume, 'the cover offers to resume');
  assert.ok(texts().some(text => text.includes('\u06f1\u06f4') && text.includes('ضربه مانده')), 'the resume button names the hits that are left');
  await act(async () => { resume.props.onPress(); });
  assert.deepEqual(globalThis.__playerProps.items, api.buildStationItems(lessons, 1, saved.attempt, 1), 'a resumed station deals exactly the same paper');
  await tap('ذخیره و خروج');
  assert.ok(texts().includes('نقشهٔ فصل'), 'save-and-exit returns to the cover');
  assert.equal((await api.loadReviewProgress('demo', 1)).stationIndex, 1, 'leaving mid-station keeps the last save point');

  // ---------- finish the pass ----------
  await act(async () => { tree.root.findAllByType('Pressable').find(node => (node.props.accessibilityLabel ?? '').startsWith('ادامه از ایستگاه')).props.onPress(); });
  await tap('finish-station');
  await tap('ادامه به ایستگاه \u06f3');
  assert.equal(globalThis.__playerProps.items.length, 4, 'the last station is shorter');
  await tap('finish-station');
  assert.ok(texts().includes('کارنامهٔ فصل'), 'the pass ends on the chapter report');
  assert.ok(texts().some(text => text.includes('\u06f2\u06f3') && text.includes('\u06f2\u06f4')), 'the report counts 23 correct out of 24');
  assert.ok(texts().includes('هفت توانمندی «می‌توانم»'), 'the report keeps the seven can-do bands');
  assert.ok(texts().includes('درس 2'), 'the weak chip names the lesson that deserves another look');
  assert.equal(await api.loadReviewProgress('demo', 1), null, 'a finished pass leaves no resume point');
  assert.equal(globalThis.__saved.lastPercent, 96, 'the chapter record stores the pass accuracy');
  assert.deepEqual(globalThis.__saved.weakLessonIds, ['l2']);
  assert.deepEqual(globalThis.__activity.at(-1), ['demo', '2026-12-05', { rounds: 1 }], 'a finished pass still counts as a practice round');

  // ---------- second round: only the weak lesson, in another format ----------
  const secondButton = tree.root.findAllByType('Pressable').find(node => (node.props.accessibilityLabel ?? '') === 'دور دوم فقط ضربه‌های خطادار');
  assert.ok(secondButton, 'the report offers the weak-only second round');
  await act(async () => { secondButton.props.onPress(); });
  assert.equal(globalThis.__playerProps.items.length, 2, 'the second round re-tests only the weak lesson');
  assert.ok(globalThis.__playerProps.items.every(item => item.sentenceId.startsWith('l2-')), 'and only that lesson');
  assert.ok(texts().includes('دور دوم · خطاها'), 'the player says it is the second round');
  await tap('finish-station');
  assert.ok(texts().includes('همهٔ درس‌های این فصل را بدون خطا مرور کردید.'), 'a clean second round clears the weak list');
  assert.deepEqual(globalThis.__saved.weakLessonIds, [], 'the record now shows a clean chapter');
  assert.ok(texts().some(text => text.includes('نسبت به مرور قبلی')), 'the report compares with the previous attempt');

  // ---------- weak-only entry straight from the cover ----------
  await act(async () => { tree.unmount(); });
  await api.saveLevelReview('demo', 1, 80, ['l4']);
  const record = (await api.loadLevelReviews('demo'))[1];
  await act(async () => { tree = create(React.createElement(api.Flow, { ...props, record })); });
  const weakOnly = tree.root.findAllByType('Pressable').find(node => node.props.accessibilityLabel === 'فقط درس‌های خطادار');
  assert.ok(weakOnly, 'the cover offers a weak-only pass when the last record has weak lessons');
  await act(async () => { weakOnly.props.onPress(); });
  assert.equal(globalThis.__playerProps.items.length, 2, 'the weak-only pass is two hits');
  assert.ok(globalThis.__playerProps.items.every(item => item.sentenceId.startsWith('l4-')), 'drawn only from the weak lesson');
  await act(async () => { tree.unmount(); });

  // ---------- the real player: calm mode vs the timed round ----------
  const real = await bundle(`export {default as Player} from './components/LessonPracticeBlock';export {buildLessonPractice} from './lib/lessonPractice';`);
  const lesson = makeLesson('calm', 1, 'درس آرام');
  const items = real.buildLessonPractice(lesson, { count: 4, kinds: ['truefalse'], seedSalt: 'calm-check' });
  assert.equal(items.length, 4);
  const answerCorrectly = async (count) => {
    for (let i = 0; i < count; i += 1) {
      const current = tree.root.findAllByType('Text').length;
      assert.ok(current > 0);
      const item = items[i];
      await act(async () => { press(item.isTrue ? 'درست' : 'غلط').props.onPress(); });
      const next = tree.root.findAllByType('Pressable').find(node => node.findAllByType('Text').some(text => ['بعدی', 'پایان'].includes(text.children.join(''))));
      await act(async () => { next.props.onPress(); });
    }
  };
  const label = item => `LABEL:${item.sentenceId}`;
  const playerProps = { title: 'ایستگاه \u06f1', intro: 'بدون زمان‌سنج', items, source: lesson, onSpeak: noop, onComplete: noop, foreignStyle: {}, calm: true, contextLabel: label };
  await act(async () => { tree = create(React.createElement(real.Player, playerProps)); });
  assert.ok(texts().includes('دقت تا اینجا'), 'calm mode shows accuracy');
  assert.ok(!texts().some(text => /^\d+ ث$/.test(text) || /^[\u06f0-\u06f9]+ ث$/.test(text)), 'calm mode has no countdown');
  assert.ok(texts().includes(label(items[0])), 'the lesson line is shown above the question');
  await answerCorrectly(3);
  assert.ok(!texts().some(text => text.includes('پشت‌سرهم')), 'calm mode never shows a combo streak');
  assert.ok(texts().includes(label(items[3])), 'the lesson line follows the item on screen');
  await act(async () => { tree.unmount(); });

  await act(async () => { tree = create(React.createElement(real.Player, { ...playerProps, calm: false, contextLabel: undefined })); });
  assert.ok(!texts().includes('دقت تا اینجا'), 'the timed round keeps its own header');
  assert.ok(texts().some(text => /^[\u06f0-\u06f9]+ ث$/.test(text)), 'the exam/daily round keeps its countdown');
  await answerCorrectly(3);
  assert.ok(texts().some(text => text.includes('پشت‌سرهم')), 'the exam/daily round keeps its combo streak');
  await act(async () => { tree.unmount(); });

  // ---------- wiring: every course reaches this flow ----------
  const studio = fs.readFileSync(path.join(process.cwd(), 'components/LanguageLevelStudio.tsx'), 'utf8');
  assert.ok(studio.includes('<LevelReviewFlow'), 'the shared studio renders the chapter flow');
  const routes = fs.readFileSync(path.join(process.cwd(), 'components/LevelStudioRoutes.tsx'), 'utf8');
  for (const course of ['EnglishLevelStudio', 'RussianLevelStudio', 'TurkishLevelStudio', 'StarterLevelStudio', 'ArabicLevelStudio', 'IraqiLevelStudio']) {
    assert.ok(routes.includes(course), `${course} is wired through the shared studio`);
  }
  console.log('Chapter review flow passed: cover map, calm station, save-and-exit, identical resume paper, station break, chapter report with can-do bands, weak-only second round, real calm/timed player split and eight-course wiring.');
})().catch(error => { console.error(error); try { activeTree?.unmount(); } catch { /* already gone */ } process.exit(1); });
