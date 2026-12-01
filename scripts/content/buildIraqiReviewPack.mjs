#!/usr/bin/env node
/**
 * Build the native Iraqi review pack for the `iq` course.
 *
 *   node scripts/content/buildIraqiReviewPack.mjs [--out docs/iraqi-native-review.md]
 *
 * Emits ONE markdown file that a native Iraqi (Baghdadi) speaker can go through
 * lesson by lesson: every sentence, vocabulary item, dialogue line and check,
 * with an automatic "MSA leak" pre-flag report on top.
 *
 * The file is a REVIEW WORKSHEET, not an approval. Nothing here certifies the
 * Iraqi content; only a human who grew up speaking it can sign off.
 */
import fs from 'node:fs';
import path from 'node:path';
import { build } from 'esbuild';

const root = process.cwd();
const argv = process.argv.slice(2);
const outIdx = argv.indexOf('--out');
const outPath = outIdx >= 0 ? argv[outIdx + 1] : 'docs/iraqi-native-review.md';

const bundled = await build({
  stdin: {
    contents: `import { IRAQI_LESSONS } from './lib/iraqi/content'; export { IRAQI_LESSONS };`,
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
      b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({ contents: "const s = {}; export default s; export const Platform = { OS: 'node', select: v => v.default ?? v.native }; export const StyleSheet = { create: x => x }; export const I18nManager = {};" }));
    },
  }],
});
const mod = await import(`data:text/javascript;base64,${Buffer.from(bundled.outputFiles[0].text).toString('base64')}`);
const lessons = [...mod.IRAQI_LESSONS].sort((a, b) => a.levelId - b.levelId || a.order - b.order);

/** Formal-register markers that leak into colloquial Iraqi text.
 *  Word-anchored so that e.g. «الليسار» or «الانسحاب» are NOT flagged.
 *  Each entry: regex, label, confidence. */
const token = inner => new RegExp(`(^|[^\\p{L}\\p{N}])(${inner})(?=[^\\p{L}\\p{N}]|$)`, 'gu');
const FORMAL_MARKERS = [
  { re: token('سوف'), label: 'سوف (رسمی؛ عراقی: رح / راح)', confidence: 'high' },
  { re: token('الذين|الذي|التي|اللذين|اللواتي|اللائي'), label: 'اسم موصول رسمی؛ عراقی: «اللي»', confidence: 'high' },
  { re: token('هل'), label: '«هل» رسمی؛ عراقی معمولاً بدون آن با آهنگ سوال می‌پرسد', confidence: 'high' },
  { re: token('ليس'), label: '«ليس» رسمی؛ عراقی: «مو / ما»', confidence: 'high' },
  { re: token('لماذا'), label: '«لماذا» رسمی؛ عراقی: «ليش»', confidence: 'high' },
  { re: token('ماذا'), label: '«ماذا» رسمی؛ عراقی: «شنو»', confidence: 'high' },
  { re: token('الآن|الان'), label: '«الآن» رسمی؛ عراقی: «هسة / هسع»', confidence: 'high' },
  { re: token('أنتم|أنتما|أنتن'), label: 'ضمیر جمع رسمی؛ عراقی: «انتو»', confidence: 'high' },
  { re: token('نحن'), label: '«نحن» رسمی؛ عراقی: «احنا / حنا / نحنا»', confidence: 'high' },
  { re: token('إنما'), label: '«إنما» رسمی؛ عراقی: «بس»', confidence: 'high' },
  { re: token('شيء|شيئاً'), label: '«شيء» رسمی؛ عراقی: «شي»', confidence: 'high' },
  { re: token('أين'), label: '«أين» رسمی؛ عراقی: «وين»', confidence: 'high' },
  { re: token('أيضا|أيضاً'), label: '«أيضاً» رسمی؛ عراقی: «هم / هميج»', confidence: 'high' },
  { re: token('كذلك'), label: '«كذلك» رسمی؛ عراقی: «هميج / ويا»', confidence: 'high' },
  { re: token('كيف'), label: '«كيف» کتابی؛ عراقی معمولاً «شلون» (در رسانه‌ها هم رواج دارد)', confidence: 'info' },
  { re: token('لكن'), label: '«لكن» کتابی؛ عراقی معمولاً «بس»', confidence: 'info' },
  { re: token('قد'), label: '«قد» رسمیِ کمالی؛ عراقی معمولاً بدون آن می‌گوید', confidence: 'info' },
  { re: /[ًٌٍ]/g, label: 'تنوین/پایانۀ اعرابی؛ عراقی محاوره‌ای اعراب پایانی ندارد', confidence: 'info' },
];

const LEVEL_NAMES = { 0: 'Pre-A1', 1: 'A1', 2: 'A2', 3: 'B1', 4: 'B2', 5: 'C1' };

