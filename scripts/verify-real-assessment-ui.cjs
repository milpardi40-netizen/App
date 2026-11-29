const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const esbuild = require('esbuild');
const React = require('react');
const { act, create } = require('react-test-renderer');
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const root = process.cwd();
const logicBundle = path.resolve(root, 'node_modules/.cache/real-assessment-ui-logic.cjs');

const mocks = {
  'react-native': `export const View='View', Pressable='Pressable', ScrollView='ScrollView', ActivityIndicator='ActivityIndicator', TextInput='TextInput'; export const StyleSheet={create:x=>x,hairlineWidth:1};`,
  'expo-router': `export const useRouter=()=>({push(){},replace(){},back(){}});`,
  'lucide-react-native': `export const ArrowLeft='ArrowLeft', Check='Check', ChevronLeft='ChevronLeft', RotateCcw='RotateCcw', Sparkles='Sparkles', Volume2='Volume2', X='X';`,
  '@/components/LocalizedText': `export const LocalizedText='Text';`,
  '@/components/PageNavigation': `export const PageNavigation='PageNavigation';`,
  '@/components/ProgressTrack': `export const ProgressTrack='ProgressTrack';`,
  '@/components/EnglishSupplementTask': `export const EnglishPalette=new Proxy({},{get:()=> '#5146E5'});`,
  '@/lib/theme': `export const Radius={sm:8,md:12,lg:16}, Spacing={xs:4,sm:8,md:12,lg:16,xl:20,xxl:24}, Typography={fontFamily:'System',sizes:{xs:12,sm:14,md:16,lg:18}};`,
  '@/lib/format': `export const toPersianDigits=String;`,
};
const logicMocks = {
  'react-native': `export const Platform={OS:'web'}; export const View='View', Pressable='Pressable', ScrollView='ScrollView', ActivityIndicator='ActivityIndicator', TextInput='TextInput'; export const StyleSheet={create:x=>x,hairlineWidth:1,absoluteFillObject:{}};`,
  '@react-native-async-storage/async-storage': `module.exports = { __esModule: true, default: { getItem: async () => null, setItem: async () => undefined } };`,
};

