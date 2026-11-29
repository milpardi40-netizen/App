import { englishLessonStyles as styles } from './EnglishLessonStyles';
import { CourseLessonHeader, CourseSentenceCard, CourseLessonFooter } from './CourseLessonChrome';
import EnglishA1ListeningTransfer from './EnglishA1ListeningTransfer';
import EnglishA1Interaction from './EnglishA1Interaction';
import { EnglishA1SupportLinks } from './EnglishA1Support';
import EnglishA1ScaffoldCard from './EnglishA1Scaffold';
import { englishA1Scaffold } from '@/lib/englishA1Scaffolding';
import {englishLessonRoomPairs, englishA1Production, englishA1ProductionLabel, englishA1Skills} from '@/lib/englishA1Practice';
import {isEnglishA1Core, ENGLISH_A1_ROOM_REVISION, englishA1SentenceRevision, englishA1ProductionRevision} from '@/lib/englishA1Scope';
import StarterA1Skill from './StarterA1Skill';
import { speakOperator } from '@/lib/operatorSpeech';
import { practicalRoomRevision } from '@/lib/languages/preA1Practical/balanceRevision';
import { resetLessonChunks } from '@/lib/lessonChunks';
import { prepareLessonRestart } from '@/lib/lessonRestart';
import {LessonGenderCard, SentenceGenderLabel} from './LessonGenderCard';
import { addPracticeActivity } from '@/lib/practiceActivity';
import { localDay } from '@/lib/reviewHistory';
import { LESSON_STAGE_VERSION } from '@/lib/lessonStages';
import { lessonUnit } from '@/lib/lessonUnits';
import { LocalizedText as Text } from '@/components/LocalizedText';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import LessonFinalHub, { type FinalSection } from '@/components/LessonFinalHub';
import BlindListeningList from '@/components/BlindListeningList';
import LessonCelebration, { type CelebrationStats } from '@/components/LessonCelebration';
import LessonDialogueRoom from '@/components/LessonDialogueRoom';
import { finishLessonRewards } from '@/lib/lessonRewards';
import { trackLessonCompleted, trackLessonStarted, trackStageReached } from '@/lib/analyticsSession';
import { CHUNK_THRESHOLD, lessonChunks, loadCompletedChunks, markChunkDone } from '@/lib/lessonChunks';
import { recordStudyDay } from '@/lib/studyStreak';
import { Dimensions, Pressable, ScrollView, View } from 'react-native';
import { FitScrollView, lessonScrollOffset } from '@/components/FitScrollView';
import { useFirstTimeHint } from '@/lib/useFirstTimeHint';
import { GrammarNoteCard, GrammarPatternCard, GrammarStageHeader } from '@/components/GrammarUsage';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import { Headphones, MessageCircle, Mic2, RefreshCw, RotateCcw, Sparkles, Square, Volume2 } from 'lucide-react-native';
import ReadingFirstBlock from '@/components/ReadingFirstBlock';
import ProductionTask from '@/components/ProductionTask';
import { COURSE_LEVELS, getSentenceLesson, ENGLISH_LEARNER_LESSONS as SENTENCE_LESSONS } from '@/lib/courseContent';
import { auditLessonsFromEnglish, auditLessonsFromLearning, courseReadiness, } from '@/lib/content/courseAudit';
import { bandReadinessForLevel } from '@/lib/content/readiness';

import { addSentenceToReview, completeSentenceLesson, getDueReviewCards } from '@/lib/courseProgress';
import { useSpeakAutoAdvance } from '@/lib/useSpeakAutoAdvance';
import { evaluateSpokenSentence, type SpeechEvaluation } from '@/lib/speechPractice';
import { Colors } from '@/lib/theme';
import { EnglishPalette as Palette } from '@/components/EnglishSupplementTask';
import { toPersianDigits } from '@/lib/format';

import { EnglishLessonEvidence } from '@/components/EnglishLessonEvidence';
import { EnglishSentenceBuilder } from '@/components/EnglishSentenceBuilder';
import { EnglishB2TopicPractice } from '@/components/EnglishB2TopicPractice';
import { EnglishB2Scenario } from '@/components/EnglishB2Scenario';
import { EnglishC1Reading } from '@/components/EnglishC1Reading';
import { EnglishC1ExtendedModel } from '@/components/EnglishC1ExtendedModel';
import { ENGLISH_ENGINE_STEPS, getLessonPatterns, getLessonVocabulary } from '@/lib/englishLearningEngine';
import SpeakCheck from '@/components/SpeakCheck';
import SpeakDrill, { type SpeakDrillResult } from '@/components/SpeakDrill';
import { saveLessonOutcome, weakSpokenSentences } from '@/lib/lessonOutcomes';
import { autoRead } from '@/lib/autoRead';
import { ENGLISH_LEVEL_GRADIENTS } from '@/components/EnglishUI';
import { PageNavigation } from '@/components/PageNavigation';

import { loadStudy, saveLessonSession, resetLessonSession, freshSession, withStudyStorageLock, type LessonAttempt } from '@/lib/englishStudyState';
import { loadSupplement } from '@/lib/englishSupplement/progress';
import { englishEvidenceFor, currentEnglishEvidenceComplete } from '@/lib/lessonEvidenceBank';
import { useEnglishStudyTimer } from '@/components/useEnglishStudyTimer';
import { PAID_AI_ENABLED, PAID_AI_DISABLED_MESSAGE } from '@/lib/paidAI';
import { ENGLISH_NATURAL_SPEECH_RATE, ENGLISH_NORMAL_SPEECH_RATE, ENGLISH_SLOW_SPEECH_RATE, playResponsiveSpeech, stopResponsiveSpeech, warmSpeech } from '@/lib/responsiveSpeech';
import { ensureRecordedAudio } from '@/lib/content/coreAudio';
import { nextLessonInOrder, previousSentenceIndex } from '@/lib/englishLessonNavigation';
import { B1_INDEPENDENT_UNITS } from '@/lib/courseContentB1Independent';
import { B2_UPPER_INTERMEDIATE_UNITS } from '@/lib/courseContentB2UpperIntermediate';
import { C1_ADVANCED_UNITS } from '@/lib/courseContentC1Advanced';
import { C1_TOPIC_PRACTICE, C1_SCENARIOS, C1_APPLICATION_PRACTICE } from '@/lib/englishC1Practice';
import { C1_ADDITIONAL_APPLICATION } from '@/lib/englishC1AppliedAssessment';
import { B2_GUIDANCE, B2_PRODUCTION } from '@/lib/englishB2Practice';
import { A2_FOUNDATION_LESSONS } from '@/lib/courseContentA2Foundation';

