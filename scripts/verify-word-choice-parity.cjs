/**
 * «انتخاب واژه» reaches every course, and the pages it replaced are gone for good.
 *
 * Requested: the German/French/Spanish/Turkish word-choice page must exist for English, Russian,
 * Arabic and Iraqi too; the Russian «مرور واژگان» page and the Arabic/Iraqi «واژه‌های مستقل» page —
 * both the in-lesson step and the separate «واژه‌های شاخص» destination — must leave no trace.
 *
 * Three things are pinned here:
 *   1. the removals: no route, no navigation entry, no home action, no orphaned component;
 *   2. the rule: `usesWordChoice` is the starter rule, and all four screens consult it;
 *   3. the page itself, rendered for real in each of the four languages with that language's own
 *      lesson content — four options, the right answer accepted, a wrong answer rejected, the
 *      direction and typeface following the script, and the selection reset per item.
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const esbuild = require('esbuild');
const React = require('react');

const root = process.cwd();
let checks = 0;
const ok = (condition, message) => { assert.ok(condition, message); checks++; };
const equal = (actual, expected, message) => { assert.deepEqual(actual, expected, message); checks++; };
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const exists = file => fs.existsSync(path.join(root, file));

// ---------------------------------------------------------------- 1. the removals
for (const file of [
  'app/learn/ru/vocabulary.tsx',
  'app/learn/ar/vocabulary.tsx',
  'app/learn/iq/vocabulary.tsx',
  'components/RussianKeyWordsPage.tsx',
  'components/SentenceVocabularyScreen.tsx',
  'components/KeyWordCard.tsx',
  'components/RussianKeyWordsStage.tsx',
  'lib/vocabularyMarks.ts',
]) ok(!exists(file), `${file} is deleted`);

// The dynamic route would otherwise catch the deleted static paths and resurrect the page.
for (const file of ['app/learn/[language]/vocabulary.tsx', 'app/learn/[language]/key-words.tsx']) {
  const source = read(file);
  ok(source.includes("['ru', 'ar', 'iq']"), `${file}: the three languages are named in the guard`);
  ok(/NO_VOCABULARY_PAGE\.includes\(language\)/.test(source), `${file}: the guard actually runs`);
}

for (const [file, language] of [
  ['components/RussianBottomNav.tsx', 'ru'],
  ['components/arabic/ArabicBottomNav.tsx', 'ar'],
  ['components/iraqi/IraqiBottomNav.tsx', 'iq'],
  ['components/RussianHome.tsx', 'ru'],
  ['components/arabic/ArabicHomeScreen.tsx', 'ar'],
  ['components/iraqi/IraqiHomeScreen.tsx', 'iq'],
]) ok(!read(file).includes(`/learn/${language}/vocabulary`), `${file}: no entry point to the removed page`);

ok(!read('components/RussianLesson.tsx').includes('مرور واژه‌ها'), 'the Russian in-lesson word-review title is gone');
ok(!read('components/LessonRealAssessment.tsx').includes("ru: '/learn/ru/vocabulary'"), 'the assessment shortcut no longer points at a removed Russian page');
ok(read('components/LessonRealAssessment.tsx').includes('{VOCAB_PATH[language] ? ('), 'the assessment shortcut is hidden where the page does not exist');
// The five courses that still have the page keep it.
ok(read('components/LessonRealAssessment.tsx').includes("en: '/learn/en/vocabulary'"), 'English keeps its vocabulary shortcut');
ok(exists('app/learn/[language]/vocabulary.tsx'), 'the shared vocabulary route survives for en/de/fr/es/tr');

// ---------------------------------------------------------------- 2. the rule
function loadTs(entry) {
  const result = esbuild.buildSync({
    stdin: { contents: entry, resolveDir: root },
    bundle: true, platform: 'node', format: 'cjs', write: false,
    loader: { '.png': 'empty', '.jpg': 'empty', '.webp': 'empty' },
    external: ['react', 'react/jsx-runtime', 'react-native'],
    define: { __DEV__: 'true' },
    logLevel: 'silent',
  });
  const mod = { exports: {} };
  new Function('module', 'exports', 'require', result.outputFiles[0].text)(mod, mod.exports, require);
  return mod.exports;
}

const { usesWordChoice, choiceWordCount } = loadTs(`export {usesWordChoice, choiceWordCount} from './lib/wordChoice';`);
equal(choiceWordCount('Hello, Sara.'), 2, 'punctuation stays attached to its word');
equal(choiceWordCount('Good morning.'), 2, 'two words');
equal(choiceWordCount('Thank you very much.'), 4, 'four words');
equal(choiceWordCount('  '), 0, 'blank text has no words');
equal(usesWordChoice({ text: 'Kit.', levelId: 0, wordLesson: true }), true, 'a word lesson always uses the choice page');
equal(usesWordChoice({ text: 'I have a book.', levelId: 0, wordLesson: true }), true, 'even a longer item in a word lesson');
equal(usesWordChoice({ text: 'Good morning.', levelId: 0 }), true, 'Pre-A1 allows two words');
equal(usesWordChoice({ text: 'Good morning.', levelId: 1 }), false, 'above Pre-A1 only single words');
equal(usesWordChoice({ text: 'Hello.', levelId: 3 }), true, 'a single word at any level');
equal(usesWordChoice({ text: 'I have a book.', levelId: 0 }), false, 'a real sentence keeps the builder');

const screens = [
  ['components/EnglishLessonRoute.tsx', 'en', 'current.en'],
  ['components/RussianLesson.tsx', 'ru', 'current.text'],
  ['components/arabic/ArabicLessonScreen.tsx', 'ar', 'current.ar'],
  ['components/iraqi/IraqiLessonScreen.tsx', 'iq', 'current.ar'],
];
for (const [file, language] of screens) {
  const source = read(file);
  ok(source.includes("from '@/lib/wordChoice'"), `${file}: imports the shared rule`);
  ok(source.includes('usesWordChoice({'), `${file}: consults the shared rule`);
  ok(source.includes(`<LessonWordChoice language="${language}"`), `${file}: mounts the page for its own language`);
  ok(source.includes("{wordChoice ? 'انتخاب واژه' : 'ساخت جمله'}"), `${file}: the page is titled «انتخاب واژه»`);
  ok(/stage === 4 && wordChoice/.test(source), `${file}: the stepper names the page the learner is on`);
  // The builder must survive for real sentences.
  ok(/\) : \(\s*<[A-Za-z]*SentenceBuilder/.test(source), `${file}: the sentence builder is still there for sentences`);
}
// Russian/Arabic/Iraqi pass their own word track into the rule.
ok(read('components/RussianLesson.tsx').includes('wordLesson: wordTrack'), 'Russian uses its word track');
ok(read('components/arabic/ArabicLessonScreen.tsx').includes('wordLesson: wordTrack'), 'Arabic uses its word track');
ok(read('components/iraqi/IraqiLessonScreen.tsx').includes('wordLesson: wordTrack'), 'Iraqi uses its word track');

// ---------------------------------------------------------------- 3. the rendered page
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const renderer = require('react-test-renderer');
const { act, create } = renderer;

// The real component, with the native pieces replaced by plain host components.
const rn = {
  View: 'View', Pressable: 'Pressable', Text: 'Text',
  StyleSheet: { create: sheet => sheet },
};
async function buildPage() {
  const built = await esbuild.build({
  stdin: { contents: `export {LessonWordChoice, wordChoiceOptions} from './components/LessonWordChoice';`, resolveDir: root },
  bundle: true, platform: 'node', format: 'cjs', write: false, jsx: 'automatic',
  external: ['react', 'react/jsx-runtime'],
  plugins: [{
    name: 'native-boundaries',
    setup(build) {
      build.onResolve({ filter: /^react-native$/ }, () => ({ path: 'rn', namespace: 'mock' }));
      build.onResolve({ filter: /LocalizedText$/ }, () => ({ path: 'text', namespace: 'mock' }));
      build.onResolve({ filter: /lib\/theme$/ }, () => ({ path: 'theme', namespace: 'mock' }));
      build.onLoad({ filter: /.*/, namespace: 'mock' }, args => ({
        contents: args.path === 'rn'
          ? `export const View='View',Pressable='Pressable',Text='Text';export const StyleSheet={create:s=>s};`
          : args.path === 'text'
            ? `export const LocalizedText='Text';`
            : `export const Typography={fontFamily:'Beiruti'};`,
        loader: 'js',
      }));
    },
  }],
});
  const mod = { exports: {} };
  new Function('module', 'exports', 'require', built.outputFiles[0].text)(mod, mod.exports, require);
  return mod.exports;
}

