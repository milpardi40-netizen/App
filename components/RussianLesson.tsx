import { russianLessonRoomPairs, russianA1Production, russianA1ProductionLabel, isRussianA1, RUSSIAN_A1_ROOM_REVISION, RUSSIAN_PRE_A1_ROOM_REVISION, russianPreA1RoomRevisionFor } from '@/lib/languages/russianA1Practice';
import RussianPreA1Transfer, { RussianPreA1Everyday } from '@/components/RussianPreA1Transfer';
import RussianPreA1Scaffold, { RussianPreA1VerbPacing } from '@/components/RussianPreA1Scaffold';
import { speakOperator } from '@/lib/operatorSpeech';
import { expandedChoiceChecks } from '@/lib/lessonAssessment';
import { prepareLessonRestart } from '@/lib/lessonRestart';
import { RUSSIAN_HELLO_LESSON_ID, PRE_A1_CONTENT_REVISION, russianListeningItems } from '@/lib/languages/russianPreA1';
import {LessonGenderCard, SentenceGenderLabel} from './LessonGenderCard';
import { useStudyTimer } from '@/components/useEnglishStudyTimer';
import { LESSON_STAGE_VERSION } from '@/lib/lessonStages';
import { MiloGlobeHeadphoneMark } from '@/components/MiloBrandMark';
import { LocalizedText as Text, PERSIAN_TRANSLATION_COLOR } from '@/components/LocalizedText';
import { assessmentStyles } from '@/components/assessmentLayout';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Dimensions, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { FitScrollView, lessonScrollOffset } from '@/components/FitScrollView';
import { useFirstTimeHint } from '@/lib/useFirstTimeHint';
import { GrammarNoteCard, GrammarPatternCard, GrammarStageHeader } from '@/components/GrammarUsage';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useIsFocused } from '@react-navigation/native';
import * as Speech from '@/lib/courseSpeech';
import { ArrowRight, ChevronLeft, Headphones, KeyRound, Mic2, RefreshCw, RotateCcw, Sparkles, Volume2 } from 'lucide-react-native';
import ReadingFirstBlock from '@/components/ReadingFirstBlock';
import ProductionTask from '@/components/ProductionTask';
import LessonDialogueRoom from '@/components/LessonDialogueRoom';
import StarterA1Skill from '@/components/StarterA1Skill';
import { RUSSIAN_A1_SKILLS } from '@/lib/languages/russianA1Skills';
import RevealText from '@/components/RevealText';
import SpeakCheck from '@/components/SpeakCheck';
import SpeakDrill, { type SpeakDrillResult } from '@/components/SpeakDrill';
import { saveLessonOutcome, weakSpokenSentences } from '@/lib/lessonOutcomes';
import { autoRead } from '@/lib/autoRead';
import { useSpeakAutoAdvance } from '@/lib/useSpeakAutoAdvance';
import { EnglishPalette as Palette } from '@/components/EnglishSupplementTask';
import { ENGLISH_LEVEL_GRADIENTS } from '@/components/EnglishUI';
import RussianSentenceBuilder from '@/components/RussianSentenceBuilder';
import { GrammarLink } from '@/components/RussianWorkshopUI';
import { lessonChunks, loadCompletedChunks, markChunkDone } from '@/lib/lessonChunks';
import { clearRussianLessonSession, loadRussianLessonSessionWithPresence, saveRussianLessonSession, resetRussianLessonSession } from '@/lib/languages/russianStudyState';
import { RUSSIAN_LESSONS, RUSSIAN_LEVELS, RUSSIAN_LESSON_STAGES, russianProgress, type RussianCourseLesson } from '@/lib/languages/russian';
import { auditLessonsFromEnglish, auditLessonsFromLearning, courseReadiness, } from '@/lib/content/courseAudit';
import { bandReadinessForLevel } from '@/lib/content/readiness';

import type { RussianLessonSession } from '@/lib/languages/russianStudyState';
import { toPersianDigits as fa } from '@/lib/format';
import { playRussianSpeech, stopRussianSpeech, warmRussianSpeech } from '@/lib/russianSpeech';
import { ensureRecordedAudio } from '@/lib/content/coreAudio';
import { narrationRate, type NarrationPace } from '@/lib/narration';
import { Typography } from '@/lib/theme';
import { buildKeyWordsCourse, keyWordsForLesson, type KeyWordsCourse, type KeyWordsLesson } from '@/lib/keyWords';
import { KeyWordCard } from '@/components/KeyWordCard';
import { shuffleChecks } from '@/lib/shuffleChecks';
import LessonFinalHub, { type FinalSection } from '@/components/LessonFinalHub';
import BlindListeningList from '@/components/BlindListeningList';
import LessonCelebration, { type CelebrationStats } from '@/components/LessonCelebration';
import { finishLessonRewards } from '@/lib/lessonRewards';
import { trackLessonCompleted, trackLessonStarted, trackStageReached } from '@/lib/analyticsSession';
import { PersianBridgeCard, RuleCard } from '@/components/PersianBridgeCard';
import { bridgeFor, bridgeRulesForLesson } from '@/lib/languages/russianPersianBridge';
import { recordStudyDay } from '@/lib/studyStreak';
import { nextLessonInOrder, previousSentenceIndex } from '@/lib/englishLessonNavigation';

const stages = RUSSIAN_LESSON_STAGES;

/** سرعت‌ها از قرارداد مشترک روایت می‌آیند: یک صدا برای درس، سطح و واژه‌ها. */

// The «واژه‌های شاخص» structure is computed once per app session from the shipped course — it is a
// pure function of the lesson data, so the words, the counts and the «کلمهٔ جدید» badges in the lesson
// can never drift from what the lesson actually teaches. Module-level cache keeps re-renders free.
let keyWordsCourseCache: KeyWordsCourse | null = null;
function russianCourseKeyWords(): KeyWordsCourse {
  if (!keyWordsCourseCache) {
    keyWordsCourseCache = buildKeyWordsCourse('ru', RUSSIAN_LESSONS.map(item => ({
      id: item.id,
      title: item.title,
      situation: item.situation,
      sentences: item.sentences.map(sentence => ({ text: sentence.text, fa: sentence.fa, vocabulary: sentence.vocabulary })),
    })), 'روسی');
  }
  return keyWordsCourseCache;
}