(async () => {
  // 1) Bundle the pure generator/grader once; reuse it inside the component mock.
  await esbuild.build({ entryPoints: ['lib/realAssessment.ts'], outfile: logicBundle, bundle: true, platform: 'node', format: 'cjs', logLevel: 'silent', plugins: [{ name: 'logic-mocks', setup(build) {
    build.onResolve({ filter: /.*/ }, args => logicMocks[args.path] ? { path: args.path, namespace: 'logic-mock' } : undefined);
    build.onLoad({ filter: /.*/, namespace: 'logic-mock' }, args => ({ contents: logicMocks[args.path], loader: args.path.endsWith('.cjs') ? 'js' : 'js' }));
  }}] });
  const RA = require(logicBundle);

  const fixtureLesson = {
    id: 'fixture-lesson',
    sentences: [
      { id: 's1', text: 'Hello, how are you?', fa: 'سلام، حال شما چطور است؟', vocabulary: [{ word: 'hello', meaning: 'سلام' }, { word: 'how', meaning: 'چطور' }] },
      { id: 's2', text: 'I am fine, thank you', fa: 'خوب هستم، ممنون', vocabulary: [{ word: 'fine', meaning: 'خوب' }, { word: 'thank you', meaning: 'ممنون' }] },
      { id: 's3', text: 'Where is the station?', fa: 'ایستگاه کجاست؟', vocabulary: [{ word: 'station', meaning: 'ایستگاه' }, { word: 'where', meaning: 'کجا' }] },
      { id: 's4', text: 'I would like a tea please', fa: 'یک چای می‌خواهم لطفاً', vocabulary: [{ word: 'tea', meaning: 'چای' }] },
      { id: 's5', text: 'How much does this cost?', fa: 'این چند قیمت دارد؟', vocabulary: [{ word: 'cost', meaning: 'قیمت' }] },
      { id: 's6', text: 'My name is Sara', fa: 'اسم من سارا است', vocabulary: [{ word: 'name', meaning: 'اسم' }] },
      { id: 's7', text: 'I live in Tehran now', fa: 'من اکنون در تهران زندگی می‌کنم', vocabulary: [{ word: 'live', meaning: 'زندگی می‌کنم' }] },
      { id: 's8', text: 'See you tomorrow morning', fa: 'فردا صبح می‌بینمت', vocabulary: [{ word: 'tomorrow', meaning: 'فردا' }] },
    ],
    dialogue: [
      { text: 'Good morning, welcome.', fa: 'صبح بخیر، خوش آمدید.' },
      { text: 'Good morning, thank you.', fa: 'صبح بخیر، ممنونم.' },
      { text: 'Do you have a reservation?', fa: 'رزرو داری؟' },
      { text: 'Yes, one room for two nights.', fa: 'بله، یک اتاق برای دو شب.' },
      { text: 'Your room is on the second floor.', fa: 'اتاق شما طبقه دوم است.' },
      { text: 'Perfect, thank you very much.', fa: 'عالی است، خیلی ممنون.' },
    ],
    poolSentences: [
      { text: 'What time is it?', fa: 'ساعت چند است؟' },
      { text: 'How old are you?', fa: 'چند سالتان است؟' },
      { text: 'Where do you work?', fa: 'کجا کار می‌کنید؟' },
      { text: 'Please speak slowly.', fa: 'لطفاً آهسته صحبت کنید.' },
      { text: 'I do not understand.', fa: 'متوجه نمی‌شوم.' },
    ],
    poolVocabulary: [{ word: 'please', meaning: 'لطفاً' }, { word: 'yes', meaning: 'بله' }],
  };
  const questions = RA.buildRealAssessment(fixtureLesson);
  assert.ok(questions.length >= 20, `fixture should produce at least 20 questions, got ${questions.length}`);

  // 2) Bundle the player; its @/ imports resolve against the repo with the logic mocks underneath.
  const exts = ['.ts', '.tsx', '.js', '.jsx', '.mjs', '.json'];
  const resolveAt = p => {
    const base = path.resolve(root, p.slice(2));
    for (const ext of exts) { if (fs.existsSync(base + ext)) return base + ext; }
    for (const ext of exts) { if (fs.existsSync(path.join(base, 'index' + ext))) return path.join(base, 'index' + ext); }
    return null;
  };
  const outfile = path.resolve(root, 'node_modules/.cache/real-assessment-ui-test.cjs');
  await esbuild.build({ entryPoints: ['components/LessonRealAssessment.tsx'], outfile, bundle: true, platform: 'node', format: 'cjs', jsx: 'automatic', external: ['react', 'react/jsx-runtime'], logLevel: 'silent', banner: { js: 'globalThis.__DEV__ = false;' }, plugins: [{ name: 'ui-mocks', setup(build) {
    build.onResolve({ filter: /.*/ }, args => {
      if (logicMocks[args.path]) return { path: args.path, namespace: 'logic-mock' };
      if (mocks[args.path]) return { path: args.path, namespace: 'ui-mock' };
      if (args.path.startsWith('@/')) { const resolved = resolveAt(args.path); return resolved ? { path: resolved } : { errors: [{ text: 'cannot resolve ' + args.path }] }; }
      return undefined;
    });
    build.onLoad({ filter: /.*/, namespace: 'ui-mock' }, args => ({ contents: mocks[args.path], loader: 'js' }));
    build.onLoad({ filter: /.*/, namespace: 'logic-mock' }, args => ({ contents: logicMocks[args.path], loader: 'js' }));
  }}] });
  const Player = require(outfile).default;

  let tree;
  const saved = [];
  const spoken = [];
  const props = {
    language: 'en',
    lessonId: fixtureLesson.id,
    lessonTitle: 'درس نمونه',
    situation: 'مکالمهٔ در فرودگاه',
    buildQuestions: () => questions,
    onSpeak: (text, slow, onDone) => { spoken.push(text); onDone(); },
    backFallback: '/lang/dialogues',
    saveResult: async (language, lessonId, correct, total) => { saved.push({ language, lessonId, correct, total }); return { percent: Math.round((correct / total) * 100), correct, total, at: 'now' }; },
  };
  const pressables = () => tree.root.findAllByType('Pressable');
  const texts = () => tree.root.findAllByType('Text').map(node => node.children.filter(child => typeof child === 'string').join(''));
  const visibleText = () => texts().join(' ');
  const nodeText = node => {
    const parts = [];
    const walk = value => {
      if (value == null || typeof value === 'boolean') return;
      if (typeof value === 'string' || typeof value === 'number') { parts.push(String(value)); return; }
      if (Array.isArray(value)) { value.forEach(walk); return; }
      if (value && value.children) walk(value.children);
    };
    walk(node.children);
    return parts.join(' ');
  };
  const tap = async node => { await act(async () => { node.props.onPress(); }); };
  const tapByText = async snippet => {
    const target = pressables().find(node => nodeText(node).includes(snippet));
    assert.ok(target, `no pressable found containing: ${snippet}`);
    await tap(target);
  };

  await act(async () => { tree = create(React.createElement(Player, props)); });
  assert.ok(visibleText().includes('درس نمونه'), 'player header renders the lesson title');
  assert.ok(visibleText().includes('مکالمهٔ در فرودگاه'), 'situation line renders');

  for (let i = 0; i < questions.length; i += 1) {
    const question = questions[i];
    if (question.kind === 'mcq' || question.kind === 'listen') {
      const answer = question.options[question.correctIndex];
      await tapByText(answer);
    } else if (question.kind === 'order') {
      for (const word of question.correctOrder) {
        const chip = pressables().find(node => node.props.accessibilityState && node.props.accessibilityState.selected !== true && nodeText(node) === word);
        assert.ok(chip, `word chip not found: ${word}`);
        await tap(chip);
      }
      await tapByText('ثبت پاسخ');
    } else if (question.kind === 'write') {
      const input = tree.root.findByType('TextInput');
      await act(async () => { input.props.onChangeText(question.answers[0]); });
      await tapByText('ثبت پاسخ');
    }
    const nextLabel = i + 1 < questions.length ? 'سؤال بعدی' : 'دیدن نتیجه';
    await tapByText(nextLabel);
  }

  assert.ok(visibleText().includes('ریز نتیجهٔ بخش‌ها'), 'result screen shows the section breakdown');
  assert.ok(visibleText().includes('100٪'), 'a flawless run reports 100 percent');
  assert.equal(saved.length, 1, 'result is saved exactly once');
  assert.deepEqual(
    { language: saved[0].language, lessonId: saved[0].lessonId, correct: saved[0].correct, total: saved[0].total },
    { language: 'en', lessonId: fixtureLesson.id, correct: questions.length, total: questions.length },
  );
  assert.ok(spoken.length > 0, 'listening questions use the speech callback');

  console.log(`Real assessment UI: full playthrough of ${questions.length} questions passed; score screen, best-result save and listening playback verified.`);
})().catch(error => { console.error(error && error.message ? error.message : error); process.exit(1); });