const textOf = node => node.children.filter(child => typeof child === 'string').join('');
const optionButtons = tree => tree.root.findAllByType('Pressable');

const CASES = [
  ['en', [
    { id: '1', text: 'Hello.', fa: 'سلام.' },
    { id: '2', text: 'Goodbye.', fa: 'خداحافظ.' },
    { id: '3', text: 'Thank you.', fa: 'ممنون.' },
    { id: '4', text: 'Please.', fa: 'لطفاً.' },
  ], 'ltr', 'Times New Roman'],
  ['ru', [
    { id: '1', text: 'Книга', fa: 'کتاب' },
    { id: '2', text: 'Стол', fa: 'میز' },
    { id: '3', text: 'Окно', fa: 'پنجره' },
    { id: '4', text: 'Дверь', fa: 'در' },
  ], 'ltr', 'Times New Roman'],
  ['ar', [
    { id: '1', text: 'كِتَاب', fa: 'کتاب' },
    { id: '2', text: 'بَاب', fa: 'در' },
    { id: '3', text: 'مَاء', fa: 'آب' },
    { id: '4', text: 'بَيْت', fa: 'خانه' },
  ], 'rtl', 'Beiruti'],
  ['iq', [
    { id: '1', text: 'كتاب', fa: 'کتاب' },
    { id: '2', text: 'باب', fa: 'در' },
    { id: '3', text: 'مي', fa: 'آب' },
    { id: '4', text: 'بيت', fa: 'خانه' },
  ], 'rtl', 'Beiruti'],
];

