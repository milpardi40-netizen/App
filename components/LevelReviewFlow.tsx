import { useCallback, useEffect, useMemo, useRef, useState, type ComponentType } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowLeft, ArrowRight, BookOpenCheck, CheckCircle2, ClipboardCheck, Flame, RotateCcw, Save, Trophy } from 'lucide-react-native';
import { LocalizedText as Text } from '@/components/LocalizedText';
import { EnglishPalette as Palette } from '@/components/EnglishSupplementTask';
import { ENGLISH_LEVEL_GRADIENTS } from '@/components/EnglishUI';
import { MiloGlobeHeadphoneMark } from '@/components/MiloBrandMark';
import LessonPracticeBlock from '@/components/LessonPracticeBlock';
import { addPracticeActivity } from '@/lib/practiceActivity';
import { localDay } from '@/lib/reviewHistory';
import { Typography } from '@/lib/theme';
import { toPersianDigits as fa } from '@/lib/format';
import { LEVEL_REVIEW_ITEMS_PER_LESSON, examCanDoBreakdown, levelPool, saveLevelReview, type CanDoScore, type LevelReviewRecord } from '@/lib/levelAssessment';
import type { PracticeItem, PracticeStats } from '@/lib/lessonPractice';
import type { LearningLesson } from '@/lib/languages/types';
import type { LanguageId } from '@/lib/languages/registry';
import {
  REVIEW_STATION_LESSONS, accuracyOf, advanceProgress, buildSecondRoundItems, buildStationItems,
  clearReviewProgress, loadReviewProgress, remainingHits, reviewLessonMap, reviewStations, saveReviewProgress, tallyAccuracy,
  weakLessonIdsOf, type LevelReviewProgress, type ReviewHit, type ReviewLessonState,
} from '@/lib/levelReviewPlan';

/**
 * «مرور فصل» — the end-of-level consolidation pass in four screens:
 * cover (chapter map) → station → station break → chapter report.
 *
 * The paper is the shipped `buildLevelReview` paper, sliced into stations, so a
 * resumed pass deals exactly the same items. No pass mark, no countdown: the
 * player runs in calm mode and the report names what deserves another look.
 */

type LevelLesson = Pick<LearningLesson, 'id' | 'title' | 'sentences'> & { levelId: number };
type LevelMeta = { id: number; title: string; cefr: string };
type Phase = 'cover' | 'station' | 'break' | 'report';

interface Props {
  courseId: LanguageId;
  nameFa: string;
  level: LevelMeta;
  lessons: readonly LevelLesson[];
  record?: LevelReviewRecord;
  speak: (text: string) => void;
  stopSpeech: () => void;
  BottomNav: ComponentType;
  lessonHref?: (lessonId: string) => string;
  foreignFontFamily?: string;
  onExit: () => void;
  onExam: () => void;
  onSaved: (record: LevelReviewRecord) => void;
  onOpenLesson: (href: string) => void;
}

const STATE_COLOR: Record<ReviewLessonState, { bg: string; border: string; fg: string }> = {
  fresh: { bg: Palette.surface, border: Palette.border, fg: Palette.muted },
  clean: { bg: Palette.successSoft, border: '#A7DFCD', fg: Palette.success },
  weak: { bg: '#FFFBEB', border: '#FCD34D', fg: '#92400E' },
};

