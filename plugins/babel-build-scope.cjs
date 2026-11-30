// Strip inactive LANGUAGE DATA at compile time. This is deliberately limited to
// authored content tables, never profile/history objects or arbitrary app logic.
const path = require('node:path');
const {ROOT,policy} = require('../scripts/build-scope.cjs');
module.exports = function(api) {
  api.cache.using(() => policy().signature);
  const {types:t}=api;
  const p=policy();
  const active=new Set(p.languages);
  const prefixes={ENGLISH:'en',RUSSIAN:'ru',TURKISH:'tr',GERMAN:'de',FRENCH:'fr',SPANISH:'es',ARABIC:'ar',IRAQI:'iq',EN:'en',RU:'ru',TR:'tr',DE:'de',FR:'fr',ES:'es',AR:'ar',IQ:'iq'};
  function filename(state){return path.relative(ROOT,state.filename||state.file.opts.filename||'').replaceAll('\\','/');}
  const emptyFor = node => {
    while(t.isTSAsExpression(node)||t.isTSSatisfiesExpression(node))node=node.expression;
    return t.isArrayExpression(node)?t.arrayExpression([]):t.objectExpression([]);
  };
  return {name:'milo-distribution-data',visitor:{
    Program(program,state){
      const file=filename(state);
      if(file==='lib/dialogues/enRuOverrides.ts'&&!active.has('ru')) {
        for(const child of program.get('body')) if(child.isImportDeclaration()&&/russian/.test(child.node.source.value))child.remove();
      }
    },
    VariableDeclarator(node,state){
      const file=filename(state);
      if(!['lib/turnConversation.ts','lib/languages/wordLabCore.ts','lib/languages/starterPersianBridge.ts'].includes(file))return;
      if(!t.isIdentifier(node.node.id)||!node.node.init)return;
      const lang=prefixes[node.node.id.name.split('_')[0]];
      if(lang&&!active.has(lang))node.node.init=emptyFor(node.node.init);
    },
    ObjectProperty(node,state){
      const file=filename(state);
      const key=node.node.computed?null:t.isIdentifier(node.node.key)?node.node.key.name:node.node.key.value;
      const contentTable=['lib/languages/pronunciationCourse.ts','lib/content/labLessons.generated.ts','lib/languages/wordLabCore.ts'].includes(file);
      if(contentTable&&typeof key==='string'&&['en','ru','tr','de','fr','es','ar','iq'].includes(key)&&!active.has(key)) {
        // Keep the table's shape so shared callers get an empty collection.
        node.node.value=t.arrayExpression([]);
      }
      if(file.startsWith('lib/dialogues/')&&typeof key==='string') {
        const lang=/^(ru|tr|de|fr|es|ar)-/.exec(key)?.[1]||'en';
        if(!active.has(lang))node.remove();
      }
    },
    SpreadElement(node,state){
      if(filename(state)==='lib/dialogues/enRuOverrides.ts'&&!active.has('ru'))node.remove();
    },
  }};
};
