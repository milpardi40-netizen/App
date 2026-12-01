#!/usr/bin/env node
/**
 * verify-iraqi-prea1 — the structural acceptance gate for the Iraqi (Baghdadi)
 * Pre-A1 course, generated from docs/iraqi-prea1-content-standard.md.
 *
 *   node scripts/verify-iraqi-prea1.mjs
 *
 * Hard failures (exit 1): missing translations/pronunciations, too few sentences/
 * dialogue lines/checks, an uncovered skill, duplicate ids, or a MSA (formal
 * register) marker in Arabic content. Warnings do not fail the gate.
 */
import { build } from 'esbuild';

const root = process.cwd();
const bundled = await build({
  stdin: {
    contents: `import { IRAQI_PRE_A1_LESSONS } from './lib/iraqi/preA1'; export { IRAQI_PRE_A1_LESSONS };`,
    resolveDir: root,
    loader: 'ts',
  },
  bundle: true,
  write: false,
  format: 'esm',
  platform: 'node',
  logLevel: 'silent',
  plugins: [{
    name: 'course-stubs',
    setup(b) {
      b.onResolve({ filter: /^(react-native|@react-native-async-storage\/async-storage|expo.*|@expo\/.*|.*\/supabase)$/ }, a => ({ path: a.path, namespace: 'stub' }));
      b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({ contents: "export default {}; export const Platform={OS:'node',select:v=>v.default??v.native}; export const StyleSheet={create:s=>s}; export const I18nManager={};" }));
    },
  }],
});
const mod = await import(`data:text/javascript;base64,${Buffer.from(bundled.outputFiles[0].text).toString('base64')}`);
const lessons = mod.IRAQI_PRE_A1_LESSONS;

const token = inner => new RegExp(`(^|[^\\p{L}\\p{N}])(?:${inner})(?=[^\\p{L}\\p{N}]|$)`, 'u');
const MSA_MARKERS = ['سوف', 'الذين|الذي|التي|اللذين|اللواتي|اللائي', 'هل', 'ليس', 'لماذا', 'ماذا', 'الآن|الان',
  'أنتم|أنتما|أنتن', 'نحن', 'إنما', 'شيء|شيئاً', 'أين', 'أيضا|أيضاً', 'كذلك'].map(token);
const hasMsa = text => MSA_MARKERS.some(re => re.test(String(text || '')));

const failures = [];
const warnings = [];
const fail = msg => failures.push(msg);
const warn = msg => warnings.push(msg);

