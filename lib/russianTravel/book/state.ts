import { newLinearTravelSession, validateLinearSessionForLesson, type LinearOutcome } from '../linear';
import { newTravelSession, type TravelProgress } from '../state';
import { bookLessonFor } from './content';
import { BOOK_SOURCE } from './manifest';

/** No migration by ordinal: the old 63 lessons do not correspond to book pages.
 * The legacy travel key and all main-language keys are neither read nor written here.
 * Previously published page/item definitions are immutable; revise their IDs on change.
 */
export const BOOK_STORAGE_KEY = 'milo:russian-travel:source-book:v1';
export const emptyBookProgress = (): TravelProgress => ({schema:1,revision:1,lessons:{}});
const natural=(v:unknown):v is number=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0;
function validate(progress:TravelProgress):void {
  if(!progress||progress.schema!==1||progress.revision!==1||!progress.lessons||typeof progress.lessons!=='object'||Array.isArray(progress.lessons))throw Error('Invalid book progress');
  for(const [id,s] of Object.entries(progress.lessons)){
    // Reject rather than silently drop data from a newer edition/downgraded install.
    const lesson=bookLessonFor(id);
    if(!lesson||!s||s.stage!==0||!Array.isArray(s.answers)||s.answers.length!==2||s.answers.some(a=>a!==null)||s.recalled!==false||!natural(s.reviews)||s.reviews>100000||!s.linear)throw Error('Unsupported book session');
    if(Object.keys(s).some(key=>!['stage','answers','recalled','reviews','linear','completedAt','dueAt'].includes(key)))throw Error('Unexpected book history');
    if((s.completedAt===undefined)!==(s.dueAt===undefined)||
      (s.completedAt!==undefined&&(!natural(s.completedAt)||!s.completedAt||!natural(s.dueAt)||s.dueAt<=s.completedAt||s.reviews<1)))throw Error('Invalid book schedule');
    validateLinearSessionForLesson(lesson,s.linear);
    if(s.linear.completedAt!==undefined&&s.completedAt!==s.linear.completedAt)throw Error('Book completion mismatch');
    for(const item of lesson.items){
      if(item.listenOnly&&s.linear.outcomes[item.id]?.status==='spoken')throw Error('Cannot score a source frame or listening-only item');
    }
  }
}
export function parseBookProgress(raw:string|null):TravelProgress {
  if(raw===null)return emptyBookProgress();
  const envelope=JSON.parse(raw);
  if(!envelope||envelope.schema!==1||envelope.edition!=='source-book'||envelope.sourceSha256!==BOOK_SOURCE.sha256)throw Error('Unsupported book source');
  validate(envelope.progress);
  // Deliberately no legacy parser or destructive data conversion.
  return envelope.progress;
}
export function serializeBookProgress(progress:TravelProgress):string {
  validate(progress);
  return JSON.stringify({schema:1,edition:'source-book',sourceSha256:BOOK_SOURCE.sha256,progress});
}
export function createBookStore(storage:{getItem:(key:string)=>Promise<string|null>;setItem:(key:string,value:string)=>Promise<void>}){
  let queue=Promise.resolve();
  return {
    async read(){await queue;return parseBookProgress(await storage.getItem(BOOK_STORAGE_KEY));},
    save(progress:TravelProgress):Promise<void>{
      const serialized=serializeBookProgress(progress);
      const write=queue.catch(()=>undefined).then(()=>storage.setItem(BOOK_STORAGE_KEY,serialized));
      queue=write.catch(()=>undefined);return write;
    },
  };
}
export function recordBookItem(progress:TravelProgress,id:string,cursor:number,outcome:LinearOutcome):TravelProgress {
  const lesson=bookLessonFor(id);const old=progress.lessons[id]??newTravelSession();const session=old.linear??newLinearTravelSession();
  if(!lesson||session.completedAt||cursor!==session.cursor)throw Error('Stale book result');
  const item=lesson.items[cursor];const previous=session.outcomes[item.id];
  const kept=previous&&['spoken','correct'].includes(previous.status)?previous:outcome;
  const next={...progress,lessons:{...progress.lessons,[id]:{...old,linear:{...session,outcomes:{...session.outcomes,[item.id]:kept}}}}};
  validate(next);return next;
}
export function advanceBookItem(progress:TravelProgress,id:string,fallback:LinearOutcome,now:number):TravelProgress {
  const lesson=bookLessonFor(id);const before=progress.lessons[id]?.linear??newLinearTravelSession();
  if(!lesson||before.completedAt)throw Error('Unknown/completed book lesson');
  const recorded=before.outcomes[lesson.items[before.cursor].id]?progress:recordBookItem(progress,id,before.cursor,fallback);
  const old=recorded.lessons[id];const session=old.linear!;
  let next:TravelProgress;
  if(session.cursor<lesson.items.length-1){
    next={...recorded,lessons:{...recorded.lessons,[id]:{...old,linear:{...session,cursor:session.cursor+1,furthest:Math.max(session.furthest,session.cursor+1)}}}};
  }else{
    if(!natural(now)||!now||lesson.items.some(i=>!session.outcomes[i.id]))throw Error('Incomplete book lesson');
    const reviews=Math.min(old.reviews+1,100000);const days=[1,3,7,14,30][Math.min(reviews-1,4)];
    next={...recorded,lessons:{...recorded.lessons,[id]:{...old,reviews,completedAt:now,dueAt:now+days*86400000,linear:{...session,completedAt:now}}}};
  }
  validate(next);return next;
}
export function previousBookItem(progress:TravelProgress,id:string):TravelProgress {
  const old=progress.lessons[id];if(!old?.linear||old.linear.completedAt||old.linear.cursor===0)throw Error('No previous book item');
  const next={...progress,lessons:{...progress.lessons,[id]:{...old,linear:{...old.linear,cursor:old.linear.cursor-1}}}};
  validate(next);return next;
}
export function restartBookLesson(progress:TravelProgress,id:string):TravelProgress {
  if(!bookLessonFor(id))throw Error('Unknown book lesson');
  const old=progress.lessons[id]??newTravelSession();
  const next={...progress,lessons:{...progress.lessons,[id]:{...old,linear:newLinearTravelSession()}}};
  validate(next);return next;
}
export const bookLinearCourse = {
  record:recordBookItem,advance:advanceBookItem,previous:previousBookItem,restart:restartBookLesson,
};
