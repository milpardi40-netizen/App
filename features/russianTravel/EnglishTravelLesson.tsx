import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { Sparkles, Headphones, Mic2, RotateCcw, Volume2 } from 'lucide-react-native';
import { LocalizedText as Text } from '@/components/LocalizedText';
import { FitScrollView } from '@/components/FitScrollView';
import { CourseLessonHeader, CourseLessonFooter, CourseSentenceCard } from '@/components/CourseLessonChrome';
import { englishLessonStyles as s } from '@/components/EnglishLessonStyles';
import { EnglishPalette as Palette, EnglishSupplementTask } from '@/components/EnglishSupplementTask';
import { EnglishSentenceBuilder } from '@/components/EnglishSentenceBuilder';
import { ENGLISH_LEVEL_GRADIENTS } from '@/components/EnglishUI';
import BlindListeningList from '@/components/BlindListeningList';
import SpeakCheck from '@/components/SpeakCheck';
import SpeakDrill from '@/components/SpeakDrill';
import LessonFinalHub from '@/components/LessonFinalHub';
import LessonDialogueRoom from '@/components/LessonDialogueRoom';
import LessonCelebration from '@/components/LessonCelebration';
import { GrammarStageHeader, GrammarNoteCard, GrammarPatternCard } from '@/components/GrammarUsage';
import { useSpeakAutoAdvance } from '@/lib/useSpeakAutoAdvance';
import { ENGLISH_ENGINE_STEPS } from '@/lib/englishLearningEngine';
import { toPersianDigits as fa } from '@/lib/format';
import { newEnglishTravelSession, travelEnglishChecks, travelSentencePattern, type EnglishTravelSession } from '@/lib/russianTravel/englishTemplate';
import { finishEnglishTravel, newTravelSession, restartEnglishTravel, type TravelProgress } from '@/lib/russianTravel/state';
import type { TravelPilot } from '@/lib/russianTravel/pilot';
import type { TravelSpeak } from './TravelUI';

