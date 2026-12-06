#!/usr/bin/env node
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const esbuild = require('esbuild');
const babel = require('@babel/core');
const {ROOT, ALL, policy, prepare, routeAllowed} = require('./build-scope.cjs');

async function verify(scope, admin = false) {
  const env = {EXPO_PUBLIC_LANGUAGE_SCOPE: scope, EXPO_PUBLIC_MILO_ADMIN_APP: String(admin), MILO_ADMIN_APP: String(admin), EXPO_PUBLIC_RUSSIAN_ONLY: 'false'};
  const p = policy(env), scoped = prepare(p);
  assert.equal(routeAllowed('admin/index.tsx', p), admin);
  assert.equal(routeAllowed('learn/ru/travel/index.tsx', p), !admin && p.languages.includes('ru'));
  const definitions = Object.fromEntries(Object.entries(env).map(([k,v])=>['process.env.'+k,JSON.stringify(v)]));
  // Real services, catalogs and cold storage initialization: no UI mock can hide
  // an eager inactive-catalog access. Device storage and sync are the only mocks.
  const built = await esbuild.build({
    stdin:{contents:`export * from './lib/sharedLevel'; export * from './lib/courseSnapshot'; export * from './lib/levelRestart';`,resolveDir:ROOT},
    bundle:true,write:false,platform:'node',format:'cjs',define:definitions,
    plugins:[{name:'distribution',setup(b){
      b.onResolve({filter:/.*/}, async args=>{
        if(args.pluginData?.resolved)return;
        if(/personalLearningSync$/.test(args.path))return {path:'sync',namespace:'device'};
        if(args.path==='react-native')return {path:'platform',namespace:'device'};
        if(args.path==='@react-native-async-storage/async-storage')return {path:'storage',namespace:'device'};
        if(/supabase$/.test(args.path))return {path:'backend',namespace:'device'};
        const result=await b.resolve(args.path,{resolveDir:args.resolveDir,kind:args.kind,pluginData:{resolved:true}});
        if(result.errors.length)return {errors:result.errors};
        return {path:scoped.replacement(result.path)||result.path};
      });
      b.onLoad({filter:/.*/,namespace:'device'},a=>({contents:{
        sync:'export const schedulePersonalLearningSync=()=>{};',
        platform:'export const Platform={OS:"android"};',
        backend:'export const supabase=null;',
        storage:'export default {getItem:async()=>null,setItem:async()=>{throw Error("Unexpected storage write")},removeItem:async()=>{throw Error("Unexpected storage removal")}};',
      }[a.path]}));
    }}],
  });
  // The shipped APK is checked for curriculum markers after the build. Reach
  // the same verdict here, before a 20-minute build: shared conversation code
  // must not drag an excluded course corpus into the bundle. Iraqi sentence ids
  // end in «prea1-01-s1», so a leaked Iraqi catalogue also looks like English.
  const bundleText=built.outputFiles[0].text;
  const markers={en:'prea1-01-s1',ru:'ru-a1-introducing-yourself',tr:'tr1-009',de:'de-a1-greetings-s1',fr:'fr-a1-greetings-s1',es:'es-a1-greetings-s1',ar:'ar-p1-01-s1'};
  for(const [lang,marker] of Object.entries(markers)){
    const allowed=admin?false:p.languages.includes(lang);
    if(!allowed)assert.equal(bundleText.includes(marker),false,`${p.signature}: excluded ${lang} curriculum reached the shared graph (${marker})`);
  }
  const mod={exports:{}};
  new Function('module','exports',built.outputFiles[0].text)(mod,mod.exports);
  const api=mod.exports;
  const completed=await api.myAllCompletedLevels();
  for(const l of ALL){
    if(!p.languages.includes(l)) {
      if(l!=='ar')assert.deepEqual(completed[l],[]);
      assert.equal(api.findSharedLesson(l+'-not-included'),null);
      await assert.rejects(()=>api.loadCourseSnapshot(l),/not included/);
      await assert.rejects(()=>api.prepareLevelRestart(l==='en'?'/course/lesson':`/learn/${l}/lesson`,'not-included'),/not included/);
    } else {
      const snapshot=await api.loadCourseSnapshot(l);
      assert.ok(snapshot.lessons.length>0,l+': active lessons retained');
      assert.ok(snapshot.current,l+': cold start resolves a real lesson');
    }
  }
  // Babel strips authored language rows, not history/profile-shaped objects.
  const saved={...process.env};
  Object.assign(process.env,env);
  const transformed=babel.transformSync('export const rows={en:["KEEP_EN"],ru:["KEEP_RU"],de:["KEEP_DE"]};',{
    filename:path.join(ROOT,'lib/languages/pronunciationCourse.ts'),configFile:false,babelrc:false,plugins:[require('../plugins/babel-build-scope.cjs')],
  }).code;
  for(const l of ['en','ru','de'])assert.equal(transformed.includes('KEEP_'+l.toUpperCase()),p.languages.includes(l));
  for(const k of Object.keys(env)){if(saved[k]===undefined)delete process.env[k];else process.env[k]=saved[k];}
  console.log(`PASS scope ${p.signature}: real services initialize; active lessons resolve; excluded reads/resets rejected without storage writes.`);
}
(async()=>{
  assert.throws(()=>policy({EXPO_PUBLIC_LANGUAGE_SCOPE:'xx'}),/Invalid/);
  for(const file of ['lib/useRealAgent.ts','lib/pairing.ts','lib/storage.ts','lib/types.ts','app/permissions.tsx'])assert.equal(fs.existsSync(path.join(ROOT,file)),false,file);
  const pkg=require('../package.json');
  for(const dep of ['expo-location','expo-battery','expo-network'])assert.equal(pkg.dependencies[dep],undefined);
  for(const scope of ['en','en,ru','en,fr,tr,es,de,ar','en,ru,tr,de,fr,es,ar,iq'])await verify(scope);
  await verify('en,tr',true);
})().catch(error=>{console.error(error);process.exitCode=1;});
