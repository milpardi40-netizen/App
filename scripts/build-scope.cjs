// One build policy for Metro, Babel and payload checks. Source courses are shared
// authoring inputs; excluded inputs never enter a distribution's dependency graph.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const ROOT = path.resolve(__dirname, '..');
const ALL = ['en','ru','tr','de','fr','es','ar','iq'];
function policy(env = process.env) {
  const admin = env.MILO_ADMIN_APP === 'true' || env.EXPO_PUBLIC_MILO_ADMIN_APP === 'true';
  const raw = env.EXPO_PUBLIC_RUSSIAN_ONLY === 'true' ? 'ru' : env.EXPO_PUBLIC_LANGUAGE_SCOPE || ALL.join(',');
  const scope = [...new Set(raw.split(',').map(s => s.trim()).filter(Boolean))];
  if (!scope.length || scope.some(s => !ALL.includes(s))) throw Error('Invalid distribution language scope: '+raw);
  // Admin uses a precomputed readiness report, never a hidden learner curriculum.
  const languages = admin ? [] : scope;
  return { admin, languages, signature: `${admin?'admin':'learner'}-${languages.slice().sort().join('-')}` };
}
function routeAllowed(relative, p) {
  const r = relative.replaceAll('\\','/');
  if (p.admin) return ['_layout.tsx','index.tsx','+html.tsx','+not-found.tsx'].includes(r) || r.startsWith('admin/') || r === 'conversations/human/[conversationId].tsx';
  if (r.startsWith('admin/')) return false;
  if (r.startsWith('learn/ru/')) return p.languages.includes('ru');
  if (r.startsWith('learn/ar/')) return p.languages.includes('ar');
  if (r.startsWith('learn/iq/')) return p.languages.includes('iq');
  return true;
}
function prepare(p = policy()) {
  const dir = path.join(ROOT,'.milo-build',p.signature);
  fs.mkdirSync(dir,{recursive:true});
  const write = (name, code) => {
    const file = path.join(dir,name+'.js');
    if (!fs.existsSync(file) || fs.readFileSync(file,'utf8') !== code) fs.writeFileSync(file,code);
    return file;
  };
  const map = new Map();
  const alias = (file, name, code) => map.set(file,write(name,code));
  const unavailable = write('unavailable-screen', 'export default function UnavailableCourse(){return null;}\n');
  // An empty catalogue is explicit and read-only. An accidental call to an
  // excluded course's storage operations fails rather than touching old history.
  const noProgress = `const unavailable=()=>{throw Error('Course is not included in this distribution');};
const progress=new Proxy({}, {get:()=>unavailable});\n`;
  for (const [lang,upper,title] of [['ru','RUSSIAN','Russian'],['tr','TURKISH','Turkish']]) {
    if (p.languages.includes(lang)) continue;
    alias(`lib/languages/${lang==='ru'?'russian':'turkish'}.ts`,lang+'-catalog', noProgress+`
export const ${upper}_LESSONS=[], ${upper}_LEVELS=[], ${upper}_LESSON_STAGES=[], ${upper}_ALPHABET=[], ${upper}_A1_MODULES=[], ${upper}_PRE_A1_LESSONS=[];
export const ${lang==='ru'?'russian':'turkish'}Progress=progress;
export const find${title}Lesson=()=>undefined;
`);
  }
  if (!p.languages.includes('ar')) alias('lib/arabic/content.ts','ar-catalog',`
export const ARABIC_LESSONS=[], ARABIC_LEVELS=[];
export const getArabicLesson=()=>undefined, getArabicLessonsByLevel=()=>[];
`);
  // Shared conversation practice reaches the Iraqi catalogue directly, so an
  // excluded Iraqi course must be an empty catalogue here too — otherwise the
  // Iraqi corpus (whose sentence ids end in «prea1-01-s1») lands in builds that
  // ship no Iraqi course, including the management app.
  if (!p.languages.includes('iq')) {
    alias('lib/iraqi/content.ts','iq-catalog',`
export const IRAQI_LESSONS=[], IRAQI_LEVELS=[];
export const getIraqiLesson=()=>undefined, getIraqiLessonsByLevel=()=>[];
`);
    alias('lib/iraqi/progress.ts','iq-progress',`
const unavailable=()=>{throw Error('Course is not included in this distribution');};
export const IRAQI_PROGRESS_STORAGE_KEY='iraqi_course_progress_v1';
export const getIraqiProgress=unavailable, syncIraqiProgress=unavailable, completeIraqiLesson=unavailable;
export const setIraqiCurrentLesson=unavailable, addIraqiSentenceToReview=unavailable, resetIraqiLessonsProgress=unavailable;
export const getIraqiDueReviewCards=unavailable, rateIraqiReviewCard=unavailable;
export const exportIraqiProgress=unavailable, restoreIraqiProgress=unavailable;
`);
  }
  if (!p.languages.some(l => ['de','fr','es'].includes(l))) alias('lib/languages/newCourses.ts','starter-catalog',`
export {isNewLanguage} from '@/lib/languages/newLanguageIds';
export const NEW_COURSES={};
`);
  if (!p.languages.includes('ru')) {
    alias('lib/russianTravel/content.ts','travel-catalog','export const TRAVEL_LESSONS=[], TRAVEL_SECTIONS=[];\n');
    alias('lib/gender/russian.ts','gender-catalog','export const russian={},ruCues=[];\n');
    alias('lib/languages/russianStarterRounds.ts','starter-round','export const russianStarterRound=()=>undefined;\n');
    alias('lib/languages/russianPersianBridge.ts','ru-bridge',`
export const bridgeFor=()=>({rule:null,loanwords:[]}),bridgeRulesForLesson=()=>[];
export const BRIDGE_RULES=[],BRIDGE_LOANWORDS=[],loanwordsIn=()=>[],bridgeRuleFor=()=>null;
export const normalizeRussian=text=>text;
`);
    // Shared room helpers do not require the authored Russian lesson corpus.
    alias('lib/languages/russianPreA1.ts','ru-room-metadata',`
export const STARTER_CHECKS_REVISION='ru-pre-a1-zero-v2', PRE_A1_CONTENT_REVISION='ru-pre-a1-practical-v6';
export const RUSSIAN_HELLO_LESSON_ID='ru-pre-01-hello', RUSSIAN_HELLO_CONTENT_REVISION=PRE_A1_CONTENT_REVISION;
export const RUSSIAN_PRE_A1_LESSONS=[],RUSSIAN_PRE_A1_MODULES=[],RUSSIAN_PRE_A1_SUBTITLES={},RUSSIAN_STARTER_STEPS=[];
export const russianChecksRevisionFor=()=>PRE_A1_CONTENT_REVISION,russianPreA1ModuleForLesson=()=>'',starterStep=()=>undefined;
export const russianRoomLines=lesson=>lesson.dialogue,russianListeningItems=lesson=>lesson.sentences;
`);
  }
  if (!p.languages.includes('tr')) alias('lib/languages/turkishPersianBridge.ts','tr-bridge',`
export const turkishBridgeFor=()=>({rule:null,loanwords:[]}),turkishBridgeRulesForLesson=()=>[];
export const TURKISH_BRIDGE_RULES=[],TURKISH_BRIDGE_LOANWORDS=[],turkishLoanwordsIn=()=>[],turkishBridgeRuleFor=()=>null;
export const normalizeTurkish=text=>text;
`);
  const art = Object.fromEntries(p.languages.map(l=>[l,`@/assets/images/language-${l}-watercolor.jpg`]));
  alias('lib/languageArtwork.ts','language-artwork',`export const languageArtwork={${Object.entries(art).map(([l,file])=>`${l}:require(${JSON.stringify(file)})`).join(',')}};\n`);
  // Frequency lists are content, not necessary for migrating saved progress.
  for (const l of ALL) if (!p.languages.includes(l)) {
    for (const suffix of ['', '-beginner']) map.set(`lib/content/frequency/${l}${suffix}.json`,write('empty-frequency','export default [];\n'));
  }
  const coverage = JSON.parse(fs.readFileSync(path.join(ROOT,'lib/content/packCoverage.generated.json'),'utf8'));
  const selectedCoverage = Object.fromEntries(Object.entries(coverage).filter(([l])=>p.languages.includes(l)));
  alias('lib/content/packCoverage.generated.json','pack-coverage',`export default ${JSON.stringify(selectedCoverage)};\n`);
  for (const [l,name] of [['ar','arabic'],['tr','turkish'],['de','german'],['fr','french'],['es','spanish']]) {
    if (!p.languages.includes(l)) map.set(`lib/${l==='ar'?'arabic/a1':`languages/${name}A1`}ChangedSlots.generated.json`,write('empty-revision-slots','export default {};\n'));
  }
  if (p.admin) {
    alias('lib/personalLearningSync.ts','no-personal-learning-sync',`
export const syncPersonalLearningData=async()=>{throw Error('Personal learning sync is not part of the management app');};
export const schedulePersonalLearningSync=()=>{};
`);
    alias('lib/englishA1ChangedSlots.generated.json','no-english-revision-slots','export default {};\n');
    alias('lib/courseContent.ts','english-catalog',`
export const COURSE_LEVELS=[],SENTENCE_LESSONS=[],ENGLISH_LEARNER_LESSONS=[],EXISTING_SENTENCE_LESSONS=[];
export const COMMUNICATION_COURSE_LESSON_IDS=[],COMMUNICATION_LESSON_UNIT={},COMMUNICATION_MODULES=[];
export const FOUNDATION_EXPANSION_LESSON_IDS=[],SURVIVAL_EXPANSION_LESSON_IDS=[],SURVIVAL_COURSE_LESSON_IDS=[],EVERYDAY_EXPANSION_LESSON_IDS=[],EVERYDAY_COURSE_LESSON_IDS=[];
export const getSentenceLesson=()=>undefined;
`);
    const snapshot = path.join(ROOT,'.milo-build','admin-readiness.json');
    alias('lib/content/allCourses.ts','admin-readiness',`
import snapshot from ${JSON.stringify(snapshot)};
export const COURSE_LANGUAGES=Object.keys(snapshot.courses),COURSE_NAMES_FA=snapshot.names;
export const allCourseReadiness=()=>snapshot.courses;
`);
  }
  const disabledUI = rel => (!p.languages.includes('ru') && /^(?:components\/(?:Russian[^/]*|routes\/Russian[^/]*)\.(?:tsx?|jsx?)|features\/russianTravel\/)/.test(rel))
    || (!p.languages.includes('tr') && /^components\/(?:Turkish[^/]*|routes\/Turkish[^/]*)\.(?:tsx?|jsx?)/.test(rel))
    || (!p.languages.includes('ar') && /^components\/arabic\//.test(rel))
    || (!p.languages.some(l=>['de','fr','es'].includes(l)) && /^components\/routes\/NewCourse/.test(rel));
  function replacement(file) {
    const rel = path.relative(ROOT,file).replaceAll('\\','/');
    if (map.has(rel)) return map.get(rel);
    if (disabledUI(rel)) return unavailable;
    if (!p.admin && rel.startsWith('features/admin/')) throw Error('Management UI leaked into learner graph: '+rel);
    return null;
  }
  return {dir,map,replacement,unavailable};
}
module.exports={ROOT,ALL,policy,routeAllowed,prepare};
