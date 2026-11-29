const fs=require('node:fs'),assert=require('node:assert/strict'),esbuild=require('esbuild'),React=require('react');
const {create,act}=require('react-test-renderer');globalThis.IS_REACT_ACT_ENVIRONMENT=true;
(async()=>{
 const built=await esbuild.build({stdin:{contents:"export {LocalizedText,LocalizedTextInput} from './components/LocalizedText'; export {TravelTypography} from './features/russianTravel/TravelTypography'; export {DisplayTypographyContext} from '@/components/FitScrollView';",resolveDir:process.cwd()},bundle:true,platform:'node',format:'cjs',write:false,external:['react'],plugins:[{name:'native-text-boundaries',setup(b){
  b.onResolve({filter:/^(react-native|@\/components\/FitScrollView|@\/lib\/theme)$/},a=>({path:a.path,namespace:'stub'}));
  b.onLoad({filter:/.*/,namespace:'stub'},a=>({contents:a.path==='react-native'?"export const Platform={OS:'web'}; export const Text='NativeText',TextInput='NativeTextInput';export const StyleSheet={flatten:s=>Object.assign({},...[s].flat(Infinity).filter(Boolean))};":a.path==='@/lib/theme'?"export const Typography={latinFontFamily:'Times New Roman'};":"import React from 'react'; export const TextScaleContext=React.createContext(1); export const DisplayTypographyContext=React.createContext({fontPreset:'app',scale:1});"}));
 }}]});
 const m={exports:{}};new Function('module','exports','require',built.outputFiles[0].text)(m,m.exports,require);const a=m.exports;
 let view,checks=0;const flat=s=>Object.assign({},...[s].flat(Infinity).filter(Boolean));
 const text=(content,extra={})=>React.createElement(a.LocalizedText,{style:{fontSize:23,fontWeight:'700'},...extra},content);
 const render=async child=>{await act(async()=>{if(view)view.update(child);else view=create(child);});};
 try{
  await render(text('سلام'));assert.equal(flat(view.root.findByType('NativeText').props.style).fontFamily,'Beiruti-Bold');checks++;
  await render(text('Русский'));assert.equal(flat(view.root.findByType('NativeText').props.style).fontWeight,'700');checks++;
  for(const [content,family] of [['سلام','Beiruti-Bold'],['Русский','Inter-Bold'],['۱۲۳','Beiruti-Bold'],['12:30','Inter-Bold']]){
   await render(React.createElement(a.TravelTypography,null,text(content)));
   const s=flat(view.root.findByType('NativeText').props.style);assert.equal(s.fontFamily,family);assert.equal(s.fontWeight,'400');assert.equal(s.fontSize,20.7);checks+=3;
  }
  await render(React.createElement(a.TravelTypography,null,text('فارسی و Русский در سفر')));
  const spans=view.root.findAllByType('NativeText');assert.ok(spans.length>1);for(const n of spans){assert.equal(flat(n.props.style).fontWeight,'400');assert.match(flat(n.props.style).fontFamily,/Bold/);}checks+=spans.length;
  await render(React.createElement(a.TravelTypography,null,text('راهنما',{style:{fontSize:11}})));assert.equal(flat(view.root.findByType('NativeText').props.style).fontSize,12);checks++;
  await render(React.createElement(a.DisplayTypographyContext.Provider,{value:{fontPreset:'modern',scale:1.4}},React.createElement(a.TravelTypography,null,text('سلام'))));const scaled=flat(view.root.findByType('NativeText').props.style);assert.equal(scaled.fontFamily,'Beiruti-Bold');assert.equal(scaled.fontSize,29);checks+=2;
  await render(React.createElement(a.TravelTypography,null,React.createElement(a.TravelTypography,null,text('سلام'))));assert.equal(flat(view.root.findByType('NativeText').props.style).fontSize,20.7);checks++;
  await render(React.createElement(a.TravelTypography,null,React.createElement(a.LocalizedTextInput,{value:'جست‌وجو',style:{fontSize:16,fontWeight:'700'}})));const input=flat(view.root.findByType('NativeTextInput').props.style);assert.equal(input.fontFamily,'Beiruti-Bold');assert.equal(input.fontWeight,'400');assert.equal(input.fontSize,14.4);checks+=3;
  await render(text('سلام'));assert.equal(flat(view.root.findByType('NativeText').props.style).fontFamily,'Beiruti-Bold');checks++;
  await render(React.createElement(a.TravelTypography,null,text('Русский',{style:{fontSize:23,textAlign:'center'}})));assert.equal(flat(view.root.findByType('NativeText').props.style).textAlign,'center');checks++;
  await render(text('Русский'));assert.equal(flat(view.root.findByType('NativeText').props.style).fontFamily,'Times New Roman');checks++;
  const root=fs.readFileSync('app/_layout.tsx','utf8');assert.ok(root.includes("'Inter-Bold': Inter_700Bold"));checks++;
  const route=fs.readFileSync('features/russianTravel/TravelScreen.tsx','utf8');assert.ok(route.includes('<TravelTypography><TravelCanvas><TravelWorkspace/></TravelCanvas></TravelTypography>'));checks++;
  const result={result:'PASS',checks,scope:'real text/input components and subtree provider; default course typography unchanged; bundled bold 700 mixed-script faces with native weight 400 (no synthetic doubling); smaller travel text with 12px minimum and preserved user scale',persianFont:'Beiruti-Bold',cyrillicFont:'Inter-Bold',fontOutlineWeight:700,nativeFontWeight:400,exampleSentenceSize:20.7};fs.writeFileSync('reports/russian-travel/typography-tests.json',JSON.stringify(result,null,2)+'\n');console.log(`PASS: ${checks} scoped travel typography checks.`);
 }finally{if(view)await act(async()=>view.unmount());}
})().catch(e=>{console.error(e);process.exitCode=1;});
