// Entry/reference regression; interactive three-lesson flow is exercised separately.
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const deps=process.env.TRAVEL_BROWSER_DEPS||path.resolve(__dirname,'../.cache/travel-browser/node_modules');
const base=process.env.TRAVEL_PREVIEW_URL||'http://localhost:8096';
(async()=>{
 const {chromium}=require(path.join(deps,'playwright-core'));
 const {default:helper}=await import(pathToFileURL(path.join(deps,'@sparticuz/chromium/build/index.js')).href);
 const browser=await chromium.launch({executablePath:await helper.executablePath(),args:helper.args,headless:true});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
  const click=name=>page.getByRole('button',{name,exact:true}).click();
  const see=text=>page.getByText(text,{exact:true}).and(page.locator(':visible')).first().waitFor();
  await page.goto(`${base}/learn/ru/travel`,{waitUntil:'networkidle'});await see('سفر از یک گفت‌وگو شروع می‌شود.');
  await page.evaluate(()=>localStorage.setItem('ru:untouched-sentinel','keep'));
  await click('همراه سفر؛ عبارت‌های فوری');await click('عبارت فوری: درخواست پزشک');await see('Мне нужен врач.');
  const search=page.getByRole('textbox',{name:'جست‌وجوی فارسی یا روسی در سفر'});
  await click('همهٔ موضوع‌ها');await search.fill('тринадцать');await see('тринадцать');
  assert.equal(await page.evaluate(()=>localStorage.getItem('milo:russian-travel:v1')),null,'reference creates no learner progress');
  assert.equal(await page.evaluate(()=>localStorage.getItem('ru:untouched-sentinel')),'keep');
  await page.goto(`${base}/learn/ru/travel?id=rt-border`,{waitUntil:'networkidle'});await see('ورود و کنترل مدارک');await click('حالا با هم تمرین کنیم');await see('این بار، تو همراهی کن.');
  await page.goto(`${base}/learn/ru`,{waitUntil:'networkidle'});await click('روسی در سفر؛ آموزش و مرجع مستقل');await see('سفر از یک گفت‌وگو شروع می‌شود.');
  await page.setViewportSize({width:1280,height:900});const width=await page.evaluate(()=>({client:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));assert.ok(width.scroll<=width.client+1);assert.deepEqual(errors,[]);
  const report={browser:'Headless Chromium',result:'PASS',checks:['travel main entry','unlocked doctor reference','Cyrillic search','reference does not create progress','unrelated storage preserved','lesson 4 uses new scene-led flow','original Russian home entry navigates to travel','no document overflow','no uncaught page errors'],audibleTTSVerified:false,nativeDeviceVerified:false};
  fs.writeFileSync('reports/russian-travel/browser-smoke-tests.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
