import React,{useState} from 'react';
import {Image,Platform,Pressable,ScrollView,View,useWindowDimensions} from 'react-native';
import {ArrowLeft,ArrowRight,Minus,Plus} from 'lucide-react-native';
import {LocalizedTextInput as TextInput} from '@/components/LocalizedText';
import {toPersianDigits as fa} from '@/lib/format';
import {BOOK_CONTENTS,BOOK_SOURCE,bookPdfPage} from '@/lib/russianTravel/book/manifest';
import {SOURCE_PAGE_ASSETS} from '@/lib/russianTravel/book/sourceAssets';
import source from '@/lib/russianTravel/book/sourcePages.json';
import {TravelText as Text} from './TravelTypography';
import {LinearAction} from './LinearTravelLesson';
import {L,ls} from './LinearTravelStyles';

// Navigate printed order and retain PDF indices for provenance.
const orderedPages=[...source.pages].sort((a,b)=>(a.printedPage??0)-(b.printedPage??0));
/** Original scans, read-only. Reading a scan must NEVER grant course/lesson completion. */
export default function SourceBookReader({pdfPage,onPage,onBack}:{pdfPage:number;onPage:(pdf:number)=>void;onBack:()=>void}){
 const [zoom,setZoom]=useState(1),[query,setQuery]=useState(''),[error,setError]=useState(''),[index,setIndex]=useState(false);
 const {width}=useWindowDimensions();
 const page=source.pages.find(p=>p.pdfPage===pdfPage);
 const asset=SOURCE_PAGE_ASSETS[pdfPage];
 const position=orderedPages.findIndex(p=>p.pdfPage===pdfPage);
 const previous=orderedPages[position-1]?.pdfPage,next=orderedPages[position+1]?.pdfPage;
 const contentWidth=Math.max(240,Math.min(width-24,900));
 const go=(p:number)=>{setError('');setZoom(1);setIndex(false);onPage(p);};
 const jump=()=>{
  const normalized=query.replace(/[۰-۹]/g,c=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c))).replace(/[٠-٩]/g,c=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(c))).trim();
  if(!/^\d+$/.test(normalized)){setError('شمارهٔ صفحهٔ چاپی را وارد کنید.');return;}
  const printed=Number(normalized),pdf=bookPdfPage(printed);
  if(!pdf){setError(BOOK_SOURCE.missingPrintedPages.some(p=>p===printed)?'این صفحه در فایل دریافتی موجود نیست؛ محتوای آن حدس زده نشده است.':'صفحه‌ای با این شماره در متن موجود نیست.');return;}
  go(pdf);
 };
 if(!page||!asset)return <View style={[ls.root,ls.page]}><Text style={ls.error}>تصویر این صفحه در این نسخه موجود نیست.</Text><LinearAction label="بازگشت به آموزش" onPress={onBack}/></View>;
 return <View style={ls.root}>
  <ScrollView key={`${pdfPage}:${zoom}`} style={ls.scroll} contentContainerStyle={{alignItems:'center',paddingBottom:24,gap:14}} keyboardShouldPersistTaps="handled">
   <View style={[ls.page,{flexGrow:0,paddingBottom:0}]}>
    <View style={ls.nav}><View style={ls.grow}><Text style={ls.label}>{page.printedPage?`متن اصلی کتاب · صفحهٔ ${fa(page.printedPage)}`:'متن اصلی کتاب · جلد'}</Text><Text style={ls.small}>تصویر {fa(pdfPage)} از {fa(BOOK_SOURCE.pdfPages)} · {Platform.OS==='web'?'مرجع تصویری':'آفلاین'}</Text></View><Pressable accessibilityRole="button" accessibilityLabel="بازگشت به آموزش" style={ls.icon} onPress={onBack}><ArrowRight size={20} color={L.ink}/></Pressable></View>
    <Text style={ls.small}>این نمایشِ اصل منبع است، نه درس تک‌موردی. مطالعهٔ تصویر، پایان درس یا قبولی گفتاری ثبت نمی‌کند.</Text>
    {page.printedPage!==null&&page.printedPage>=33&&page.printedPage<225&&<Text style={ls.warning}>این متنِ قدیمی برای آموزش زبان و مراجعه به منبع است؛ مقررات، اطلاعات بانکی و توصیه‌های پزشکی آن تأییدِ وضعیت امروز نیست. برای انتخاب دارو یا دوز مصرف به آن تکیه نکنید.</Text>}
    {page.printedPage!==null&&page.printedPage>=225&&<Text style={ls.warning}>راهنمای پایانی، متن تاریخی کتاب است؛ شماره‌ها، آمار، مقررات، توصیه‌های پزشکی و وضعیت خدمات آن، راهنمای تأییدشدهٔ امروز نیستند. بر اساس این متن دارو یا دوز مصرف انتخاب نکنید.</Text>}
    <View style={ls.row}><Pressable accessibilityRole="button" accessibilityLabel="بزرگ‌نمایی" disabled={zoom>=2.5} style={ls.icon} onPress={()=>setZoom(z=>Math.min(2.5,z+0.5))}><Plus size={20} color={L.ink}/></Pressable><Pressable accessibilityRole="button" accessibilityLabel="کوچک‌نمایی" disabled={zoom<=1} style={ls.icon} onPress={()=>setZoom(z=>Math.max(1,z-0.5))}><Minus size={20} color={L.ink}/></Pressable><View style={ls.grow}><LinearAction secondary label={index?'بستن فهرست کتاب':'فهرست اصلی کتاب'} onPress={()=>setIndex(v=>!v)}/></View></View>
    <View style={ls.row}><TextInput accessibilityLabel="شمارهٔ صفحهٔ چاپی" keyboardType="number-pad" value={query} onChangeText={setQuery} placeholder="شمارهٔ صفحهٔ چاپی" style={[ls.search,ls.grow]}/><LinearAction secondary label="رفتن به صفحه" onPress={jump}/></View>
    {!!error&&<Text accessibilityRole="alert" style={ls.error}>{error}</Text>}
    {index&&<View style={ls.section}><LinearAction secondary label="جلد کتاب" onPress={()=>go(1)}/>{BOOK_CONTENTS.map(c=><Pressable key={`${c.page}:${c.title}`} accessibilityRole="button" accessibilityLabel={`اصل کتاب، صفحهٔ ${fa(c.page)}: ${c.title}`} style={ls.listRow} onPress={()=>go(bookPdfPage(c.page)!)}><Text style={[ls.label,ls.grow]}>{c.title} · {fa(c.page)}</Text></Pressable>)}<Text style={ls.small}>صفحات چاپی {BOOK_SOURCE.missingPrintedPages.map(fa).join('، ')} در اسکن نیستند.</Text></View>}
   </View>
   <ScrollView horizontal style={{width:contentWidth}} contentContainerStyle={{width:contentWidth*zoom}} showsHorizontalScrollIndicator={zoom>1}>
    <Image testID="book-source-image" accessibilityLabel={page.printedPage?`تصویر اصل صفحهٔ ${fa(page.printedPage)} کتاب`:'تصویر جلد کتاب'} source={asset} resizeMode="contain" style={{width:contentWidth*zoom,height:contentWidth*zoom*page.height/page.width,backgroundColor:'#FFFFFF'}}/>
   </ScrollView>
  </ScrollView>
  <View style={ls.footer}><View style={[ls.footerInner,ls.row]}><Pressable accessibilityRole="button" accessibilityLabel="صفحهٔ قبلی کتاب" disabled={!previous} style={[ls.icon,!previous&&ls.dim]} onPress={()=>previous&&go(previous)}><ArrowRight size={20} color={L.ink}/></Pressable><View style={ls.grow}><LinearAction label={next?'صفحهٔ بعدی کتاب':'پایان فایل کتاب؛ بازگشت'} onPress={()=>next?go(next):onBack()} icon/></View><ArrowLeft size={16} color={L.muted}/></View></View>
 </View>;
}
