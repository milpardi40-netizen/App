#!/usr/bin/env node
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const deps=path.resolve('.cache/travel-browser/node_modules'),base=process.env.TRAVEL_PREVIEW_URL||'http://localhost:8099';
(async()=>{
 const {chromium}=require(path.join(deps,'playwright-core'));const {default:helper}=await import(pathToFileURL(path.join(deps,'@sparticuz/chromium/build/index.js')).href);
 const browser=await chromium.launch({executablePath:await helper.executablePath(),args:helper.args,headless:true});
 const b=require('./helpers/load-russian-travel-book.cjs')(),old=require('./helpers/load-russian-travel.cjs')();
 const fa=value=>String(value).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
 let checks=0,walks=0,taught=0;fs.mkdirSync('.cache/travel-book',{recursive:true});
 const oldRaw=JSON.stringify(old.advanceLinearTravel(old.emptyTravelProgress(),old.LINEAR_TRAVEL_LESSONS[0].id,{status:'deferred'},1000));
 try{
  const p=await browser.newPage({viewport:{width:390,height:844}}),errors=[];
  await p.addInitScript(({oldKey,oldRaw})=>{localStorage.setItem('arena-mobile-frame-disabled','1');if(!localStorage.getItem('book:sentinels-seeded')){localStorage.setItem(oldKey,oldRaw);localStorage.setItem('en:book-sentinel','original-en');localStorage.setItem('ru:book-sentinel','original-ru');localStorage.setItem('book:sentinels-seeded','1');}},{oldKey:old.TRAVEL_STORAGE_KEY,oldRaw});
  p.on('pageerror',e=>errors.push(e.message));
  const see=t=>p.getByText(t,{exact:true}).and(p.locator(':visible')).first();
  const tap=t=>p.getByRole('button',{name:t,exact:true}).click();
  const width=async()=>{const d=await p.evaluate(()=>({c:document.documentElement.clientWidth,s:document.documentElement.scrollWidth}));assert.ok(d.s<=d.c+1,JSON.stringify(d));checks++;};
  await p.goto(base+'/learn/ru/travel',{waitUntil:'networkidle'});await see('نسخهٔ کتاب‌محور · از الفبا تا پایان کتاب').waitFor();
  assert.equal(await p.getByRole('button',{name:/^بازکردن صفحهٔ /}).count(),229);checks++;
  await width();await p.screenshot({path:'.cache/travel-book/home-mobile.png'});
  await tap(`بازکردن صفحهٔ ۱۱: ${b.BOOK_LESSONS[0].title}`);
  for(const lesson of b.BOOK_LESSONS){
   let studying=false;
   for(const [cursor,item] of lesson.items.entries()){
    await see(item.fa).waitFor();assert.equal(await p.getByTestId('linear-travel-item').count(),1);assert.equal(await p.getByTestId('travel-focus-panel').count(),1);assert.equal(await p.getByTestId('book-source-label').count(),1);checks+=3;
    if(item.ru){assert.equal(await p.getByTestId('linear-russian').textContent(),item.ru);checks++;if(!item.listenOnly&&!studying){await tap('ادامه بدون میکروفن');studying=true;}}
    if([11,13,22,28,32].includes(lesson.printedPage)&&cursor===0){await width();await p.screenshot({path:`.cache/travel-book/page-${lesson.printedPage}.png`});}
    if(lesson.printedPage===11&&cursor===1)await p.screenshot({path:'.cache/travel-book/letter-name.png'});
    if(lesson.printedPage===22&&item.book.anchor==='understood'&&item.book.variant===1)await p.screenshot({path:'.cache/travel-book/source-correction.png'});
    await tap(cursor===lesson.items.length-1?'ثبت پایان درس':item.kind==='usage'?'خواندم؛ ادامه':'مورد بعدی');taught++;
   }
   await see('همهٔ محتوای این درس مرور شد.').waitFor();walks++;
   if(lesson.number===1){await p.reload({waitUntil:'networkidle'});await see('همهٔ محتوای این درس مرور شد.').waitFor();checks++;}
   console.log('Traversed',lesson.printedPage,'items',taught);
   await tap(lesson.number<b.BOOK_LESSONS.length?'درس بعدی':'بازگشت به فهرست درس‌ها');
  }
  await see('نسخهٔ کتاب‌محور · از الفبا تا پایان کتاب').waitFor();
  const saved=JSON.parse(await p.evaluate(k=>localStorage.getItem(k),b.BOOK_STORAGE_KEY));
  assert.equal(Object.values(saved.progress.lessons).filter(s=>s.linear.completedAt).length,229);checks++;
  assert.equal(Object.values(saved.progress.lessons).flatMap(s=>Object.values(s.linear.outcomes)).some(o=>o.status==='spoken'),false);checks++;
  assert.equal(await p.evaluate(k=>localStorage.getItem(k),old.TRAVEL_STORAGE_KEY),oldRaw);checks++;
  for(const [k,v] of [['en:book-sentinel','original-en'],['ru:book-sentinel','original-ru']]){assert.equal(await p.evaluate(k=>localStorage.getItem(k),k),v);checks++;}
  await p.setViewportSize({width:320,height:720});await width();await tap(`بازکردن صفحهٔ ۱۳: ${b.BOOK_LESSONS[2].title}`);await tap('آموزش دوبارهٔ همین درس');await tap('ادامه بدون میکروفن');await width();await p.screenshot({path:'.cache/travel-book/narrow-320.png'});
  const fonts=await p.getByTestId('linear-russian').evaluate(el=>{const s=getComputedStyle(el);return{fontFamily:s.fontFamily,fontSize:s.fontSize};});assert.match(fonts.fontFamily,/Inter-Bold/);assert.equal(fonts.fontSize,'20.7px');checks+=2;
  await p.setViewportSize({width:1280,height:900});await width();await p.screenshot({path:'.cache/travel-book/desktop.png'});
  await p.goto(base+'/learn/ru/travel?edition=legacy',{waitUntil:'networkidle'});await see('جمله‌به‌جمله، برای سفر آماده شو.').waitFor();assert.equal(await p.getByRole('button',{name:/^بازکردن درس /}).count(),63);checks++;
  assert.deepEqual(errors,[]);checks++;
  const report={result:'PASS',checks,fullPreviewPageWalks:walks,previewItems:taught,completeBook:b.BOOK_RELEASE_READY,pendingPages:0,viewports:[320,390,1280],noHorizontalOverflow:true,oldTravelHistoryPreserved:true,unchangedCyrillicFont:fonts,pageErrors:errors,physicalDeviceAudioVerified:false};fs.writeFileSync('reports/russian-travel/book-browser-tests.json',JSON.stringify(report,null,2)+'\n');console.log(report);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