export default function RussianLesson({ lesson, fromStart = false }: { lesson: RussianCourseLesson; fromStart?: boolean }) {
  const router = useRouter();
  const focused = useIsFocused();
  const { levelReplay } = useLocalSearchParams<{ levelReplay?: string }>();
  const courseLevel = RUSSIAN_LEVELS.find(item => item.id === lesson.levelId) ?? RUSSIAN_LEVELS[0];
  const pace = (name: NarrationPace) => narrationRate('ru-RU', name);
  // Warm the phone voice while the lesson paints, so the first sentence is not late.
  useEffect(() => { warmRussianSpeech(); void ensureRecordedAudio('ru'); }, []);
  const [builtSentences, setBuiltSentences] = useState<Record<string, boolean>>({});
  const markBuiltSentence = useCallback((sentenceId: string) => {
    setBuiltSentences(prev => (prev[sentenceId] ? prev : { ...prev, [sentenceId]: true }));
  }, []);
  useEffect(() => { setBuiltSentences({}); }, [lesson.id]);
  const [stage, setStage] = useState(0);
  const [sentenceIndex, setSentenceIndex] = useState(0);

  // Keep the active stage fully visible: when the stage or sentence changes,
  // scroll so the stage block (card + its buttons) starts near the top and is
  // never left half-hidden behind the footer.
  const lessonScrollRef = useRef<ScrollView>(null);
  const showHint = useFirstTimeHint(`ru:${stage}`);
  const stageOffsetRef = useRef(0);
  const scrollKey = stage === 1 ? sentenceIndex : -1;
  const contentOffsetRef = useRef(0);
  /** Header height (brand row, hero, stepper); it is also the room kept below the content so a short stage can still scroll to the top edge. */
  const [headerSpacer, setHeaderSpacer] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(0);
  const [stageHeight, setStageHeight] = useState(0);
  /** Room below the stage so even a short stage can scroll until its top sits right under the compact bar. */
  const scrollScale = lessonScrollOffset(1, Dimensions.get('window').width, stage === 6 ? 'classic' : 'default');
  const bottomSpacer = Math.max(headerSpacer, Math.ceil(viewportHeight / scrollScale) - stageHeight + 8);
  useEffect(() => {
    // After «ادامه» the page jumps past the lesson header so the stage content starts at the top of the screen
    // (same for every stage; the sentence stage additionally targets the current sentence block).
    const target = () => Math.max(0, lessonScrollOffset(contentOffsetRef.current + (stage === 1 ? stageOffsetRef.current : 0), Dimensions.get('window').width));
    const first = setTimeout(() => lessonScrollRef.current?.scrollTo({ y: target(), animated: true }), 10);
    const second = setTimeout(() => lessonScrollRef.current?.scrollTo({ y: target(), animated: true }), 260);
    return () => { clearTimeout(first); clearTimeout(second); };
  }, [stage, scrollKey]);
  // The header re-measures shortly after a stage change (its labels change); follow it so the page still lands on the content.
  const stageChangedAt = useRef(0);
  useEffect(() => { stageChangedAt.current = Date.now(); }, [stage, scrollKey]);
  useEffect(() => {
    if (Date.now() - stageChangedAt.current > 3000) return;
    const handle = setTimeout(() => lessonScrollRef.current?.scrollTo({ y: Math.max(0, lessonScrollOffset(contentOffsetRef.current + (stage === 1 ? stageOffsetRef.current : 0), Dimensions.get('window').width)), animated: true }), 10);
    return () => clearTimeout(handle);
  }, [headerSpacer, stage]);
  const [revealed, setRevealed] = useState(false);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [showCheckAnswers, setShowCheckAnswers] = useState(false);
  const [sessionReady, setSessionReady] = useState(false);
  const [sessionError, setSessionError] = useState('');
  const [completionError, setCompletionError] = useState('');
  const [speechError, setSpeechError] = useState('');
  const [loadingRetry, setLoadingRetry] = useState(0);
  const [saveRetry, setSaveRetry] = useState(0);
  const [saving, setSaving] = useState(false);
  const completing = useRef(false);
  const levelReplayRequested = useRef(levelReplay === '1');
  const preserveExistingSession = useRef(false);
  const restartRequested = useRef(!!fromStart);
  const restartPending = useRef(!!fromStart);
  const restartPromise = useRef<Promise<RussianLessonSession> | null>(null);
  const saveGeneration = useRef(0);
  const current = lesson.sentences[sentenceIndex];
  const checks = useMemo(() => shuffleChecks(lesson.id, expandedChoiceChecks({ ...lesson, checks: lesson.checks })), [lesson]);
  const speakResult = useRef<SpeakDrillResult | null>(null);
  const [doneChunks, setDoneChunks] = useState<number[]>([]);
  useEffect(() => {
    let alive = true;
    void loadCompletedChunks(lesson.id).then(value => { if (alive) setDoneChunks(value); }).catch(() => undefined);
    return () => { alive = false; };
  }, [lesson.id]);
  const chunks = lessonChunks(lesson.id, lesson.sentences.length, doneChunks);
  useEffect(() => {
    if (chunks.chunked && sentenceIndex < chunks.start) setSentenceIndex(chunks.start);
  }, [chunks.chunked, chunks.start, lesson.id]);
  const chunkLastIndex = chunks.chunked ? chunks.end - 1 : lesson.sentences.length - 1;
  const [chunkCelebration, setChunkCelebration] = useState<{ chunk: number; total: number; done: number; nextStart: number } | null>(null);
  const [celebration, setCelebration] = useState<{ stats: CelebrationStats; next: (() => void); dueReviews: number; review: () => void; levelFinished?: { title: string; lessons: number; onStart?: () => void; readiness?: number };
    newAchievements?: ReadonlyArray<{ id: string; title: string; description: string }> } | null>(null);
  const allChecksPassed = checks.every((question, index) => answers[String(index)] === question.correctIndex);
  // Optional cold comprehension for A1: a two-line message the learner has not rehearsed.
  const a1Skills = lesson.levelId === 1 ? RUSSIAN_A1_SKILLS[lesson.id] ?? [] : [];
  const listeningSkill = a1Skills.find(task => task.kind === 'listening');
  const readingSkill = a1Skills.find(task => task.kind === 'reading');

  const stageLabel = stages[stage].labelFa;
  const progressPercent = Math.round(((stage + 1) / stages.length) * 100);
  const lessonKeyWords = useMemo<KeyWordsLesson | undefined>(() => keyWordsForLesson(russianCourseKeyWords(), lesson.id), [lesson.id]);
  // Unique words of this lesson (first occurrence wins), in the order the lesson introduces them.
  const vocabulary = useMemo(() => lessonKeyWords?.words ?? [], [lessonKeyWords]);
  const grammarPatterns = lesson.sentences.flatMap(sentence => sentence.pattern ? [{ sentence, pattern: sentence.pattern }] : []);
  const bridgeRules = bridgeRulesForLesson(lesson.sentences, lesson.levelId === 0);

  // Warm up the device speech engine so the first Russian sentence is not delayed.
  useEffect(() => {
    void Speech.getAvailableVoicesAsync().catch(() => undefined);
  }, []);

  useEffect(() => {
    let alive = true;
    const restarting = restartRequested.current;
    speakResult.current = null;
    const replayingLevel = levelReplayRequested.current && !restarting;
    restartPending.current = restarting;
    completing.current = false;
    setSessionReady(false);
    setSessionError('');
    setCompletionError('');
    if (restarting || replayingLevel) void stopRussianSpeech();
    // A restart is a queued, durable write, not a temporary replay or an autosave side effect.
    const session = restarting
      ? (restartPromise.current ??= resetRussianLessonSession(lesson.id)).then(saved => ({ session: saved, hasSavedSession: true }))
      : loadRussianLessonSessionWithPresence(lesson.id);
    void session.then(result => {
      if (!alive) return;
      // A level replay is explicitly temporary when it would otherwise overwrite a saved attempt.
      preserveExistingSession.current = replayingLevel && result.hasSavedSession;
      const saved = replayingLevel
        ? { stage: 0, sentenceIndex: 0, revealed: false, answers: {}, showCheckAnswers: false }
        : result.session;
      if (restarting) {
        restartPromise.current = null;
        restartRequested.current = false;
        restartPending.current = false;
        router.setParams({ fromStart: undefined });
      } else if (replayingLevel) {
        levelReplayRequested.current = false;
        router.setParams({ levelReplay: undefined });
      }
      setStage(Math.min(saved.stage, stages.length - 1));
      setSentenceIndex(Math.min(saved.sentenceIndex, lesson.sentences.length - 1));
      setRevealed(saved.revealed);
      setAnswers(saved.answers);
      setShowCheckAnswers(saved.showCheckAnswers);
      setSpeechError('');
      setSessionReady(true);
      trackLessonStarted('ru', lesson.id);
    }).catch(() => {
      if (!alive) return;
      restartPending.current = false;
      if (restarting) restartPromise.current = null;
      setSessionError(restarting
        ? 'شروع مجدد ذخیره نشد؛ دوباره تلاش کنید.'
        : 'جلسهٔ قبلی خوانده نشد؛ برای حفظ اطلاعات، ذخیره متوقف است. دوباره تلاش کنید.');
    });
    return () => { alive = false; saveGeneration.current += 1; void stopRussianSpeech(); };
  }, [lesson.id, lesson.sentences.length, loadingRetry]);

  useEffect(() => {
    if (!sessionReady || completing.current || restartPending.current || restartRequested.current || preserveExistingSession.current) return;
    const generation = saveGeneration.current;
    const nextSession: RussianLessonSession = { stageVersion: LESSON_STAGE_VERSION, stage, sentenceIndex, revealed, answers, showCheckAnswers };
    void saveRussianLessonSession(lesson.id, nextSession)
      .then(() => { if (generation === saveGeneration.current) setSessionError(''); })
      .catch(() => { if (generation === saveGeneration.current) setSessionError('جلسه ذخیره نشد؛ پیشرفت درس کامل ثبت نشده است. دوباره ذخیره کنید.'); });
  }, [lesson.id, sessionReady, stage, sentenceIndex, revealed, answers, showCheckAnswers, saveRetry]);

  const [micReadyKey, setMicReadyKey] = useState<string | null>(null);
  const activeMicTargetRef = useRef<string | null>(null);
  activeMicTargetRef.current = (stage === 1 || stage === 3) && current ? `${stage}:${current.id}` : null;
  const stageRef = useRef(stage);
  stageRef.current = stage;
  const narratorTokenRef = useRef(0);
  const narratorFallbackRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clearNarratorFallback = useCallback(() => {
    if (narratorFallbackRef.current) {
      clearTimeout(narratorFallbackRef.current);
      narratorFallbackRef.current = null;
    }
  }, []);
  useEffect(() => () => {
    clearNarratorFallback();
    narratorTokenRef.current += 1;
  }, [clearNarratorFallback]);

  const speakForTarget = useCallback((text: string, rate: number, targetKey: string | null) => {
    setSpeechError('');
    setMicReadyKey(null);
    clearNarratorFallback();
    const token = ++narratorTokenRef.current;
    const armMic = () => {
      if (narratorTokenRef.current !== token) return;
      clearNarratorFallback();
      if (targetKey) setMicReadyKey(targetKey);
    };
    // Recognition starts only on playback completion/error, never on an estimated duration.
    void playRussianSpeech(text, rate, () => {
      setSpeechError('صدای روسی دستگاه در دسترس نیست؛ متن و راهنمای خوانش همچنان دیده می‌شوند.');
      armMic();
    }, armMic);
  }, [clearNarratorFallback]);

  const speak = useCallback((text: string, rate = narrationRate('ru-RU', 'listen'), onDone?: () => void) => {
    setSpeechError('');
    if (!onDone && activeMicTargetRef.current) {
      speakForTarget(text, rate, activeMicTargetRef.current);
      return;
    }
    void playRussianSpeech(text, rate, () => {
      setSpeechError('صدای روسی دستگاه در دسترس نیست؛ متن و راهنمای خوانش همچنان دیده می‌شوند.');
      onDone?.();
    }, onDone);
  }, [speakForTarget]);
  const speakConversationLine = useCallback((text: string, onDone: () => void) => {
    void playRussianSpeech(text, narrationRate('ru-RU', 'normal'), onDone, onDone);
  }, []);

  // Read the visible main sentence on entry, resume, and each sentence change (stage 1 & shadowing stage 3).
  useEffect(() => {
    if (!sessionReady || !current) return;
    if (stage === 1 || stage === 3) {
      speakForTarget(current.text, stage === 3 ? .68 : pace('normal'), `${stage}:${current.id}`);
      return;
    }
    if (stage === 5 && vocabulary.length) {
      const first = vocabulary[0];
      speakForTarget(first.word, pace('normal'), `5:0:${first.word}`);
      return;
    }
    clearNarratorFallback();
    narratorTokenRef.current += 1;
    setMicReadyKey(null);
  }, [lesson.id, sessionReady, stage, sentenceIndex, current?.id, current?.text, vocabulary, speakForTarget, clearNarratorFallback]);

  const startCurrentLessonFromBeginning = () => {
    if (saving || completing.current || restartPending.current) return;
    // Block stale autosaves synchronously before queuing the reset.
    restartRequested.current = true;
    restartPending.current = true;
    saveGeneration.current += 1;
    void stopRussianSpeech();
    // Queue immediately even if the screen is left before React runs the next effect.
    restartPromise.current = resetRussianLessonSession(lesson.id);
    void restartPromise.current.catch(() => undefined);
    setSessionReady(false);
    setSessionError('');
    setLoadingRetry(value => value + 1);
  };
  const selectSentence = (index: number, rate = narrationRate('ru-RU', 'listen')) => {
    if (index === sentenceIndex) {
      const item = lesson.sentences[index];
      if (item) speakForTarget(item.text, rate, (stage === 1 || stage === 3) ? `${stage}:${item.id}` : null);
      return;
    }
    setSentenceIndex(index);
    setRevealed(false);
    setSpeechError('');
  };

  const [listenRun, setListenRun] = useState(0);
  const listenListOffsetRef = useRef(0);
  const vocabListOffsetRef = useRef(0);
  const vocabCardYsRef = useRef<Record<number, number>>({});
  const scrollToContentY = useCallback((contentY: number) => {
    const targetY = Math.max(0, lessonScrollOffset(contentOffsetRef.current + contentY - 16, Dimensions.get('window').width));
    lessonScrollRef.current?.scrollTo({ y: targetY, animated: true });
  }, []);
  const { scheduleOnPass, cancel: cancelSpeakingAdvance } = useSpeakAutoAdvance(`${lesson.id}:${stage}:${sentenceIndex}`);
  const skipSpeakingSentence = () => {
    cancelSpeakingAdvance();
    setMicReadyKey('');
    const last = stage === 1 ? chunkLastIndex : lesson.sentences.length - 1;
    if (sentenceIndex < last) { setSentenceIndex(sentenceIndex + 1); setRevealed(false); }
    else { void next(); }
  };

  // «شنیدن»: read the whole list aloud automatically in sync with card scroll; the Continue button keeps working.
  useEffect(() => {
    if (stage !== 2) return;
    return autoRead(
      lesson.sentences.length,
      index => new Promise<void>(resolve => {
        let settled = false;
        const done = () => { if (!settled) { settled = true; resolve(); } };
        setSentenceIndex(index);
        setRevealed(false);
        setSpeechError('');
        void playRussianSpeech(
          lesson.sentences[index].text,
          pace('listen'),
          () => { setSpeechError('صدای روسی دستگاه در دسترس نیست؛ متن و راهنمای خوانش همچنان دیده می‌شوند.'); done(); },
          done,
        ).catch(done);
      }),
      undefined,
      850,
      () => { void stopRussianSpeech(); },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, lesson.id, listenRun]);

  const restartListening = () => {
    void stopRussianSpeech();
    setSentenceIndex(0);
    setRevealed(false);
    setSpeechError('');
    setListenRun(n => n + 1);
  };

  const goToPreviousStage = () => {
    if (!sessionReady || saving || sessionError || completing.current || stage < 2) return;
    cancelSpeakingAdvance();
    setMicReadyKey(null);
    void stopRussianSpeech();
    setStage(stage - 1);
    setSentenceIndex(0);
    setRevealed(false);
    setSpeechError('');
  };

  const goToPreviousSentence = () => {
    if (!sessionReady || saving || sessionError || stage !== 1 || sentenceIndex === 0) return;
    setSentenceIndex(previousSentenceIndex(sentenceIndex));
    setRevealed(false);
    setSpeechError('');
  };

  const next = async () => {
    if (!sessionReady || sessionError || completing.current || saving) return;
    setCompletionError('');
    if (stage === 1 && sentenceIndex < chunkLastIndex) {
      const nextIndex = sentenceIndex + 1;
      setSentenceIndex(nextIndex);
      setRevealed(false);
      return;
    }
    if (stage === 1 && chunks.chunked && chunks.end < lesson.sentences.length) {
      const nextDone = await markChunkDone(lesson.id, chunks.current).catch(() => doneChunks);
      setDoneChunks(nextDone);
      setChunkCelebration({ chunk: chunks.current, total: chunks.total, done: lesson.sentences.length, nextStart: chunks.end });
      return;
    }
    if (stage < stages.length - 1) {
      const nextStage = stage + 1;
      trackStageReached('ru', lesson.id, nextStage);
      setStage(nextStage);
      setSentenceIndex(0);
      setRevealed(false);
      // Main sentences are spoken by the effect; stop audio when leaving speaking/vocab stages.
      if (nextStage !== 1 && nextStage !== 3 && nextStage !== 5) void stopRussianSpeech();
      return;
    }

    void stopRussianSpeech();
    completing.current = true;
    setSaving(true);
    try {
      const nextLesson = nextLessonInOrder(RUSSIAN_LESSONS, lesson.id);
      const progress = await russianProgress.getCourseProgress();
      const currentProgressIndex = RUSSIAN_LESSONS.findIndex(item => item.id === progress.currentLessonId);
      const nextIndex = nextLesson ? RUSSIAN_LESSONS.findIndex(item => item.id === nextLesson.id) : -1;
      const progressTarget = currentProgressIndex > nextIndex ? progress.currentLessonId : nextLesson?.id;
      await russianProgress.completeSentenceLesson(lesson.id, progressTarget);
      const weak = weakSpokenSentences(speakResult.current ? { ...speakResult.current, at: '' } : null);
      for (const sentenceId of weak) await russianProgress.addSentenceToReview(sentenceId, lesson.id).catch(() => undefined);
      const assessmentTotal = checks.filter((_, index) => answers[String(index)] !== undefined).length; const assessmentCorrect = checks.filter((question, index) => answers[String(index)] === question.correctIndex).length;
      if (assessmentTotal) void saveLessonOutcome('ru', lesson.id, { assessment: { correct: assessmentCorrect, total: assessmentTotal, at: new Date().toISOString() } });

      if (!preserveExistingSession.current) await clearRussianLessonSession(lesson.id);
      const streak = await recordStudyDay();
    trackLessonCompleted('ru', lesson.id);
    const rewards = await finishLessonRewards().catch(() => ({ medals: [], studiedDay: '' }));
      const dueReviews = await russianProgress.getDueReviewCards().then(cards => cards.length).catch(() => 0);
      setCelebration({
        stats: { sentences: lesson.sentences.length, practiceTotal: 0, practiceFirstTry: 0, practiceSeconds: 0, speakingAverage: speakResult.current?.average, assessmentCorrect, assessmentTotal, streak: streak.count, streakExtendedToday: streak.extendedToday },
        next: () => { if (nextLesson) router.replace({ pathname: '/learn/ru/lesson', params: { id: nextLesson.id } } as never); else router.replace('/learn/ru' as never); },
        dueReviews,
        review: () => router.replace('/learn/ru/review' as never),
        newAchievements: rewards.medals,
        levelFinished: (!nextLesson || nextLesson.levelId !== lesson.levelId) ? { readiness: bandReadinessForLevel(courseReadiness('ru', auditLessonsFromLearning(RUSSIAN_LESSONS as ReadonlyArray<import('@/lib/languages/types').LearningLesson & { levelId: number }>)), lesson.levelId)?.readiness, title: RUSSIAN_LEVELS.find(item => item.id === lesson.levelId)?.title ?? '', lessons: RUSSIAN_LESSONS.filter(item => item.levelId === lesson.levelId).length, onStart: () => router.replace({ pathname: '/learn/ru/studio', params: { level: String(lesson.levelId), mode: 'review' } } as never) } : undefined,
      });
    } catch {
      completing.current = false;
      setCompletionError('پایان درس ذخیره نشد؛ دوباره تلاش کنید.');
    } finally {
      setSaving(false);
    }
  };

  const timer = useStudyTimer(sessionReady && !celebration && !chunkCelebration, 'ru');
  const headerError = speechError || timer.error;
  if (!sessionReady) return <View style={styles.root}><View style={styles.loadingCard}><ActivityIndicator color={Palette.primary} /><Text accessibilityRole={sessionError ? 'alert' : undefined} style={styles.loadingText}>{sessionError || 'در حال بازیابی جلسهٔ روسی…'}</Text>{sessionError ? <Pressable accessibilityRole="button" style={styles.loadingButton} onPress={() => setLoadingRetry(value => value + 1)}><Text style={styles.loadingButtonText}>تلاش دوباره</Text></Pressable> : null}{sessionError ? <Pressable accessibilityRole="button" style={styles.loadingButton} onPress={() => router.back()}><Text style={styles.loadingButtonText}>بازگشت</Text></Pressable> : null}</View></View>;

  return (
    <View style={styles.root} onTouchStart={timer.interact}>
      <FitScrollView ref={lessonScrollRef} variant={stage === 6 ? 'classic' : 'default'} onLayout={event => setViewportHeight(event.nativeEvent.layout.height)} style={styles.lessonScroll} contentContainerStyle={styles.lessonScrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
      <View onLayout={event => { const h = event.nativeEvent.layout.height; contentOffsetRef.current = h; setHeaderSpacer(Math.round(h)); }}>
      <View style={styles.brandRow}><MiloGlobeHeadphoneMark size={48} /><Pressable accessibilityRole="button" accessibilityLabel="بازگشت" style={styles.back} onPress={() => router.back()}><ArrowRight size={19} color="#4F438D" strokeWidth={2.4} /></Pressable></View>
      <LinearGradient colors={ENGLISH_LEVEL_GRADIENTS[courseLevel.id]} start={{ x: .95, y: 0 }} end={{ x: .05, y: 1 }} style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>{lesson.title}</Text>
            <Text style={styles.headerSub}>{stageLabel} · مرحلهٔ {fa(stage + 1)} از {fa(stages.length)}</Text>
          </View>
          <View style={styles.percentBadge}><Text style={styles.percent}>{fa(progressPercent)}٪</Text><Text style={styles.percentLabel}>پیشرفت</Text></View>
        </View>
      </LinearGradient>

      <View style={styles.stepperCard}>

        <View style={styles.stepSegments}>{stages.map((item, index) => <View key={item.id} accessibilityLabel={`${item.labelEn} ${index + 1} از ${stages.length}`} style={[styles.stepSegment, index <= stage && styles.stepSegmentDone, index === stage && styles.stepSegmentCurrent]} />)}</View>
        {chunks.chunked ? <View style={styles.chunkBar}>
          <Text style={styles.chunkText}>بخش {fa(chunks.current)} از {fa(chunks.total)} · جملهٔ {fa(sentenceIndex + 1)} تا {fa(chunks.end)}</Text>
          <View style={styles.chunkTrack}>{Array.from({ length: chunks.total }).map((_, index) => <View key={index} style={[styles.chunkDot, doneChunks.includes(index + 1) && styles.chunkDotDone, index + 1 === chunks.current && styles.chunkDotNow]} />)}</View>
        </View> : null}
      </View>

      {!!headerError && <Text accessibilityRole="alert" style={styles.error}>{headerError}</Text>}
      </View>
      <View style={styles.content} onLayout={event => setStageHeight(Math.round(event.nativeEvent.layout.height))}>
        {stage === 0 && <View style={styles.centerStage}>
          <View style={styles.bigIcon}><Sparkles size={34} color={Palette.warning} /></View>

          <Text style={styles.situation}>{lesson.situation}</Text>
          {lesson.levelId === 0 ? <RussianPreA1Scaffold key={lesson.id} lessonId={lesson.id} onSpeak={text => speak(text)} /> : null}
          {lesson.levelId >= 3 ? <ReadingFirstBlock lessonId={lesson.id} lines={lesson.sentences.map((sentence, index) => ({ speaker: index % 2 ? 'You' : 'Partner', text: sentence.text, fa: sentence.fa }))} onSpeak={text => speak(text)} foreignStyle={styles.practiceForeign} accent={Palette.primary} /> : null}
          {lesson.teachingFa ? <View style={styles.noteCard}><Text style={styles.noteTitle}>نکتهٔ روسی به فارسی</Text><Text style={styles.noteText}>{lesson.teachingFa}</Text></View> : null}
        </View>}

        {stage === 1 && <View style={styles.sentenceStage} onLayout={event => { stageOffsetRef.current = event.nativeEvent.layout.y; }}>
          {lesson.levelId === 0 ? <RussianPreA1VerbPacing lessonId={lesson.id} sentenceIndex={sentenceIndex} /> : null}
          <Text style={styles.counter}>جملهٔ {fa(sentenceIndex + 1)} از {fa(lesson.sentences.length)}</Text>
          <View style={styles.sentenceCard}>
            <Pressable accessibilityRole="button" accessibilityLabel="شنیدن جملهٔ روسی" style={styles.soundButton} onPress={() => speak(current.text)}><Volume2 size={25} color="#FFFFFF" /></Pressable>
            <SentenceGenderLabel language="ru" text={current.text} />
              <Text style={styles.russianSentence}>{current.text}</Text>
            <Text style={styles.pronunciation}>{current.pronunciation}</Text>
            {lesson.levelId === 0 ? (() => {
              const badges = current.vocabulary
                .map(v => ({ word: v.word, badge: preA1GenderBadge(v.meaning) }))
                .filter((item): item is { word: string; badge: GenderBadge } => !!item.badge);
              if (!badges.length) return null;
              return (
                <View style={styles.sentenceGenderRow}>
                  {badges.map((item, idx) => (
                    <View key={`${item.word}-${idx}`} style={[styles.genderPill, { backgroundColor: item.badge.bg, borderColor: item.badge.border }]}>
                      <Text style={[styles.genderPillText, { color: item.badge.text }]}>{item.word}: {item.badge.label}</Text>
                    </View>
                  ))}
                </View>
              );
            })() : null}
            <View style={styles.divider} />
            {lesson.levelId >= 3 ? <RevealText text={current.fa} style={styles.persian} resetKey={current.id} /> : <Text keepColor style={styles.persian}>{current.fa}</Text>}
            {current.pattern ? <View style={styles.pattern}><Text style={styles.patternLabel}>الگو</Text><Text style={styles.patternText}>{current.pattern}</Text></View> : null}
          </View>
          <PersianBridgeCard sentence={current} masculineOnly={lesson.levelId === 0} />
          <View style={styles.replayRow}>
            <Pressable accessibilityRole="button" accessibilityLabel="پخش آهستهٔ جمله" style={styles.replayButton} onPress={() => speak(current.text, pace('slow'))}><Volume2 size={18} color={Palette.primary} /><Text style={styles.replayText}>آهسته</Text></Pressable>

            <Pressable accessibilityRole="button" accessibilityLabel="پخش با سرعت طبیعی" style={styles.replayButton} onPress={() => speak(current.text, pace('natural'))}><Volume2 size={18} color={Palette.primary} /><Text style={styles.replayText}>طبیعی</Text></Pressable>
          </View>
          <SpeakCheck
            key={current.id}
            onSkip={skipSpeakingSentence}
            text={current.text}
            locale="ru-RU"
            accent={Palette.success}
            autoStart={micReadyKey === `1:${current.id}`}
            onResult={result => {
              scheduleOnPass(result, () => { void next(); });
            }}
          />
        </View>}

        {stage === 2 && <View style={styles.centerStage}>
          <View style={styles.bigIcon}><Headphones size={34} color={Palette.primary} /></View>
          <Text style={styles.stageTitle}>شنیدن جمله‌ها</Text>
          {showHint && lesson.id === RUSSIAN_HELLO_LESSON_ID && <Text style={styles.stageDesc}>{lesson.id === RUSSIAN_HELLO_LESSON_ID ? 'اول بدون متن گوش کن: گوینده سلام می‌کند، تشکر می‌کند یا پیشنهاد را می‌پذیرد؟ کاربرد را انتخاب کن، بعد متن را ببین.' : 'هر جمله را گوش دهید و معنی‌اش را به یاد بیاورید.'}</Text>}
          <View style={{ width: '100%' }} onLayout={event => { listenListOffsetRef.current = event.nativeEvent.layout.y; }}>
            <BlindListeningList
              items={russianListeningItems(lesson)}
              activeIndex={sentenceIndex}
              onSelect={selectSentence}
              onRestart={restartListening}
              restartSignal={listenRun}
              onActiveItemY={yInList => scrollToContentY(listenListOffsetRef.current + yInList)}
              accent={Palette.primary}
              foreignStyle={styles.listenRussian}
            />
          </View>
          <View style={styles.shadowTip}><Headphones size={18} color={Palette.primary} /><Text style={styles.shadowText}>جمله‌ها به‌ترتیب خودکار پخش می‌شوند؛ هر زمان خواستید «ادامه» را بزنید.</Text></View>
          {listeningSkill ? <StarterA1Skill key={`${lesson.id}-listening`} task={listeningSkill} onSpeak={speak} /> : null}
        </View>}

        {stage === 3 && <View style={styles.centerStage}>
          <View style={styles.bigIcon}><Mic2 size={34} color={Palette.success} /></View>
          <Text style={styles.stageTitle}>سایه‌خوانی · Shadowing</Text>
          {showHint && <Text style={styles.stageDesc}>بشنوید، مکث کنید و با همان آهنگ تکرار کنید.</Text>}
          <View style={styles.speechPractice}>
            <Text style={styles.speechTitle}>جملهٔ انتخاب‌شده</Text>
            <Text style={styles.speechSentence}>{current.text}</Text>
            <Pressable accessibilityRole="button" style={styles.playSlowButton} onPress={() => speak(current.text, .68)}><Volume2 size={18} color="#FFFFFF" /><Text style={styles.recordButtonText}>پخش آهستهٔ نمونه</Text></Pressable>
            {lesson.id === RUSSIAN_HELLO_LESSON_ID ? <Text style={styles.speechHint}>{lesson.id === RUSSIAN_HELLO_LESSON_ID ? 'در «Приве́т» بخش آخر و در «Спаси́бо» بخش «سی» را پررنگ‌تر بگو. بار دوم نگاهت را از متن بردار و تکرار کن.' : 'پس از شنیدن، جمله را با صدای بلند تکرار کنید.'}</Text> : null}
            <SpeakCheck
              key={current.id}
              onSkip={skipSpeakingSentence}
              text={current.text}
              locale="ru-RU"
              accent={Palette.success}
              autoStart={micReadyKey === `3:${current.id}`}
              onResult={result => {
                if (sentenceIndex < lesson.sentences.length - 1) {
                  scheduleOnPass(result, () => { setSentenceIndex(sentenceIndex + 1); setRevealed(false); });
                }
              }}
            />
          </View>
          <View style={styles.dots}>{lesson.sentences.map((sentence, index) => <Pressable key={sentence.id} accessibilityRole="button" accessibilityLabel={`جمله ${fa(index + 1)}`} onPress={() => selectSentence(index, .68)} style={[styles.dot, index === sentenceIndex && styles.dotActive]} />)}</View>
        </View>}

        {stage === 4 && (() => {
          const bridgeRule = bridgeFor(current, lesson.levelId === 0).rule;
          return (
            <View style={styles.centerStage}>
              <View style={styles.bigIcon}><RotateCcw size={33} color={Palette.success} /></View>
              <Text style={styles.stageTitle}>ساخت جمله</Text>
              {showHint && <Text style={styles.stageDesc}>{lesson.id === RUSSIAN_HELLO_LESSON_ID ? 'ابتدا با نمونه بساز؛ برای «بله، ممنون» و «نه، ممنون»، از معنی فارسی کمک بگیر و بدون نمونهٔ کامل روسی واژه‌ها را بچین.' : lesson.levelId <= 0 ? 'جملهٔ درست و الگویش بالای صفحه دیده می‌شود؛ واژه‌ها را به ترتیب آن بچینید.' : 'الگوی ساختار و واژه‌های کلیدی را ببینید و جمله را بسازید.'}</Text>}
              <RussianSentenceBuilder
                key={current.id}
                sentence={current}
                guided={lesson.levelId <= 0 && !(lesson.id === RUSSIAN_HELLO_LESSON_ID && (sentenceIndex === 8 || sentenceIndex === 9))}
                pattern={current.pattern || grammarPatterns[0]?.pattern}
                bridge={bridgeRule ? { title: bridgeRule.title, summary: bridgeRule.note } : undefined}
                lessonNote={lesson.teachingFa}
                levelId={lesson.levelId}
                sentenceIndex={sentenceIndex}
                sentenceCount={lesson.sentences.length}
                builtCount={Object.keys(builtSentences).length}
                onSpeak={text => speak(text)}
                onBuilt={markBuiltSentence}
                onNextSentence={sentenceIndex < lesson.sentences.length - 1 ? () => setSentenceIndex(sentenceIndex + 1) : undefined}
              />
              {lesson.levelId === 0 ? <RussianPreA1Transfer key={lesson.id} lessonId={lesson.id} onSpeak={text => { cancelSpeakingAdvance(); speakForTarget(text, pace('normal'), null); }} /> : null}
              <View style={styles.dots}>{lesson.sentences.map((sentence, index) => <Pressable key={sentence.id} accessibilityRole="button" accessibilityLabel={`جمله ${fa(index + 1)}`} onPress={() => setSentenceIndex(index)} style={[styles.dot, index === sentenceIndex && styles.dotActive]} />)}</View>
            </View>
          );
        })()}

        {stage === 5 && <View style={styles.centerStage}>
          <View style={styles.bigIcon}><KeyRound size={34} color={Palette.warning} /></View>
          <Text style={styles.stageTitle}>واژه‌های شاخص</Text>
          {showHint && <Text style={styles.stageDesc}>فقط واژه‌های یکتای این درس — هر واژه یک بار؛ معنی، جنسیت، جملهٔ مثال و شمارهٔ «کلمهٔ جدیدِ دوره».</Text>}
          {lessonKeyWords ? (
            <View style={styles.vocabSummary}>
              <View style={styles.vocabSummaryCell}>
                <Text style={styles.vocabSummaryValue}>{fa(lessonKeyWords.uniqueCount)}</Text>
                <Text style={styles.vocabSummaryLabel}>واژهٔ یکتا</Text>
              </View>
              <View style={styles.vocabSummaryRule} />
              <View style={styles.vocabSummaryCell}>
                <Text style={[styles.vocabSummaryValue, { color: Palette.success }]}>{fa(lessonKeyWords.newCount)}</Text>
                <Text style={styles.vocabSummaryLabel}>کلمهٔ جدید</Text>
              </View>
              {lessonKeyWords.repeatCount > 0 ? <>
                <View style={styles.vocabSummaryRule} />
                <View style={styles.vocabSummaryCell}>
                  <Text style={[styles.vocabSummaryValue, styles.vocabSummaryValueMuted]}>{fa(lessonKeyWords.repeatCount)}</Text>
                  <Text style={styles.vocabSummaryLabel}>از درس قبلی</Text>
                </View>
              </> : null}
            </View>
          ) : null}
          <View style={styles.vocabList} onLayout={event => { vocabListOffsetRef.current = event.nativeEvent.layout.y; }}>{vocabulary.map((word, vocabIndex) => {
            const badge = lesson.levelId === 0 ? preA1GenderBadge(word.meaning) : null;
            const genderNode = badge ? <View style={[styles.genderPill, { backgroundColor: badge.bg, borderColor: badge.border }]}><Text style={[styles.genderPillText, { color: badge.text }]}>{badge.label}</Text></View> : null;
            return (
              <View key={`${word.word}-${vocabIndex}`} onLayout={event => { vocabCardYsRef.current[vocabIndex] = event.nativeEvent.layout.y; }}>
                <KeyWordCard
                  index={vocabIndex + 1}
                  word={word}
                  accent={Palette.primary}
                  accentSoft={Palette.primarySoft}
                  badge={genderNode}
                  onSpeakWord={text => speakForTarget(text, pace('normal'), `5:${vocabIndex}:${word.word}`)}
                  onSpeakExample={text => speakForTarget(text, pace('normal'), null)}
                  accessibilityPrefix={`واژهٔ ${vocabIndex + 1}: `}
                  micSlot={
                    <SpeakCheck
                      compact
                      text={word.word}
                      locale="ru-RU"
                      accent={Palette.success}
                      autoStart={micReadyKey === `5:${vocabIndex}:${word.word}`}
                      onSkip={() => {
                        cancelSpeakingAdvance();
                        setMicReadyKey('');
                        if (vocabIndex < vocabulary.length - 1) {
                          const nextWord = vocabulary[vocabIndex + 1];
                          scrollToContentY(vocabListOffsetRef.current + (vocabCardYsRef.current[vocabIndex + 1] ?? 0));
                          speakForTarget(nextWord.word, pace('normal'), `5:${vocabIndex + 1}:${nextWord.word}`);
                        } else { void next(); }
                      }}
                      onResult={result => {
                        if (vocabIndex < vocabulary.length - 1) {
                          const nextWord = vocabulary[vocabIndex + 1];
                          scheduleOnPass(result, () => {
                            scrollToContentY(vocabListOffsetRef.current + (vocabCardYsRef.current[vocabIndex + 1] ?? 0));
                            speakForTarget(nextWord.word, pace('normal'), `5:${vocabIndex + 1}:${nextWord.word}`);
                          });
                        }
                      }}
                    />
                  }
                />
              </View>
            );
          })}</View>
          {lesson.levelId === 0 ? <RussianPreA1Everyday key={lesson.id} lessonId={lesson.id} onSpeak={text => { cancelSpeakingAdvance(); speakForTarget(text, pace('normal'), null); }} /> : null}
        </View>}

        {stage === 6 && <View style={styles.grammarStage}>
          <GrammarStageHeader title="دستور در کاربرد" description={showHint ? 'الگوی هر جمله را ببینید و مثالش را بشنوید.' : undefined} />
            <LessonGenderCard language="ru" lesson={lesson} speak={speak} />
          <GrammarLink fromLesson onPress={() => { void stopRussianSpeech(); router.push({ pathname: '/learn/ru/grammar', params: { lessonId: lesson.id } } as never); }} />
          {grammarPatterns.length ? grammarPatterns.map(({ sentence, pattern }, index) => (
            <GrammarPatternCard key={sentence.id} index={index + 1} pattern={pattern} example={sentence.text} translation={sentence.fa} onSpeak={() => speak(sentence.text)} />
          )) : null}
          {bridgeRules.length ? <View style={styles.bridgeSummary}>
            <Text style={styles.bridgeSummaryTitle}>پل فارسی این درس</Text>
            <Text style={styles.bridgeSummaryText}>جاهایی که ذهن فارسی‌زبان در این درس باید حواسش باشد، و جاهایی که روسی عین فارسی است.</Text>
            {bridgeRules.map(rule => <RuleCard key={rule.id} rule={rule} />)}
          </View> : null}
          {readingSkill ? <StarterA1Skill key={`${lesson.id}-reading`} task={readingSkill} onSpeak={speak} /> : null}
        </View>}

        {(stage === 7 || stage === 8) && <View style={styles.centerStage}>
                    {(() => { const finalSections: FinalSection[] = [
            { id: 'speak', title: 'آزمون گفتاری', subtitle: lesson.id === RUSSIAN_HELLO_LESSON_ID ? `${fa(lesson.sentences.length)} عبارت؛ بازگویی نمونه، نه نمرهٔ قطعی تلفظ یا مکالمه.` : `${fa(lesson.sentences.length)} جمله؛ هر کدام را بلند بگو و امتیاز بگیر.`, render: () => <><SpeakDrill key={`${lesson.id}-drill`} items={lesson.sentences.map(sentence => ({ id: sentence.id, text: sentence.text, fa: sentence.fa }))} locale="ru-RU" accent={Palette.success} onSpeak={(text, onDone) => speak(text, undefined, onDone)} onFinish={result => { speakResult.current = result; void saveLessonOutcome('ru', lesson.id, { speaking: { ...result, at: new Date().toISOString() } }); }} /></> },
            { id: 'checks', title: 'سنجش کوتاه', subtitle: lesson.id === RUSSIAN_HELLO_LESSON_ID ? 'پاسخ احوال‌پرسی، پرسش متقابل، پاسخ تشکر و قبول یا رد مؤدبانه را بررسی کن.' : 'چند سؤال کوتاه برای مرور همین درس.', render: () => <>
          <View style={styles.evidenceCard}>
            {checks.map((question, index) => <View key={index} style={styles.question}>
              <View style={styles.questionHeader}><View style={styles.questionBadge}><Text style={styles.questionBadgeText}>سؤال {fa(index + 1)}</Text></View><View style={styles.questionRule} /></View>
              <Text style={styles.questionPrompt}>{question.promptFa}</Text>
              {question.choices.map((choice, choiceIndex) => {
                const selected = answers[String(index)] === choiceIndex;
                const shownCorrect = showCheckAnswers && choiceIndex === question.correctIndex;
                const locked = answers[String(index)] === question.correctIndex || showCheckAnswers;
                return <View key={`${index}-${choiceIndex}`}><Pressable accessibilityRole="radio" accessibilityState={{ checked: selected || shownCorrect, disabled: locked }} disabled={locked} onPress={() => setAnswers(value => ({ ...value, [String(index)]: choiceIndex }))} style={[styles.choice, (selected || shownCorrect) && styles.choiceSelected, shownCorrect && styles.choiceCorrect]}>
                  <View style={[styles.choiceIndicator, (selected || shownCorrect) && styles.choiceIndicatorActive]}><Text style={styles.choiceIndicatorText}>{selected || shownCorrect ? '✓' : ''}</Text></View><Text style={[ /[А-Яа-яЁё]/.test(choice) ? styles.choiceRussian : styles.choicePersian, styles.choiceLabel ]}>{choice}</Text>
                </Pressable></View>;
              })}
              {(answers[String(index)] !== undefined || showCheckAnswers) && <View style={styles.feedbackBox}>
                <Text style={showCheckAnswers || answers[String(index)] === question.correctIndex ? styles.feedbackTitle : styles.feedbackError}>{showCheckAnswers && answers[String(index)] !== question.correctIndex ? `پاسخ نمونه: ${question.choices[question.correctIndex]}` : answers[String(index)] === question.correctIndex ? 'درست است.' : 'دوباره تلاش کنید.'}</Text>
                <Text style={styles.feedbackText}>{question.explanationFa}</Text>
                {answers[String(index)] !== undefined && answers[String(index)] !== question.correctIndex && !showCheckAnswers ? <Pressable accessibilityRole="button" style={styles.retryAnswer} onPress={() => setAnswers(value => { const nextAnswers = { ...value }; delete nextAnswers[String(index)]; return nextAnswers; })}><Text style={styles.retryAnswerText}>دوباره امتحان کن</Text></Pressable> : null}
              </View>}
            </View>)}
            {!showCheckAnswers && <Pressable accessibilityRole="button" style={styles.showAnswersButton} onPress={() => setShowCheckAnswers(true)}><Text style={styles.showAnswersText}>نمایش توضیح همهٔ پاسخ‌ها</Text></Pressable>}
          </View>
            </> },
          ]; return <>{stage === 7 ? <LessonFinalHub only="checks" sections={finalSections} /> : null}{stage === 8 ? <LessonFinalHub only="speak" sections={finalSections} /> : null}</>; })()}
        </View>}
        {/* A1 and up ends with a written answer to the same situation: on-device, self-checked,
            never graded and never required to finish the lesson. */}
        {stage === 8 && lesson.levelId >= 1 ? <ProductionTask
          key={`${lesson.id}-production`}
          source={lesson}
          explicit={russianA1Production(lesson)}
          levelLabel={russianA1ProductionLabel(lesson)}
          examples={lesson.sentences}
          onSpeak={text => speak(text)}
          foreignStyle={styles.practiceForeign}
          accent={Palette.primary}
        /> : null}


        {stage === 9 && <LessonDialogueRoom
          key={lesson.id}
          language="ru"
          lessonId={lesson.id}
          lessonTitle={lesson.title}
          levelId={lesson.levelId}
          situation={lesson.situation}
          pairs={russianLessonRoomPairs(lesson)}
          contentRevision={isRussianA1(lesson) ? RUSSIAN_A1_ROOM_REVISION : lesson.id.startsWith('ru-pre-') ? russianPreA1RoomRevisionFor(lesson.id) : undefined}
          locale="ru-RU"
          onSpeak={(text, onDone) => void playRussianSpeech(text, pace('normal'), onDone, onDone)}
          onSpeakOperator={(text, onDone) => speakOperator(text, 'ru-RU', 'ru', onDone)}
          onSpeakSlow={(text, onDone) => void playRussianSpeech(text, pace('slow'), onDone, onDone)}
        />}
        {!!(sessionError || completionError) && <Text accessibilityRole="alert" style={styles.error}>{sessionError || completionError}</Text>}
        {sessionError ? <Pressable accessibilityRole="button" style={styles.retrySaveButton} onPress={() => setSaveRetry(value => value + 1)}><Text style={styles.retrySaveText}>تلاش دوباره برای ذخیرهٔ جلسه</Text></Pressable> : null}
      </View>
        <View style={{ height: bottomSpacer }} />
      </FitScrollView>

      <View style={styles.footer}>
        <View style={styles.footerActions}>
          {stage >= 2 && <Pressable accessibilityRole="button" accessibilityLabel="مرحلهٔ قبل" accessibilityState={{ disabled: saving || !!sessionError }} disabled={saving || !!sessionError} onPress={goToPreviousStage} style={[styles.previousButton, (saving || !!sessionError) && { opacity: .45 }]}>
            <Text style={styles.previousButtonText}>مرحلهٔ قبل</Text>
          </Pressable>}
          {stage === 1 && <Pressable accessibilityRole="button" accessibilityLabel="جملهٔ قبلی" accessibilityState={{ disabled: saving || !!sessionError || sentenceIndex === 0 }} disabled={saving || !!sessionError || sentenceIndex === 0} onPress={goToPreviousSentence} style={[styles.previousButton, (saving || !!sessionError || sentenceIndex === 0) && styles.nextButtonDisabled]}>
            <Text style={styles.previousButtonText}>جمله قبلی</Text>
          </Pressable>}
          <Pressable accessibilityRole="button" accessibilityState={{ disabled: saving || !!sessionError }} disabled={saving || !!sessionError} style={[styles.nextButton, (saving || !!sessionError) && styles.nextButtonDisabled]} onPress={() => void next()}>
            <Text style={styles.nextText}>{saving ? 'در حال ذخیره…' : stage === 1 && sentenceIndex < chunkLastIndex ? 'جملهٔ بعدی' : 'ادامه'}</Text>
            <ChevronLeft size={20} color="#FFFFFF" />
          </Pressable>
        </View>
      </View>
      {chunkCelebration ? (
        <View style={styles.chunkOverlay}>
          <View style={styles.chunkCard}>
            <Text style={styles.chunkTitle}>بخش {fa(chunkCelebration.chunk)} از {fa(chunkCelebration.total)} تمام شد</Text>
            <Text style={styles.chunkBody}>یک برد واقعی گرفتی. اگر وقت داری بخش بعدی را ادامه بده؛ اگر نه، همین‌جا بمان و فردا از بخش بعد شروع کن.</Text>
            <Pressable accessibilityRole="button" style={styles.chunkPrimary} onPress={() => { setChunkCelebration(null); setSentenceIndex(chunkCelebration.nextStart); }}>
              <Text style={styles.chunkPrimaryText}>ادامهٔ بخش بعدی</Text>
            </Pressable>
            <Pressable accessibilityRole="button" style={styles.chunkSecondary} onPress={() => { setChunkCelebration(null); void markChunkDone(lesson.id, chunkCelebration.chunk).then(setDoneChunks).catch(() => undefined); router.replace('/learn/ru' as never); }}>
              <Text style={styles.chunkSecondaryText}>ذخیره و بازگشت به خانه</Text>
            </Pressable>
          </View>
        </View>
      ) : null}
      <LessonCelebration onRestart={async () => { const target = await prepareLessonRestart('/learn/ru/lesson', lesson.id); router.replace(target as never); }} visible={!!celebration} lessonTitle={lesson.title} stats={celebration?.stats ?? { sentences: 0, practiceTotal: 0, practiceFirstTry: 0, practiceSeconds: 0, streak: 0, streakExtendedToday: false }} hasNextLesson={!!nextLessonInOrder(RUSSIAN_LESSONS, lesson.id)} onContinue={() => { const go = celebration?.next; setCelebration(null); go?.(); }} dueReviews={celebration?.dueReviews ?? 0} onReview={() => { const go = celebration?.review; setCelebration(null); go?.(); }} newAchievements={celebration?.newAchievements}
      levelFinished={celebration?.levelFinished ? { ...celebration.levelFinished, onStart: celebration.levelFinished.onStart ? () => { const go = celebration.levelFinished!.onStart!; setCelebration(null); go(); } : undefined } : undefined} />
    </View>
  );
}

type GenderBadge = { label: string; bg: string; border: string; text: string };

function preA1GenderBadge(meaning: string): GenderBadge | null {
  if (/مذکر|آقا|پسر/.test(meaning) && /مؤنث|خانم|دختر/.test(meaning)) {
    return { label: 'مذکر / مؤنث', bg: '#EEF2FF', border: '#C7D2FE', text: '#3730A3' };
  }
  if (/مؤنث|خانم/.test(meaning)) {
    return { label: 'مؤنث (она́)', bg: '#FDF2F8', border: '#FBCFE8', text: '#9D174D' };
  }
  if (/مذکر|آقا/.test(meaning)) {
    return { label: 'مذکر (он)', bg: '#EFF6FF', border: '#BFDBFE', text: '#1D4ED8' };
  }
  if (/خنثی/.test(meaning)) {
    return { label: 'خنثی (оно́)', bg: '#ECFDF5', border: '#A7F3D0', text: '#047857' };
  }
  if (/مشترک/.test(meaning)) {
    return { label: 'مشترک (زن و مرد یکی)', bg: '#F8FAFC', border: '#CBD5E1', text: '#475569' };
  }
  return null;
}

// The «سنجش کوتاه» block below shares one centred, equal-card layout with every other language.
const styles = { ...StyleSheet.create({
  root: { flex: 1, backgroundColor: Palette.canvas },
  bridgeSummary: { gap: 10, marginTop: 6 },
  bridgeSummaryTitle: { fontFamily: Typography.fontFamily, fontSize: 17, color: Palette.ink, textAlign: 'right', writingDirection: 'rtl' },
  bridgeSummaryText: { fontFamily: Typography.fontFamily, fontSize: 12, lineHeight: 20, color: Palette.text, textAlign: 'right', writingDirection: 'rtl' },
  lessonScroll: { flex: 1, minHeight: 0 },
  lessonScrollContent: { paddingBottom: 28 },
  brandRow: { width: '100%', maxWidth: 900, alignSelf: 'center', flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 15, paddingTop: 10, paddingBottom: 6 },
  loadingCard: { flex: 1, minHeight: 260, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 13 },
  loadingText: { fontFamily: Typography.fontFamily, color: Palette.text, fontSize: 13, textAlign: 'right', writingDirection: 'rtl' },
  loadingButton: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 18, borderRadius: 13, backgroundColor: Palette.primary },
  loadingButtonText: { fontFamily: Typography.fontFamily, color: '#FFFFFF', fontWeight: '400', writingDirection: 'rtl' },
  header: { paddingTop: 12, paddingHorizontal: 15, paddingBottom: 10, gap: 8, borderBottomLeftRadius: 22, borderBottomRightRadius: 22 },
  headerTop: { width: '100%', maxWidth: 820, alignSelf: 'center', flexDirection: 'row-reverse', alignItems: 'center', gap: 12 },
  back: { width: 44, height: 44, borderRadius: 16, alignItems: 'center', justifyContent: 'center', borderWidth: 1, backgroundColor: '#FFFFFF', borderColor: '#DDE3F1' },
  headerText: { flex: 1, alignItems: 'flex-end', gap: 2 },
  headerEyebrow: { fontFamily: 'Times New Roman', color: 'rgba(255,255,255,0.72)', fontSize: 6, fontWeight: '800', letterSpacing: 1, writingDirection: 'ltr' },
  headerTitle: { fontFamily: Typography.fontFamily, fontSize: 18, lineHeight: 27, fontWeight: '400', color: '#FFFFFF', textAlign: 'right', writingDirection: 'rtl' },
  headerSub: { fontFamily: Typography.fontFamily, fontSize: 10, color: 'rgba(255,255,255,0.78)', textAlign: 'right', writingDirection: 'rtl' },
  percentBadge: { minWidth: 50, height: 50, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.14)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)' },
  percent: { fontFamily: Typography.fontFamily, fontSize: 14, lineHeight: 18, fontWeight: '400', color: '#FFFFFF', writingDirection: 'rtl' },
  percentLabel: { fontFamily: Typography.fontFamily, color: 'rgba(255,255,255,0.72)', fontSize: 7, writingDirection: 'rtl' },
  headerBottom: { width: '100%', maxWidth: 820, alignSelf: 'center', flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', paddingTop: 9, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.18)' },
  headerInfoChip: { flexDirection: 'row-reverse', alignItems: 'center', gap: 5 },
  headerInfoText: { fontFamily: Typography.fontFamily, color: 'rgba(255,255,255,0.78)', fontSize: 9, writingDirection: 'rtl' },
  stepperCard: { width: '94%', maxWidth: 820, alignSelf: 'center', marginTop: 8, padding: 13, borderRadius: 18, backgroundColor: Palette.surface, borderWidth: 1, borderColor: Palette.border, gap: 10, shadowColor: '#211A68', shadowOpacity: .04, shadowRadius: 10, shadowOffset: { width: 0, height: 3 }, elevation: 1 },
  stepperHeading: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  stepperEyebrow: { fontFamily: 'Times New Roman', color: Palette.primary, fontSize: 6, fontWeight: '800', letterSpacing: 1, writingDirection: 'ltr' },
  stepperTitle: { fontFamily: Typography.fontFamily, fontSize: 12, lineHeight: 18, fontWeight: '400', color: Palette.ink, textAlign: 'right', writingDirection: 'rtl' },
  stepperNow: { alignItems: 'flex-end', gap: 1 },
  stepperNowEn: { fontFamily: 'Times New Roman', color: Palette.primaryDark, fontSize: 7, fontWeight: '800', writingDirection: 'ltr' },
  stepperNowFa: { fontFamily: Typography.fontFamily, color: Palette.muted, fontSize: 8, writingDirection: 'rtl' },
  stepSegments: { flexDirection: 'row-reverse', gap: 4 },
  stepSegment: { flex: 1, height: 5, borderRadius: 999, backgroundColor: Palette.border },
  stepSegmentDone: { backgroundColor: Palette.primary },
  stepSegmentCurrent: { height: 8, marginTop: -1.5, backgroundColor: Palette.teal },
  chunkBar: { marginTop: 10, gap: 6 },
  chunkText: { fontFamily: Typography.fontFamily, fontSize: 11, color: '#475569', textAlign: 'right', writingDirection: 'rtl' },
  chunkTrack: { flexDirection: 'row-reverse', gap: 5 },
  chunkDot: { flex: 1, height: 5, borderRadius: 3, backgroundColor: '#E2E8F0' },
  chunkDotDone: { backgroundColor: '#15803D' },
  chunkDotNow: { backgroundColor: '#4338CA' },
  chunkOverlay: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(15,23,42,0.5)', alignItems: 'center', justifyContent: 'center', padding: 24, zIndex: 40 },
  chunkCard: { width: '100%', maxWidth: 360, borderRadius: 22, backgroundColor: '#FFFFFF', padding: 20, gap: 10, alignItems: 'stretch' },
  chunkTitle: { fontFamily: Typography.fontFamily, fontSize: 18, color: '#0F172A', textAlign: 'center', writingDirection: 'rtl' },
  chunkBody: { fontFamily: Typography.fontFamily, fontSize: 12, lineHeight: 20, color: '#475569', textAlign: 'center', writingDirection: 'rtl' },
  chunkPrimary: { minHeight: 44, borderRadius: 12, backgroundColor: '#4338CA', alignItems: 'center', justifyContent: 'center' },
  chunkPrimaryText: { fontFamily: Typography.fontFamily, fontSize: 13, color: '#FFFFFF', writingDirection: 'rtl' },
  chunkSecondary: { minHeight: 40, borderRadius: 12, borderWidth: 1, borderColor: '#E2E8F0', alignItems: 'center', justifyContent: 'center' },
  chunkSecondaryText: { fontFamily: Typography.fontFamily, fontSize: 12, color: '#475569', writingDirection: 'rtl' },
  stepperEnds: { flexDirection: 'row-reverse', justifyContent: 'space-between' },
  stepperEndText: { fontFamily: 'Times New Roman', color: Palette.muted, fontSize: 6, fontWeight: '800', writingDirection: 'ltr' },
  error: { width: '94%', maxWidth: 820, alignSelf: 'center', marginTop: 10, padding: 12, borderRadius: 12, backgroundColor: Palette.dangerSoft, color: Palette.danger, fontFamily: Typography.fontFamily, fontSize: 12, lineHeight: 20, textAlign: 'right', writingDirection: 'rtl' },
  retrySaveButton: { alignSelf: 'center', marginBottom: 10, padding: 10 },
  retrySaveText: { fontFamily: Typography.fontFamily, color: Palette.primary, fontSize: 11, fontWeight: '400', writingDirection: 'rtl' },
  content: { width: '100%', maxWidth: 820, alignSelf: 'center', paddingHorizontal: 15, paddingTop: 12, paddingBottom: 24, gap: 12 },
  centerStage: { alignItems: 'center', width: '100%' },
  grammarStage: { width: '100%', alignItems: 'stretch' },
  bigIcon: { width: 72, height: 72, borderRadius: 36, backgroundColor: Palette.primarySoft, borderWidth: 1, borderColor: '#DDE2FF', alignItems: 'center', justifyContent: 'center', marginVertical: 18 },
  stageEyebrow: { fontFamily: Typography.fontFamily, fontSize: 11, fontWeight: '400', color: Palette.primary, marginBottom: 4, textAlign: 'right', writingDirection: 'rtl', alignSelf: 'stretch' },
  stageTitle: { fontFamily: Typography.fontFamily, fontSize: 25, lineHeight: 36, fontWeight: '400', color: Palette.ink, textAlign: 'right', writingDirection: 'rtl', alignSelf: 'stretch' },
  stageDesc: { fontFamily: Typography.fontFamily, fontSize: 13, color: Palette.text, textAlign: 'right', writingDirection: 'rtl', alignSelf: 'stretch', lineHeight: 23, marginTop: 8 },
  situation: { fontFamily: Typography.fontFamily, fontSize: 14, color: Palette.text, textAlign: 'right', writingDirection: 'rtl', alignSelf: 'stretch', lineHeight: 27, marginTop: 12 },
  promiseCard: { width: '100%', borderRadius: 20, backgroundColor: Palette.primarySoft, borderWidth: 1, borderColor: '#DDE2FF', padding: 18, marginTop: 20, gap: 5 },
  promiseTitle: { fontFamily: Typography.fontFamily, fontSize: 13, fontWeight: '400', color: Palette.primaryDark, textAlign: 'right', writingDirection: 'rtl' },
  promiseText: { fontFamily: Typography.fontFamily, fontSize: 13, color: Palette.text, textAlign: 'right', writingDirection: 'rtl', lineHeight: 23, marginTop: 4 },
  noteCard: { width: '100%', marginTop: 14, borderRadius: 18, backgroundColor: Palette.surface, borderWidth: 1, borderColor: Palette.border, padding: 17, gap: 8 },
  noteTitle: { fontFamily: Typography.fontFamily, color: Palette.primaryDark, fontSize: 13, fontWeight: '400', textAlign: 'right', writingDirection: 'rtl' },
  noteText: { fontFamily: Typography.fontFamily, color: Palette.text, fontSize: 12, lineHeight: 25, textAlign: 'right', writingDirection: 'rtl' },
  sentenceStage: { alignItems: 'center', paddingTop: 10, width: '100%' },
  counter: { fontFamily: Typography.fontFamily, fontSize: 11, color: Palette.muted, marginBottom: 12, alignSelf: 'flex-end', textAlign: 'right', writingDirection: 'rtl' },
  sentenceCard: { width: '100%', borderRadius: 22, backgroundColor: Palette.surface, borderWidth: 1, borderColor: Palette.border, padding: 22, alignItems: 'center', shadowColor: '#172033', shadowOpacity: .05, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 2 },
  soundButton: { width: 54, height: 54, borderRadius: 27, backgroundColor: Palette.primary, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  russianSentence: { fontFamily: 'Times New Roman', width: '100%', fontSize: 23, lineHeight: 36, fontWeight: '800', color: Palette.ink, textAlign: 'right', writingDirection: 'ltr' },
  pronunciation: { fontFamily: Typography.fontFamily, fontSize: 12, color: Palette.primaryDark, textAlign: 'right', writingDirection: 'rtl', marginTop: 8 },
  divider: { width: '70%', height: 1, backgroundColor: Palette.border, marginVertical: 12 },
  persian: { fontFamily: Typography.fontFamily, fontSize: 17, color: PERSIAN_TRANSLATION_COLOR, textAlign: 'right', writingDirection: 'rtl', alignSelf: 'stretch' },
  pattern: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'flex-start', gap: 8, alignSelf: 'flex-end', backgroundColor: Palette.warningSoft, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, marginTop: 14 },
  patternLabel: { fontFamily: Typography.fontFamily, fontSize: 11, color: Palette.warning, writingDirection: 'rtl' },
  patternText: { fontFamily: Typography.latinFontFamily, fontSize: 10, fontWeight: '800', color: Palette.warning, textAlign: 'right', writingDirection: 'ltr' },
  hint: { fontFamily: Typography.fontFamily, fontSize: 11, color: Palette.muted, textAlign: 'right', writingDirection: 'rtl', lineHeight: 19, marginTop: 14 },
  listenList: { width: '100%', gap: 8, marginTop: 20 },
  listenRow: { minHeight: 62, borderRadius: 16, backgroundColor: Palette.surface, borderWidth: 1, borderColor: Palette.border, paddingHorizontal: 13, flexDirection: 'row-reverse', alignItems: 'center', gap: 10 },
  listenRowActive: { borderColor: Palette.primary, backgroundColor: Palette.primarySoft },
  listenNumber: { width: 30, height: 30, borderRadius: 15, backgroundColor: Palette.primarySoft, alignItems: 'center', justifyContent: 'center' },
  listenNumberText: { fontFamily: Typography.numberFontFamily, fontSize: 11, color: Palette.primaryDark, writingDirection: 'rtl' },
  listenRussian: { fontFamily: 'Times New Roman', flex: 1, fontSize: 13, fontWeight: '800', lineHeight: 22, color: Palette.ink, textAlign: 'right', writingDirection: 'ltr' },
  shadowTip: { width: '100%', marginTop: 18, borderRadius: 14, backgroundColor: Palette.warningSoft, padding: 13, flexDirection: 'row-reverse', alignItems: 'center', gap: 8 },
  shadowText: { flex: 1, fontFamily: Typography.fontFamily, fontSize: 11, color: Palette.text, textAlign: 'right', writingDirection: 'rtl', lineHeight: 19 },
  speechPractice: { width: '100%', borderRadius: 22, backgroundColor: Palette.surface, borderWidth: 1, borderColor: Palette.border, padding: 18, alignItems: 'center', marginTop: 18, shadowColor: '#172033', shadowOpacity: .04, shadowRadius: 10, shadowOffset: { width: 0, height: 3 }, elevation: 1 },
  speechTitle: { fontFamily: Typography.fontFamily, fontSize: 14, fontWeight: '400', color: Palette.ink, textAlign: 'right', writingDirection: 'rtl', alignSelf: 'stretch' },
  speechSentence: { fontFamily: 'Times New Roman', width: '100%', fontSize: 17, lineHeight: 28, fontWeight: '800', color: Palette.ink, textAlign: 'right', writingDirection: 'ltr', marginTop: 8 },
  playSlowButton: { minHeight: 48, minWidth: 155, borderRadius: 999, paddingHorizontal: 18, backgroundColor: Palette.primary, flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: 7, marginTop: 14 },
  recordButtonText: { fontFamily: Typography.fontFamily, fontSize: 12, fontWeight: '400', color: '#FFFFFF', writingDirection: 'rtl' },
  speechHint: { fontFamily: Typography.fontFamily, fontSize: 11, color: Palette.muted, textAlign: 'right', writingDirection: 'rtl', alignSelf: 'stretch', lineHeight: 19, marginTop: 8 },
  dots: { flexDirection: 'row', gap: 8, marginTop: 18 },
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: Palette.border },
  dotActive: { width: 24, backgroundColor: Palette.primary },
  vocabList: { width: '100%', gap: 10, marginTop: 14 },
  vocabSummary: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: 14, width: '100%', backgroundColor: Palette.surfaceMuted, borderWidth: 1, borderColor: Palette.border, borderRadius: 16, paddingVertical: 10, paddingHorizontal: 14, marginTop: 12 },
  vocabSummaryCell: { alignItems: 'center', minWidth: 64 },
  vocabSummaryValue: { fontFamily: Typography.boldFontFamily, fontSize: 20, fontWeight: '800', color: Palette.ink },
  vocabSummaryValueMuted: { color: Palette.muted },
  vocabSummaryLabel: { fontFamily: Typography.fontFamily, fontSize: 10, color: Palette.muted, marginTop: 1 },
  vocabSummaryRule: { width: 1, height: 28, backgroundColor: Palette.border },
  preGenderWrap: { width: '100%', marginTop: 14 },
  sentenceGenderRow: { flexDirection: 'row-reverse', flexWrap: 'wrap', justifyContent: 'center', gap: 6, marginTop: 10 },
  genderPill: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999, borderWidth: 1 },
  genderPillText: { fontFamily: Typography.boldFontFamily, fontSize: 10, writingDirection: 'rtl' },
  evidenceCard: { width: '100%', marginTop: 20, borderRadius: 20, padding: 17, backgroundColor: Palette.surface, borderWidth: 1, borderColor: Palette.border, gap: 12 },
  evidenceTitle: { fontFamily: Typography.fontFamily, fontSize: 17, fontWeight: '400', color: Palette.ink, textAlign: 'right', writingDirection: 'rtl' },
  evidenceIntro: { fontFamily: Typography.fontFamily, fontSize: 11, lineHeight: 19, color: Palette.text, textAlign: 'right', writingDirection: 'rtl' },
  question: { gap: 9, marginTop: 5 },
  questionPrompt: { fontFamily: Typography.fontFamily, fontSize: 13, lineHeight: 22, color: Palette.text, textAlign: 'right', writingDirection: 'rtl' },
  choice: { minHeight: 48, borderRadius: 12, borderWidth: 1, borderColor: Palette.border, backgroundColor: Palette.surfaceMuted, paddingHorizontal: 13, paddingVertical: 11, justifyContent: 'center' },
  choiceSelected: { borderColor: Palette.primary, backgroundColor: Palette.primarySoft },
  choiceCorrect: { borderColor: Palette.success, backgroundColor: Palette.successSoft },
  choiceRussian: { fontFamily: 'Times New Roman', fontSize: 12, fontWeight: '800', lineHeight: 21, color: Palette.ink, textAlign: 'right', writingDirection: 'ltr' },
  practiceForeign: { fontFamily: 'Times New Roman', fontWeight: '800' },
  choicePersian: { fontFamily: Typography.fontFamily, fontSize: 13, lineHeight: 21, color: Palette.ink, textAlign: 'right', writingDirection: 'rtl' },
  feedbackBox: { borderRadius: 12, padding: 12, backgroundColor: Palette.surfaceMuted, gap: 5 },
  feedbackTitle: { fontFamily: Typography.fontFamily, color: Palette.success, fontSize: 12, fontWeight: '400', textAlign: 'right', writingDirection: 'rtl' },
  feedbackError: { fontFamily: Typography.fontFamily, color: Palette.danger, fontSize: 12, fontWeight: '400', textAlign: 'right', writingDirection: 'rtl' },
  feedbackText: { fontFamily: Typography.fontFamily, color: Palette.text, fontSize: 11, lineHeight: 19, textAlign: 'right', writingDirection: 'rtl' },
  retryAnswer: { alignSelf: 'flex-start', paddingVertical: 6 },
  retryAnswerText: { fontFamily: Typography.fontFamily, color: Palette.primary, fontSize: 11, fontWeight: '400', writingDirection: 'rtl' },
  showAnswersButton: { minHeight: 45, alignItems: 'center', justifyContent: 'center', borderRadius: 12, borderWidth: 1, borderColor: Palette.border, backgroundColor: Palette.surface, marginTop: 4 },
  showAnswersText: { fontFamily: Typography.fontFamily, color: Palette.primaryDark, fontSize: 12, fontWeight: '400', writingDirection: 'rtl' },
  evidenceNote: { fontFamily: Typography.fontFamily, color: Palette.success, fontSize: 11, lineHeight: 19, textAlign: 'right', writingDirection: 'rtl' },
  footer: { paddingHorizontal: 18, paddingTop: 11, paddingBottom: 14, backgroundColor: 'rgba(255,255,255,0.96)', borderTopWidth: 1, borderTopColor: Palette.border, shadowColor: '#211A68', shadowOpacity: .07, shadowRadius: 12, shadowOffset: { width: 0, height: -4 }, elevation: 5 },
  footerActions: { width: '100%', maxWidth: 820, alignSelf: 'center', flexDirection: 'row-reverse', gap: 10 },
  previousButton: { flex: 1, minHeight: 54, borderRadius: 17, borderWidth: 1, borderColor: Palette.border, backgroundColor: Palette.surface, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  previousButtonText: { fontFamily: Typography.fontFamily, color: Palette.primary, fontSize: 12, writingDirection: 'rtl' },
  restartLessonButton: { minHeight: 38, paddingHorizontal: 10, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.38)', backgroundColor: 'rgba(255,255,255,0.12)', flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: 5 },
  restartLessonButtonText: { fontFamily: Typography.fontFamily, color: '#FFFFFF', fontSize: 10, writingDirection: 'rtl' },
  nextButton: { flex: 1, minWidth: 0, minHeight: 54, borderRadius: 17, backgroundColor: Palette.primary, flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: 8, shadowColor: Palette.primary, shadowOpacity: .2, shadowRadius: 9, shadowOffset: { width: 0, height: 4 }, elevation: 3 },
  replayRow: { flexDirection: 'row', gap: 10, justifyContent: 'center', marginTop: 12 },
  replayButton: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, paddingHorizontal: 18, borderRadius: 14, borderWidth: 1, borderColor: Palette.primary, backgroundColor: '#FFFFFF' },
  replayText: { fontFamily: Typography.fontFamily, fontSize: 14, fontWeight: '400', color: Palette.primary, writingDirection: 'rtl' },
  nextButtonDisabled: { opacity: .45 },
  nextText: { fontFamily: Typography.boldFontFamily, fontSize: 14, fontWeight: '400', color: '#FFFFFF', writingDirection: 'rtl' },
}), ...assessmentStyles };