const lessonIds = new Set();
const checkIds = new Set();
const orders = new Set();
for (const l of lessons) {
  const ctx = l.id || '(lesson without id)';
  if (lessonIds.has(l.id)) fail(`duplicate lesson id ${l.id}`);
  lessonIds.add(l.id);
  if (l.levelId !== 0) fail(`${ctx}: levelId must be 0`);
  if (orders.has(l.order)) fail(`${ctx}: duplicate order ${l.order}`);
  orders.add(l.order);
  if (!l.unitId || !l.unitTitle || !l.title || !l.situation || !l.teachingFa) fail(`${ctx}: missing unit/title/situation/teachingFa`);

  // sentences
  if (!Array.isArray(l.sentences) || l.sentences.length < 8) fail(`${ctx}: needs ≥ 8 sentences, found ${l.sentences?.length ?? 0}`);
  else if (l.sentences.length > 12) warn(`${ctx}: ${l.sentences.length} sentences (> 12, document or trim)`);
  for (const s of l.sentences || []) {
    if (!s.ar) fail(`${ctx}: sentence ${s.id} missing ar`);
    if (!s.fa) fail(`${ctx}: sentence ${s.id} missing fa`);
    if (!s.pronunciation) fail(`${ctx}: sentence ${s.id} missing pronunciation`);
    if (s.ar && hasMsa(s.ar)) fail(`${ctx}: sentence ${s.id} contains a MSA marker: ${s.ar}`);
    if (!s.vocabulary || s.vocabulary.length < 1) fail(`${ctx}: sentence ${s.id} needs ≥ 1 vocabulary item`);
    for (const v of s.vocabulary || []) {
      if (!v.word || !v.meaning) fail(`${ctx}: sentence ${s.id} vocabulary item missing word/meaning`);
      else if (hasMsa(v.word)) fail(`${ctx}: vocabulary word «${v.word}» contains a MSA marker`);
      if (!v.root) warn(`${ctx}: vocabulary «${v.word}» has no root`);
    }
  }

  // dialogue
  if (!Array.isArray(l.dialogue) || l.dialogue.length < 4) fail(`${ctx}: needs ≥ 4 dialogue lines, found ${l.dialogue?.length ?? 0}`);
  for (const d of l.dialogue || []) {
    if (d.speaker !== 'partner' && d.speaker !== 'learner') fail(`${ctx}: dialogue speaker must be partner|learner, got «${d.speaker}»`);
    if (!d.ar) fail(`${ctx}: dialogue line missing ar`);
    if (!d.fa) fail(`${ctx}: dialogue line missing fa`);
    if (!d.pronunciation) fail(`${ctx}: dialogue line missing pronunciation: ${d.ar}`);
    if (d.ar && hasMsa(d.ar)) fail(`${ctx}: dialogue line contains a MSA marker: ${d.ar}`);
  }

  // checks
  const capstone = l.id === 'iq-prea1-20-language-skills-capstone';
  const minChecks = capstone ? 8 : 6;
  if (!Array.isArray(l.checks) || l.checks.length < minChecks) fail(`${ctx}: needs ≥ ${minChecks} checks, found ${l.checks?.length ?? 0}`);
  const skills = { reading: 0, listening: 0, writing: 0, grammar: 0 };
  for (const c of l.checks || []) {
    if (checkIds.has(c.id)) fail(`duplicate check id ${c.id}`);
    checkIds.add(c.id);
    if (!(c.skill in skills)) fail(`${ctx}: check ${c.id} skill must be reading|listening|writing|grammar, got «${c.skill}»`);
    else skills[c.skill] += 1;
    if (!Array.isArray(c.options) || c.options.length < 4) fail(`${ctx}: check ${c.id} needs ≥ 4 options`);
    if (!Array.isArray(c.answers) || c.answers.length < 1) fail(`${ctx}: check ${c.id} needs ≥ 1 answer`);
    else for (const a of c.answers) if (!c.options?.includes(a)) fail(`${ctx}: check ${c.id} answer «${a}» not in options`);
    if (!c.prompt || !c.explanation) fail(`${ctx}: check ${c.id} needs prompt + explanation`);
    if (hasMsa(c.prompt) || (c.options || []).some(hasMsa) || (c.answers || []).some(hasMsa)) warn(`${ctx}: check ${c.id} contains a MSA marker (check if intentional)`);
  }
  for (const [skill, count] of Object.entries(skills)) if (count < 1) fail(`${ctx}: skill «${skill}» not covered`);
}

console.log(`lessons=${lessons.length} sentences=${lessons.reduce((n, l) => n + (l.sentences?.length || 0), 0)} dialogue=${lessons.reduce((n, l) => n + (l.dialogue?.length || 0), 0)} checks=${lessons.reduce((n, l) => n + (l.checks?.length || 0), 0)} vocab=${lessons.reduce((n, l) => n + (l.sentences || []).reduce((k, s) => k + (s.vocabulary?.length || 0), 0), 0)}`);
for (const w of warnings) console.warn(`warn: ${w}`);
if (failures.length) {
  console.error(`\n${failures.length} failure(s):`);
  for (const f of failures) console.error(`  ✗ ${f}`);
  process.exit(1);
}
console.log(`Iraqi Pre-A1 structural standard: PASS (${lessons.length} lessons, 0 failures${warnings.length ? `, ${warnings.length} warning(s)` : ''})`);
