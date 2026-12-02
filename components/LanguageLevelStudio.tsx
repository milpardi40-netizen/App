import { russianStarterRound } from '@/lib/languages/russianStarterRounds';
import { useCourseSnapshot } from '@/hooks/useCourseSnapshot';
import { progressLabel } from '@/lib/levelProgress';
import { addPracticeActivity } from '@/lib/practiceActivity';
import { localDay } from '@/lib/reviewHistory';
import type { LanguageId } from '@/lib/languages/registry';
import { ProgressTrack } from './ProgressTrack';
import { usePackPool } from '@/lib/content/usePackVariations';
import { asLessonSentences } from '@/lib/content/packs';
import { LocalizedText as Text } from '@/components/LocalizedText';
import { useCallback, useEffect, useMemo, useRef, useState, type ComponentType, type ReactElement } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowRight, Award, BookOpenCheck, CheckCircle2, ClipboardCheck, Dumbbell, Lock, RotateCcw } from 'lucide-react-native';
import { EnglishPalette as Palette } from '@/components/EnglishSupplementTask';
import { ENGLISH_LEVEL_GRADIENTS } from '@/components/EnglishUI';
import { MiloGlobeHeadphoneMark } from '@/components/MiloBrandMark';
import LessonPracticeBlock from '@/components/LessonPracticeBlock';
import { ASSESSMENT_PASS_PERCENT, ASSESSMENT_QUESTIONS, SUPPLEMENT_QUESTIONS, buildLevelExam, buildLevelReview, buildLevelSupplement, examCanDoBreakdown, levelPool, loadLevelAssessments, loadLevelReviews, saveLevelAssessment, saveLevelReview, LEVEL_REVIEW_ITEMS_PER_LESSON, type CanDoScore, type ExamItemResult, type LevelAssessmentState, type LevelReviewState } from '@/lib/levelAssessment';
import type { LearningLesson } from '@/lib/languages/types';
import type { CourseProgress } from '@/lib/courseProgress';
import { toPersianDigits as fa } from '@/lib/format';
import { Typography } from '@/lib/theme';
import type { PracticeItem, PracticeStats } from '@/lib/lessonPractice';

type Mode = 'exam' | 'practice' | 'review';
type LevelId = keyof typeof ENGLISH_LEVEL_GRADIENTS;
type StudioLevel = { id: LevelId; title: string; cefr: string };
type StudioLesson = Pick<LearningLesson, 'id' | 'title' | 'sentences'> & { levelId: LevelId };

export interface LevelStudioConfig {
  /** Storage namespace, e.g. 'ru', 'tr', 'de'. */
  courseId: LanguageId;
  /** Persian course name used in headings, e.g. 'روسی'. */
  nameFa: string;
  levels: readonly StudioLevel[];
  lessons: readonly StudioLesson[];
  progress: { getCourseProgress: () => Promise<CourseProgress> };
  speak: (text: string) => void;
  stopSpeech: () => void;
  BottomNav: ComponentType;
  foreignFontFamily?: string;
  /** Deep link to a lesson screen (e.g. `/learn/ru/lesson?id=…`); without it the weak-lessons list in the review result is not tappable. */
  lessonHref?: (lessonId: string) => string;
}

/**
 * «مسیر تکمیلی» — parallel to the English supplement/final-assessment pair:
 * per level, an end-of-level exam (scored, pass mark) and a daily supplementary round.
 */
