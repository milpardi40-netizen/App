import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, ScrollView, View } from 'react-native';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useIsFocused } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LocalizedText as Text, LocalizedTextInput as TextInput } from '@/components/LocalizedText';
import { isLanguageEnabled } from '@/lib/features';
import { playRussianSpeech, stopRussianSpeech } from '@/lib/russianSpeech';
import { travelPageLabel } from '@/lib/russianTravel/pageLinks';
import { narrationRate } from '@/lib/narration';
import { TRAVEL_LESSONS, TRAVEL_SECTIONS, travelSearch, type TravelLesson } from '@/lib/russianTravel/content';
import { createTravelStore, emptyTravelProgress, type TravelProgress } from '@/lib/russianTravel/state';
import { MISSION_GROUPS, missionLessonOrder } from '@/lib/russianTravel/missions';
import MissionLesson from './MissionLesson';
import { Button, Phrase, Track, s } from './TravelUI';

const store = createTravelStore(AsyncStorage);
const ordered = missionLessonOrder();
export default function TravelScreen() {
  return isLanguageEnabled('ru') ? <TravelWorkspace /> : <Redirect href={'/languages' as never} />;
}
function TravelWorkspace() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const id = typeof params.id === 'string' ? params.id : undefined;
  const lesson = TRAVEL_LESSONS.find(item => item.id === id);
  const [progress, setProgress] = useState<TravelProgress>(emptyTravelProgress);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<'path' | 'reference' | 'review'>('path');
  const [query, setQuery] = useState('');
  const [showTopics, setShowTopics] = useState(false);
  const [expanded, setExpanded] = useState<string>('ready');
  const [section, setSection] = useState<number>();
  const [speechError, setSpeechError] = useState('');
  const [playing, setPlaying] = useState(false);
  const scrollRef = useRef<ScrollView>(null);
  const activeStage = lesson ? progress.lessons[lesson.id]?.mission?.stage ?? 0 : undefined;
  useEffect(() => { scrollRef.current?.scrollTo({ y: 0, animated: false }); }, [id, activeStage]);
  const mounted = useRef(true);
  const writing = useRef(false);
  const focused = useIsFocused();
  const speechRun = useRef(0);
  const stop = useCallback(() => { speechRun.current++; setPlaying(false); void stopRussianSpeech().catch(() => undefined); }, []);
  const load = useCallback(async () => {
    setReady(false); setError('');
    try { const saved = await store.read(); if (mounted.current) { setProgress(saved); setReady(true); } }
    catch { if (mounted.current) setError('پیشرفت سفر خوانده نشد. برای جلوگیری از پاک‌شدن داده، ذخیره غیرفعال است. دوباره تلاش کنید؛ مرجع آزاد همچنان قابل استفاده است.'); }
  }, []);
  useEffect(() => { mounted.current = true; void load(); return () => { mounted.current = false; speechRun.current++; void stopRussianSpeech().catch(() => undefined); }; }, [load]);
  useEffect(() => { stop(); }, [id, focused, mode, stop]);
  const commit = async (next: TravelProgress): Promise<boolean> => {
    if (!ready || writing.current) return false;
    writing.current = true; setBusy(true); setError('');
    try { await store.save(next); if (mounted.current) setProgress(next); return true; }
    catch { if (mounted.current) setError('ذخیره انجام نشد؛ پیشرفت قبلی دست‌نخورده است. دوباره همان دکمه را بزنید.'); return false; }
    finally { writing.current = false; if (mounted.current) setBusy(false); }
  };
  const speak = (text: string, slow = false) => {
    setSpeechError(''); setPlaying(true); const run = ++speechRun.current;
    const error = () => { if (mounted.current && speechRun.current === run) { setPlaying(false); setSpeechError('صدای روسی پخش نشد. موتور گفتار روسی دستگاه یا مرورگر را بررسی کنید؛ متن و تمرین‌ها در دسترس‌اند.'); } };
    void playRussianSpeech(text, narrationRate('ru-RU', slow ? 'slow' : 'listen'), error, () => { if (mounted.current && speechRun.current === run) setPlaying(false); }).catch(error);
  };
  const open = (item: TravelLesson) => { stop(); router.push({ pathname: '/learn/ru/travel', params: { id: item.id } } as never); };
  const completed = TRAVEL_LESSONS.filter(l => progress.lessons[l.id]?.completedAt).length;
  const due = TRAVEL_LESSONS.filter(l => (progress.lessons[l.id]?.dueAt ?? Infinity) <= Date.now());
  const unfinished = ordered.find(l => progress.lessons[l.id]?.mission && !progress.lessons[l.id]?.mission?.completedAt);
  const next = unfinished ?? ordered.find(l => !l.supplemental && !progress.lessons[l.id]?.completedAt) ?? ordered.find(l => !progress.lessons[l.id]?.completedAt);
  const difficult = ordered.filter(l => (progress.lessons[l.id]?.difficult?.length ?? 0) + (progress.lessons[l.id]?.mission?.mistakes.length ?? 0) > 0);
  const results = travelSearch(query, section).filter(l => mode !== 'review' || [...due, ...difficult].some(d => d.id === l.id));
  return <ScrollView ref={scrollRef} style={s.root} contentContainerStyle={s.container} keyboardShouldPersistTaps="handled">
    <View style={[s.header, !!lesson && { padding: 16, gap: 8 }]}><Text style={[s.eyebrow, { color: '#a7ded8' }]}>آموزش مستقل · همراه موضوعی کتاب</Text>
      <Text style={[s.title, !!lesson && { fontSize: 24, lineHeight: 34 }]}>روسی در سفر</Text>
      {!lesson && <Text style={[s.body, { color: '#e0eef4' }]}>یک سفر، هشت فصل و ۶۳ مأموریت؛ از آماده‌شدن برای ارتباط تا حل مسئله در سفر.</Text>}
      <Button title={id ? 'فهرست سفر' : 'انتخاب بخش آموزشی'} secondary onPress={() => { stop(); if (id) router.replace('/learn/ru/travel' as never); else router.replace('/languages' as never); }} />
    </View>
    {!lesson ? <View style={s.notice}><Text style={s.small}>این بخش تألیفی است، نه نسخهٔ دیجیتال کتاب. اسکن، صوت و واژه‌نامهٔ کامل کتاب بازنشر نشده‌اند. پیشرفت اینجا جدا از دورهٔ روسی است. صوت، گفتار مصنوعی دستگاه و وابسته به نصب صدای روسی است؛ ارزیابی تلفظ انجام نمی‌شود.</Text></View> : <Text style={s.small}>صوت مصنوعی دستگاه · بدون ارزیابی تلفظ · پیشرفت مستقل</Text>}
    {playing && <Button title="توقف صدا" secondary onPress={stop} />}
    {!!speechError && <Text accessibilityLiveRegion="polite" style={s.error}>{speechError}</Text>}
    {!!error && <Text accessibilityRole="alert" style={s.error}>{error}</Text>}
    {!ready && !error && <ActivityIndicator accessibilityLabel="خواندن پیشرفت مستقل سفر" />}
    {!ready && !!error && <Button title="تلاش دوباره برای خواندن پیشرفت" secondary onPress={() => void load()} />}
    {id && !lesson ? <View style={s.card}><Text style={s.body}>شناسهٔ درس معتبر نیست. از فهرست سفر انتخاب کنید.</Text></View> : lesson ?
      <MissionLesson previous={ordered[ordered.findIndex(l => l.id === lesson.id) - 1]} key={lesson.id} lesson={lesson} progress={progress} commit={commit} disabled={!ready || busy} speak={speak} stop={stop} onNext={() => {
        const following = ordered[ordered.findIndex(l => l.id === lesson.id) + 1];
        if (following) router.replace({ pathname: '/learn/ru/travel', params: { id: following.id } } as never);
        else router.replace('/learn/ru/travel' as never);
      }} /> : <>
      {mode === 'path' && <View style={s.card}>
        <Text style={s.eyebrow}>یادگیری موقعیتی · مستقل از روسی عمومی</Text>
        <Text style={s.heading}>سفر را از همین‌جا ادامه بده</Text>
        <Text style={s.body}>{ready ? `${completed} از ${TRAVEL_LESSONS.length} مأموریت تمرین شده · ${due.length} مرورِ موعدرسیده` : 'مرجع باز است؛ برای ثبت پیشرفت، خواندن حافظه باید موفق شود.'}</Text>
        <Track value={completed / TRAVEL_LESSONS.length} />
        <Text style={s.small}>موقعیت ← آمادگی ← درک ← یادگیری ← ساختن ← نقش‌آفرینی ← کاربرد تازه ← مرور. همهٔ درس‌ها بازند؛ ترتیب پیشنهادی از آسان به دشوار است، نه تعیین سطح CEFR.</Text>
        {next && <Button title={`ادامهٔ پیشنهادی: ${next.title}`} onPress={() => open(next)} />}
        <Button title={`مرور امروز · ${due.length} درس موعدرسیده / ${difficult.length} درس دارای مورد دشوار`} secondary onPress={() => setMode('review')} />
      </View>}
      <View style={s.row}>{(['path', 'reference', 'review'] as const).map((value, i) => <Button key={value} secondary selected={mode === value} title={['مسیر یادگیری', 'مرجع آزاد سفر', 'مرور موعدرسیده'][i]} onPress={() => { stop(); setMode(value); }} />)}</View>
      {mode === 'reference' && <Text style={s.badge}>الان در سفرم · عبارت‌ها بدون پیش‌نیاز و بدون ثبت پیشرفت باز هستند.</Text>}
      <View style={s.row}>{['rt-safety', 'rt-doctor', 'rt-repair', 'rt-directions'].map(quickId => {
        const quick = TRAVEL_LESSONS.find(l => l.id === quickId)!;
        return <Button key={quickId} secondary title={`عبارت فوری: ${quick.title}`} onPress={() => { stop(); setMode('reference'); setQuery(quick.title); setSection(undefined); }} />;
      })}</View>
      <TextInput accessibilityLabel="جست‌وجوی فارسی یا روسی در سفر" style={s.input} value={query} onChangeText={setQuery} placeholder="جست‌وجوی فارسی یا روسی…" />
      <View style={s.row}><Button title="همهٔ موضوع‌ها" secondary selected={section === undefined} onPress={() => setSection(undefined)} />
        <Button title={showTopics ? 'بستن فهرست موضوع‌ها' : 'انتخاب موضوع'} secondary onPress={() => setShowTopics(value => !value)} />
      </View>
      {section !== undefined && <Text style={s.small}>موضوع انتخاب‌شده: {TRAVEL_SECTIONS[section]}</Text>}
      {showTopics && <View style={s.row}>{TRAVEL_SECTIONS.map((title, index) => <Button key={title} title={title} secondary selected={section === index} onPress={() => { setSection(index); setShowTopics(false); }} />)}</View>}
      {results.length === 0 && <Text style={s.body}>{mode === 'review' ? 'مرور موعدرسیده‌ای با این جست‌وجو نیست؛ هر درس را می‌توانی از فهرست دوباره تمرین کنی.' : 'چیزی پیدا نشد؛ واژهٔ کوتاه‌تر یا موضوع دیگری انتخاب کن.'}</Text>}
      {mode === 'path' && !query.trim() && section === undefined ? MISSION_GROUPS.map((group, index) => {
        const done = group.lessonIds.filter(id => progress.lessons[id]?.completedAt).length;
        return <View key={group.id} style={s.card}>
          <Text style={s.eyebrow}>فصل {index + 1} · {done} از {group.lessonIds.length} مأموریت</Text>
          <Text style={s.heading}>{group.title}</Text><Text style={s.body}>{group.goal}</Text>
          <Track value={done / group.lessonIds.length} />
          <Button title={`${expanded === group.id ? 'بستن' : 'دیدن'} مأموریت‌ها: ${group.title}`} secondary onPress={() => setExpanded(expanded === group.id ? '' : group.id)} />
          {expanded === group.id && group.lessonIds.map((id, i) => {
            const item = ordered.find(l => l.id === id)!;
            const saved = progress.lessons[id];
            return <View key={id} style={s.phrase}><Text style={s.heading}>{i + 1}. {item.title}</Text>
              <Text style={s.small}>{item.situation}</Text>
              <Text style={s.small}>{saved?.completedAt ? 'تمرین شده ✓' : saved?.mission ? `در حال یادگیری · گام ${saved.mission.stage + 1} از ۸` : 'آمادهٔ شروع'}{item.supplemental ? ' · مکمل آزاد' : ''}</Text>
              <Button title={`بازکردن درس: ${item.title}`} secondary onPress={() => open(item)} />
            </View>;
          })}
        </View>;
      }) : results.map(item => <View key={item.id} style={s.card}>
        <Text style={s.eyebrow}>{TRAVEL_SECTIONS[item.section]} · چاپی {travelPageLabel(item.sourcePages)}</Text>
        <Text style={s.heading}>{item.title}{ready && progress.lessons[item.id]?.completedAt ? ' ✓' : ''}</Text>
        <Text style={s.body}>{item.situation}</Text>
        {mode === 'review' && <Text style={s.small}>موارد دشوار: {[...new Set([...(progress.lessons[item.id]?.difficult ?? []), ...(progress.lessons[item.id]?.mission?.mistakes ?? [])])].map(i => item.phrases[i].fa).join('، ') || 'مرور زمان‌بندی‌شدهٔ درس'}</Text>}
        {item.supplemental && <Text style={s.small}>مکمل آزاد؛ شرط دسترسی به عبارت‌های ضروری نیست.</Text>}
        {mode === 'reference' && <><Text style={s.small}>{item.note}</Text>{item.phrases.map(p => <Phrase key={p.ru} phrase={p} speak={speak} />)}</>}
        <Button title={`بازکردن درس: ${item.title}`} secondary onPress={() => open(item)} />
      </View>)}
      <View style={s.notice}><Text style={s.small}>پیوند صفحه‌ها موضوعی است، نه ادعای انتقال تک‌تک واژه‌ها. صفحات چاپی ۹، ۱۰ و ۲۲۴ در فایل ارائه‌شده نیستند. برچسب بریدهٔ شبه‌جزیره، نقشهٔ تاریخی و ۵۵ گروه اطلاعات عملیِ قدیمی تأیید انتشار نگرفته‌اند. تمرین‌ها جای راهنمای حقوقی، پزشکی یا اطلاعات جاری سفر نیستند.</Text></View>
    </>}
  </ScrollView>;
}