import { TRAVEL_LESSONS, TRAVEL_SECTIONS, type TravelLesson, type TravelPhrase } from './content';
import { missionLessonOrder } from './missions';
import { travelPilotFor } from './pilot';

export type LinearItemKind = 'word'|'phrase'|'sentence'|'usage'|'check';
export type LinearTravelItem = { id:string;kind:LinearItemKind;ru:string;fa:string;sourceRefs:string[];parts:TravelPhrase[];options?:TravelPhrase[];correct?:number;
 /** Optional source-book presentation; absent in the shipped authored course. */
 speechText?:string;listenOnly?:boolean;annotation?:string;sourceLabel?:string;originalText?:string;
};
export type LinearTravelLesson = {id:string;number:number;title:string;section:number;chapter:string;situation:string;items:LinearTravelItem[]};
export const LINEAR_KIND_LABEL:Record<LinearItemKind,string>={word:'واژه',phrase:'عبارت',sentence:'جمله',usage:'نکتهٔ کاربردی',check:'یادآوری'};
const normalized=(s:string)=>s.toLocaleLowerCase('ru').replace(/[^\p{L}\p{N}\s]/gu,' ').replace(/\s+/g,' ').trim();
const kindFor=(ru:string):LinearItemKind=>/\s/.test(ru.trim())?(/[.!?]$/.test(ru)?'sentence':'phrase'):(/[.!?]$/.test(ru)?'phrase':'word');
function buildLesson(source:TravelLesson,number:number):LinearTravelLesson {
 const items:LinearTravelItem[]=[];
 const add=(phrase:TravelPhrase,ref:string)=>{
  const same=items.find(i=>i.ru===phrase.ru&&i.fa===phrase.fa);
  if(same){same.sourceRefs.push(ref);return;}
  const text=` ${normalized(phrase.ru)} `;
  const parts=source.phrases.filter(p=>p.ru!==phrase.ru&&text.includes(` ${normalized(p.ru)} `));
  if(source.id==='rt-alphabet'){
   if(phrase.ru.startsWith('Где '))parts.unshift({ru:'Где',fa:'کجا'});
   if(phrase.ru.startsWith('Вот '))parts.unshift({ru:'Вот',fa:'این هم'});
  }
  items.push({id:`${source.id}:linear:${ref}`,kind:kindFor(phrase.ru),ru:phrase.ru,fa:phrase.fa,sourceRefs:[ref],parts});
 };
 // Sentences lead; every canonical phrase is then taught explicitly, never hidden in a drawer.
 source.dialogue.forEach((p,i)=>add(p,`dialogue:${i}`));
 source.phrases.forEach((p,i)=>add(p,`phrase:${i}`));
 const note=source.id==='rt-alphabet'?travelPilotFor(source.id)!.note:source.note;
 items.push({id:`${source.id}:linear:usage`,kind:'usage',ru:'',fa:note,sourceRefs:['note'],parts:[]});
 items.push({id:`${source.id}:linear:check`,kind:'check',ru:'',fa:source.prompt,options:source.phrases,correct:source.answer,sourceRefs:['prompt'],parts:[]});
 return {id:source.id,number,title:travelPilotFor(source.id)?.title??source.title,section:source.section,chapter:TRAVEL_SECTIONS[source.section],situation:source.id==='rt-alphabet'?'محل مترو را بپرس و تابلوهای کاربردی را بشناس.':source.situation,items};
}
export const LINEAR_TRAVEL_LESSONS:LinearTravelLesson[]=missionLessonOrder().map((l,i)=>buildLesson(l,i+1));
export const linearTravelFor=(id:string)=>LINEAR_TRAVEL_LESSONS.find(l=>l.id===id);
export type LinearOutcome={status:'viewed'|'spoken'|'deferred'|'correct';score?:number;answer?:number};
export type LinearTravelSession={version:1;cursor:number;furthest:number;outcomes:Record<string,LinearOutcome>;completedAt?:number};
export const newLinearTravelSession=():LinearTravelSession=>({version:1,cursor:0,furthest:0,outcomes:{}});
export function validateLinearTravelSession(id:string,s:LinearTravelSession):void {
 validateLinearSessionForLesson(linearTravelFor(id),s);
}
/** An explicit lesson is required: a book session must never validate against legacy IDs. */
export function validateLinearSessionForLesson(lesson:LinearTravelLesson|undefined,s:LinearTravelSession):void {
 const natural=(v:unknown):v is number=>Number.isSafeInteger(v)&&(v as number)>=0;
 if(!lesson||!s||s.version!==1||!natural(s.cursor)||!natural(s.furthest)||s.cursor>s.furthest||s.furthest>=lesson.items.length||!s.outcomes||typeof s.outcomes!=='object'||Array.isArray(s.outcomes))throw Error('Invalid linear travel session');
 for(const [key,value] of Object.entries(s.outcomes)){
  const index=lesson.items.findIndex(i=>i.id===key);const item=lesson.items[index];
  if(!value||index<0||index>s.furthest||!['viewed','spoken','deferred','correct'].includes(value.status)||
   (value.score!==undefined&&(!Number.isFinite(value.score)||value.score<0||value.score>100))||
   (value.status==='spoken'&&(['usage','check'].includes(item.kind)||(value.score??0)<70))||
   (value.answer!==undefined&&(item.kind!=='check'||!natural(value.answer)||value.answer>=item.options!.length))||
   (value.status==='correct'&&(item.kind!=='check'||value.answer!==item.correct)))throw Error('Invalid linear outcome');
 }
 if(lesson.items.slice(0,s.furthest).some(i=>!s.outcomes[i.id]))throw Error('Missing linear coverage');
 if(s.completedAt!==undefined&&(!natural(s.completedAt)||!s.completedAt||lesson.items.some(i=>!s.outcomes[i.id])))throw Error('Incomplete linear lesson');
}
export function linearCoverage(){return LINEAR_TRAVEL_LESSONS.map(l=>({id:l.id,number:l.number,section:l.section,items:l.items.length,sourceReferences:l.items.flatMap(i=>i.sourceRefs),content:TRAVEL_LESSONS.find(s=>s.id===l.id)!.phrases.length}));}
