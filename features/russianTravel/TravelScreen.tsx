import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useIsFocused } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LocalizedText as Text, LocalizedTextInput as TextInput } from '@/components/LocalizedText';
import { isLanguageEnabled } from '@/lib/features';
import { playRussianSpeech, stopRussianSpeech } from '@/lib/russianSpeech';
import { travelPageLabel } from '@/lib/russianTravel/pageLinks';
import { narrationRate } from '@/lib/narration';
import { TRAVEL_ALPHABET, TRAVEL_LESSONS, TRAVEL_SECTIONS, travelSearch, type TravelLesson, type TravelPhrase } from '@/lib/russianTravel/content';
import { createTravelStore, emptyTravelProgress, finishTravelLesson, newTravelSession, restartTravelLesson, travelCanFinish, travelQuizAnswers, type TravelProgress } from '@/lib/russianTravel/state';

const store = createTravelStore(AsyncStorage);
const stages = ['موقعیت', 'عبارت و شنیدن', 'تمرین', 'گفت‌وگو', 'مرور فعال'];
function Button({ title, onPress, disabled = false, selected = false, secondary = false }: { title: string; onPress: () => void; disabled?: boolean; selected?: boolean; secondary?: boolean }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={title} accessibilityState={{ disabled, selected }} disabled={disabled} onPress={onPress}
    style={({ pressed }) => [s.button, secondary && s.secondary, selected && s.selected, (disabled || pressed) && s.dim]}>
    <Text style={[s.buttonText, secondary && s.secondaryText]}>{title}</Text>
  </Pressable>;
}
function Phrase({ phrase, speak }: { phrase: TravelPhrase; speak: (text: string, slow?: boolean) => void }) {
  return <View style={s.phrase}>
    <Text style={s.ru}>{phrase.ru}</Text><Text style={s.body}>{phrase.fa}</Text>
    <View style={s.row}><Button title={`شنیدن: ${phrase.ru}`} secondary onPress={() => speak(phrase.ru)} />
      <Button title={`آهسته: ${phrase.ru}`} secondary onPress={() => speak(phrase.ru, true)} /></View>
  </View>;
}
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
  const [section, setSection] = useState<number>();
  const [speechError, setSpeechError] = useState('');
  const [playing, setPlaying] = useState(false);
  const scrollRef = useRef<ScrollView>(null);
  const activeStage = lesson ? progress.lessons[lesson.id]?.stage ?? 0 : undefined;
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
  const next = TRAVEL_LESSONS.find(l => !l.supplemental && !progress.lessons[l.id]?.completedAt);
  const results = travelSearch(query, section).filter(l => mode !== 'review' || due.some(d => d.id === l.id));
  return <ScrollView ref={scrollRef} style={s.root} contentContainerStyle={s.container} keyboardShouldPersistTaps="handled">
    <View style={s.header}><Text style={[s.eyebrow, { color: '#a7ded8' }]}>آموزش مستقل · همراه موضوعی کتاب</Text>
      <Text style={s.title}>روسی در سفر</Text>
      <Text style={[s.body, { color: '#e0eef4' }]}>از اولین سلام تا درخواست کمک؛ درس کوتاه، تمرین موقعیتی و مرجع بدون قفل.</Text>
      <Button title={id ? 'فهرست سفر' : 'انتخاب بخش آموزشی'} secondary onPress={() => { stop(); if (id) router.replace('/learn/ru/travel' as never); else router.replace('/languages' as never); }} />
    </View>
    <View style={s.notice}><Text style={s.small}>این بخش تألیفی است، نه نسخهٔ دیجیتال کتاب. اسکن، صوت و واژه‌نامهٔ کامل کتاب بازنشر نشده‌اند. پیشرفت اینجا جدا از دورهٔ روسی است. صوت، گفتار مصنوعی دستگاه و وابسته به نصب صدای روسی است؛ ارزیابی تلفظ انجام نمی‌شود.</Text></View>
    {playing && <Button title="توقف صدا" secondary onPress={stop} />}
    {!!speechError && <Text accessibilityLiveRegion="polite" style={s.error}>{speechError}</Text>}
    {!!error && <Text accessibilityRole="alert" style={s.error}>{error}</Text>}
    {!ready && !error && <ActivityIndicator accessibilityLabel="خواندن پیشرفت مستقل سفر" />}
    {!ready && !!error && <Button title="تلاش دوباره برای خواندن پیشرفت" secondary onPress={() => void load()} />}
    {id && !lesson ? <View style={s.card}><Text style={s.body}>شناسهٔ درس معتبر نیست. از فهرست سفر انتخاب کنید.</Text></View> : lesson ?
      <LessonView key={lesson.id} lesson={lesson} progress={progress} commit={commit} disabled={!ready || busy} speak={speak} stop={stop} onNext={() => {
        const following = TRAVEL_LESSONS[TRAVEL_LESSONS.findIndex(l => l.id === lesson.id) + 1];
        if (following) router.replace({ pathname: '/learn/ru/travel', params: { id: following.id } } as never);
        else router.replace('/learn/ru/travel' as never);
      }} /> : <>
      {mode === 'path' && <View style={s.card}><Text style={s.heading}>مسیر پیوسته، از آسان به دشوار</Text>
        <Text style={s.body}>{ready ? `${completed} از ${TRAVEL_LESSONS.length} درس تمرین شده · ${due.length} مرورِ موعدرسیده` : 'مرجع باز است؛ برای ثبت پیشرفت، خواندن حافظه باید موفق شود.'}</Text>
        <Text style={s.small}>تکمیل یعنی دو پاسخ درست و مرور فعالِ خودارزیابی؛ گواهی تسلط یا سطح CEFR نیست. همهٔ درس‌ها بازند؛ ترتیب پیشنهادی از بالا به پایین است.</Text>
        {next && <Button title={`ادامهٔ پیشنهادی: ${next.title}`} onPress={() => open(next)} />}
      </View>}
      <View style={s.row}>{(['path', 'reference', 'review'] as const).map((value, i) => <Button key={value} secondary selected={mode === value} title={['درس‌ها', 'مرجع آزاد سفر', 'مرور موعدرسیده'][i]} onPress={() => { stop(); setMode(value); }} />)}</View>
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
      {results.map(item => <View key={item.id} style={s.card}>
        <Text style={s.eyebrow}>{TRAVEL_SECTIONS[item.section]} · چاپی {travelPageLabel(item.sourcePages)}</Text>
        <Text style={s.heading}>{item.title}{ready && progress.lessons[item.id]?.completedAt ? ' ✓' : ''}</Text>
        <Text style={s.body}>{item.situation}</Text>
        {item.supplemental && <Text style={s.small}>مکمل آزاد؛ شرط دسترسی به عبارت‌های ضروری نیست.</Text>}
        {mode === 'reference' && <><Text style={s.small}>{item.note}</Text>{item.phrases.map(p => <Phrase key={p.ru} phrase={p} speak={speak} />)}</>}
        <Button title={`بازکردن درس: ${item.title}`} secondary onPress={() => open(item)} />
      </View>)}
      <View style={s.notice}><Text style={s.small}>پیوند صفحه‌ها موضوعی است، نه ادعای انتقال تک‌تک واژه‌ها. صفحات چاپی ۹، ۱۰ و ۲۲۴ در فایل ارائه‌شده نیستند. برچسب بریدهٔ شبه‌جزیره، نقشهٔ تاریخی و ۵۵ گروه اطلاعات عملیِ قدیمی تأیید انتشار نگرفته‌اند. تمرین‌ها جای راهنمای حقوقی، پزشکی یا اطلاعات جاری سفر نیستند.</Text></View>
    </>}
  </ScrollView>;
}
function LessonView({ lesson, progress, commit, disabled, speak, stop, onNext }: {
  lesson: TravelLesson; progress: TravelProgress; commit: (next: TravelProgress) => Promise<boolean>;
  disabled: boolean; speak: (text: string, slow?: boolean) => void; stop: () => void; onNext: () => void;
}) {
  const session = progress.lessons[lesson.id] ?? newTravelSession();
  const [revealed, setRevealed] = useState(false);
  const [finished, setFinished] = useState(false);
  const expected = travelQuizAnswers(lesson.id);
  const update = (patch: Partial<typeof session>) => void commit({ ...progress, lessons: { ...progress.lessons, [lesson.id]: { ...session, ...patch } } });
  const quizCorrect = session.answers.every((answer, i) => answer === expected[i]);
  const canAdvance = session.stage !== 2 || quizCorrect;
  const recall = lesson.phrases[lesson.answer];
  return <View style={s.card}>
    <Text style={s.eyebrow}>{TRAVEL_SECTIONS[lesson.section]} · پیوند موضوعی: صفحات چاپی {travelPageLabel(lesson.sourcePages)}</Text>
    <Text style={s.heading}>{lesson.title}</Text>
    <Text style={s.small}>{stages[session.stage]} · گام {session.stage + 1} از ۵</Text>
    <View style={s.track}>{stages.map((label, i) => <View key={label} style={[s.segment, session.stage >= i && s.segmentDone]} />)}</View>
    {session.completedAt && <Text style={s.small}>آخرین تمرین ثبت شده است. با شروع دوباره، سابقه و موعد مرور حفظ می‌شود.</Text>}
    <Button title="شروع دوبارهٔ همین درس" secondary disabled={disabled} onPress={() => { stop(); setRevealed(false); setFinished(false); void commit(restartTravelLesson(progress, lesson.id)); }} />
    {session.stage === 0 && <><Text style={s.heading}>در موقعیت واقعی چه می‌خواهی بگویی؟</Text><Text style={s.body}>{lesson.situation}</Text>
      <Text style={s.body}>{lesson.note}</Text><Text style={s.small}>پیش‌نیاز پیشنهادی: درس قبلی مسیر. اگر عجله داری، عبارت‌ها در مرجع آزاد هستند.</Text>
      {lesson.id === 'rt-alphabet' && <Text style={s.ru}>{TRAVEL_ALPHABET}</Text>}</>}
    {session.stage === 1 && <><Text style={s.body}>{lesson.note}</Text><Text style={s.small}>هر عبارت را بشنو، مکث کن و خودت تکرار کن. پخش‌کردن یا تکرار، نمرهٔ تلفظ ایجاد نمی‌کند.</Text>
      {lesson.phrases.map(p => <Phrase key={p.ru} phrase={p} speak={speak} />)}</>}
    {session.stage === 2 && <>{[0, 1].map(index => <View key={index} style={s.phrase}>
      <Text style={s.body}>{index === 0 ? lesson.prompt : `برای گفتن «${lesson.phrases[expected[1]].fa}» کدام عبارت را انتخاب می‌کنی؟`}</Text>
      {lesson.phrases.map((p, choice) => <Button key={p.ru} title={p.ru} secondary selected={session.answers[index] === choice} disabled={disabled} onPress={() => {
        const answers: [number | null, number | null] = [...session.answers]; answers[index] = choice; update({ answers });
      }} />)}
      {session.answers[index] !== null && <Text accessibilityLiveRegion="polite" style={s.body}>{session.answers[index] === expected[index] ? 'درست است. ' : 'هنوز درست نیست؛ دوباره انتخاب کن. '}{lesson.phrases[expected[index]].ru} — {lesson.phrases[expected[index]].fa}</Text>}
    </View>)}</>}
    {session.stage === 3 && <><Text style={s.body}>نقش مسافر و پاسخ‌دهنده را نوبتی بخوان. این گفت‌وگوی تألیفی برای تمرین است، نه توصیه یا وعدهٔ خدمت.</Text>
      {lesson.dialogue.map((p, i) => <View key={i}><Text style={s.eyebrow}>نوبت {i + 1}</Text><Phrase phrase={p} speak={speak} /></View>)}</>}
    {session.stage === 4 && <><Text style={s.heading}>مرور فعال</Text><Text style={s.body}>بدون دیدن پاسخ بگو: {recall.fa}</Text>
      <Button title="نمایش پاسخ مرور" secondary onPress={() => setRevealed(true)} />
      {revealed && <><Phrase phrase={recall} speak={speak} /><Text style={s.small}>{lesson.note}</Text>
        <Button title={session.recalled ? 'مرور فعال ثبت شد' : 'پاسخم را با نمونه مقایسه کردم'} secondary disabled={disabled || session.recalled} onPress={() => update({ recalled: true })} /></>}
      <Button title="تکمیل و ثبت مرور بعدی" disabled={disabled || finished || !travelCanFinish(lesson.id, session)} onPress={() => {
        stop(); void commit(finishTravelLesson(progress, lesson.id, Date.now())).then(ok => { if (ok) setFinished(true); });
      }} />
      {finished && <><Text accessibilityLiveRegion="polite" style={s.body}>ذخیره شد. مرور بعدی بر اساس دفعات تمرین: ۱، ۳، ۷، ۱۴ و سپس ۳۰ روز بعد. این ثبتِ تمرین است، نه تأیید صحت تلفظ.</Text><Button title="درس بعدی" onPress={onNext} /></>}
      {!quizCorrect && <Text style={s.error}>برای ثبت، به گام تمرین برگرد و هر دو سؤال را درست پاسخ بده.</Text>}</>}
    <View style={s.row}>
      {session.stage > 0 && <Button title="گام قبل" secondary disabled={disabled} onPress={() => { stop(); setFinished(false); update({ stage: session.stage - 1 }); }} />}
      {session.stage < 4 && <Button title="ادامه" disabled={disabled || !canAdvance} onPress={() => { stop(); update({ stage: session.stage + 1 }); }} />}
    </View>
  </View>;
}
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#f3f6fa' },
  container: { padding: 18, paddingBottom: 100, maxWidth: 880, width: '100%', alignSelf: 'center', gap: 16 },
  header: { backgroundColor: '#163b55', padding: 24, borderRadius: 24, gap: 12 },
  eyebrow: { color: '#28747a', fontSize: 14, lineHeight: 24, textAlign: 'right' },
  title: { color: '#ffffff', fontSize: 32, lineHeight: 48, textAlign: 'right' },
  heading: { color: '#163b55', fontSize: 23, lineHeight: 34, textAlign: 'right' },
  body: { color: '#314658', fontSize: 18, lineHeight: 30, textAlign: 'right', writingDirection: 'rtl' },
  small: { color: '#52667a', fontSize: 15, lineHeight: 26, textAlign: 'right', writingDirection: 'rtl' },
  card: { backgroundColor: '#fff', borderColor: '#dbe5ed', borderWidth: 1, borderRadius: 20, padding: 20, gap: 14 },
  notice: { backgroundColor: '#fff7e8', borderRadius: 16, padding: 18 },
  row: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 8 },
  phrase: { padding: 14, borderRadius: 12, backgroundColor: '#f5f8fa', gap: 10 },
  ru: { color: '#173f58', fontSize: 24, lineHeight: 36, textAlign: 'left', writingDirection: 'ltr' },
  button: { backgroundColor: '#126d72', maxWidth: '100%', flexShrink: 1, minHeight: 48, justifyContent: 'center', paddingHorizontal: 18, paddingVertical: 11, borderRadius: 12 },
  buttonText: { color: '#fff', textAlign: 'center', fontSize: 17, lineHeight: 26 },
  secondary: { backgroundColor: '#eaf3f5', borderWidth: 1, borderColor: '#c5dce1' },
  secondaryText: { color: '#164b58' },
  selected: { borderWidth: 2, borderColor: '#126d72', backgroundColor: '#c9e8e4' },
  dim: { opacity: 0.5 },
  input: { backgroundColor: '#fff', borderColor: '#b7cad7', borderWidth: 1, padding: 15, fontSize: 18, textAlign: 'right', borderRadius: 12, minHeight: 52 },
  error: { color: '#a32a32', fontSize: 17, lineHeight: 28, textAlign: 'right' },
  track: { flexDirection: 'row-reverse', gap: 6 },
  segment: { height: 5, flex: 1, backgroundColor: '#dbe5ed', borderRadius: 3 },
  segmentDone: { backgroundColor: '#126d72' },
});
