import { Suspense, lazy, useEffect, useMemo, useRef, useState, type ComponentType } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { LocalizedText as Text } from '@/components/LocalizedText';
import { ArrowLeft, BookOpenCheck, Check, ChevronLeft, RotateCcw, Sparkles, Volume2, X } from 'lucide-react-native';
import { PageNavigation } from '@/components/PageNavigation';
import { ProgressTrack } from '@/components/ProgressTrack';
import { EnglishPalette as Palette } from '@/components/EnglishSupplementTask';
import { Radius, Spacing, Typography } from '@/lib/theme';
import { toPersianDigits as fa } from '@/lib/format';
import { gradeWriteAnswer, readRealAssessmentErrorsTop, recordRealAssessmentErrors, saveRealAssessmentResult, type RealAssessmentErrorEntry, type RealAssessmentFocus, type RealAssessmentQuestion, type RealAssessmentResult } from '@/lib/realAssessment';

/** On-demand «بگو» checker (mic + native recognizer); only mounted for the speaking question. */
const LazySpeakCheck = lazy(() => import('@/components/SpeakCheck'));

export interface RealAssessmentSpeakCheckProps {
  text: string;
  locale: string;
  accent?: string;
  compact?: boolean;
  onResult?: (result: { score: number }) => void;
}
const SPEAK_LOCALE: Record<'en' | 'ru' | 'ar', string> = { en: 'en-US', ru: 'ru-RU', ar: 'ar-SA' };
const LESSON_PATH: Record<'en' | 'ru' | 'ar', string> = { en: '/course/lesson', ru: '/learn/ru/lesson', ar: '/learn/ar/lesson' };
const VOCAB_PATH: Record<'en' | 'ru' | 'ar', string> = { en: '/learn/en/vocabulary', ru: '/learn/ru/vocabulary', ar: '/learn/ar/vocabulary' };
const sameFocus = (a: RealAssessmentFocus, b: RealAssessmentFocus) =>
  a.type === b.type && (a.type === 'sentence' ? a.id === (b as typeof a).id : a.word === (b as typeof a).word && a.meaning === (b as typeof a).meaning);

/**
 * «سنجش واقعی» — the full end-of-lesson assessment player.
 * One question at a time, immediate feedback, section labels, and a score screen
 * that stores the learner's best result locally (never touches lesson progress).
 */
export type RealAssessmentSpeak = (text: string, slow: boolean, onDone: () => void) => void;

