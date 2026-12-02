const path=require('path');const {buildSync}=require('esbuild');
const root=path.resolve(__dirname,'..');
function load(entry,name){const b=buildSync({entryPoints:[path.join(root,entry)],bundle:true,format:'cjs',platform:'node',write:false,logLevel:'silent'});const m={exports:{}};new Function('module','exports','require',b.outputFiles[0].text)(m,m.exports,()=>({}));return m.exports[name];}
const ls=load('lib/iraqi/a2.ts','IRAQI_A2_LESSONS');
const strip=s=>s.replace(/[\u064b-\u065f\u0670]/g,'');
for(const l of ls){
  const bank=new Map(l.sentences.map(s=>[strip(s.ar), s.pronunciation]));
  for(const d of l.dialogue) console.log([l.order, ('KEEP'+(bank.get(strip(d.ar))?'':'TODO')), d.ar, '||', d.fa, '||', bank.get(strip(d.ar))||''].join('\t'));
}