const stages = ENGLISH_ENGINE_STEPS;

export default function SentenceLessonScreen() {
  const router = useRouter();
  const { id, fromStart } = useLocalSearchParams<{ id: string; fromStart?: string }>();
  const lesson = getSentenceLesson(id || '') ?? SENTENCE_LESSONS[0];
  const courseLevel = COURSE_LEVELS.find(item => item.id === lesson.levelId) ?? COURSE_LEVELS[0];
  const [builtSentences, setBuiltSentences] = useState<Record<string, boolean>>({});
  const markBuiltSentence = useCallback((sentenceId: string) => {
    setBuiltSentences(prev => (prev[sentenceId] ? prev : { ...prev, [sentenceId]: true }));
  }, []);
  useEffect(() => { setBuiltSentences({}); }, [lesson.id]);
  const [evidencePassed, setEvidencePassed] = useState(false);
  const speakResult = useRef<SpeakDrillResult | null>(null);
  const assessmentResult = useRef<{ correct: number; total: number } | null>(null);
  useEffect(() => { assessmentResult.current = null; }, [lesson.id]);
  const [chunkCelebration, setChunkCelebration] = useState<{ chunk: number; total: number; done: number; nextStart: number } | null>(null);
  const [celebration, setCelebration] = useState<{ stats: CelebrationStats; next: (() => void); dueReviews: number; review: () => void; levelFinished?: { title: string; lessons: number; onStart?: () => void; readiness?: number };
    newAchievements?: ReadonlyArray<{ id: string; title: string; description: string }> } | null>(null);
  const [completionError, setCompletionError] = useState('');
  const [saving, setSaving] = useState(false);
  const [stage, setStage] = useState(0);
  const progressPercent = Math.round(((stage + 1) / stages.length) * 100);

  const [sentenceIndex, setSentenceIndex] = useState(0);

  // Keep the active stage fully visible: when the stage or sentence changes,
  // scroll so the stage block (card + its buttons) starts near the top and is
  // never left half-hidden behind the footer.
  const lessonScrollRef = useRef<ScrollView>(null);
  const showHint = useFirstTimeHint(`en:${stage}`);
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
  const [sessionReady,setSessionReady]=useState(false);
  const [invalidLesson,setInvalidLesson]=useState(false);
  const [sessionError,setSessionError]=useState('');
  const [resetting, setResetting] = useState(false);
  const [reload, setReload] = useState(0);
  const [attemptEvidence, setAttemptEvidence] = useState<Record<string, boolean> | undefined>();
  const completing=useRef(false);
  const loadedLesson=useRef<string|null>(null);
  const attempt = useRef<LessonAttempt | undefined>(undefined);
  const resettingRef = useRef(false);
  const screenRun = useRef(0);
  const [audioNotice, setAudioNotice] = useState('');
  const [micReadyKey, setMicReadyKey] = useState<string | null>(null);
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
  const timer=useEnglishStudyTimer(sessionReady && !resetting && !celebration && !chunkCelebration && !!getSentenceLesson(id || ''));
  useEffect(() => {
    let alive = true;
    const run = ++screenRun.current;
    speakResult.current = null;
    assessmentResult.current = null;
    loadedLesson.current = null;
    resettingRef.current = false;
    setAudioNotice('');
    setSessionError('');
    setResetting(false);
    setSessionReady(false);
    setInvalidLesson(!!id && !getSentenceLesson(id));
    if (id && !getSentenceLesson(id)) return;

    const startFromBeginning = fromStart === '1';
    void (startFromBeginning ? resetLessonSession(lesson.id) : withStudyStorageLock(loadStudy)).then(async state => {
      if (!alive) return;
      const saved = state.sessions[lesson.id] ?? freshSession();
      let passed = saved.evidencePassed;
      if (saved.attempt) {
        // A new attempt does not inherit completion flags from historical evidence.
        passed = saved.evidencePassed;
      } else {
        const supplement = await loadSupplement();
        passed = currentEnglishEvidenceComplete(lesson, { ...supplement.evidence, ...state.lessonEvidence[lesson.id] });
      }
      if (!alive || screenRun.current !== run) return;
      attempt.current = saved.attempt;
      setAttemptEvidence(saved.attempt ? (saved.attemptEvidence ?? {}) : undefined);
      setStage(Math.min(saved.stage, stages.length - 1));
      setSentenceIndex(Math.min(saved.sentenceIndex, lesson.sentences.length - 1));
      setRevealed(saved.revealed);
      setEvidencePassed(passed);
      setCompletionError('');
      loadedLesson.current = lesson.id;
      setSessionReady(true);
      trackLessonStarted('en', lesson.id);
      if (startFromBeginning) router.setParams({ fromStart: undefined });
    }).catch(() => {
      if (alive) setSessionError(startFromBeginning
        ? 'شروع مجدد ذخیره نشد؛ اطلاعات قبلی حفظ شده‌اند. دوباره تلاش کنید.'
        : 'جلسه قبلی خوانده نشد؛ برای حفظ اطلاعات، ذخیره متوقف است. صفحه را دوباره باز کنید.');
    });
    return () => { alive = false; screenRun.current++; void stopResponsiveSpeech(); };
  }, [lesson.id, lesson.levelId, lesson.sentences.length, id, fromStart, reload]);
  useEffect(() => {
    let currentSave = true;
    const run = screenRun.current;
    if (sessionReady && loadedLesson.current === lesson.id && !completing.current && !resettingRef.current && !sessionError) {
      void saveLessonSession(lesson.id, { stageVersion: LESSON_STAGE_VERSION, stage, sentenceIndex, revealed, evidencePassed, attempt: attempt.current, attemptEvidence })
        .then(() => { if (currentSave && screenRun.current === run) setSessionError(''); })
        .catch(() => { if (currentSave && screenRun.current === run) setSessionError('جلسه ذخیره نشد؛ درس را دوباره باز کنید.'); });
    }
    return () => { currentSave = false; };
  }, [lesson.id, sessionReady, stage, sentenceIndex, revealed, evidencePassed, attemptEvidence, resetting, sessionError]);
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderState = useAudioRecorderState(recorder, 250);
  const [evaluatingSpeech, setEvaluatingSpeech] = useState(false);
  const [speechResult, setSpeechResult] = useState<SpeechEvaluation | null>(null);
  const [speechError, setSpeechError] = useState<string | null>(null);
  // Long lessons are walked in 10-sentence chunks so a 50-sentence lesson becomes five wins,
  // not one wall. Short lessons keep their original single-pass behaviour.
  const [doneChunks, setDoneChunks] = useState<number[]>([]);
  useEffect(() => {
    let alive = true;
    void loadCompletedChunks(lesson.id).then(value => { if (alive) setDoneChunks(value); }).catch(() => undefined);
    return () => { alive = false; };
  }, [lesson.id]);
  const chunks = lessonChunks(lesson.id, lesson.sentences.length, doneChunks);
  useEffect(() => {
    // Land on the first unfinished chunk; never move a learner who is inside a chunk they opened.
    if (chunks.chunked && sentenceIndex < chunks.start) setSentenceIndex(chunks.start);
  }, [chunks.chunked, chunks.start, lesson.id]);
  const chunkLastIndex = chunks.chunked ? chunks.end - 1 : lesson.sentences.length - 1;
  const current = lesson.sentences[sentenceIndex];
  const vocabulary = useMemo(() => getLessonVocabulary(lesson), [lesson]);
  // One pattern per slot: the same «I am + feeling» repeated eight times is noise, not teaching.
  // Pre-A1 lessons are built around 1–2 slots, so the grammar stage shows each slot once.
  const grammarPatterns = useMemo(() => {
    const seen = new Set<string>();
    return getLessonPatterns(lesson).filter(item => {
      const key = item.pattern.trim().toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [lesson]);
  const lessonTopics = B1_INDEPENDENT_UNITS.find(unit => unit.id === lesson.id)?.topics
    ?? B2_UPPER_INTERMEDIATE_UNITS.find(unit => unit.id === lesson.id)?.topics
    ?? C1_ADVANCED_UNITS.find(unit => unit.id === lesson.id)?.topics.map(topic => topic[0]);
  const c1Unit = C1_ADVANCED_UNITS.find(unit => unit.id === lesson.id);

  useEffect(() => { warmSpeech('en-US'); void ensureRecordedAudio('en'); }, []);

  useFocusEffect(useCallback(() => () => { void stopResponsiveSpeech(); }, []));

  const speakForTarget = useCallback((text: string, rate: number | undefined, targetKey: string | null) => {
    setAudioNotice('');
    setMicReadyKey(null);
    clearNarratorFallback();
    const token = ++narratorTokenRef.current;
    const armMic = () => {
      if (narratorTokenRef.current !== token) return;
      clearNarratorFallback();
      if (targetKey) setMicReadyKey(targetKey);
    };
    // Recognition starts only on playback completion/error, never on an estimated duration.
    playResponsiveSpeech({
      text,
      locale: 'en-US',
      rate,
      onDone: armMic,
      onError: () => {
        setAudioNotice('پخش خودکار ممکن نشد. یکی از دکمه‌های پخش را بزنید و صدای دستگاه را بررسی کنید.');
        armMic();
      },
    });
  }, [clearNarratorFallback]);

  const firstVocabWord = vocabulary[0]?.word ?? '';

  // Read the sentence currently visible, without advancing the lesson automatically.
  useEffect(() => {
    if (!sessionReady || loadedLesson.current !== lesson.id || !current) return;
    if (stage === 1 || stage === 3) {
      speakForTarget(current.en, ENGLISH_NORMAL_SPEECH_RATE, `${stage}:${current.id}`);
      return;
    }
    if (stage === 5 && firstVocabWord) {
      speakForTarget(firstVocabWord, ENGLISH_NORMAL_SPEECH_RATE, `5:0:${firstVocabWord}`);
      return;
    }
    clearNarratorFallback();
    narratorTokenRef.current += 1;
    setMicReadyKey(null);
    if (stage !== 9) void stopResponsiveSpeech();
  }, [lesson.id, sessionReady, stage, sentenceIndex, current?.id, current?.en, firstVocabWord, speakForTarget, clearNarratorFallback]);

  const speak = (text: string, rate?: number, onDone?: () => void) => {
    setAudioNotice('');
    const targetKey = (stage === 1 || stage === 3) && !onDone && current ? `${stage}:${current.id}` : null;
    if (targetKey) {
      speakForTarget(text, rate, targetKey);
      return;
    }
    playResponsiveSpeech({
      text,
      locale: 'en-US',
      rate,
      onDone,
      onError: () => {
        setAudioNotice('پخش صدا ممکن نشد. صدای دستگاه و اجازهٔ پخش مرورگر را بررسی کنید.');
        onDone?.();
      },
    });
  };

  const startCurrentLessonFromBeginning = async () => {
    if (resettingRef.current || completing.current || saving) return;
    resettingRef.current = true;
    setResetting(true);
    const run = ++screenRun.current;
    void stopResponsiveSpeech();
    try {
      if (recorderState.isRecording) {
        await recorder.stop();
        await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
      }
      await resetLessonChunks(lesson.id);
      setDoneChunks([]);
      const state = await resetLessonSession(lesson.id);
      if (screenRun.current !== run) return;
      const saved = state.sessions[lesson.id];
      attempt.current = saved.attempt;
      assessmentResult.current = null;
      setAttemptEvidence(saved.attemptEvidence ?? {});
      setStage(saved.stage);
      setSentenceIndex(saved.sentenceIndex);
      setRevealed(saved.revealed);
      setEvidencePassed(false);
      setAudioNotice('');
      setSpeechResult(null);
      setSpeechError(null);
      setEvaluatingSpeech(false);
      setCompletionError('');
      setSessionError('');
    } catch {
      if (screenRun.current === run) setSessionError('شروع مجدد ذخیره نشد؛ اطلاعات قبلی حفظ شده‌اند. دوباره تلاش کنید.');
    } finally {
      if (screenRun.current === run) {
        resettingRef.current = false;
        setResetting(false);
      }
    }
  };
  const startSpeechPractice = async () => {
    if (resettingRef.current || !PAID_AI_ENABLED) { if (!resettingRef.current) setSpeechError(PAID_AI_DISABLED_MESSAGE); return; }
    const run = screenRun.current;
    try {
      setSpeechError(null);
      setSpeechResult(null);
      await stopResponsiveSpeech();
      const permission = await requestRecordingPermissionsAsync();
      if (screenRun.current !== run) return;
      if (!permission.granted) {
        setSpeechError('برای تمرین گفتاری، اجازه استفاده از میکروفن را فعال کنید.');
        return;
      }
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      await recorder.prepareToRecordAsync();
      if (screenRun.current !== run) {
        await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
        return;
      }
      recorder.record();
    } catch {
      if (screenRun.current === run) setSpeechError('ضبط صدا شروع نشد. دوباره تلاش کنید.');
    }
  };

  const stopAndEvaluateSpeech = async () => {
    if (!PAID_AI_ENABLED) { setSpeechError(PAID_AI_DISABLED_MESSAGE); return; }
    if (!recorderState.isRecording || evaluatingSpeech || resettingRef.current) return;
    const run = screenRun.current;
    try {
      await recorder.stop();
      await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
      if (screenRun.current !== run) return;
      if (!recorder.uri) throw new Error('Recording URI is missing');
      setEvaluatingSpeech(true);
      setSpeechError(null);
      const result = await evaluateSpokenSentence(recorder.uri, current.en);
      if (screenRun.current === run) {
        setSpeechResult(result);
        if (result.recognized.trim()) void addPracticeActivity('en', localDay(), { spoken: 1, scoreSum: result.score }).catch(() => undefined);
      }
    } catch (cause) {
      if (screenRun.current === run) setSpeechError(cause instanceof Error && cause.message !== 'Recording URI is missing' ? cause.message : 'صدای شما بررسی نشد. دوباره تلاش کنید.');
    } finally {
      if (screenRun.current === run) setEvaluatingSpeech(false);
    }
  };

  const selectListeningSentence = (index: number) => {
    if (recorderState.isRecording || evaluatingSpeech) return;
    setSentenceIndex(index);
    setSpeechResult(null);
    setSpeechError(null);
    if (stage === 2 || index === sentenceIndex) speak(lesson.sentences[index].en);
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
        if (recorderState.isRecording || evaluatingSpeech) { resolve(); return; }
        let settled = false;
        const done = () => { if (!settled) { settled = true; resolve(); } };
        setSentenceIndex(index);
        setSpeechResult(null);
        setSpeechError(null);
        setAudioNotice('');
        playResponsiveSpeech({
          text: lesson.sentences[index].en,
          locale: 'en-US',
          onDone: done,
          onError: () => {
            setAudioNotice('پخش صدا ممکن نشد. صدای دستگاه و اجازهٔ پخش مرورگر را بررسی کنید.');
            done();
          },
        });
      }),
      undefined,
      850,
      () => { void stopResponsiveSpeech(); },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, lesson.id, listenRun]);

  const restartListening = () => {
    if (recorderState.isRecording || evaluatingSpeech) return;
    void stopResponsiveSpeech();
    setSentenceIndex(0);
    setSpeechResult(null);
    setSpeechError(null);
    setListenRun(n => n + 1);
  };

  const next = async () => {
    if (!sessionReady || sessionError || completing.current || resettingRef.current) return;
    if (stage === 1 && sentenceIndex < chunkLastIndex) {
      setSentenceIndex((value) => value + 1);
      setRevealed(false);
      return;
    }
    // End of the current chunk of a long lesson: save the chunk and hand the win back right away.
    if (stage === 1 && chunks.chunked && chunks.end < lesson.sentences.length) {
      const nextDone = await markChunkDone(lesson.id, chunks.current).catch(() => doneChunks);
      setDoneChunks(nextDone);
      setChunkCelebration({ chunk: chunks.current, total: chunks.total, done: lesson.sentences.length, nextStart: chunks.end });
      return;
    }
    if (stage < stages.length - 1) {
      setStage((value) => { trackStageReached('en', lesson.id, value + 1); return value + 1; });
      setSentenceIndex(0);
      setRevealed(false);
      return;
    }
    if (saving) return;
    completing.current=true;
    setSaving(true);
    setCompletionError('');
    try {
    const nextLesson = nextLessonInOrder(SENTENCE_LESSONS, lesson.id);
    // Persist both the completed path and its final session before navigating.
    await completeSentenceLesson(lesson.id, nextLesson?.id);
      const weak = weakSpokenSentences(speakResult.current ? { ...speakResult.current, at: '' } : null);
      for (const sentenceId of weak) await addSentenceToReview(sentenceId, lesson.id).catch(() => undefined);
      const fallbackAssessmentTotal = englishEvidenceFor(lesson).length;
      const assessmentTotal = assessmentResult.current?.total ?? (evidencePassed ? fallbackAssessmentTotal : 0);
      const assessmentCorrect = assessmentResult.current?.correct ?? (evidencePassed ? fallbackAssessmentTotal : 0);
      if (assessmentTotal) {
        void saveLessonOutcome('en', lesson.id, { assessment: { correct: assessmentCorrect, total: assessmentTotal, at: new Date().toISOString() } });
      }

    await saveLessonSession(lesson.id, { stageVersion: LESSON_STAGE_VERSION, stage, sentenceIndex, revealed, evidencePassed, attempt: attempt.current, attemptEvidence });
    void stopResponsiveSpeech();
    const streak = await recordStudyDay();
    trackLessonCompleted('en', lesson.id);
    const rewards = await finishLessonRewards().catch(() => ({ medals: [], studiedDay: '' }));
      const dueReviews = await getDueReviewCards().then(cards => cards.length).catch(() => 0);
    setCelebration({
      stats: { sentences: lesson.sentences.length, practiceTotal: 0, practiceFirstTry: 0, practiceSeconds: 0, speakingAverage: speakResult.current?.average, ...(assessmentTotal ? { assessmentCorrect, assessmentTotal } : {}), streak: streak.count, streakExtendedToday: streak.extendedToday },
      next: () => { if (nextLesson) router.replace({ pathname: '/course/lesson', params: { id: nextLesson.id } } as never); else router.replace('/lang' as never); },
      dueReviews,
      review: () => router.replace('/review' as never),
      newAchievements: rewards.medals,
      levelFinished: (!nextLesson || nextLesson.levelId !== lesson.levelId) ? { readiness: bandReadinessForLevel(courseReadiness('en', auditLessonsFromEnglish(SENTENCE_LESSONS)), lesson.levelId)?.readiness, title: COURSE_LEVELS.find(item => item.id === lesson.levelId)?.title ?? '', lessons: SENTENCE_LESSONS.filter(item => item.levelId === lesson.levelId).length, onStart: () => router.replace({ pathname: '/learn/en/studio', params: { level: String(lesson.levelId), mode: 'warmup' } } as never) } : undefined,
    });
    } catch { setCompletionError('پایان درس ذخیره نشد؛ دوباره تلاش کنید.'); }
    finally { completing.current=false; setSaving(false); }
  };

  const goToPreviousStage = () => {
    if (!sessionReady || saving || sessionError || completing.current || resettingRef.current || stage < 2) return;
    cancelSpeakingAdvance();
    setMicReadyKey(null);
    void stopResponsiveSpeech();
    setStage(stage - 1);
    setSentenceIndex(0);
    setRevealed(false);
    setSpeechResult(null);
    setSpeechError(null);
  };

  const goToPreviousSentence = () => {
    if (!sessionReady || saving || !!sessionError || stage !== 1) return;
    setSentenceIndex(previousSentenceIndex(sentenceIndex));
    setRevealed(false);
    setSpeechResult(null);
    setSpeechError(null);
  };

  if (invalidLesson) return <View style={styles.root}><PageNavigation backFallback="/lang/library" /><Text style={styles.stageDesc}>درس پیدا نشد.</Text><Pressable accessibilityRole="button" onPress={()=>router.replace('/lang/library' as never)}><Text style={styles.stageTitle}>فهرست درس‌ها</Text></Pressable></View>;
  if (!sessionReady) return <View style={styles.root}><PageNavigation backFallback="/lang" /><Text style={styles.stageDesc}>{sessionError || 'در حال بازیابی جلسه…'}</Text>{!!sessionError && <Pressable accessibilityRole="button" onPress={() => setReload(value => value + 1)}><Text style={styles.stageTitle}>تلاش دوباره</Text></Pressable>}</View>;
  return (
    <View style={styles.root} onTouchStart={timer.interact}>
      {resetting && <Text accessibilityLiveRegion="polite" style={styles.stageDesc}>در حال ذخیرهٔ شروع مجدد…</Text>}
      <FitScrollView ref={lessonScrollRef} variant={stage === 6 ? 'classic' : 'default'} onLayout={event => setViewportHeight(event.nativeEvent.layout.height)} pointerEvents={resetting ? 'none' : 'auto'} style={styles.lessonScroll} contentContainerStyle={styles.lessonScrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
      <View onLayout={event => { const h = event.nativeEvent.layout.height; contentOffsetRef.current = h; setHeaderSpacer(Math.round(h)); }}>
      <CourseLessonHeader title={lesson.title} stage={stage} progress={progressPercent} steps={stages} colors={ENGLISH_LEVEL_GRADIENTS[courseLevel.id]} backFallback="/lang">
        {chunks.chunked ? <View style={styles.chunkBar}>
          <Text style={styles.chunkText}>بخش {toPersianDigits(chunks.current)} از {toPersianDigits(chunks.total)} · جملهٔ {toPersianDigits(sentenceIndex + 1)} تا {toPersianDigits(chunks.end)}</Text>
          <View style={styles.chunkTrack}>{Array.from({ length: chunks.total }).map((_, index) => <View key={index} style={[styles.chunkDot, doneChunks.includes(index + 1) && styles.chunkDotDone, index + 1 === chunks.current && styles.chunkDotNow]} />)}</View>
        </View> : null}
      </CourseLessonHeader>

      {!!(sessionError || timer.error) && <Text style={styles.speechError}>{sessionError || timer.error}</Text>}
      </View>
      <View style={styles.content} onLayout={event => setStageHeight(Math.round(event.nativeEvent.layout.height))}>
        {stage === 0 && (
          <View style={styles.centerStage}>
            <View style={styles.bigIcon}><Sparkles size={34} color={Colors.accent[400]} /></View>

            <Text style={styles.situation}>{lesson.situation}</Text>
            {lesson.levelId >= 3 ? <ReadingFirstBlock lessonId={lesson.id} lines={lesson.sentences.map((sentence, index) => ({ speaker: index % 2 ? 'You' : 'Partner', text: sentence.en, fa: sentence.fa }))} onSpeak={text => speak(text)} foreignStyle={styles.practiceForeign} accent={Colors.primary[500]} /> : null}
            {englishA1Scaffold(lesson.id) ? <EnglishA1ScaffoldCard key={lesson.id} lessonId={lesson.id} overviewFa={lesson.teachingFa ?? ''} onSpeak={text => speak(text)} /> : lesson.teachingFa ? <View style={styles.teachingCard}>
              <Text style={styles.teachingTitle}>چطور این درس را یاد بگیریم</Text>
              {lesson.teachingFa.split('\n').map(line => <Text key={line} style={styles.teachingLine}>{line}</Text>)}
            </View> : null}
            {lessonTopics && <View style={styles.promiseCard}>
              <Text style={styles.promiseTitle}>موضوع‌های این درس</Text>
              {lessonTopics.map(topic => <Text key={topic} style={styles.promiseText}>• {topic}</Text>)}
            </View>}
          </View>
        )}

        {stage === 1 && (
          <View style={styles.sentenceStage} onLayout={event => { stageOffsetRef.current = event.nativeEvent.layout.y; }}>
            <Text style={styles.counter}>{lessonUnit(lesson.id)} {toPersianDigits(sentenceIndex + 1)} از {toPersianDigits(lesson.sentences.length)}</Text>
            <CourseSentenceCard text={current.en} translation={current.fa} pronunciation={current.pronunciation} pattern={current.pattern} hideTranslation={lesson.levelId >= 3} resetKey={current.id} onSpeak={() => speak(current.en, ENGLISH_NORMAL_SPEECH_RATE)}>
              <SentenceGenderLabel language="en" text={current.en} />
            </CourseSentenceCard>
            <EnglishSpeechRateControls showNormal={false} onPlay={rate => speak(current.en, rate)} />
            {!!audioNotice && <Text accessibilityLiveRegion="polite" style={styles.speechError}>{audioNotice}</Text>}
            <SpeakCheck
              key={current.id}
              onSkip={skipSpeakingSentence}
              text={current.en}
              locale="en-US"
              accent={Colors.success[400]}
              autoStart={micReadyKey === `1:${current.id}`}
              onResult={result => {
                scheduleOnPass(result, () => { void next(); });
              }}
            />
          </View>
        )}

        {stage === 2 && (
          <View style={styles.centerStage}>
            <View style={styles.bigIcon}><Headphones size={34} color={Colors.primary[400]} /></View>
            <Text style={styles.stageTitle}>شنیدن جمله‌ها</Text>

            <View style={{ width: '100%' }} onLayout={event => { listenListOffsetRef.current = event.nativeEvent.layout.y; }}>
              <BlindListeningList
                items={lesson.sentences.map(sentence => ({ id: sentence.id, text: sentence.en, fa: sentence.fa }))}
                activeIndex={sentenceIndex}
                onSelect={selectListeningSentence}
                onRestart={restartListening}
                restartSignal={listenRun}
                onActiveItemY={yInList => scrollToContentY(listenListOffsetRef.current + yInList)}
                accent={Palette.primary}
                foreignStyle={styles.listenEnglish}
              />
            </View>
            <View style={styles.shadowTip}>
              <Headphones size={18} color={Colors.primary[400]} />
              <Text style={styles.shadowText}>جمله‌ها به‌ترتیب خودکار پخش می‌شوند؛ هر زمان خواستید «ادامه» را بزنید.</Text>
            </View>
            {lesson.c1Section && <EnglishC1Reading key={lesson.id} lessonId={lesson.id} />}
          </View>
        )}

        {stage === 3 && (
          <View style={styles.centerStage}>
            <View style={styles.bigIcon}><Mic2 size={34} color={Colors.success[400]} /></View>
            <Text style={styles.stageTitle}>سایه‌خوانی · Shadowing</Text>
            {showHint && <Text style={styles.stageDesc}>بشنوید، مکث کنید و با همان آهنگ تکرار کنید.</Text>}
            <View style={styles.speechPractice}>
              <Text style={styles.speechTitle}>جملهٔ انتخاب‌شده</Text>
              <Text style={styles.speechSentence}>{current.en}</Text>
              <EnglishSpeechRateControls onPlay={rate => speak(current.en, rate)} disabled={recorderState.isRecording || evaluatingSpeech} />
              {!!audioNotice && <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.speechError}>{audioNotice}</Text>}

              <SpeakCheck
                key={current.id}
                onSkip={skipSpeakingSentence}
                text={current.en}
                locale="en-US"
                accent={Colors.success[400]}
                autoStart={micReadyKey === `3:${current.id}`}
                onResult={result => {
                  if (sentenceIndex < lesson.sentences.length - 1) {
                    const nextIdx = sentenceIndex + 1;
                    scheduleOnPass(result, () => {
                      setSentenceIndex(nextIdx);
                      setSpeechResult(null);
                      setSpeechError(null);
                    });
                  }
                }}
              />
              {speechError ? <Text style={styles.speechError}>{speechError}</Text> : null}
            </View>
            <View style={styles.dots}>
              {lesson.sentences.map((sentence, index) => (
                <Pressable key={sentence.id} accessibilityRole="button" accessibilityLabel={`جمله ${index + 1}`} onPress={() => selectListeningSentence(index)} style={[styles.dot, index === sentenceIndex && styles.dotActive]} />
              ))}
            </View>
          </View>
        )}

        {stage === 4 && (
          <View style={styles.centerStage}>
            <View style={styles.bigIcon}><RotateCcw size={33} color={Colors.success[400]} /></View>
            <Text style={styles.stageTitle}>ساخت جمله</Text>
            {showHint && <Text style={styles.stageDesc}>{(lesson.levelId <= 0) ? 'جمله و الگویش را ببینید و واژه‌ها را به همان ترتیب بچینید.' : 'الگوی ساختار و واژه‌های کلیدی را ببینید و جمله را بسازید.'}</Text>}
            <EnglishSentenceBuilder
              sentence={current}
              guided={lesson.levelId <= 0}
              pattern={current.pattern || grammarPatterns[0]?.pattern || lessonTopics?.[0]}
              explanation={B2_GUIDANCE[lesson.id]?.[0] || c1Unit?.topics[0]?.[5]}
              lessonNote={lesson.teachingFa}
              levelId={lesson.levelId}
              sentenceIndex={sentenceIndex}
              sentenceCount={lesson.sentences.length}
              builtCount={Object.keys(builtSentences).length}
              onSpeak={text => speak(text)}
              onBuilt={markBuiltSentence}
              onNextSentence={sentenceIndex < lesson.sentences.length - 1 ? () => setSentenceIndex(sentenceIndex + 1) : undefined}
            />
            <View style={styles.dots}>
              {lesson.sentences.map((sentence, index) => (
                <Pressable key={sentence.id} accessibilityRole="button" accessibilityLabel={`جمله ${index + 1}`} onPress={() => setSentenceIndex(index)} style={[styles.dot, index === sentenceIndex && styles.dotActive]} />
              ))}
            </View>
          </View>
        )}

        {stage === 5 && (
          <View style={styles.centerStage}>
            <View style={styles.bigIcon}><Sparkles size={34} color={Colors.warning[400]} /></View>
            <Text style={styles.stageTitle}>واژگان از دل جمله‌ها</Text>
            {showHint && <Text style={styles.stageDesc}>هر واژه را با معنی و جمله‌اش مرور کنید.</Text>}
            <View style={styles.vocabList} onLayout={event => { vocabListOffsetRef.current = event.nativeEvent.layout.y; }}>
              {vocabulary.map((item, vocabIndex) => (
                <View key={item.word} onLayout={event => { vocabCardYsRef.current[vocabIndex] = event.nativeEvent.layout.y; }} style={styles.vocabCard}>
                  <View style={styles.vocabTop}>
                    <Text style={styles.vocabWord}>{item.word}</Text>
                    <Text style={styles.vocabMeaning}>{item.meaning}</Text>
                  </View>
                  <Text style={styles.vocabExample}>{item.exampleEn}</Text>
                  <Text keepColor style={styles.bubbleFa}>{item.exampleFa}</Text>
                  <Pressable accessibilityRole="button" accessibilityLabel={`شنیدن مثال: ${item.exampleEn}`} style={styles.bubbleSound} onPress={() => speakForTarget(item.exampleEn, ENGLISH_NORMAL_SPEECH_RATE, `5:${vocabIndex}:${item.word}`)}><Volume2 size={16} color={Palette.primary} /></Pressable>
                  <SpeakCheck
                    compact
                    text={item.word}
                    locale="en-US"
                    accent={Colors.success[400]}
                    autoStart={micReadyKey === `5:${vocabIndex}:${item.word}`}
                    onSkip={() => {
                      cancelSpeakingAdvance();
                      setMicReadyKey('');
                      if (vocabIndex < vocabulary.length - 1) {
                        const nextVocab = vocabulary[vocabIndex + 1];
                        scrollToContentY(vocabListOffsetRef.current + (vocabCardYsRef.current[vocabIndex + 1] ?? 0));
                        speakForTarget(nextVocab.word, ENGLISH_NORMAL_SPEECH_RATE, `5:${vocabIndex + 1}:${nextVocab.word}`);
                      } else { void next(); }
                    }}
                    onResult={result => {
                      if (vocabIndex < vocabulary.length - 1) {
                        const nextVocab = vocabulary[vocabIndex + 1];
                        scheduleOnPass(result, () => {
                          scrollToContentY(vocabListOffsetRef.current + (vocabCardYsRef.current[vocabIndex + 1] ?? 0));
                          speakForTarget(nextVocab.word, ENGLISH_NORMAL_SPEECH_RATE, `5:${vocabIndex + 1}:${nextVocab.word}`);
                        });
                      }
                    }}
                  />
                </View>
              ))}
            </View>
          </View>
        )}

        {stage === 6 && (
          <View style={styles.grammarStage}>
            <GrammarStageHeader title="دستور در کاربرد" description={showHint ? (lesson.b2Section || lesson.c1Section) ? 'نکته‌ها را بخوانید و الگوها را مرور کنید.' : 'الگوی هر جمله را ببینید و مثالش را بشنوید.' : undefined} />
            <LessonGenderCard language="en" lesson={lesson} speak={speak} />
            {B2_GUIDANCE[lesson.id]?.map((note, index) => <GrammarNoteCard key={`${lesson.id}-guide-${index}`} title={lessonTopics?.[index] ?? ''} text={note} />)}
            {c1Unit?.topics.map((topic, index) => <GrammarNoteCard key={`${lesson.id}-c1-guide-${index}`} title={topic[0]} text={topic[5]} />)}
            {englishA1Scaffold(lesson.id) ? <EnglishA1ScaffoldCard key={`${lesson.id}-grammar`} lessonId={lesson.id} overviewFa={lesson.teachingFa ?? ''} onSpeak={text => speak(text)} /> : grammarPatterns.length ? grammarPatterns.map((item, index) => (
              <GrammarPatternCard key={item.sentenceId} index={index + 1} pattern={item.pattern} example={item.exampleEn} translation={item.exampleFa} onSpeak={() => speak(item.exampleEn)} />
            )) : null}
            {lesson.c1Section && lessonTopics && <EnglishB2TopicPractice key={lesson.id} lessonId={lesson.id} topics={lessonTopics} practice={C1_TOPIC_PRACTICE[lesson.id]} />}
            {lesson.c1Section && <EnglishB2TopicPractice key={`${lesson.id}-application`} lessonId={lesson.id} topics={['تحلیل موقعیت']} practice={C1_APPLICATION_PRACTICE[lesson.id]} heading="کاربرد در موقعیت تازه · اختیاری" description="با توجه به موقعیت تازه بهترین پاسخ را انتخاب کنید؛ این تمرین شرط پایان درس نیست." />}
            {lesson.c1Section && <EnglishB2TopicPractice key={`${lesson.id}-application-extra`} lessonId={lesson.id} topics={['سنجش کاربرد در بافت جدید']} practice={C1_ADDITIONAL_APPLICATION[lesson.id]} heading="سنجش کاربردی تکمیلی · اختیاری" description="به موقعیت تازه پاسخ دهید. نتیجه با بازخورد ثبت می‌شود؛ برای حفظ پیشرفت قبلی شرط تازه‌ای برای پایان درس ایجاد نمی‌کند." />}
            {lesson.b2Section && lessonTopics && <EnglishB2TopicPractice key={lesson.id} lessonId={lesson.id} topics={lessonTopics} />}
          </View>
        )}

        {(stage === 7 || stage === 8) && (
          <View style={styles.centerStage}>
                        {(() => { const finalSections: FinalSection[] = [
            { id: 'speak', title: 'آزمون گفتاری', subtitle: `${toPersianDigits(lesson.sentences.length)} جمله؛ هر کدام را بلند بگو و امتیاز بگیر.`, render: () => <><SpeakDrill key={`${lesson.id}-drill`} items={lesson.sentences.map(sentence => ({ id: sentence.id, text: sentence.en, fa: sentence.fa }))} locale="en-US" accent={Colors.success[400]} onSpeak={(text, onDone) => speak(text, undefined, onDone)} onFinish={result => { speakResult.current = result; void saveLessonOutcome('en', lesson.id, { speaking: { ...result, at: new Date().toISOString() } }); }} /></> },
              { id: 'checks', title: 'سنجش کوتاه', subtitle: 'چند سؤال کوتاه برای مرور همین درس.', render: () => <>
            {evidencePassed
              ? <Text style={styles.stageDesc}>همهٔ {toPersianDigits(englishEvidenceFor(lesson).length)} سنجشِ این درس با پاسخ درست ثبت شد ✓</Text>
              : <EnglishLessonEvidence key={`${lesson.id}-${attempt.current?.id ?? 'legacy'}`} lesson={lesson} attemptEvidence={attemptEvidence} onAttemptResult={(taskId, correct) => { if (!resettingRef.current) setAttemptEvidence(previous => previous ? { ...previous, [taskId]: correct } : previous); }} onProgress={(correct, total) => { if (!resettingRef.current) assessmentResult.current = { correct, total }; }} onPassed={() => { if (!resettingRef.current) setEvidencePassed(true); }} />}
              </> },
            ]; return <>{stage === 7 ? <LessonFinalHub only="checks" sections={finalSections} /> : null}{stage === 8 ? <LessonFinalHub only="speak" sections={finalSections} /> : null}</>; })()}
          </View>
        )}
        {(stage === 2 || stage === 8) ? englishA1Skills(lesson.id).filter(task => task.kind === (stage === 2 ? 'listening' : 'reading')).map(task => task.kind === 'listening' && isEnglishA1Core(lesson.id)
          ? <EnglishA1ListeningTransfer key={`${lesson.id}-${task.kind}`} lessonId={lesson.id} task={task} />
          : <StarterA1Skill key={`${lesson.id}-${task.kind}`} task={task} headingFa={task.kind === 'reading' ? 'تمرین اختیاری · کاربرد در اطلاعات تازه' : undefined} onSpeak={(text, rate) => speak(text, rate)} />) : null}
        {stage === 8 && isEnglishA1Core(lesson.id) && <Text style={styles.stageDesc}>این تکلیف با اطلاعات تازه تمرین می‌شود؛ پیش‌نویس تکلیف قبلی جدا حفظ شده است. معیارهای زیر برای خودسنجی‌اند؛ رسیدن به تعداد واژه، درست‌بودن پاسخ را ثابت نمی‌کند.</Text>}
        {stage === 8 && lesson.levelId >= 1 ? <ProductionTask
          key={`${lesson.id}-production`}
          source={lesson}
          explicit={englishA1Production(lesson.id) ?? B2_PRODUCTION[lesson.id]}
          levelLabel={englishA1ProductionLabel(lesson.id)}
          titleFa={isEnglishA1Core(lesson.id) ? 'کاربرد و تولید کوتاه' : undefined}
          contentRevision={englishA1ProductionRevision(lesson.id)}
          examples={lesson.sentences.map(sentence => ({ text: sentence.en, fa: sentence.fa }))}
          onSpeak={text => speak(text)}
          foreignStyle={styles.practiceForeign}
          accent={Palette.primary}
        /> : null}
        {stage === 8 && lesson.levelId >= 4 ? <EnglishB2Scenario key={`${lesson.id}-scenario`} lessonId={lesson.id} speak={speak} scenario={C1_SCENARIOS[lesson.id]} /> : null}
        {stage === 8 && lesson.levelId >= 5 ? <EnglishC1ExtendedModel key={`${lesson.id}-extended-model`} lessonId={lesson.id} speak={speak} /> : null}
        {stage === 9 && isEnglishA1Core(lesson.id) && <EnglishA1Interaction key={`${lesson.id}-interaction`} lessonId={lesson.id} onSpeak={(text, rate) => speak(text, rate)} />}
        {stage === 0 && isEnglishA1Core(lesson.id) && <EnglishA1SupportLinks lessonId={lesson.id} onOpen={unit => router.push({ pathname: '/lang/a1-support', params: { unit } } as never)} />}
        {stage === 9 && <LessonDialogueRoom
          key={lesson.id}
          language="en"
          lessonId={lesson.id}
          lessonTitle={lesson.title}
          levelId={lesson.levelId}
          situation={lesson.situation}
          contentRevision={isEnglishA1Core(lesson.id) ? ENGLISH_A1_ROOM_REVISION : lesson.levelId === 0 ? practicalRoomRevision(lesson.id) : undefined}
          pairs={englishLessonRoomPairs(lesson)}
          locale="en-US"
          onSpeak={(text, onDone) => playResponsiveSpeech({ text, locale: 'en-US', onDone, onError: onDone })}
          onSpeakOperator={(text, onDone) => speakOperator(text, 'en-US', 'en', onDone)}
          onSpeakSlow={(text, onDone) => playResponsiveSpeech({ text, locale: 'en-US', rate: ENGLISH_SLOW_SPEECH_RATE, onDone, onError: onDone })}
        />}
        {!!completionError && <Text style={styles.stageDesc}>{completionError}</Text>}
      </View>
        <View style={{ height: bottomSpacer }} />
      </FitScrollView>

      <CourseLessonFooter disabled={saving || !!sessionError || resetting} previousLabel={stage >= 2 ? 'مرحلهٔ قبل' : stage === 1 ? 'جملهٔ قبلی' : undefined} previousDisabled={stage === 1 && sentenceIndex === 0} onPrevious={stage === 1 ? goToPreviousSentence : goToPreviousStage} onNext={() => void next()} nextLabel={stage === stages.length - 1 ? 'پایان درس' : stage === 1 && sentenceIndex < lesson.sentences.length - 1 ? 'جمله بعدی' : 'ادامه'} last={stage === stages.length - 1}>
        {isEnglishA1Core(lesson.id) && stage === stages.length - 1 && <Text style={styles.stageDesc}>پایان درس، ثبت طی‌کردن مسیر است؛ قبولی سنجش و خودسنجیِ تولید، جدا از آن هستند و گواهی تسلط A1 نیستند.</Text>}
      </CourseLessonFooter>
      {chunkCelebration ? (
        <View style={styles.chunkOverlay}>
          <View style={styles.chunkCard}>
            <Text style={styles.chunkTitle}>بخش {toPersianDigits(chunkCelebration.chunk)} از {toPersianDigits(chunkCelebration.total)} تمام شد</Text>
            <Text style={styles.chunkBody}>یک برد واقعی گرفتی. اگر وقت داری بخش بعدی را ادامه بده؛ اگر نه، همین‌جا بمان و فردا از بخش بعد شروع کن.</Text>
            <Pressable accessibilityRole="button" style={styles.chunkPrimary} onPress={() => { setChunkCelebration(null); setSentenceIndex(chunkCelebration.nextStart); }}>
              <Text style={styles.chunkPrimaryText}>ادامهٔ بخش بعدی</Text>
            </Pressable>
            <Pressable accessibilityRole="button" style={styles.chunkSecondary} onPress={() => { setChunkCelebration(null); void markChunkDone(lesson.id, chunkCelebration.chunk).then(setDoneChunks).catch(() => undefined); router.replace('/lang' as never); }}>
              <Text style={styles.chunkSecondaryText}>ذخیره و بازگشت به خانه</Text>
            </Pressable>
          </View>
        </View>
      ) : null}
      <LessonCelebration onRestart={async () => { const target = await prepareLessonRestart('/course/lesson', lesson.id); router.replace(target as never); }} visible={!!celebration} lessonTitle={lesson.title} stats={celebration?.stats ?? { sentences: 0, practiceTotal: 0, practiceFirstTry: 0, practiceSeconds: 0, streak: 0, streakExtendedToday: false }} hasNextLesson={!!nextLessonInOrder(SENTENCE_LESSONS, lesson.id)} onContinue={() => { const go = celebration?.next; setCelebration(null); go?.(); }} dueReviews={celebration?.dueReviews ?? 0} onReview={() => { const go = celebration?.review; setCelebration(null); go?.(); }} newAchievements={celebration?.newAchievements}
      levelFinished={celebration?.levelFinished ? { ...celebration.levelFinished, onStart: celebration.levelFinished.onStart ? () => { const go = celebration.levelFinished!.onStart!; setCelebration(null); go(); } : undefined } : undefined} />
    </View>
  );
}

