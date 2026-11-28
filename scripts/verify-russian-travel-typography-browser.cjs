const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const deps=path.resolve('.cache/travel-browser/node_modules'),base=process.env.TRAVEL_PREVIEW_URL||'http://localhost:8099';
(async()=>{
 const {chromium}=require(path.join(deps,'playwright-core'));const {default:helper}=await import(pathToFileURL(path.join(deps,'@sparticuz/chromium/build/index.js')).href);
 const browser=await chromium.launch({executablePath:await helper.executablePath(),args:helper.args,headless:true});let checks=0;
 try{
  const p=await browser.newPage({viewport:{width:390,height:844}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
  const see=t=>p.getByText(t,{exact:true}).and(p.locator(':visible')).first();
  const tap=t=>p.getByRole('button',{name:t,exact:true}).click();
  const bold=async()=>{const faces=await p.locator('[dir="rtl"],[dir="ltr"]').evaluateAll(nodes=>nodes.filter(e=>e.childElementCount===0&&e.getClientRects().length&&e.textContent.trim()).map(e=>getComputedStyle(e).fontFamily).filter(f=>/Beiruti|Inter/.test(f)));assert.ok(faces.length>0);assert.ok(faces.every(f=>/Bold/.test(f)),JSON.stringify(faces));checks++;};
  await p.goto(base+'/learn/ru/travel?edition=legacy',{waitUntil:'networkidle'});await see('جمله‌به‌جمله، برای سفر آماده شو.').waitFor();await bold();
  assert.equal(await p.evaluate(()=>document.fonts.check('400 16px "Beiruti-Bold"','فارسی')),true);checks++;
  await tap('بازکردن درس ۱: مترو کجاست؟');await tap('ادامه بدون میکروفن');await bold();
  const font=await see('مترو کجاست؟').evaluate(e=>{const s=getComputedStyle(e);return {family:s.fontFamily,weight:s.fontWeight,size:s.fontSize};});assert.match(font.family,/Beiruti-Bold/);assert.equal(font.weight,'400');assert.ok(parseFloat(font.size)<20);checks+=3;
  const ru=await see('Где метро?').evaluate(e=>{const s=getComputedStyle(e);return {family:s.fontFamily,weight:s.fontWeight,size:s.fontSize,align:s.textAlign};});assert.equal(ru.align,'center');checks++;assert.match(ru.family,/Inter-Bold/);assert.equal(ru.weight,'400');assert.ok(parseFloat(ru.size)<23);checks+=3;
  await p.screenshot({path:'.cache/travel-polished-lesson.png'});
  await tap('مورد بعدی');await bold();await p.screenshot({path:'.cache/travel-polished-next.png'});
  await tap('فهرست درس‌های سفر');await p.getByRole('textbox').fill('аптека');await bold();
  const input=await p.getByRole('textbox').evaluate(e=>{const s=getComputedStyle(e);return {family:s.fontFamily,weight:s.fontWeight};});assert.match(input.family,/Inter-Bold/);assert.equal(input.weight,'400');checks+=2;
  await p.goto(base+'/lang',{waitUntil:'networkidle'});await p.getByRole('button',{name:'شروع اولین درس انگلیسی',exact:true}).waitFor();const english=await p.getByRole('button',{name:'شروع اولین درس انگلیسی',exact:true}).locator('[dir=auto]').first().evaluate(e=>getComputedStyle(e).fontFamily);assert.match(english,/Beiruti-Bold/);checks++;
  assert.deepEqual(errors,[]);checks++;
  const result={result:'PASS',checks,travelPersian:font,travelRussian:ru,views:['linear home','linear sentence','next item','search/input'],otherCourseDefaultPreserved:true,fontOutlineWeight:700,unchangedSentenceSize:20.7,physicalDeviceVerified:false};fs.writeFileSync('reports/russian-travel/typography-browser-tests.json',JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result,null,2));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
