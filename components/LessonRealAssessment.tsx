import { Suspense, Fragment, lazy, useCallback, useEffect, useMemo, useRef, useState, type ComponentType, type ReactNode } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import Svg, { Circle } from 'react-native-svg';
import { LocalizedText as Text } from '@/components/LocalizedText';
import {
  ArrowLeft, ArrowRightLeft, BookOpenCheck, Check, ChevronLeft, Ear, Flag, Library, ListChecks, MessagesSquare, Mic, PenLine, Play, RotateCcw, Sparkles, Star, Timer, Trophy, Volume2, X,
} from 'lucide-react-native';
import { PageNavigation } from '@/components/PageNavigation';
import { ProgressTrack } from '@/components/ProgressTrack';
import { EnglishPalette as Palette } from '@/components/EnglishSupplementTask';
import { Radius, Spacing, Typography } from '@/lib/theme';
import { toPersianDigits as fa } from '@/lib/format';
import {
  buildRemedialQuestion,
  gradeWriteAnswer,
  groupIntoStations,
  readRealAssessmentErrorsTop,
  readRealAssessmentMap,
  recordRealAssessmentErrors,
  saveRealAssessmentResult,
  type RealAssessmentErrorEntry,
  type RealAssessmentFocus,
  type RealAssessmentLanguage,
  type RealAssessmentQuestion,
  type RealAssessmentResult,
  type RealAssessmentStationId,
} from '@/lib/realAssessment';

/** On-demand «بگو» checker (mic + native recognizer); only mounted for the speaking question. */
const LazySpeakCheck = lazy(() => import('@/components/SpeakCheck'));

export interface RealAssessmentSpeakCheckProps {
  text: string;
  locale: string;
  accent?: string;
  compact?: boolean;
  onResult?: (result: { score: number }) => void;
}
const SPEAK_LOCALE: Record<RealAssessmentLanguage, string> = { en: 'en-US', ru: 'ru-RU', tr: 'tr-TR', de: 'de-DE', fr: 'fr-FR', es: 'es-ES', ar: 'ar-AE', iq: 'ar-IQ' };
const LESSON_PATH: Record<RealAssessmentLanguage, string> = { en: '/course/lesson', ru: '/learn/ru/lesson', tr: '/learn/tr/lesson', de: '/learn/de/lesson', fr: '/learn/fr/lesson', es: '/learn/es/lesson', ar: '/learn/ar/lesson', iq: '/learn/iq/lesson' };
// Russian, Arabic and Iraqi have no vocabulary destination any more, so the shortcut is
// offered only where the page still exists.
const VOCAB_PATH: Partial<Record<RealAssessmentLanguage, string>> = { en: '/learn/en/vocabulary', tr: '/learn/tr/vocabulary', de: '/learn/de/vocabulary', fr: '/learn/fr/vocabulary', es: '/learn/es/vocabulary', iq: '/learn/iq/vocabulary' };
const sameFocus = (a: RealAssessmentFocus, b: RealAssessmentFocus) =>
  a.type === b.type && (a.type === 'sentence' ? a.id === (b as typeof a).id : a.word === (b as typeof a).word && a.meaning === (b as typeof a).meaning);

const STATION_ICONS: Record<RealAssessmentStationId, ComponentType<{ size?: number; color?: string }>> = {
  meaning: BookOpenCheck,
  listening: Ear,
  sentence: ArrowRightLeft,
  vocab: Library,
  dialogue: MessagesSquare,
  writing: PenLine,
  speaking: Mic,
};

/**
 * «سنجش واقعی» — the full end-of-lesson assessment player.
 * A short briefing, then a seven-station journey through the lesson (reading → listening →
 * sentence craft → vocabulary → dialogue → writing → speaking). Correct answers auto-advance;
 * every fully-matched board/word-order grades itself. Results stay local to this device and
 * never touch lesson progress.
 */
export type RealAssessmentSpeak = (text: string, slow: boolean, onDone: () => void) => void;

interface Props {
  language: RealAssessmentLanguage;
  lessonId: string;
  lessonTitle: string;
  situation: string;
  buildQuestions: (seed: number) => RealAssessmentQuestion[];
  onSpeak: RealAssessmentSpeak;
  backFallback: string;
  /** Injected for tests; defaults to the real store. */
  saveResult?: (language: RealAssessmentLanguage, lessonId: string, correct: number, total: number, extra?: { mastered?: boolean }) => Promise<RealAssessmentResult>;
  /** Injected for tests: the «بگو» speaking check; defaults to the lazy native recognizer. */
  speakCheck?: ComponentType<RealAssessmentSpeakCheckProps>;
  /** Queue the missed lesson sentences into the spaced-repetition review deck; returns how many were queued. */
  addMissedToReview?: (sentenceIds: string[], lessonId: string) => Promise<number>;
  /** Injected for tests: persist one attempt's misses to the local error log. */
  recordErrors?: (misses: Array<{ section: string; focus?: RealAssessmentFocus }>) => Promise<void>;
  /** Injected for tests: read the cumulative top misses for the result card. */
  readTopErrors?: (limit?: number) => Promise<RealAssessmentErrorEntry[]>;
  /** CEFR-ish level tag of this lesson, shown on the skill report card (optional). */
  levelLabel?: string;
  /** Delay before a correct answer jumps to the next question. Tests pass a large value to stay manual. */
  autoAdvanceMs?: number;
  /** How long the station-intro chip stays on screen when a new station opens. */
  stationIntroMs?: number;
  /** Build one unscored remedial question from the most recent misses; phase 3. Return null to skip it. */
  buildRemedial?: (missed: ReadonlyArray<RealAssessmentFocus | undefined>) => RealAssessmentQuestion | null;
  /** Injected for tests: best record for the briefing screen; defaults to the real local store. */
  readBest?: () => Promise<Record<string, { percent: number; attempts?: number; mastered?: boolean }>>;
}

const SECTION_HINTS: Record<string, string> = {
  'درک معنی': 'معنی دقیق عبارت درس را انتخاب کن.',
  'بازیابی فعال': 'صورت درست عبارت را از میان گزینه‌ها پیدا کن.',
  'ترتیب واژه‌ها': 'واژه‌ها را به ترتیب متن همین درس بچین.',
  'واژگان': 'واژه‌های همین درس را دقیق به یاد بیاور.',
  'شنیدن': 'صدا را گوش کن؛ معنی درست را انتخاب کن.',
  'درک گفت‌وگو': 'گفت‌وگوی پایان درس را دنبال کن.',
  'نگارش': 'عبارت درس را خودت بنویس.',
  'جاخالی جمله': 'جای خالی را از واژگان همین درس پر کن.',
  'دیکته': 'عبارت را گوش کن؛ آن را دقیق بنویس.',
  'ساختار جمله': 'ساختار دستوری جمله را تشخیص بده.',
  'تبدیل جمله': 'صورت دیگری از همین جمله را بساز.',
  'گفتار': 'عبارت را با صدای رسا بگو.',
  'غلط‌یابی': 'واژهٔ اشتباه را وسط جملهٔ درست پیدا کن.',
  'تطبیق واژگان': 'هر واژه را به معنای درستش وصل کن.',
};

function bandFor(percent: number): { title: string; text: string } {
  if (percent >= 90) return { title: 'درخشان بود!', text: 'این درس را واقعاً بلدی؛ آمادهٔ درس بعدی هستی.' };
  if (percent >= 75) return { title: 'خیلی خوب!', text: 'بخش عمدهٔ درس را مسلط هستی؛ همین سؤال‌های اشتباه را مرور کن.' };
  if (percent >= 50) return { title: 'خوب پیش رفتی', text: 'پایه را داری؛ یک بار دیگر اتاق گفت‌وگو را تمرین کن و دوباره سنجش بده.' };
  return { title: 'جای پیشرفت دارد', text: 'برگرد درس را مرور کن؛ هر بخش را آرام آرام صدا بزن و بعد دوباره امتحان کن.' };
}

