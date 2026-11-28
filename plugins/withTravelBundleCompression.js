const {withAppBuildGradle}=require('@expo/config-plugins');

// Keep the original book images sharp and both phone ABIs. RN supports deflating
// its bundle instead of memory-mapping it directly. This trades a little startup
// work for a smaller download, and changes no content or signing/application ID.
function patch(contents){
  if(/enableBundleCompression\s*=/.test(contents))return contents.replace(/enableBundleCompression\s*=\s*[^\n]+/, 'enableBundleCompression = true');
  if(!/react\s*\{/.test(contents))throw Error('[withTravelBundleCompression] Missing React Gradle block');
  return contents.replace(/react\s*\{/, '$&\n    enableBundleCompression = true');
}
module.exports=function withTravelBundleCompression(config){
  const scope=(process.env.EXPO_PUBLIC_LANGUAGE_SCOPE||'').split(',').map(s=>s.trim());
  if(!scope.includes('ru')||process.env.EXPO_PUBLIC_MILO_ADMIN_APP==='true'||process.env.MILO_ADMIN_APP==='true')return config;
  return withAppBuildGradle(config,cfg=>{
    cfg.modResults.contents=patch(cfg.modResults.contents);
    console.log('[withTravelBundleCompression] React Native bundle compression enabled');
    return cfg;
  });
};
module.exports.patch=patch;
