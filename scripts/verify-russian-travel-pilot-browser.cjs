// Actual browser: English-template adaptation, not the rejected three-page sample.
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const deps=process.env.TRAVEL_BROWSER_DEPS||path.resolve(__dirname,'../.cache/travel-browser/node_modules');
const base=process.env.TRAVEL_PREVIEW_URL||'http://localhost:8095';
(async()=>{
 const {chromium}=require(path.join(deps,'playwright-core'));
 const {default:helper}=await import(pathToFileURL(path.join(deps,'@sparticuz/chromium/build/index.js')).href);
 const browser=await chromium.launch({executablePath:await helper.executablePath(),args:helper.args,headless:true});
 const api=require('./helpers/load-russian-travel.cjs')();
 const errors=[];
 try{
  const context=await browser.newContext({viewport:{width:390,height:844}}),page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
  const click=name=>page.getByRole('button',{name,exact:true}).click();
  const see=text=>page.getByText(text,{exact:true}).first().waitFor();
  const measure=async()=>page.getByRole('button',{name:/^پخش نمونهٔ صوتی جمله:/}).locator('..').evaluate(card=>{const s=getComputedStyle(card),text=card.children[1],t=getComputedStyle(text);return {radius:s.borderRadius,background:s.backgroundColor,border:s.borderColor,width:Math.round(card.getBoundingClientRect().width),textSize:t.fontSize,textFont:t.fontFamily};});
  await page.goto(`${base}/lang`,{waitUntil:'networkidle'});
  await page.getByRole('button',{name:'شروع اولین درس انگلیسی',exact:true}).waitFor();
  await page.screenshot({path:'.cache/english-template-original-home.png'});
  await click('شروع اولین درس انگلیسی');await click('ادامه');
  await page.getByRole('button',{name:/^پخش نمونهٔ صوتی جمله:/}).waitFor();
  const originalCard=await measure();await page.screenshot({path:'.cache/english-template-original-sentence.png'});
  await context.close();
  const travel=await browser.newContext({viewport:{width:390,height:844}}),p=await travel.newPage();p.on('pageerror',e=>errors.push(e.message));
  const tap=name=>p.getByRole('button',{name,exact:true}).click();const visible=text=>p.getByText(text,{exact:true}).first().waitFor();
  await p.goto(`${base}/learn/ru/travel`,{waitUntil:'networkidle'});await visible('مسیر یادگیری روسی در سفر');await p.screenshot({path:'.cache/english-template-travel-home.png'});
  await tap('بازکردن درس: مترو کجاست؟');
  await p.evaluate(()=>localStorage.setItem('ru:english-template-sentinel','keep'));
  let travelCard;
  for(const lesson of api.TRAVEL_PILOTS){
   await p.getByText(/موقعیت · مرحله ۱ از ۱۰/).waitFor();
   assert.equal(await p.getByText(/صفحهٔ .* از ۳/).count(),0);
   await tap('ادامه');await visible('جمله ۱ از ۲');
   if(lesson.number===1){
    travelCard=await p.getByRole('button',{name:/^پخش نمونهٔ صوتی جمله:/}).locator('..').evaluate(card=>{const s=getComputedStyle(card),text=card.children[1],t=getComputedStyle(text);return {radius:s.borderRadius,background:s.backgroundColor,border:s.borderColor,width:Math.round(card.getBoundingClientRect().width),textSize:t.fontSize,textFont:t.fontFamily};});
    assert.deepEqual(travelCard,originalCard,'actual English and travel sentence cards have identical rendered styling');
   }
   await p.screenshot({path:`.cache/english-template-travel-${lesson.number}-sentence.png`});
   await tap('جمله بعدی');await visible('جمله ۲ از ۲');
   await p.reload({waitUntil:'networkidle'});await visible('جمله ۲ از ۲');
   await tap('جملهٔ قبلی');await visible('جمله ۱ از ۲');await tap('جمله بعدی');
   await tap('ادامه');await p.getByText(/شنیدن · مرحله ۳ از ۱۰/).waitFor();
   await tap('ادامه');await p.getByText(/سایه‌خوانی · مرحله ۴ از ۱۰/).waitFor();
   await tap('ادامه');await p.getByText(/ساخت جمله · مرحله ۵ از ۱۰/).waitFor();
   if(lesson.number===1){await tap('افزودن Где');await tap('افزودن метро');await tap('بررسی ساختار');}
   await tap('ادامه');await p.getByText(/واژگان از جمله · مرحله ۶ از ۱۰/).waitFor();
   for(const word of lesson.words)await visible(word.ru);
   await tap('ادامه');await p.getByText(/دستور در کاربرد · مرحله ۷ از ۱۰/).waitFor();
   await tap('ادامه');await p.getByText(/سنجش کوتاه · مرحله ۸ از ۱۰/).waitFor();
   for(const task of api.travelEnglishChecks(lesson)){
    const card=p.getByText(task.prompt,{exact:true}).locator('..');
    if(task.options)await card.getByRole('radio').filter({hasText:task.answers[0]}).click();
    else await card.getByRole('textbox').fill(task.answers[0]);
    await card.getByRole('button',{name:'بررسی پاسخ',exact:true}).click();
    await p.waitForFunction(({id,key})=>JSON.parse(localStorage.getItem('milo:russian-travel:v1'))?.lessons[id]?.englishTemplate?.checks[key]===true,{id:lesson.id,key:task.id});
   }
   await p.screenshot({path:`.cache/english-template-travel-${lesson.number}-checks.png`});
   await tap('ادامه');await p.getByText(/آزمون گفتاری · مرحله ۹ از ۱۰/).waitFor();
   await tap('ادامه');await p.getByText(/اتاق گفت‌وگو · مرحله ۱۰ از ۱۰/).waitFor();
   await p.screenshot({path:`.cache/english-template-travel-${lesson.number}-room.png`});
   await tap('پایان درس');await p.getByRole('button',{name:'شروع از ابتدای این درس',exact:true}).waitFor();
   const saved=await p.evaluate(id=>JSON.parse(localStorage.getItem('milo:russian-travel:v1')).lessons[id],lesson.id);
   assert.ok(saved.englishTemplate.completedAt);assert.equal(saved.reviews,1);assert.equal(Object.values(saved.englishTemplate.checks).filter(Boolean).length,3);
   await p.screenshot({path:`.cache/english-template-travel-${lesson.number}-complete.png`});
   await tap(lesson.number===1?'درس بعدی':'فهرست درس‌ها');
  }
  await visible('مسیر یادگیری روسی در سفر');assert.equal(await p.evaluate(()=>localStorage.getItem('ru:english-template-sentinel')),'keep');
  // Main English data must not be populated by the travel lesson adapter.
  const keys=await p.evaluate(()=>Object.keys(localStorage));
  assert.ok(!keys.some(k=>/english-study|course-progress|practice_activity/.test(k)),keys.join(','));
  for(const width of [320,390,1280]){await p.setViewportSize({width,height:844});const size=await p.evaluate(()=>({client:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));assert.ok(size.scroll<=size.client+1);}
  assert.deepEqual(errors,[]);
  const report={result:'PASS',template:'actual English shared chrome, styles, continue card, ten-stage flow and widgets',lessons:2,renderedSentenceCardParity:{english:originalCard,travel:travelCard},checks:['English home and lesson still open','travel home uses shared continue card','both lessons traverse all English stages','sentence position survives refresh','real English sentence builder','real English assessment component with travel-only persistence','real dialogue-room UI','real completion modal and 1→2 navigation','travel state isolated','no uncaught page errors','320/390/1280px document width'],audibleTTSVerified:false,speechRecognitionVerified:false,physicalDeviceVerified:false};
  fs.writeFileSync('reports/russian-travel/pilot-browser-tests.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
