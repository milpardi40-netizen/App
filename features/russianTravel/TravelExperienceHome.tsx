import React from 'react';
import { Image, Pressable, ScrollView, View } from 'react-native';
import { ArrowLeft, BookOpen, CheckCircle2, ChevronLeft, RotateCcw } from 'lucide-react-native';
import { LocalizedText as Text } from '@/components/LocalizedText';
import { PageNavigation } from '@/components/PageNavigation';
import { toPersianDigits as fa } from '@/lib/format';
import { TRAVEL_EXPERIENCES, EXPERIENCE_STEPS } from '@/lib/russianTravel/experience';
import { missionLessonOrder } from '@/lib/russianTravel/missions';
import type { TravelLesson } from '@/lib/russianTravel/content';
import type { TravelProgress } from '@/lib/russianTravel/state';
import { Action } from './TravelExperienceLesson';
import { C, x } from './ExperienceStyles';
import { TravelTypography, travelSceneArt } from './TravelScene';

function ExperienceHome({progress,ready,error,reload,open,reference,review}: {
 progress:TravelProgress;ready:boolean;error:string;reload:()=>void;open:(l:TravelLesson)=>void;reference:()=>void;review:()=>void;
}) {
 const lessons=missionLessonOrder();
 const started=TRAVEL_EXPERIENCES.find(l=>progress.lessons[l.id]?.experience&&!progress.lessons[l.id]?.experience?.completedAt);
 const next=started??TRAVEL_EXPERIENCES.find(l=>!progress.lessons[l.id]?.completedAt)??TRAVEL_EXPERIENCES[0];
 const nextSource=lessons.find(l=>l.id===next.id)!;
 const done=TRAVEL_EXPERIENCES.filter(l=>progress.lessons[l.id]?.completedAt).length;
 return <View style={x.root}><ScrollView contentContainerStyle={x.page} showsVerticalScrollIndicator={false}>
  <View style={x.nav}><View style={x.grow}><Text style={x.eyebrow}>یک زبان، برای لحظه‌های واقعی</Text><Text style={x.heading}>روسی در سفر</Text></View><PageNavigation backFallback="/languages"/></View>
  <View style={{borderRadius:26,overflow:'hidden',backgroundColor:'#F0E8DA',borderWidth:1,borderColor:'#E7DFD0'}}>
   <Image source={travelSceneArt(next.sceneKind)} resizeMode="cover" accessible={false} style={{height:214,width:'100%'}}/>
   <View style={{padding:18,gap:10,backgroundColor:'#FFFEFA'}}><View style={[x.row,x.spread]}><Text style={x.eyebrow}>سفر از یک گفت‌وگو شروع می‌شود.</Text><Text style={x.tiny}>{fa(done)} از {fa(lessons.length)}</Text></View><Text style={x.title}>{next.title}</Text><Text style={x.sub}>{next.scene}</Text><Action label={started?'ادامهٔ تجربهٔ من':'شروع اولین تجربه'} disabled={!ready} onPress={()=>open(nextSource)} icon={<ArrowLeft size={19} color="#FFFFFF"/>}/></View>
  </View>
  {!!error&&<View style={x.card}><Text accessibilityRole="alert" style={x.error}>{error}</Text><Action secondary label="تلاش دوباره برای خواندن پیشرفت" onPress={reload}/></View>}
  {!ready&&!error&&<Text style={x.sub}>در حال خواندن پیشرفت مستقل سفر…</Text>}
  <View style={x.stageLine}><Text style={x.helperText}>ببین ← همراهی کن ← انجام بده</Text><Text style={x.helperText}>{fa(done)} از {fa(lessons.length)} درس تکمیل شده</Text></View>
  <View style={x.section}><Text style={x.heading}>مسیر درس‌به‌درس · همهٔ ۱۰ فصل</Text>{TRAVEL_EXPERIENCES.map(l=>{
   const session=progress.lessons[l.id]?.experience;
   const finished=!!progress.lessons[l.id]?.completedAt;
   return <Pressable key={l.id} accessibilityRole="button" accessibilityLabel={`بازکردن تجربه: ${l.title}`} onPress={()=>open(lessons.find(s=>s.id===l.id)!)} style={({pressed})=>[{flexDirection:'row-reverse',alignItems:'center',gap:14,borderBottomWidth:1,borderColor:C.line,paddingVertical:15},pressed&&x.dim]}>
    <View style={{width:70,height:74,borderRadius:17,overflow:'hidden',backgroundColor:'#F0E3CD'}}><Image source={travelSceneArt(l.sceneKind)} resizeMode="cover" style={{width:'100%',height:'100%'}}/><View style={{position:'absolute',bottom:3,right:4,backgroundColor:'#FFFCF2',borderRadius:7,paddingHorizontal:6}}><Text style={x.tiny}>{fa(l.number)}</Text></View></View>
    <View style={x.grow}><Text style={x.heading}>{l.title}</Text><Text style={x.tiny}>{l.place}</Text><Text style={x.helperText}>{finished?'کارت همراه آماده است':session?`ادامه از «${EXPERIENCE_STEPS[Math.min(session.phase,2)]}»`:`${fa(l.words.length)} عبارت کاربردی · ${fa(l.dialogue.length)} پیام`}</Text></View>{finished?<CheckCircle2 size={20} color={C.teal}/>:<ChevronLeft size={20} color={C.muted}/>}</Pressable>;
  })}</View>
  <View style={x.row}><View style={x.grow}><Action secondary label="همراه سفر؛ عبارت‌های فوری" icon={<BookOpen size={18} color={C.ink}/>} onPress={reference}/></View><View style={x.grow}><Action secondary label="مرور تجربه‌ها" icon={<RotateCcw size={18} color={C.ink}/>} onPress={review}/></View></View>
  <Text style={x.tiny}>پیشرفت روسی اصلی و انگلیسی جدا و دست‌نخورده است. محتوا تألیفی و صوت مصنوعی دستگاه است؛ ضبط کتاب نیست.</Text>
 </ScrollView></View>;
}

export default function TravelExperienceHome(props:React.ComponentProps<typeof ExperienceHome>) {
 return <TravelTypography><ExperienceHome {...props}/></TravelTypography>;
}
