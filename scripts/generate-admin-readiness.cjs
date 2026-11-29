#!/usr/bin/env node
// Compute the SAME readiness/gap report from authoring sources at build time.
// No network or user storage. The admin runtime ships only this report.
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const esbuild=require('esbuild');
const {ROOT}=require('./build-scope.cjs');
(async()=>{
  const dir=path.join(ROOT,'.milo-build');fs.mkdirSync(dir,{recursive:true});
  const out=path.join(dir,'readiness-authoring.cjs');
  const built=await esbuild.build({
    stdin:{contents:"export * from './lib/content/allCourses';",resolveDir:ROOT},
    bundle:true,platform:'node',format:'cjs',write:false,metafile:true,
    plugins:[{name:'read-only-authoring',setup(b){
      b.onResolve({filter:/createCourseProgressStore$/},()=>({path:'progress',namespace:'authoring'}));
      b.onResolve({filter:/starterSessions$/},()=>({path:'sessions',namespace:'authoring'}));
      b.onResolve({filter:/^react-native$/},()=>({path:'platform',namespace:'authoring'}));
      b.onResolve({filter:/^@react-native-async-storage\/async-storage$/},()=>({path:'storage',namespace:'authoring'}));
      b.onLoad({filter:/.*/,namespace:'authoring'},({path:p})=>({contents:p==='progress'?'export const createCourseProgressStore=()=>({});':p==='sessions'?'export const createStarterSessions=()=>({});':p==='platform'?'export const Platform={OS:"android"};':'export default {getItem:()=>{throw Error("Authoring must never read user data")}};',loader:'js'}));
    }}],
  });
  fs.writeFileSync(out,built.outputFiles[0].contents);
  const app=require(out);
  const snapshot={names:app.COURSE_NAMES_FA,courses:app.allCourseReadiness()};
  const content=JSON.stringify(snapshot);
  fs.writeFileSync(path.join(dir,'admin-readiness.json'),content+'\n');
  const inputs=Object.keys(built.metafile.inputs).filter(f=>!f.startsWith('authoring:')&&fs.existsSync(path.join(ROOT,f)));
  const digest=crypto.createHash('sha256');for(const f of inputs.sort())digest.update(f).update(fs.readFileSync(path.join(ROOT,f)));
  fs.writeFileSync(path.join(dir,'admin-readiness-provenance.json'),JSON.stringify({authoringSha256:digest.digest('hex'),languages:Object.keys(snapshot.courses),reportSha256:crypto.createHash('sha256').update(content+'\n').digest('hex'),bytes:Buffer.byteLength(content+'\n')},null,2)+'\n');
  console.log('Admin readiness: computed offline from current authoring sources; no learner lessons shipped.');
})().catch(e=>{console.error(e);process.exitCode=1;});
