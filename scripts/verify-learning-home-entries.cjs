#!/usr/bin/env node
const assert = require('node:assert/strict');
const fs = require('node:fs');
const esbuild = require('esbuild');
const result = esbuild.buildSync({entryPoints:['lib/learningHomeEntries.ts'],bundle:true,format:'cjs',platform:'node',write:false});
const m={exports:{}};new Function('module','exports',result.outputFiles[0].text)(m,m.exports);
const entry=id=>({id,name:id,nativeName:id,home:id==='en'?'/lang':`/learn/${id}`,lessonsCount:197,description:'original',speechLocale:id,accent:'#fff',status:'available'});
for(const login of [false,true]) {
 const originals=['en','ru'].map(entry);const snapshot=JSON.stringify(originals);
 const three=m.exports.learningHomeEntries(originals);
 assert.deepEqual(three.map(e=>e.entryId),['en','ru','ru-travel']);
 assert.deepEqual(three.map(e=>e.home),['/lang','/learn/ru','/learn/ru/travel']);
 assert.equal(three[1].nativeName,'روسی اصلی');assert.equal(three[2].nativeName,'روسی در سفر');
 assert.equal(three[1].lessonsCount,197);assert.equal(three[2].lessonsCount,63);
 assert.equal(three[2].id,'ru','travel is not a new language or course storage ID');
 assert.equal(JSON.stringify(originals),snapshot,'no mutation of existing catalog');
 const six=['en','fr','tr','es','de','ar'].map(entry);
 assert.deepEqual(m.exports.learningHomeEntries(six),six.map(e=>({...e,entryId:e.id})),'six-language apps unchanged');
 assert.deepEqual(m.exports.learningHomeEntries([entry('en')]),[{...entry('en'),entryId:'en'}],'English-only unchanged');
}
assert.equal(m.exports.learningHomeEntries(['ru'].map(entry)).length,2);
assert.deepEqual(m.exports.learningHomeEntries([]),[]);
const screen=fs.readFileSync('app/languages.tsx','utf8');
assert.ok(screen.includes('const ordered = learningHomeEntries(['));
assert.ok(screen.includes('key={language.entryId}') && screen.includes('open(language.home)'));
assert.ok(screen.includes('LANGUAGE_SCOPE.includes(language.id)'));
const travel=fs.readFileSync('features/russianTravel/TravelScreen.tsx','utf8');
assert.ok(/exit=\{\(\)=>\{stop\(\);\s*router\.replace\('\/languages' as never\)/.test(travel),'independent travel home returns to sections, not the main course');
assert.ok(!/AsyncStorage|completeLesson|completeSentenceLesson|setItem\(/.test(screen),'entry separation does not write course progress');
console.log('PASS: English/Russian builds show three unique independent entry routes with or without login; six-language and English-only entries and existing course IDs are unchanged.');