let totalSentences = 0, totalDialogue = 0, totalVocab = 0, totalChecks = 0;
for (const l of lessons) {
  totalSentences += l.sentences?.length || 0;
  totalDialogue += l.dialogue?.length || 0;
  totalChecks += l.checks?.length || 0;
  for (const s of l.sentences || []) totalVocab += s.vocabulary?.length || 0;
}

function flagsFor(text, where) {
  const hits = [];
  const src = String(text || '');
  for (const marker of FORMAL_MARKERS) {
    if (marker.re.test(src)) hits.push({ where, label: marker.label, confidence: marker.confidence, text: src.trim() });
    marker.re.lastIndex = 0;
  }
  return hits;
}

const flagged = [];
for (const l of lessons) {
  const ctx = `${LEVEL_NAMES[l.levelId]} · ${l.title}`;
  for (const s of l.sentences || []) {
    flagged.push(...flagsFor(s.ar, `${ctx} · جمله`));
    for (const v of s.vocabulary || []) flagged.push(...flagsFor(v.word, `${ctx} · واژۀ «${v.meaning}»`));
  }
  for (const d of l.dialogue || []) flagged.push(...flagsFor(d.ar, `${ctx} · دیالوگ (${d.speaker})`));
  for (const c of l.checks || []) {
    flagged.push(...flagsFor(c.prompt, `${ctx} · پرسش ${c.id}`));
    for (const o of c.options || []) flagged.push(...flagsFor(o, `${ctx} · گزینۀ پرسش ${c.id}`));
    for (const a of c.answers || []) flagged.push(...flagsFor(a, `${ctx} · پاسخ پرسش ${c.id}`));
  }
}
const highFlags = flagged.filter(f => f.confidence === 'high');
const infoFlags = flagged.filter(f => f.confidence === 'info');

const lines = [];
lines.push('# بستهٔ بازبینی فارسی بومی — دورهٔ عراقی (iq)');
lines.push('');
lines.push('> **این سند تأیید نهایی نیست.** محتوای دورهٔ «عراقی بغدادی» ماشین‌نگارش شده و پیش از انتشار باید توسط، یک یا چند، سخنگوی بومی عراقی (ترجیحاً بغدادی) بازبینی و امضا شود.');
lines.push('>');
lines.push('> هدف سند: (۱) گزارش خودکار نشت فارسی/عربی معیار به متن محاوره‌ای، (۲) ارائهٔ **همهٔ** جملات، واژگان، دیالوگ‌ها و آزمون‌های دوره برای امضا یا اصلاح خط‌به‌خط.');
lines.push('');
lines.push('## آمار');
lines.push('');
lines.push(`- درس‌ها: ${lessons.length}`);
lines.push(`- جملات: ${totalSentences}`);
lines.push(`- واژگان: ${totalVocab}`);
lines.push(`- خط‌های دیالوگ: ${totalDialogue}`);
lines.push(`- پرسش‌های ارزیابی (checks): ${totalChecks}`);
lines.push(`- خطوط دارای علامتِ «نشت معیار» (اطمینان بالا): ${highFlags.length}`);
lines.push(`- خطوط دارای یادداشت اطلاعاتی (اطمینان پایین): ${infoFlags.length}`);
lines.push('');
lines.push('## راهنمای بازبین');
lines.push('');
lines.push('1. برای هر خط، اگر درست و طبیعیِ عراقی است تیک «تأیید» بزنید؛ اگر غیرطبیعی/معیار/غلط است متن پیشنهادی را در ستون «اصلاح» بنویسید.');
lines.push('2. ستونِ «علائم خودکار» فقط راهنماست: ممکن است مثبت کاذب داشته باشد (مثلاً «كيف» در رسانهٔ عراق رایج است).');
lines.push('3. بخش‌های marked «نشت معیار (اطمینان بالا)» را اول ببینید.');
lines.push('4. در پایان این سند، جدول «امضای بازبین» را تکمیل کنید.');
lines.push('');
lines.push('### علائم خودکار به‌کاررفته');
lines.push('');
for (const m of FORMAL_MARKERS) lines.push(`- [${m.confidence}] ${m.label}`);
lines.push('');
lines.push('---');
lines.push('');
lines.push('## الف) گزارش نشت معیار — اطمینان بالا');
lines.push('');
if (!highFlags.length) lines.push('(موردی یافت نشد.)');
for (const f of highFlags) {
  lines.push(`- \`${f.where}\` — ${f.label}`);
  lines.push(`  - متن: ${f.text}`);
}
lines.push('');
lines.push('## ب) یأدداشت‌های اطلاعاتی — اطمینان پایین');
lines.push('');
if (!infoFlags.length) lines.push('(موردی یافت نشد.)');
for (const f of infoFlags) {
  lines.push(`- \`${f.where}\` — ${f.label}`);
  lines.push(`  - متن: ${f.text}`);
}
lines.push('');
lines.push('---');
lines.push('');

