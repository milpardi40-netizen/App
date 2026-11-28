const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const deps=path.resolve('.cache/travel-browser/node_modules'),base=process.env.TRAVEL_PREVIEW_URL||'http://localhost:8099';
(async()=>{
 const {chromium}=require(path.join(deps,'playwright-core'));const {default:helper}=await import(pathToFileURL(path.join(deps,'@sparticuz/chromium/build/index.js')).href);
 const browser=await chromium.launch({executablePath:await helper.executablePath(),args:helper.args,headless:true});let checks=0,walks=0,taught=0;
 const a=require('./helpers/load-russian-travel.cjs')();fs.mkdirSync('.cache/travel-linear',{recursive:true});
 try{
  const p=await browser.newPage({viewport:{width:390,height:844}}),errors=[];
  // Test the app's real responsive layout, not the repository's desktop iframe emulator.
  await p.addInitScript(()=>localStorage.setItem('arena-mobile-frame-disabled','1'));p.on('pageerror',e=>errors.push(e.message));
  const see=t=>p.getByText(t,{exact:true}).and(p.locator(':visible')).first();
  const tap=t=>p.getByRole('button',{name:t,exact:true}).click();
  const width=async()=>{const d=await p.evaluate(()=>({c:document.documentElement.clientWidth,s:document.documentElement.scrollWidth}));assert.ok(d.s<=d.c+1,JSON.stringify(d));checks++;};
  await p.goto(base+'/learn/ru/travel?edition=legacy',{waitUntil:'networkidle'});await see('جمله‌به‌جمله، برای سفر آماده شو.').waitFor();
  assert.equal(await p.getByRole('button',{name:/^بازکردن درس /}).count(),63);checks++;
  const backdrop=p.getByTestId('travel-backdrop');assert.equal(await backdrop.count(),1);const decor=await backdrop.evaluate(e=>({pointer:getComputedStyle(e).pointerEvents,height:e.getBoundingClientRect().height}));assert.equal(decor.pointer,'none');assert.ok(decor.height>=700);checks+=3;
  await p.evaluate(()=>{localStorage.setItem('ru:linear-sentinel','keep');localStorage.setItem('en:linear-sentinel','keep');});
  await p.screenshot({path:'.cache/travel-linear/home-mobile.png'});await width();
  for(const lesson of a.LINEAR_TRAVEL_LESSONS){
   if(lesson.number===1)await tap(`بازکردن درس ۱: ${lesson.title}`);
   await tap('ادامه بدون میکروفن');
   for(let i=0;i<lesson.items.length;i++){
    const item=lesson.items[i];await see(item.fa).waitFor();assert.equal(await p.getByTestId('linear-travel-item').count(),1);assert.equal(await p.getByTestId('travel-focus-panel').count(),1);checks+=2;
    if(item.ru){assert.equal(await p.getByTestId('linear-russian').textContent(),item.ru);checks++;}
    if(i===0){await width();if([1,2,3,12,33,63].includes(lesson.number))await p.screenshot({path:`.cache/travel-linear/lesson-${lesson.number}.png`});}
    if(item.kind==='usage'&&lesson.number===1)await p.screenshot({path:'.cache/travel-linear/usage.png'});
    if(item.kind==='check'){
     await p.getByRole('radio',{name:item.options[(item.correct+1)%item.options.length].ru,exact:true}).click();await see('این پاسخ مناسب نیست؛ دوباره انتخاب کن یا برای مرور بعدی نگه دار.').waitFor();checks++;
     await p.getByRole('radio',{name:item.options[item.correct].ru,exact:true}).click();await see('پاسخ درست است.').waitFor();checks++;
     if(lesson.number===1)await p.screenshot({path:'.cache/travel-linear/recall.png'});
    }
    await tap(i===lesson.items.length-1?'ثبت پایان درس':item.kind==='usage'?'خواندم؛ ادامه':'مورد بعدی');taught++;
   }
   await see('همهٔ محتوای این درس مرور شد.').waitFor();walks++;
   if(lesson.number===1){await p.reload({waitUntil:'networkidle'});await see('همهٔ محتوای این درس مرور شد.').waitFor();checks++;}
   if(lesson.number<63)await tap('درس بعدی');
  }
  await tap('بازگشت به فهرست درس‌ها');await see('جمله‌به‌جمله، برای سفر آماده شو.').waitFor();
  const saved=JSON.parse(await p.evaluate(k=>localStorage.getItem(k),a.TRAVEL_STORAGE_KEY));assert.equal(Object.values(saved.lessons).filter(s=>s.linear.completedAt).length,63);checks++;
  assert.equal(Object.values(saved.lessons).flatMap(s=>Object.values(s.linear.outcomes)).filter(o=>o.status==='spoken').length,0);checks++;
  for(const sentinel of ['ru:linear-sentinel','en:linear-sentinel']){assert.equal(await p.evaluate(k=>localStorage.getItem(k),sentinel),'keep');checks++;}
  await p.setViewportSize({width:320,height:720});await width();await tap('بازکردن درس ۱: مترو کجاست؟');await tap('آموزش دوبارهٔ همین درس');await tap('ادامه بدون میکروفن');await width();await p.screenshot({path:'.cache/travel-linear/narrow-320.png'});
  await p.setViewportSize({width:1280,height:900});await width();assert.equal(await p.locator('#arena-desktop-embed').count(),0);checks++;await p.screenshot({path:'.cache/travel-linear/desktop.png'});
  await p.goto(base+'/learn/ru/travel?id=rt-family-work',{waitUntil:'networkidle'});await see('همهٔ محتوای این درس مرور شد.').waitFor();checks++;
  assert.deepEqual(errors,[]);checks++;
  const result={result:'PASS',checks,fullLessonWalks:walks,mainPathItems:taught,viewports:[320,390,1280],noHorizontalOverflow:true,all63Persisted:true,pageErrors:errors,physicalDeviceAudioVerified:false};fs.writeFileSync('reports/russian-travel/linear-browser-tests.json',JSON.stringify(result,null,2)+'\n');console.log(result);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
