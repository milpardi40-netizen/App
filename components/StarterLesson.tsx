import {spanishLessonRoomPairs, spanishA1Production, spanishA1Skills} from '@/lib/languages/spanishA1Practice';
import {isSpanishA1Core, SPANISH_A1_ROOM_REVISION, SPANISH_A1_ASSESSMENT_REVISION, spanishA1SentenceRevision} from '@/lib/languages/spanishA1Scope';
import {frenchLessonRoomPairs, frenchA1Production, frenchA1Skills} from '@/lib/languages/frenchA1Practice';
import {isFrenchA1Core, FRENCH_A1_ROOM_REVISION, FRENCH_A1_ASSESSMENT_REVISION, frenchA1SentenceRevision} from '@/lib/languages/frenchA1Scope';
import {germanLessonRoomPairs, germanA1Production, germanA1Skills} from '@/lib/languages/germanA1Practice';
import {isGermanA1Core, GERMAN_A1_ROOM_REVISION, GERMAN_A1_ASSESSMENT_REVISION, germanA1SentenceRevision} from '@/lib/languages/germanA1Scope';
import { lessonDialoguePairs } from '@/lib/lessonDialoguePairs';
import { isEuropeanStarter, type EuropeanLanguageId } from '@/lib/languages/newLanguageIds';
import type { AudioLanguage } from '@/lib/content/readiness';
import { speakOperator } from '@/lib/operatorSpeech';
import { expandedChoiceChecks } from '@/lib/lessonAssessment';
import { practicalRoomRevision } from '@/lib/languages/preA1Practical/balanceRevision';
import { prepareLessonRestart } from '@/lib/lessonRestart';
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
import * as Speech from '@/lib/courseSpeech';
import { ArrowRight, Check, ChevronLeft, Headphones, Mic2, RefreshCw, RotateCcw, Sparkles, Volume2 } from 'lucide-react-native';
import { EnglishPalette as Palette } from '@/components/EnglishSupplementTask';
import { ENGLISH_LEVEL_GRADIENTS } from '@/components/EnglishUI';
import LanguageSentenceBuilder from '@/components/LanguageSentenceBuilder';
import { StarterWordChoice } from '@/components/StarterWordChoice';
import StarterExtraPractice from '@/components/StarterExtraPractice';
import StarterWritingPractice from '@/components/StarterWritingPractice';
import StarterA1Skill from '@/components/StarterA1Skill';
import SpeakCheck from '@/components/SpeakCheck';
import { PersianBridgeCard, RuleCard } from '@/components/PersianBridgeCard';
import { isStarterBridgeLanguage, starterBridgeFor, starterBridgeRulesForLesson } from '@/lib/languages/starterPersianBridge';
import SpeakDrill, { type SpeakDrillResult } from '@/components/SpeakDrill';
import { saveLessonOutcome, weakSpokenSentences } from '@/lib/lessonOutcomes';
import { autoRead } from '@/lib/autoRead';
import { useSpeakAutoAdvance } from '@/lib/useSpeakAutoAdvance';
import ReadingFirstBlock from '@/components/ReadingFirstBlock';
import ProductionTask from '@/components/ProductionTask';
import RevealText from '@/components/RevealText';
import {b1Production} from '@/lib/languages/b1Production';
import { A1_SKILLS } from '@/lib/languages/a1Skills';
import { A2_FIRST_SKILLS } from '@/lib/languages/a2FirstLessons';
import { a2UnitSkills } from '@/lib/languages/a2Units';
import { a2ExpansionSkills } from '@/lib/languages/a2Expansion';
import { b1UnitSkills, b1GrammarPatterns } from '@/lib/languages/b1Units';
import { b2UnitSkills, b2GrammarPatterns } from '@/lib/languages/b2Units';
import {b2Production} from '@/lib/languages/b2Production';
import { a2GrammarPatterns } from '@/lib/languages/a2Grammar';
import { starterDisplayChecks, starterDisplayDialogue, starterDisplayPronunciation, starterTeachingNote } from '@/lib/languages/starterEditorial';
import type { StarterCourse, StarterLesson } from '@/lib/languages/newCourses';
import { auditLessonsFromEnglish, auditLessonsFromLearning, courseReadiness, } from '@/lib/content/courseAudit';
import { bandReadinessForLevel } from '@/lib/content/readiness';

import { ENGLISH_ENGINE_STEPS } from '@/lib/englishLearningEngine';
type StarterCourseLesson = StarterLesson;
import type { StarterLessonSession } from '@/lib/languages/starterSessions';
import { toPersianDigits as fa } from '@/lib/format';
import { playStarterSpeech, stopStarterSpeech, warmStarterSpeech } from '@/lib/starterSpeech';
import { ensureRecordedAudio } from '@/lib/content/coreAudio';
import type { CourseLanguage } from '@/lib/content/readiness';
import { narrationRate, type NarrationPace } from '@/lib/narration';
import { Typography } from '@/lib/theme';
import { shuffleChecks } from '@/lib/shuffleChecks';
import LessonFinalHub, { type FinalSection } from '@/components/LessonFinalHub';
import BlindListeningList from '@/components/BlindListeningList';
import LessonCelebration, { type CelebrationStats } from '@/components/LessonCelebration';
import { lessonPlaceInLevel } from '@/lib/levelReviewPlan';
import LessonDialogueRoom from '@/components/LessonDialogueRoom';
import { finishLessonRewards } from '@/lib/lessonRewards';
import { trackLessonCompleted, trackLessonStarted, trackStageReached } from '@/lib/analyticsSession';
import { recordStudyDay } from '@/lib/studyStreak';
import { nextLessonInOrder, previousSentenceIndex } from '@/lib/englishLessonNavigation';

const foundationStageNames: Record<number, { labelFa: string; labelEn: string }> = {
  0: {labelFa:'آشنایی', labelEn:'Introduction'},
  1: {labelFa:'نمونه‌های اصلی', labelEn:'Core Items'},
  2: {labelFa:'شنیدن', labelEn:'Listening'},
  3: {labelFa:'تکرار', labelEn:'Repeat'},
  4: {labelFa:'انتخاب معنی', labelEn:'Word Choice'},
  5: {labelFa:'واژگان', labelEn:'Vocabulary'},
  6: {labelFa:'نکتهٔ آموزشی', labelEn:'Learning Note'},
  7: {labelFa:'سنجش کوتاه', labelEn:'Short Assessment'},
  8: {labelFa:'آزمون گفتاری', labelEn:'Speaking Check'},
  9: {labelFa:'اتاق گفت‌وگو', labelEn:'Dialogue Room'},
};

/** سرعت‌ها از قرارداد مشترک روایت می‌آیند تا درس، سطح و واژه‌ها یک صدای واحد داشته باشند. */