const levelTitle = id => (LEVEL_NAMES[id] || String(id));
for (const l of lessons) {
  lines.push(`# ${levelTitle(l.levelId)} · درس ${l.order}: ${l.title}`);
  lines.push('');
  lines.push(`- شناسه: \`${l.id}\` · سطح: ${levelTitle(l.levelId)} · بخش: ${l.section || '—'} · مدت: ${l.durationMinutes || '—'} دقیقه`);
  if (l.unitTitle) lines.push(`- واحد: ${l.unitTitle}${l.unitTitleAr ? ` (${l.unitTitleAr})` : ''}`);
  if (l.goal) lines.push(`- هدف: ${l.goal}`);
  lines.push(`- موقعیت: ${l.situation || '—'}`);
  if (l.teachingFa) lines.push(`- یادداشت آموزشی: ${l.teachingFa}`);
  lines.push('');
  if (l.sentences?.length) {
    lines.push('## جملات');
    lines.push('');
    for (let i = 0; i < l.sentences.length; i++) {
      const s = l.sentences[i];
      const sentenceFlags = [...flagsFor(s.ar, 'جمله'), ...(s.vocabulary || []).flatMap(v => flagsFor(v.word, `واژۀ «${v.meaning}»`))];
      const flagCell = sentenceFlags.length ? sentenceFlags.map(f => f.label).join('؛ ') : '—';
      lines.push(`### جمله ${i + 1}`);
      lines.push('');
      lines.push(`- متن: ${s.ar}`);
      if (s.arPlain && s.arPlain !== s.ar) lines.push(`- بدون اعراب: ${s.arPlain}`);
      lines.push(`- تلفظ: ${s.pronunciation || '—'}`);
      lines.push(`- معنی: ${s.fa || '—'}`);
      if (s.pattern) lines.push(`- الگو: ${s.pattern}`);
      if (s.vocabulary?.length) {
        lines.push('- واژگان:');
        for (const v of s.vocabulary) lines.push(`  - \`${v.word}\` — ${v.meaning}${v.root ? ` (ریشه: ${v.root})` : ''}${v.core ? ' · هسته‌ای' : ''}`);
      }
      lines.push(`- علائم خودکار: ${flagCell}`);
      lines.push(`- ☐ تأیید  ·  اصلاح پیشنهادی: ____________________________________`);
      lines.push('');
    }
  }
  if (l.dialogue?.length) {
    lines.push('## دیالوگ');
    lines.push('');
    for (const d of l.dialogue) {
      const f = flagsFor(d.ar, 'دیالوگ');
      lines.push(`- **${d.name || (d.speaker === 'learner' ? 'شما' : 'طرف مقابل')}**: ${d.ar}`);
      lines.push(`  - تلفظ: ${d.pronunciation || '—'} · معنی: ${d.fa || '—'}${f.length ? ` · ⚠ ${f.map(x => x.label).join('؛ ')}` : ''}`);
      lines.push(`  - ☐ تأیید  ·  اصلاح: ____________________________________________`);
    }
    lines.push('');
  }
  if (l.checks?.length) {
    lines.push('## پرسش‌ها (checks)');
    lines.push('');
    for (const c of l.checks) {
      const f = flagsFor(c.prompt, 'prompt');
      lines.push(`- پرسش \`${c.id}\` (${c.skill}): ${c.prompt}`);
      if (c.audio) lines.push(`  - صوت: \`${c.audio}\``);
      if (c.options?.length) lines.push(`  - گزینه‌ها: ${c.options.map(o => `«${o}»`).join(' | ')}`);
      lines.push(`  - پاسخ‌ها: ${(c.answers || []).map(a => `«${a}»`).join(' | ')}`);
      if (c.explanation) lines.push(`  - توضیح: ${c.explanation}`);
      if (f.length) lines.push(`  - ⚠ ${f.map(x => x.label).join('؛ ')}`);
      lines.push(`  - ☐ تأیید  ·  اصلاح: ____________________________________________`);
    }
    lines.push('');
  }
  lines.push('---');
  lines.push('');
}

lines.push('## امضای بازبین');
lines.push('');
lines.push('| نام بازبین | نسبت به عراقی (بومی/مسلط) | شهر/خاستگاه | تاریخ | امضا |');
lines.push('|---|---|---|---|---|');
lines.push('|  |  |  |  |  |');
lines.push('');
lines.push('نتیجهٔ بازبینی: ☐ تأیید کامل  ·  ☐ تأیید مشروط (با اصلاحات پیوست)  ·  ☐ نیاز به بازنویسی');
lines.push('');
lines.push('توضیحات پایانی بازبین:');
lines.push('');

fs.mkdirSync(path.dirname(path.join(root, outPath)), { recursive: true });
fs.writeFileSync(path.join(root, outPath), lines.join('\n'));
console.log(`review pack -> ${outPath}`);
console.log(`lessons=${lessons.length} sentences=${totalSentences} dialogue=${totalDialogue} vocab=${totalVocab} checks=${totalChecks}`);
console.log(`flags: high=${highFlags.length} info=${infoFlags.length}`);
