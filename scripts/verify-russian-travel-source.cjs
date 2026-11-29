#!/usr/bin/env node
/** Source facsimile integrity is NOT a claim that the whole teaching course is complete. */
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto'),cp=require('node:child_process');
const metadata=require('../lib/russianTravel/book/sourcePages.json');
const b=require('./helpers/load-russian-travel-book.cjs')();
(async()=>{
 let checks=0,bytes=0;const eq=(a,c)=>{assert.deepEqual(a,c);checks++;};const ok=v=>{assert.ok(v);checks++;};
 eq(metadata.sourceSha256,b.BOOK_SOURCE.sha256);eq(metadata.pages.length,236);
 for(const [pdf,printed] of Object.entries(require('../reports/russian-travel/book-source-order-fixture.json').visuallyCollatedFolios)){eq(metadata.pages.find(p=>p.pdfPage===Number(pdf)).printedPage,printed);eq(b.bookPdfPage(printed),Number(pdf));}
 const inventory=require('../reports/russian-travel/source-inventory.json');
 for(const p of metadata.pages){
  const raw=fs.readFileSync(`assets/russian-travel-source/${String(p.pdfPage).padStart(3,'0')}.webp`);bytes+=raw.length;
  eq(raw.subarray(0,4).toString(),'RIFF');eq(raw.subarray(8,12).toString(),'WEBP');eq(raw.length,p.bytes);eq(crypto.createHash('sha256').update(raw).digest('hex'),p.sha256);
  ok(p.width>500&&p.height>500);eq(p.printedPage,inventory.pages.find(q=>q.pdf_page===p.pdfPage).printed_page);
 }
 eq(metadata.pages.at(-1).printedPage,240);for(const missing of b.BOOK_SOURCE.missingPrintedPages)eq(metadata.pages.some(p=>p.printedPage===missing),false);
 const mapPath='lib/russianTravel/book/sourceAssets.ts',savedMap=fs.readFileSync(mapPath,'utf8');
 try{
  for(const [scope,admin,count] of [['en,ru','false',236],['en,fr,tr,es,de,ar','false',0],['en','false',0],['en,ru','true',0]]){
   cp.execFileSync(process.execPath,['scripts/prepare-russian-travel-source.cjs'],{env:{...process.env,EXPO_PUBLIC_LANGUAGE_SCOPE:scope,EXPO_PUBLIC_MILO_ADMIN_APP:admin,MILO_ADMIN_APP:admin}});
   eq((fs.readFileSync(mapPath,'utf8').match(/require\(/g)||[]).length,count);
  }
 }finally{fs.writeFileSync(mapPath,savedMap);}
 const h=await require('./helpers/mount-russian-travel.cjs')();const s=h.state;
 s.disk.set('ru:source-sentinel','keep-ru');s.disk.set('en:source-sentinel','keep-en');
 const progress=b.advanceBookItem(b.emptyBookProgress(),b.BOOK_LESSONS[0].id,{status:'viewed'},1000);
 const serialized=b.serializeBookProgress(progress);s.disk.set(b.BOOK_STORAGE_KEY,serialized);
 try{
  const ordered=[...metadata.pages].sort((a,c)=>(a.printedPage??0)-(c.printedPage??0));
  for(const p of ordered){
   const next=ordered[ordered.indexOf(p)+1];
   s.speech=[];await h.mount({edition:'book',id:b.BOOK_LESSONS[0].id,sourcePdf:String(p.pdfPage)});
   eq(h.view.root.findAllByType('Image').length,1);eq(h.view.root.findByType('Image').props.source,p.pdfPage);
   eq(h.view.root.findAllByType('SpeakCheck').length,0);eq(s.speech.some(e=>e.text),false);
   if(p.printedPage>=225)ok(h.text().some(t=>t.includes('بر اساس این متن دارو یا دوز مصرف انتخاب نکنید')));
   if(next){await h.tap('صفحهٔ بعدی کتاب');eq(s.routes.at(-1)[1].params,{edition:'book',id:b.BOOK_LESSONS[0].id,sourcePdf:String(next.pdfPage)});}
   else{await h.tap('پایان فایل کتاب؛ بازگشت');eq(s.routes.at(-1)[1].params,{edition:'book',id:b.BOOK_LESSONS[0].id});}
   await h.unmount();
  }
  await h.mount({edition:'book',sourcePdf:'8'});
  const initial=h.view.root.findByType('Image').props.style.width;await h.tap('بزرگ‌نمایی');ok(h.view.root.findByType('Image').props.style.width>initial);await h.tap('کوچک‌نمایی');eq(h.view.root.findByType('Image').props.style.width,initial);
  const {act}=require('react-test-renderer');
  for(const n of ['۹','۱۰','۲۲۴']){
   const before=s.routes.length;await act(async()=>h.view.root.findByType('TextInput').props.onChangeText(n));await h.tap('رفتن به صفحه');eq(s.routes.length,before);ok(h.text().some(t=>t.includes('در فایل دریافتی موجود نیست')));
  }
  await act(async()=>h.view.root.findByType('TextInput').props.onChangeText('۲۴۰'));await h.tap('رفتن به صفحه');eq(s.routes.at(-1)[1].params.sourcePdf,'236');
  await h.unmount();for(const n of ['0','237','NaN','2.5']){await h.mount({edition:'book',sourcePdf:n});eq(h.view.root.findAllByType('Image').length,0);ok(h.text().includes('تصویر این صفحه در این نسخه موجود نیست.'));await h.unmount();}
  eq(s.disk.get(b.BOOK_STORAGE_KEY),serialized);eq(s.disk.get('ru:source-sentinel'),'keep-ru');eq(s.disk.get('en:source-sentinel'),'keep-en');eq(s.writes,[]);
  const report={result:'PASS',checks,facsimilePages:236,facsimileBytes:bytes,fullTeachingCourseComplete:b.BOOK_RELEASE_READY,teachingPreviewPages:b.BOOK_LESSONS.length,pendingTeachingPages:b.BOOK_COVERAGE.pendingPages.length,readOnlyNoProgressWrites:true,nonRussianAndAdminAssetsExcluded:true,guideHistoricalWarning:true,physicalDeviceAudioVerified:false};
  fs.writeFileSync('reports/russian-travel/source-reader-tests.json',JSON.stringify(report,null,2)+'\n');console.log(report);
 }finally{await h.unmount();}
})().catch(e=>{console.error(e);process.exitCode=1;});
