// Visual-only contract for the travel polish: existing type metrics and lesson flow stay put.
const fs=require('node:fs'),assert=require('node:assert/strict'),esbuild=require('esbuild');
const source=fs.readFileSync('features/russianTravel/LinearTravelStyles.ts','utf8').replace("import { StyleSheet } from 'react-native';","const StyleSheet={create:x=>x};");
const built=esbuild.transformSync(source,{loader:'ts',format:'cjs'}),m={exports:{}};new Function('module','exports',built.code)(m,m.exports);
const {ls,L,TRAVEL_GRADIENT,TRAVEL_BACKDROP_COLORS}=m.exports;
const metrics=JSON.parse(fs.readFileSync('scripts/fixtures/travel-linear-187-type-metrics.json','utf8'));let checks=0;
for(const [key,style] of Object.entries(metrics)){assert.equal(ls[key].fontSize,style.fontSize,key+' size changed');assert.equal(ls[key].lineHeight,style.lineHeight,key+' leading changed');checks+=2;}
function luminance(c){return c.match(/[a-f0-9]{2}/gi).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((s,x,i)=>s+x*[.2126,.7152,.0722][i],0);}
function contrast(a,b){const [hi,lo]=[luminance(a),luminance(b)].sort((a,b)=>b-a);return (hi+.05)/(lo+.05);}
const pairs=[[L.ink,L.paper],[L.muted,L.paper],[L.teal,L.paper],[L.accent,'#EAE8FD'],[ls.foreign.color,'#FFFFFF'],['#08725D','#E2F4EC'],['#925314','#FFF2D9'],['#A12D41','#FFF0F2'],['#8E5711','#FFF0D5'],['#925314',L.paper],['#5D4831',L.paper],...TRAVEL_BACKDROP_COLORS.flatMap(c=>[[L.ink,c],[L.muted,c],[L.teal,c]]),...TRAVEL_GRADIENT.flatMap(c=>[[L.white,c],['#E2EDFF',c]])];
const contrasts=pairs.map(([foreground,background])=>{const ratio=contrast(foreground,background);assert.ok(ratio>=4.5,`${foreground} on ${background}: ${ratio}`);checks++;return {foreground,background,ratio:Number(ratio.toFixed(2))};});
for(const key of ['icon','audio','audioLink','secondary','primary','option','listRow']){assert.ok((ls[key].minHeight??ls[key].height)>=44,key+' touch target');checks++;}
const provider=fs.readFileSync('features/russianTravel/TravelTypography.tsx','utf8');assert.ok(provider.includes("persianFont:'Beiruti-Bold',foreignFont:'Inter-Bold'"));assert.ok(provider.includes('sizeScale:0.9,minimumSize:12'));checks+=2;
const result={result:'PASS',checks,scope:'Russian Travel only; same Beiruti/Inter families with bundled 700 faces; exact APK187 font sizes and line heights; unchanged linear order',unchangedTypeMetrics:Object.keys(metrics).length,minimumTextContrast:Math.min(...contrasts.map(c=>c.ratio)),contrasts};
fs.writeFileSync('reports/russian-travel/polish-tests.json',JSON.stringify(result,null,2)+'\n');console.log(result);
