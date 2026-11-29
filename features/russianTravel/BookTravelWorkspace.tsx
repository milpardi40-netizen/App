import React,{useCallback,useEffect,useRef,useState} from 'react';
import {View} from 'react-native';
import {useLocalSearchParams,useRouter} from 'expo-router';
import {useIsFocused} from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {playRussianSpeech,stopRussianSpeech} from '@/lib/russianSpeech';
import {narrationRate} from '@/lib/narration';
import {BOOK_LESSONS,bookLessonFor} from '@/lib/russianTravel/book/content';
import {createBookStore,emptyBookProgress,bookLinearCourse} from '@/lib/russianTravel/book/state';
import type {TravelProgress} from '@/lib/russianTravel/state';
import type {BookLesson} from '@/lib/russianTravel/book/types';
import {TravelText as Text} from './TravelTypography';
import LinearLesson,{LinearAction} from './LinearTravelLesson';
import BookTravelHome from './BookTravelHome';
import {ls} from './LinearTravelStyles';
import SourceBookReader from './SourceBookReader';
const store=createBookStore(AsyncStorage);
const course={...bookLinearCourse,lessonCount:BOOK_LESSONS.length};
const route=(id?:string,sourcePdf?:number)=>({pathname:'/learn/ru/travel' as const,params:{edition:'book',...(id?{id}:{}),...(sourcePdf?{sourcePdf:String(sourcePdf)}:{})}});
/** Source-book workspace; legacy links and their separate progress remain available. */
export default function BookTravelWorkspace(){
 const router=useRouter();const params=useLocalSearchParams<{id?:string;sourcePdf?:string}>();const id=typeof params.id==='string'?params.id:undefined;
 const lesson=id?bookLessonFor(id):undefined;
 const sourcePdf=typeof params.sourcePdf==='string'?Number(params.sourcePdf):undefined;
 const [progress,setProgress]=useState<TravelProgress>(emptyBookProgress);
 const [ready,setReady]=useState(false),[error,setError]=useState(''),[busy,setBusy]=useState(false),[speechError,setSpeechError]=useState(''),[playing,setPlaying]=useState(false);
 const mounted=useRef(true),writing=useRef(false),speechRun=useRef(0);const focused=useIsFocused();
 const stop=useCallback(()=>{speechRun.current++;setPlaying(false);void stopRussianSpeech().catch(()=>undefined);},[]);
 const load=useCallback(async()=>{
  setReady(false);setError('');
  try{const saved=await store.read();if(mounted.current){setProgress(saved);setReady(true);}}
  catch{if(mounted.current)setError('پیشرفت نسخهٔ کتاب خوانده نشد. برای حفظ داده‌های قبلی، ذخیره غیرفعال است. دوباره تلاش کنید.');}
 },[]);
 useEffect(()=>{mounted.current=true;void load();return()=>{mounted.current=false;speechRun.current++;void stopRussianSpeech().catch(()=>undefined);};},[load]);
 useEffect(()=>{setSpeechError('');},[id,sourcePdf]);
 useEffect(()=>{if(!focused)stop();},[focused,stop]);
 const commit=async(next:TravelProgress):Promise<boolean>=>{
  if(!ready||writing.current)return false;
  writing.current=true;setBusy(true);setError('');
  try{await store.save(next);if(mounted.current)setProgress(next);return true;}
  catch{if(mounted.current)setError('ذخیره انجام نشد؛ پیشرفت قبلی دست‌نخورده است. دوباره همان دکمه را بزنید.');return false;}
  finally{writing.current=false;if(mounted.current)setBusy(false);}
 };
 const speak=(text:string,slow=false,onDone?:()=>void,onFailure?:()=>void)=>{
  setSpeechError('');setPlaying(true);const run=++speechRun.current;let settled=false;
  const failure=()=>{if(!settled&&mounted.current&&speechRun.current===run){settled=true;setPlaying(false);setSpeechError('صدای روسی پخش نشد. موتور گفتار دستگاه یا مرورگر را بررسی کنید.');onFailure?.();}};
  void playRussianSpeech(text,narrationRate('ru-RU',slow?'slow':'listen'),failure,()=>{if(!settled&&mounted.current&&speechRun.current===run){settled=true;setPlaying(false);onDone?.();}}).catch(failure);
 };
 const home=()=>{stop();router.replace(route() as never);};
 const open=(l:BookLesson)=>{stop();router.push(route(l.id) as never);};
 if(sourcePdf!==undefined)return <SourceBookReader pdfPage={sourcePdf} onPage={pdf=>{stop();router.replace(route(id,pdf) as never);}} onBack={()=>{stop();router.replace(route(id) as never);}}/>;
 if(lesson)return <LinearLesson key={lesson.id} course={course} onSource={()=>{stop();router.push(route(id,lesson.pdfPage) as never);}} lesson={lesson} progress={progress} commit={commit} ready={ready} disabled={!ready||busy} error={error} speechError={speechError} playing={playing} active={focused} reload={()=>void load()} speak={speak} stop={stop} onBack={home} onNext={()=>{const next=BOOK_LESSONS[lesson.number];if(next){stop();router.replace(route(next.id) as never);}else home();}}/>;
 if(id)return <View style={[ls.root,ls.page]}><Text style={ls.note}>شناسهٔ صفحهٔ کتاب معتبر نیست. پیشرفت قدیمی تغییر نکرده است.</Text><LinearAction label="فهرست نسخهٔ کتاب" onPress={home}/></View>;
 return <BookTravelHome onLegacy={()=>{stop();router.push({pathname:'/learn/ru/travel',params:{edition:'legacy'}} as never);}} onSource={pdf=>{stop();router.push(route(undefined,pdf) as never);}} progress={progress} ready={ready} error={error} reload={()=>void load()} open={open} exit={()=>{stop();router.replace('/languages' as never);}}/>;
}
