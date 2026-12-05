const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const esbuild = require('esbuild');

/**
 * «جمله‌سازی» — the sentence-construction lab.
 *
 * Five things must hold, and each is checked against REAL course content, not fixtures:
 *
 *  1. shortcut parity — all eight homes offer exactly one «جمله‌سازی» card and it opens a real route;
 *  2. grammar safety — every form the lab shows is an answer the already-gated transformation
 *     engine in lib/realAssessment.ts can itself produce. The lab must never invent a sentence;
 *  3. authored coverage — all eight languages carry the full register ladder (6 acts × 5 rungs)
 *     and the imperative catalogue (5 entries × 3 forms);
 *  4. the blunt rung is recognition-only — it may be a prompt or a wrong option, never the answer;
 *  5. drill integrity + mastery store round-trip.
 */

const memory = new Map();
globalThis.__LAB_STORE__ = memory;

const stub = {
  name: 'device',
  setup(build) {
    build.onResolve({ filter: /^react-native$/ }, () => ({ path: 'react-native', namespace: 'device' }));
    build.onResolve({ filter: /^@react-native-async-storage\/async-storage$/ }, () => ({ path: 'storage', namespace: 'device' }));
    build.onResolve({ filter: /^expo$/ }, () => ({ path: 'expo', namespace: 'device' }));
    build.onResolve({ filter: /milo-chat-foreground/ }, () => ({ path: 'fg', namespace: 'device' }));
    build.onResolve({ filter: /supabase/ }, () => ({ path: 'backend', namespace: 'device' }));
    build.onResolve({ filter: /^@\// }, (args) => {
      const base = path.resolve(args.path.replace(/^@\//, ''));
      const candidates = [base, `${base}.ts`, `${base}.tsx`, `${base}.js`, path.join(base, 'index.ts'), path.join(base, 'index.tsx')];
      const found = candidates.find(candidate => { try { return fs.statSync(candidate).isFile(); } catch { return false; } });
      return { path: found || base };
    });
    build.onLoad({ filter: /.*/, namespace: 'device' }, (args) => {
      const bodies = {
        'react-native': 'module.exports={Platform:{OS:"ios"},Alert:{alert:()=>{}},AppState:{addEventListener:()=>({remove(){}})}};',
        expo: 'module.exports={requireNativeModule:()=>({})};',
        fg: 'module.exports={startChatForegroundService:()=>{},stopChatForegroundService:()=>{}};',
        backend: 'module.exports={supabase:null};',
        storage: 'const m=globalThis.__LAB_STORE__;const api={getItem:async k=>m.has(k)?m.get(k):null,setItem:async(k,v)=>{m.set(k,v)},removeItem:async k=>{m.delete(k)},multiGet:async ks=>ks.map(k=>[k,m.has(k)?m.get(k):null]),multiSet:async ps=>{for(const[k,v]of ps)m.set(k,v)},multiRemove:async ks=>{for(const k of ks)m.delete(k)},getAllKeys:async()=>[...m.keys()]};module.exports={__esModule:true,default:api};',
      };
      return { contents: bodies[args.path], loader: 'js' };
    });
  },
};

let checks = 0;
const ok = (condition, label) => { assert.ok(condition, label); checks += 1; };

const LANGUAGES = ['en', 'ru', 'tr', 'de', 'fr', 'es', 'ar', 'iq'];
const RUNGS = ['ceremonial', 'polite', 'neutral', 'casual', 'blunt'];
const ACTS = ['request', 'permission', 'offer', 'thanks', 'apology', 'disagreement'];

const HOMES = [
  { id: 'en', file: 'app/lang/index.tsx', route: '/lang/sentences', page: 'app/lang/sentences.tsx' },
  { id: 'ru', file: 'components/RussianHome.tsx', route: '/learn/ru/sentences', page: 'app/learn/ru/sentences.tsx' },
  { id: 'tr', file: 'components/TurkishHome.tsx', route: '/learn/tr/sentences', page: 'app/learn/[language]/sentences.tsx' },
  { id: 'de', file: 'components/StarterHome.tsx', route: '/learn/de/sentences', page: 'app/learn/[language]/sentences.tsx' },
  { id: 'fr', file: 'components/StarterHome.tsx', route: '/learn/fr/sentences', page: 'app/learn/[language]/sentences.tsx' },
  { id: 'es', file: 'components/StarterHome.tsx', route: '/learn/es/sentences', page: 'app/learn/[language]/sentences.tsx' },
  { id: 'ar', file: 'components/arabic/ArabicHomeScreen.tsx', route: '/learn/ar/sentences', page: 'app/learn/ar/sentences.tsx' },
  { id: 'iq', file: 'components/iraqi/IraqiHomeScreen.tsx', route: '/learn/iq/sentences', page: 'app/learn/iq/sentences.tsx' },
];

/** The lab card, isolated from the rest of the shortcut grid. */
function labCardOf(file, home) {
  const source = fs.readFileSync(file, 'utf8');
  const gridStart = source.indexOf('میان‌برهای تو');
  assert.ok(gridStart > 0, `${file}: the shortcut section exists`);
  const grid = source.slice(gridStart);
  const found = [];
  for (const match of grid.matchAll(/<HomeQuickAction\b[\s\S]*?\/>/g)) {
    const chunk = match[0];
    if (!/title="جمله‌سازی"/.test(chunk)) continue;
    const literal = /router\.push\('([^']+)'/.exec(chunk)?.[1];
    const templated = /open\(`\$\{course\.home\}([^`]*)`\)/.exec(chunk)?.[1];
    const route = literal ?? (templated !== undefined ? `${home}${templated}` : null);
    found.push({ route, chunk });
  }
  return found;
}

(async () => {
  // ---------- 1. shortcut parity -----------------------------------------
  for (const home of HOMES) {
    const cards = labCardOf(home.file, home.route.replace(/\/sentences$/, ''));
    ok(cards.length === 1, `${home.id}: exactly one «جمله‌سازی» card (found ${cards.length})`);
    ok(cards[0].route === home.route, `${home.id}: the card opens ${home.route} (got ${cards[0].route})`);
    ok(fs.existsSync(home.page), `${home.id}: the route page exists (${home.page})`);
    ok(/accessibilityLabel=/.test(cards[0].chunk), `${home.id}: the card is labelled for screen readers`);
    ok(/accessibilityHint=/.test(cards[0].chunk), `${home.id}: the card carries a hint`);
  }
  const sharedRoute = fs.readFileSync('app/learn/[language]/sentences.tsx', 'utf8');
  ok(sharedRoute.includes('generateStaticParams'), 'the shared route emits static params');
  ok(sharedRoute.includes('STATIC_ROUTE_LANGUAGES'), 'the shared route uses the registry, not a hand-written list');
  console.log('shortcut parity: 8 homes, 8 routes');

  // The lab is a separate section: the nine-stage lesson ladder must be untouched.
  const stages = fs.readFileSync('lib/lessonStages.ts', 'utf8');
  ok(!/sentence-lab|sentenceLab|جمله‌سازی/.test(stages), 'the lesson ladder gained no tenth stage');
  ok(/LESSON_STAGE_VERSION\s*=\s*3/.test(stages), 'the lesson stage version is still 3');

  // ---------- 2. bundle the real engine and the real courses -------------
  const outfile = path.resolve('node_modules/.cache/sentence-lab-test.cjs');
  await esbuild.build({
    stdin: {
      contents: `
        export * from './lib/sentenceLab';
        export { REGISTER_LADDERS, IMPERATIVES, registerDrills, imperativeDrills } from './lib/sentenceLabContent';
        export { transformQuestionFor, sentenceTypeOf } from './lib/realAssessment';
        export { ENGLISH_LEARNER_LESSONS } from './lib/courseContent';
        export { RUSSIAN_LESSONS } from './lib/languages/russian';
        export { TURKISH_LESSONS } from './lib/languages/turkish';
        export { ARABIC_LESSONS } from './lib/arabic/content';
        export { IRAQI_LESSONS } from './lib/iraqi/content';
        export { NEW_COURSES } from './lib/languages/newCourses';
      `,
      resolveDir: '.',
    },
    bundle: true, platform: 'node', format: 'cjs', outfile, plugins: [stub],
    define: {
      'process.env.EXPO_PUBLIC_LANGUAGE_SCOPE': '"en,ru,tr,de,fr,es,ar,iq"',
      'process.env.EXPO_PUBLIC_MILO_ADMIN_APP': '"false"',
      'process.env.MILO_ADMIN_APP': '"false"',
      'process.env.EXPO_PUBLIC_RUSSIAN_ONLY': '"false"',
    },
    logLevel: 'error',
  });
  const mod = { exports: {} };
  new Function('module', 'exports', 'require', fs.readFileSync(outfile, 'utf8'))(mod, mod.exports, require);
  const api = mod.exports;

  const COURSES = {
    en: api.ENGLISH_LEARNER_LESSONS, ru: api.RUSSIAN_LESSONS, tr: api.TURKISH_LESSONS,
    de: api.NEW_COURSES.de.lessons, fr: api.NEW_COURSES.fr.lessons, es: api.NEW_COURSES.es.lessons,
    ar: api.ARABIC_LESSONS, iq: api.IRAQI_LESSONS,
  };

  // ---------- 3. taxonomy -------------------------------------------------
  ok(api.SENTENCE_MOODS.length === 4, 'four moods: خبری، پرسشی، امری، تعجبی');
  ok(api.REGISTER_RUNGS.length === 5, 'five register rungs');
  ok(api.LAB_AXES.length === 3, 'three practice axes');
  for (const mood of api.SENTENCE_MOODS) ok(Boolean(api.MOOD_FA[mood] && api.MOOD_HINT_FA[mood]), `mood ${mood} has a Persian name and hint`);
  for (const rung of RUNGS) ok(Boolean(api.REGISTER_FA[rung] && api.REGISTER_HINT_FA[rung]), `rung ${rung} has a Persian name and hint`);

  // ---------- 4. authored coverage ---------------------------------------
  for (const language of LANGUAGES) {
    const ladders = api.REGISTER_LADDERS[language];
    ok(Array.isArray(ladders) && ladders.length === ACTS.length, `${language}: ${ACTS.length} register ladders (got ${ladders?.length})`);
    const acts = new Set(ladders.map(entry => entry.act));
    for (const act of ACTS) ok(acts.has(act), `${language}: ladder covers «${act}»`);
    for (const entry of ladders) {
      ok(Boolean(entry.situationFa && entry.noteFa), `${language}/${entry.act}: scene and language-specific note are written`);
      const texts = new Set();
      for (const rung of RUNGS) {
        const value = entry.rungs[rung];
        ok(Boolean(value && value.text && value.fa), `${language}/${entry.act}/${rung}: text and Persian meaning exist`);
        texts.add(value.text);
      }
      // One meaning, five DIFFERENT surface forms — that is the entire lesson.
      ok(texts.size === RUNGS.length, `${language}/${entry.act}: the five rungs are five distinct sentences`);
    }
    const imperatives = api.IMPERATIVES[language];
    ok(imperatives.length >= 5, `${language}: at least five imperative entries`);
    for (const entry of imperatives) {
      ok(Boolean(entry.command && entry.polite && entry.negative && entry.fa && entry.noteFa), `${language}/imp/${entry.id}: command, polite, prohibition, meaning and note`);
      ok(new Set([entry.command, entry.polite, entry.negative]).size === 3, `${language}/imp/${entry.id}: the three forms differ`);
    }
  }
  console.log('authored content: 8 languages × 6 ladders × 5 rungs = 240 register sentences; 40 imperatives × 3 forms');

  // ---------- 5. register drills — the blunt rung is never the answer -----
  for (const language of LANGUAGES) {
    const drills = api.registerDrills(language, 18, 23);
    ok(drills.length >= 12, `${language}: at least 12 register drills (got ${drills.length})`);
    const kinds = new Set(drills.map(drill => drill.kind));
    for (const kind of ['repair', 'situation', 'compare']) ok(kinds.has(kind), `${language}: register drill family «${kind}» exists`);
    const bluntTexts = new Set(api.REGISTER_LADDERS[language].map(entry => entry.rungs.blunt.text));
    for (const drill of drills) {
      ok(drill.axis === 'register', `${language}/${drill.id}: belongs to the register axis`);
      ok(drill.options.length >= 2, `${language}/${drill.id}: at least two options`);
      ok(new Set(drill.options).size === drill.options.length, `${language}/${drill.id}: options are distinct`);
      ok(drill.correctIndex >= 0 && drill.correctIndex < drill.options.length, `${language}/${drill.id}: correctIndex is in range`);
      ok(Boolean(drill.explanationFa), `${language}/${drill.id}: an explanation is written`);
      const answer = drill.options[drill.correctIndex];
      ok(!bluntTexts.has(answer), `${language}/${drill.id}: the blunt rung is NEVER the correct answer`);
    }
    // The blunt form must still be reachable as a PROMPT, so it is taught, not hidden.
    const prompts = drills.filter(drill => drill.kind === 'repair').map(drill => drill.promptFa).join('\n');
    for (const text of bluntTexts) ok(prompts.includes(text), `${language}: the blunt form appears as a repair prompt`);
  }
  console.log('register drills: blunt rung is prompt-only in all 8 languages');

  // ---------- 6. imperative drills ---------------------------------------
  for (const language of LANGUAGES) {
    const drills = api.imperativeDrills(language, 9, 29);
    ok(drills.length >= 6, `${language}: at least six imperative drills (got ${drills.length})`);
    for (const drill of drills) {
      ok(drill.item.analysis.mood === 'imperative', `${language}/${drill.id}: tagged as امری`);
      ok(drill.options.length >= 2 && drill.correctIndex >= 0, `${language}/${drill.id}: well-formed options`);
      ok(new Set(drill.options).size === drill.options.length, `${language}/${drill.id}: options are distinct`);
    }
  }

  // ---------- 7. grammar safety across every authored sentence -----------
  const bare = value => value.replace(/[.!?؟¡،؛:«»"'\s]/g, '');
  let scanned = 0; let formCount = 0; let stems = 0; let frameCount = 0;
  const perLanguage = {};
  for (const language of LANGUAGES) {
    const items = api.labItemsOf(language, COURSES[language]);
    ok(items.length > 100, `${language}: the lab reads the real course (${items.length} sentences)`);
    scanned += items.length;
    let localForms = 0; let localFrames = 0;

    for (const item of items) {
      ok(Boolean(item.text && item.fa && item.lessonId), `${language}/${item.id}: normalized item is complete`);
      const normalized = { id: item.id, text: item.text, fa: item.fa, vocabulary: item.vocabulary };
      const forms = api.generatedFormsFor(language, normalized);

      // The union of answers the gated engine can produce, over many probes.
      const engineAnswers = new Set();
      for (const probe of [0, 0.1, 0.25, 0.4, 0.5, 0.6, 0.75, 0.9, 0.99]) {
        const question = api.transformQuestionFor(language, normalized, () => probe);
        if (question && question.options) engineAnswers.add(question.options[question.correctIndex]);
      }
      if (forms.length) stems += 1;
      for (const form of forms) {
        ok(engineAnswers.has(form.text), `${language}/${item.id}: the lab only shows an answer the gated engine itself produces («${form.text}»)`);
        ok(form.text.trim() !== item.text.trim(), `${language}/${item.id}: a form actually changes the sentence`);
        if (form.kind === 'interrogative') {
          ok(/[?؟]\s*$/.test(form.text) || /^¿/.test(form.text), `${language}/${item.id}: an interrogative is marked as one`);
        }
        if (form.kind === 'negative') {
          ok(api.sentenceTypeOf(form.text, language) === 'منفی', `${language}/${item.id}: a negative is classified negative by the gated classifier`);
        }
        localForms += 1;
      }

      // The exclamatory declarative must keep every word: only prosody changes.
      const exclaim = api.exclamativeFormOf(item.text, language);
      if (exclaim) {
        ok(bare(exclaim) === bare(item.text), `${language}/${item.id}: the exclamative keeps the same words`);
        ok(/[!！]\s*$/.test(exclaim), `${language}/${item.id}: the exclamative is punctuated as one`);
      }

      const authoredFrame = api.frameOf(item.pattern);
      const usableFrame = authoredFrame?.reusable ? authoredFrame : api.derivedFrameOf(item);
      if (usableFrame) localFrames += 1;
    }
    formCount += localForms;
    frameCount += localFrames;

    // Every axis must actually produce drills from this course.
    const rotations = api.rotationDrills(language, items, 12, 7);
    const identifies = api.identifyDrills(language, items, 8, 13);
    const exclamations = api.exclamationDrills(language, items, 6, 11);
    const frames = api.frameDrills(items, 10, 17);
    perLanguage[language] = {
      items: items.length, forms: localForms, frames: localFrames,
      drills: rotations.length + identifies.length + exclamations.length + api.imperativeDrills(language, 9, 29).length,
      register: api.registerDrills(language, 18, 23).length,
      build: frames.length,
    };
    ok(rotations.length > 0, `${language}: mood rotation drills exist (${rotations.length})`);
    ok(identifies.length > 0, `${language}: mood identification drills exist (${identifies.length})`);
    ok(exclamations.length > 0, `${language}: exclamative drills exist (${exclamations.length})`);
    ok(frames.length > 0, `${language}: frame drills exist (${frames.length})`);
    for (const drill of [...rotations, ...identifies, ...exclamations]) {
      ok(drill.options.length >= 2, `${language}/${drill.id}: at least two options`);
      ok(new Set(drill.options).size === drill.options.length, `${language}/${drill.id}: options are distinct`);
      ok(drill.correctIndex >= 0 && drill.correctIndex < drill.options.length, `${language}/${drill.id}: correctIndex is in range`);
      ok(Boolean(drill.explanationFa), `${language}/${drill.id}: an explanation is written`);
    }
    for (const drill of frames) {
      ok(drill.axis === 'frame' && drill.frame.pattern, `${language}/${drill.id}: a frame drill carries its authored pattern`);
      ok(drill.item.text.split(/\s+/).length >= 3, `${language}/${drill.id}: a frame stem is long enough to scramble`);
    }
  }
  console.log(`grammar safety: ${scanned} sentences scanned, ${stems} transformable stems, ${formCount} generated forms — all verified against the gated engine`);
  for (const language of LANGUAGES) {
    const row = perLanguage[language];
    console.log(`  ${language}: ${row.items} sentences · ${row.forms} verified forms · ${row.frames} usable frames · drills ${row.drills} mood / ${row.register} register / ${row.build} frame`);
  }

  // ---------- 8. mastery store -------------------------------------------
  const empty = api.parseSentenceLabStore(null);
  ok(empty.version === 1 && Object.keys(empty.languages).length === 0, 'a missing store parses to empty');
  ok(api.parseSentenceLabStore('{not json').version === 1, 'a corrupt store parses to empty instead of throwing');
  let store = api.emptySentenceLabStore();
  store = api.mergeAxisResult(store, 'en', 'mood', true, '2026-01-01T00:00:00Z');
  store = api.mergeAxisResult(store, 'en', 'mood', false, '2026-01-02T00:00:00Z');
  store = api.mergeAxisResult(store, 'en', 'register', true, '2026-01-02T00:00:00Z');
  ok(store.languages.en.mood.attempts === 2 && store.languages.en.mood.correct === 1, 'attempts and hits accumulate per axis');
  ok(api.axisPercent(store.languages.en.mood) === 50, 'the axis percentage is per axis, not global');
  ok(api.axisPercent(store.languages.en.frame) === null, 'an untrained axis reports null, not 0%');
  const round = api.parseSentenceLabStore(JSON.stringify(store));
  ok(round.languages.en.mood.attempts === 2, 'the store round-trips through JSON');
  const clamped = api.parseSentenceLabStore(JSON.stringify({ version: 1, languages: { en: { mood: { attempts: 3, correct: 99, lastAt: '' } } } }));
  ok(clamped.languages.en.mood.correct === 3, 'a corrupt hit count is clamped to the attempt count');
  const dropped = api.parseSentenceLabStore(JSON.stringify({ version: 1, languages: { en: { mood: { attempts: 0, correct: 0, lastAt: '' } } } }));
  ok(!dropped.languages.en, 'a zero-attempt axis is dropped');
  ok(api.mergeAxisResult(store, 'ru', 'frame', true).languages.en.mood.attempts === 2, 'recording one language leaves the others untouched');

  // ---------- 9. the screen wires every language --------------------------
  const screen = fs.readFileSync('components/SentenceLabScreen.tsx', 'utf8');
  for (const language of LANGUAGES) ok(screen.includes(`language === '${language}'`) || screen.includes(`NEW_COURSES[language]`), `${language}: the screen resolves a course wiring`);
  ok(screen.includes('REGISTER_RUNGS.map'), 'the screen renders the full five-rung ladder');
  ok(screen.includes('این را نگو'), 'the blunt rung is visibly marked «این را نگو»');
  ok(screen.includes('recordSentenceLabResult'), 'the screen records mastery per axis');
  ok(!/localhost|127\.0\.0\.1/.test(screen), 'the screen never calls a loopback address');

  // The in-app guide must teach the section in every language, and link the language's own route.
  const guide = fs.readFileSync('lib/appGuide.ts', 'utf8');
  ok(guide.includes("const sentences = language === 'en' ? '/lang/sentences'"), 'the guide resolves the lab route per language');
  ok(guide.includes('جمله‌سازی ${selected.name}'), 'the guide offers a labelled lab shortcut for every language');
  ok(guide.includes('پلهٔ بی‌ادبانه فقط برای شناختن و اصلاح کردن است'), 'the guide states the blunt rung is recognition-only');
  ok(guide.includes('تسلط هر مسیر جداگانه ثبت می‌شود'), 'the guide explains the per-axis mastery profile');


  // ---------- 10. the screen really renders and really works -------------
  // Presence of a card is not proof of a working section. Every language is mounted, a mood
  // drill is answered, the five-rung ladder is opened, and a frame sentence is built tile by
  // tile through the gated builder — the same interactions a learner performs.
const bodies = {
  rn: `
    const React=require('react');
    const mk=n=>React.forwardRef((p,r)=>React.createElement(n,{...p,ref:r},p.children));
    module.exports={
      Platform:{OS:'ios',select:o=>o.ios??o.default},
      View:mk('View'),Text:mk('Text'),Pressable:mk('Pressable'),TouchableOpacity:mk('Pressable'),
      ScrollView:mk('ScrollView'),SafeAreaView:mk('SafeAreaView'),Modal:p=>p.visible?React.createElement('Modal',null,p.children):null,
      ActivityIndicator:mk('ActivityIndicator'),Image:mk('Image'),TextInput:mk('TextInput'),FlatList:mk('FlatList'),
      StyleSheet:{create:s=>s,flatten:s=>s,hairlineWidth:1,absoluteFill:{}},
      Dimensions:{get:()=>({width:390,height:844}),addEventListener:()=>({remove(){}})},
      Alert:{alert:()=>{}},Linking:{openURL:async()=>{},addEventListener:()=>({remove(){}})},
      AppState:{addEventListener:()=>({remove(){}}),currentState:'active'},
      NativeModules:{},NativeEventEmitter:class{addListener(){return{remove(){}}}removeAllListeners(){}},
      TurboModuleRegistry:{get:()=>null,getEnforcing:()=>({})},
      findNodeHandle:()=>null,I18nManager:{isRTL:false,allowRTL(){},forceRTL(){}},
      PixelRatio:{get:()=>2,getFontScale:()=>1,roundToNearestPixel:v=>v},
      Keyboard:{dismiss(){},addListener:()=>({remove(){}})},
      Animated:{View:mk('AnimatedView'),Text:mk('AnimatedText'),Value:class{constructor(v){this.v=v}setValue(){}interpolate(){return this}addListener(){}removeAllListeners(){}},timing:()=>({start:cb=>cb&&cb({finished:true})}),spring:()=>({start:cb=>cb&&cb({finished:true})}),sequence:()=>({start:cb=>cb&&cb({finished:true})}),parallel:()=>({start:cb=>cb&&cb({finished:true})}),loop:()=>({start(){},stop(){}}),delay:()=>({start:cb=>cb&&cb({finished:true})})},
      Easing:{linear:v=>v,ease:v=>v,out:()=>v=>v,in:()=>v=>v,inOut:()=>v=>v,bezier:()=>v=>v},
      useWindowDimensions:()=>({width:390,height:844}),
      __DEV__:true,
    };`,
  svg: `const React=require('react');const mk=n=>p=>React.createElement(n,p,p.children);
    const S=mk('Svg');module.exports={__esModule:true,default:S,Svg:S,Path:mk('Path'),Circle:mk('Circle'),G:mk('G'),Rect:mk('Rect'),Line:mk('Line'),Polyline:mk('Polyline'),Polygon:mk('Polygon'),Defs:mk('Defs'),LinearGradient:mk('LinearGradient'),Stop:mk('Stop')};`,
  lucide: `const React=require('react');const mk=n=>p=>React.createElement('Icon',{...p,name:n});
    const names=['Blocks','Check','Layers','RotateCcw','Scale','Volume2','X','ChevronLeft','ChevronRight','Home','BookOpen','MessageCircle','MessagesSquare','ClipboardCheck','RefreshCw','Sparkles','Award','Flame','Podcast','Lock','Settings','User','Search','ArrowLeft','ArrowRight','Star','Heart','Play','Pause','Trash2','Plus','Minus','Info','AlertCircle','CheckCircle','XCircle','Eye','EyeOff','Mic','Send','Calendar','Clock','Target','TrendingUp','Zap','Globe','Languages','GraduationCap','Headphones','PenTool','List','Grid','Menu','MoreHorizontal','LogOut','Bell','Sun','Moon','Download','Upload','Share2','Copy','ExternalLink','Filter','SlidersHorizontal','Repeat','Shuffle','SkipForward','SkipBack','ChevronDown','ChevronUp','Loader','HelpCircle','Lightbulb','MapPin','Phone','Mail','Camera','Image','FileText','Folder','Save','Edit','Edit3','Check2','Ban','Shield','Key','Wifi','Battery','Signal','Activity','BarChart','PieChart','Award2','Medal','Trophy','Gift','Coffee','Smile'];
    const out={__esModule:true};for(const n of names)out[n]=mk(n);
    module.exports=new Proxy(out,{get:(t,k)=>t[k]??mk(String(k))});`,
  router: `const React=require('react');
    module.exports={__esModule:true,useRouter:()=>({push:()=>{},replace:()=>{},back:()=>{},canGoBack:()=>true}),
      useLocalSearchParams:()=>({language:globalThis.__LAB_LANG__||'en'}),
      usePathname:()=>'/lang/sentences',useSegments:()=>[],useFocusEffect:()=>{},useNavigation:()=>({navigate:()=>{},goBack:()=>{},addListener:()=>()=>{}}),
      Redirect:()=>null,Link:p=>React.createElement('Link',p,p.children),Slot:()=>null,Stack:Object.assign(()=>null,{Screen:()=>null}),
      router:{push:()=>{},replace:()=>{},back:()=>{}}};`,
  storage: `const m=globalThis.__LAB_STORE__;const api={getItem:async k=>m.has(k)?m.get(k):null,setItem:async(k,v)=>{m.set(k,v)},removeItem:async k=>{m.delete(k)},multiGet:async ks=>ks.map(k=>[k,m.has(k)?m.get(k):null]),multiSet:async ps=>{for(const[k,v]of ps)m.set(k,v)},multiRemove:async ks=>{for(const k of ks)m.delete(k)},getAllKeys:async()=>[...m.keys()]};module.exports={__esModule:true,default:api};`,
  expo: `module.exports={requireNativeModule:()=>({})};`,
  speech: `module.exports={__esModule:true,playResponsiveSpeech:o=>{o&&o.onDone&&o.onDone()},playRussianSpeech:async()=>{},playTurkishSpeech:async()=>{},playStarterSpeech:()=>{},playArabicSpeech:async()=>{},playIraqiSpeech:async()=>{},narrationRate:()=>0.9};`,
  chrome: `const React=require('react');module.exports={__esModule:true,PageNavigation:()=>React.createElement('PageNavigation'),LocalizedText:p=>React.createElement('Text',p,p.children),default:p=>React.createElement('Text',p,p.children)};`,
  nav: `const React=require('react');const N=p=>React.createElement('BottomNav',p);module.exports={__esModule:true,AppBottomNav:N,RussianBottomNav:N,TurkishBottomNav:N,StarterBottomNav:N,ArabicBottomNav:N,IraqiBottomNav:N,default:N};`,
  features: `module.exports={__esModule:true,FEATURES:{russianCourse:true},isLanguageEnabled:()=>true};`,
};

const renderStub = {
  name: 'lab-render',
  setup(build) {
    const map = [
      [/^react-native$/, 'rn'],
      [/^react-native-svg$/, 'svg'],
      [/^lucide-react-native$/, 'lucide'],
      [/^expo-router$/, 'router'],
      [/^@react-native-async-storage\/async-storage$/, 'storage'],
      [/^expo$/, 'expo'],
      [/^@\/lib\/(responsiveSpeech|russianSpeech|turkishSpeech|starterSpeech|narration)$/, 'speech'],
      [/^@\/lib\/(arabic|iraqi)\/speech$/, 'speech'],
      [/^@\/components\/PageNavigation$/, 'chrome'],
      [/^@\/components\/LocalizedText$/, 'chrome'],
      [/^@\/components\/(AppBottomNav|RussianBottomNav|TurkishBottomNav|StarterBottomNav)$/, 'nav'],
      [/^@\/components\/(arabic\/ArabicBottomNav|iraqi\/IraqiBottomNav)$/, 'nav'],
      [/^@\/lib\/features$/, 'features'],
      [/supabase/, 'speech'],
      [/milo-chat-foreground/, 'speech'],
    ];
    for (const [filter, key] of map) {
      build.onResolve({ filter }, () => ({ path: key, namespace: 'mock' }));
    }
    build.onResolve({ filter: /^@\// }, (args) => {
      const base = path.resolve(args.path.replace(/^@\//, ''));
      const candidates = [base, `${base}.ts`, `${base}.tsx`, `${base}.js`, path.join(base, 'index.ts'), path.join(base, 'index.tsx')];
      const found = candidates.find(c => { try { return fs.statSync(c).isFile(); } catch { return false; } });
      return { path: found || base };
    });
    build.onLoad({ filter: /.*/, namespace: 'mock' }, args => ({ contents: bodies[args.path], loader: 'js', resolveDir: path.resolve('.') }));
  },
};

  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const renderOutfile = path.resolve('node_modules/.cache/sentence-lab-render.cjs');
  await esbuild.build({
    stdin: { contents: `export { SentenceLabScreen } from './components/SentenceLabScreen';`, resolveDir: '.' },
    bundle: true, platform: 'node', format: 'cjs', outfile: renderOutfile, plugins: [renderStub],
    external: ['react', 'react/jsx-runtime'], jsx: 'automatic',
    define: {
      'process.env.EXPO_PUBLIC_LANGUAGE_SCOPE': '"en,ru,tr,de,fr,es,ar,iq"',
      'process.env.EXPO_PUBLIC_MILO_ADMIN_APP': '"false"',
      'process.env.MILO_ADMIN_APP': '"false"',
      'process.env.EXPO_PUBLIC_RUSSIAN_ONLY': '"false"',
    },
    logLevel: 'error',
  });
  const renderMod = { exports: {} };
  new Function('module', 'exports', 'require', fs.readFileSync(renderOutfile, 'utf8'))(renderMod, renderMod.exports, require);
  const React = require('react');
  const renderer = require('react-test-renderer');
  const { act } = renderer;

  const flatten = node => {
    if (!node) return [];
    if (typeof node === 'string') return [node];
    if (Array.isArray(node)) return node.flatMap(flatten);
    return flatten(node.children);
  };
  const allText = root => flatten(root.toJSON()).join('\n');
  // The Pressable mock forwards props to a host node of the same name, so every control would
  // match twice. Keep host instances only, otherwise one tile looks like two.
  const hosts = (root, predicate) => root.root.findAll(n => typeof n.type === 'string' && n.props && predicate(n.props));
  const byLabel = (root, label) => hosts(root, props => props.accessibilityLabel === label);

  
  

  for (const language of ['en', 'ru', 'tr', 'de', 'fr', 'es', 'ar', 'iq']) {
    globalThis.__LAB_LANG__ = language;
    let root;
    await act(async () => { root = renderer.create(React.createElement(renderMod.exports.SentenceLabScreen, { language })); });
    await act(async () => { await new Promise(r => setTimeout(r, 0)); });
    const text = allText(root);
    ok(text.includes('یک معنا، چند جمله'), `${language}: the header renders`);
    ok(text.includes('پروفایل تسلط تو'), `${language}: the mastery profile renders`);
    ok(text.includes('چرخش نوع جمله'), `${language}: the mood tab renders`);
    ok(text.includes('نردبان ادب'), `${language}: the register tab renders`);
    ok(text.includes('قالب‌سازی'), `${language}: the frame tab renders`);
    ok(text.includes('خبری') && text.includes('پرسشی') && text.includes('امری') && text.includes('تعجبی'), `${language}: all four moods are named`);

    // Answer a mood drill and confirm feedback + mastery both move.
    const options = hosts(root, p => p.accessibilityRole === 'button' && typeof p.accessibilityLabel === 'string' && p.accessibilityState && 'selected' in p.accessibilityState);
    ok(options.length >= 2, `${language}: mood options render (${options.length})`);
    await act(async () => { options[0].props.onPress(); });
    await act(async () => { await new Promise(r => setTimeout(r, 0)); });
    const after = allText(root);
    ok(after.includes('درست است!') || after.includes('این یکی نبود'), `${language}: answering shows feedback`);
    ok(!after.includes('هنوز تمرین نشده\nچرخش'), `${language}: mastery moved`);
    ok(after.includes('٪'), `${language}: the mood axis now reports a percentage`);

    // Switch to the register axis: the full ladder and the blunt warning must appear.
    const registerTab = byLabel(root, 'نردبان ادب')[0];
    await act(async () => { registerTab.props.onPress(); });
    await act(async () => { await new Promise(r => setTimeout(r, 0)); });
    const reg = allText(root);
    ok(reg.includes('تشریفاتی') && reg.includes('مودبانه') && reg.includes('خنثی') && reg.includes('خودمانی') && reg.includes('بی‌ادبانه'), `${language}: all five rungs render`);
    ok(reg.includes('این را نگو'), `${language}: the blunt rung is marked`);
    ok(reg.includes('درخواست') && reg.includes('اجازه گرفتن') && reg.includes('عذرخواهی'), `${language}: the speech acts render`);

    // Switch to the frame axis and build a sentence tile by tile.
    const frameTab = byLabel(root, 'قالب‌سازی')[0];
    await act(async () => { frameTab.props.onPress(); });
    await act(async () => { await new Promise(r => setTimeout(r, 0)); });
    const fr = allText(root);
    ok(fr.includes('قالب'), `${language}: the frame scaffolding renders`);
        const poolOf = () => hosts(root, p => typeof p.accessibilityLabel === 'string' && p.accessibilityLabel.startsWith('افزودن '));
    const tileCount = poolOf().length;
    ok(tileCount >= 2, `${language}: builder tiles render (${tileCount})`);
    // Re-query after every press: placing a tile re-renders the pool and stale fibers throw.
    for (let placed = 0; placed < tileCount; placed += 1) {
      const next = poolOf()[0];
      ok(Boolean(next), `${language}: a tile is still available at step ${placed}`);
      await act(async () => { next.props.onPress(); });
    }
    ok(poolOf().length === 0, `${language}: every tile moved into the answer row`);
    await act(async () => { await new Promise(r => setTimeout(r, 0)); });
    const check = byLabel(root, 'بررسی جملهٔ ساخته‌شده')[0];
    ok(Boolean(check), `${language}: the check button appears once every tile is placed`);
    await act(async () => { check.props.onPress(); });
    await act(async () => { await new Promise(r => setTimeout(r, 0)); });
    const built = allText(root);
    ok(built.includes('درست ساختی!') || built.includes('ترتیب درست نیست'), `${language}: the builder diagnoses the attempt`);
    await act(async () => { root.unmount(); });
    console.log(`${language}: renders, answers, ladder + builder all work`);
  }
  console.log('render proof: 8 languages mounted, answered, ladder opened, sentence built');

  console.log(`\nSENTENCE_LAB_OK — ${checks} checks passed`);
})().catch(error => { console.error('SENTENCE_LAB_FAILED:', error.message); process.exit(1); });
