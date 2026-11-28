import { missionLessonOrder } from './missions';
import { TRAVEL_LESSONS, TRAVEL_SECTIONS, type TravelPhrase } from './content';

export const EXPERIENCE_STEPS = ['ببین', 'همراهی کن', 'انجام بده'] as const;
export type TravelSceneKind = 'city'|'hotel'|'cafe'|'service'|'health'|'station'|'reference';
export type ExperienceTask = { prompt: string; options: string[]; correct: number; explanation: string; audio?: string; kind?: 'build'; target?: string; solution?: number[] };
export type TravelExperience = {
  id: string; number: number; section: number; sceneKind: TravelSceneKind; title: string; place: string; scene: string; outcome: string; note: string; accent: string;
  words: TravelPhrase[]; dialogue: TravelPhrase[]; roles: [string, string];
  guide: ExperienceTask[]; challenge: { prompt: string; target: string; options: string[]; correct: number; cue: string; cueRu?: string };
};
const definitions = [
  {id:'rt-alphabet',number:1,title:'مترو کجاست؟',place:'در خیابان',scene:'می‌خواهی مترو را پیدا کنی. از یک رهگذر می‌پرسی.',outcome:'محل مترو را بپرسی و پاسخ را بفهمی.',note:'Где یعنی «کجا»؛ Вот برای نشان‌دادن چیزی است. واژه‌های روی تابلوها را هم با لمس کارت‌ها بشنو.',accent:'#5865DB',roles:['تو · مسافر','رهگذر'] as [string,string],
   guide:[
    {prompt:'روی کدام تابلو نوشته «داروخانه»؟',options:['банк','аптека','такси'],correct:1,explanation:'аптека یعنی داروخانه؛ банк یعنی بانک.'},
    {prompt:'«مترو کجاست؟» را به ترتیب بساز.',options:['метро?','Где'],correct:1,explanation:'اول Где، سپس метро? می‌آید.',kind:'build' as const},
    {prompt:'بشنو و معنی را پیدا کن.',audio:'Вот метро.',options:['مترو کجاست؟','این هم مترو.'],correct:1,explanation:'Вот метро. مترو را نشان می‌دهد.'},
   ],challenge:{prompt:'حالا خودت از رهگذر بپرس: مترو کجاست؟',target:'Где метро?',options:['Вот метро.','Где метро?'],correct:1,cue:'رهگذر منتظر سؤال توست.'}},
  {id:'rt-sounds',number:2,title:'بله، نه و تشکر',place:'یک برخورد کوتاه',scene:'کسی از تو تشکر می‌کند. پاسخ کوتاه و مناسب را تمرین کن.',outcome:'پاسخ مثبت و منفی بدهی و به تشکر پاسخ بدهی.',note:'пожалуйста در درخواست یعنی «لطفاً» و در پاسخ به تشکر یعنی «خواهش می‌کنم».',accent:'#168477',roles:['طرف مقابل','تو · مسافر'] as [string,string],
   guide:[
    {prompt:'با پیشنهاد موافقی. کدام پاسخ مثبت است؟',options:['нет','да','спасибо'],correct:1,explanation:'да یعنی بله؛ нет یعنی نه.'},
    {prompt:'می‌خواهی تشکر کنی. کدام عبارت؟',options:['Спасибо!','Пожалуйста!'],correct:0,explanation:'Спасибо! یعنی متشکرم!'},
    {prompt:'بشنو و معنی را پیدا کن.',audio:'нет',options:['بله','نه','متشکرم'],correct:1,explanation:'нет یعنی نه.'},
   ],challenge:{prompt:'به تشکر طرف مقابل پاسخ بده.',target:'Пожалуйста!',options:['Спасибо!','Пожалуйста!'],correct:1,cue:'Спасибо!'}},
  {id:'rt-courtesy',number:3,title:'مؤدبانه شروع کن',place:'گفت‌وگو با یک غریبه',scene:'این بار همان سؤال مترو را مؤدبانه از یک فرد ناآشنا می‌پرسی.',outcome:'توجه کسی را مؤدبانه جلب کنی و محل مترو را بپرسی.',note:'برای شروع صحبت با غریبه از Извините استفاده کن. Здравствуйте سلام مؤدبانه و До свидания خداحافظی است.',accent:'#B36543',roles:['تو · مسافر','رهگذر'] as [string,string],
   guide:[
    {prompt:'با فرد ناآشنایی روبه‌رو شدی. سلام مؤدبانه کدام است؟',options:['До свидания!','Здравствуйте!','Спасибо!'],correct:1,explanation:'Здравствуйте! سلام مؤدبانه است؛ До свидания! برای خداحافظی است.'},
    {prompt:'برای جلب توجه، کدام عبارت مناسب است؟',options:['Спасибо!','Извините.'],correct:1,explanation:'Извините. یعنی ببخشید.'},
    {prompt:'بشنو و معنی را پیدا کن.',audio:'До свидания!',options:['سلام مؤدبانه!','متشکرم!','خداحافظ!'],correct:2,explanation:'До свидания! برای خداحافظی است.'},
   ],challenge:{prompt:'مثل درس اول محل مترو را بپرس؛ این بار مؤدبانه.',target:'Извините, где метро?',options:['Вот метро.','Извините, где метро?'],correct:1,cue:'از کنار رهگذر می‌گذری؛ نوبت شروع صحبت توست.'}},
];
export function travelSceneKind(id: string, section: number): TravelSceneKind {
 if (['rt-booking','rt-checkin','rt-hotel-help','rt-hotel-services'].includes(id)) return 'hotel';
 if (section===3) return 'cafe';
 if (section===7||id==='rt-safety') return 'health';
 if (section===5||section===6&&id!=='rt-phone') return 'service';
 if (['rt-border','rt-baggage','rt-rail','rt-transit','rt-phone'].includes(id)) return 'station';
 if (section>=8||id==='rt-nature') return 'reference';
 return 'city';
}
const travellerFirst = new Set(['rt-questions','rt-repair','rt-needs','rt-quantity','rt-diet','rt-menu','rt-directions','rt-transit','rt-driving','rt-weather','rt-money','rt-phone','rt-countries','rt-time','rt-dictionary','rt-guide']);
// Keep the first three approved tasks byte-for-byte compatible with already saved answers.
// All remaining tasks adapt only canonical authored phrases, not scanned book text or new claims.
export const TRAVEL_EXPERIENCES: TravelExperience[] = missionLessonOrder().map((source,index) => {
 const existing=definitions.find(l=>l.id===source.id);
 const base={section:source.section,sceneKind:travelSceneKind(source.id,source.section),words:source.phrases,dialogue:source.dialogue};
 if(existing)return {...existing,...base,challenge:{...existing.challenge,...(existing.number===2?{cueRu:'Спасибо!'}:{})}};
 const number=index+1;
 const choices=(correctIndex:number,language:'ru'|'fa',seed:number)=>{
  const candidates=[correctIndex,...source.phrases.map((_,i)=>i).filter(i=>i!==correctIndex)].slice(0,3);
  const shift=seed%candidates.length;
  const rotated=[...candidates.slice(shift),...candidates.slice(0,shift)];
  return {options:rotated.map(i=>source.phrases[i][language]),correct:rotated.indexOf(correctIndex)};
 };
 const target=source.phrases[source.answer];
 const listeningIndex=(source.answer+1)%source.phrases.length;
 const listening=source.phrases[listeningIndex];
 const pieces=target.ru.split(/\s+/);
 const reversed=[...pieces].reverse();
 const build:ExperienceTask=pieces.length>1 ? {
  prompt:`«${target.fa}» را به ترتیب بساز.`,options:reversed,correct:0,kind:'build',target:target.ru,
  solution:pieces.map((_,i)=>pieces.length-1-i),explanation:`${target.ru} — ${target.fa}`,
 } : {prompt:`معنی «${target.ru}» کدام است؟`,...choices(source.answer,'fa',number+1),explanation:target.fa};
 return {...base,id:source.id,number,title:source.title,place:TRAVEL_SECTIONS[source.section],scene:source.situation,
  outcome:`در موقعیت «${source.title}» عبارت مناسب را به کار ببری.`,note:source.note,accent:'#246A5B',
  roles:(travellerFirst.has(source.id)?['تو · مسافر','طرف مقابل']:['طرف مقابل','تو · مسافر']) as [string,string],
  guide:[{prompt:source.prompt,...choices(source.answer,'ru',number),explanation:`${target.ru} — ${target.fa}`},build,
   {prompt:'بشنو و معنی را پیدا کن.',audio:listening.ru,...choices(listeningIndex,'fa',number+2),explanation:`${listening.ru} — ${listening.fa}`}],
  challenge:{prompt:source.prompt,target:target.ru,...choices(source.answer,'ru',number+1),cue:source.situation},
 };
});
export const experienceFor = (id: string) => TRAVEL_EXPERIENCES.find(l => l.id === id);
export type ExperienceSession = {
  version: 1; phase: number; task: number; answers: (number | null)[];
  response: 'choice' | 'speech' | null; score?: number; attempts: number; difficult: number[]; completedAt?: number;
};
export const newExperienceSession = (): ExperienceSession => ({version:1,phase:0,task:0,answers:[null,null,null],response:null,attempts:0,difficult:[]});
export function experienceCanFinish(id: string, s: ExperienceSession): boolean {
  const lesson = experienceFor(id);
  return !!lesson && s.answers.length===3 && s.answers.every((v,i)=>v===lesson.guide[i].correct) && (s.response==='choice'||(s.response==='speech'&&(s.score??0)>=70));
}
export function validateExperienceSession(id: string, s: ExperienceSession) {
  const lesson = experienceFor(id);
  const n = (v:unknown): v is number => Number.isSafeInteger(v) && (v as number)>=0;
  if (!lesson || !s || s.version!==1 || !n(s.phase) || s.phase>3 || !n(s.task)||s.task>2 || !Array.isArray(s.answers)||s.answers.length!==3 ||
    !s.answers.every((v,i)=>v===null||(n(v)&&v<lesson.guide[i].options.length)) || ![null,'choice','speech'].includes(s.response) ||
    (s.score!==undefined&&(!Number.isFinite(s.score)||s.score<0||s.score>100)) || (s.response==='speech'&&(s.score??0)<70) ||
    !n(s.attempts)||s.attempts>100000||!Array.isArray(s.difficult)||new Set(s.difficult).size!==s.difficult.length||!s.difficult.every(v=>n(v)&&v<4)||
    (s.phase>=2&&!s.answers.every((v,i)=>v===lesson.guide[i].correct)) ||
    (s.task>0&&!s.answers.slice(0,s.task).every((v,i)=>v===lesson.guide[i].correct)) ||
    (s.completedAt!==undefined&&(!n(s.completedAt)||!s.completedAt||!experienceCanFinish(id,s))) || (s.phase===3&&!s.completedAt)) throw Error('Invalid travel experience session');
}