export default function StarterLessonView({ course, lesson, fromStart }: { course: StarterCourse; lesson: StarterCourseLesson; fromStart?: 'listen' | 'restart' }) {
  const {lessons, levels, progress: courseProgress} = course;
  const pace = (name: NarrationPace) => narrationRate(course.locale, name);
  // Start the phone's engine (and its voice list) while the lesson paints: the first sentence plays
  // as fast as the ones after it.
  useEffect(() => {
    warmStarterSpeech(course.locale);
    void ensureRecordedAudio(course.locale.split('-')[0].toLowerCase() as CourseLanguage);
  }, [course.locale]);
  const foundation = !!lesson.learningMode;
  const a1 = lesson.levelId === 1 || lesson.levelId === 2 || lesson.levelId === 3 || lesson.levelId === 4;
  const unit = lesson.learningMode === 'chunks' ? 'عبارت' : foundation ? 'واژه' : 'جمله';
  const unitPlural = lesson.learningMode === 'chunks' ? 'عبارت‌ها' : foundation ? 'واژه‌ها' : 'جمله‌ها';
  // The nine saved stage indexes stay identical to the existing lessons.
  const stages = foundation ? ENGLISH_ENGINE_STEPS.map((item, index) => ({...item, ...foundationStageNames[index]})) : ENGLISH_ENGINE_STEPS;
  const {loadStarterLessonSessionWithPresence, saveStarterLessonSession, resetStarterLessonSession, clearStarterLessonSession} = course.sessions;
  const router = useRouter();
  const { levelReplay } = useLocalSearchParams<{ levelReplay?: string }>();
  const courseLevel = levels.find(item => item.id === lesson.levelId) ?? levels[0];
  const [stage, setStage] = useState(0);
  const [sentenceIndex, setSentenceIndex] = useState(0);

  // Keep the active stage fully visible: when the stage or sentence changes,
  // scroll so the stage block (card + its buttons) starts near the top and is
  // never left half-hidden behind the footer.
  const lessonScrollRef = useRef<ScrollView>(null);
  const showHint = useFirstTimeHint(`starter:${stage}`);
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
  const restartPromise = useRef<Promise<StarterLessonSession> | null>(null);
  const saveGeneration = useRef(0);
  const current = lesson.sentences[sentenceIndex];
  const bridgeLanguage = isStarterBridgeLanguage(course.id) ? course.id : null;
  const bridgeRules = useMemo(() => bridgeLanguage ? starterBridgeRulesForLesson(bridgeLanguage, lesson.sentences) : [], [bridgeLanguage, lesson.sentences]);
  const checks = useMemo(() => shuffleChecks(lesson.id, expandedChoiceChecks({ ...lesson, checks: starterDisplayChecks(lesson) })), [lesson]);
  const speakResult = useRef<SpeakDrillResult | null>(null);
  const [celebration, setCelebration] = useState<{ stats: CelebrationStats; next: (() => void); dueReviews: number; review: () => void; levelFinished?: { title: string; lessons: number; onStart?: () => void; readiness?: number };
    newAchievements?: ReadonlyArray<{ id: string; title: string; description: string }> } | null>(null);
  const teachingNote = starterTeachingNote(lesson);
  const allChecksPassed = checks.every((question, index) => answers[String(index)] === question.correctIndex);
  const progressPercent = Math.round(((stage + 1) / stages.length) * 100);
  const europeanId: EuropeanLanguageId | null = isEuropeanStarter(course.id) ? course.id : null;
  const vocabulary = useMemo(() => {
    const byWord = new Map<string, { word: LearningLessonVocabulary; sentence: StarterCourseLesson['sentences'][number] }>();
    lesson.sentences.forEach(sentence => sentence.vocabulary.forEach(word => {
      if (!byWord.has(word.word)) byWord.set(word.word, { word, sentence });
    }));
    return [...byWord.values()];
  }, [lesson]);
  // The A2–C1 skill tables only exist for German/French/Spanish; the Iraqi starter shows the core lesson flow only.
  const skills = !europeanId ? [] : spanishA1Skills(lesson.id) ?? frenchA1Skills(lesson.id) ?? germanA1Skills(lesson.id) ?? (lesson.id === `${course.id}-a2-present` ? A2_FIRST_SKILLS[europeanId] : lesson.levelId === 2 ? (a2UnitSkills(europeanId)[lesson.id] ?? a2ExpansionSkills(europeanId)[lesson.id] ?? []) : lesson.levelId === 3 ? (b1UnitSkills(europeanId)[lesson.id] ?? []) : lesson.levelId === 4 ? (b2UnitSkills(europeanId)[lesson.id] ?? []) : A1_SKILLS[lesson.id] ?? []);
  const listeningTask = skills.find(task => task.kind === 'listening');
  const readingTask = skills.find(task => task.kind === 'reading');
  const a2Patterns = !europeanId ? [] : lesson.levelId === 2 ? a2GrammarPatterns(europeanId, lesson.id) : lesson.levelId === 3 ? b1GrammarPatterns(europeanId, lesson.id) : lesson.levelId === 4 ? b2GrammarPatterns(europeanId, lesson.id) : [];
  const matchedPatternEntry = a2Patterns.find(pattern => pattern.example === sentenceIndex + 1) ?? a2Patterns[0];
  const currentPattern = matchedPatternEntry?.form ?? current.pattern ?? lesson.sentences.find(s => s.pattern)?.pattern;
  const currentPatternExplanation = matchedPatternEntry?.explanationFa;
  const grammarPatterns = lesson.sentences.flatMap(sentence => sentence.pattern ? [{ sentence, pattern: sentence.pattern }] : []);
  const [builtSentences, setBuiltSentences] = useState<Record<string, boolean>>({});
  const markBuiltSentence = useCallback((sentenceId: string) => {
    setBuiltSentences(prev => (prev[sentenceId] ? prev : { ...prev, [sentenceId]: true }));
  }, []);
  useEffect(() => { setBuiltSentences({}); }, [lesson.id]);

  // Warm up the device speech engine so the first target sentence is not delayed.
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
    if (restarting || replayingLevel) void stopStarterSpeech();
    // A restart is a queued, durable write, not a temporary replay or an autosave side effect.
    const session = restarting
      ? (restartPromise.current ??= resetStarterLessonSession(lesson.id)).then(saved => ({ session: saved, hasSavedSession: true }))
      : loadStarterLessonSessionWithPresence(lesson.id);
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
      trackLessonStarted(course.id, lesson.id);
    }).catch(() => {
      if (!alive) return;
      restartPending.current = false;
      if (restarting) restartPromise.current = null;
      setSessionError(restarting
        ? 'شروع مجدد ذخیره نشد؛ دوباره تلاش کنید.'
        : 'جلسهٔ قبلی خوانده نشد؛ برای حفظ اطلاعات، ذخیره متوقف است. دوباره تلاش کنید.');
    });
    return () => { alive = false; saveGeneration.current += 1; void stopStarterSpeech(); };
  }, [lesson.id, lesson.sentences.length, loadingRetry]);

  useEffect(() => {
    if (!sessionReady || completing.current || restartPending.current || restartRequested.current || preserveExistingSession.current) return;
    const generation = saveGeneration.current;
    const nextSession: StarterLessonSession = { ...(isGermanA1Core(lesson.id) ? {sampleRevision:germanA1SentenceRevision(lesson.id),checksRevision:GERMAN_A1_ASSESSMENT_REVISION} : isFrenchA1Core(lesson.id) ? {sampleRevision:frenchA1SentenceRevision(lesson.id),checksRevision:FRENCH_A1_ASSESSMENT_REVISION} : isSpanishA1Core(lesson.id) ? {sampleRevision:spanishA1SentenceRevision(lesson.id),checksRevision:SPANISH_A1_ASSESSMENT_REVISION} : {}), stageVersion: LESSON_STAGE_VERSION, stage, sentenceIndex, revealed, answers, showCheckAnswers };
    void saveStarterLessonSession(lesson.id, nextSession)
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
    void playStarterSpeech(
      course.locale,
      text,
      rate,
      () => {
        setSpeechError('پخش صدا ممکن نشد؛ موتور گفتار و بستهٔ صوتی این زبان را در تنظیمات دستگاه بررسی کنید.');
        armMic();
      },
      () => setSpeechError('صدای منطقه‌ای تأیید نشد؛ تلفظ ممکن است با لهجهٔ انتخاب‌شده متفاوت باشد. تنظیمات گفتار دستگاه را بررسی کنید.'),
      armMic,
    );
  }, [course.locale, clearNarratorFallback]);

  const speak = useCallback((text: string, rate = narrationRate(course.locale, 'normal'), onDone?: () => void) => {
    setSpeechError('');
    if (!onDone && activeMicTargetRef.current) {
      speakForTarget(text, rate, activeMicTargetRef.current);
      return;
    }
    void playStarterSpeech(
      course.locale,
      text,
      rate,
      () => {
        setSpeechError('پخش صدا ممکن نشد؛ موتور گفتار و بستهٔ صوتی این زبان را در تنظیمات دستگاه بررسی کنید.');
        onDone?.();
      },
      () => setSpeechError('صدای منطقه‌ای تأیید نشد؛ تلفظ ممکن است با لهجهٔ انتخاب‌شده متفاوت باشد. تنظیمات گفتار دستگاه را بررسی کنید.'),
      onDone,
    );
  }, [course.locale, speakForTarget]);


  const firstVocabWord = vocabulary[0]?.word.word ?? '';

  // Read the visible main sentence on entry, resume, and each sentence change (stage 1 & shadowing stage 3).
  useEffect(() => {
    if (!sessionReady || !current) return;
    if (stage === 1 || stage === 3) {
      speakForTarget(current.text, stage === 3 ? pace('slow') : pace('normal'), `${stage}:${current.id}`);
      return;
    }
    if (stage === 5 && firstVocabWord) {
      speakForTarget(firstVocabWord, pace('normal'), `5:0:${firstVocabWord}`);
      return;
    }
    clearNarratorFallback();
    narratorTokenRef.current += 1;
    setMicReadyKey(null);
  }, [lesson.id, sessionReady, stage, sentenceIndex, current?.id, current?.text, firstVocabWord, speakForTarget, clearNarratorFallback]);

  const startCurrentLessonFromBeginning = () => {
    if (saving || completing.current || restartPending.current) return;
    // Block stale autosaves synchronously before queuing the reset.
    restartRequested.current = true;
    restartPending.current = true;
    saveGeneration.current += 1;
    void stopStarterSpeech();
    // Queue immediately even if the screen is left before React runs the next effect.
    restartPromise.current = resetStarterLessonSession(lesson.id);
    void restartPromise.current.catch(() => undefined);
    setSessionReady(false);
    setSessionError('');
    setLoadingRetry(value => value + 1);
  };
  const selectSentence = (index: number, rate = narrationRate(course.locale, 'listen')) => {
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
  const { scheduleOnPass, cancel: cancelSpeakingAdvance } = useSpeakAutoAdvance(`${course.id}:${lesson.id}:${stage}:${sentenceIndex}`);
  const skipSpeakingSentence = () => {
    cancelSpeakingAdvance();
    setMicReadyKey('');
    const last = lesson.sentences.length - 1;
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
        void playStarterSpeech(
          course.locale,
          lesson.sentences[index].text,
          pace('listen'),
          () => { setSpeechError('پخش صدا ممکن نشد؛ موتور گفتار و بستهٔ صوتی این زبان را در تنظیمات دستگاه بررسی کنید.'); done(); },
          () => setSpeechError('صدای منطقه‌ای تأیید نشد؛ تلفظ ممکن است با لهجهٔ انتخاب‌شده متفاوت باشد. تنظیمات گفتار دستگاه را بررسی کنید.'),
          done,
        ).catch(done);
      }),
      undefined,
      850,
      () => { void stopStarterSpeech(); },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, lesson.id, listenRun]);

  const restartListening = () => {
    void stopStarterSpeech();
    setSentenceIndex(0);
    setRevealed(false);
    setSpeechError('');
    setListenRun(n => n + 1);
  };

  const goToPreviousStage = () => {
    if (!sessionReady || saving || sessionError || completing.current || stage < 2) return;
    cancelSpeakingAdvance();
    setMicReadyKey(null);
    void stopStarterSpeech();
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
    if (stage === 1 && sentenceIndex < lesson.sentences.length - 1) {
      const nextIndex = sentenceIndex + 1;
      setSentenceIndex(nextIndex);
      setRevealed(false);
      return;
    }
    if (stage < stages.length - 1) {
      const nextStage = stage + 1;
      trackStageReached(course.id, lesson.id, nextStage);
      setStage(nextStage);
      setSentenceIndex(0);
      setRevealed(false);
      // Main sentences are spoken by the effect; stop audio when leaving speaking/vocab stages.
      if (nextStage !== 1 && nextStage !== 3 && nextStage !== 5) void stopStarterSpeech();
      return;
    }

    void stopStarterSpeech();
    completing.current = true;
    setSaving(true);
    try {
      const nextLesson = nextLessonInOrder(lessons, lesson.id);
      const progress = await courseProgress.getCourseProgress();
      const currentProgressIndex = lessons.findIndex(item => item.id === progress.currentLessonId);
      const nextIndex = nextLesson ? lessons.findIndex(item => item.id === nextLesson.id) : -1;
      const progressTarget = currentProgressIndex > nextIndex ? progress.currentLessonId : nextLesson?.id;
      await courseProgress.completeSentenceLesson(lesson.id, progressTarget);
      const weak = weakSpokenSentences(speakResult.current ? { ...speakResult.current, at: '' } : null);
      for (const sentenceId of weak) await courseProgress.addSentenceToReview(sentenceId, lesson.id).catch(() => undefined);
      const assessmentTotal = checks.filter((_, index) => answers[String(index)] !== undefined).length; const assessmentCorrect = checks.filter((question, index) => answers[String(index)] === question.correctIndex).length;
      if (assessmentTotal) void saveLessonOutcome(course.id, lesson.id, { assessment: { correct: assessmentCorrect, total: assessmentTotal, at: new Date().toISOString() } });

      if (!preserveExistingSession.current) await clearStarterLessonSession(lesson.id);
      const streak = await recordStudyDay();
    trackLessonCompleted(course.id, lesson.id);
    const rewards = await finishLessonRewards().catch(() => ({ medals: [], studiedDay: '' }));
      const dueReviews = await courseProgress.getDueReviewCards().then(cards => cards.length).catch(() => 0);
      setCelebration({
        stats: { sentences: lesson.sentences.length, practiceTotal: 0, practiceFirstTry: 0, practiceSeconds: 0, speakingAverage: speakResult.current?.average, assessmentCorrect, assessmentTotal, streak: streak.count, streakExtendedToday: streak.extendedToday },
        next: () => { if (nextLesson) router.replace({ pathname: `${course.home}/lesson`, params: { id: nextLesson.id } } as never); else router.replace(course.home as never); },
        dueReviews,
        review: () => router.replace(`${course.home}/review` as never),
        newAchievements: rewards.medals,
        levelFinished: (!nextLesson || nextLesson.levelId !== lesson.levelId) ? { readiness: bandReadinessForLevel(courseReadiness(course.id as 'de' | 'fr' | 'es', auditLessonsFromLearning(course.lessons as ReadonlyArray<import('@/lib/languages/types').LearningLesson & { levelId: number }>)), lesson.levelId)?.readiness, title: course.levels.find(item => item.id === lesson.levelId)?.title ?? '', lessons: course.lessons.filter(item => item.levelId === lesson.levelId).length, onStart: () => router.replace({ pathname: `${course.home}/studio`, params: { level: String(lesson.levelId), mode: 'review' } } as never) } : undefined,
      });
    } catch {
      completing.current = false;
      setCompletionError('پایان درس ذخیره نشد؛ دوباره تلاش کنید.');
    } finally {
      setSaving(false);
    }
  };

  const timer = useStudyTimer(sessionReady && !celebration, course.id);
  if (!sessionReady) return <View style={styles.root}><View style={styles.loadingCard}><ActivityIndicator color={Palette.primary} /><Text accessibilityRole={sessionError ? 'alert' : undefined} style={styles.loadingText}>{sessionError || 'در حال بازیابی جلسهٔ این زبان…'}</Text>{sessionError ? <Pressable accessibilityRole="button" style={styles.loadingButton} onPress={() => setLoadingRetry(value => value + 1)}><Text style={styles.loadingButtonText}>تلاش دوباره</Text></Pressable> : null}{sessionError ? <Pressable accessibilityRole="button" style={styles.loadingButton} onPress={() => router.back()}><Text style={styles.loadingButtonText}>بازگشت</Text></Pressable> : null}</View></View>;

  return (
    <View style={styles.root} onTouchStart={timer.interact}>
      <FitScrollView ref={lessonScrollRef} variant={stage === 6 ? 'classic' : 'default'} onLayout={event => setViewportHeight(event.nativeEvent.layout.height)} style={styles.lessonScroll} contentContainerStyle={styles.lessonScrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
      <View onLayout={event => { const h = event.nativeEvent.layout.height; contentOffsetRef.current = h; setHeaderSpacer(Math.round(h)); }}>
      <View style={styles.brandRow}><MiloGlobeHeadphoneMark size={48} /><Pressable accessibilityRole="button" accessibilityLabel="بازگشت" style={styles.back} onPress={() => router.back()}><ArrowRight size={19} color="#4F438D" strokeWidth={2.4} /></Pressable></View>
      <LinearGradient colors={ENGLISH_LEVEL_GRADIENTS[courseLevel.id]} start={{ x: .95, y: 0 }} end={{ x: .05, y: 1 }} style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>{lesson.title}</Text>
            <Text style={styles.headerSub}>{stages[stage].labelFa} · مرحلهٔ {fa(stage + 1)} از {fa(stages.length)}</Text>
          </View>
          <View style={styles.percentBadge}><Text style={styles.percent}>{fa(progressPercent)}٪</Text><Text style={styles.percentLabel}>پیشرفت</Text></View>
        </View>
      </LinearGradient>

      <View style={styles.stepperCard}>

        <View style={styles.stepSegments}>{stages.map((item, index) => <View key={item.id} accessibilityLabel={`${item.labelEn} ${index + 1} از ${stages.length}`} style={[styles.stepSegment, index <= stage && styles.stepSegmentDone, index === stage && styles.stepSegmentCurrent]} />)}</View>
      </View>

      {!!(speechError || timer.error) && <Text accessibilityRole="alert" style={styles.error}>{speechError || timer.error}</Text>}
      </View>
      <View style={styles.content} onLayout={event => setStageHeight(Math.round(event.nativeEvent.layout.height))}>
        {stage === 0 && <View style={styles.centerStage}>
          <View style={styles.bigIcon}><Sparkles size={34} color={Palette.warning} /></View>

          <Text style={styles.situation}>{lesson.situation}</Text>
          {lesson.levelId >= 3 ? <ReadingFirstBlock lessonId={lesson.id} lines={starterDisplayDialogue(lesson)} onSpeak={text => speak(text)} foreignStyle={styles.practiceForeign} accent={Palette.primary} /> : null}
          {teachingNote ? <View style={styles.noteCard}><Text style={styles.noteTitle}>نکتهٔ این زبان به فارسی</Text><Text style={styles.noteText}>{teachingNote}</Text></View> : null}
        </View>}

        {stage === 1 && <View style={styles.sentenceStage} onLayout={event => { stageOffsetRef.current = event.nativeEvent.layout.y; }}>
          <Text style={styles.counter}>{foundation ? unit : 'جملهٔ'} {fa(sentenceIndex + 1)} از {fa(lesson.sentences.length)}</Text>
          <View style={styles.sentenceCard}>
            <Pressable accessibilityRole="button" accessibilityLabel={foundation ? `شنیدن ${unit} این زبان` : "شنیدن جملهٔ این زبان"} style={styles.soundButton} onPress={() => speak(current.text)}><Volume2 size={25} color="#FFFFFF" /></Pressable>
            <Text style={styles.targetSentence}>{current.text}</Text>
            <Text style={styles.pronunciation}>{starterDisplayPronunciation(current)}</Text>
            <View style={styles.divider} />
            {lesson.levelId >= 3 ? <RevealText text={current.fa} style={styles.persian} resetKey={current.id} /> : <Text keepColor style={styles.persian}>{current.fa}</Text>}
            {currentPattern ? <View style={styles.pattern}><Text style={styles.patternLabel}>الگو</Text><Text style={styles.patternText}>{currentPattern}</Text></View> : null}
          </View>
          {bridgeLanguage ? <PersianBridgeCard sentence={current} language={bridgeLanguage} /> : null}
          <View style={styles.replayRow}>
            <Pressable accessibilityRole="button" accessibilityLabel={`پخش آهستهٔ ${unit}`} style={styles.replayButton} onPress={() => speak(current.text, pace('slow'))}><Volume2 size={18} color={Palette.primary} /><Text style={styles.replayText}>آهسته</Text></Pressable>

            <Pressable accessibilityRole="button" accessibilityLabel="پخش با سرعت طبیعی" style={styles.replayButton} onPress={() => speak(current.text, pace('natural'))}><Volume2 size={18} color={Palette.primary} /><Text style={styles.replayText}>طبیعی</Text></Pressable>
          </View>
          <SpeakCheck
            key={current.id}
            onSkip={skipSpeakingSentence}
            text={current.text}
            locale={course.locale}
            accent={Palette.success}
            autoStart={micReadyKey === `1:${current.id}`}
            onResult={result => {
              scheduleOnPass(result, () => { void next(); });
            }}
          />
        </View>}

        {stage === 2 && <View style={styles.centerStage}>
          <View style={styles.bigIcon}><Headphones size={34} color={Palette.primary} /></View>
          <Text style={styles.stageTitle}>شنیدن {unitPlural}</Text>

          <View style={{ width: '100%' }} onLayout={event => { listenListOffsetRef.current = event.nativeEvent.layout.y; }}>
            <BlindListeningList
              items={lesson.sentences.map(sentence => ({ id: sentence.id, text: sentence.text, fa: sentence.fa }))}
              activeIndex={sentenceIndex}
              onSelect={selectSentence}
              onRestart={restartListening}
              restartSignal={listenRun}
              onActiveItemY={yInList => scrollToContentY(listenListOffsetRef.current + yInList)}
              accent={Palette.primary}
              foreignStyle={styles.listenTarget}
              unitLabel={unit}
            />
          </View>
          <View style={styles.shadowTip}><Headphones size={18} color={Palette.primary} /><Text style={styles.shadowText}>{unitPlural} به‌ترتیب خودکار پخش می‌شوند؛ هر زمان خواستید «ادامه» را بزنید.</Text></View>
          {listeningTask && <StarterA1Skill key={`${lesson.id}-listening`} task={listeningTask} onSpeak={speak} />}
        </View>}

        {stage === 3 && <View style={styles.centerStage}>
          <View style={styles.bigIcon}><Mic2 size={34} color={Palette.success} /></View>
          <Text style={styles.stageTitle}>سایه‌خوانی · Shadowing</Text>
          {showHint && <Text style={styles.stageDesc}>بشنوید، مکث کنید و با همان آهنگ تکرار کنید.</Text>}
          <View style={styles.speechPractice}>
            <Text style={styles.speechTitle}>{unit} انتخاب‌شده</Text>
            <Text style={styles.speechSentence}>{current.text}</Text>
            <View style={styles.replayRow}><Pressable accessibilityRole="button" accessibilityLabel={`پخش آهستهٔ ${unit}`} style={styles.replayButton} onPress={() => speak(current.text, pace('slow'))}><Volume2 size={18} color={Palette.primary} /><Text style={styles.replayText}>آهسته</Text></Pressable><Pressable accessibilityRole="button" accessibilityLabel={`پخش معمولی ${unit}`} style={styles.replayButton} onPress={() => speak(current.text, pace('normal'))}><Volume2 size={18} color={Palette.primary} /><Text style={styles.replayText}>معمولی</Text></Pressable></View>

            <SpeakCheck
              key={current.id}
              onSkip={skipSpeakingSentence}
              text={current.text}
              locale={course.locale}
              accent={Palette.success}
              autoStart={micReadyKey === `3:${current.id}`}
              onResult={result => {
                if (sentenceIndex < lesson.sentences.length - 1) {
                  scheduleOnPass(result, () => { setSentenceIndex(sentenceIndex + 1); setRevealed(false); });
                }
              }}
            />
          </View>
          {a1 ? <PracticeNavigation index={sentenceIndex} count={lesson.sentences.length} onChange={index => selectSentence(index, .68)} /> : <View style={styles.dots}>{lesson.sentences.map((sentence, index) => <Pressable key={sentence.id} accessibilityRole="button" accessibilityLabel={`${unit} ${fa(index + 1)}`} onPress={() => selectSentence(index, .68)} style={[styles.dot, index === sentenceIndex && styles.dotActive]} />)}</View>}
        </View>}

        {stage === 4 && (() => {
          const bridgeRule = bridgeLanguage ? starterBridgeFor(bridgeLanguage, current).rule : undefined;
          return (
            <View style={styles.centerStage}>
              <View style={styles.bigIcon}><RotateCcw size={33} color={Palette.success} /></View>
              <Text style={styles.stageTitle}>{foundation ? `انتخاب ${unit}` : 'ساخت جمله'}</Text>
              {showHint && <Text style={styles.stageDesc}>{foundation ? `معنی ثبت‌شده را بخوانید و ${unit} مربوط به همان نمونهٔ درس را انتخاب کنید.` : lesson.levelId <= 0 ? 'جملهٔ درست و الگویش بالای صفحه دیده می‌شود؛ واژه‌ها را به ترتیب آن بچینید.' : 'الگوی ساختار و واژه‌های کلیدی را ببینید و جمله را بسازید.'}</Text>}
              {foundation || current.text.trim().replace(/\s+([!?.;,:])/g, '$1').split(/\s+/).length <= (lesson.levelId === 0 ? 2 : 1) ? (
                <StarterWordChoice key={current.id} sentence={current} sentences={lesson.sentences} />
              ) : (
                <LanguageSentenceBuilder
                  key={current.id}
                  sentence={current}
                  placeholder="واژه‌ها را به ترتیب انتخاب کنید"
                  guided={lesson.levelId <= 0}
                  pattern={currentPattern}
                  explanation={currentPatternExplanation}
                  bridge={bridgeRule ? { title: bridgeRule.title, summary: bridgeRule.note } : undefined}
                  lessonNote={teachingNote}
                  levelId={lesson.levelId}
                  sentenceIndex={sentenceIndex}
                  sentenceCount={lesson.sentences.length}
                  builtCount={Object.keys(builtSentences).length}
                  onSpeak={text => speak(text)}
                  onBuilt={markBuiltSentence}
                  onNextSentence={sentenceIndex < lesson.sentences.length - 1 ? () => setSentenceIndex(sentenceIndex + 1) : undefined}
                />
              )}
              <PracticeNavigation index={sentenceIndex} count={lesson.sentences.length} onChange={setSentenceIndex} />
              {a1 && <StarterWritingPractice key={current.id} sentence={current} />}
            </View>
          );
        })()}

        {stage === 5 && <View style={styles.centerStage}>
          <View style={styles.bigIcon}><Sparkles size={34} color={Palette.warning} /></View>
          <Text style={styles.stageTitle}>{foundation ? 'واژه‌ها و معنی‌ها' : 'واژگان از دل جمله‌ها'}</Text>
          {showHint && <Text style={styles.stageDesc}>{foundation ? `هر ${unit} را همراه معنی ببینید و دوباره بشنوید.` : 'هر واژه را با معنی و جمله‌اش مرور کنید.'}</Text>}
          <View style={styles.vocabList} onLayout={event => { vocabListOffsetRef.current = event.nativeEvent.layout.y; }}>{vocabulary.map(({ word, sentence }, vocabIndex) => <View key={`${word.word}-${sentence.id}`} onLayout={event => { vocabCardYsRef.current[vocabIndex] = event.nativeEvent.layout.y; }} style={styles.vocabCard}>
            <View style={styles.vocabTop}><Text style={styles.vocabWord}>{word.word}</Text><Text style={styles.vocabMeaning}>{word.meaning}</Text></View>
            <Text style={styles.vocabExample}>{sentence.text}</Text><Text keepColor style={styles.vocabExampleFa}>{sentence.fa}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel={`شنیدن مثال: ${sentence.text}`} style={styles.bubbleSound} onPress={() => speakForTarget(sentence.text, pace('normal'), `5:${vocabIndex}:${word.word}`)}><Volume2 size={16} color={Palette.primary} /></Pressable>
            <SpeakCheck
              compact
              text={word.word}
              locale={course.locale}
              accent={Palette.success}
              autoStart={micReadyKey === `5:${vocabIndex}:${word.word}`}
              onSkip={() => {
                cancelSpeakingAdvance();
                setMicReadyKey('');
                if (vocabIndex < vocabulary.length - 1) {
                  const nextVocab = vocabulary[vocabIndex + 1];
                  scrollToContentY(vocabListOffsetRef.current + (vocabCardYsRef.current[vocabIndex + 1] ?? 0));
                  speakForTarget(nextVocab.word.word, pace('normal'), `5:${vocabIndex + 1}:${nextVocab.word.word}`);
                } else { void next(); }
              }}
              onResult={result => {
                if (vocabIndex < vocabulary.length - 1) {
                  const nextVocab = vocabulary[vocabIndex + 1];
                  scheduleOnPass(result, () => {
                    scrollToContentY(vocabListOffsetRef.current + (vocabCardYsRef.current[vocabIndex + 1] ?? 0));
                    speakForTarget(nextVocab.word.word, pace('normal'), `5:${vocabIndex + 1}:${nextVocab.word.word}`);
                  });
                }
              }}
            />
          </View>)}</View>
        </View>}

        {stage === 6 && <View style={styles.grammarStage}>
          <GrammarStageHeader title={foundation ? 'نکتهٔ نوشتار و کاربرد' : 'دستور در کاربرد'} description={showHint ? foundation ? 'نکته را بخوانید.' : (lesson.levelId === 2 || lesson.levelId === 3 || lesson.levelId === 4) ? 'توضیح هر الگو را بخوانید و مثالش را بشنوید.' : 'الگوی هر جمله را ببینید و مثالش را بشنوید.' : undefined} />
          {a1 && teachingNote ? <GrammarNoteCard title="نکتهٔ این زبان" text={teachingNote} /> : null}
          {foundation ? <GrammarNoteCard title="یادآوری" text={teachingNote ?? ''} /> : a2Patterns.length ? a2Patterns.map((pattern, index) => {
            const sentence = lesson.sentences[pattern.example - 1];
            return <GrammarPatternCard key={pattern.form} index={index + 1} pattern={pattern.form} explanation={pattern.explanationFa} example={sentence.text} translation={sentence.fa} onSpeak={() => speak(sentence.text)} />;
          }) : grammarPatterns.length ? grammarPatterns.map(({ sentence, pattern }, index) => (
            <GrammarPatternCard key={sentence.id} index={index + 1} pattern={pattern} example={sentence.text} translation={sentence.fa} onSpeak={() => speak(sentence.text)} />
          )) : null}
          {bridgeRules.length ? <View style={styles.bridgeSummary}>
            <Text style={styles.bridgeSummaryTitle}>پل فارسی این درس</Text>
            <Text style={styles.bridgeSummaryText}>جاهایی که ذهن فارسی‌زبان در این درس باید حواسش باشد، و جاهایی که {course.name} عین فارسی است.</Text>
            {bridgeRules.map(rule => <RuleCard key={rule.id} rule={rule} />)}
          </View> : null}
        </View>}

        {(stage === 7 || stage === 8) && <View style={styles.centerStage}>
          {(() => { const finalSections: FinalSection[] = [
            { id: 'speak', title: 'آزمون گفتاری', subtitle: `${fa(lesson.sentences.length)} جمله؛ هر کدام را بلند بگو و امتیاز بگیر.`, render: () => <><SpeakDrill key={`${lesson.id}-drill`} items={lesson.sentences.map(sentence => ({ id: sentence.id, text: sentence.text, fa: sentence.fa }))} locale={course.locale} accent={Palette.success} onSpeak={(text, onDone) => speak(text, undefined, onDone)} onFinish={result => { speakResult.current = result; void saveLessonOutcome(course.id, lesson.id, { speaking: { ...result, at: new Date().toISOString() } }); }} /></> },
            { id: 'checks', title: 'سنجش کوتاه', subtitle: 'چند سؤال کوتاه برای مرور همین درس.', render: () => <>
          {foundation ? <View style={styles.centerStage}>
            <StarterWordChoice key={current.id} sentence={current} sentences={lesson.sentences} />
            <Pressable accessibilityRole="button" accessibilityLabel={`شنیدن ${unit} انتخاب‌شده`} style={styles.bubbleSound} onPress={() => speak(current.text)}><Volume2 size={20} color={Palette.primary} /></Pressable>
            <PracticeNavigation index={sentenceIndex} count={lesson.sentences.length} onChange={setSentenceIndex} />
          </View> : null}
          <View style={styles.evidenceCard}>
            {checks.map((question, index) => <View key={index} style={styles.question}>
              <View style={styles.questionHeader}><View style={styles.questionBadge}><Text style={styles.questionBadgeText}>سؤال {fa(index + 1)}</Text></View><View style={styles.questionRule} /></View>
              <Text style={styles.questionPrompt}>{question.promptFa}</Text>
              {question.choices.map((choice, choiceIndex) => {
                const selected = answers[String(index)] === choiceIndex;
                const shownCorrect = !a1 && showCheckAnswers && choiceIndex === question.correctIndex;
                const locked = answers[String(index)] === question.correctIndex || (!a1 && showCheckAnswers);
                return <Pressable key={`${index}-${choiceIndex}`} accessibilityRole="radio" accessibilityState={{ checked: selected || shownCorrect, disabled: locked }} disabled={locked} onPress={() => setAnswers(value => ({ ...value, [String(index)]: choiceIndex }))} style={[styles.choice, (selected || shownCorrect) && styles.choiceSelected, shownCorrect && styles.choiceCorrect]}>
                  <View style={[styles.choiceIndicator, (selected || shownCorrect) && styles.choiceIndicatorActive]}><Text style={styles.choiceIndicatorText}>{selected || shownCorrect ? '✓' : ''}</Text></View><Text style={[ /[A-Za-zÀ-ÿ]/.test(choice) ? styles.choiceTarget : styles.choicePersian, styles.choiceLabel ]}>{choice}</Text>
                </Pressable>;
              })}
              {(answers[String(index)] !== undefined || (!a1 && showCheckAnswers)) && <View style={styles.feedbackBox}>
                <Text style={(!a1 && showCheckAnswers) || answers[String(index)] === question.correctIndex ? styles.feedbackTitle : styles.feedbackError}>{!a1 && showCheckAnswers && answers[String(index)] !== question.correctIndex ? `پاسخ نمونه: ${question.choices[question.correctIndex]}` : answers[String(index)] === question.correctIndex ? 'درست است.' : 'دوباره تلاش کنید.'}</Text>
                {(!a1 || answers[String(index)] === question.correctIndex) && <Text style={styles.feedbackText}>{question.explanationFa}</Text>}
                {answers[String(index)] !== undefined && answers[String(index)] !== question.correctIndex && (a1 || !showCheckAnswers) ? <Pressable accessibilityRole="button" style={styles.retryAnswer} onPress={() => setAnswers(value => { const nextAnswers = { ...value }; delete nextAnswers[String(index)]; return nextAnswers; })}><Text style={styles.retryAnswerText}>دوباره امتحان کن</Text></Pressable> : null}
              </View>}
            </View>)}
            {!a1 && !showCheckAnswers && <Pressable accessibilityRole="button" style={styles.showAnswersButton} onPress={() => setShowCheckAnswers(true)}><Text style={styles.showAnswersText}>نمایش توضیح همهٔ پاسخ‌ها</Text></Pressable>}
          </View>
          <StarterExtraPractice key={lesson.id} lesson={lesson} />
          {readingTask ? <StarterA1Skill key={`${lesson.id}-reading`} task={readingTask} onSpeak={speak} /> : null}
            </> },
          ]; return <>{stage === 7 ? <LessonFinalHub only="checks" sections={finalSections} /> : null}{stage === 8 ? <LessonFinalHub only="speak" sections={finalSections} /> : null}</>; })()}
        </View>}

        {stage === 8 && !foundation && (isGermanA1Core(lesson.id) || isFrenchA1Core(lesson.id) || isSpanishA1Core(lesson.id) || lesson.levelId >= 3) ? <ProductionTask
          key={`${lesson.id}-production`}
          source={lesson}
          levelLabel={isGermanA1Core(lesson.id) || isFrenchA1Core(lesson.id) || isSpanishA1Core(lesson.id) ? 'A1' : undefined}
          contentRevision={spanishA1SentenceRevision(lesson.id) ?? frenchA1SentenceRevision(lesson.id) ?? germanA1SentenceRevision(lesson.id)}
          explicit={spanishA1Production(lesson.id) ?? frenchA1Production(lesson.id) ?? germanA1Production(lesson.id) ?? (europeanId && lesson.levelId === 3 ? b1Production(europeanId, lesson.id) : europeanId && lesson.levelId === 4 ? b2Production(europeanId, lesson.id) : undefined)}
          examples={lesson.sentences}
          onSpeak={text => speak(text)}
          foreignStyle={styles.practiceForeign}
          accent={Palette.primary}
        /> : null}


        {stage === 9 && <LessonDialogueRoom
          key={lesson.id}
          language={course.id}
          lessonId={lesson.id}
          lessonTitle={lesson.title}
          levelId={lesson.levelId}
          situation={lesson.situation}
          contentRevision={isSpanishA1Core(lesson.id) ? SPANISH_A1_ROOM_REVISION : isFrenchA1Core(lesson.id) ? FRENCH_A1_ROOM_REVISION : isGermanA1Core(lesson.id) ? GERMAN_A1_ROOM_REVISION : lesson.levelId === 0 ? practicalRoomRevision(lesson.id) : undefined}
          pairs={isSpanishA1Core(lesson.id) ? spanishLessonRoomPairs(lesson) : isFrenchA1Core(lesson.id) ? frenchLessonRoomPairs(lesson) : germanLessonRoomPairs(lesson)}
          locale={course.locale}
          onSpeak={(text, onDone) => void playStarterSpeech(course.locale, text, pace('normal'), onDone, undefined, onDone)}
          // No Iraqi recorded-audio pack exists yet; the operator falls back to the device voice (see lib/content/speechFallback).
          onSpeakOperator={(text, onDone) => speakOperator(text, course.locale, course.id as AudioLanguage, onDone)}
          onSpeakSlow={(text, onDone) => void playStarterSpeech(course.locale, text, pace('slow'), onDone, undefined, onDone)}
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
          {stage === 1 && <Pressable accessibilityRole="button" accessibilityLabel={foundation ? `${unit} قبلی` : "جملهٔ قبلی"} accessibilityState={{ disabled: saving || !!sessionError || sentenceIndex === 0 }} disabled={saving || !!sessionError || sentenceIndex === 0} onPress={goToPreviousSentence} style={[styles.previousButton, (saving || !!sessionError || sentenceIndex === 0) && styles.nextButtonDisabled]}>
            <Text style={styles.previousButtonText}>{unit} قبلی</Text>
          </Pressable>}
          <Pressable accessibilityRole="button" disabled={saving || !!sessionError} style={[styles.nextButton, saving && styles.nextButtonDisabled]} onPress={() => void next()}>
            <Text style={styles.nextText}>{saving ? 'در حال ذخیره…' : stage === stages.length - 1 ? 'پایان درس' : stage === 1 && sentenceIndex < lesson.sentences.length - 1 ? `${unit}${foundation ? '' : 'ٔ'} بعدی` : 'ادامه'}</Text>
            {stage === stages.length - 1 ? <Check size={20} color="#FFFFFF" /> : <ChevronLeft size={20} color="#FFFFFF" />}
          </Pressable>
        </View>
      </View>
      <LessonCelebration onRestart={async () => { const target = await prepareLessonRestart(`${course.home}/lesson`, lesson.id); router.replace(target as never); }} position={lessonPlaceInLevel(lessons, lesson.id, courseLevel.title)} nextLessonTitle={nextLessonInOrder(lessons, lesson.id)?.title} onBackToLevels={() => { setCelebration(null); router.replace(course.home as never); }} visible={!!celebration} lessonTitle={lesson.title} stats={celebration?.stats ?? { sentences: 0, practiceTotal: 0, practiceFirstTry: 0, practiceSeconds: 0, streak: 0, streakExtendedToday: false }} hasNextLesson={!!nextLessonInOrder(lessons, lesson.id)} onContinue={() => { const go = celebration?.next; setCelebration(null); go?.(); }} dueReviews={celebration?.dueReviews ?? 0} onReview={() => { const go = celebration?.review; setCelebration(null); go?.(); }} newAchievements={celebration?.newAchievements}
      levelFinished={celebration?.levelFinished ? { ...celebration.levelFinished, onStart: celebration.levelFinished.onStart ? () => { const go = celebration.levelFinished!.onStart!; setCelebration(null); go(); } : undefined } : undefined} />
    </View>
  );
}

function PracticeNavigation({ index, count, onChange }: { index: number; count: number; onChange: (index: number) => void }) {
  return <View style={styles.practiceNavigation}>
    <Pressable accessibilityRole="button" accessibilityLabel="نمونهٔ قبلی" disabled={index === 0} accessibilityState={{disabled:index === 0}} onPress={() => onChange(index - 1)} style={[styles.practiceNavButton, index === 0 && styles.nextButtonDisabled]}><Text style={styles.practiceNavText}>نمونهٔ قبلی</Text></Pressable>
    <Text style={styles.practiceCounter}>{fa(index + 1)} / {fa(count)}</Text>
    <Pressable accessibilityRole="button" accessibilityLabel="نمونهٔ بعدی" disabled={index === count - 1} accessibilityState={{disabled:index === count - 1}} onPress={() => onChange(index + 1)} style={[styles.practiceNavButton, index === count - 1 && styles.nextButtonDisabled]}><Text style={styles.practiceNavText}>نمونهٔ بعدی</Text></Pressable>
  </View>;
}

type LearningLessonVocabulary = StarterCourseLesson['sentences'][number]['vocabulary'][number];

// The «سنجش کوتاه» block below shares one centred, equal-card layout with every other language.
const styles = { ...StyleSheet.create({
  root: { flex: 1, backgroundColor: Palette.canvas },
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
  headerTitle: { fontFamily: Typography.boldFontFamily, fontSize: 18, lineHeight: 27, fontWeight: '400', color: '#FFFFFF', textAlign: 'right', writingDirection: 'rtl' },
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
  stepperEnds: { flexDirection: 'row-reverse', justifyContent: 'space-between' },
  stepperEndText: { fontFamily: 'Times New Roman', color: Palette.muted, fontSize: 6, fontWeight: '800', writingDirection: 'ltr' },
  error: { width: '94%', maxWidth: 820, alignSelf: 'center', marginTop: 10, padding: 12, borderRadius: 12, backgroundColor: Palette.dangerSoft, color: Palette.danger, fontFamily: Typography.fontFamily, fontSize: 12, lineHeight: 20, textAlign: 'right', writingDirection: 'rtl' },
  retrySaveButton: { alignSelf: 'center', marginBottom: 10, padding: 10 },
  retrySaveText: { fontFamily: Typography.fontFamily, color: Palette.primary, fontSize: 11, fontWeight: '400', writingDirection: 'rtl' },
  content: { width: '100%', maxWidth: 820, alignSelf: 'center', paddingHorizontal: 15, paddingTop: 12, paddingBottom: 24, gap: 12 },
  centerStage: { alignItems: 'center', width: '100%' },
  bridgeSummary: { gap: 10, marginTop: 6 },
  bridgeSummaryTitle: { fontFamily: Typography.fontFamily, fontSize: 17, color: Palette.ink, textAlign: 'right', writingDirection: 'rtl' },
  bridgeSummaryText: { fontFamily: Typography.fontFamily, fontSize: 12, lineHeight: 20, color: Palette.text, textAlign: 'right', writingDirection: 'rtl' },
  grammarStage: { width: '100%', alignItems: 'stretch' },
  bigIcon: { width: 72, height: 72, borderRadius: 36, backgroundColor: Palette.primarySoft, borderWidth: 1, borderColor: '#DDE2FF', alignItems: 'center', justifyContent: 'center', marginVertical: 18 },
  stageEyebrow: { fontFamily: Typography.fontFamily, fontSize: 11, fontWeight: '400', color: Palette.primary, marginBottom: 4, textAlign: 'right', writingDirection: 'rtl', alignSelf: 'stretch' },
  stageTitle: { fontFamily: Typography.boldFontFamily, fontSize: 25, lineHeight: 36, fontWeight: '400', color: Palette.ink, textAlign: 'right', writingDirection: 'rtl', alignSelf: 'stretch' },
  stageDesc: { fontFamily: Typography.fontFamily, fontSize: 13, color: Palette.text, textAlign: 'right', writingDirection: 'rtl', alignSelf: 'stretch', lineHeight: 23, marginTop: 8 },
  situation: { fontFamily: Typography.fontFamily, fontSize: 14, color: Palette.text, textAlign: 'right', writingDirection: 'rtl', alignSelf: 'stretch', lineHeight: 27, marginTop: 12 },
  promiseCard: { width: '100%', borderRadius: 20, backgroundColor: Palette.primarySoft, borderWidth: 1, borderColor: '#DDE2FF', padding: 18, marginTop: 20, gap: 5 },
  promiseTitle: { fontFamily: Typography.boldFontFamily, fontSize: 13, fontWeight: '400', color: Palette.primaryDark, textAlign: 'right', writingDirection: 'rtl' },
  promiseText: { fontFamily: Typography.fontFamily, fontSize: 13, color: Palette.text, textAlign: 'right', writingDirection: 'rtl', lineHeight: 23, marginTop: 4 },
  noteCard: { width: '100%', marginTop: 14, borderRadius: 18, backgroundColor: Palette.surface, borderWidth: 1, borderColor: Palette.border, padding: 17, gap: 8 },
  noteTitle: { fontFamily: Typography.boldFontFamily, color: Palette.primaryDark, fontSize: 13, fontWeight: '400', textAlign: 'right', writingDirection: 'rtl' },
  noteText: { fontFamily: Typography.fontFamily, color: Palette.text, fontSize: 12, lineHeight: 25, textAlign: 'right', writingDirection: 'rtl' },
  sentenceStage: { alignItems: 'center', paddingTop: 10, width: '100%' },
  counter: { fontFamily: Typography.fontFamily, fontSize: 11, color: Palette.muted, marginBottom: 12, alignSelf: 'flex-end', textAlign: 'right', writingDirection: 'rtl' },
  sentenceCard: { width: '100%', borderRadius: 22, backgroundColor: Palette.surface, borderWidth: 1, borderColor: Palette.border, padding: 22, alignItems: 'center', shadowColor: '#172033', shadowOpacity: .05, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 2 },
  soundButton: { width: 54, height: 54, borderRadius: 27, backgroundColor: Palette.primary, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  targetSentence: { fontFamily: 'Times New Roman', width: '100%', fontSize: 23, lineHeight: 36, fontWeight: '800', color: Palette.ink, textAlign: 'right', writingDirection: 'ltr' },
  pronunciation: { fontFamily: Typography.fontFamily, fontSize: 12, color: Palette.primaryDark, textAlign: 'right', writingDirection: 'rtl', marginTop: 8 },
  divider: { width: '70%', height: 1, backgroundColor: Palette.border, marginVertical: 12 },
  persian: { fontFamily: Typography.fontFamily, fontSize: 17, color: PERSIAN_TRANSLATION_COLOR, textAlign: 'right', writingDirection: 'rtl', alignSelf: 'stretch' },
  a2PatternForm: { fontFamily: Typography.latinFontFamily, fontSize: 14, lineHeight: 23, color: Palette.primaryDark, textAlign: 'left', writingDirection: 'ltr', alignSelf: 'stretch' },
  pattern: { maxWidth: '100%', flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'flex-start', gap: 8, alignSelf: 'flex-end', backgroundColor: Palette.warningSoft, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, marginTop: 14 },
  patternLabel: { fontFamily: Typography.fontFamily, fontSize: 11, color: Palette.warning, writingDirection: 'rtl' },
  patternText: { flexShrink: 1, fontFamily: Typography.latinFontFamily, fontSize: 10, fontWeight: '800', color: Palette.warning, textAlign: 'right', writingDirection: 'ltr' },
  hint: { fontFamily: Typography.fontFamily, fontSize: 11, color: Palette.muted, textAlign: 'right', writingDirection: 'rtl', lineHeight: 19, marginTop: 14 },
  listenList: { width: '100%', gap: 8, marginTop: 20 },
  listenRow: { minHeight: 62, borderRadius: 16, backgroundColor: Palette.surface, borderWidth: 1, borderColor: Palette.border, paddingHorizontal: 13, flexDirection: 'row-reverse', alignItems: 'center', gap: 10 },
  listenRowActive: { borderColor: Palette.primary, backgroundColor: Palette.primarySoft },
  listenNumber: { width: 30, height: 30, borderRadius: 15, backgroundColor: Palette.primarySoft, alignItems: 'center', justifyContent: 'center' },
  listenNumberText: { fontFamily: Typography.numberFontFamily, fontSize: 11, color: Palette.primaryDark, writingDirection: 'rtl' },
  listenTarget: { fontFamily: 'Times New Roman', flex: 1, fontSize: 13, fontWeight: '800', lineHeight: 22, color: Palette.ink, textAlign: 'right', writingDirection: 'ltr' },
  shadowTip: { width: '100%', marginTop: 18, borderRadius: 14, backgroundColor: Palette.warningSoft, padding: 13, flexDirection: 'row-reverse', alignItems: 'center', gap: 8 },
  shadowText: { flex: 1, fontFamily: Typography.fontFamily, fontSize: 11, color: Palette.text, textAlign: 'right', writingDirection: 'rtl', lineHeight: 19 },
  speechPractice: { width: '100%', borderRadius: 22, backgroundColor: Palette.surface, borderWidth: 1, borderColor: Palette.border, padding: 18, alignItems: 'center', marginTop: 18, shadowColor: '#172033', shadowOpacity: .04, shadowRadius: 10, shadowOffset: { width: 0, height: 3 }, elevation: 1 },
  speechTitle: { fontFamily: Typography.boldFontFamily, fontSize: 14, fontWeight: '400', color: Palette.ink, textAlign: 'right', writingDirection: 'rtl', alignSelf: 'stretch' },
  speechSentence: { fontFamily: 'Times New Roman', width: '100%', fontSize: 17, lineHeight: 28, fontWeight: '800', color: Palette.ink, textAlign: 'right', writingDirection: 'ltr', marginTop: 8 },
  playSlowButton: { minHeight: 48, minWidth: 155, borderRadius: 999, paddingHorizontal: 18, backgroundColor: Palette.primary, flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: 7, marginTop: 14 },
  recordButtonText: { fontFamily: Typography.fontFamily, fontSize: 12, fontWeight: '400', color: '#FFFFFF', writingDirection: 'rtl' },
  speechHint: { fontFamily: Typography.fontFamily, fontSize: 11, color: Palette.muted, textAlign: 'right', writingDirection: 'rtl', alignSelf: 'stretch', lineHeight: 19, marginTop: 8 },
  practiceNavigation: { width: '100%', flexDirection: 'row-reverse', alignItems: 'center', gap: 8, marginTop: 16 },
  practiceNavButton: { flex: 1, minHeight: 44, borderRadius: 12, borderWidth: 1, borderColor: Palette.border, backgroundColor: Palette.surface, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 5 },
  practiceNavText: { fontFamily: Typography.fontFamily, fontSize: 13, color: Palette.primaryDark, textAlign: 'center' },
  practiceCounter: { fontFamily: Typography.numberFontFamily, fontSize: 13, color: Palette.muted },
  dots: { flexDirection: 'row', gap: 8, marginTop: 18 },
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: Palette.border },
  dotActive: { width: 24, backgroundColor: Palette.primary },
  vocabList: { width: '100%', gap: 9, marginTop: 18 },
  vocabCard: { width: '100%', borderRadius: 16, backgroundColor: Palette.surface, borderWidth: 1, borderColor: Palette.border, padding: 14, gap: 7 },
  vocabTop: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  vocabWord: { fontFamily: 'Times New Roman', fontSize: 16, fontWeight: '800', color: Palette.ink, textAlign: 'right', writingDirection: 'ltr' },
  vocabMeaning: { fontFamily: Typography.fontFamily, fontSize: 12, color: Palette.primaryDark, textAlign: 'right', writingDirection: 'rtl' },
  vocabExample: { fontFamily: 'Times New Roman', fontSize: 13, fontWeight: '800', lineHeight: 22, color: Palette.text, textAlign: 'right', writingDirection: 'ltr' },
  vocabExampleFa: { fontFamily: Typography.fontFamily, fontSize: 11, lineHeight: 19, color: PERSIAN_TRANSLATION_COLOR, textAlign: 'right', writingDirection: 'rtl' },
  bubbleSound: { alignSelf: 'flex-end', marginTop: 4, padding: 5 },
  evidenceCard: { width: '100%', marginTop: 20, borderRadius: 20, padding: 17, backgroundColor: Palette.surface, borderWidth: 1, borderColor: Palette.border, gap: 12 },
  evidenceTitle: { fontFamily: Typography.boldFontFamily, fontSize: 17, fontWeight: '400', color: Palette.ink, textAlign: 'right', writingDirection: 'rtl' },
  evidenceIntro: { fontFamily: Typography.fontFamily, fontSize: 11, lineHeight: 19, color: Palette.text, textAlign: 'right', writingDirection: 'rtl' },
  question: { gap: 9, marginTop: 5 },
  questionPrompt: { fontFamily: Typography.fontFamily, fontSize: 13, lineHeight: 22, color: Palette.text, textAlign: 'right', writingDirection: 'rtl' },
  choice: { minHeight: 48, borderRadius: 12, borderWidth: 1, borderColor: Palette.border, backgroundColor: Palette.surfaceMuted, paddingHorizontal: 13, paddingVertical: 11, justifyContent: 'center' },
  choiceSelected: { borderColor: Palette.primary, backgroundColor: Palette.primarySoft },
  choiceCorrect: { borderColor: Palette.success, backgroundColor: Palette.successSoft },
  choiceTarget: { fontFamily: 'Times New Roman', fontSize: 12, fontWeight: '800', lineHeight: 21, color: Palette.ink, textAlign: 'right', writingDirection: 'ltr' },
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
