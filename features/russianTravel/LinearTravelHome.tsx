import React,{useState} from 'react';
import {Pressable,ScrollView,View} from 'react-native';
import {ArrowLeft,ArrowRight,Check,MapPin,BookOpen,Headphones,Search} from 'lucide-react-native';
import {LocalizedTextInput as TextInput} from '@/components/LocalizedText';
import {LinearGradient} from 'expo-linear-gradient';
import {TravelText as Text} from './TravelTypography';
import {toPersianDigits as fa} from '@/lib/format';
import {LINEAR_TRAVEL_LESSONS,type LinearTravelLesson} from '@/lib/russianTravel/linear';
import type {TravelProgress} from '@/lib/russianTravel/state';
import {L,ls,TRAVEL_GRADIENT,chapterColor} from './LinearTravelStyles';
import {LinearAction} from './LinearTravelLesson';
export default function LinearTravelHome({onBook,progress,ready,error,reload,open,exit}:{onBook?:()=>void;progress:TravelProgress;ready:boolean;error:string;reload:()=>void;open:(lesson:LinearTravelLesson)=>void;exit:()=>void}){
 const [query,setQuery]=useState('');const [review,setReview]=useState(false);
 const completed=LINEAR_TRAVEL_LESSONS.filter(l=>progress.lessons[l.id]?.linear?.completedAt).length;
 const unfinished=LINEAR_TRAVEL_LESSONS.find(l=>{const s=progress.lessons[l.id]?.linear;return s&&!s.completedAt;});
 const next=unfinished??LINEAR_TRAVEL_LESSONS.find(l=>!progress.lessons[l.id]?.linear?.completedAt)??LINEAR_TRAVEL_LESSONS[0];
 const match=(l:LinearTravelLesson)=>{const q=query.trim().toLocaleLowerCase();return (!q||[l.title,l.chapter,...l.items.flatMap(i=>[i.ru,i.fa])].some(t=>t.toLocaleLowerCase().includes(q)))&&(!review||(progress.lessons[l.id]?.dueAt??Infinity)<=Date.now()||Object.values(progress.lessons[l.id]?.linear?.outcomes??{}).some(o=>o.status==='deferred'));};
 const results=LINEAR_TRAVEL_LESSONS.filter(match);
 return <ScrollView style={ls.root} contentContainerStyle={ls.page} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
  <View style={ls.nav}><Text style={ls.chapter}>آموزش مستقل · پیشرفت جدا از دورهٔ روسی</Text><Pressable accessibilityRole="button" accessibilityLabel="انتخاب بخش آموزشی" style={ls.icon} onPress={exit}><ArrowRight size={20} color={L.ink}/></Pressable></View>
  <LinearGradient colors={TRAVEL_GRADIENT} start={{x:1,y:0}} end={{x:0,y:1}} style={ls.hero}><View pointerEvents="none" accessible={false} style={ls.heroRing}/><View pointerEvents="none" accessible={false} style={ls.heroRingInner}/><View style={ls.heroTitleRow}><Text style={[ls.heading,ls.heroTitle]}>روسی در سفر</Text><View style={ls.heroEmblem} accessible={false}><MapPin size={25} color="#F5D591" strokeWidth={1.5}/></View></View><Text style={[ls.note,ls.heroNote]}>جمله‌به‌جمله، برای سفر آماده شو.</Text><Text style={[ls.small,ls.heroCopy]}>۶۳ درس در ۱۰ فصل، همراه با آمادگی و راهنمای سفر. هر بار یک جمله، عبارت یا واژه؛ با معنی، نمونهٔ صوتی و فرصت گفتن.</Text><View style={ls.heroTags}><View style={ls.heroTag}><BookOpen size={13} color="#E2EDFF"/><Text style={[ls.chapter,ls.heroCopy]}>۶۳ درس</Text></View><View style={ls.heroTag}><Headphones size={13} color="#E2EDFF"/><Text style={[ls.chapter,ls.heroCopy]}>۱۰ فصل</Text></View></View></LinearGradient>
  {onBook&&<LinearAction label="اصل کتاب و آموزش کتاب‌محور" onPress={onBook} icon/>}
  {!!error&&<><Text accessibilityRole="alert" style={ls.error}>{error}</Text><LinearAction secondary label="تلاش دوباره برای خواندن پیشرفت" onPress={reload}/></>}
  {ready?<View style={ls.journey}><View style={[ls.row,ls.spread]}><Text style={[ls.small,ls.progressCopy]}>{fa(completed)} از ۶۳ درس در قالب جدید</Text><Text style={[ls.small,ls.progressCopy]}>{fa(Math.round(completed/63*100))}٪</Text></View><View style={ls.track}><View style={[ls.fill,{width:`${completed/63*100}%`}]}/></View><LinearAction label={`${unfinished?'ادامهٔ':'شروع'} درس ${fa(next.number)}: ${next.title}`} onPress={()=>open(next)} icon/></View>:!error&&<Text style={ls.small}>در حال بازیابی پیشرفت سفر…</Text>}
  <View style={[ls.row,ls.spread]}><View style={ls.sectionTitle}><View style={ls.dot}/><Text style={ls.label}>فهرست درس‌ها</Text></View><Pressable accessibilityRole="button" accessibilityLabel={review?'نمایش همهٔ درس‌ها':'درس‌های نیازمند مرور'} accessibilityState={{selected:review}} style={[ls.secondary,review&&ls.selectedFilter]} onPress={()=>setReview(v=>!v)}><Text style={ls.small}>{review?'همهٔ درس‌ها':'نیازمند مرور'}</Text></Pressable></View>
  <View style={ls.searchWrap}><Search size={18} color={L.muted}/><TextInput accessibilityLabel="جست‌وجوی فارسی یا روسی در سفر" style={ls.search} placeholder="جست‌وجوی درس، جمله یا واژه…" value={query} onChangeText={setQuery}/></View>
  {results.length===0&&<Text style={ls.small}>{review?'درسی برای مرور با این جست‌وجو نیست.':'درسی با این جست‌وجو پیدا نشد.'}</Text>}
  {results.map((lesson,index)=>{const session=progress.lessons[lesson.id]?.linear;const old=progress.lessons[lesson.id];const count=Object.keys(session?.outcomes??{}).length;return <View key={lesson.id}>
   {(index===0||results[index-1].section!==lesson.section)&&<View style={[ls.chapterHeading,{borderColor:chapterColor(lesson.section)}]}><Text style={[ls.chapterLabel,{color:chapterColor(lesson.section)}]}>{lesson.chapter}</Text></View>}
   <Pressable accessibilityRole="button" accessibilityLabel={`بازکردن درس ${fa(lesson.number)}: ${lesson.title}`} style={({pressed})=>[ls.listRow,next.id===lesson.id&&!session?.completedAt&&ls.currentLesson,pressed&&ls.pressed]} onPress={()=>open(lesson)}>
    <View style={[ls.numberBadge,{backgroundColor:`${chapterColor(lesson.section)}12`}]}><Text style={[ls.number,{color:chapterColor(lesson.section)}]}>{fa(lesson.number)}</Text></View><View style={ls.listCopy}><Text style={ls.label}>{lesson.title}</Text><Text style={ls.small}>{session?.completedAt?'مرور کامل در قالب جدید':count?`${fa(count)} از ${fa(lesson.items.length)} مورد آموزشی`:old?.completedAt?'سابقهٔ قبلی محفوظ · قالب جدید آماده است':`${fa(lesson.items.length)} مورد آموزشی`}</Text></View><View style={ls.rowArrow}>{session?.completedAt?<Check size={16} color={L.teal}/>:<ArrowLeft size={16} color={L.muted}/>}</View></Pressable>
  </View>;})}
  <Text style={[ls.small,{paddingVertical:20}]}>محتوا تألیفی است، نه نسخهٔ دیجیتال کتاب. صوت مصنوعی و تشخیص گفتار به دستگاه وابسته‌اند؛ نتیجهٔ گفتار، ارزیابی تخصصی تلفظ نیست. آموزش جای راهنمای پزشکی، حقوقی یا اطلاعات جاری سفر را نمی‌گیرد.</Text>
 </ScrollView>;
}