export default function LevelReviewFlow({ courseId, nameFa, level, lessons, record, speak, stopSpeech, BottomNav, lessonHref, foreignFontFamily, onExit, onExam, onSaved, onOpenLesson }: Props) {
  const levelLessons = useMemo(() => lessons.filter(lesson => lesson.levelId === level.id), [lessons, level.id]);
  const stations = useMemo(() => reviewStations(lessons, level.id), [lessons, level.id]);
  const sentenceLesson = useMemo(() => {
    const map = new Map<string, string>();
    for (const lesson of levelLessons) for (const sentence of lesson.sentences) map.set(sentence.id, lesson.id);
    return map;
  }, [levelLessons]);
  const pool = useMemo(() => levelPool(courseId, lessons, level.id), [courseId, lessons, level.id]);
  const totalHits = levelLessons.length * LEVEL_REVIEW_ITEMS_PER_LESSON;

  const [phase, setPhase] = useState<Phase>('cover');
  const [progress, setProgress] = useState<LevelReviewProgress | null>(null);
  const [attempt, setAttempt] = useState((record?.attempts ?? 0) + 1);
  const [stationIndex, setStationIndex] = useState(0);
  const [secondRound, setSecondRound] = useState(false);
  const [secondRoundIds, setSecondRoundIds] = useState<string[]>([]);
  const [lastPass, setLastPass] = useState<LevelReviewProgress | null>(null);
  const [previousPercent, setPreviousPercent] = useState<number | null>(record?.lastPercent ?? null);
  const [report, setReport] = useState<{ percent: number; correct: number; total: number; seconds: number; canDo: CanDoScore[]; weak: { id: string; title: string }[]; states: ReviewLessonState[] } | null>(null);
  const [lastStation, setLastStation] = useState<{ index: number; correct: number; total: number; states: ReviewLessonState[] } | null>(null);
  const stationHits = useRef<ReviewHit[]>([]);
  const [liveHits, setLiveHits] = useState(0);
  const gradient = ENGLISH_LEVEL_GRADIENTS[level.id as keyof typeof ENGLISH_LEVEL_GRADIENTS] ?? ENGLISH_LEVEL_GRADIENTS[0];

  useEffect(() => () => stopSpeech(), [stopSpeech]);

  useFocusEffect(useCallback(() => {
    let alive = true;
    void loadReviewProgress(courseId, level.id).then(saved => { if (alive) setProgress(saved); });
    return () => { alive = false; };
  }, [courseId, level.id]));

  const items = useMemo<PracticeItem[]>(() => {
    if (phase !== 'station') return [];
    if (secondRound) return buildSecondRoundItems(lessons, level.id, secondRoundIds, attempt);
    return buildStationItems(lessons, level.id, attempt, stationIndex);
  }, [phase, secondRound, secondRoundIds, lessons, level.id, attempt, stationIndex]);

  const currentStation = stations[stationIndex];
  const contextLabel = useCallback((item: PracticeItem) => {
    const lessonId = sentenceLesson.get(item.sentenceId);
    const position = levelLessons.findIndex(lesson => lesson.id === lessonId);
    const lesson = position >= 0 ? levelLessons[position] : undefined;
    if (!lesson) return undefined;
    const base = `درس ${fa(position + 1)} از ${fa(levelLessons.length)} · ${lesson.title}`;
    return secondRound ? `دور دوم · ${base}` : base;
  }, [secondRound, sentenceLesson, levelLessons]);

  const beginFull = useCallback(() => {
    const next = (record?.attempts ?? 0) + 1;
    setPreviousPercent(record?.lastPercent ?? null);
    setAttempt(next); setStationIndex(0); setSecondRound(false); setSecondRoundIds([]); setLastPass(null); setProgress(null); setReport(null);
    stationHits.current = [];
    void clearReviewProgress(courseId, level.id);
    setPhase('station');
  }, [record, courseId, level.id]);

  const beginResume = useCallback(() => {
    if (!progress) return;
    setPreviousPercent(record?.lastPercent ?? null);
    setAttempt(progress.attempt); setStationIndex(progress.stationIndex); setSecondRound(false); setSecondRoundIds([]); setReport(null);
    stationHits.current = [];
    setLiveHits(0);
    setPhase('station');
  }, [progress, record]);

  const beginSecondRound = useCallback((ids: string[], base: LevelReviewProgress | null) => {
    // The second round is compared with the pass it repairs (or with the last stored attempt).
    setPreviousPercent(base ? tallyAccuracy(base.lessonHits).percent : (record?.lastPercent ?? null));
    setSecondRoundIds(ids); setLastPass(base); setSecondRound(true); setReport(null);
    stationHits.current = []; setLiveHits(0);
    setLiveHits(0);
    setPhase('station');
  }, [record]);

  const onItemDone = useCallback((item: PracticeItem, correct: boolean) => {
    if (item.retry) return;
    stationHits.current.push({ sentenceId: item.sentenceId, correct });
    setLiveHits(value => value + 1);
  }, []);

  const finishPass = useCallback(async (merged: LevelReviewProgress) => {
    // A finished pass still counts as a practice round for the day, exactly as before.
    void addPracticeActivity(courseId, localDay(), { rounds: 1 }).catch(() => undefined);
    const accuracy = Object.keys(merged.lessonHits).length ? tallyAccuracy(merged.lessonHits) : accuracyOf(merged.hits);
    const weakIds = weakLessonIdsOf(levelLessons, merged.lessonHits);
    const saved = await saveLevelReview(courseId, level.id, accuracy.percent, weakIds);
    onSaved(saved);
    await clearReviewProgress(courseId, level.id);
    setProgress(null);
    setLastPass(merged);
    setSecondRound(false);
    setReport({
      percent: accuracy.percent, correct: accuracy.correct, total: accuracy.total, seconds: merged.seconds,
      canDo: examCanDoBreakdown(merged.hits),
      weak: levelLessons.filter(lesson => weakIds.includes(lesson.id)).map(lesson => ({ id: lesson.id, title: lesson.title })),
      states: reviewLessonMap(levelLessons, saved, merged.lessonHits),
    });
    setPhase('report');
  }, [courseId, level.id, levelLessons, onSaved]);

  const onStationComplete = useCallback((stats: PracticeStats) => {
    const hits = [...stationHits.current];
    stationHits.current = []; setLiveHits(0);
    if (secondRound) {
      // The second round REPLACES the tally of exactly the lessons it re-tested:
      // a clean second round is proof the lesson is now known.
      const base = lastPass ?? { attempt, stationIndex: stations.length, hits: [], lessonHits: {}, seconds: 0, updatedAt: new Date(0).toISOString() };
      const retested: Record<string, { correct: number; total: number }> = {};
      for (const hit of hits) {
        const lessonId = sentenceLesson.get(hit.sentenceId);
        if (!lessonId) continue;
        const tally = retested[lessonId] ?? { correct: 0, total: 0 };
        retested[lessonId] = { correct: tally.correct + (hit.correct ? 1 : 0), total: tally.total + 1 };
      }
      void finishPass({
        ...base,
        hits: [...base.hits, ...hits],
        lessonHits: { ...base.lessonHits, ...retested },
        seconds: base.seconds + stats.seconds,
        updatedAt: new Date().toISOString(),
      });
      return;
    }
    const merged = advanceProgress(progress, levelLessons, stationIndex, attempt, hits, stats.seconds, sentenceLesson);
    setProgress(merged);
    void saveReviewProgress(courseId, level.id, merged);
    const accuracy = accuracyOf(hits);
    const isLast = stationIndex + 1 >= stations.length;
    if (isLast) { void finishPass(merged); return; }
    setLastStation({
      index: stationIndex, correct: accuracy.correct, total: accuracy.total,
      states: (currentStation?.lessons ?? []).map(lesson => {
        const tally = merged.lessonHits[lesson.id];
        return tally && tally.correct < tally.total ? 'weak' : 'clean';
      }),
    });
    setPhase('break');
  }, [secondRound, lastPass, progress, attempt, stations.length, levelLessons, stationIndex, sentenceLesson, courseId, level.id, currentStation, finishPass]);

  const leaveStation = useCallback(() => {
    stopSpeech();
    stationHits.current = []; setLiveHits(0);
    setPhase('cover');
  }, [stopSpeech]);

  const mapStates = report?.states ?? reviewLessonMap(levelLessons, record, progress?.lessonHits);
  const storedWeak = record?.weakLessonIds ?? [];
  const resumable = progress && progress.stationIndex > 0 && progress.stationIndex < stations.length ? progress : null;

  const header = (
    <View style={styles.brandRow}>
      <MiloGlobeHeadphoneMark size={44} />
      <Pressable accessibilityRole="button" accessibilityLabel={phase === 'station' ? 'ذخیره و خروج' : 'بازگشت'} style={styles.back} onPress={phase === 'station' ? leaveStation : onExit}>
        {phase === 'station' ? <Save size={17} color={Palette.primaryDark} /> : <ArrowRight size={19} color={Palette.ink} />}
      </Pressable>
    </View>
  );

  // ---------- station ----------
  if (phase === 'station' && items.length) {
    const doneHits = (progress?.hits.length ?? 0);
    return (
      <View style={styles.root}>
        {header}
        <View style={styles.stationHead}>
          <Text style={styles.stationTitle}>{secondRound ? 'دور دوم · خطاها' : `ایستگاه ${fa(stationIndex + 1)} از ${fa(stations.length)}`}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="ذخیره و خروج" style={styles.exitPill} onPress={leaveStation}>
            <Save size={13} color={Palette.primaryDark} /><Text style={styles.exitText}>ذخیره و خروج</Text>
          </Pressable>
        </View>
        <LessonSpine states={mapStates} activeFrom={secondRound ? -1 : stationIndex * REVIEW_STATION_LESSONS} activeTo={secondRound ? -1 : (stationIndex + 1) * REVIEW_STATION_LESSONS} />
        <View style={styles.stationMeta}>
          <Text style={styles.stationMetaText}>{secondRound ? `${fa(secondRoundIds.length)} درس خطادار` : `درس ${fa(stationIndex * REVIEW_STATION_LESSONS + 1)} تا ${fa(Math.min(levelLessons.length, (stationIndex + 1) * REVIEW_STATION_LESSONS))}`}</Text>
          <Text style={styles.stationMetaText}>{fa(doneHits + liveHits)} از {fa(secondRound ? secondRoundIds.length * LEVEL_REVIEW_ITEMS_PER_LESSON : totalHits)} ضربه انجام شد</Text>
        </View>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <LessonPracticeBlock
            title={secondRound ? 'دور دوم' : `ایستگاه ${fa(stationIndex + 1)}`}
            intro={secondRound ? 'همان درس‌ها، این بار با قالب دیگر.' : `${fa(items.length)} ضربه از ${fa(currentStation?.lessons.length ?? 0)} درس؛ بدون زمان‌سنج.`}
            items={items}
            source={pool}
            onSpeak={speak}
            onComplete={onStationComplete}
            onItemDone={onItemDone}
            calm
            contextLabel={contextLabel}
            foreignStyle={[styles.foreign, foreignFontFamily ? { fontFamily: foreignFontFamily } : null]}
            accent="#D97706"
            courseId={courseId}
          />
          <Text style={styles.calmNote}>پیشرفت در پایان هر ایستگاه ذخیره می‌شود؛ می‌توانید بعداً از همین‌جا ادامه دهید.</Text>
        </ScrollView>
        <BottomNav />
      </View>
    );
  }

  // ---------- station break ----------
  if (phase === 'break' && lastStation) {
    const overall = accuracyOf(progress?.hits ?? []);
    return (
      <View style={styles.root}>
        {header}
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.breakCard}>
            <View style={styles.breakIcon}><CheckCircle2 size={34} color={Palette.success} /></View>
            <Text style={styles.breakTitle}>ایستگاه {fa(lastStation.index + 1)} تمام شد</Text>
            <Text style={styles.breakText}>{fa(currentStation?.lessons.length ?? 0)} درس مرور شد · {fa(lastStation.total)} ضربه · {fa(lastStation.total - lastStation.correct)} خطا{'\n'}پیشرفت تا همین‌جا ذخیره شد.</Text>
            <View style={styles.miniMap}>
              {(currentStation?.lessons ?? []).map((lesson, index) => {
                const tone = STATE_COLOR[lastStation.states[index] ?? 'clean'];
                return <View key={lesson.id} style={[styles.miniChip, { backgroundColor: tone.bg, borderColor: tone.border }]}><Text style={[styles.miniChipText, { color: tone.fg }]}>{fa(lastStation.index * REVIEW_STATION_LESSONS + index + 1)}</Text></View>;
              })}
            </View>
          </View>
          <View style={styles.card}>
            <View style={styles.cardHead}><Text style={styles.cardTitle}>تا اینجا</Text><Text style={styles.cardHint}>{fa((lastStation.index + 1) * REVIEW_STATION_LESSONS)} درس از {fa(levelLessons.length)}</Text></View>
            <LessonSpine states={mapStates} activeFrom={(lastStation.index + 1) * REVIEW_STATION_LESSONS} activeTo={(lastStation.index + 1) * REVIEW_STATION_LESSONS} />
            <View style={styles.accuracyRow}><Text style={styles.accuracyLabel}>دقت</Text><Text style={styles.accuracyValue}>{fa(overall.percent)}٪</Text><Text style={styles.accuracyMeta}>{fa(overall.correct)} درست از {fa(overall.total)}</Text></View>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel={`ادامه به ایستگاه ${fa(lastStation.index + 2)}`} style={[styles.button, styles.goldButton]} onPress={() => { setStationIndex(value => value + 1); setPhase('station'); }}>
            <ArrowLeft size={17} color="#FFFFFF" /><Text style={styles.goldButtonText}>ادامه → ایستگاه {fa(lastStation.index + 2)}</Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="فعلاً بس است" style={[styles.button, styles.ghostButton]} onPress={() => setPhase('cover')}>
            <Text style={styles.ghostText}>فعلاً بس است · ذخیره شد</Text>
          </Pressable>
        </ScrollView>
        <BottomNav />
      </View>
    );
  }

  // ---------- chapter report ----------
  if (phase === 'report' && report) {
    const delta = previousPercent === null ? null : report.percent - previousPercent;
    return (
      <View style={styles.root}>
        {header}
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <LinearGradient colors={['#E4A436', '#99501D']} start={{ x: .95, y: 0 }} end={{ x: .05, y: 1 }} style={styles.hero}>
            <Text style={styles.heroEyebrow}>کارنامهٔ فصل</Text>
            <Text style={styles.heroTitle}>مرور فصل {level.cefr} تمام شد</Text>
            <Text style={styles.heroSub}>{fa(report.correct)} درست از {fa(report.total)} · {fa(report.percent)}٪{report.seconds ? ` · ${fa(Math.max(1, Math.round(report.seconds / 60)))} دقیقه` : ''}</Text>
            {delta !== null && delta !== 0 ? <View style={styles.deltaPill}><Text style={styles.deltaText}>{delta > 0 ? '▲' : '▼'} {fa(Math.abs(delta))}٪ نسبت به مرور قبلی ({fa(previousPercent!)}٪)</Text></View> : null}
          </LinearGradient>

          <View style={styles.card}>
            <View style={styles.cardHead}><Text style={styles.cardTitle}>نقشهٔ فصل بعد از این دور</Text><Text style={styles.cardHint}>{fa(report.states.filter(state => state === 'clean').length)} درس بی‌خطا</Text></View>
            <LessonMap lessons={levelLessons} states={report.states} onPress={lessonHref ? index => onOpenLesson(lessonHref(levelLessons[index].id)) : undefined} />
            <MapLegend />
          </View>

          {report.canDo.length ? <View style={styles.card}>
            <View style={styles.cardHead}><Text style={styles.cardTitle}>هفت توانمندی «می‌توانم»</Text></View>
            {report.canDo.map(score => {
              const percent = Math.round((score.correct / score.total) * 100);
              const color = percent === 100 ? Palette.success : percent >= 70 ? '#D97706' : '#DC2626';
              return <View key={score.band} style={styles.canDoRow}>
                <Text style={styles.canDoLabel}>{score.label}</Text>
                <View style={styles.canDoTrack}><View style={[styles.canDoFill, { width: `${percent}%`, backgroundColor: color }]} /></View>
                <Text style={styles.canDoNum}>{fa(score.correct)}/{fa(score.total)}</Text>
              </View>;
            })}
          </View> : null}

          <View style={styles.card}>
            <View style={styles.cardHead}><Text style={styles.cardTitle}>ارزش دوباره دیدن دارند</Text><Text style={styles.cardHint}>{fa(report.weak.length)} درس</Text></View>
            {report.weak.length ? <>
              <View style={styles.weakWrap}>
                {report.weak.map(lesson => <Pressable key={lesson.id} accessibilityRole="button" accessibilityLabel={`باز کردن درس ${lesson.title}`} disabled={!lessonHref} style={styles.weakChip} onPress={() => lessonHref ? onOpenLesson(lessonHref(lesson.id)) : undefined}><Text style={styles.weakChipText}>{lesson.title}</Text></Pressable>)}
              </View>
              <Text style={styles.rules}>دور دوم فقط از جملهٔ خطادارِ همین درس‌ها ساخته می‌شود و قالب سؤال عوض می‌شود؛ همان محتوا، این بار از زاویهٔ دیگر.</Text>
            </> : <Text style={styles.allGood}>همهٔ درس‌های این فصل را بدون خطا مرور کردید.</Text>}
          </View>

          {report.weak.length ? <Pressable accessibilityRole="button" accessibilityLabel="دور دوم فقط ضربه‌های خطادار" style={[styles.button, styles.goldButton]} onPress={() => beginSecondRound(report.weak.map(lesson => lesson.id), lastPass)}>
            <RotateCcw size={16} color="#FFFFFF" /><Text style={styles.goldButtonText}>دور دوم · فقط {fa(report.weak.length * LEVEL_REVIEW_ITEMS_PER_LESSON)} ضربهٔ خطادار</Text>
          </Pressable> : null}
          <Pressable accessibilityRole="button" accessibilityLabel="آزمون پایان سطح" style={[styles.button, styles.primaryButton]} onPress={onExam}>
            <ClipboardCheck size={16} color="#FFFFFF" /><Text style={styles.primaryText}>آزمون پایان سطح</Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="مرور دوباره از اول" style={[styles.button, styles.ghostButton]} onPress={beginFull}>
            <Text style={styles.ghostText}>مرور دوباره از اول</Text>
          </Pressable>
        </ScrollView>
        <BottomNav />
      </View>
    );
  }

  // ---------- chapter cover ----------
  return (
    <View style={styles.root}>
      {header}
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <LinearGradient colors={gradient} start={{ x: .95, y: 0 }} end={{ x: .05, y: 1 }} style={styles.hero}>
          <Text style={styles.heroEyebrow}>مرور فصل · {nameFa}</Text>
          <Text style={styles.heroTitle}>{level.title}</Text>
          <Text style={styles.heroSub}>یک دور کامل از همهٔ جمله‌های همین سطح، به ترتیب درس‌ها</Text>
          <View style={styles.heroStats}>
            <View style={styles.heroStat}><Text style={styles.heroStatValue}>{fa(levelLessons.length)}</Text><Text style={styles.heroStatLabel}>درس</Text></View>
            <View style={styles.heroStat}><Text style={styles.heroStatValue}>{fa(levelLessons.reduce((sum, lesson) => sum + lesson.sentences.length, 0))}</Text><Text style={styles.heroStatLabel}>جمله</Text></View>
            <View style={styles.heroStat}><Text style={styles.heroStatValue}>{fa(totalHits)}</Text><Text style={styles.heroStatLabel}>ضربه</Text></View>
            <View style={styles.heroStat}><Text style={styles.heroStatValue}>{fa(stations.length)}</Text><Text style={styles.heroStatLabel}>ایستگاه</Text></View>
          </View>
          {record ? <View style={styles.lastRow}>
            <Trophy size={18} color="#FFFFFF" />
            <Text style={styles.lastText}>آخرین مرور: {fa(record.lastPercent)}٪ · بهترین {fa(record.bestPercent)}٪ · {fa(record.attempts)} بار</Text>
          </View> : null}
        </LinearGradient>

        <View style={styles.card}>
          <View style={styles.cardHead}><Text style={styles.cardTitle}>نقشهٔ فصل</Text><Text style={styles.cardHint}>{lessonHref ? 'روی هر درس بزنید تا باز شود' : `${fa(levelLessons.length)} درس`}</Text></View>
          <LessonMap lessons={levelLessons} states={mapStates} onPress={lessonHref ? index => onOpenLesson(lessonHref(levelLessons[index].id)) : undefined} />
          <MapLegend />
        </View>

        <View style={styles.card}>
          <Pressable accessibilityRole="button" accessibilityLabel="شروع مرور کامل فصل" accessibilityState={{ disabled: !totalHits }} disabled={!totalHits} style={[styles.button, styles.goldButton, !totalHits && styles.buttonDisabled]} onPress={beginFull}>
            <BookOpenCheck size={17} color="#FFFFFF" /><Text style={styles.goldButtonText}>شروع مرور کامل · {fa(totalHits)} ضربه</Text>
          </Pressable>
          {resumable ? <Pressable accessibilityRole="button" accessibilityLabel={`ادامه از ایستگاه ${fa(resumable.stationIndex + 1)}`} style={[styles.button, styles.goldGhostButton]} onPress={beginResume}>
            <ArrowLeft size={16} color="#92400E" /><Text style={styles.goldGhostText}>ادامه از ایستگاه {fa(resumable.stationIndex + 1)} · {fa(remainingHits(lessons, level.id, resumable.stationIndex))} ضربه مانده</Text>
          </Pressable> : null}
          {storedWeak.length ? <Pressable accessibilityRole="button" accessibilityLabel="فقط درس‌های خطادار" style={[styles.button, styles.ghostButton]} onPress={() => {
            beginSecondRound(storedWeak, null);
          }}>
            <Flame size={15} color={Palette.primaryDark} /><Text style={styles.ghostText}>فقط {fa(storedWeak.length)} درس خطادار · {fa(storedWeak.length * LEVEL_REVIEW_ITEMS_PER_LESSON)} ضربه</Text>
          </Pressable> : null}
          <Text style={styles.rules}>قانون این مرور: قبولی و ردی نیست، زمان‌سنج ندارد. هر بار جمله‌های تازه می‌آید. پیشرفت در پایان هر ایستگاه ذخیره می‌شود.</Text>
        </View>
      </ScrollView>
      <BottomNav />
    </View>
  );
}

