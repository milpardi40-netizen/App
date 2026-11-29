import React,{useEffect,useRef,useState} from 'react';
import {Pressable,ScrollView,View} from 'react-native';
import {ArrowLeft,ArrowRight,Check,CheckCircle2,Volume2,Square,Headphones,BookOpen,MessageCircle} from 'lucide-react-native';
import {LinearGradient} from 'expo-linear-gradient';
import {TravelText as Text} from './TravelTypography';
import SpeakCheck from '@/components/SpeakCheck';
import {toPersianDigits as fa} from '@/lib/format';
import {useSpeakAutoAdvance} from '@/lib/useSpeakAutoAdvance';
import {LINEAR_KIND_LABEL,LINEAR_TRAVEL_LESSONS,newLinearTravelSession,type LinearTravelLesson as Lesson} from '@/lib/russianTravel/linear';
import {advanceLinearTravel,recordLinearTravel,previousLinearTravel,restartLinearTravel,type TravelProgress} from '@/lib/russianTravel/state';
import {useTravelAutoMic} from './useTravelAutoMic';
import type {TravelSpeak} from './TravelUI';
import {L,ls,TRAVEL_GRADIENT,chapterColor} from './LinearTravelStyles';

export type LinearCourseActions={record:typeof recordLinearTravel;advance:typeof advanceLinearTravel;previous:typeof previousLinearTravel;restart:typeof restartLinearTravel;lessonCount:number};
export type LinearLessonProps={onSource?:()=>void;course?:LinearCourseActions;lesson:Lesson;progress:TravelProgress;commit:(p:TravelProgress)=>Promise<boolean>;ready:boolean;disabled:boolean;error:string;speechError:string;playing:boolean;active:boolean;reload:()=>void;speak:TravelSpeak;stop:()=>void;onBack:()=>void;onNext:()=>void};
export default function LinearTravelLesson({onSource,course,lesson,progress,commit,ready,disabled,error,speechError,playing,active,reload,speak,stop,onBack,onNext}:LinearLessonProps){
 const actions=course??{record:recordLinearTravel,advance:advanceLinearTravel,previous:previousLinearTravel,restart:restartLinearTravel,lessonCount:LINEAR_TRAVEL_LESSONS.length};
 const session=progress.lessons[lesson.id]?.linear??newLinearTravelSession();
 const item=lesson.items[session.cursor];const finished=!!session.completedAt;
 const [microphone,setMicrophone]=useState(true);
 const scroll=useRef<ScrollView>(null);
 const spokenItem=!['usage','check'].includes(item.kind);
 const speechText=item.speechText??item.ru;
 const autoMicrophone=microphone&&!item.listenOnly;
 const handoff=useTravelAutoMic({text:speechText,enabled:ready&&active&&spokenItem&&!finished,autoMic:autoMicrophone,itemKey:item.id,speak,stop});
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
  const fallback={status:(item.kind==='usage'||item.listenOnly?'viewed':'deferred') as 'viewed'|'deferred'};
  void commit(actions.advance(value.progress,lesson.id,fallback,Date.now()));
 };
 const outcome=session.outcomes[item.id];
 const passed=outcome?.status==='spoken'||outcome?.status==='correct';
 const handleSpeech=async(result:{score:number})=>{
  const value=latest.current;if(turn!==generation.current||!alive.current||value.disabled||!value.active||!value.foreground||!value.microphone||item.listenOnly||value.cursor!==session.cursor||finished)return;
  const nextProgress=actions.record(value.progress,lesson.id,session.cursor,{status:result.score>=70?'spoken':'deferred',score:result.score});
  if(await commit(nextProgress)){const current=latest.current;if(turn===generation.current&&alive.current&&current.active&&current.foreground&&current.microphone&&current.cursor===value.cursor)auto.scheduleOnPass(result as Parameters<typeof auto.scheduleOnPass>[0],()=>{if(latest.current.cursor===value.cursor)next();});}
 };
 return <View style={ls.root}>
  <ScrollView ref={scroll} style={ls.scroll} contentContainerStyle={ls.page} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
   <View style={ls.nav}><View style={ls.grow}><Text style={ls.chapter}>روسی در سفر · درس {fa(lesson.number)}</Text><Text style={ls.label}>{lesson.title}</Text></View><Pressable accessibilityRole="button" accessibilityLabel="فهرست درس‌های سفر" style={ls.icon} onPress={()=>{cancel();onBack();}}><ArrowRight size={20} color={L.ink}/></Pressable></View>
   <View style={ls.track} accessibilityLabel={`آموزش ${fa(Object.keys(session.outcomes).length)} از ${fa(lesson.items.length)} مورد`}><View style={[ls.fill,{width:`${Object.keys(session.outcomes).length/lesson.items.length*100}%`}]}/></View>
   {!!error&&<Text accessibilityRole="alert" style={ls.error}>{error}</Text>}
   {!ready&&<><Text style={ls.small}>در حال بازیابی پیشرفت سفر…</Text>{!!error&&<LinearAction secondary label="تلاش دوباره برای خواندن پیشرفت" onPress={reload}/>}</>}
   {!!speechError&&<Text accessibilityLiveRegion="polite" style={ls.error}>{speechError}</Text>}
   {ready&&active&&(finished?<View style={[ls.body,ls.completeBody]}>
    <View style={ls.completionSeal}><CheckCircle2 size={30} color={L.teal}/></View><Text style={[ls.heading,ls.center]}>همهٔ محتوای این درس مرور شد.</Text>
    <Text style={[ls.note,ls.center]}>{fa(lesson.items.length)} مورد آموزشی · {fa(Object.values(session.outcomes).filter(o=>o.status==='spoken').length)} نتیجهٔ گفتار ثبت‌شده</Text>
    <Text style={[ls.small,ls.center]}>ادامه بدون گفتار و موارد نیازمند مرور، قبولی گفتاری محسوب نمی‌شوند. پایان مسیر گواهی تسلط نیست.</Text>
    <LinearAction secondary label="آموزش دوبارهٔ همین درس" disabled={disabled} onPress={()=>{cancel();void commit(actions.restart(progress,lesson.id));}}/>
   </View>:<>
    <View style={[ls.row,ls.spread]}><Text style={[ls.chapter,{color:chapterColor(lesson.section),flex:1}]}>{lesson.chapter}</Text><Text style={[ls.chapter,ls.counter]}>{fa(session.cursor+1)} از {fa(lesson.items.length)}</Text></View>
    {session.cursor===0&&<Text style={ls.small}>{lesson.situation}</Text>}
    {!!item.sourceLabel&&<View style={[ls.row,ls.spread]}><Text testID="book-source-label" style={[ls.small,ls.grow]}>{item.sourceLabel}</Text>{onSource&&<LinearAction secondary label="صفحهٔ اصلی کتاب" onPress={()=>{cancel();onSource();}}/>}</View>}
    <View style={[ls.body,item.kind==='usage'&&ls.usageBody,item.kind==='check'&&ls.checkBody]} testID="linear-travel-item">
     {spokenItem?<>
      <View style={ls.focusPanel} testID="travel-focus-panel"><View style={ls.focusHeader}><Text style={ls.kind}>{LINEAR_KIND_LABEL[item.kind]}</Text><View style={ls.focusIcon} accessible={false}><MessageCircle size={16} color={L.accent}/></View></View><View style={ls.focusText}>
      <Text keepColor testID="linear-russian" style={ls.foreign}>{item.ru}</Text>
      <Text style={ls.meaning}>{item.fa}</Text></View><View style={ls.focusDivider}/>
      <View style={ls.audioRow}><Pressable accessibilityRole="button" accessibilityLabel={playing?'توقف نمونه':'شنیدن نمونه'} style={ls.audio} onPress={()=>{auto.cancel();if(playing)handoff.cancel();else handoff.replay(false,true);}}><LinearGradient colors={TRAVEL_GRADIENT} start={{x:0,y:0}} end={{x:1,y:1}} style={ls.audioFace}>{playing?<Square size={18} color={L.white}/>:<Volume2 size={21} color={L.white}/>}<Text style={ls.audioCaption}>{playing?'در حال پخش':'نمونهٔ صوتی'}</Text></LinearGradient></Pressable><Pressable accessibilityRole="button" accessibilityLabel="شنیدن آهسته" style={ls.audioLink} onPress={()=>{auto.cancel();handoff.replay(true,true);}}><Text style={[ls.small,ls.audioLinkText]}>آهسته</Text></Pressable></View></View>
      <View style={[ls.microphone,!microphone&&{minHeight:72}]}>
       <View style={ls.micWell} accessible={false}/>{autoMicrophone?<>
        {handoff.failed?<Text accessibilityRole="alert" style={ls.warning}>نمونه پخش نشد؛ دوباره پخش کن یا بدون میکروفن ادامه بده.</Text>:handoff.micReady?<SpeakCheck key={item.id} roomMode compact text={speechText} locale="ru-RU" accent={L.accent} autoStart={handoff.micReady} reuseGrantedPermission recordActivity={false} onResult={handleSpeech}/>:<Text style={[ls.small,ls.center]}>بشنو؛ بعد از نمونه، «بگو» خودکار فعال می‌شود.</Text>}
       </>:<Text style={[ls.small,ls.center]}>{item.listenOnly?'این مورد فقط شنیداری است؛ برای قالب ناتمام یا صدای مستقل حرف، نمرهٔ گفتاری ثبت نمی‌شود.':'حالت مطالعه؛ نمونه خودکار پخش می‌شود، گفتار ثبت نمی‌شود.'}</Text>}
       {!item.listenOnly&&<Pressable accessibilityRole="button" accessibilityLabel={microphone?'ادامه بدون میکروفن':'فعال‌کردن گفتار خودکار'} style={ls.secondary} onPress={()=>{cancel();setMicrophone(v=>!v);}}><Text style={ls.small}>{microphone?'ادامه بدون میکروفن':'فعال‌کردن گفتار خودکار'}</Text></Pressable>}
      </View>
      {passed&&<Text accessibilityLiveRegion="polite" style={ls.success}>گفتارت با نمونه تطبیق داشت؛ مورد بعدی آماده می‌شود.</Text>}
      {!!item.parts.length&&<View style={ls.parts}><View style={ls.partsHeader}><Text style={[ls.small,ls.partsLabel,{flex:1}]}>در همین جمله</Text><BookOpen size={14} color={L.teal}/></View>{item.parts.map((p,i)=><Pressable key={i} accessibilityRole="button" accessibilityLabel={`شنیدن جزء: ${p.ru}`} style={ls.part} onPress={()=>{cancel();speak(p.ru,true);}}><Text keepColor style={ls.partRu}>{p.ru}</Text><Text style={ls.partFa}>{p.fa}</Text><View style={ls.partIcon}><Volume2 size={15} color={L.teal}/></View></Pressable>)}</View>}
     </>:item.kind==='usage'?<View style={[ls.focusPanel,ls.usagePanel]} testID="travel-focus-panel"><View style={ls.focusHeader}><Text style={[ls.kind,ls.usageKind]}>{LINEAR_KIND_LABEL[item.kind]}</Text><BookOpen size={18} color={L.gold}/></View><Text style={[ls.heading,ls.usageTitle]}>در کاربرد به خاطر بسپار</Text><Text style={[ls.note,ls.usageNote]}>{item.fa}</Text></View>:<View style={ls.focusPanel} testID="travel-focus-panel"><View style={ls.focusHeader}><Text style={ls.kind}>{LINEAR_KIND_LABEL[item.kind]}</Text><Headphones size={18} color={L.accent}/></View>
      <Text style={ls.note}>{item.fa}</Text>
      <View style={ls.options}>{item.options!.map((option,i)=><Pressable key={i} accessibilityRole="radio" accessibilityLabel={option.ru} accessibilityState={{checked:outcome?.answer===i,disabled:disabled||passed}} disabled={disabled||passed} style={[ls.option,outcome?.answer===i&&(passed?ls.optionCorrect:ls.optionSelected)]} onPress={()=>{cancel();void commit(actions.record(progress,lesson.id,session.cursor,{status:i===item.correct?'correct':'deferred',answer:i}));}}><View style={ls.optionMark}>{outcome?.answer===i?<Check size={18} color={L.accent}/>:<Text style={ls.small}>{fa(i+1)}</Text>}</View><Text keepColor style={ls.optionText}>{option.ru}</Text></Pressable>)}</View>
      {outcome?.answer!==undefined&&<Text accessibilityLiveRegion="polite" style={passed?ls.success:ls.warning}>{passed?'پاسخ درست است.':'این پاسخ مناسب نیست؛ دوباره انتخاب کن یا برای مرور بعدی نگه دار.'}</Text>}
     </View>}
    {!!item.originalText&&<View><Text style={ls.small}>صورت چاپ‌شده در کتاب:</Text><Text keepColor style={ls.partRu}>{item.originalText}</Text></View>}
    {!!item.annotation&&<Text testID="book-item-annotation" style={ls.small}>{item.annotation}</Text>}
    </View>
   </>)}
  </ScrollView>
  <View style={ls.footer}><View style={ls.footerInner}>
   {!finished&&<Text style={[ls.small,ls.center]}>{spokenItem?'ادامهٔ دستی، قبولی گفتاری محسوب نمی‌شود.':item.kind==='check'?'می‌توانی پاسخ بدهی یا این مورد را برای مرور بعدی نگه داری.':'این توضیح بخشی از محتوای همین درس است.'}</Text>}
   <View style={ls.row}>{!finished&&<Pressable accessibilityRole="button" accessibilityLabel="مورد قبلی" accessibilityState={{disabled:disabled||session.cursor===0}} disabled={disabled||session.cursor===0} style={[ls.icon,(disabled||session.cursor===0)&&ls.dim]} onPress={()=>{cancel();void commit(actions.previous(progress,lesson.id));}}><ArrowRight size={20} color={L.ink}/></Pressable>}<View style={ls.grow}><LinearAction label={finished?(lesson.number<actions.lessonCount?'درس بعدی':'بازگشت به فهرست درس‌ها'):session.cursor===lesson.items.length-1?'ثبت پایان درس':item.kind==='usage'?'خواندم؛ ادامه':'مورد بعدی'} disabled={disabled||!active} onPress={finished?()=>{cancel();onNext();}:next} icon/></View></View>
  </View></View>
 </View>;
}
export function LinearAction({label,onPress,disabled=false,secondary=false,icon=false}:{label:string;onPress:()=>void;disabled?:boolean;secondary?:boolean;icon?:boolean}){
 const content=<View style={ls.row}><Text keepColor style={secondary?ls.label:ls.primaryText}>{label}</Text>{icon&&<ArrowLeft size={18} color={L.white}/>}</View>;
 return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{disabled}} disabled={disabled} style={({pressed})=>[secondary?ls.secondary:ls.primary,disabled?ls.dim:pressed&&ls.pressed]} onPress={onPress}>
  {secondary?content:<LinearGradient colors={TRAVEL_GRADIENT} start={{x:1,y:0}} end={{x:0,y:1}} style={ls.primaryFace}>{content}</LinearGradient>}
 </Pressable>;
}
