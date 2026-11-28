import React,{useEffect,useRef,useState} from 'react';
import {Pressable,ScrollView,View} from 'react-native';
import {ArrowLeft,ArrowRight,Check,CheckCircle2,Volume2,Square} from 'lucide-react-native';
import {LocalizedText as Text} from '@/components/LocalizedText';
import SpeakCheck from '@/components/SpeakCheck';
import {toPersianDigits as fa} from '@/lib/format';
import {useSpeakAutoAdvance} from '@/lib/useSpeakAutoAdvance';
import {LINEAR_KIND_LABEL,LINEAR_TRAVEL_LESSONS,newLinearTravelSession,type LinearTravelLesson as Lesson} from '@/lib/russianTravel/linear';
import {advanceLinearTravel,recordLinearTravel,previousLinearTravel,restartLinearTravel,type TravelProgress} from '@/lib/russianTravel/state';
import {useTravelAutoMic} from './useTravelAutoMic';
import type {TravelSpeak} from './TravelUI';
import {L,ls} from './LinearTravelStyles';

export type LinearLessonProps={lesson:Lesson;progress:TravelProgress;commit:(p:TravelProgress)=>Promise<boolean>;ready:boolean;disabled:boolean;error:string;speechError:string;playing:boolean;active:boolean;reload:()=>void;speak:TravelSpeak;stop:()=>void;onBack:()=>void;onNext:()=>void};
export default function LinearTravelLesson({lesson,progress,commit,ready,disabled,error,speechError,playing,active,reload,speak,stop,onBack,onNext}:LinearLessonProps){
 const session=progress.lessons[lesson.id]?.linear??newLinearTravelSession();
 const item=lesson.items[session.cursor];const finished=!!session.completedAt;
 const [microphone,setMicrophone]=useState(true);
 const scroll=useRef<ScrollView>(null);
 const spokenItem=!['usage','check'].includes(item.kind);
 const handoff=useTravelAutoMic({text:item.ru,enabled:ready&&active&&microphone&&spokenItem&&!finished,speak,stop});
 const auto=useSpeakAutoAdvance(`${lesson.id}:${session.cursor}:${active}:${microphone}:${handoff.foreground}:${finished}`);
 const alive=useRef(true);useEffect(()=>{alive.current=true;return()=>{alive.current=false;};},[]);
 const latest=useRef({progress,disabled,active,cursor:session.cursor,foreground:handoff.foreground,microphone});latest.current={progress,disabled,active,cursor:session.cursor,foreground:handoff.foreground,microphone};
 const generation=useRef(0);
 const identity=`${session.cursor}:${active}:${handoff.foreground}:${microphone}:${handoff.micReady}:${finished}`;
 const previousIdentity=useRef(identity);if(previousIdentity.current!==identity){generation.current++;previousIdentity.current=identity;}
 const turn=generation.current;
 const cancel=()=>{generation.current++;handoff.cancel();auto.cancel();};
 useEffect(()=>{scroll.current?.scrollTo({y:0,animated:false});},[session.cursor,finished]);
 const next=()=>{
  const value=latest.current;if(!alive.current||value.disabled||!value.active||!value.foreground)return;
  cancel();
  const fallback={status:(item.kind==='usage'?'viewed':'deferred') as 'viewed'|'deferred'};
  void commit(advanceLinearTravel(value.progress,lesson.id,fallback,Date.now()));
 };
 const outcome=session.outcomes[item.id];
 const passed=outcome?.status==='spoken'||outcome?.status==='correct';
 const handleSpeech=async(result:{score:number})=>{
  const value=latest.current;if(turn!==generation.current||!alive.current||value.disabled||!value.active||!value.foreground||!value.microphone||value.cursor!==session.cursor||finished)return;
  const nextProgress=recordLinearTravel(value.progress,lesson.id,session.cursor,{status:result.score>=70?'spoken':'deferred',score:result.score});
  if(await commit(nextProgress)){const current=latest.current;if(turn===generation.current&&alive.current&&current.active&&current.foreground&&current.microphone&&current.cursor===value.cursor)auto.scheduleOnPass(result as Parameters<typeof auto.scheduleOnPass>[0],()=>{if(latest.current.cursor===value.cursor)next();});}
 };
 return <View style={ls.root}>
  <ScrollView ref={scroll} style={ls.scroll} contentContainerStyle={ls.page} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
   <View style={ls.nav}><View style={ls.grow}><Text style={ls.chapter}>روسی در سفر · درس {fa(lesson.number)}</Text><Text style={ls.label}>{lesson.title}</Text></View><Pressable accessibilityRole="button" accessibilityLabel="فهرست درس‌های سفر" style={ls.icon} onPress={()=>{cancel();onBack();}}><ArrowRight size={20} color={L.ink}/></Pressable></View>
   <View style={ls.track} accessibilityLabel={`آموزش ${fa(Object.keys(session.outcomes).length)} از ${fa(lesson.items.length)} مورد`}><View style={[ls.fill,{width:`${Object.keys(session.outcomes).length/lesson.items.length*100}%`}]}/></View>
   {!!error&&<Text accessibilityRole="alert" style={ls.error}>{error}</Text>}
   {!ready&&<><Text style={ls.small}>در حال بازیابی پیشرفت سفر…</Text>{!!error&&<LinearAction secondary label="تلاش دوباره برای خواندن پیشرفت" onPress={reload}/>}</>}
   {!!speechError&&<Text accessibilityLiveRegion="polite" style={ls.error}>{speechError}</Text>}
   {ready&&active&&(finished?<View style={ls.body}>
    <CheckCircle2 size={30} color={L.accent} style={{alignSelf:'center'}}/><Text style={[ls.heading,ls.center]}>همهٔ محتوای این درس مرور شد.</Text>
    <Text style={[ls.note,ls.center]}>{fa(lesson.items.length)} مورد آموزشی · {fa(Object.values(session.outcomes).filter(o=>o.status==='spoken').length)} نتیجهٔ گفتار ثبت‌شده</Text>
    <Text style={[ls.small,ls.center]}>ادامه بدون گفتار و موارد نیازمند مرور، قبولی گفتاری محسوب نمی‌شوند. پایان مسیر گواهی تسلط نیست.</Text>
    <LinearAction secondary label="آموزش دوبارهٔ همین درس" disabled={disabled} onPress={()=>{cancel();void commit(restartLinearTravel(progress,lesson.id));}}/>
   </View>:<>
    <View style={[ls.row,ls.spread]}><Text style={ls.chapter}>{lesson.chapter}</Text><Text style={ls.chapter}>{fa(session.cursor+1)} از {fa(lesson.items.length)}</Text></View>
    {session.cursor===0&&<Text style={ls.small}>{lesson.situation}</Text>}
    <View style={ls.body} testID="linear-travel-item">
     <Text style={ls.kind}>{LINEAR_KIND_LABEL[item.kind]}</Text>
     {spokenItem?<>
      <Text keepColor testID="linear-russian" style={ls.foreign}>{item.ru}</Text>
      <Text style={ls.meaning}>{item.fa}</Text>
      <View style={ls.audioRow}><Pressable accessibilityRole="button" accessibilityLabel={playing?'توقف نمونه':'شنیدن نمونه'} style={ls.audio} onPress={()=>{auto.cancel();if(playing)handoff.cancel();else handoff.replay(false,true);}}>{playing?<Square size={18} color={L.accent}/>:<Volume2 size={23} color={L.accent}/>}</Pressable><Pressable accessibilityRole="button" accessibilityLabel="شنیدن آهسته" style={ls.audioLink} onPress={()=>{auto.cancel();handoff.replay(true,true);}}><Text style={ls.small}>آهسته</Text></Pressable></View>
      <View style={[ls.microphone,!microphone&&{minHeight:72}]}>
       {microphone?<>
        {handoff.failed?<Text accessibilityRole="alert" style={ls.warning}>نمونه پخش نشد؛ دوباره پخش کن یا بدون میکروفن ادامه بده.</Text>:handoff.micReady?<SpeakCheck key={item.id} roomMode compact text={item.ru} locale="ru-RU" accent={L.accent} autoStart={handoff.micReady} recordActivity={false} onResult={handleSpeech}/>:<Text style={[ls.small,ls.center]}>بشنو؛ بعد از نمونه، «بگو» خودکار فعال می‌شود.</Text>}
       </>:<Text style={[ls.small,ls.center]}>حالت مطالعه؛ نتیجهٔ گفتاری ثبت نمی‌شود.</Text>}
       <Pressable accessibilityRole="button" accessibilityLabel={microphone?'ادامه بدون میکروفن':'فعال‌کردن گفتار خودکار'} style={ls.secondary} onPress={()=>{cancel();setMicrophone(v=>!v);}}><Text style={ls.small}>{microphone?'ادامه بدون میکروفن':'فعال‌کردن گفتار خودکار'}</Text></Pressable>
      </View>
      {passed&&<Text accessibilityLiveRegion="polite" style={ls.success}>گفتارت با نمونه تطبیق داشت؛ مورد بعدی آماده می‌شود.</Text>}
      {!!item.parts.length&&<View style={ls.parts}><Text style={ls.small}>در همین جمله</Text>{item.parts.map((p,i)=><Pressable key={i} accessibilityRole="button" accessibilityLabel={`شنیدن جزء: ${p.ru}`} style={ls.part} onPress={()=>{cancel();speak(p.ru,true);}}><Text keepColor style={ls.partRu}>{p.ru}</Text><Text style={ls.partFa}>{p.fa}</Text><Volume2 size={15} color={L.muted}/></Pressable>)}</View>}
     </>:item.kind==='usage'?<><Text style={ls.heading}>در کاربرد به خاطر بسپار</Text><Text style={ls.note}>{item.fa}</Text></>:<>
      <Text style={ls.note}>{item.fa}</Text>
      <View>{item.options!.map((option,i)=><Pressable key={i} accessibilityRole="radio" accessibilityLabel={option.ru} accessibilityState={{checked:outcome?.answer===i,disabled:disabled||passed}} disabled={disabled||passed} style={ls.option} onPress={()=>{cancel();void commit(recordLinearTravel(progress,lesson.id,session.cursor,{status:i===item.correct?'correct':'deferred',answer:i}));}}><View style={ls.optionMark}>{outcome?.answer===i?<Check size={18} color={L.accent}/>:<Text style={ls.small}>{fa(i+1)}</Text>}</View><Text keepColor style={ls.optionText}>{option.ru}</Text></Pressable>)}</View>
      {outcome?.answer!==undefined&&<Text accessibilityLiveRegion="polite" style={passed?ls.success:ls.warning}>{passed?'پاسخ درست است.':'این پاسخ مناسب نیست؛ دوباره انتخاب کن یا برای مرور بعدی نگه دار.'}</Text>}
     </>}
    </View>
   </>)}
  </ScrollView>
  <View style={ls.footer}><View style={ls.footerInner}>
   {!finished&&<Text style={[ls.small,ls.center]}>{spokenItem?'ادامهٔ دستی، قبولی گفتاری محسوب نمی‌شود.':item.kind==='check'?'می‌توانی پاسخ بدهی یا این مورد را برای مرور بعدی نگه داری.':'این توضیح بخشی از محتوای همین درس است.'}</Text>}
   <View style={ls.row}>{!finished&&<Pressable accessibilityRole="button" accessibilityLabel="مورد قبلی" accessibilityState={{disabled:disabled||session.cursor===0}} disabled={disabled||session.cursor===0} style={[ls.icon,(disabled||session.cursor===0)&&ls.dim]} onPress={()=>{cancel();void commit(previousLinearTravel(progress,lesson.id));}}><ArrowRight size={20} color={L.ink}/></Pressable>}<View style={ls.grow}><LinearAction label={finished?(lesson.number<LINEAR_TRAVEL_LESSONS.length?'درس بعدی':'بازگشت به فهرست درس‌ها'):session.cursor===lesson.items.length-1?'ثبت پایان درس':item.kind==='usage'?'خواندم؛ ادامه':'مورد بعدی'} disabled={disabled||!active} onPress={finished?()=>{cancel();onNext();}:next} icon/></View></View>
  </View></View>
 </View>;
}
export function LinearAction({label,onPress,disabled=false,secondary=false,icon=false}:{label:string;onPress:()=>void;disabled?:boolean;secondary?:boolean;icon?:boolean}){return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{disabled}} disabled={disabled} style={({pressed})=>[secondary?ls.secondary:ls.primary,(disabled||pressed)&&ls.dim]} onPress={onPress}><View style={ls.row}><Text keepColor style={secondary?ls.label:ls.primaryText}>{label}</Text>{icon&&<ArrowLeft size={18} color="#FFFFFF"/>}</View></Pressable>;}