(async () => {
  const { LessonWordChoice, wordChoiceOptions } = await buildPage();
  for (const [language, items, direction, font] of CASES) {
    // Every item of the lesson gets its own turn, and the answer is not always the first chip.
    const positions = new Set();
    for (const item of items) {
      const options = wordChoiceOptions(item, items);
      equal(options.length, 4, `${language}/${item.id}: four options`);
      equal([...new Set(options)].length, 4, `${language}/${item.id}: options are distinct`);
      ok(options.includes(item.text), `${language}/${item.id}: the answer is among the options`);
      ok(options.every(option => items.some(entry => entry.text === option)), `${language}/${item.id}: every distractor comes from this lesson`);
      positions.add(options.indexOf(item.text));

      let tree;
      await act(async () => { tree = create(React.createElement(LessonWordChoice, { language, item, items })); });
      try {
        const texts = tree.root.findAllByType('Text').map(textOf);
        ok(texts.includes(item.fa), `${language}/${item.id}: the Persian meaning is the prompt`);
        ok(texts.some(value => value.includes('گزینهٔ این')), `${language}/${item.id}: the instruction is shown`);
        const buttons = optionButtons(tree);
        equal(buttons.length, 4, `${language}/${item.id}: four tappable options rendered`);
        for (const button of buttons) {
          const label = button.props.accessibilityLabel;
          ok(options.includes(label.replace('گزینه: ', '')), `${language}/${item.id}: chip label matches an option`);
          const chipText = button.findAllByType('Text')[0];
          equal(chipText.props.style[1].writingDirection, direction, `${language}/${item.id}: writing direction follows the script`);
          equal(chipText.props.style[1].fontFamily, font, `${language}/${item.id}: typeface follows the language`);
        }
        // No verdict before a choice.
        ok(!texts.includes('درست است!'), `${language}/${item.id}: no feedback before answering`);

        // The wrong answer is rejected.
        const wrong = buttons.find(button => button.props.accessibilityLabel !== `گزینه: ${item.text}`);
        await act(async () => { wrong.props.onPress(); });
        let after = tree.root.findAllByType('Text').map(textOf);
        ok(after.some(value => value.includes('دوباره تلاش کنید')), `${language}/${item.id}: a wrong choice asks for another try`);
        ok(!after.includes('درست است!'), `${language}/${item.id}: a wrong choice is not accepted`);
        equal(wrong.props.accessibilityState.selected, true, `${language}/${item.id}: the wrong chip shows as selected`);

        // The right answer is accepted.
        const right = buttons.find(button => button.props.accessibilityLabel === `گزینه: ${item.text}`);
        await act(async () => { right.props.onPress(); });
        after = tree.root.findAllByType('Text').map(textOf);
        ok(after.includes('درست است!'), `${language}/${item.id}: the right choice is accepted`);
        ok(!after.some(value => value.includes('دوباره تلاش کنید')), `${language}/${item.id}: the retry hint clears`);
      } finally {
        await act(async () => { tree.unmount(); });
      }
    }
    ok(positions.size > 1, `${language}: the correct option moves between items`);

    // Moving to another item clears the previous selection.
    let tree;
    await act(async () => { tree = create(React.createElement(LessonWordChoice, { language, item: items[0], items })); });
    try {
      await act(async () => { optionButtons(tree)[0].props.onPress(); });
      ok(tree.root.findAllByType('Text').map(textOf).some(value => value === 'درست است!' || value.includes('دوباره تلاش کنید')), `${language}: a verdict exists before the item changes`);
      await act(async () => { tree.update(React.createElement(LessonWordChoice, { language, item: items[1], items })); });
      const after = tree.root.findAllByType('Text').map(textOf);
      ok(!after.includes('درست است!') && !after.some(value => value.includes('دوباره تلاش کنید')), `${language}: changing the item resets the verdict`);
      ok(after.includes(items[1].fa), `${language}: the new item's meaning is shown`);
      ok(optionButtons(tree).every(button => button.props.accessibilityState.selected === false), `${language}: no chip stays selected`);
    } finally {
      await act(async () => { tree.unmount(); });
    }
  }

  // A lesson with a single item still renders a usable page instead of an empty card.
  const single = [{ id: 'only', text: 'Hello.', fa: 'سلام.' }];
  equal(wordChoiceOptions(single[0], single), ['Hello.'], 'a one-item lesson offers just that item');
  let tree;
  await act(async () => { tree = create(React.createElement(LessonWordChoice, { language: 'en', item: single[0], items: single })); });
  try {
    equal(optionButtons(tree).length, 1, 'a one-item lesson renders one chip');
    await act(async () => { optionButtons(tree)[0].props.onPress(); });
    ok(tree.root.findAllByType('Text').map(textOf).includes('درست است!'), 'the single option is accepted');
  } finally {
    await act(async () => { tree.unmount(); });
  }

  console.log(`WORD_CHOICE_PARITY_OK (${checks} checks: 8 deletions, 2 route guards, 6 entry points, 4 screens on the shared rule, and the page rendered for all 4 languages × 4 lesson items)`);
})().catch(error => { console.error(error); process.exitCode = 1; });