/** Same English course chrome, stages, task widgets and completion modal; travel-only adapter. */
export default function EnglishTravelLesson({ lesson, progress, commit, ready, disabled, error, speechError, playing, active, reload, speak, stop, onBack, onNext }: {
  lesson: TravelPilot; progress: TravelProgress; commit: (next: TravelProgress) => Promise<boolean>; ready: boolean; disabled: boolean;
  error: string; speechError: string; playing: boolean; active: boolean; reload: () => void;
  speak: TravelSpeak; stop: () => void; onBack: () => void; onNext: () => void;
}) {
  const old = progress.lessons[lesson.id] ?? newTravelSession();
  const session = old.englishTemplate ?? newEnglishTravelSession();
  const stage = session.stage;
  const { scheduleOnPass } = useSpeakAutoAdvance(`${lesson.id}:${session.stage}:${session.sentenceIndex}:${active}`);
  const index = session.sentenceIndex;
  const scroll = useRef<ScrollView>(null);
  const [celebrating, setCelebrating] = useState(false);
  const [listenRun, setListenRun] = useState(0);
  const [micReady, setMicReady] = useState(false);
  const samples = useMemo(() => lesson.sentences.map((sentence, i) => ({ ...sentence, en: sentence.text, pattern: travelSentencePattern(lesson, i), vocabulary: [] })), [lesson]);
  const current = samples[index];
  const checks = useMemo(() => travelEnglishChecks(lesson), [lesson]);
  const patch = (value: Partial<EnglishTravelSession>) => commit({ ...progress, lessons: { ...progress.lessons, [lesson.id]: { ...old, englishTemplate: { ...session, ...value } } } });
  const latest = useRef({ patch, speak, disabled, session });
  latest.current = { patch, speak, disabled, session };
  const markBuilt = useCallback((id: string) => {
    const value = latest.current;
    if (!value.disabled && !value.session.completedAt && !value.session.built.includes(id)) void value.patch({ built: [...value.session.built, id] });
  }, []);
  useEffect(() => { scroll.current?.scrollTo({ y: 0, animated: false }); setMicReady(false); stop(); }, [stage, index, stop]);
  // English's sentence-first playback and sequential listening, with the Russian voice.
  useEffect(() => {
    if (!ready || !active || ![1, 2, 3].includes(stage)) return;
    let alive = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    latest.current.speak(current.en, stage === 3, () => {
      if (!alive) return;
      if (stage === 2 && index < samples.length - 1) timer = setTimeout(() => { if (alive) void latest.current.patch({ sentenceIndex: index + 1 }); }, 850);
      else if (stage === 1 || stage === 3) setMicReady(true);
    });
    return () => { alive = false; if (timer) clearTimeout(timer); };
  }, [stage, index, current.en, ready, active, listenRun, samples.length]);
  const move = (value: Partial<EnglishTravelSession>) => { stop(); void patch(value); };
  const next = () => {
    stop();
    if (stage === 1 && index < samples.length - 1) return void patch({ sentenceIndex: index + 1 });
    if (stage < 9) return void patch({ stage: stage + 1, sentenceIndex: 0 });
    if (session.completedAt) { setCelebrating(true); return; }
    void commit(finishEnglishTravel({ ...progress, lessons: { ...progress.lessons, [lesson.id]: { ...old, englishTemplate: session } } }, lesson.id, Date.now())).then(ok => { if (ok) setCelebrating(true); });
  };
  const previous = () => stage === 1 ? index > 0 && move({ sentenceIndex: index - 1 }) : move({ stage: stage - 1, sentenceIndex: 0 });
  const dots = <View style={s.dots}>{samples.map((sentence, i) => <Pressable key={sentence.id} accessibilityRole="button" accessibilityLabel={`جمله ${i + 1}`} disabled={disabled} onPress={() => move({ sentenceIndex: i })} style={[s.dot, index === i && s.dotActive]} />)}</View>;
  const rates = <View style={s.replayRow}>{[true, false].map(slow => <Pressable key={String(slow)} accessibilityRole="button" accessibilityLabel={slow ? 'پخش آهستهٔ جملهٔ روسی' : 'پخش با سرعت طبیعی'} style={s.replayButton} onPress={() => speak(current.en, slow)}><Volume2 size={18} color={Palette.primary} /><Text style={s.replayText}>{slow ? 'آهسته' : 'طبیعی'}</Text></Pressable>)}</View>;
  const mic = <SpeakCheck key={`${stage}:${current.id}`} text={current.en} locale="ru-RU" autoStart={micReady} recordActivity={false} onResult={result => scheduleOnPass(result, () => { if (stage === 1) next(); else if (index < samples.length - 1) move({ sentenceIndex: index + 1 }); })} onSkip={() => stage === 1 ? next() : index < samples.length - 1 && move({ sentenceIndex: index + 1 })} />;
  const onSpeakWithDone = (text: string, done: () => void) => speak(text, false, done);
  return <View style={s.root}>
    <FitScrollView ref={scroll} variant={stage === 6 ? 'classic' : 'default'} style={s.lessonScroll} contentContainerStyle={s.lessonScrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
      <CourseLessonHeader title={`درس ${fa(lesson.number)} · ${lesson.title}`} stage={stage} progress={Math.round((stage + 1) / ENGLISH_ENGINE_STEPS.length * 100)} steps={ENGLISH_ENGINE_STEPS} colors={ENGLISH_LEVEL_GRADIENTS[0]} backFallback="/learn/ru/travel" onBack={() => { stop(); onBack(); }} />
      <View style={s.content}>
        {!ready && <Text style={s.stageDesc}>{error || 'در حال بازیابی جلسه…'}</Text>}
        {!ready && !!error && <Pressable accessibilityRole="button" accessibilityLabel="تلاش دوباره برای خواندن پیشرفت" onPress={reload}><Text style={s.stageTitle}>تلاش دوباره</Text></Pressable>}
        {ready && !!error && <Text accessibilityRole="alert" style={s.speechError}>{error}</Text>}
        {!!speechError && <Text accessibilityLiveRegion="polite" style={s.speechError}>{speechError}</Text>}
        {playing && <Pressable accessibilityRole="button" accessibilityLabel="توقف صدا" style={s.replayButton} onPress={stop}><Text style={s.replayText}>توقف صدا</Text></Pressable>}
        {ready && active && <>
          {stage === 0 && <View style={s.centerStage}><View style={s.bigIcon}><Sparkles size={34} color={Palette.primary} /></View><Text style={s.situation}>{lesson.goal}</Text>
            <View style={s.teachingCard}><Text style={s.teachingTitle}>چطور این درس را یاد بگیریم</Text><Text style={s.teachingLine}>دو جمله را یاد بگیر؛ سپس با شنیدن، تکرار و تمرین مرورشان کن.</Text><Text style={s.teachingLine}>صدای نمونه مصنوعی است. نتیجهٔ تشخیص گفتار، گواهی صحت تلفظ نیست.</Text></View></View>}
          {stage === 1 && <View style={s.sentenceStage}><Text style={s.counter}>جمله {fa(index + 1)} از {fa(samples.length)}</Text>
            <CourseSentenceCard text={current.en} translation={current.fa} pattern={current.pattern} resetKey={current.id} onSpeak={() => speak(current.en)} />{rates}{mic}</View>}
          {stage === 2 && <View style={s.centerStage}><View style={s.bigIcon}><Headphones size={34} color={Palette.primary} /></View><Text style={s.stageTitle}>شنیدن جمله‌ها</Text>
            <BlindListeningList items={samples.map(t => ({ id: t.id, text: t.en, fa: t.fa }))} activeIndex={index} onSelect={i => { if (i === index) speak(samples[i].en); else move({ sentenceIndex: i }); }} onRestart={() => { stop(); if (index) move({ sentenceIndex: 0 }); else setListenRun(n => n + 1); }} restartSignal={listenRun} foreignStyle={s.listenEnglish} />
            <View style={s.shadowTip}><Headphones size={18} color={Palette.primary} /><Text style={s.shadowText}>جمله‌ها به‌ترتیب خودکار پخش می‌شوند؛ هر زمان خواستید «ادامه» را بزنید.</Text></View></View>}
          {stage === 3 && <View style={s.centerStage}><View style={s.bigIcon}><Mic2 size={34} color={Palette.success} /></View><Text style={s.stageTitle}>سایه‌خوانی · Shadowing</Text><Text style={s.stageDesc}>بشنوید، مکث کنید و با همان آهنگ تکرار کنید.</Text><View style={s.speechPractice}><Text style={s.speechTitle}>جملهٔ انتخاب‌شده</Text><Text style={s.speechSentence}>{current.en}</Text>{rates}{mic}</View>{dots}</View>}
          {stage === 4 && <View style={s.centerStage}><View style={s.bigIcon}><RotateCcw size={33} color={Palette.success} /></View><Text style={s.stageTitle}>ساخت جمله</Text>
            <EnglishSentenceBuilder sentence={current} guided levelId={0} pattern={current.pattern} explanation={lesson.note} sentenceIndex={index} sentenceCount={samples.length} builtCount={session.built.length} onSpeak={speak} onBuilt={markBuilt} onNextSentence={index < samples.length - 1 ? () => move({ sentenceIndex: index + 1 }) : undefined} />{dots}</View>}
          {stage === 5 && <View style={s.centerStage}><View style={s.bigIcon}><Sparkles size={34} color={Palette.primary} /></View><Text style={s.stageTitle}>واژگان درس</Text><View style={s.vocabList}>{lesson.words.map(word => <View key={word.ru} style={s.vocabCard}><View style={s.vocabTop}><Text style={s.vocabWord}>{word.ru}</Text><Text style={s.vocabMeaning}>{word.fa}</Text></View>
            <Pressable accessibilityRole="button" accessibilityLabel={`شنیدن واژه: ${word.ru}`} style={s.bubbleSound} onPress={() => speak(word.ru)}><Volume2 size={16} color={Palette.primary} /></Pressable><SpeakCheck compact text={word.ru} locale="ru-RU" recordActivity={false} /></View>)}</View></View>}
          {stage === 6 && <View style={s.grammarStage}><GrammarStageHeader title="دستور در کاربرد" description="الگوی همین جمله‌ها را ببینید و مثالش را بشنوید." /><GrammarNoteCard title="نکتهٔ درس" text={lesson.note} />{samples.map((t, i) => <GrammarPatternCard key={t.id} index={i + 1} pattern={t.pattern} example={t.en} translation={t.fa} onSpeak={() => speak(t.en)} />)}</View>}
          {(stage === 7 || stage === 8) && <View style={s.centerStage}><LessonFinalHub only={stage === 7 ? 'checks' : 'speak'} sections={[
            { id: 'checks', title: 'سنجش کوتاه', subtitle: 'چند سؤال کوتاه برای مرور همین درس.', render: () => <>{checks.map(task => session.checks[task.id] ? <Text key={task.id} style={s.stageDesc}>پاسخ درست ثبت شد ✓</Text> : <EnglishSupplementTask key={task.id} task={task} centered onSave={async (_task, correct) => { if (disabled) throw new Error('Storage unavailable'); const ok = await patch({ checks: { ...session.checks, [task.id]: correct } }); if (!ok) throw new Error('Save failed'); }} />)}</> },
            { id: 'speak', title: 'آزمون گفتاری', subtitle: '۲ جمله؛ هر کدام را بلند بگو و نتیجه را با نمونه مقایسه کن.', render: () => <SpeakDrill key={lesson.id} items={samples.map(t => ({ id: t.id, text: t.en, fa: t.fa }))} locale="ru-RU" recordActivity={false} onSpeak={(text, done) => speak(text, false, done)} onFinish={result => { if (!disabled && session.speakingAverage === undefined) void patch({ speakingAverage: result.average }); }} /> },
          ]} /></View>}
          {stage === 9 && <LessonDialogueRoom language="ru-travel" lessonId={lesson.id} lessonTitle={lesson.title} levelId={0} situation={lesson.goal} lines={samples.map(t => ({ text: t.en, fa: t.fa }))} locale="ru-RU" recordActivity={false} persistHistory={false} onSpeak={onSpeakWithDone} onSpeakOperator={onSpeakWithDone} onSpeakSlow={(text, done) => speak(text, true, done)} />}
        </>}
      </View>
    </FitScrollView>
    <CourseLessonFooter disabled={disabled || !ready || !active} previousLabel={stage >= 2 ? 'مرحلهٔ قبل' : stage === 1 ? 'جملهٔ قبلی' : undefined} previousDisabled={stage === 1 && index === 0} onPrevious={previous} onNext={next} nextLabel={stage === 9 ? 'پایان درس' : stage === 1 && index < samples.length - 1 ? 'جمله بعدی' : 'ادامه'} last={stage === 9}>
      {stage === 9 && <Text style={s.stageDesc}>پایان درس ثبتِ طی‌کردن مسیر است؛ نتیجهٔ سنجش و گفتار جداست، نه گواهی تسلط.</Text>}
    </CourseLessonFooter>
    <LessonCelebration visible={celebrating} lessonTitle={lesson.title} stats={{ sentences: 2, practiceTotal: 0, practiceFirstTry: 0, practiceSeconds: 0, streak: 0, streakExtendedToday: false, assessmentTotal: checks.length, assessmentCorrect: checks.filter(t => session.checks[t.id]).length, speakingAverage: session.speakingAverage }} hasNextLesson={lesson.number === 1} continueLabel={lesson.number === 1 ? 'درس بعدی' : 'فهرست درس‌ها'} onContinue={() => { setCelebrating(false); onNext(); }} onRestart={async () => { stop(); if (!await commit(restartEnglishTravel(progress, lesson.id))) throw new Error('Restart not saved'); setCelebrating(false); }} />
  </View>;
}
