#!/usr/bin/env node
// Real route, reader, state and auto-audio hook; native views/router/storage/TTS mocked.
const assert=require('node:assert/strict'),fs=require('node:fs');
const {act}=require('react-test-renderer');
const b=require('./helpers/load-russian-travel-book.cjs')();
const legacy=require('./helpers/load-russian-travel.cjs')();
(async()=>{
 const h=await require('./helpers/mount-russian-travel.cjs')();const s=h.state;
 let checks=0,walks=0,items=0;const eq=(a,c)=>{assert.deepEqual(a,c);checks++;};const ok=v=>{assert.ok(v);checks++;};
 const sample=()=>s.speech.filter(e=>e.text).at(-1);
 const old=legacy.advanceLinearTravel(legacy.emptyTravelProgress(),legacy.LINEAR_TRAVEL_LESSONS[0].id,{status:'deferred'},1000);
 const sentinels=new Map([[legacy.TRAVEL_STORAGE_KEY,JSON.stringify(old)],['ru:course','original-ru'],['en:course','original-en']]);
 for(const [k,v] of sentinels)s.disk.set(k,v);
 const saved=id=>JSON.parse(s.disk.get(b.BOOK_STORAGE_KEY)).progress.lessons[id];
 try{
  await h.mount({edition:'book'});ok(h.text().includes('نسخهٔ کتاب‌محور · از الفبا تا پایان کتاب'));eq(s.reads,[b.BOOK_STORAGE_KEY]);
  const entries=h.view.root.findAllByType('Pressable').filter(n=>n.props.accessibilityLabel?.startsWith('بازکردن صفحهٔ '));eq(entries.length,229);
  ok(h.text().some(t=>t.includes('ده فصل')));await h.unmount();
  for(const lesson of b.BOOK_LESSONS){
   s.speech=[];await h.mount({edition:'book',id:lesson.id});
   let studying=false;
   for(const [cursor,item] of lesson.items.entries()){
    ok(h.text().includes(item.fa));eq(h.view.root.findAll(n=>n.type==='Text'&&n.props.testID==='book-source-label').length,1);
    if(item.annotation)ok(h.text().includes(item.annotation));
    if(item.originalText)ok(h.text().includes(item.originalText));
    if(item.ru){
     eq(sample().text,item.speechText??item.ru);
     eq(h.view.root.findAll(n=>n.type==='Text'&&n.props.testID==='linear-russian')[0].children.join(''),item.ru);
     // No microphone may precede actual TTS completion, including letter names.
     eq(h.view.root.findAllByType('SpeakCheck').length,0);
     await act(async()=>sample().onDone());
     if(item.listenOnly||studying)eq(h.view.root.findAllByType('SpeakCheck').length,0);
     else{
      const mic=h.view.root.findByType('SpeakCheck');eq(mic.props.text,item.speechText??item.ru);eq(mic.props.autoStart,true);eq(mic.props.recordActivity,false);
      await h.tap('ادامه بدون میکروفن');studying=true;
      eq(sample().text,item.speechText??item.ru);await act(async()=>sample().onDone());eq(h.view.root.findAllByType('SpeakCheck').length,0);
     }
    }
    if(lesson.number===1&&cursor===0){s.writeFail=true;await h.tap('خواندم؛ ادامه');ok(h.text().some(t=>t.includes('ذخیره انجام نشد')));eq(s.disk.has(b.BOOK_STORAGE_KEY),false);s.writeFail=false;}
    await h.tap(cursor===lesson.items.length-1?'ثبت پایان درس':item.kind==='usage'?'خواندم؛ ادامه':'مورد بعدی');
    eq(saved(lesson.id).linear.cursor,Math.min(cursor+1,lesson.items.length-1));items++;
   }
   ok(h.text().includes('همهٔ محتوای این درس مرور شد.'));ok(saved(lesson.id).linear.completedAt);eq(saved(lesson.id).reviews,1);
   eq(Object.values(saved(lesson.id).linear.outcomes).some(o=>o.status==='spoken'),false);
   if(lesson.number<b.BOOK_LESSONS.length){await h.tap('درس بعدی');const route=s.routes.at(-1)[1];eq(route.params,{edition:'book',id:b.BOOK_LESSONS[lesson.number].id});}
   else{await h.tap('بازگشت به فهرست درس‌ها');eq(s.routes.at(-1)[1].params,{edition:'book'});}
   await h.unmount();walks++;
  }
  await h.mount({edition:'book',id:b.BOOK_LESSONS[2].id});ok(h.text().includes('همهٔ محتوای این درس مرور شد.'));
  await h.tap('آموزش دوبارهٔ همین درس');eq(saved(b.BOOK_LESSONS[2].id).linear.cursor,0);eq(saved(b.BOOK_LESSONS[2].id).reviews,1);
  await h.tap('مورد بعدی');await h.unmount();await h.mount({edition:'book',id:b.BOOK_LESSONS[2].id});ok(h.text().includes(b.BOOK_LESSONS[2].items[1].ru));await h.unmount();
  for(const [k,v] of sentinels)eq(s.disk.get(k),v);eq(new Set(s.writes),new Set([b.BOOK_STORAGE_KEY]));
  s.disk.set(b.BOOK_STORAGE_KEY,'{corrupt');s.writes=[];await h.mount({edition:'book',id:b.BOOK_LESSONS[0].id});ok(h.text().some(t=>t.includes('ذخیره غیرفعال است')));eq(s.writes,[]);eq(s.disk.get(b.BOOK_STORAGE_KEY),'{corrupt');await h.unmount();
  s.disk.delete(b.BOOK_STORAGE_KEY);await h.mount({edition:'book',id:'rtb-p241-v1'});ok(h.text().some(t=>t.includes('شناسهٔ صفحهٔ کتاب معتبر نیست')));await h.unmount();
  // Legacy opt-in preserves the shipped curriculum and storage key; default is the source book.
  s.reads=[];await h.mount({edition:'legacy'});ok(h.text().includes('جمله‌به‌جمله، برای سفر آماده شو.'));eq(s.reads,[legacy.TRAVEL_STORAGE_KEY]);await h.unmount();
  s.enabled=false;s.reads=[];await h.mount({edition:'book'});eq(h.view.root.findAllByType('Redirect').length,1);eq(s.reads,[]);
  const report={result:'PASS',checks,fullPreviewPageWalks:walks,previewItems:items,completeBook:b.BOOK_RELEASE_READY,automaticSampleAndMicOnSpeakableWordsSentencesAndLetterNames:true,sourceFramesAndPhonemeTablesNotScored:true,studyModeStillAutoplays:true,oldTravelAndLanguageKeysPreserved:true,readWriteFailuresGuarded:true,boundaries:'Native view/router/storage/TTS simulation; not physical-device audio verification.'};
  fs.writeFileSync('reports/russian-travel/book-ui-tests.json',JSON.stringify(report,null,2)+'\n');console.log(report);
 }finally{await h.unmount();}
})().catch(e=>{console.error(e);process.exitCode=1;});
