const esbuild = require('esbuild');
module.exports = function loadTravel() {
  const built = esbuild.buildSync({ stdin: { contents: "export * from './lib/russianTravel/linear'; export * from './lib/russianTravel/experience'; export * from './lib/russianTravel/content'; export * from './lib/russianTravel/missions'; export * from './lib/russianTravel/pilot'; export * from './lib/russianTravel/englishTemplate'; export * from './lib/russianTravel/state'; export * from './lib/russianTravel/pageLinks';", resolveDir: process.cwd() }, bundle: true, platform: 'node', format: 'cjs', write: false });
  const module = { exports: {} };
  new Function('module', 'exports', 'require', built.outputFiles[0].text)(module, module.exports, require);
  return module.exports;
};
