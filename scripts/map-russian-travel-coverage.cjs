#!/usr/bin/env node
// Metadata-only links. Never generate learner phrases from source review text.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const { TRAVEL_LESSONS: lessons, travelPageLabel } = require('./helpers/load-russian-travel.cjs')();
const root = 'reports/russian-travel/';
const read = file => JSON.parse(fs.readFileSync(root + file, 'utf8'));
const body = Array.from({length:10},(_,i)=>read(`chapter-${String(i+1).padStart(2,'0')}-review.json`));
const guide = read('travel-guide-review.json');
const units = [...body.flatMap(r=>r.units), ...guide.units];
assert.equal(units.length,2614);
const mappings = units.map(u => {
  const isGuide = u.id.startsWith('rt-guide-');
  const links = lessons.filter(l => l.sourcePages.includes(u.printed_page));
  assert.ok(links.length,`No page/topic route: ${u.id}`);
  return { review_id:u.id, printed_page:u.printed_page, pdf_page:u.pdf_page,
    topic_lesson_ids:links.map(l=>l.id),
    linkage:'page_and_topic_only_not_item_level_teaching',
    source_reproduced_in_app:false, individual_item_teaching_verified:false,
    disposition:isGuide?'historical_claim_held_no_current_advice':u.printed_page===140?'historical_map_excluded_context_only':u.decision==='needs_source_check'?'fragment_excluded_standard_word_independently_authored':'independent_topical_supplement_not_verbatim_transfer' };
});
const result = {
  schema:1, source_sha256:body[0].source_sha256,
  scope:'Complete chapter/page-topic routing; NOT exhaustive vocabulary teaching or licensed reproduction. A link does not assert that its source record is taught.',
  lessons:lessons.length, phrase_entries:lessons.reduce((s,l)=>s+l.phrases.length,0),
  authored_dialogue_turns:lessons.reduce((s,l)=>s+l.dialogue.length,0),
  body_review_records:units.length, body_pdf_pages:new Set(units.map(u=>u.pdf_page)).size,
  source_units_with_topic_links:mappings.length, source_units_certified_individually_taught:0,
  practical_claims_imported:0, historical_map_imported:false, source_art_or_audio_imported:false,
  preliminary_review: {artifact:'preliminary-units.tsv', pdf_pages:15, records:46, lesson_ids:lessons.filter(l=>l.section===0 || l.id==='rt-courtesy' || l.id==='rt-nature').map(l=>l.id), missing_printed_pages_not_invented:[9,10,224]},
  mappings,
};
fs.writeFileSync(root+'teaching-coverage.json',JSON.stringify(result,null,2)+'\n');
const rows = lessons.map((l,i)=>`| ${i+1} | ${l.id} | ${l.title} | ${travelPageLabel(l.sourcePages)} | ${l.phrases.length} | ${l.supplemental?'مکمل آزاد':'مسیر پیشنهادی'} |`);
fs.writeFileSync(root+'TEACHING-MAP.fa.md',[
  '# نقشهٔ بخش مستقل روسی در سفر','',
  `**${result.lessons} ریزدرس تألیفی، ${result.phrase_entries} مدخل عبارت/واژه (نه لزوماً یکتا)، ${result.authored_dialogue_turns} نوبت گفت‌وگوی تألیفی.**`,
  'هر درس: موقعیت ← توضیح و شنیدن/تکرار ← دو تمرین ← گفت‌وگوی دو نوبتی ← مرور فعال. همهٔ موضوع‌ها در مرجع آزاد بدون قفل‌اند.',
  '**مرز مهم:** پوشش، موضوعی/صفحه‌ای است؛ پیوند تمام ۲۶۱۴ رکورد بدنه به موضوع، به معنی آموزش تک‌تک آن واژه‌ها یا بازتولید کامل کتاب نیست. ستون `individual_item_teaching_verified` برای همه false است. واژه‌نامهٔ کامل کتاب به اپ منتقل نشده است.',
  'تمام ۲۲۱ صفحهٔ بدنه در نقشه موضوع دارند؛ ۱۵ صفحهٔ مقدمات در ممیزی جدا ثبت شده‌اند. نقشهٔ تاریخی، برچسب بریده و تمام۵۵ گروه ادعای عملی از کاربرد جاری کنار گذاشته شدند. فصل راهنما فقط زبانِ راستی‌آزمایی منبع را تمرین می‌دهد.',
  'شناسه‌های دوره‌های قبلی، تاریخچه و ذخیرهٔ پیشرفت آن‌ها دست‌نخورده است؛ کلید جدید `milo:russian-travel:v1` فقط برای این بخش است.','',
  '| ترتیب | شناسهٔ مستقل | درس | صفحهٔ چاپیِ مرتبط | مدخل تألیفی | کاربرد |',
  '| ---: | --- | --- | --- | ---: | --- |',...rows,'',
  'تلفظ: TTS روسی دستگاه با سرعت عادی/آهسته و توقف؛ ضبط کتاب/گویندهٔ انسانی یا نمرهٔ صحت تلفظ نیست. نصب موتور/صدای روسی ممکن است لازم باشد.',
  'تکمیل: دو انتخاب درست + نمایش و مقایسهٔ پاسخ مرور؛ موعدهای۱/۳/۷/۱۴/۳۰روز، فقط بر اساس دفعات تمرین و نه تخمین تسلط. ذخیرهٔ ناموفق اعلام می‌شود؛ حافظهٔ خراب بدون رضایت پاک نمی‌شود.',
].join('\n')+'\n');
console.log(`PASS: ${lessons.length} authored lessons, ${result.phrase_entries} phrase entries, ${units.length} metadata-only source links across ${result.body_pdf_pages} body pages; no imported current claims.`);
