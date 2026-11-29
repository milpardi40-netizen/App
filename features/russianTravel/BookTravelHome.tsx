import React, {useState} from 'react';
import {Pressable,ScrollView,View} from 'react-native';
import {ArrowRight,ArrowLeft,Check,Search,BookOpen} from 'lucide-react-native';
import {LinearGradient} from 'expo-linear-gradient';
import {LocalizedTextInput as TextInput} from '@/components/LocalizedText';
import {toPersianDigits as fa} from '@/lib/format';
import {BOOK_SECTIONS,BOOK_SOURCE} from '@/lib/russianTravel/book/manifest';
import {BOOK_COVERAGE,BOOK_LESSONS,BOOK_PAGE_LEDGER} from '@/lib/russianTravel/book/content';
import type {BookLesson} from '@/lib/russianTravel/book/types';
import type {TravelProgress} from '@/lib/russianTravel/state';
import {TravelText as Text} from './TravelTypography';
import {LinearAction} from './LinearTravelLesson';
import {L,ls,TRAVEL_GRADIENT,chapterColor} from './LinearTravelStyles';

export default function BookTravelHome({onLegacy,onSource,progress,ready,error,reload,open,exit}:{onLegacy:()=>void;onSource:(pdf:number)=>void;progress:TravelProgress;ready:boolean;error:string;reload:()=>void;open:(lesson:BookLesson)=>void;exit:()=>void}){
 const [query,setQuery]=useState('');
 const done=BOOK_LESSONS.filter(l=>progress.lessons[l.id]?.linear?.completedAt).length;
 const next=BOOK_LESSONS.find(l=>progress.lessons[l.id]?.linear&&!progress.lessons[l.id]?.linear?.completedAt)??BOOK_LESSONS.find(l=>!progress.lessons[l.id]?.linear?.completedAt);
 const q=query.trim().toLocaleLowerCase();
 const matches=(lesson:BookLesson)=>!q||[lesson.title,lesson.chapter,String(lesson.printedPage),fa(lesson.printedPage),...lesson.items.flatMap(i=>[i.ru,i.fa,i.book.sourceRu])].some(s=>s.toLocaleLowerCase().includes(q));
 const results=BOOK_LESSONS.filter(matches);
 return <ScrollView style={ls.root} contentContainerStyle={ls.page} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
  <View style={ls.nav}><Text style={ls.chapter}>نسخهٔ کتاب‌محور · از الفبا تا پایان کتاب</Text><Pressable accessibilityRole="button" accessibilityLabel="انتخاب بخش آموزشی" style={ls.icon} onPress={exit}><ArrowRight size={20} color={L.ink}/></Pressable></View>
  <LinearGradient colors={TRAVEL_GRADIENT} start={{x:1,y:0}} end={{x:0,y:1}} style={ls.hero}><View style={ls.heroTitleRow}><Text style={[ls.heading,ls.heroTitle]}>روسی در سفر · ترتیب کتاب</Text><BookOpen size={25} color="#F5D591"/></View><Text style={[ls.note,ls.heroNote]}>هر بار یک مورد؛ به ترتیب صفحه‌های منبع.</Text><Text style={[ls.small,ls.heroCopy]}>مقدمات، ده فصل و راهنمای تاریخیِ پایانی؛ {fa(BOOK_COVERAGE.sourceBodyPages)} صفحهٔ موجود در ترتیب کتاب. واژه‌ها و گزینه‌ها جدا شده‌اند؛ توضیح‌ها و ترجمه‌ها ویرایش آموزشی‌اند و تصویر اصل هر صفحه نیز در دسترس است.</Text></LinearGradient>
  <LinearAction label="مطالعهٔ اصل کتاب تا انتها" onPress={()=>onSource(1)} icon/>
  <Text style={ls.warning}>پیشرفت کتاب جدا ذخیره می‌شود؛ سابقهٔ دورهٔ قبلی از پیوند زیر در دسترس است و پاک نمی‌شود. راهنمای پایانی، متن تاریخی است نه توصیهٔ جاریِ سفر.</Text>
  <LinearAction secondary label="درس‌ها و سابقهٔ نسخهٔ قبلی" onPress={onLegacy}/>
  {!!error&&<><Text accessibilityRole="alert" style={ls.error}>{error}</Text><LinearAction secondary label="تلاش دوباره برای خواندن پیشرفت" onPress={reload}/></>}
  {ready?<View style={ls.journey}><Text style={ls.small}>{fa(done)} صفحهٔ کتاب مرور شده است.</Text>{next?<LinearAction label={`ادامه از صفحهٔ ${fa(next.printedPage)}: ${next.title}`} onPress={()=>open(next)} icon/>:<Text style={ls.note}>از آغاز تا پایانِ محتوای این نسخه مرور شد.</Text>}</View>:!error&&<Text style={ls.small}>در حال بازیابی پیشرفت کتاب…</Text>}
  <View style={ls.searchWrap}><Search size={18} color={L.muted}/><TextInput accessibilityLabel="جست‌وجو در کتاب" style={ls.search} placeholder="صفحه، عبارت یا معنی…" value={query} onChangeText={setQuery}/></View>
  {q&&results.length===0&&<Text style={ls.small}>نتیجه‌ای در متن آموزشی پیدا نشد؛ تصویر اصل صفحات نیز در بخش مرجع در دسترس است.</Text>}
  {BOOK_SECTIONS.map((section,index)=>{
   const lessons=results.filter(l=>l.section===index);
   const pending=BOOK_PAGE_LEDGER.filter(p=>p.section===section.id&&p.status==='pending');
   if(q&&!lessons.length)return null;
   return <View key={section.id} style={ls.section}>
    <View style={[ls.chapterHeading,{borderColor:chapterColor(index)}]}><Text style={[ls.chapterLabel,{color:chapterColor(index)}]}>{section.title} · {fa(section.start)}–{fa(section.end)}</Text></View>
    {lessons.map(lesson=>{const session=progress.lessons[lesson.id]?.linear;return <Pressable key={lesson.id} accessibilityRole="button" accessibilityLabel={`بازکردن صفحهٔ ${fa(lesson.printedPage)}: ${lesson.title}`} disabled={!ready} style={({pressed})=>[ls.listRow,next?.id===lesson.id&&ls.currentLesson,!ready&&ls.dim,pressed&&ls.pressed]} onPress={()=>open(lesson)}>
     <View style={ls.numberBadge}><Text style={ls.number}>{fa(lesson.printedPage)}</Text></View><View style={ls.listCopy}><Text style={ls.label}>{lesson.title}</Text><Text style={ls.small}>{fa(lesson.items.length)} مورد · {session?.completedAt?'مرور شده':session?`ادامه از مورد ${fa(session.cursor+1)}`:'شروع مطالعه'}</Text></View>{session?.completedAt?<Check size={16} color={L.teal}/>:<ArrowLeft size={16} color={L.muted}/>}</Pressable>;})}
    {!q&&pending.length>0&&<Text style={ls.small}>صفحات {fa(pending[0].printedPage)} تا {fa(pending[pending.length-1].printedPage)}: در انتظار تطبیق متن و تبدیل به آموزش؛ هنوز درس قابل اجرا نیستند.</Text>}
    {!q&&pending.length>0&&<LinearAction secondary label={`مطالعهٔ اصل این بخش · صفحهٔ ${fa(pending[0].printedPage)}`} onPress={()=>onSource(pending[0].pdfPage)}/>}
   </View>;
  })}
  <Text style={ls.small}>صفحات چاپی {BOOK_SOURCE.missingPrintedPages.map(fa).join('، ')} در فایل دریافتی موجود نیستند؛ محتوایشان ساخته نشده است. ترجمه و توضیح‌های فارسی ویرایش آموزشی‌اند؛ آوانویسی‌های تقریبی و خطاهای منبع بدون توضیح به‌عنوان حقیقت تأیید نمی‌شوند. صدا مصنوعی است، نه صوت کتاب. راهنمای پایانی هنوز اطلاعات جاری و تأییدشدهٔ سفر محسوب نمی‌شود.</Text>
 </ScrollView>;
}
