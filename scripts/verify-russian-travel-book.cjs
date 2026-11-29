#!/usr/bin/env node
const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto');
const b=require('./helpers/load-russian-travel-book.cjs')();
const legacy=require('./helpers/load-russian-travel.cjs')();
const fixture=JSON.parse(fs.readFileSync('reports/russian-travel/book-source-order-fixture.json','utf8'));
let checks=0;const eq=(a,c)=>{assert.deepEqual(a,c);checks++;};const ok=v=>{assert.ok(v);checks++;};const bad=f=>{assert.throws(f);checks++;};
const clone=p=>JSON.parse(JSON.stringify(p));
(async()=>{
 eq(b.BOOK_SOURCE.sha256,fixture.sourceSha256);eq(b.BOOK_SOURCE.pdfPages,fixture.pdfPages);
 eq(b.BOOK_SECTIONS.map(s=>s.start),fixture.sectionStarts);eq(b.BOOK_SOURCE.missingPrintedPages,fixture.missingPrintedPages);
 for(const p of fixture.missingPrintedPages)eq(b.bookPdfPage(p),undefined);
 for(const [printed,pdf] of [[3,2],[8,7],[11,8],[19,16],[140,137],[223,220],[225,221],[240,236]])eq(b.bookPdfPage(printed),pdf);
 for(const [printed,pdf] of [[23,20],[24,21],[25,22],[26,23],[27,24],[28,25],[29,26],[30,27],[31,28],[32,29]])eq(b.bookPdfPage(printed),pdf);
 for(const p of [0,1,2,9,10,224,241,NaN,11.5])eq(b.bookPdfPage(p),undefined);
 eq(b.BOOK_PAGE_LEDGER.length,229);eq(b.BOOK_RELEASE_READY,true);eq(b.BOOK_COVERAGE.completeBook,true);
 const inventory=JSON.parse(fs.readFileSync('reports/russian-travel/source-inventory.json','utf8'));
 const sourcePages=inventory.pages.filter(p=>p.printed_page>=11);
 eq(b.BOOK_PAGE_LEDGER.map(p=>p.printedPage),sourcePages.map(p=>p.printed_page).sort((a,c)=>a-c));
 for(const page of b.BOOK_PAGE_LEDGER){const original=sourcePages.find(p=>p.printed_page===page.printedPage);eq({pdf:page.pdfPage,section:page.section},{pdf:original.pdf_page,section:original.section});}
 eq(b.BOOK_COVERAGE.adaptedPreviewPages,229);eq(b.BOOK_COVERAGE.pendingPages,[]);
 eq(b.BOOK_COVERAGE.pendingPages.length,0);eq(b.BOOK_LESSONS.map(l=>l.printedPage),[...Array.from({length:213},(_,i)=>11+i),...Array.from({length:16},(_,i)=>225+i)]);
 eq(b.BOOK_LESSONS[0].title,'الفبای روسی: حروف بزرگ');
 const rows=p=>b.BOOK_PAGES.find(page=>page.printedPage===p).rows;
 eq(rows(11).filter(r=>r.anchor.startsWith('letter-')).map(r=>r.sourceRu).join(' '),fixture.upperCaseOrderOn11);
 eq(rows(12).filter(r=>r.anchor.startsWith('letter-')).map(r=>r.sourceRu).join(' '),fixture.lowerCaseOrderOn12);
 for(const [p,expected] of Object.entries(fixture.orderedPages))eq(rows(Number(p)).map(r=>r.sourceRu),expected);
 for(const [p,expected] of Object.entries(fixture.orderedRussianRows))eq(rows(Number(p)).filter(r=>r.sourceRu).map(r=>r.sourceRu),expected);
 for(const [p,anchors] of Object.entries(fixture.correctionAnchors))for(const anchor of anchors){const r=rows(Number(p)).find(r=>r.anchor===anchor);ok(r?.correction);}
 eq(new Set(b.BOOK_LESSONS.map(l=>l.id)).size,b.BOOK_LESSONS.length);
 eq(new Set(b.BOOK_LESSONS.flatMap(l=>l.items.map(i=>i.id))).size,b.BOOK_LESSONS.flatMap(l=>l.items).length);
 let progress=b.emptyBookProgress(),taught=0;
 for(const l of b.BOOK_LESSONS){
  eq(l.number,b.BOOK_LESSONS.indexOf(l)+1);eq(l.pdfPage,b.bookPdfPage(l.printedPage));
  eq(l.items.map(i=>i.book.row),[...l.items.map(i=>i.book.row)].sort((a,c)=>a-c));
  eq(new Set(l.items.map(i=>i.book.anchor)).size,rows(l.printedPage).length);
  ok(!legacy.LINEAR_TRAVEL_LESSONS.some(old=>old.id===l.id));
  bad(()=>b.recordBookItem(progress,l.id,1,{status:'deferred'}));
  for(const [cursor,item] of l.items.entries()){
   eq(item.book.pdfPage,l.pdfPage);eq(item.book.printedPage,l.printedPage);ok(item.fa.trim());
   eq(item.sourceRefs,[`book:pdf:${l.pdfPage}:${item.book.anchor}:${item.book.variant}`]);
   eq(item.kind==='check',false);eq(item.parts.length,0); // no authored dialogue/quiz filler
   if(item.kind!=='usage'){ok(item.ru.trim());ok(!/[\/()]/.test(item.speechText??item.ru));}
   if(item.originalText)ok(item.annotation?.includes('اصلاح آموزشی'));
   if(item.listenOnly)bad(()=>b.recordBookItem(progress,l.id,cursor,{status:'spoken',score:95}));
   const outcome=item.kind==='usage'||item.listenOnly?{status:'viewed'}:{status:'spoken',score:83};
   progress=b.recordBookItem(progress,l.id,cursor,outcome);
   if(outcome.status==='spoken'){
    progress=b.recordBookItem(progress,l.id,cursor,{status:'deferred',score:30});eq(progress.lessons[l.id].linear.outcomes[item.id].status,'spoken');
   }
   eq(b.parseBookProgress(b.serializeBookProgress(progress)),progress);
   progress=b.advanceBookItem(progress,l.id,{status:'deferred'},1000);
   eq(b.parseBookProgress(b.serializeBookProgress(progress)),progress);taught++;
  }
  eq(progress.lessons[l.id].linear.completedAt,1000);eq(progress.lessons[l.id].reviews,1);
  bad(()=>b.advanceBookItem(progress,l.id,{status:'deferred'},2000));
  progress=b.restartBookLesson(progress,l.id);eq(progress.lessons[l.id].completedAt,1000);eq(progress.lessons[l.id].reviews,1);
  progress=b.advanceBookItem(progress,l.id,{status:'deferred'},2000);progress=b.previousBookItem(progress,l.id);eq(progress.lessons[l.id].linear.cursor,0);
  while(!progress.lessons[l.id].linear.completedAt)progress=b.advanceBookItem(progress,l.id,{status:'deferred'},2000);
  eq(Object.values(progress.lessons[l.id].linear.outcomes).some(o=>o.status==='spoken'),false);
 }
 bad(()=>b.parseBookProgress(JSON.stringify(legacy.emptyTravelProgress())));
 const envelope=JSON.parse(b.serializeBookProgress(progress));
 for(const mutate of [e=>e.sourceSha256='wrong',e=>e.edition='authored',e=>e.progress.revision=9,e=>e.progress.lessons['future-page']=Object.values(e.progress.lessons)[0],e=>e.progress.lessons[b.BOOK_LESSONS[0].id].linear.cursor=999]){const e=clone(envelope);mutate(e);bad(()=>b.parseBookProgress(JSON.stringify(e)));}
 const oldKey=legacy.TRAVEL_STORAGE_KEY;
 const oldProgress=legacy.advanceLinearTravel(legacy.emptyTravelProgress(),legacy.LINEAR_TRAVEL_LESSONS[0].id,{status:'deferred'},100);
 const disk=new Map([[oldKey,JSON.stringify(oldProgress)],['en:course','original-en'],['ru:course','original-ru']]);const snapshot=new Map(disk);const reads=[],writes=[];let fail=false;
 const store=b.createBookStore({getItem:async k=>{reads.push(k);return disk.get(k)??null;},setItem:async(k,v)=>{if(fail)throw Error('disk full');writes.push(k);disk.set(k,v);}});
 eq(await store.read(),b.emptyBookProgress());await store.save(progress);eq(await store.read(),progress);
 const latest=b.restartBookLesson(progress,b.BOOK_LESSONS[0].id);await Promise.all([store.save(progress),store.save(latest)]);eq(await store.read(),latest);
 for(const [k,v] of snapshot)eq(disk.get(k),v);eq(new Set(reads),new Set([b.BOOK_STORAGE_KEY]));eq(new Set(writes),new Set([b.BOOK_STORAGE_KEY]));
 fail=true;await assert.rejects(store.save(progress));checks++;fail=false;eq(await store.read(),latest);await store.save(progress);eq(await store.read(),progress);
 disk.set(b.BOOK_STORAGE_KEY,'{broken');await assert.rejects(store.read());checks++;eq(disk.get(b.BOOK_STORAGE_KEY),'{broken');
 const sourceImageHashes=[];
 if(process.argv.includes('--source-scan')){
  const pdf='.cache/book-review/RUSSIAN-IN-TRAVEL.pdf';eq(crypto.createHash('sha256').update(fs.readFileSync(pdf)).digest('hex'),fixture.sourceSha256);
  for(const l of b.BOOK_LESSONS){const path=`.cache/book-review/pages/${String(l.pdfPage).padStart(3,'0')}.png`;ok(fs.existsSync(path));sourceImageHashes.push({printedPage:l.printedPage,pdfPage:l.pdfPage,sha256:crypto.createHash('sha256').update(fs.readFileSync(path)).digest('hex')});}
 }
 const report={result:'PASS',checks,previewPages:b.BOOK_LESSONS.length,previewItems:taught,sourceRows:b.BOOK_PAGES.reduce((n,p)=>n+p.rows.length,0),sourceBodyPages:229,pendingPages:0,completeBook:b.BOOK_RELEASE_READY,sourceOrderFixturePages:[...new Set([...Object.keys(fixture.orderedPages),...Object.keys(fixture.orderedRussianRows)])].map(Number).sort((a,c)=>a-c),oldTravelAndOtherCourseKeysPreserved:true,unknownFutureSessionsRejectedNotDropped:true,sourceImageHashes,limitations:['Edited learning adaptation covering all extant pages; not a verbatim republication or a linguistic certification.','Persian meanings/rule explanations are edited adaptations, not verbatim transcriptions.','The separate source facsimile reader does not certify teaching adaptation completeness; other-language columns are not separate teaching content.','Tests do not establish physical-device audio quality, linguistic perfection, or current validity of travel advice.']};
 fs.writeFileSync('reports/russian-travel/book-tests.json',JSON.stringify(report,null,2)+'\n');
 fs.writeFileSync('reports/russian-travel/book-page-ledger.json',JSON.stringify({sourceSha256:b.BOOK_SOURCE.sha256,completeBook:b.BOOK_RELEASE_READY,defaultRouteReplaced:true,scope:'Source-first adaptation plus a labelled historical companion; original images linked throughout',missingPrintedPages:b.BOOK_SOURCE.missingPrintedPages,pages:b.BOOK_PAGE_LEDGER},null,2)+'\n');
 console.log({...report,sourceImageHashes:`${sourceImageHashes.length} local source image hashes`});
})().catch(e=>{console.error(e);process.exitCode=1;});