interface Props {
  language: 'en' | 'ru' | 'ar';
  lessonId: string;
  lessonTitle: string;
  situation: string;
  buildQuestions: (seed: number) => RealAssessmentQuestion[];
  onSpeak: RealAssessmentSpeak;
  backFallback: string;
  /** Injected for tests; defaults to the real store. */
  saveResult?: (language: 'en' | 'ru' | 'ar', lessonId: string, correct: number, total: number, extra?: { mastered?: boolean }) => Promise<RealAssessmentResult>;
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

export default function LessonRealAssessment({ language, lessonId, lessonTitle, situation, buildQuestions, onSpeak, backFallback, saveResult, speakCheck, addMissedToReview, recordErrors, readTopErrors, levelLabel }: Props) {
  const router = useRouter();
  const save = saveResult ?? saveRealAssessmentResult;
  const SpeakCheckComponent = speakCheck ?? LazySpeakCheck;
  const recordMisses = recordErrors ?? ((misses: Array<{ section: string; focus?: RealAssessmentFocus }>) => recordRealAssessmentErrors(language, misses));
  const readTop = readTopErrors ?? ((limit?: number) => readRealAssessmentErrorsTop(language, limit));
  const [attempt, setAttempt] = useState(0);
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 2147483647));
  const [reviewState, setReviewState] = useState<'idle' | 'adding' | 'added' | 'error'>('idle');
  const buildRef = useRef(buildQuestions);
  buildRef.current = buildQuestions;
  // Seeded builds: every fresh attempt presents a genuinely different draw from the same lesson.
  const questions = useMemo(() => buildRef.current(seed), [attempt, seed]);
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
  const savedRef = useRef(false);
  const reviewRef = useRef(false);

  const total = questions.length;
  const current = questions[index];
  const correctCount = useMemo(() => Object.values(answers).filter(Boolean).length, [answers]);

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
  }, [index, attempt]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!finished || savedRef.current) return;
    savedRef.current = true;
    const stat = (section: string) => sectionStats[section] ?? { correct: 0, total: 0 };
    const listenTotal = stat('شنیدن').total;
    const listenPct = listenTotal > 0 ? (100 * stat('شنیدن').correct) / listenTotal : 100;
    const writeAgg = { correct: stat('نگارش').correct + stat('دیکته').correct, total: stat('نگارش').total + stat('دیکته').total };
    const writePct = writeAgg.total > 0 ? (100 * writeAgg.correct) / writeAgg.total : 100;
    const overallPct = total > 0 ? (100 * correctCount) / total : 0;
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
  }, [finished, language, lessonId, correctCount, total, save, sectionStats, addMissedToReview, questions, answers, recordMisses, readTop]);

  const answerMcq = (optionIndex: number) => {
    if (checked || !current || (current.kind !== 'mcq' && current.kind !== 'listen')) return;
    const ok = optionIndex === current.correctIndex;
    setSelected(optionIndex);
    setAnswers(previous => ({ ...previous, [current.id]: ok }));
    setFeedbackOk(ok);
    setChecked(true);
  };

  const togglePickedWord = (wordIndex: number) => setOrderBuilt(previous => (previous.includes(wordIndex) ? previous : [...previous, wordIndex]));
  const unpickBuiltWord = (position: number) => setOrderBuilt(previous => previous.filter((_, index) => index !== position));

  const answerSpeak = (score: number) => {
    if (checked || !current || current.kind !== 'speak') return;
    const ok = score >= 70;
    setAnswers(previous => ({ ...previous, [current.id]: ok }));
    setFeedbackOk(ok);
    setChecked(true);
  };

  const skipSpeak = () => {
    if (checked || !current || current.kind !== 'speak') return;
    setAnswers(previous => ({ ...previous, [current.id]: false }));
    setFeedbackOk(false);
    setChecked(true);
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

  const checkMatch = () => {
    if (checked || !current || current.kind !== 'match') return;
    const complete = Object.keys(matchMap).length === current.pairs.length;
    const ok = complete && Object.entries(matchMap).every(([left, right]) => Number(left) === current.rightOrder[Number(right)]);
    setAnswers(previous => ({ ...previous, [current.id]: ok }));
    setFeedbackOk(ok);
    setChecked(true);
  };

  const checkOrder = () => {
    if (checked || !current || current.kind !== 'order' || orderBuilt.length !== current.correctOrder.length) return;
    const built = orderBuilt.map(wordIndex => current.words[wordIndex]);
    const ok = current.correctOrder.every((word, position) => built[position] === word);
    setAnswers(previous => ({ ...previous, [current.id]: ok }));
    setFeedbackOk(ok);
    setChecked(true);
  };

  const checkWrite = () => {
    if (checked || !current || current.kind !== 'write') return;
    const ok = gradeWriteAnswer(writeText, current.answers);
    setAnswers(previous => ({ ...previous, [current.id]: ok }));
    setFeedbackOk(ok);
    setChecked(true);
  };

  const nextQuestion = () => {
    if (index + 1 < total) setIndex(value => value + 1);
    else setFinished(true);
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

  if (finished) {
    const percent = total > 0 ? Math.round((correctCount / total) * 100) : 0;
    const band = bandFor(percent);
    const missedFocuses: RealAssessmentFocus[] = [];
    for (const question of questions) {
      if (answers[question.id] === false && question.focus && !missedFocuses.some(item => sameFocus(item, question.focus!))) missedFocuses.push(question.focus);
    }
    return (
      <View style={styles.root}>
        <PageNavigation backFallback={backFallback} />
        <ScrollView contentContainerStyle={styles.resultScroll} showsVerticalScrollIndicator={false}>
          <View style={styles.resultHero}>
            <Sparkles size={18} color={Palette.primaryDark} />
            <Text style={styles.resultPercent}>{fa(percent)}٪</Text>
            <Text style={styles.resultTitle}>{band.title}</Text>
            <Text style={styles.resultText}>{band.text}</Text>
            <Text style={styles.resultScore}>{fa(correctCount)} پاسخ درست از {fa(total)} سؤال</Text>
            {best ? <Text style={styles.resultBest}>{best.percent === percent ? 'این بهترین نتیجهٔ تو در این درس است' : `بهترین نتیجه‌ات: ${fa(best.percent)}٪`}{' · '}تلاش شمارهٔ {fa(best.attempts)}</Text> : <Text style={styles.resultBest}>در حال ثبت نتیجه…</Text>}
          </View>
          {best?.mastered ? (
            <View style={styles.masteryBanner}>
              <Sparkles size={18} color="#92400E" />
              <Text style={styles.masteryText}>نشان تسلط این درس را گرفتی — آمادهٔ درس بعدی هستی.</Text>
            </View>
          ) : null}
          <View style={styles.sectionBreakdown}>
            <Text style={styles.sectionHeading}>کارنامهٔ مهارتی این درس{levelLabel ? ` · سطح ${levelLabel}` : ''}</Text>
            {Object.entries(sectionStats).map(([section, stat]) => {
              const sectionPct = stat.total > 0 ? Math.round((100 * stat.correct) / stat.total) : 0;
              const tone = sectionPct >= 80 ? 'strong' : sectionPct >= 50 ? 'mid' : 'weak';
              return (
                <View key={section} style={styles.sectionRow}>
                  <Text style={styles.sectionRowLabel}>{section}</Text>
                  <View style={styles.skillRowRight}>
                    <Text style={styles.sectionRowValue}>{fa(stat.correct)} از {fa(stat.total)}</Text>
                    <View style={[styles.skillChip, tone === 'strong' ? styles.skillChipStrong : tone === 'mid' ? styles.skillChipMid : styles.skillChipWeak]}>
                      <Text style={[styles.skillChipText, tone === 'strong' ? styles.skillChipTextStrong : tone === 'mid' ? styles.skillChipTextMid : styles.skillChipTextWeak]}>{tone === 'strong' ? 'قوی' : tone === 'mid' ? 'متوسط' : 'مرور'}</Text>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
          <View style={styles.sectionBreakdown}>
            <Text style={styles.sectionHeading}>بیشترین اشتباهاتت</Text>
            {missedFocuses.length > 0 ? missedFocuses.slice(0, 5).map((focus, index) => (
              <View key={index} style={styles.missedRow}>
                <Text style={styles.missedText}>{focus.type === 'sentence' ? `${focus.text} — ${focus.fa}` : `${focus.word} — ${focus.meaning}`}</Text>
              </View>
            )) : <Text style={styles.missedText}>هیچ مورد غلطی نداشتی؛ شاهکار بود!</Text>}
          </View>
          <View style={styles.sectionBreakdown}>
            <Text style={styles.sectionHeading}>کارنامهٔ خطاهای پرتکرار تو</Text>
            {topErrors.length > 0
              ? topErrors.map((entry, index) => (
                <View key={index} style={styles.errorRow}>
                  <Text style={styles.errorRowLabel}>{entry.kind === 'section' ? `بخش: ${entry.label}` : entry.kind === 'vocab' ? `واژه: ${entry.label}` : `جمله: ${entry.label}`}</Text>
                  <View style={styles.errorCountChip}><Text style={styles.errorCountText}>{fa(entry.count)} بار</Text></View>
                </View>
              ))
              : <Text style={styles.missedText}>هنوز خطایی در این زبان ثبت نشده است.</Text>}
            <Text style={styles.cardCaption}>بر اساس همهٔ سنجش‌های واقعی این زبان، روی همین دستگاه.</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="مرور واژگان پرتکرار مشکل‌دار" style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]} onPress={() => router.push(VOCAB_PATH[language] as never)}>
              <BookOpenCheck size={17} color={Palette.primaryDark} />
              <Text style={styles.secondaryButtonText}>مرور همین‌ها (واژگان)</Text>
            </Pressable>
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

  const sectionHint = current ? SECTION_HINTS[current.section] : '';

  return (
    <View style={styles.root}>
      <PageNavigation backFallback={backFallback} />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <View style={styles.headerBlock}>
          <Text style={styles.lessonEyebrow}>سنجش واقعی · {lessonTitle}</Text>
          <Text style={styles.situationText} numberOfLines={2}>{situation}</Text>
          <View style={styles.progressRow}>
            <Text style={styles.progressText}>{fa(index + 1)} از {fa(total)}</Text>
            <ProgressTrack value={((index + 1) / total) * 100} height={5} />
          </View>
          <View style={styles.sectionChip}><Text style={styles.sectionChipText}>{current?.section}</Text><Text style={styles.sectionHint}>{sectionHint}</Text></View>
        </View>

        {current && (
          <View style={styles.card}>
            {(current.kind === 'listen' || (current.kind === 'write' && !!current.audioText)) ? (
              <Pressable accessibilityRole="button" accessibilityLabel="پخش صدای عبارت درس" style={({ pressed }) => [styles.listenButton, pressed && styles.pressed]} onPress={() => onSpeak(current.audioText ?? '', current.kind === 'listen' && !!current.slowListen, () => undefined)}>
                <Volume2 size={26} color="#FFFFFF" />
                <Text style={styles.listenText}>{current.kind === 'listen' && current.slowListen ? 'پخش صدا (آهسته)' : 'پخش صدا'}</Text>
              </Pressable>
            ) : null}

            {(current.kind === 'mcq' || current.kind === 'listen') && <Text style={styles.prompt}>{current.promptFa}</Text>}

            {(current.kind === 'mcq' || current.kind === 'listen') && (
              <View style={styles.options}>
                {current.options.map((option, optionIndex) => {
                  const isSelected = selected === optionIndex;
                  const isCorrectOption = checked && optionIndex === current.correctIndex;
                  const isWrongPick = checked && isSelected && optionIndex !== current.correctIndex;
                  return (
                    <Pressable
                      key={optionIndex}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: isSelected, disabled: checked }}
                      disabled={checked}
                      onPress={() => answerMcq(optionIndex)}
                      style={({ pressed }) => [styles.option, isCorrectOption && styles.optionCorrect, isWrongPick && styles.optionWrong, !checked && pressed && styles.optionPressed]}
                    >
                      <View style={[styles.optionMark, isCorrectOption && styles.optionMarkCorrect, isWrongPick && styles.optionMarkWrong]}>
                        {isCorrectOption ? <Check size={14} color="#FFFFFF" /> : isWrongPick ? <X size={14} color="#FFFFFF" /> : <Text style={styles.optionMarkText}>{fa(optionIndex + 1)}</Text>}
                      </View>
                      <Text style={styles.optionText}>{option}</Text>
                    </Pressable>
                  );
                })}
              </View>
            )}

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
                {!checked && (
                  <Pressable accessibilityRole="button" accessibilityState={{ disabled: orderBuilt.length !== current.correctOrder.length }} disabled={orderBuilt.length !== current.correctOrder.length} style={({ pressed }) => [styles.secondaryButton, orderBuilt.length !== current.correctOrder.length && styles.buttonDisabled, pressed && styles.pressed]} onPress={checkOrder}>
                    <Text style={styles.secondaryButtonText}>ثبت پاسخ</Text>
                  </Pressable>
                )}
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
                {!checked && (
                  <Pressable accessibilityRole="button" accessibilityState={{ disabled: Object.keys(matchMap).length !== current.pairs.length }} disabled={Object.keys(matchMap).length !== current.pairs.length} style={({ pressed }) => [styles.secondaryButton, Object.keys(matchMap).length !== current.pairs.length && styles.buttonDisabled, pressed && styles.pressed]} onPress={checkMatch}>
                    <Text style={styles.secondaryButtonText}>ثبت پاسخ</Text>
                  </Pressable>
                )}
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
        )}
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
  lessonEyebrow: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, color: Palette.muted, textAlign: 'right', writingDirection: 'rtl' },
  situationText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, color: Palette.text, textAlign: 'right', writingDirection: 'rtl', lineHeight: 18 },
  progressRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 10 },
  progressText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, color: Palette.primaryDark, minWidth: 44, textAlign: 'center' },
  sectionChip: { flexDirection: 'row-reverse', alignItems: 'center', gap: 8, alignSelf: 'flex-end', backgroundColor: Palette.primarySoft, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6, maxWidth: '100%' },
  sectionChipText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, color: Palette.primaryDark },
  sectionHint: { flexShrink: 1, fontFamily: Typography.fontFamily, fontSize: 10, color: Palette.primaryDark, textAlign: 'right', writingDirection: 'rtl' },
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
  resultHero: { alignItems: 'center', gap: 8, borderRadius: Radius.lg, borderWidth: 1, borderColor: Palette.border, backgroundColor: Palette.surface, padding: Spacing.xl },
  resultPercent: { fontFamily: Typography.fontFamily, fontSize: 56, lineHeight: 72, color: Palette.primaryDark },
  resultTitle: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.lg, color: Palette.ink },
  resultText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, color: Palette.text, textAlign: 'center', writingDirection: 'rtl', lineHeight: 22 },
  resultScore: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, color: Palette.primaryDark },
  resultBest: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, color: Palette.muted },
  sectionBreakdown: { gap: 8, borderRadius: Radius.lg, borderWidth: 1, borderColor: Palette.border, backgroundColor: Palette.surface, padding: Spacing.md },
  masteryBanner: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: Radius.lg, borderWidth: 1, borderColor: '#FDE68A', backgroundColor: '#FFFBEB', paddingVertical: 12, paddingHorizontal: Spacing.md },
  masteryText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, color: '#92400E', textAlign: 'center', writingDirection: 'rtl' },
  skillRowRight: { flexDirection: 'row-reverse', alignItems: 'center', gap: 8 },
  skillChip: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3, borderWidth: 1 },
  skillChipStrong: { backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' },
  skillChipMid: { backgroundColor: '#FFFBEB', borderColor: '#FDE68A' },
  skillChipWeak: { backgroundColor: '#FFF0F2', borderColor: '#FECDD3' },
  skillChipText: { fontFamily: Typography.fontFamily, fontSize: 10 },
  skillChipTextStrong: { color: '#047857' },
  skillChipTextMid: { color: '#92400E' },
  skillChipTextWeak: { color: '#B4233B' },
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
  sectionRow: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Palette.border, paddingVertical: 8 },
  sectionRowLabel: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, color: Palette.text, textAlign: 'right', writingDirection: 'rtl' },
  sectionRowValue: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, color: Palette.primaryDark },
  resultActions: { gap: 10 },
  ghostButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 14, borderWidth: 1, borderColor: Palette.border, backgroundColor: Palette.surface, paddingVertical: 13 },
  ghostButtonText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, color: Palette.primaryDark },
});
