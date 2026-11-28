const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const deps=process.env.TRAVEL_BROWSER_DEPS||path.resolve(__dirname,'../.cache/travel-browser/node_modules');
const base=process.env.TRAVEL_PREVIEW_URL||'http://localhost:8096';
(async()=>{
 const {chromium}=require(path.join(deps,'playwright-core'));
 const {default:helper}=await import(pathToFileURL(path.join(deps,'@sparticuz/chromium/build/index.js')).href);
 const browser=await chromium.launch({executablePath:await helper.executablePath(),args:helper.args,headless:true});
 const api=require('./helpers/load-russian-travel.cjs')();const errors=[];
 fs.mkdirSync('.cache/travel-experience',{recursive:true});
 try{
  const context=await browser.newContext({viewport:{width:390,height:844}}),p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));
  const tap=name=>p.getByRole('button',{name,exact:true}).click();const see=text=>p.getByText(text,{exact:true}).and(p.locator(':visible')).first().waitFor();
  const shots=new Set([1,2,3,...Array.from({length:10},(_,i)=>api.TRAVEL_EXPERIENCES.find(l=>l.section===i+1)?.number).filter(Boolean)]);let capture=true;
  const shot=async name=>{if(!capture)return;await p.waitForTimeout(400);return p.screenshot({path:`.cache/travel-experience/${name}.png`});};
  const widthCheck=async()=>{const d=await p.evaluate(()=>({c:document.documentElement.clientWidth,s:document.documentElement.scrollWidth}));assert.ok(d.s<=d.c+1,JSON.stringify(d));};
  await p.goto(`${base}/learn/ru/travel`,{waitUntil:'networkidle'});await see('سفر از یک گفت‌وگو شروع می‌شود.');await shot('home-mobile');
  await p.evaluate(()=>{localStorage.setItem('ru:experience-sentinel','keep');localStorage.setItem('english:experience-sentinel','keep');});
  await tap('بازکردن تجربه: مترو کجاست؟');
  for(const lesson of api.TRAVEL_EXPERIENCES){
   capture=shots.has(lesson.number);
   await tap('ادامه بدون میکروفن');
   await see(lesson.scene);await widthCheck();
   const image=p.getByTestId('travel-scene').locator('img').first();
   await image.waitFor({state:'attached'});assert.equal(await image.evaluate(i=>i.complete&&i.naturalWidth>0),true,'scene illustration loaded');
   const family=await p.getByTestId('travel-scene').getByText(lesson.dialogue[0].ru,{exact:true}).evaluate(n=>getComputedStyle(n).fontFamily);assert.ok(!/Times/i.test(family),family);
   if(lesson.number===1){await tap('لمس ورودی مترو');await see('метро');await tap('نمایش نوبت 1');}
   await shot(`lesson-${lesson.number}-watch`);
   await tap('معنی پیام 1');await see(lesson.dialogue[0].fa);
   await tap(`یادگیری عبارت: ${lesson.words[0].ru}`);await see(lesson.words[0].fa);await tap('جزئیات عبارت انتخابی');await see('یک نگاه نزدیک‌تر');await shot(`lesson-${lesson.number}-drawer`);await tap('بستن راهنما');
   await tap('حالا با هم تمرین کنیم');await see('این بار، تو همراهی کن.');
   for(let i=0;i<3;i++){
    const t=lesson.guide[i],next=i<2?'تمرین بعدی':'حالا نوبت توست';
    assert.equal(await p.getByRole('button',{name:next,exact:true}).isDisabled(),true);
    if(t.kind==='build'){
     await tap(`قطعه: ${t.options[0]}`);await tap('بررسی عبارت');await see('هنوز نه؛ یک بار دیگر امتحان کن.');
     await tap('پاک‌کردن چیدمان');for(const index of t.solution??[1,0])await tap(`قطعه: ${t.options[index]}`);await tap('بررسی عبارت');
    }else{
     await p.getByRole('radio',{name:t.options[(t.correct+1)%t.options.length],exact:true}).click();await see('هنوز نه؛ یک بار دیگر امتحان کن.');
     if(t.audio){await tap('دیدن متن نمونه');await see(t.audio);await tap('بستن راهنما');}
     await p.getByRole('radio',{name:t.options[t.correct],exact:true}).click();
    }
    await see('درست انتخاب کردی.');
    if(i===0)await shot(`lesson-${lesson.number}-guided`);
    if(i===1){await p.reload({waitUntil:'networkidle'});await see('درست انتخاب کردی.');assert.equal(await p.evaluate(id=>JSON.parse(localStorage.getItem('milo:russian-travel:v1')).lessons[id].experience.task,lesson.id),i);}
    await tap(next);
   }
   await see('حالا تو مسافری.');await shot(`lesson-${lesson.number}-challenge`);
   await p.getByText('بعد از نمونه، میکروفن خودکار روشن می‌شود؛ بار اول اجازهٔ دستگاه لازم است. تشخیص گفتار، تأیید تخصصی تلفظ نیست.',{exact:true}).waitFor();await tap('پاسخ با انتخاب');
   await p.getByRole('radio',{name:lesson.challenge.options[(lesson.challenge.correct+1)%lesson.challenge.options.length],exact:true}).click();assert.equal(await p.getByRole('button',{name:'دریافت کارت همراه',exact:true}).isDisabled(),true);
   await p.getByRole('radio',{name:lesson.challenge.options[lesson.challenge.correct],exact:true}).click();await see('پاسخ مناسب را انتخاب کردی.');await see('ارتباط برقرار شد');assert.ok(await p.getByTestId('travel-scene').getByText(lesson.challenge.target,{exact:true}).count());await shot(`lesson-${lesson.number}-response`);await tap('دریافت کارت همراه');await see('این کارت، همراه توست.');await shot(`lesson-${lesson.number}-card`);
   const saved=await p.evaluate(id=>JSON.parse(localStorage.getItem('milo:russian-travel:v1')).lessons[id],lesson.id);
   assert.equal(saved.reviews,1);assert.equal(saved.experience.response,'choice');assert.equal(saved.experience.score,undefined);assert.equal(saved.experience.phase,3);
   await p.reload({waitUntil:'networkidle'});await see('این کارت، همراه توست.');
   await tap(lesson.number<api.TRAVEL_EXPERIENCES.length?'تجربهٔ بعدی':'بازگشت به فهرست درس‌ها');
  }
  capture=true;await see('سفر از یک گفت‌وگو شروع می‌شود.');await see('۶۳ از ۶۳ درس تکمیل شده');
  for(const w of [320,390,1280]){await p.setViewportSize({width:w,height:900});await widthCheck();if(w===1280)await shot('home-desktop');}
  await p.setViewportSize({width:320,height:800});await tap('بازکردن تجربه: مؤدبانه شروع کن');await see('این کارت، همراه توست.');await widthCheck();await tap('تمرین دوبارهٔ این تجربه');await see(api.TRAVEL_EXPERIENCES[2].scene);await widthCheck();await shot('lesson-3-small-mobile');
  await p.goto(`${base}/lang`,{waitUntil:'networkidle'});await p.getByRole('button',{name:'شروع اولین درس انگلیسی',exact:true}).waitFor();
  assert.equal(await p.evaluate(()=>localStorage.getItem('ru:experience-sentinel')),'keep');assert.equal(await p.evaluate(()=>localStorage.getItem('english:experience-sentinel')),'keep');assert.deepEqual(errors,[]);
  const report={result:'PASS',lessons:api.TRAVEL_EXPERIENCES.length,chapters:10,flow:'illustrated scene → guided participation → traveller response in scene → companion card',checks:['illustration loads in real browser','local sans-serif typography, no Times New Roman','interactive metro landmark','correct response appears inside scene bubble','all 63 lessons and chapter 1–10 topics retain authored vocabulary','tap-to-reveal dialogue translations','real bottom-sheet help','wrong answers gate progress and retry','token building','text fallback clearly labelled','task and feedback resume after refresh','choice-only final response never creates speech score','each lesson completion once','continuous navigation across all 63 lessons','restart preserves prior completion/schedule','320/390/1280px document widths','English home unaffected','no uncaught page errors','unrelated localStorage sentinel preserved'],screenshots:'.cache/travel-experience',audibleTTSVerified:false,speechRecognitionVerified:false,physicalDeviceVerified:false};
  fs.writeFileSync('reports/russian-travel/experience-browser-tests.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
