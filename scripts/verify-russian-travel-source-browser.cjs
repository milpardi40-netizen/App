#!/usr/bin/env node
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const deps=path.resolve('.cache/travel-browser/node_modules'),base=process.env.TRAVEL_PREVIEW_URL||'http://localhost:8099';
(async()=>{
 const {chromium}=require(path.join(deps,'playwright-core'));const {default:helper}=await import('file://'+path.join(deps,'@sparticuz/chromium/build/index.js'));
 const browser=await chromium.launch({executablePath:await helper.executablePath(),args:helper.args,headless:true});
 let checks=0;const eq=(a,b)=>{assert.deepEqual(a,b);checks++;};const ok=v=>{assert.ok(v);checks++;};
 const b=require('./helpers/load-russian-travel-book.cjs')();const metadata=require('../lib/russianTravel/book/sourcePages.json');
 const ordered=[...metadata.pages].sort((a,c)=>(a.printedPage??0)-(c.printedPage??0));
 const fa=v=>String(v).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
 try{
  const p=await browser.newPage({viewport:{width:390,height:844}});const errors=[],failedAssets=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.url().includes('/russian-travel-source/')&&!r.ok())failedAssets.push(r.status()+':'+r.url());});
  await p.addInitScript(()=>{localStorage.setItem('arena-mobile-frame-disabled','1');localStorage.setItem('en:reader-sentinel','en');localStorage.setItem('ru:reader-sentinel','ru');});
  const tap=label=>p.getByRole('button',{name:label,exact:true}).click();
  const width=async()=>{const v=await p.evaluate(()=>({c:document.documentElement.clientWidth,s:document.documentElement.scrollWidth}));ok(v.s<=v.c+1);};
  await p.goto(base+'/learn/ru/travel?edition=book&sourcePdf=1',{waitUntil:'networkidle'});
  for(const page of ordered){
   const image=p.getByTestId('book-source-image');await image.waitFor();
   await p.waitForFunction(({pdf})=>{const im=document.querySelector('[data-testid="book-source-image"] img');return im?.src.includes('/'+String(pdf).padStart(3,'0')+'.')&&im.complete&&im.naturalWidth>0;},{pdf:page.pdfPage});
   eq(await image.getAttribute('aria-label'),page.printedPage?`تصویر اصل صفحهٔ ${fa(page.printedPage)} کتاب`:'تصویر جلد کتاب');
   eq(new URL(p.url()).searchParams.get('sourcePdf'),String(page.pdfPage));eq(await p.getByTestId('linear-travel-item').count(),0);
   if(page.printedPage>=225)await p.getByText(/بر اساس این متن دارو یا دوز مصرف انتخاب نکنید/).waitFor();
   if([1,23,50,225,240].includes(page.printedPage??1)){await width();await p.screenshot({path:`.cache/travel-book/source-${page.printedPage??'cover'}.png`});}
   await tap(page.pdfPage===236?'پایان فایل کتاب؛ بازگشت':'صفحهٔ بعدی کتاب');
  }
  await p.getByText('نسخهٔ کتاب‌محور · از الفبا تا پایان کتاب',{exact:true}).waitFor();
  eq(await p.evaluate(k=>localStorage.getItem(k),b.BOOK_STORAGE_KEY),null);
  await tap('مطالعهٔ اصل کتاب تا انتها');await p.getByTestId('book-source-image').waitFor();
  for(const viewport of [{width:320,height:720},{width:1280,height:900}]){await p.setViewportSize(viewport);await width();await tap('بزرگ‌نمایی');await tap('بزرگ‌نمایی');await width();await tap('کوچک‌نمایی');await tap('کوچک‌نمایی');}
  const input=p.getByRole('textbox',{name:'شمارهٔ صفحهٔ چاپی'});await input.fill('۲۲۴');await tap('رفتن به صفحه');await p.getByText(/این صفحه در فایل دریافتی موجود نیست/).waitFor();eq(new URL(p.url()).searchParams.get('sourcePdf'),'1');
  await input.fill('۲۳');await tap('رفتن به صفحه');await p.waitForURL(/sourcePdf=20/);await p.getByTestId('book-source-image').waitFor();
  await tap('فهرست اصلی کتاب');await tap('اصل کتاب، صفحهٔ ۲۲۵: راهنمای سفر به کشور روسیه');await p.waitForURL(/sourcePdf=221/);await p.reload({waitUntil:'networkidle'});await p.getByText(/بر اساس این متن دارو یا دوز مصرف انتخاب نکنید/).waitFor();checks++;
  eq(await p.evaluate(k=>localStorage.getItem(k),b.BOOK_STORAGE_KEY),null);eq(await p.evaluate(()=>localStorage.getItem('en:reader-sentinel')),'en');eq(await p.evaluate(()=>localStorage.getItem('ru:reader-sentinel')),'ru');
  eq(errors,[]);eq(failedAssets,[]);
  const report={result:'PASS',checks,sourceImagesLoaded:ordered.length,printedOrderAndLabels:true,viewports:[320,390,1280],noPageOverflowWithZoom:true,noTeachingProgressGranted:true,missingPageNotInvented:true,guideHistoricalWarning:true,completeTeachingCourse:b.BOOK_RELEASE_READY,physicalDeviceVerified:false};
  fs.writeFileSync('reports/russian-travel/source-reader-browser-tests.json',JSON.stringify(report,null,2)+'\n');console.log(report);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