export default function LanguageLevelStudio({ config }: { config: LevelStudioConfig }): ReactElement {
  const { courseId, nameFa, levels, lessons: allLessons, speak: speakText, stopSpeech, BottomNav, lessonHref } = config;
  const router = useRouter();
  const { level, mode } = useLocalSearchParams<{ level?: string; mode?: Mode }>();
  const { data: snapshot } = useCourseSnapshot(courseId);
  const [records, setRecords] = useState<LevelAssessmentState>({});
  const [reviewRecords, setReviewRecords] = useState<LevelReviewState>({});
  const [running, setRunning] = useState<{ levelId: LevelId; mode: Mode; attempt: number } | null>(null);
  const [result, setResult] = useState<{ levelId: LevelId; mode: Mode; stats: PracticeStats; percent: number; canDo?: CanDoScore[]; weakLessons?: { id: string; title: string }[] } | null>(null);
  // Per-question outcomes, grouped into the seven «می‌توانم» bands on the result card.
  const examResults = useRef<ExamItemResult[]>([]);
  /** sentenceId → lesson, for naming the lessons that deserve another look after a level review. */
  const sentenceLesson = useMemo(() => {
    const map = new Map<string, { id: string; title: string }>();
    for (const lesson of allLessons) for (const sentence of lesson.sentences) map.set(sentence.id, { id: lesson.id, title: lesson.title });
    return map;
  }, [allLessons]);

  useFocusEffect(useCallback(() => {
    let alive = true;
    void loadLevelAssessments(courseId).then(state => {
      if (!alive) return;
      setRecords(state);
    });
    void loadLevelReviews(courseId).then(state => {
      if (!alive) return;
      setReviewRecords(state);
    });
    return () => { alive = false; stopSpeech(); };
  }, [courseId, stopSpeech]));

  useEffect(() => {
    const levelId = Number(level) as LevelId;
    if (level !== undefined && mode && levels.some(item => item.id === levelId)) {
      examResults.current = [];
      const source = mode === 'review' ? reviewRecords : records;
      setRunning({ levelId, mode, attempt: (source[levelId]?.attempts ?? 0) + 1 });
    }
    // run only when the route params change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level, mode]);

  // Russian Pre-A1 exam/practice use the authored starter rounds; the full level review always walks the shipped lessons of the level.
  const russianStarter = courseId === 'ru' && running?.levelId === 0 && running.mode !== 'review';
  const authoredBeginnerBand = courseId === 'ru' && running != null && running.levelId <= 1;
  const packPool = usePackPool(courseId, !authoredBeginnerBand && running?.mode === 'practice' ? running.levelId : null);
  const pool = useMemo(() => {
    if (!running) return null;
    const base = levelPool(courseId, allLessons, running.levelId);
    // Daily supplement draws from shipped sentences plus the level's content pack; exams stay on shipped content.
    return !authoredBeginnerBand && packPool.length ? { ...base, sentences: [...base.sentences, ...asLessonSentences(packPool)] } : base;
  }, [running, courseId, allLessons, packPool, authoredBeginnerBand]);
  const items = useMemo(() => {
    if (!running || !pool) return [];
    if (running.mode === 'review') return buildLevelReview(allLessons, running.levelId, running.attempt);
    if (russianStarter) return russianStarterRound(allLessons, running.mode, running.mode === 'exam' ? running.attempt : localDay());
    if (running.mode === 'exam') return buildLevelExam(pool, running.attempt);
    return buildLevelSupplement(pool, running.levelId, courseId === 'ru' ? 1 : 2);
  }, [running, pool, allLessons, russianStarter, courseId]);
  const speak = useCallback((text: string) => speakText(text), [speakText]);

  const finish = useCallback(async (stats: PracticeStats) => {
    if (!running || !stats.total) return;
    const percent = Math.round((stats.firstTryCorrect / stats.total) * 100);
    if (running.mode === 'exam') {
      const record = await saveLevelAssessment(courseId, running.levelId, percent);
      setRecords(value => ({ ...value, [running.levelId]: record }));
    }
    if (running.mode === 'review') {
      void addPracticeActivity(courseId, localDay(), { rounds: 1 }).catch(() => undefined);
      const wrong = new Set<string>();
      for (const item of examResults.current) {
        if (item.correct) continue;
        const lesson = sentenceLesson.get(item.sentenceId);
        if (lesson) wrong.add(lesson.id);
      }
      const weakLessons = allLessons
        .filter(lesson => wrong.has(lesson.id))
        .map(lesson => ({ id: lesson.id, title: lesson.title }));
      const record = await saveLevelReview(courseId, running.levelId, percent, weakLessons.map(lesson => lesson.id));
      setReviewRecords(value => ({ ...value, [running.levelId]: record }));
      setResult({ levelId: running.levelId, mode: running.mode, stats, percent, canDo: examCanDoBreakdown(examResults.current), weakLessons });
      setRunning(null);
      return;
    }
    if (running.mode !== 'exam') void addPracticeActivity(courseId, localDay(), { rounds: 1 }).catch(() => undefined);
    setResult({ levelId: running.levelId, mode: running.mode, stats, percent, canDo: running.mode === 'exam' ? examCanDoBreakdown(examResults.current) : undefined });
    setRunning(null);
  }, [running, courseId, allLessons, sentenceLesson]);

  const start = (levelId: LevelId, nextMode: Mode) => {
    setResult(null);
    examResults.current = [];
    const source = nextMode === 'review' ? reviewRecords : records;
    setRunning({ levelId, mode: nextMode, attempt: (source[levelId]?.attempts ?? 0) + 1 });
  };

  const onExamItemDone = useCallback((item: PracticeItem, correct: boolean) => {
    if (item.retry) return; // a compensated retry is not evidence about the level
    examResults.current.push({ sentenceId: item.sentenceId, correct });
  }, []);

  if (running && pool) {
    const levelMeta = levels.find(item => item.id === running.levelId)!;
    return (
      <View style={styles.root}>
        <View style={styles.brandRow}><MiloGlobeHeadphoneMark size={48} /><Pressable accessibilityRole="button" accessibilityLabel="بازگشت" style={styles.back} onPress={() => { setRunning(null); }}><ArrowRight size={19} color={Palette.ink} /></Pressable></View>
        <LinearGradient colors={ENGLISH_LEVEL_GRADIENTS[running.levelId]} start={{ x: .95, y: 0 }} end={{ x: .05, y: 1 }} style={styles.header}>
          <Text style={styles.headerTitle}>{running.mode === 'exam' ? 'آزمون پایان سطح' : running.mode === 'review' ? 'مرور کامل سطح' : 'تمرین تکمیلی امروز'}</Text>
          <Text style={styles.headerSub}>{levelMeta.title} · {levelMeta.cefr}</Text>
        </LinearGradient>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {running.mode === 'exam' ? <View style={styles.rulesCard}><Text style={styles.rulesTitle}>قانون آزمون</Text><Text style={styles.rulesText}>{fa(ASSESSMENT_QUESTIONS)} سؤال از همهٔ درس‌های این سطح، در قالب‌های مختلف و در هفت توانمندی «می‌توانم». هر سؤال یک بار پرسیده می‌شود و فرصت دوباره ندارد. حد قبولی {fa(ASSESSMENT_PASS_PERCENT)}٪ است؛ هر بار آزمون، سؤال‌های تازه دارد و کارت نتیجه نشان می‌دهد در کدام توانمندی‌ها قوی بودید.</Text></View> : null}
          {running.mode === 'review' ? <View style={styles.rulesCard}><Text style={styles.rulesTitle}>مرور کامل سطح</Text><Text style={styles.rulesText}>از هر درس این سطح {fa(LEVEL_REVIEW_ITEMS_PER_LESSON)} ضربه می‌آید، به ترتیب درس‌ها؛ یعنی یک دورِ کامل از جمله‌های همین سطح. قبولی و ردی در کار نیست؛ هر بار صفحه‌های تازه می‌گیرد و کارت نتیجه نشان می‌دهد کدام درس‌ها را دوباره ببینید.</Text></View> : null}
          <LessonPracticeBlock title={running.mode === 'exam' ? `آزمون سطح` : running.mode === 'review' ? 'مرور سطح' : 'تمرین تکمیلی'} intro={running.mode === 'exam' ? `${fa(items.length)} سؤال؛ بدون فرصت دوباره.` : running.mode === 'review' ? `${fa(items.length)} ضربه، از هر درس این سطح ${fa(LEVEL_REVIEW_ITEMS_PER_LESSON)} ضربه، به ترتیب درس‌ها؛ سؤال‌های هر بار تازه‌اند.` : `${fa(SUPPLEMENT_QUESTIONS)} ضربه از جمله‌های این سطح؛ هر روز تازه می‌شود.`} items={items} source={pool} retryKinds={russianStarter ? ['listen'] : undefined} exam={running.mode === 'exam'} onItemDone={running.mode === 'practice' ? undefined : onExamItemDone} onSkip={() => setRunning(null)} onSpeak={speak} onComplete={finish} foreignStyle={[styles.foreign, config.foreignFontFamily ? { fontFamily: config.foreignFontFamily } : null]} accent={running.mode === 'exam' ? Palette.primary : running.mode === 'review' ? '#D97706' : Palette.success} />
        </ScrollView>
        <BottomNav />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <View style={styles.brandRow}><MiloGlobeHeadphoneMark size={48} /><Pressable accessibilityRole="button" accessibilityLabel="بازگشت" style={styles.back} onPress={() => router.back()}><ArrowRight size={19} color={Palette.ink} /></Pressable></View>
      <View style={styles.pageHead}><Text style={styles.pageTitle}>مسیر تکمیلی {nameFa}</Text><Text style={styles.pageSub}>مرور کامل هر سطح + آزمون پایان سطح + تمرین تکمیلی روزانه از جمله‌های همان سطح</Text></View>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {result ? <View style={[styles.resultCard, result.mode === 'exam' && result.percent >= ASSESSMENT_PASS_PERCENT && styles.resultPass]}>
          <View style={styles.resultRow}>{result.mode === 'exam' && result.percent >= ASSESSMENT_PASS_PERCENT ? <Award size={26} color={Palette.success} /> : <CheckCircle2 size={26} color={Palette.primaryDark} />}<Text style={styles.resultTitle}>{result.mode === 'exam' ? (result.percent >= ASSESSMENT_PASS_PERCENT ? 'قبول شدید!' : 'این بار قبول نشدید') : result.mode === 'review' ? 'مرور کامل سطح تمام شد' : 'تمرین امروز تمام شد'}</Text></View>
          <Text style={styles.resultText}>{fa(result.stats.firstTryCorrect)} از {fa(result.stats.total)} درست · {fa(result.percent)}٪{result.stats.seconds ? ` · ${fa(result.stats.seconds)} ثانیه` : ''}</Text>
          {result.canDo && result.canDo.length ? <View style={styles.canDoWrap}>
            {result.canDo.map(score => <View key={score.band} style={styles.canDoRow}>
              <View style={[styles.canDoDot, { backgroundColor: score.correct === score.total ? Palette.success : score.correct > 0 ? '#F59E0B' : '#DC2626' }]} />
              <Text style={styles.canDoLabel}>{score.label}</Text>
              <Text style={[styles.canDoScore, { color: score.correct === score.total ? Palette.success : Palette.text }]}>{fa(score.correct)}/{fa(score.total)}</Text>
            </View>)}
          </View> : null}
          {result.mode === 'review' && result.weakLessons ? <View style={styles.weakWrap}>
            {result.weakLessons.length ? <>
              <Text style={styles.weakTitle}>درس‌هایی که ارزش دوباره دیدن دارند</Text>
              {result.weakLessons.map(lesson => <Pressable key={lesson.id} accessibilityRole="button" disabled={!lessonHref} onPress={() => lessonHref ? router.push(lessonHref(lesson.id) as never) : undefined} style={styles.weakRow}>
                <Text style={styles.weakLink}>{lesson.title}</Text>
              </Pressable>)}
            </> : <Text style={styles.weakAllGood}>همهٔ درس‌های این سطح را بدون خطا مرور کردید.</Text>}
          </View> : null}
          {result.mode === 'exam' && result.percent < ASSESSMENT_PASS_PERCENT ? <Text style={styles.resultHint}>{(() => {
            const weakest = result.canDo?.filter(score => score.correct < score.total).sort((a, b) => (a.correct / a.total) - (b.correct / b.total))[0];
            return weakest ? `درس‌های بند «${weakest.label}» را مرور کنید و دوباره امتحان دهید؛ سؤال‌ها هر بار تازه‌اند.` : 'درس‌های این سطح را مرور کنید و دوباره امتحان دهید؛ سؤال‌ها هر بار تازه‌اند.';
          })()}</Text> : null}
        </View> : null}
        {levels.map(levelMeta => {
          const lessons = allLessons.filter(lesson => lesson.levelId === levelMeta.id);
          const done = snapshot?.levels[levelMeta.id]?.completed ?? 0;
          const record = records[levelMeta.id];
          const review = reviewRecords[levelMeta.id];
          const passed = !!record?.passedAt;
          const ready = done >= Math.ceil(lessons.length * 0.5);
          const complete = lessons.length > 0 && done >= lessons.length;
          return (
            <View key={levelMeta.id} style={styles.levelCard}>
              <LinearGradient colors={ENGLISH_LEVEL_GRADIENTS[levelMeta.id]} start={{ x: 1, y: 0 }} end={{ x: 0, y: 1 }} style={styles.levelStripe} />
              <View style={styles.levelHead}>
                <View style={styles.levelCopy}><Text style={styles.levelTitle}>{levelMeta.title}</Text><Text style={styles.levelMeta}>{levelMeta.cefr} · {progressLabel(snapshot?.levels[levelMeta.id])}</Text></View>
                {passed ? <View style={styles.badge}><Award size={14} color="#92400E" /><Text style={styles.badgeText}>قبول · {fa(record!.bestPercent)}٪</Text></View> : record ? <View style={[styles.badge, styles.badgeMuted]}><Text style={styles.badgeMutedText}>آخرین: {fa(record.lastPercent)}٪</Text></View> : null}
              </View>
              <ProgressTrack value={snapshot?.levels[levelMeta.id]?.percent ?? 0} height={5} />
              <Pressable accessibilityRole="button" disabled={!complete} onPress={() => start(levelMeta.id, 'review')} style={[styles.action, styles.actionReview, !complete && styles.actionDisabled]}>
                {complete ? <BookOpenCheck size={16} color="#B45309" /> : <Lock size={16} color="#B45309" />}
                <Text style={[styles.actionText, { color: '#B45309' }]}>{complete ? (review ? `مرور کامل سطح · آخرین ${fa(review.lastPercent)}٪` : 'مرور کامل سطح') : `مرور کامل سطح · ${fa(Math.max(0, lessons.length - done))} درس مانده`}</Text>
              </Pressable>
              <View style={styles.actions}>
                <Pressable accessibilityRole="button" disabled={!ready} onPress={() => start(levelMeta.id, 'exam')} style={[styles.action, styles.actionExam, !ready && styles.actionDisabled]}>
                  {ready ? (passed ? <RotateCcw size={16} color="#FFFFFF" /> : <ClipboardCheck size={16} color="#FFFFFF" />) : <Lock size={16} color="#FFFFFF" />}
                  <Text style={styles.actionText}>{passed ? 'آزمون دوباره' : 'آزمون پایان سطح'}</Text>
                </Pressable>
                <Pressable accessibilityRole="button" disabled={done === 0} onPress={() => start(levelMeta.id, 'practice')} style={[styles.action, styles.actionPractice, done === 0 && styles.actionDisabled]}>
                  <Dumbbell size={16} color={Palette.success} />
                  <Text style={[styles.actionText, { color: Palette.success }]}>تمرین تکمیلی امروز</Text>
                </Pressable>
              </View>
              {!complete ? <Text style={styles.lockHint}>مرور کامل بعد از تکمیل همهٔ درس‌های این سطح باز می‌شود.</Text> : null}
              {!ready ? <Text style={styles.lockHint}>آزمون بعد از تکمیل نیمی از درس‌های سطح باز می‌شود.</Text> : null}
            </View>
          );
        })}
      </ScrollView>
      <BottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Palette.canvas },
  brandRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 10 },
  back: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: Palette.surface, borderWidth: 1, borderColor: Palette.border },
  header: { marginHorizontal: 16, marginTop: 8, borderRadius: 22, padding: 18, gap: 4 },
  headerTitle: { fontFamily: Typography.fontFamily, fontSize: 20, color: '#FFFFFF', textAlign: 'right', writingDirection: 'rtl' },
  headerSub: { fontFamily: 'Times New Roman', fontWeight: '800', fontSize: 12, color: 'rgba(255,255,255,0.85)', textAlign: 'right' },
  pageHead: { paddingHorizontal: 20, paddingTop: 10, gap: 4 },
  pageTitle: { fontFamily: Typography.fontFamily, fontSize: 22, color: Palette.ink, textAlign: 'right', writingDirection: 'rtl' },
  pageSub: { fontFamily: Typography.fontFamily, fontSize: 12, lineHeight: 20, color: Palette.text, textAlign: 'right', writingDirection: 'rtl' },
  content: { padding: 16, paddingBottom: 110, gap: 12 },
  rulesCard: { borderRadius: 18, backgroundColor: Palette.primarySoft, borderWidth: 1, borderColor: '#DDE2FF', padding: 16, gap: 6 },
  rulesTitle: { fontFamily: Typography.fontFamily, fontSize: 14, color: Palette.primaryDark, textAlign: 'right', writingDirection: 'rtl' },
  rulesText: { fontFamily: Typography.fontFamily, fontSize: 12, lineHeight: 21, color: Palette.text, textAlign: 'right', writingDirection: 'rtl' },
  foreign: { fontFamily: 'Times New Roman', fontWeight: '800' },
  resultCard: { borderRadius: 20, backgroundColor: Palette.surface, borderWidth: 1, borderColor: Palette.border, padding: 18, gap: 6 },
  resultPass: { borderColor: Palette.success, backgroundColor: Palette.successSoft },
  resultRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 10 },
  resultTitle: { fontFamily: Typography.fontFamily, fontSize: 18, color: Palette.ink },
  resultText: { fontFamily: Typography.fontFamily, fontSize: 14, color: Palette.primaryDark, textAlign: 'right', writingDirection: 'rtl' },
  resultHint: { fontFamily: Typography.fontFamily, fontSize: 12, lineHeight: 20, color: Palette.text, textAlign: 'right', writingDirection: 'rtl' },
  canDoWrap: { borderRadius: 14, backgroundColor: Palette.surfaceMuted, borderWidth: 1, borderColor: Palette.border, padding: 12, gap: 8 },
  canDoRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 8 },
  canDoDot: { width: 8, height: 8, borderRadius: 4 },
  canDoLabel: { flex: 1, fontFamily: Typography.fontFamily, fontSize: 12, color: Palette.ink, textAlign: 'right', writingDirection: 'rtl' },
  canDoScore: { fontFamily: 'Times New Roman', fontWeight: '800', fontSize: 12 },
  levelCard: { borderRadius: 20, backgroundColor: Palette.surface, borderWidth: 1, borderColor: Palette.border, padding: 16, gap: 12, overflow: 'hidden' },
  levelStripe: { position: 'absolute', top: 0, right: 0, left: 0, height: 5 },
  levelHead: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  levelCopy: { flex: 1, gap: 3 },
  levelTitle: { fontFamily: 'Times New Roman', fontWeight: '800', fontSize: 15, color: Palette.ink, textAlign: 'right' },
  levelMeta: { fontFamily: Typography.fontFamily, fontSize: 12, color: Palette.text, textAlign: 'right', writingDirection: 'rtl' },
  badge: { flexDirection: 'row-reverse', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, backgroundColor: '#FEF3C7', borderWidth: 1, borderColor: '#FCD34D' },
  badgeText: { fontFamily: Typography.fontFamily, fontSize: 11, color: '#92400E' },
  badgeMuted: { backgroundColor: Palette.surfaceMuted, borderColor: Palette.border },
  badgeMutedText: { fontFamily: Typography.fontFamily, fontSize: 11, color: Palette.text },
  actions: { flexDirection: 'row-reverse', gap: 10 },
  action: { flex: 1, minHeight: 46, borderRadius: 14, flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 10 },
  actionExam: { backgroundColor: Palette.primary },
  actionReview: { backgroundColor: '#FFFBEB', borderWidth: 1.5, borderColor: '#F59E0B' },
  actionPractice: { backgroundColor: Palette.successSoft, borderWidth: 1, borderColor: '#BBF7D0' },
  actionDisabled: { opacity: 0.45 },
  actionText: { fontFamily: Typography.fontFamily, fontSize: 13, color: '#FFFFFF' },
  lockHint: { fontFamily: Typography.fontFamily, fontSize: 11, color: '#8A929E', textAlign: 'right', writingDirection: 'rtl' },
  weakWrap: { borderRadius: 14, backgroundColor: '#FFFBEB', borderWidth: 1, borderColor: '#FDE68A', padding: 12, gap: 8 },
  weakTitle: { fontFamily: Typography.fontFamily, fontSize: 12, color: '#92400E', textAlign: 'right', writingDirection: 'rtl' },
  weakRow: { minHeight: 36, justifyContent: 'center' },
  weakLink: { fontFamily: Typography.fontFamily, fontSize: 13, color: Palette.primaryDark, textAlign: 'right', writingDirection: 'rtl', textDecorationLine: 'underline' },
  weakAllGood: { fontFamily: Typography.fontFamily, fontSize: 12, color: Palette.success, textAlign: 'right', writingDirection: 'rtl' },
});