const toneColor = (pct: number) => (pct >= 80 ? '#10B981' : pct >= 50 ? '#F59E0B' : '#F43F5E');
const faClock = (ms: number) => `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`;

export default function LessonRealAssessment({
  language,
  lessonId,
  lessonTitle,
  situation,
  buildQuestions,
  onSpeak,
  backFallback,
  saveResult,
  speakCheck,
  addMissedToReview,
  recordErrors,
  readTopErrors,
  levelLabel,
  autoAdvanceMs = 750,
  stationIntroMs = 1700,
  buildRemedial,
  readBest,
}: Props) {
  const router = useRouter();
  const save = saveResult ?? saveRealAssessmentResult;
  const SpeakCheckComponent = speakCheck ?? LazySpeakCheck;
  const recordMisses = recordErrors ?? ((misses: Array<{ section: string; focus?: RealAssessmentFocus }>) => recordRealAssessmentErrors(language, misses));
  const readTop = readTopErrors ?? ((limit?: number) => readRealAssessmentErrorsTop(language, limit));
  const buildRemedialRef = useRef(buildRemedial);
  buildRemedialRef.current = buildRemedial;
  const readBestFn = readBest ?? (() => readRealAssessmentMap(language));

  const [attempt, setAttempt] = useState(0);
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 2147483647));
  const [phase, setPhase] = useState<'briefing' | 'running'>('briefing');
  const [reviewState, setReviewState] = useState<'idle' | 'adding' | 'added' | 'error'>('idle');
  const buildRef = useRef(buildQuestions);
  buildRef.current = buildQuestions;
  // Seeded builds: every fresh attempt presents a genuinely different draw from the same lesson.
  const questions = useMemo(() => buildRef.current(seed), [attempt, seed]);
  const stations = useMemo(() => groupIntoStations(questions), [questions]);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, boolean>>({});
  const [selected, setSelected] = useState<number | null>(null);
  const [orderBuilt, setOrderBuilt] = useState<number[]>([]);
  const [writeText, setWriteText] = useState('');
  const [matchSelected, setMatchSelected] = useState<number | null>(null);
  const [matchMap, setMatchMap] = useState<Record<number, number>>({});
  const [matchError, setMatchError] = useState<number | null>(null);
  const [topErrors, setTopErrors] = useState<RealAssessmentErrorEntry[]>([]);
  const [checked, setChecked] = useState(false);
  const [feedbackOk, setFeedbackOk] = useState<boolean | null>(null);
  const [finished, setFinished] = useState(false);
  const [best, setBest] = useState<RealAssessmentResult | null>(null);
  const [bestRecord, setBestRecord] = useState<{ percent: number; attempts?: number; mastered?: boolean } | null>(null);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [ringPct, setRingPct] = useState(0);
  const [bannerStation, setBannerStation] = useState<RealAssessmentStationId | null>(null);
  const [remedial, setRemedial] = useState<RealAssessmentQuestion | null>(null);
  const [remedialSelected, setRemedialSelected] = useState<number | null>(null);
  const [remedialChecked, setRemedialChecked] = useState(false);
  const [remedialOk, setRemedialOk] = useState<boolean | null>(null);
  const savedRef = useRef(false);
  const reviewRef = useRef(false);
  const startedAtRef = useRef(0);
  const missedFocusRef = useRef<Array<RealAssessmentFocus | undefined>>([]);
  const consecutiveWrongRef = useRef(0);
  const remedialUsedStationsRef = useRef<Set<string>>(new Set());
  const remedialPendingRef = useRef(false);
  const autoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bannerTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const total = questions.length;
  const current = questions[index];
  const correctCount = useMemo(() => Object.values(answers).filter(Boolean).length, [answers]);

  const currentStationIndex = useMemo(() => {
    for (let i = 0; i < stations.length; i += 1) {
      if (index >= stations[i]!.startIndex && index <= stations[i]!.endIndex) return i;
    }
    return Math.max(0, stations.length - 1);
  }, [index, stations]);
  const currentStation = stations[currentStationIndex];
  const sectionHint = current ? SECTION_HINTS[current.section] : '';
  const percentNow = total > 0 ? Math.round((correctCount / total) * 100) : 0;

  const sectionStats = useMemo(() => {
    const stats: Record<string, { correct: number; total: number }> = {};
    questions.forEach(question => {
      const entry = stats[question.section] ?? { correct: 0, total: 0 };
      entry.total += 1;
      if (answers[question.id]) entry.correct += 1;
      stats[question.section] = entry;
    });
    return stats;
  }, [questions, answers]);

  const stationStats = useMemo(() => stations.map(group => {
    const correct = group.questions.filter(question => answers[question.id]).length;
    const totalCount = group.questions.length;
    return { group, correct, total: totalCount, pct: totalCount > 0 ? Math.round((correct / totalCount) * 100) : 0 };
  }), [stations, answers]);

  // Best record for the briefing screen (best-effort).
  useEffect(() => {
    let alive = true;
    readBestFn().then(map => { if (alive) setBestRecord(map?.[lessonId] ?? null); }).catch(() => undefined);
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language, lessonId]);

  // Reset per-question state when the question changes; auto-play audio for listening items.
  useEffect(() => {
    setSelected(null);
    setOrderBuilt([]);
    setWriteText('');
    setMatchSelected(null);
    setMatchMap({});
    setMatchError(null);
    setChecked(false);
    setFeedbackOk(null);
    if (current?.kind === 'listen' && current.audioText) onSpeak(current.audioText, !!current.slowListen, () => undefined);
    else if (current?.kind === 'write' && current.audioText) onSpeak(current.audioText, false, () => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, attempt]);

  // Station-intro chip whenever a new station opens.
  useEffect(() => {
    if (phase !== 'running' || !currentStation) return;
    setBannerStation(currentStation.station.id);
    if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current);
    bannerTimerRef.current = setTimeout(() => setBannerStation(null), stationIntroMs);
    return () => { if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStationIndex, phase]);

  // Mastery ring count-up on the result screen (snaps instantly where rAF is unavailable, e.g. node tests).
  useEffect(() => {
    if (!finished) { setRingPct(0); return; }
    const target = percentNow;
    if (typeof requestAnimationFrame !== 'function') { setRingPct(target); return; }
    let raf = 0;
    const t0 = Date.now();
    const tick = () => {
      const k = Math.min(1, (Date.now() - t0) / 800);
      const eased = 1 - Math.pow(1 - k, 3);
      setRingPct(Math.round(target * eased));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [finished, percentNow]);

  useEffect(() => {
    if (!finished || savedRef.current) return;
    savedRef.current = true;
    const stat = (section: string) => sectionStats[section] ?? { correct: 0, total: 0 };
    const listenTotal = stat('شنیدن').total;
    const listenPct = listenTotal > 0 ? (100 * stat('شنیدن').correct) / listenTotal : 100;
    const writeAgg = { correct: stat('نگارش').correct + stat('دیکته').correct, total: stat('نگارش').total + stat('دیکته').total };
    const writePct = writeAgg.total > 0 ? (100 * writeAgg.correct) / writeAgg.total : 100;
    const overallPct = percentNow;
    const mastered = overallPct >= 75 && listenPct >= 80 && writePct >= 80;
    void save(language, lessonId, correctCount, total, { mastered }).then(setBest).catch(() => setBest(null));
    // Phase 2: wrongly answered lesson sentences are queued into the spaced-repetition deck automatically (best effort).
    if (addMissedToReview && !reviewRef.current) {
      reviewRef.current = true;
      const missedIds = [...new Set(questions.flatMap(question => {
        if (answers[question.id] !== false || !question.focus) return [] as string[];
        const focus = question.focus;
        if (focus.type === 'sentence') return [focus.id];
        return focus.sourceId ? [focus.sourceId] : [];
      }))];
      if (missedIds.length > 0) {
        setReviewState('adding');
        addMissedToReview(missedIds, lessonId).then(() => setReviewState('added')).catch(() => setReviewState('error'));
      }
    }
    // Error-analysis log: merge this attempt's misses into the local cumulative report.
    const misses = questions.filter(question => answers[question.id] === false).map(question => ({ section: question.section, ...(question.focus ? { focus: question.focus } : {}) }));
    if (misses.length > 0) void recordMisses(misses).then(() => readTop(5).then(setTopErrors)).catch(() => setTopErrors([]));
    else void readTop(5).then(setTopErrors).catch(() => setTopErrors([]));
  }, [finished, language, lessonId, correctCount, total, save, sectionStats, addMissedToReview, questions, answers, recordMisses, readTop, percentNow]);

  const noteResult = useCallback((ok: boolean, question: RealAssessmentQuestion) => {
    if (ok) { consecutiveWrongRef.current = 0; return; }
    consecutiveWrongRef.current += 1;
    missedFocusRef.current.push(question.focus);
    const stationId = currentStation?.station.id;
    if (stationId && !remedialUsedStationsRef.current.has(stationId) && consecutiveWrongRef.current >= 2 && buildRemedialRef.current) {
      remedialPendingRef.current = true;
    }
  }, [currentStation]);

  const answerMcq = (optionIndex: number) => {
    if (checked || !current || (current.kind !== 'mcq' && current.kind !== 'listen')) return;
    const ok = optionIndex === current.correctIndex;
    setSelected(optionIndex);
    setAnswers(previous => ({ ...previous, [current.id]: ok }));
    setFeedbackOk(ok);
    setChecked(true);
    noteResult(ok, current);
  };

  const togglePickedWord = (wordIndex: number) => setOrderBuilt(previous => (previous.includes(wordIndex) ? previous : [...previous, wordIndex]));
  const unpickBuiltWord = (position: number) => setOrderBuilt(previous => previous.filter((_, index) => index !== position));

  const answerSpeak = (score: number) => {
    if (checked || !current || current.kind !== 'speak') return;
    const ok = score >= 70;
    setAnswers(previous => ({ ...previous, [current.id]: ok }));
    setFeedbackOk(ok);
    setChecked(true);
    noteResult(ok, current);
  };

  const skipSpeak = () => {
    if (checked || !current || current.kind !== 'speak') return;
    setAnswers(previous => ({ ...previous, [current.id]: false }));
    setFeedbackOk(false);
    setChecked(true);
    noteResult(false, current);
  };

  const tapMatchLeft = (leftIndex: number) => {
    if (checked || !current || current.kind !== 'match') return;
    if (matchMap[leftIndex] !== undefined) return;
    setMatchSelected(previous => (previous === leftIndex ? null : leftIndex));
  };

  const tapMatchRight = (rightIndex: number) => {
    if (checked || !current || current.kind !== 'match') return;
    const usedRightIndexes = new Set(Object.values(matchMap));
    if (usedRightIndexes.has(rightIndex)) return;
    if (matchSelected === null) return;
    // rightOrder[rightIndex] is which pair the tapped right slot shows
    if (current.rightOrder[rightIndex] === matchSelected) {
      setMatchMap(previous => ({ ...previous, [matchSelected]: rightIndex }));
      setMatchSelected(null);
    } else {
      setMatchError(rightIndex);
      setTimeout(() => setMatchError(null), 650);
      setMatchSelected(null);
    }
  };

  const checkMatch = useCallback(() => {
    if (checked || !current || current.kind !== 'match') return;
    const complete = Object.keys(matchMap).length === current.pairs.length;
    const ok = complete && Object.entries(matchMap).every(([left, right]) => Number(left) === current.rightOrder[Number(right)]);
    setAnswers(previous => ({ ...previous, [current.id]: ok }));
    setFeedbackOk(ok);
    setChecked(true);
    noteResult(ok, current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [checked, current, matchMap, noteResult]);

  // Auto-check the matching board as soon as all four pairs are connected.
  useEffect(() => {
    if (current?.kind === 'match' && !checked && Object.keys(matchMap).length === current.pairs.length) checkMatch();
  }, [matchMap, current, checked, checkMatch]);

  const checkOrder = useCallback(() => {
    if (checked || !current || current.kind !== 'order' || orderBuilt.length !== current.correctOrder.length) return;
    const built = orderBuilt.map(wordIndex => current.words[wordIndex]);
    const ok = current.correctOrder.every((word, position) => built[position] === word);
    setAnswers(previous => ({ ...previous, [current.id]: ok }));
    setFeedbackOk(ok);
    setChecked(true);
    noteResult(ok, current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [checked, current, orderBuilt, noteResult]);

  // Auto-check word order the moment every tile is placed.
  useEffect(() => {
    if (current?.kind === 'order' && !checked && orderBuilt.length === current.correctOrder.length) checkOrder();
  }, [orderBuilt, current, checked, checkOrder]);

  const checkWrite = () => {
    if (checked || !current || current.kind !== 'write') return;
    const ok = gradeWriteAnswer(writeText, current.answers);
    setAnswers(previous => ({ ...previous, [current.id]: ok }));
    setFeedbackOk(ok);
    setChecked(true);
    noteResult(ok, current);
  };

  const goNext = useCallback(() => {
    if (index + 1 < total) {
      setIndex(value => value + 1);
    } else {
      setElapsedMs(Date.now() - startedAtRef.current);
      setFinished(true);
    }
  }, [index, total]);

  // A correct answer jumps ahead on its own; the button remains as an accelerator.
  const advanceRef = useRef<() => void>(() => undefined);
  advanceRef.current = () => {
    if (remedialPendingRef.current) {
      remedialPendingRef.current = false;
      const stationId = currentStation?.station.id;
      if (stationId) remedialUsedStationsRef.current.add(stationId);
      consecutiveWrongRef.current = 0;
      const built = buildRemedialRef.current?.(missedFocusRef.current) ?? null;
      if (built) {
        setRemedial(built);
        setRemedialSelected(null);
        setRemedialChecked(false);
        setRemedialOk(null);
        return;
      }
    }
    goNext();
  };

  useEffect(() => {
    if (!checked || !feedbackOk) return;
    if (autoTimerRef.current) clearTimeout(autoTimerRef.current);
    autoTimerRef.current = setTimeout(() => {
      autoTimerRef.current = null;
      advanceRef.current();
    }, autoAdvanceMs);
    return () => { if (autoTimerRef.current) { clearTimeout(autoTimerRef.current); autoTimerRef.current = null; } };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [checked, feedbackOk, index, autoAdvanceMs]);

  const nextQuestion = () => advanceRef.current();

  const answerRemedial = (optionIndex: number) => {
    if (remedialChecked || !remedial || remedial.kind !== 'mcq') return;
    const ok = optionIndex === remedial.correctIndex;
    setRemedialSelected(optionIndex);
    setRemedialOk(ok);
    setRemedialChecked(true);
  };

  const dismissRemedial = () => {
    setRemedial(null);
    goNext();
  };

  const startAssessment = () => {
    startedAtRef.current = Date.now();
    setPhase('running');
  };

  const restart = () => {
    savedRef.current = false;
    reviewRef.current = false;
    setAnswers({});
    setMatchSelected(null);
    setMatchMap({});
    setMatchError(null);
    setTopErrors([]);
    setIndex(0);
    setFinished(false);
    setBest(null);
    setReviewState('idle');
    setBannerStation(null);
    setRemedial(null);
    setRemedialSelected(null);
    setRemedialChecked(false);
    setRemedialOk(null);
    setElapsedMs(0);
    missedFocusRef.current = [];
    consecutiveWrongRef.current = 0;
    remedialUsedStationsRef.current = new Set();
    remedialPendingRef.current = false;
    startedAtRef.current = Date.now();
    setPhase('running');
    setSeed(Math.floor(Math.random() * 2147483647));
    setAttempt(value => value + 1);
  };

  if (total === 0) {
    return (
      <View style={styles.root}>
        <PageNavigation backFallback={backFallback} />
        <View style={styles.centerCard}>
          <Text style={styles.cardTitle}>سنجش این درس آماده نیست</Text>
          <Text style={styles.cardText}>محتوای این درس برای ساخت سنجش کافی نیست. بعداً دوباره سر بزن.</Text>
        </View>
      </View>
    );
  }

  const minutesEstimate = Math.max(1, Math.round(total * 0.25));

  if (phase === 'briefing') {
    return (
      <View style={styles.root}>
        <PageNavigation backFallback={backFallback} />
        <ScrollView contentContainerStyle={styles.briefScroll} showsVerticalScrollIndicator={false}>
          <Text style={styles.lessonEyebrow}>سنجش واقعی · {lessonTitle}</Text>
          <Text style={styles.briefTitle}>آمادهٔ سنجش مهارتی هستی؟</Text>
          <Text style={styles.situationText}>{situation}</Text>

          <View style={styles.briefStats}>
            <View style={styles.briefStatChip}>
              <ListChecks size={15} color={Palette.primaryDark} />
              <Text style={styles.briefStatText}>{fa(total)} سؤال</Text>
            </View>
            <View style={styles.briefStatChip}>
              <Flag size={15} color={Palette.primaryDark} />
              <Text style={styles.briefStatText}>{fa(stations.length)} ایستگاه</Text>
            </View>
            <View style={styles.briefStatChip}>
              <Timer size={15} color={Palette.primaryDark} />
              <Text style={styles.briefStatText}>~{fa(minutesEstimate)} دقیقه</Text>
            </View>
          </View>

          <View style={styles.briefCard}>
            <Text style={styles.sectionHeading}>چه چیزی در انتظارت است؟</Text>
            {stations.map(group => {
              const Icon = STATION_ICONS[group.station.id];
              return (
                <View key={group.station.id} style={styles.briefStationRow}>
                  <View style={styles.briefStationIcon}><Icon size={17} color={Palette.primaryDark} /></View>
                  <View style={styles.briefStationCopy}>
                    <Text style={styles.briefStationTitle}>{group.station.title}<Text style={styles.briefStationCount}>{` · ${fa(group.questions.length)} سؤال`}</Text></Text>
                    <Text style={styles.briefStationHint}>{group.station.hint}</Text>
                  </View>
                </View>
              );
            })}
            <Text style={styles.briefNote}>درست پاسخ می‌دهی ⇒ خودکار می‌رود سؤال بعد؛ با دو خطای پشت‌سرهم یک «سؤال کمکیِ بدون نمره» می‌آید.</Text>
          </View>

          <View style={styles.briefFooter}>
            <Text style={styles.briefBest}>
              {bestRecord
                ? `بهترین نتیجهٔ تو در این درس: ${fa(bestRecord.percent)}٪ · تلاش ${fa(bestRecord.attempts ?? 1)}${bestRecord.mastered ? ' · نشان تسلط' : ''}`
                : 'اولین تلاشت در این درس است — با آرامش برو جلو.'}
            </Text>
            <Text style={styles.briefNote}>نتیجه در پیشرفت درس تأثیری ندارد و فقط روی همین دستگاه ذخیره می‌شود.</Text>
          </View>

          <Pressable accessibilityRole="button" accessibilityLabel="شروع سنجش واقعی این درس" onPress={startAssessment} style={({ pressed }) => [styles.startButton, pressed && styles.pressed]}>
            <Play size={19} color="#FFFFFF" />
            <Text style={styles.startButtonText}>شروع سنجش</Text>
          </Pressable>
        </ScrollView>
      </View>
    );
  }

  if (finished) {
    const percent = percentNow;
    const band = bandFor(percent);
    const missedFocuses: RealAssessmentFocus[] = [];
    for (const question of questions) {
      if (answers[question.id] === false && question.focus && !missedFocuses.some(item => sameFocus(item, question.focus!))) missedFocuses.push(question.focus);
    }
    const ringColor = toneColor(percent);
    const ringRadius = 56;
    const ringCircumference = 2 * Math.PI * ringRadius;
    const timeText = faClock(elapsedMs);
    return (
      <View style={styles.root}>
        <PageNavigation backFallback={backFallback} />
        <ScrollView contentContainerStyle={styles.resultScroll} showsVerticalScrollIndicator={false}>
          <View style={styles.resultHero}>
            <View style={styles.resultRingWrap}>
              <Svg width={148} height={148} viewBox="0 0 148 148">
                <Circle cx={74} cy={74} r={ringRadius} stroke="#ECEEF4" strokeWidth={13} fill="none" />
                <Circle
                  cx={74}
                  cy={74}
                  r={ringRadius}
                  stroke={ringColor}
                  strokeWidth={13}
                  fill="none"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringCircumference * (1 - ringPct / 100)}
                  transform="rotate(-90 74 74)"
                />
              </Svg>
              <View style={styles.ringCenter} pointerEvents="none">
                <Text style={styles.resultPercent}>{fa(ringPct)}٪</Text>
                <Text style={styles.ringCaption}>امتیاز نهایی</Text>
              </View>
            </View>
            <Text style={styles.resultTitle}>{band.title}</Text>
            <Text style={styles.resultText}>{band.text}</Text>
            <Text style={styles.resultScore}>{fa(correctCount)} پاسخ درست از {fa(total)} سؤال</Text>
            {best ? <Text style={styles.resultBest}>{best.percent === percent ? 'این بهترین نتیجهٔ تو در این درس است' : `بهترین نتیجه‌ات: ${fa(best.percent)}٪`}{' · '}تلاش شمارهٔ {fa(best.attempts)}</Text> : <Text style={styles.resultBest}>در حال ثبت نتیجه…</Text>}
            <View style={styles.statStrip}>
              <View style={styles.statCell}>
                <Timer size={16} color={Palette.primaryDark} />
                <Text style={styles.statCellValue}>{fa(timeText)}</Text>
                <Text style={styles.statCellLabel}>زمان</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statCell}>
                <RotateCcw size={16} color={Palette.primaryDark} />
                <Text style={styles.statCellValue}>{best ? `تلاش ${fa(best.attempts)}` : '—'}</Text>
                <Text style={styles.statCellLabel}>شمار تلاش</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statCell}>
                <Trophy size={16} color={Palette.primaryDark} />
                <Text style={styles.statCellValue}>{best ? `${fa(best.percent)}٪` : `${fa(percent)}٪`}</Text>
                <Text style={styles.statCellLabel}>بهترین</Text>
              </View>
            </View>
          </View>

          {best?.mastered ? (
            <View style={styles.masteryBanner}>
              <Sparkles size={18} color="#92400E" />
              <Star size={16} color="#F59E0B" />
              <Text style={styles.masteryText}>نشان تسلط این درس را گرفتی — آمادهٔ درس بعدی هستی.</Text>
            </View>
          ) : null}

          <View style={styles.sectionBreakdown}>
            <Text style={styles.sectionHeading}>کارنامهٔ مهارتی این درس{levelLabel ? ` · سطح ${levelLabel}` : ''}</Text>
            {stationStats.map(({ group, correct, total: stationTotal, pct }) => {
              const Icon = STATION_ICONS[group.station.id];
              const fill = toneColor(pct);
              return (
                <View key={group.station.id} style={styles.stationRow}>
                  <View style={[styles.stationRowIcon, { backgroundColor: `${fill}1F` }]}><Icon size={15} color={fill} /></View>
                  <Text style={styles.stationRowTitle} numberOfLines={1}>{group.station.title}</Text>
                  <View style={styles.barTrack} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: pct }}>
                    <View style={[styles.barFill, { width: `${pct}%`, backgroundColor: fill }]} />
                  </View>
                  <Text style={styles.stationRowValue}>{fa(correct)}/{fa(stationTotal)}</Text>
                </View>
              );
            })}
          </View>

          <View style={styles.sectionBreakdown}>
            <Text style={styles.sectionHeading}>بیشترین اشتباهاتت</Text>
            {missedFocuses.length > 0 ? missedFocuses.slice(0, 5).map((focus, missedIndex) => (
              <View key={missedIndex} style={styles.missedRow}>
                <Text style={styles.missedText}>{focus.type === 'sentence' ? `${focus.text} — ${focus.fa}` : `${focus.word} — ${focus.meaning}`}</Text>
              </View>
            )) : <Text style={styles.missedText}>هیچ مورد غلطی نداشتی؛ شاهکار بود!</Text>}
          </View>
          <View style={styles.sectionBreakdown}>
            <Text style={styles.sectionHeading}>کارنامهٔ خطاهای پرتکرار تو</Text>
            {topErrors.length > 0
              ? topErrors.map((entry, errorIndex) => (
                <View key={errorIndex} style={styles.errorRow}>
                  <Text style={styles.errorRowLabel}>{entry.kind === 'section' ? `بخش: ${entry.label}` : entry.kind === 'vocab' ? `واژه: ${entry.label}` : `جمله: ${entry.label}`}</Text>
                  <View style={styles.errorCountChip}><Text style={styles.errorCountText}>{fa(entry.count)} بار</Text></View>
                </View>
              ))
              : <Text style={styles.missedText}>هنوز خطایی در این زبان ثبت نشده است.</Text>}
            <Text style={styles.cardCaption}>بر اساس همهٔ سنجش‌های واقعی این زبان، روی همین دستگاه.</Text>
            {VOCAB_PATH[language] ? (
              <Pressable accessibilityRole="button" accessibilityLabel="مرور واژگان پرتکرار مشکل‌دار" style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]} onPress={() => router.push(VOCAB_PATH[language] as never)}>
                <BookOpenCheck size={17} color={Palette.primaryDark} />
                <Text style={styles.secondaryButtonText}>مرور همین‌ها (واژگان)</Text>
              </Pressable>
            ) : null}
            {addMissedToReview && missedFocuses.length > 0
              ? (reviewState === 'adding'
                  ? <Text style={styles.reviewHint}>در حال افزودن جمله‌های اشتباهت به مرورِ فاصله‌دار…</Text>
                  : reviewState === 'added'
                    ? <Text style={styles.reviewHint}>جمله‌های اشتباهت خودکار به مرورِ فاصله‌دار اضافه شدند.</Text>
                    : reviewState === 'error'
                      ? <Text style={styles.errorInline}>افزودن به مرور انجام نشد؛ نگران نباش، این تمرین از محتوای همین درس ساخته شده است.</Text>
                      : null)
              : null}
          </View>
          <View style={styles.resultActions}>
            <Pressable accessibilityRole="button" style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]} onPress={restart}>
              <RotateCcw size={17} color="#FFFFFF" />
              <Text style={styles.primaryButtonText}>تلاش دوباره</Text>
            </Pressable>
            <Pressable accessibilityRole="button" style={({ pressed }) => [styles.ghostButton, pressed && styles.pressed]} onPress={() => router.push({ pathname: LESSON_PATH[language], params: { id: lessonId } } as never)}>
              <BookOpenCheck size={17} color={Palette.primaryDark} />
              <Text style={styles.ghostButtonText}>مرور بخش‌های ضعیف</Text>
            </Pressable>
            <Pressable accessibilityRole="button" style={({ pressed }) => [styles.ghostButton, pressed && styles.pressed]} onPress={() => router.back()}>
              <ArrowLeft size={17} color={Palette.primaryDark} />
              <Text style={styles.ghostButtonText}>بازگشت به فهرست درس‌ها</Text>
            </Pressable>
          </View>
        </ScrollView>
      </View>
    );
  }

  const renderMcqOptions = (
    options: string[],
    correctIndex: number,
    selectedOption: number | null,
    isChecked: boolean,
    onPick: (optionIndex: number) => void,
  ) => (
    <View style={styles.options}>
      {options.map((option, optionIndex) => {
        const isSelected = selectedOption === optionIndex;
        const isCorrectOption = isChecked && optionIndex === correctIndex;
        const isWrongPick = isChecked && isSelected && optionIndex !== correctIndex;
        return (
          <Pressable
            key={optionIndex}
            accessibilityRole="radio"
            accessibilityState={{ checked: isSelected, disabled: isChecked }}
            disabled={isChecked}
            onPress={() => onPick(optionIndex)}
            style={({ pressed }) => [styles.option, isCorrectOption && styles.optionCorrect, isWrongPick && styles.optionWrong, !isChecked && pressed && styles.optionPressed]}
          >
            <View style={[styles.optionMark, isCorrectOption && styles.optionMarkCorrect, isWrongPick && styles.optionMarkWrong]}>
              {isCorrectOption ? <Check size={14} color="#FFFFFF" /> : isWrongPick ? <X size={14} color="#FFFFFF" /> : <Text style={styles.optionMarkText}>{fa(optionIndex + 1)}</Text>}
            </View>
            <Text style={styles.optionText}>{option}</Text>
          </Pressable>
        );
      })}
    </View>
  );

  const renderRemedialCard = (): ReactNode => {
    if (!remedial) return null;
    return (
      <View style={styles.card}>
        <View style={styles.remedialChip}>
          <Sparkles size={13} color="#92400E" />
          <Text style={styles.remedialChipText}>سؤال کمکی · بدون نمره</Text>
        </View>
        <Text style={styles.prompt}>{remedial.promptFa}</Text>
        {remedial.kind === 'mcq' || remedial.kind === 'listen' ? renderMcqOptions(remedial.options, remedial.correctIndex, remedialSelected, remedialChecked, answerRemedial) : null}
        {remedialChecked && (
          <View style={[styles.feedback, remedialOk ? styles.feedbackOk : styles.feedbackWrong]}>
            <View style={styles.feedbackHead}>
              {remedialOk ? <Check size={16} color="#047857" /> : <X size={16} color="#B4233B" />}
              <Text style={[styles.feedbackTitle, remedialOk ? styles.feedbackTitleOk : styles.feedbackTitleWrong]}>{remedialOk ? 'همینه! حالا برمی‌گردیم سراغ مسیر.' : 'درستش این بود؛ مرور کوتاهی بکن و ادامه بده.'}</Text>
            </View>
            <Text style={styles.feedbackText}>{remedial.explanationFa}</Text>
            <Pressable accessibilityRole="button" style={({ pressed }) => [styles.primaryButton, styles.feedbackNext, pressed && styles.pressed]} onPress={dismissRemedial}>
              <Text style={styles.primaryButtonText}>ادامهٔ مسیر</Text>
              <ChevronLeft size={17} color="#FFFFFF" />
            </Pressable>
          </View>
        )}
      </View>
    );
  };

  const renderQuestionCard = (): ReactNode => {
    if (!current) return null;
    return (
      <View style={styles.card}>
        {(current.kind === 'listen' || (current.kind === 'write' && !!current.audioText)) ? (
          <Pressable accessibilityRole="button" accessibilityLabel="پخش صدای عبارت درس" style={({ pressed }) => [styles.listenButton, pressed && styles.pressed]} onPress={() => onSpeak(current.audioText ?? '', current.kind === 'listen' && !!current.slowListen, () => undefined)}>
            <Volume2 size={26} color="#FFFFFF" />
            <Text style={styles.listenText}>{current.kind === 'listen' && current.slowListen ? 'پخش صدا (آهسته)' : 'پخش صدا'}</Text>
          </Pressable>
        ) : null}

        {(current.kind === 'mcq' || current.kind === 'listen') && <Text style={styles.prompt}>{current.promptFa}</Text>}

        {(current.kind === 'mcq' || current.kind === 'listen') && renderMcqOptions(current.options, current.correctIndex, selected, checked, answerMcq)}

        {current.kind === 'order' && (
          <>
            <Text style={styles.prompt}>{current.promptFa}</Text>
            <View style={styles.builtRow}>
              <Text style={styles.builtLabel}>جملهٔ تو:</Text>
              <View style={styles.chipsWrap}>
                {orderBuilt.length === 0 ? <Text style={styles.emptyBuilt}>واژه‌ها را به ترتیب لمس کن</Text>
                  : orderBuilt.map((wordIndex, position) => (
                    <Pressable key={`built-${position}`} accessibilityRole="button" disabled={checked} onPress={() => unpickBuiltWord(position)} style={styles.builtChip}>
                      <Text style={styles.builtChipText}>{current.words[wordIndex]}</Text>
                    </Pressable>
                  ))}
              </View>
            </View>
            <View style={styles.chipsWrap}>
              {current.words.map((word, wordIndex) => {
                const picked = orderBuilt.includes(wordIndex);
                return (
                  <Pressable key={`pick-${wordIndex}`} accessibilityRole="button" accessibilityState={{ selected: picked }} disabled={checked || picked} onPress={() => togglePickedWord(wordIndex)} style={[styles.wordChip, picked && styles.wordChipPicked]}>
                    <Text style={[styles.wordChipText, picked && styles.wordChipTextPicked]}>{word}</Text>
                  </Pressable>
                );
              })}
            </View>
          </>
        )}

        {current.kind === 'write' && (
          <>
            <Text style={styles.prompt}>{current.promptFa}</Text>
            <TextInput
              value={writeText}
              onChangeText={setWriteText}
              placeholder="عبارت را اینجا بنویس…"
              placeholderTextColor="#A5ACB8"
              autoCapitalize="none"
              autoCorrect={false}
              editable={!checked}
              style={styles.textInput}
            />
            {!checked && (
              <Pressable accessibilityRole="button" accessibilityState={{ disabled: !writeText.trim() }} disabled={!writeText.trim()} style={({ pressed }) => [styles.secondaryButton, !writeText.trim() && styles.buttonDisabled, pressed && styles.pressed]} onPress={checkWrite}>
                <Text style={styles.secondaryButtonText}>ثبت پاسخ</Text>
              </Pressable>
            )}
          </>
        )}

        {current.kind === 'speak' && (
          <>
            <Text style={styles.prompt}>{current.promptFa}</Text>
            {!checked ? (
              <>
                <Suspense fallback={<View style={styles.centerMini}><ActivityIndicator color={Palette.primary} /></View>}>
                  <SpeakCheckComponent text={current.audioText ?? ''} locale={SPEAK_LOCALE[language]} accent={Palette.primary} compact onResult={result => answerSpeak(result.score)} />
                </Suspense>
                <Pressable accessibilityRole="button" accessibilityLabel="فعلاً نمی‌خواهم بگویم" style={({ pressed }) => [styles.secondaryButton, styles.skipSpeakButton, pressed && styles.pressed]} onPress={skipSpeak}>
                  <Text style={styles.secondaryButtonText}>نمی‌خواهم بگویم؛ بدون امتیاز</Text>
                </Pressable>
              </>
            ) : null}
          </>
        )}

        {current.kind === 'match' && (
          <>
            <Text style={styles.prompt}>{current.promptFa}</Text>
            <View style={styles.matchBoard}>
              <View style={styles.matchColumn}>
                {current.pairs.map((pair, leftIndex) => {
                  const isMatched = matchMap[leftIndex] !== undefined;
                  const isSelected = matchSelected === leftIndex;
                  return (
                    <Pressable key={`ml-${leftIndex}`} accessibilityRole="button" accessibilityState={{ selected: isSelected, disabled: isMatched }} disabled={checked || isMatched} onPress={() => tapMatchLeft(leftIndex)} style={[styles.matchItem, isSelected && styles.matchItemSelected, isMatched && styles.matchItemMatched]}>
                      <Text style={[styles.matchItemText, isSelected && styles.matchItemTextSelected]}>{pair.left}</Text>
                    </Pressable>
                  );
                })}
              </View>
              <View style={styles.matchColumn}>
                {current.rightOrder.map((pairIndex, rightIndex) => {
                  const isUsed = Object.values(matchMap).includes(rightIndex);
                  const isError = matchError === rightIndex;
                  return (
                    <Pressable key={`mr-${rightIndex}`} accessibilityRole="button" accessibilityState={{ disabled: isUsed }} disabled={checked || isUsed} onPress={() => tapMatchRight(rightIndex)} style={[styles.matchItem, isUsed && styles.matchItemMatched, isError && styles.matchItemError]}>
                      <Text style={styles.matchItemText}>{current.pairs[pairIndex]!.right}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
            <Text style={styles.matchHint}>هر جفت که می‌بندی، خودش بررسی می‌شود.</Text>
          </>
        )}

        {checked && (
          <View style={[styles.feedback, feedbackOk ? styles.feedbackOk : styles.feedbackWrong]}>
            <View style={styles.feedbackHead}>
              {feedbackOk ? <Check size={16} color="#047857" /> : <X size={16} color="#B4233B" />}
              <Text style={[styles.feedbackTitle, feedbackOk ? styles.feedbackTitleOk : styles.feedbackTitleWrong]}>{feedbackOk ? 'درست بود!' : 'این یکی نه؛ پاسخ درست را ببین:'}</Text>
            </View>
            <Text style={styles.feedbackText}>{current.explanationFa}</Text>
            <Pressable accessibilityRole="button" style={({ pressed }) => [styles.primaryButton, styles.feedbackNext, pressed && styles.pressed]} onPress={nextQuestion}>
              <Text style={styles.primaryButtonText}>{index + 1 < total ? 'سؤال بعدی' : 'دیدن نتیجه'}</Text>
              <ChevronLeft size={17} color="#FFFFFF" />
            </Pressable>
          </View>
        )}
      </View>
    );
  };

  return (
    <View style={styles.root}>
      <PageNavigation backFallback={backFallback} />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <View style={styles.headerBlock}>
          <View style={styles.eyebrowRow}>
            <Text style={styles.lessonEyebrow}>سنجش واقعی · {lessonTitle}</Text>
            <View style={styles.correctChip} accessibilityLabel={`${fa(correctCount)} پاسخ درست تا اینجا`}>
              <Check size={12} color="#047857" />
              <Text style={styles.correctChipText}>{fa(correctCount)}</Text>
            </View>
          </View>
          <View style={styles.progressRow}>
            <Text style={styles.progressText}>{fa(index + 1)} از {fa(total)}</Text>
            <ProgressTrack value={((index + 1) / total) * 100} height={5} />
          </View>
          <View style={styles.rail} accessible accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: stations.length, now: currentStationIndex + 1 }}>
            {stations.map((group, stationIndex) => {
              const done = stationIndex < currentStationIndex;
              const active = stationIndex === currentStationIndex;
              return (
                <Fragment key={group.station.id}>
                  {stationIndex > 0 && <View style={[styles.railLine, stationIndex <= currentStationIndex && styles.railLineDone]} />}
                  <View style={[styles.railNode, done && styles.railNodeDone, active && styles.railNodeActive]}>
                    {done ? <Check size={13} color="#FFFFFF" /> : <Text style={[styles.railNodeText, active && styles.railNodeTextActive]}>{fa(stationIndex + 1)}</Text>}
                  </View>
                </Fragment>
              );
            })}
          </View>
          <Text style={styles.stationLine}>ایستگاه {fa(currentStationIndex + 1)} از {fa(stations.length)} · {currentStation?.station.title}</Text>
          {bannerStation ? (
            <View style={styles.banner}>
              {(() => { const Icon = STATION_ICONS[bannerStation]; return <Icon size={15} color={Palette.primaryDark} />; })()}
              <Text style={styles.bannerText}>{stations.find(group => group.station.id === bannerStation)?.station.title}</Text>
              <Text style={styles.bannerHint}>{SECTION_HINTS[current?.section ?? ''] ?? ''}</Text>
            </View>
          ) : null}
        </View>
        {remedial ? renderRemedialCard() : renderQuestionCard()}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Palette.canvas },
  content: { padding: Spacing.md, paddingBottom: Spacing.xxl, gap: Spacing.md, width: '100%', maxWidth: 640, alignSelf: 'center' },
  centerCard: { margin: Spacing.lg, borderRadius: Radius.lg, borderWidth: 1, borderColor: Palette.border, backgroundColor: Palette.surface, padding: Spacing.lg, gap: 8 },
  cardTitle: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.md, color: Palette.ink, textAlign: 'right', writingDirection: 'rtl' },
  cardText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, color: Palette.text, textAlign: 'right', writingDirection: 'rtl', lineHeight: 22 },
  headerBlock: { gap: 8 },
  eyebrowRow: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  lessonEyebrow: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, color: Palette.muted, textAlign: 'right', writingDirection: 'rtl', flexShrink: 1 },
  situationText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, color: Palette.text, textAlign: 'right', writingDirection: 'rtl', lineHeight: 18 },
  correctChip: { flexDirection: 'row-reverse', alignItems: 'center', gap: 5, borderRadius: 999, backgroundColor: '#ECFDF5', borderWidth: 1, borderColor: '#A7F3D0', paddingHorizontal: 10, paddingVertical: 4 },
  correctChipText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, color: '#047857' },
  progressRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 10 },
  progressText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, color: Palette.primaryDark, minWidth: 44, textAlign: 'center' },
  rail: { flexDirection: 'row-reverse', alignItems: 'center', marginTop: 2 },
  railLine: { flex: 1, height: 3, borderRadius: 2, backgroundColor: '#E4E6EC' },
  railLineDone: { backgroundColor: '#34D399' },
  railNode: { width: 26, height: 26, borderRadius: 13, borderWidth: 1.5, borderColor: '#D7DAE2', backgroundColor: Palette.surface, alignItems: 'center', justifyContent: 'center' },
  railNodeDone: { borderColor: '#10B981', backgroundColor: '#10B981' },
  railNodeActive: { borderColor: Palette.primary, backgroundColor: '#EEF0FF' },
  railNodeText: { fontFamily: Typography.fontFamily, fontSize: 11, color: Palette.muted },
  railNodeTextActive: { color: Palette.primaryDark },
  stationLine: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, color: Palette.primaryDark, textAlign: 'right', writingDirection: 'rtl' },
  banner: { flexDirection: 'row-reverse', alignItems: 'center', gap: 8, alignSelf: 'flex-end', backgroundColor: Palette.primarySoft, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8, maxWidth: '100%' },
  bannerText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, color: Palette.primaryDark },
  bannerHint: { flexShrink: 1, fontFamily: Typography.fontFamily, fontSize: 10, color: Palette.primaryDark, textAlign: 'right', writingDirection: 'rtl' },
  card: { gap: 14, borderRadius: Radius.lg, borderWidth: 1, borderColor: Palette.border, backgroundColor: Palette.surface, padding: Spacing.md },
  prompt: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.md, color: Palette.ink, textAlign: 'right', writingDirection: 'rtl', lineHeight: 26 },
  listenButton: { alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 18, backgroundColor: Palette.primary, paddingHorizontal: 22, paddingVertical: 14 },
  listenText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.md, color: '#FFFFFF' },
  options: { gap: 10 },
  option: { flexDirection: 'row-reverse', alignItems: 'center', gap: 10, minHeight: 52, borderRadius: Radius.md, borderWidth: 1, borderColor: Palette.border, backgroundColor: Palette.surfaceMuted, paddingHorizontal: 12, paddingVertical: 10 },
  optionPressed: { backgroundColor: '#EDE9FE' },
  optionCorrect: { backgroundColor: '#ECFDF5', borderColor: '#34D399' },
  optionWrong: { backgroundColor: Palette.dangerSoft ?? '#FFF0F2', borderColor: '#FCA5A5' },
  optionMark: { width: 28, height: 28, borderRadius: 9, backgroundColor: Palette.primarySoft, alignItems: 'center', justifyContent: 'center' },
  optionMarkCorrect: { backgroundColor: '#10B981' },
  optionMarkWrong: { backgroundColor: '#F43F5E' },
  optionMarkText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, color: Palette.primaryDark },
  optionText: { flex: 1, fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, color: Palette.ink, textAlign: 'right', writingDirection: 'rtl', lineHeight: 22 },
  chipsWrap: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 8 },
  builtRow: { gap: 8, borderRadius: Radius.md, borderWidth: 1, borderColor: Palette.border, borderStyle: 'dashed', padding: 10 },
  builtLabel: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, color: Palette.text, textAlign: 'right', writingDirection: 'rtl' },
  emptyBuilt: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, color: '#A5ACB8', textAlign: 'right', writingDirection: 'rtl' },
  builtChip: { borderRadius: 10, backgroundColor: Palette.primarySoft, borderWidth: 1, borderColor: Palette.primary, paddingHorizontal: 12, paddingVertical: 8 },
  builtChipText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, color: Palette.primaryDark },
  wordChip: { borderRadius: 10, backgroundColor: Palette.surfaceMuted, borderWidth: 1, borderColor: Palette.border, paddingHorizontal: 12, paddingVertical: 8 },
  wordChipText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, color: Palette.ink },
  wordChipPicked: { opacity: 0.35, backgroundColor: Palette.surfaceMuted },
  wordChipTextPicked: { color: Palette.muted },
  secondaryButton: { alignSelf: 'flex-start', borderRadius: 12, backgroundColor: Palette.primarySoft, paddingHorizontal: 18, paddingVertical: 10 },
  secondaryButtonText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, color: Palette.primaryDark },
  buttonDisabled: { opacity: 0.45 },
  pressed: { opacity: 0.85 },
  textInput: { minHeight: 54, borderRadius: Radius.md, borderWidth: 1, borderColor: Palette.border, backgroundColor: Palette.surfaceMuted, paddingHorizontal: 14, paddingVertical: 12, fontFamily: Typography.fontFamily, fontSize: Typography.sizes.md, color: Palette.ink, textAlign: 'right', writingDirection: 'rtl' },
  matchHint: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, color: Palette.muted, textAlign: 'right', writingDirection: 'rtl' },
  remedialChip: { flexDirection: 'row-reverse', alignItems: 'center', gap: 6, alignSelf: 'flex-start', backgroundColor: '#FFFBEB', borderWidth: 1, borderColor: '#FDE68A', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 5 },
  remedialChipText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, color: '#92400E' },
  feedback: { gap: 10, borderRadius: Radius.md, borderWidth: 1, padding: 12 },
  feedbackOk: { backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' },
  feedbackWrong: { backgroundColor: '#FFF7F7', borderColor: '#FECACA' },
  feedbackHead: { flexDirection: 'row-reverse', alignItems: 'center', gap: 6 },
  feedbackTitle: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, flexShrink: 1, textAlign: 'right', writingDirection: 'rtl' },
  feedbackTitleOk: { color: '#047857' },
  feedbackTitleWrong: { color: '#B4233B' },
  feedbackText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, color: Palette.text, textAlign: 'right', writingDirection: 'rtl', lineHeight: 22 },
  feedbackNext: { alignSelf: 'flex-start' },
  primaryButton: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 14, backgroundColor: Palette.primary, paddingHorizontal: 22, paddingVertical: 13 },
  primaryButtonText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, color: '#FFFFFF' },
  resultScroll: { padding: Spacing.lg, gap: Spacing.md, width: '100%', maxWidth: 560, alignSelf: 'center' },
  resultHero: { alignItems: 'center', gap: 10, borderRadius: Radius.lg, borderWidth: 1, borderColor: Palette.border, backgroundColor: Palette.surface, padding: Spacing.xl },
  resultRingWrap: { width: 148, height: 148, alignItems: 'center', justifyContent: 'center' },
  ringCenter: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  resultPercent: { fontFamily: Typography.fontFamily, fontSize: 38, lineHeight: 44, color: Palette.ink },
  ringCaption: { fontFamily: Typography.fontFamily, fontSize: 10, color: Palette.muted },
  resultTitle: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.lg, color: Palette.ink },
  resultText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, color: Palette.text, textAlign: 'center', writingDirection: 'rtl', lineHeight: 22 },
  resultScore: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, color: Palette.primaryDark },
  resultBest: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, color: Palette.muted },
  statStrip: { flexDirection: 'row-reverse', alignItems: 'center', marginTop: 4, borderRadius: Radius.md, borderWidth: 1, borderColor: Palette.border, backgroundColor: Palette.surfaceMuted, paddingVertical: 10, paddingHorizontal: 6, alignSelf: 'stretch' },
  statCell: { flex: 1, alignItems: 'center', gap: 3 },
  statDivider: { width: 1, alignSelf: 'stretch', backgroundColor: Palette.border },
  statCellValue: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, color: Palette.ink },
  statCellLabel: { fontFamily: Typography.fontFamily, fontSize: 10, color: Palette.muted },
  sectionBreakdown: { gap: 8, borderRadius: Radius.lg, borderWidth: 1, borderColor: Palette.border, backgroundColor: Palette.surface, padding: Spacing.md },
  masteryBanner: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: Radius.lg, borderWidth: 1, borderColor: '#FDE68A', backgroundColor: '#FFFBEB', paddingVertical: 12, paddingHorizontal: Spacing.md },
  masteryText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, color: '#92400E', textAlign: 'center', writingDirection: 'rtl' },
  stationRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 8, paddingVertical: 6, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Palette.border },
  stationRowIcon: { width: 28, height: 28, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  stationRowTitle: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, color: Palette.text, flexShrink: 0, minWidth: 88, textAlign: 'right', writingDirection: 'rtl' },
  barTrack: { flex: 1, height: 8, borderRadius: 4, backgroundColor: '#ECEEF4', overflow: 'hidden' },
  barFill: { height: 8, borderRadius: 4 },
  stationRowValue: { width: 44, textAlign: 'center', fontFamily: Typography.fontFamily, fontSize: 11, color: Palette.primaryDark },
  missedRow: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Palette.border, paddingVertical: 8 },
  missedText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, color: Palette.text, textAlign: 'right', writingDirection: 'rtl', lineHeight: 20 },
  reviewHint: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, color: Palette.primaryDark, textAlign: 'right', writingDirection: 'rtl', lineHeight: 20 },
  errorRow: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', gap: 10, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Palette.border, paddingVertical: 8 },
  errorRowLabel: { flex: 1, fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, color: Palette.text, textAlign: 'right', writingDirection: 'rtl', lineHeight: 19 },
  errorCountChip: { borderRadius: 999, backgroundColor: '#FFF1F2', borderWidth: 1, borderColor: '#FECDD3', paddingHorizontal: 10, paddingVertical: 3 },
  errorCountText: { fontFamily: Typography.fontFamily, fontSize: 10, color: '#B4233B' },
  cardCaption: { fontFamily: Typography.fontFamily, fontSize: 10, color: Palette.muted, textAlign: 'right', writingDirection: 'rtl' },
  centerMini: { paddingVertical: 24, alignItems: 'center' },
  matchBoard: { flexDirection: 'row-reverse', gap: Spacing.md },
  matchColumn: { flex: 1, gap: 8 },
  matchItem: { borderRadius: Radius.md, borderWidth: 1.5, borderColor: Palette.border, backgroundColor: Palette.surface, paddingVertical: 12, paddingHorizontal: 10, alignItems: 'center' },
  matchItemSelected: { borderColor: Palette.primary, backgroundColor: '#EEF2FF' },
  matchItemMatched: { borderColor: '#A7F3D0', backgroundColor: '#ECFDF5', opacity: 0.75 },
  matchItemError: { borderColor: '#FDA4AF', backgroundColor: '#FFF1F2' },
  matchItemText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, color: Palette.text, textAlign: 'center' },
  matchItemTextSelected: { color: Palette.primaryDark },
  skipSpeakButton: { alignSelf: 'center', backgroundColor: 'transparent' },
  errorInline: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, color: '#B4233B', textAlign: 'right', writingDirection: 'rtl' },
  sectionHeading: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, color: Palette.ink, textAlign: 'right', writingDirection: 'rtl' },
  resultActions: { gap: 10 },
  ghostButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 14, borderWidth: 1, borderColor: Palette.border, backgroundColor: Palette.surface, paddingVertical: 13 },
  ghostButtonText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, color: Palette.primaryDark },
  briefScroll: { padding: Spacing.lg, paddingBottom: Spacing.xxl, gap: Spacing.md, width: '100%', maxWidth: 640, alignSelf: 'center' },
  briefTitle: { fontFamily: Typography.fontFamily, fontSize: 26, lineHeight: 36, color: Palette.ink, textAlign: 'right', writingDirection: 'rtl' },
  briefStats: { flexDirection: 'row-reverse', gap: 8, flexWrap: 'wrap' },
  briefStatChip: { flexDirection: 'row-reverse', alignItems: 'center', gap: 6, backgroundColor: Palette.surface, borderWidth: 1, borderColor: Palette.border, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7 },
  briefStatText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, color: Palette.primaryDark },
  briefCard: { gap: 10, borderRadius: Radius.lg, borderWidth: 1, borderColor: Palette.border, backgroundColor: Palette.surface, padding: Spacing.md },
  briefStationRow: { flexDirection: 'row-reverse', alignItems: 'flex-start', gap: 10 },
  briefStationIcon: { width: 32, height: 32, borderRadius: 10, backgroundColor: Palette.primarySoft, alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  briefStationCopy: { flex: 1, gap: 2 },
  briefStationTitle: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, color: Palette.ink, textAlign: 'right', writingDirection: 'rtl' },
  briefStationCount: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, color: Palette.muted },
  briefStationHint: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, color: Palette.text, textAlign: 'right', writingDirection: 'rtl', lineHeight: 19 },
  briefFooter: { gap: 4 },
  briefBest: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, color: Palette.primaryDark, textAlign: 'right', writingDirection: 'rtl', lineHeight: 21 },
  briefNote: { fontFamily: Typography.fontFamily, fontSize: 11, color: Palette.muted, textAlign: 'right', writingDirection: 'rtl', lineHeight: 18 },
  startButton: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: 10, borderRadius: 16, backgroundColor: Palette.primary, paddingVertical: 16 },
  startButtonText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.lg, color: '#FFFFFF' },
});
