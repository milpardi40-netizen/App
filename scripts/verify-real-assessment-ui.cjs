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
  'lucide-react-native': `export const ArrowLeft='ArrowLeft', ArrowRightLeft='ArrowRightLeft', BookOpenCheck='BookOpenCheck', Check='Check', ChevronLeft='ChevronLeft', Ear='Ear', Flag='Flag', Library='Library', ListChecks='ListChecks', MessagesSquare='MessagesSquare', Mic='Mic', PenLine='PenLine', Play='Play', RotateCcw='RotateCcw', Sparkles='Sparkles', Star='Star', Timer='Timer', Trophy='Trophy', Volume2='Volume2', X='X',Activity='Activity',AlertCircle='AlertCircle',AlertTriangle='AlertTriangle',ArrowDownToLine='ArrowDownToLine',ArrowLeftRight='ArrowLeftRight',ArrowRight='ArrowRight',ArrowUpRight='ArrowUpRight',AudioLines='AudioLines',Award='Award',BadgeCheck='BadgeCheck',Bell='Bell',BellOff='BellOff',BellRing='BellRing',BookMarked='BookMarked',BookOpen='BookOpen',Bookmark='Bookmark',Bot='Bot',Brain='Brain',Briefcase='Briefcase',Bug='Bug',CalendarDays='CalendarDays',CheckCircle2='CheckCircle2',ChevronDown='ChevronDown',ChevronRight='ChevronRight',ChevronUp='ChevronUp',CircleHelp='CircleHelp',ClipboardCheck='ClipboardCheck',ClipboardList='ClipboardList',Clock='Clock',Clock3='Clock3',Cloud='Cloud',Coffee='Coffee',Compass='Compass',CornerUpLeft='CornerUpLeft',Database='Database',Download='Download',Dumbbell='Dumbbell',Eye='Eye',EyeOff='EyeOff',FileAudio='FileAudio',FileCheck2='FileCheck2',Fingerprint='Fingerprint',Flame='Flame',Gift='Gift',Globe='Globe',GraduationCap='GraduationCap',Headphones='Headphones',Heart='Heart',HeartHandshake='HeartHandshake',Home='Home',KeyRound='KeyRound',Languages='Languages',Layers='Layers',LifeBuoy='LifeBuoy',Lightbulb='Lightbulb',Link2='Link2',ListFilter='ListFilter',ListOrdered='ListOrdered',Lock='Lock',LockKeyhole='LockKeyhole',LogOut='LogOut',Mail='Mail',MessageCircle='MessageCircle',MessageSquareQuote='MessageSquareQuote',MessageSquareWarning='MessageSquareWarning',Mic2='Mic2',Palette='Palette',PartyPopper='PartyPopper',Pause='Pause',Pencil='Pencil',PencilLine='PencilLine',Plane='Plane',Podcast='Podcast',RefreshCw='RefreshCw',Repeat='Repeat',RotateCw='RotateCw',Search='Search',Send='Send',Settings2='Settings2',ShieldAlert='ShieldAlert',ShieldCheck='ShieldCheck',SkipBack='SkipBack',SkipForward='SkipForward',Smartphone='Smartphone',Snail='Snail',Sprout='Sprout',Square='Square',Target='Target',Trash2='Trash2',Type='Type',Unlock='Unlock',UserRound='UserRound',Users='Users';`,
  'react-native-svg': `export const Circle='Circle'; export default 'Svg';`,
  '@/components/LocalizedText': `export const LocalizedText='Text';`,
  '@/components/PageNavigation': `export const PageNavigation='PageNavigation';`,
  '@/components/ProgressTrack': `export const ProgressTrack='ProgressTrack';`,
  '@/components/EnglishSupplementTask': `export const EnglishPalette=new Proxy({},{get:()=> '#5146E5'});`,
  '@/components/SpeakCheck': `module.exports = { __esModule: true, default: (props) => { const React = require('react'); return React.createElement('Pressable', { onPress: () => props.onResult && props.onResult({ score: globalThis.__MOCK_SPEAK_SCORE || 92, words: [], heard: props.text }), accessibilityLabel: 'بگو' }, 'بگو'); } };`,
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
    language: 'en',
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
  const questions = RA.buildRealAssessment(fixtureLesson, 7);
  assert.ok(questions.some(q => q.section === 'جاخالی جمله'), 'cloze questions generated');
  assert.ok(questions.some(q => q.section === 'دیکته'), 'dictation questions generated');
  assert.ok(questions.some(q => q.section === 'گفتار' && q.kind === 'speak'), 'speaking question generated');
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
  const reviewCalls = [];
  const recordedMisses = [];
  const props = {
    language: 'en',
    lessonId: fixtureLesson.id,
    lessonTitle: 'درس نمونه',
    situation: 'مکالمهٔ در فرودگاه',
    buildQuestions: () => questions,
    onSpeak: (text, slow, onDone) => { spoken.push(text); onDone(); },
    backFallback: '/lang/dialogues',
    saveResult: async (language, lessonId, correct, total, extra) => { saved.push({ language, lessonId, correct, total, mastered: !!(extra && extra.mastered) }); return { percent: Math.round((correct / total) * 100), correct, total, at: 'now', attempts: 1, mastered: !!(extra && extra.mastered) }; },
    addMissedToReview: async ids => { reviewCalls.push(ids); return ids.length; },
    recordErrors: async misses => { recordedMisses.push(misses); },
    readTopErrors: async () => [{ kind: 'vocab', label: 'station — ایستگاه', count: 3, lastAt: '2026-11-01' }, { kind: 'section', label: 'شنیدن', count: 2, lastAt: '2026-11-01' }],
    levelLabel: 'A1',
    autoAdvanceMs: 10000,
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
  assert.ok(visibleText().includes('درس نمونه'), 'briefing renders the lesson title');
  assert.ok(visibleText().includes('مکالمهٔ در فرودگاه'), 'briefing renders the situation line');
  assert.ok(visibleText().includes('شروع سنجش'), 'briefing offers the start button before any question');
  assert.ok(visibleText().includes('ایستگاه'), 'briefing previews the station rail');
  await tapByText('شروع سنجش');
  assert.ok(visibleText().includes('معنا و بازیابی'), 'the first station banner opens the journey');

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
    } else if (question.kind === 'match') {
      for (const pair of question.pairs) { await tapByText(pair.left); await tapByText(pair.right); }
    } else if (question.kind === 'speak') {
      await tapByText('بگو');
    } else if (question.kind === 'write') {
      const input = tree.root.findByType('TextInput');
      await act(async () => { input.props.onChangeText(question.answers[0]); });
      await tapByText('ثبت پاسخ');
    }
    const nextLabel = i + 1 < questions.length ? 'سؤال بعدی' : 'دیدن نتیجه';
    await tapByText(nextLabel);
  }

  assert.ok(visibleText().includes('کارنامهٔ مهارتی این درس'), 'result screen shows the skill report card');
  assert.ok(visibleText().includes('سطح A1'), 'the skill report card carries the CEFR level tag of the lesson');
  assert.ok(visibleText().includes('کارنامهٔ خطاهای پرتکرار تو'), 'result screen shows the cumulative error-analysis card');
  assert.ok(visibleText().includes('station — ایستگاه'), 'the error-analysis card lists the stored top miss');
  assert.ok(visibleText().includes('مرور همین‌ها'), 'the error-analysis card offers the مرور همین‌ها shortcut');
  assert.ok(visibleText().includes('مرور بخش‌های ضعیف'), 'the result screen offers the weak-section review button');
  assert.ok(visibleText().includes('نشان تسلط'), 'mastery badge shows on the result screen for a 100% run');
  assert.ok(visibleText().includes('بیشترین اشتباهاتت'), 'result screen shows the error-analysis card');
  assert.ok(visibleText().includes('100٪'), 'a flawless run reports 100 percent');
  assert.equal(saved.length, 1, 'result is saved exactly once');
  assert.equal(saved[0].mastered, true, 'mastery flag is passed to the save call for a strong run');
  assert.equal(reviewCalls.length, 0, 'no missed sentences means the review deck is never touched on a perfect run');
  assert.deepEqual(
    { language: saved[0].language, lessonId: saved[0].lessonId, correct: saved[0].correct, total: saved[0].total },
    { language: 'en', lessonId: fixtureLesson.id, correct: questions.length, total: questions.length },
  );
  assert.ok(spoken.length > 0, 'listening questions use the speech callback');

  // 3) A failing attempt must auto-queue the missed lesson sentences into the review deck.
  const savedBefore = saved.length;
  globalThis.__MOCK_SPEAK_SCORE = 10;
  const wrongProps = { ...props, saveResult: async (language, lessonId, correct, total, extra) => { saved.push({ language, lessonId, correct, total, mastered: !!(extra && extra.mastered) }); return { percent: Math.round((correct / total) * 100), correct, total, at: 'now', attempts: 1, mastered: !!(extra && extra.mastered) }; } };
  await act(async () => { tree = create(React.createElement(Player, wrongProps)); });
  await tapByText('شروع سنجش');
  for (let i = 0; i < questions.length; i += 1) {
    const question = questions[i];
    if (question.kind === 'mcq' || question.kind === 'listen') {
      const wrongIndex = (question.correctIndex + 1) % question.options.length;
      await tapByText(question.options[wrongIndex]);
    } else if (question.kind === 'match') {
      for (const pair of question.pairs) { await tapByText(pair.left); await tapByText(pair.right); }
    } else if (question.kind === 'speak') {
      await tapByText('بگو');
    } else if (question.kind === 'write') {
      const input = tree.root.findByType('TextInput');
      await act(async () => { input.props.onChangeText('definitely not the answer'); });
      await tapByText('ثبت پاسخ');
    } else if (question.kind === 'order') {
      for (const node of pressables().filter(p => p.props.accessibilityState && p.props.accessibilityState.selected !== true && question.words.includes(nodeText(p)))) {
        await tap(node);
      }
    }
    const nextLabel = i + 1 < questions.length ? 'سؤال بعدی' : 'دیدن نتیجه';
    await tapByText(nextLabel);
  }
  await act(async () => { /* let the review-deck promise flush */ });
  assert.equal(saved.length, savedBefore + 1, 'the failing attempt is saved too');
  assert.equal(saved[saved.length - 1].mastered, false, 'a failing attempt does not earn mastery');
  assert.equal(reviewCalls.length, 1, 'a failing attempt auto-queues the missed sentences');
  assert.ok(reviewCalls[0].length >= 1, 'the auto-queued review deck contains at least one sentence id');
  assert.ok(visibleText().includes('خودکار به مرور'), 'the result screen reports the automatic review-deck update');
  assert.ok(recordedMisses.length === 1, 'one failing attempt records its misses in a single error-log write');
  assert.ok(recordedMisses[0].length >= 1, 'the recorded error log contains at least one miss');

  // 4) Phase 3: two consecutive misses inside one station trigger exactly one unscored remedial question.
  const remedialQuestion = { id: 'remedial-fixture', section: 'درک معنی', kind: 'mcq', promptFa: 'سؤال کمکی (بدون نمره) — انتخاب درست را بزن.', options: ['الف-درست', 'ب-غلط', 'پ-غلط'], correctIndex: 0, explanationFa: 'راهنمای کوتاه' };
  const remedialCalls = [];
  const remedialProps = { ...props, buildRemedial: (missed) => { remedialCalls.push(missed.length); return remedialQuestion; } };
  await act(async () => { tree = create(React.createElement(Player, remedialProps)); });
  await tapByText('شروع سنجش');
  for (let i = 0; i < 2; i += 1) {
    const question = questions[i];
    const wrongIndex = (question.correctIndex + 1) % question.options.length;
    await tapByText(question.options[wrongIndex]);
    await tapByText('سؤال بعدی');
  }
  assert.ok(visibleText().includes('سؤال کمکی'), 'two consecutive misses in one station surface the unscored remedial question');
  assert.equal(remedialCalls.length, 1, 'the remedial builder fires exactly once for the station');
  await tapByText('الف-درست');
  assert.ok(visibleText().includes('ادامهٔ مسیر'), 'answering the remedial question reveals the continue button');
  assert.equal(saved.length, savedBefore + 1, 'the remedial question never reaches the saved score');
  await tapByText('ادامهٔ مسیر');
  assert.ok(!visibleText().includes('سؤال کمکی (بدون نمره) — انتخاب درست'), 'the remedial card is dismissed after continuing');

  console.log(`Real assessment UI: full playthrough of ${questions.length} questions passed; score screen, best-result save, listening playback and automatic SRS queue verified.`);
})().catch(error => { console.error(error && error.message ? error.message : error); process.exit(1); });