/** Replay the current sentence at an explicit speed on every tap. */
function EnglishSpeechRateControls({ onPlay, disabled = false, showNormal = true }: { onPlay: (rate: number) => void; disabled?: boolean; showNormal?: boolean }) {
  return (
    <View style={styles.replayRow}>
      <Pressable accessibilityRole="button" accessibilityLabel="پخش آهستهٔ جملهٔ انگلیسی" accessibilityHint="جملهٔ فعلی را با سرعت آهسته پخش می‌کند." accessibilityState={{ disabled }} disabled={disabled} style={[styles.replayButton, disabled && styles.replayDisabled]} onPress={() => onPlay(ENGLISH_SLOW_SPEECH_RATE)}>
        <Volume2 size={18} color={Palette.primary} /><Text style={styles.replayText}>آهسته</Text>
      </Pressable>
      {showNormal ? <Pressable accessibilityRole="button" accessibilityLabel="پخش معمولی جملهٔ انگلیسی" accessibilityHint="جملهٔ فعلی را با سرعت معمولی پخش می‌کند." accessibilityState={{ disabled }} disabled={disabled} style={[styles.replayButton, disabled && styles.replayDisabled]} onPress={() => onPlay(ENGLISH_NORMAL_SPEECH_RATE)}>
        <Volume2 size={18} color={Palette.primary} /><Text style={styles.replayText}>معمولی</Text>
      </Pressable> : null}
      <Pressable accessibilityRole="button" accessibilityLabel="پخش با سرعت طبیعی" accessibilityHint="جملهٔ فعلی را با سرعت گفتار طبیعی پخش می‌کند." accessibilityState={{ disabled }} disabled={disabled} style={styles.replayButton} onPress={() => onPlay(ENGLISH_NATURAL_SPEECH_RATE)}>
        <Volume2 size={18} color={Palette.primary} /><Text style={styles.replayText}>طبیعی</Text>
      </Pressable>
    </View>
  );
}
