const esbuild=require('esbuild');
module.exports=function loadBook(){
 const built=esbuild.buildSync({stdin:{contents:"export * from './lib/russianTravel/book/manifest';export * from './lib/russianTravel/book/types';export * from './lib/russianTravel/book/content';export * from './lib/russianTravel/book/state';",resolveDir:process.cwd()},bundle:true,platform:'node',format:'cjs',write:false});
 const m={exports:{}};new Function('module','exports','require',built.outputFiles[0].text)(m,m.exports,require);return m.exports;
};
