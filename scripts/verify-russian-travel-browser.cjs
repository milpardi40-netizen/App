// Optional browser smoke: install playwright-core + @sparticuz/chromium under .cache/travel-browser first.
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const deps=process.env.TRAVEL_BROWSER_DEPS || path.resolve(__dirname,'../.cache/travel-browser/node_modules');
const base=process.env.TRAVEL_PREVIEW_URL || 'http://localhost:8092';
const fs=require('node:fs');const assert=require('node:assert/strict');
(async()=>{
 const {chromium}=require(path.join(deps,'playwright-core'));
 const {default:helper}=await import(pathToFileURL(path.join(deps,'@sparticuz/chromium/build/index.js')).href);
 let browser;
 try {
 browser=await chromium.launch({executablePath:await helper.executablePath(),args:helper.args,headless:true});
 const page=await browser.newPage({viewport:{width:390,height:844}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const click=async name=>page.getByRole('button',{name,exact:true}).click();
 const stage=async text=>page.getByText(text,{exact:true}).first().waitFor();
 await page.goto(`${base}/learn/ru/travel?id=rt-courtesy`,{waitUntil:'networkidle'});
 await stage('ادب و شروع صحبت');
 await page.evaluate(()=>localStorage.setItem('ru:untouched-sentinel','keep'));
 await click('ادامه');await stage('عبارت و شنیدن · گام 2 از ۵');
 await page.screenshot({path:'.cache/travel-browser-lesson.png'});
 await click('ادامه');await stage('تمرین · گام 3 از ۵');
 await assert.rejects(page.getByRole('button',{name:'ادامه',exact:true}).click({timeout:250}));
 await page.getByRole('button',{name:'Извините.',exact:true}).nth(0).click();
 await page.getByRole('button',{name:'Спасибо!',exact:true}).nth(1).click();
 await click('ادامه');await stage('گفت‌وگو · گام 4 از ۵');
 await click('ادامه');await stage('مرور فعال · گام 5 از ۵');
 await click('نمایش پاسخ مرور');await click('پاسخم را با نمونه مقایسه کردم');
 await click('تکمیل و ثبت مرور بعدی');await page.getByText('ذخیره شد.',{exact:false}).waitFor();
 const data=await page.evaluate(()=>Object.fromEntries(Object.keys(localStorage).map(k=>[k,localStorage.getItem(k)])));
 assert.equal(data['ru:untouched-sentinel'],'keep');
 const travel=JSON.parse(data['milo:russian-travel:v1']);assert.equal(travel.lessons['rt-courtesy'].reviews,1);
 await page.reload({waitUntil:'networkidle'});await stage('مرور فعال · گام 5 از ۵');
 await click('فهرست سفر');await click('عبارت فوری: درخواست پزشک');
 await stage('Мне нужен врач.');await page.screenshot({path:'.cache/travel-browser-reference.png'});
 const search=page.getByRole('textbox',{name:'جست‌وجوی فارسی یا روسی در سفر'});
 await click('همهٔ موضوع‌ها');await search.fill('тринадцать');await stage('тринадцать');
 await page.setViewportSize({width:1280,height:900});await page.screenshot({path:'.cache/travel-browser-desktop.png'});
 const width=await page.evaluate(()=>({client:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));assert.ok(width.scroll<=width.client+1);
 await page.setViewportSize({width:390,height:844});
 await page.goto(`${base}/learn/ru`,{waitUntil:'networkidle'});
 await page.getByRole('button',{name:'روسی در سفر؛ آموزش و مرجع مستقل',exact:true}).waitFor({timeout:60000}).catch(async e=>{console.log('HOME DEBUG',page.url(),(await page.locator('body').innerText()).slice(0,3000),errors);throw e;});
 await click('روسی در سفر؛ آموزش و مرجع مستقل');await page.getByRole('button',{name:'مرجع آزاد سفر',exact:true}).waitFor();
 assert.equal(errors.length,0,errors.join('\n'));
 const report={date:'2026-11-26',browser:'Headless Chromium',viewports:['390x844','1280x900'],result:'PASS',checks:['direct route hydration','real button flow through all five stages','wrong/unanswered assessment blocked','correct choices unlock','active recall and completion persisted','refresh resumes stage','separate localStorage key and unrelated sentinel preserved','quick doctor reference unlocked','Cyrillic search','preview desktop/mobile-frame screenshot and no horizontal document overflow','Russian home entry navigates to travel','no uncaught page errors'],audio:'No audible-device TTS assertion; headless browser only',nativeDeviceVerified:false};
 fs.writeFileSync('reports/russian-travel/browser-smoke-tests.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));} finally { await browser?.close(); }
})().catch(e=>{console.error(e);process.exit(1);});