function LessonMap({ lessons, states, onPress }: { lessons: ReadonlyArray<{ id: string; title: string }>; states: readonly ReviewLessonState[]; onPress?: (index: number) => void }) {
  return (
    <View style={styles.map}>
      {lessons.map((lesson, index) => {
        const tone = STATE_COLOR[states[index] ?? 'fresh'];
        return (
          <Pressable key={lesson.id} accessibilityRole="button" accessibilityLabel={`درس ${fa(index + 1)}: ${lesson.title}`} disabled={!onPress} onPress={() => onPress?.(index)} style={[styles.chip, { backgroundColor: tone.bg, borderColor: tone.border }]}>
            <Text style={[styles.chipText, { color: tone.fg }]}>{fa(index + 1)}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function LessonSpine({ states, activeFrom, activeTo }: { states: readonly ReviewLessonState[]; activeFrom: number; activeTo: number }) {
  return (
    <View style={styles.spine}>
      {states.map((state, index) => {
        const active = index >= activeFrom && index < activeTo;
        const color = active ? Palette.primary : state === 'clean' ? Palette.success : state === 'weak' ? '#D97706' : '#E4E8F4';
        return <View key={index} style={[styles.spineTick, { backgroundColor: color }]} />;
      })}
    </View>
  );
}

function MapLegend() {
  return (
    <View style={styles.legend}>
      <View style={styles.legendItem}><View style={[styles.legendDot, { backgroundColor: '#A7DFCD' }]} /><Text style={styles.legendText}>بی‌خطا</Text></View>
      <View style={styles.legendItem}><View style={[styles.legendDot, { backgroundColor: '#FCD34D' }]} /><Text style={styles.legendText}>خطا داشت</Text></View>
      <View style={styles.legendItem}><View style={[styles.legendDot, { backgroundColor: '#E4E8F4' }]} /><Text style={styles.legendText}>مرور نشده</Text></View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Palette.canvas },
  brandRow: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 12, paddingBottom: 6 },
  back: { width: 38, height: 38, borderRadius: 13, backgroundColor: Palette.surface, borderWidth: 1, borderColor: Palette.border, alignItems: 'center', justifyContent: 'center' },
  content: { padding: 16, paddingTop: 8, paddingBottom: 28, gap: 11 },
  foreign: { fontFamily: Typography.latinFontFamily, textAlign: 'left', writingDirection: 'ltr' },
  hero: { borderRadius: 22, padding: 17, gap: 3 },
  heroEyebrow: { fontFamily: Typography.fontFamily, fontSize: 10.5, color: 'rgba(255,255,255,0.85)', textAlign: 'right', writingDirection: 'rtl' },
  heroTitle: { fontFamily: Typography.fontFamily, fontSize: 19, lineHeight: 29, color: '#FFFFFF', textAlign: 'right', writingDirection: 'rtl' },
  heroSub: { fontFamily: Typography.fontFamily, fontSize: 11.5, lineHeight: 20, color: 'rgba(255,255,255,0.9)', textAlign: 'right', writingDirection: 'rtl' },
  heroStats: { flexDirection: 'row-reverse', gap: 7, marginTop: 12 },
  heroStat: { flex: 1, borderRadius: 13, backgroundColor: 'rgba(255,255,255,0.15)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.22)', paddingVertical: 8, alignItems: 'center' },
  heroStatValue: { fontFamily: Typography.fontFamily, fontSize: 16, color: '#FFFFFF' },
  heroStatLabel: { fontFamily: Typography.fontFamily, fontSize: 9.5, color: 'rgba(255,255,255,0.9)' },
  lastRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 9, marginTop: 11, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.13)', padding: 10 },
  lastText: { flex: 1, fontFamily: Typography.fontFamily, fontSize: 11.5, lineHeight: 19, color: '#FFFFFF', textAlign: 'right', writingDirection: 'rtl' },
  deltaPill: { alignSelf: 'flex-end', marginTop: 9, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.18)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.28)', paddingHorizontal: 11, paddingVertical: 5 },
  deltaText: { fontFamily: Typography.fontFamily, fontSize: 11, color: '#FFFFFF' },
  card: { borderRadius: 18, backgroundColor: Palette.surface, borderWidth: 1, borderColor: Palette.border, padding: 14, gap: 10 },
  cardHead: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  cardTitle: { fontFamily: Typography.fontFamily, fontSize: 13.5, color: Palette.ink },
  cardHint: { flexShrink: 1, fontFamily: Typography.fontFamily, fontSize: 10.5, color: Palette.muted, textAlign: 'left' },
  map: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 6 },
  chip: { width: 38, height: 38, borderRadius: 11, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  chipText: { fontFamily: Typography.fontFamily, fontSize: 11.5 },
  legend: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 12 },
  legendItem: { flexDirection: 'row-reverse', alignItems: 'center', gap: 5 },
  legendDot: { width: 9, height: 9, borderRadius: 3 },
  legendText: { fontFamily: Typography.fontFamily, fontSize: 10.5, color: Palette.text },
  button: { minHeight: 48, borderRadius: 15, flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 12 },
  goldButton: { backgroundColor: '#D97706' },
  buttonDisabled: { opacity: 0.45 },
  goldButtonText: { flexShrink: 1, fontFamily: Typography.fontFamily, fontSize: 13, color: '#FFFFFF', textAlign: 'center' },
  goldGhostButton: { backgroundColor: '#FFFBEB', borderWidth: 1, borderColor: '#FCD34D' },
  goldGhostText: { flexShrink: 1, fontFamily: Typography.fontFamily, fontSize: 12.5, color: '#92400E', textAlign: 'center' },
  primaryButton: { backgroundColor: Palette.primary },
  primaryText: { fontFamily: Typography.fontFamily, fontSize: 13, color: '#FFFFFF' },
  ghostButton: { backgroundColor: Palette.surface, borderWidth: 1, borderColor: Palette.border },
  ghostText: { flexShrink: 1, fontFamily: Typography.fontFamily, fontSize: 12.5, color: Palette.primaryDark, textAlign: 'center' },
  rules: { fontFamily: Typography.fontFamily, fontSize: 11.5, lineHeight: 21, color: Palette.text, textAlign: 'right', writingDirection: 'rtl' },
  allGood: { fontFamily: Typography.fontFamily, fontSize: 12, lineHeight: 21, color: Palette.success, textAlign: 'right', writingDirection: 'rtl' },
  stationHead: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingBottom: 9, gap: 8 },
  stationTitle: { fontFamily: Typography.fontFamily, fontSize: 13, color: Palette.ink },
  exitPill: { flexDirection: 'row-reverse', alignItems: 'center', gap: 6, borderRadius: 999, backgroundColor: Palette.primarySoft, borderWidth: 1, borderColor: '#DDE2FF', paddingHorizontal: 11, paddingVertical: 6 },
  exitText: { fontFamily: Typography.fontFamily, fontSize: 11, color: Palette.primaryDark },
  spine: { flexDirection: 'row-reverse', gap: 2.5, paddingHorizontal: 16 },
  spineTick: { flex: 1, height: 6, borderRadius: 3 },
  stationMeta: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 9, gap: 8 },
  stationMetaText: { flexShrink: 1, fontFamily: Typography.fontFamily, fontSize: 11, color: Palette.text, textAlign: 'right', writingDirection: 'rtl' },
  calmNote: { fontFamily: Typography.fontFamily, fontSize: 10.5, lineHeight: 19, color: Palette.muted, textAlign: 'center', writingDirection: 'rtl' },
  breakCard: { borderRadius: 20, backgroundColor: Palette.surface, borderWidth: 1, borderColor: Palette.border, padding: 18, alignItems: 'center', gap: 8 },
  breakIcon: { width: 70, height: 70, borderRadius: 35, backgroundColor: Palette.successSoft, borderWidth: 1, borderColor: '#A7DFCD', alignItems: 'center', justifyContent: 'center' },
  breakTitle: { fontFamily: Typography.fontFamily, fontSize: 18, color: Palette.ink, textAlign: 'center' },
  breakText: { fontFamily: Typography.fontFamily, fontSize: 12, lineHeight: 22, color: Palette.text, textAlign: 'center', writingDirection: 'rtl' },
  miniMap: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 6, justifyContent: 'center', marginTop: 4 },
  miniChip: { width: 38, height: 38, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  miniChipText: { fontFamily: Typography.fontFamily, fontSize: 12 },
  accuracyRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 8, borderRadius: 13, backgroundColor: Palette.surfaceMuted, borderWidth: 1, borderColor: Palette.border, paddingHorizontal: 12, paddingVertical: 9 },
  accuracyLabel: { fontFamily: Typography.fontFamily, fontSize: 11, color: Palette.text },
  accuracyValue: { fontFamily: Typography.fontFamily, fontSize: 14, color: Palette.success },
  accuracyMeta: { flex: 1, textAlign: 'left', fontFamily: Typography.fontFamily, fontSize: 10.5, color: Palette.muted },
  canDoRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 9 },
  canDoLabel: { flex: 0.9, fontFamily: Typography.fontFamily, fontSize: 11, lineHeight: 17, color: Palette.text, textAlign: 'right', writingDirection: 'rtl' },
  canDoTrack: { flex: 1.1, height: 8, borderRadius: 5, backgroundColor: '#EDF0F8', overflow: 'hidden' },
  canDoFill: { height: '100%', borderRadius: 5 },
  canDoNum: { width: 40, fontFamily: Typography.fontFamily, fontSize: 11, color: Palette.ink, textAlign: 'left' },
  weakWrap: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 7 },
  weakChip: { borderRadius: 999, backgroundColor: '#FFFBEB', borderWidth: 1, borderColor: '#FCD34D', paddingHorizontal: 12, paddingVertical: 7 },
  weakChipText: { fontFamily: Typography.fontFamily, fontSize: 11.5, color: '#92400E' },
});