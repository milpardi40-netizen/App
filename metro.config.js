const path = require('node:path');
const {getDefaultConfig} = require('expo/metro-config');
const {ROOT,policy,prepare,routeAllowed} = require('./scripts/build-scope.cjs');
const p=policy();
const scoped=prepare(p);
const config=getDefaultConfig(__dirname);
config.cacheVersion=`milo-scope-v1-${p.signature}`;
// Exclude routes from require.context itself, not just from the visible menu.
const fs=require('node:fs');
function routes(dir) {
  return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?routes(path.join(dir,e.name)):[path.join(dir,e.name)]);
}
const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const excluded=routes(path.join(ROOT,'app')).filter(file=>!routeAllowed(path.relative(path.join(ROOT,'app'),file),p));
const previous=config.resolver.blockList;
config.resolver.blockList=[...(Array.isArray(previous)?previous:previous?[previous]:[]),...excluded.map(file=>new RegExp('^'+escape(file)+'$'))];
config.resolver.resolveRequest=(context,moduleName,platform)=>{
  const resolved=context.resolveRequest(context,moduleName,platform);
  if(resolved.type==='sourceFile') {
    const replacement=scoped.replacement(resolved.filePath);
    if(replacement)return {type:'sourceFile',filePath:replacement};
  }
  return resolved;
};
module.exports=config;
