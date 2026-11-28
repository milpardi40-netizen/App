#!/usr/bin/env node
/** Independent ledger checks: source rows, not proposed mission/example rewrites. */
const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const b=require('./helpers/load-russian-travel-book.cjs')();
const edits=require('../lib/russianTravel/book/editorialDecisions.json');
const audit=require('../reports/russian-travel/book-materialization.json');
let checks=0;const eq=(a,c)=>{assert.deepEqual(a,c);checks++;},ok=v=>{assert.ok(v);checks++;};
const clean=s=>s.replace(/\\u([a-f0-9]{4})/gi,(_,n)=>String.fromCharCode(parseInt(n,16))).replace(/\s+/g,' ').trim();
let sourceRows=0,sourceItems=0;
for(let chapter=3;chapter<=10;chapter++){
 const path=`reports/russian-travel/chapter-${String(chapter).padStart(2,'0')}-units.tsv`,raw=fs.readFileSync(path,'utf8');
 eq(crypto.createHash('sha256').update(raw).digest('hex'),audit.inputs.find(i=>i.path===path).sha256);
 const [head,...lines]=raw.trimEnd().split(/\r?\n/),headers=head.split('\t');
 const expected=lines.map((line,i)=>{const v=line.split('\t'),r=Object.fromEntries(headers.map((h,j)=>[h,v[j]]));return {...r,key:`c${chapter}-${i+1}`};});
 const actual=b.BOOK_PAGES.flatMap(p=>p.rows.filter(r=>r.anchor.startsWith(`c${chapter}-`)).map(r=>({...r,page:p.printedPage})));
 eq(actual.length,expected.length);
 for(const [i,source] of expected.entries()){
  const row=actual[i];eq(row.anchor,source.key);eq(row.page,Number(source.printed_page));eq(row.sourceRu,clean(source.source_label_ru));
  ok(!edits[source.key]?.useProposed); // proposed audit sentences are not a runtime curriculum
  const override=edits[source.key];
  if(override?.items)eq(row.variants??[[row.sourceRu,row.fa]],override.items);
  if(override?.correction)eq(row.correction,override.correction);
  for(const [ru,fa] of row.variants??[[row.sourceRu,row.fa]]){ok(fa.trim());if(row.practice!=='read'){ok(!/[\/()\u0600-\u06ff]/.test(ru));ok(!fa.includes('\\u'));sourceItems++;}}
  sourceRows++;
 }
}
eq(sourceRows,2019);eq(audit.unresolved,[]);
eq(b.BOOK_PAGES.filter(p=>p.printedPage>=51&&p.printedPage<=223).length,173);
eq(b.BOOK_LESSONS.length,229);eq(b.BOOK_LESSONS.at(-1).printedPage,240);eq(b.BOOK_COVERAGE.pendingPages,[]);
const find=(page,anchor)=>b.BOOK_LESSONS.find(l=>l.printedPage===page).items.filter(i=>i.book.anchor===anchor);
eq(find(154,'c7-6')[0].ru,'Где я могу найти врача, который говорит по-немецки?');
ok(find(166,'c7-160').some(i=>i.ru==='Шекспир родился в 1564 году.'));
ok(find(168,'c7-172').some(i=>i.ru==='Меня зовут Борис Палкин.'));
eq(find(184,'c8-175')[0].ru,'Держите вора!');
for(const i of b.BOOK_LESSONS.flatMap(l=>l.items))if(/…|\.\.\./.test(i.ru)&&i.kind!=='usage')eq(i.listenOnly,true);
const historical=require('../reports/russian-travel/historical-materialization.json');
const historicalText=fs.readFileSync(historical.sourcePath,'utf8');
eq(crypto.createHash('sha256').update(historicalText).digest('hex'),historical.sourceSha256);
let historicalPage;const expectedHistorical=[];
for(const line of historicalText.split(/\r?\n/)){if(!line||line.startsWith('#'))continue;if(line.startsWith('§')){historicalPage=Number(line.slice(1));continue;}expectedHistorical.push([historicalPage,'متن تاریخی کتاب: «'+line+'»']);}
const historicalItems=b.BOOK_LESSONS.filter(l=>l.printedPage>=225).flatMap(l=>l.items.filter(i=>i.book.anchor.startsWith('historical-source-')));
eq(historicalItems.map(i=>[i.book.printedPage,i.fa]),expectedHistorical);eq(historicalItems.length,345);
eq(new Set(historicalItems.map(i=>i.book.printedPage)).size,16);
for(const text of ['مهر ۷۱: ۱۰۰ روبل','ژوئن: مثبت ۱۶ تا مثبت ۱۷ درجه','تلفن: ۴۸۸۸۰۰۰؛ فکس: ۹۰۶۰۱۰۵','۱۰ـ ماشین‌های محاسبه'])ok(historicalItems.some(i=>i.fa===`متن تاریخی کتاب: «${text}»`));
for(const i of historicalItems){eq(i.ru,'');eq(i.kind,'usage');ok(i.annotation.includes('نقل تاریخی'));ok(i.annotation.includes('برای سفر امروز از این اطلاعات استفاده نکنید'));}
for(const l of b.BOOK_LESSONS.filter(l=>l.printedPage>=225))for(const i of l.items){eq(i.kind,'usage');ok(i.annotation.includes('نه راهنمای تأییدشدهٔ امروز'));}
for(const key of ['c7-114','c7-115']){const i=b.BOOK_LESSONS.flatMap(l=>l.items).find(i=>i.book.anchor===key);eq(i.listenOnly,true);ok(i.annotation.includes('دارو و دوز از متن کتاب انتخاب نشود'));}
const report={result:'PASS',checks,sourceLedgerRows:sourceRows,sourceSplitItems:sourceItems,allChapterSourceRowsRetainedInOrder:true,proposedMissionSentencesNotImported:true,manualEditorialDecisions:Object.keys(edits).filter(k=>k.startsWith('c')).length,bodyPages:229,linguisticPages:213,historicalCompanionPages:16,historicalSourceReadingItems:historicalItems.length,historicalEditorialNotes:109,historicalCompanionIsVerbatim:false,originalFacsimilePages:236,missingPagesNotInvented:b.BOOK_SOURCE.missingPrintedPages,physicalDeviceAudioVerified:false};
fs.writeFileSync('reports/russian-travel/book-source-tests.json',JSON.stringify(report,null,2)+'\n');console.log(report);
