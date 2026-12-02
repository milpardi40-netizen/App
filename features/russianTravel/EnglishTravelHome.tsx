import React from 'react';
import { Image, Pressable, ScrollView, View, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BookOpen, ChevronLeft, Volume2 } from 'lucide-react-native';
import { LocalizedText as Text } from '@/components/LocalizedText';
import { CourseContinueCard } from '@/components/CourseContinueCard';
import { PageNavigation } from '@/components/PageNavigation';
import { MiloGlobeHeadphoneMark } from '@/components/MiloBrandMark';
import { learningHomeStyles as s, LearningHomeColors as C } from '@/components/LearningHomeStyles';
import { toPersianDigits as fa } from '@/lib/format';
import { TRAVEL_LESSONS, type TravelLesson } from '@/lib/russianTravel/content';
import { travelPilotFor } from '@/lib/russianTravel/pilot';
import { missionLessonOrder } from '@/lib/russianTravel/missions';
import type { TravelProgress } from '@/lib/russianTravel/state';
import type { TravelSpeak } from './TravelUI';

export default function EnglishTravelHome({progress, ready, error, reload, open, reference, review, speak, stop, playing, speechError}: {
  progress: TravelProgress; ready: boolean; error: string; reload: () => void;
  open: (lesson: TravelLesson) => void; reference: () => void; review: () => void;
  speak: TravelSpeak; stop: () => void; playing: boolean; speechError: string;
}) {
  const compact = useWindowDimensions().width < 640;
  const lessons = missionLessonOrder();
  const started = lessons.find(l => progress.lessons[l.id]?.englishTemplate && !progress.lessons[l.id]?.englishTemplate?.completedAt);
  const next = started ?? lessons.find(l => !progress.lessons[l.id]?.completedAt) ?? lessons[0];
  const pilot = travelPilotFor(next.id);
  const sentence = pilot?.sentences[0];
  const completed = lessons.filter(l => progress.lessons[l.id]?.completedAt).length;
  return <View style={s.root}><ScrollView contentContainerStyle={s.scrollContent} showsVerticalScrollIndicator={false}><View style={s.page}>
    <View style={s.header}><View style={s.brandLockup}><View style={s.brandMark}><MiloGlobeHeadphoneMark size={48} /></View><View style={s.brandCopy}><Text style={s.headerTitle}>مسیر یادگیری روسی در سفر</Text></View></View><PageNavigation backFallback="/languages" /></View>
    <LinearGradient colors={['#FFFFFF', '#FAF9F5', '#F4F1EA']} start={{ x: .95, y: .08 }} end={{ x: .04, y: 1 }} style={[s.welcomeBlock, compact && s.welcomeBlockCompact]}>
      <View pointerEvents="none" style={s.welcomeGlowOne} /><View pointerEvents="none" style={s.welcomeGlowTwo} />
      <View style={s.welcomeCopy}><Text style={s.welcomeTitle}>روسی برای سفر؛ درس به درس</Text><Text style={s.welcomeDescription}>همان مسیر آموزش انگلیسی، با محتوای کاربردی سفر و پیشرفت مستقل.</Text><View style={s.welcomeTags}><View style={s.welcomeTag}><BookOpen size={12} color={C.gold} /><Text style={s.welcomeTagText}>یادگیری جمله‌محور</Text></View></View></View>
      <View style={[s.welcomeVisual, compact && s.welcomeVisualCompact]}><Image source={require('../../assets/language-learning-hero.jpg')} resizeMode="cover" style={s.welcomeImage} /></View>
    </LinearGradient>
    <Text style={s.panelHint}>نمونهٔ بررسی: درس‌های ۱ و ۲ با قالب انگلیسی آماده‌اند؛ بقیهٔ درس‌ها فعلاً نسخهٔ قبلی‌اند.</Text>
    {!!error && <Pressable accessibilityRole="button" accessibilityLabel="تلاش دوباره برای خواندن پیشرفت" onPress={reload}><Text accessibilityRole="alert">{error} تلاش دوباره</Text></Pressable>}
    {!ready && !error && <Text style={s.panelHint}>در حال خواندن پیشرفت مستقل سفر…</Text>}
    <CourseContinueCard tag={<Text style={s.levelTagName}>روسی در سفر · درس‌به‌درس</Text>} order={lessons.indexOf(next) + 1} total={lessons.length} title={pilot?.title ?? next.title} subtitle={pilot?.goal ?? next.situation} sentence={sentence ? { id: sentence.id, text: sentence.text, fa: sentence.fa, vocabulary: [] } : { id: next.id, text: next.dialogue[0].ru, fa: next.dialogue[0].fa, vocabulary: [] }} sentenceCount={2} progressTitle="روسی در سفر" progressLabel={`${fa(completed)} از ${fa(lessons.length)} درس`} progress={completed / lessons.length * 100} accent={C.accent} started={!!started} accessibilityLabel="ادامهٔ آموزش روسی در سفر" onOpen={() => open(next)} />
    {playing && <Pressable accessibilityRole="button" accessibilityLabel="توقف صدا" style={s.quickCardRow} onPress={stop}><Text style={s.quickTitle}>توقف صدا</Text></Pressable>}
    {!!speechError && <Text accessibilityLiveRegion="polite" style={s.panelHint}>{speechError}</Text>}
    <View style={s.quickGrid}><Pressable accessibilityRole="button" accessibilityLabel="مرجع آزاد سفر" style={[s.quickCardRow, { flexBasis: '47.5%' }]} onPress={reference}><BookOpen size={20} color={C.accent}/><Text style={s.quickTitle}>عبارت‌های فوری سفر</Text></Pressable><Pressable accessibilityRole="button" accessibilityLabel="مرور موعدرسیده" style={[s.quickCardRow, { flexBasis: '47.5%' }]} onPress={review}><Volume2 size={20} color={C.accent}/><Text style={s.quickTitle}>مرور درس‌های سفر</Text></Pressable></View>
    <View style={s.pathPanel}><View style={s.panelHeadingRow}><View style={s.panelHeadingText}><Text style={s.panelTitle}>فهرست درس‌ها</Text><Text style={s.panelHint}>از درس اول شروع کن یا درس دلخواه را مرور کن.</Text></View></View>
      {lessons.map((lesson, i) => {
        const sample = travelPilotFor(lesson.id); const state = progress.lessons[lesson.id];
        return <Pressable key={lesson.id} accessibilityRole="button" accessibilityLabel={`بازکردن درس: ${sample?.title ?? lesson.title}`} style={({pressed}) => [s.quickCardRow, pressed && s.buttonPressed]} onPress={() => open(lesson)}>
          <View style={s.sentenceIcon}><Text style={s.sentenceLabel}>{fa(i + 1)}</Text></View><View style={s.panelHeadingText}><Text style={s.quickTitle}>{sample?.title ?? lesson.title}</Text><Text style={s.panelHint}>{state?.englishTemplate && !state.englishTemplate.completedAt ? `ادامه از مرحلهٔ ${fa(state.englishTemplate.stage + 1)}` : state?.completedAt ? 'تکمیل‌شده · قابل مرور' : 'شروع درس'}{!sample ? ' · نسخهٔ قبلی' : ''}</Text></View><ChevronLeft size={18} color={C.accent} />
        </Pressable>;
      })}
    </View>

    <Text style={s.panelHint}>محتوای تألیفی و صوت مصنوعی دستگاه؛ نه بازنشر کتاب و نه راهنمای جاری پزشکی یا حقوقی. پیشرفت این بخش از انگلیسی و روسی اصلی جداست.</Text>
  </View></ScrollView></View>;
}
