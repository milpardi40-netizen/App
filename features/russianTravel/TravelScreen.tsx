import React,{useCallback,useEffect,useRef,useState} from 'react';
import {View} from 'react-native';
import {Redirect,useLocalSearchParams,useRouter} from 'expo-router';
import {useIsFocused} from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {LocalizedText as Text} from '@/components/LocalizedText';
import {isLanguageEnabled} from '@/lib/features';
import {playRussianSpeech,stopRussianSpeech} from '@/lib/russianSpeech';
import {narrationRate} from '@/lib/narration';
import {createTravelStore,emptyTravelProgress,type TravelProgress} from '@/lib/russianTravel/state';
import {LINEAR_TRAVEL_LESSONS,linearTravelFor,type LinearTravelLesson} from '@/lib/russianTravel/linear';
import {TravelTypography} from './TravelTypography';
import {TravelCanvas} from './TravelCanvas';
import LinearLesson,{LinearAction} from './LinearTravelLesson';
import LinearHome from './LinearTravelHome';
import {ls} from './LinearTravelStyles';
import BookTravelWorkspace from './BookTravelWorkspace';
const store=createTravelStore(AsyncStorage);
export default function TravelScreen(){
 const {edition,id}=useLocalSearchParams<{edition?:string;id?:string}>();
 const legacyLink=typeof id==='string'&&id.startsWith('rt-');
 if(edition!=='legacy'&&!legacyLink&&isLanguageEnabled('ru'))return <TravelTypography><TravelCanvas><BookTravelWorkspace/></TravelCanvas></TravelTypography>;
 return isLanguageEnabled('ru')?<TravelTypography><TravelCanvas><TravelWorkspace/></TravelCanvas></TravelTypography>:<Redirect href={'/languages' as never}/>;
}
function TravelWorkspace(){
 const router=useRouter();const params=useLocalSearchParams<{id?:string}>();const id=typeof params.id==='string'?params.id:undefined;
 const lesson=id?linearTravelFor(id):undefined;
 const [progress,setProgress]=useState<TravelProgress>(emptyTravelProgress);
 const [ready,setReady]=useState(false),[error,setError]=useState(''),[busy,setBusy]=useState(false),[speechError,setSpeechError]=useState(''),[playing,setPlaying]=useState(false);
 const mounted=useRef(true),writing=useRef(false),speechRun=useRef(0);const focused=useIsFocused();
 const stop=useCallback(()=>{speechRun.current++;setPlaying(false);void stopRussianSpeech().catch(()=>undefined);},[]);
 const load=useCallback(async()=>{
  setReady(false);setError('');
  try{const saved=await store.read();if(mounted.current){setProgress(saved);setReady(true);}}
  catch{if(mounted.current)setError('پیشرفت سفر خوانده نشد. برای جلوگیری از پاک‌شدن داده، ذخیره غیرفعال است. دوباره تلاش کنید.');}
 },[]);
 useEffect(()=>{mounted.current=true;void load();return()=>{mounted.current=false;speechRun.current++;void stopRussianSpeech().catch(()=>undefined);};},[load]);
 useEffect(()=>{setSpeechError('');},[id]);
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
  const failure=()=>{if(!settled&&mounted.current&&speechRun.current===run){settled=true;setPlaying(false);setSpeechError('صدای روسی پخش نشد. موتور گفتار روسی دستگاه یا مرورگر را بررسی کنید؛ متن و تمرین‌ها در دسترس‌اند.');onFailure?.();}};
  void playRussianSpeech(text,narrationRate('ru-RU', slow ? 'slow' : 'listen'),failure,()=>{if(!settled&&mounted.current&&speechRun.current===run){settled=true;setPlaying(false);onDone?.();}}).catch(failure);
 };
 const home=()=>{stop();router.replace({pathname:'/learn/ru/travel',params:{edition:'legacy'}} as never);};
 const open=(l:LinearTravelLesson)=>{stop();router.push({pathname:'/learn/ru/travel',params:{id:l.id}} as never);};
 if(lesson)return <LinearLesson key={lesson.id} lesson={lesson} progress={progress} commit={commit} ready={ready} disabled={!ready||busy} error={error} speechError={speechError} playing={playing} active={focused} reload={()=>void load()} speak={speak} stop={stop} onBack={home} onNext={()=>{const next=LINEAR_TRAVEL_LESSONS[lesson.number];if(next){stop();router.replace({pathname:'/learn/ru/travel',params:{id:next.id}} as never);}else home();}}/>;
 if(id)return <View style={[ls.root,ls.page]}><Text style={ls.note}>شناسهٔ درس معتبر نیست. از فهرست سفر انتخاب کنید.</Text><LinearAction label="فهرست درس‌های سفر" onPress={home}/></View>;
 return <LinearHome onBook={()=>{stop();router.push({pathname:'/learn/ru/travel',params:{edition:'book'}} as never);}} progress={progress} ready={ready} error={error} reload={()=>void load()} open={open} exit={()=>{stop();router.replace('/languages' as never);}}/>;
}
