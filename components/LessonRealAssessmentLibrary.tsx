import { useCallback, useEffect, useMemo, useState, type ComponentType } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { LocalizedText as Text } from '@/components/LocalizedText';
import { ChevronLeft, ClipboardCheck, Lock, Star } from 'lucide-react-native';
import { PageNavigation } from '@/components/PageNavigation';
import { ProgressTrack } from '@/components/ProgressTrack';
import { EnglishPalette as Palette } from '@/components/EnglishSupplementTask';
import { toPersianDigits as fa } from '@/lib/format';
import { readRealAssessmentMap, type RealAssessmentLanguage } from '@/lib/realAssessment';
import { Radius, Spacing, Typography } from '@/lib/theme';

/**
 * «سنجش واقعی» — a per-level, per-lesson index of the full «سنجش واقعی» for every
 * completed lesson. Only lessons whose completion is stored on the device open; a
 * lesson unlocks by itself as soon as it is completed (the list re-reads progress
 * on focus). Results — best percent and the attempt count — are independent of
 * lesson completion progress.
 */
export interface RealAssessmentLibraryLesson { id: string; title: string; levelId: number }
export interface RealAssessmentLibraryLevel { id: number; title: string; cefr: string; color?: string }

interface Props {
  /** Language slug used in the per-lesson route; every shipped course is supported. */
  language: RealAssessmentLanguage;
  /** Persian course name used in headings, e.g. 'انگلیسی'. */
  courseNameFa: string;
  levels: readonly RealAssessmentLibraryLevel[];
  lessons: readonly RealAssessmentLibraryLesson[];
  /** Local-first completion read; must resolve to the completed lesson ids. */
  readCompleted: () => Promise<readonly string[]>;
  /** Optional per-lesson records; defaults to the local real-assessment store. */
  readBest?: () => Promise<Record<string, { percent: number; attempts?: number; mastered?: boolean }>>;
  BottomNav: ComponentType;
  backFallback: string;
  /** Route the per-lesson assessment opens, e.g. '/lang/assessment'. */
  assessmentPath: string;
}

export default function LessonRealAssessmentLibrary({ language, courseNameFa, levels, lessons, readCompleted, readBest, BottomNav, backFallback, assessmentPath }: Props) {
  const router = useRouter();
  const [completed, setCompleted] = useState<readonly string[] | null>(null);
  const [best, setBest] = useState<Record<string, { percent: number; attempts?: number; mastered?: boolean }>>({});
  const loadBest = useMemo(() => readBest ?? (() => readRealAssessmentMap(language)), [readBest, language]);
  const [filter, setFilter] = useState<'all' | 'open' | 'todo' | 'mastered'>('all');
  const FILTERS = [
    { id: 'all' as const, label: 'همه' },
    { id: 'open' as const, label: 'بازشده' },
    { id: 'todo' as const, label: 'هنوز انجام نداده' },
    { id: 'mastered' as const, label: 'نشانه‌دار' },
  ];

  const reload = useCallback(() => {
    let alive = true;
    void Promise.all([
      readCompleted().catch(() => null),
      loadBest().catch(() => ({})),
    ]).then(([ids, bestMap]) => {
      if (!alive) return;
      setCompleted(ids ?? []);
      setBest(bestMap ?? {});
    });
    return () => { alive = false; };
  }, [readCompleted, loadBest]);

  // Re-read on every focus: a lesson completed moments ago unlocks its assessment without a manual refresh.
  useFocusEffect(reload);

  const doneSet = useMemo(() => new Set(completed ?? []), [completed]);
  const openCount = useMemo(() => lessons.reduce((count, lesson) => count + (doneSet.has(lesson.id) ? 1 : 0), 0), [lessons, doneSet]);
  const assessedCount = useMemo(() => lessons.reduce((count, lesson) => count + (best[lesson.id] ? 1 : 0), 0), [lessons, best]);
  const masteredCount = useMemo(() => lessons.reduce((count, lesson) => count + (best[lesson.id]?.mastered ? 1 : 0), 0), [lessons, best]);
  const matchesFilter = useCallback((lessonId: string) => {
    const unlocked = doneSet.has(lessonId);
    const record = best[lessonId];
    switch (filter) {
      case 'open': return unlocked;
      case 'todo': return unlocked && !record;
      case 'mastered': return !!record?.mastered;
      default: return true;
    }
  }, [doneSet, best, filter]);
  const sections = useMemo(() => levels
    .map(level => {
      const levelLessons = lessons.filter(lesson => lesson.levelId === level.id);
      return { level, levelLessons, visibleLessons: levelLessons.filter(lesson => matchesFilter(lesson.id)) };
    })
    .filter(section => section.visibleLessons.length > 0), [levels, lessons, matchesFilter]);

  const openAssessment = (lessonId: string) => {
    router.push({ pathname: assessmentPath, params: { lessonId } } as never);
  };

  const total = lessons.length;
  const percent = total > 0 ? Math.round((openCount / total) * 100) : 0;

  return (
    <View style={styles.root}>
      <View style={styles.brandRow}>
        <PageNavigation backFallback={backFallback} />
      </View>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.summaryCard}>
          <View style={styles.summaryIcon}><ClipboardCheck size={22} color={Palette.primaryDark} /></View>
          <View style={styles.summaryCopy}>
            <Text style={styles.summaryTitle}>سنجش واقعی درس‌های {courseNameFa}</Text>
            <Text style={styles.summaryText}>سنجش واقعی هر درس از خود جمله‌ها، واژگان و گفت‌وگوی همان درس ساخته می‌شود (حدود ۲۰ تا ۲۴ سؤال). فقط درس‌هایی که به پایان رسانده‌اید باز می‌شوند و با اتمام هر درس، سنجش آن درس هم خودش باز می‌شود.</Text>
            <Text style={styles.summaryMeta}>{fa(openCount)} از {fa(total)} درس باز است</Text>
            <Text style={styles.summaryMeta}>سنجش گرفته‌شده: {fa(assessedCount)} از {fa(openCount)} درسِ باز</Text>
            <Text style={styles.summaryMeta}>نشان تسلط: {fa(masteredCount)} از {fa(openCount)} درسِ باز</Text>
            <ProgressTrack value={percent} height={5} />
          </View>
        </View>

        <View style={styles.filterRow}>
          {FILTERS.map(item => {
            const selected = filter === item.id;
            return (
              <Pressable
                key={item.id}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                accessibilityLabel={`فیلتر ${item.label}`}
                onPress={() => setFilter(item.id)}
                style={({ pressed }) => [styles.filterChip, selected && styles.filterChipActive, pressed && styles.rowPressed]}
              >
                <Text style={[styles.filterChipText, selected && styles.filterChipTextActive]}>{item.label}</Text>
              </Pressable>
            );
          })}
        </View>

        {completed === null ? (
          <View style={styles.loadingWrap}><ActivityIndicator color={Palette.primary} size="large" /></View>
        ) : (
          sections.map(({ level, levelLessons, visibleLessons }) => {
            const openInLevel = levelLessons.reduce((count, lesson) => count + (doneSet.has(lesson.id) ? 1 : 0), 0);
            return (
              <View key={level.id} style={styles.levelCard}>
                <View style={styles.levelHead}>
                  <View style={[styles.levelStripe, { backgroundColor: level.color ?? Palette.primary }]} />
                  <View style={styles.levelCopy}>
                    <Text style={styles.levelTitle}>{level.title}</Text>
                    <Text style={styles.levelMeta}>{level.cefr} · {fa(levelLessons.length)} درس</Text>
                  </View>
                  <View style={[styles.levelCountBadge, openInLevel === levelLessons.length && styles.levelCountBadgeDone]}>
                    <Text style={[styles.levelCountText, openInLevel === levelLessons.length && styles.levelCountTextDone]}>{fa(openInLevel)} از {fa(levelLessons.length)} باز</Text>
                  </View>
                </View>
                <ProgressTrack value={(openInLevel / levelLessons.length) * 100} height={4} />
                <View style={styles.masteryStrip}>
                  <View style={styles.masteryDots} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                    {levelLessons.map(lesson => {
                      const unlocked = doneSet.has(lesson.id);
                      const record = best[lesson.id];
                      const dotStyle = record?.mastered ? styles.dotMastered : record ? styles.dotDone : unlocked ? styles.dotOpen : styles.dotLocked;
                      return <View key={lesson.id} style={[styles.masteryDot, dotStyle]} />;
                    })}
                  </View>
                  <Text style={styles.masteryCaption}>نشانه‌های تسلط این سطح: {fa(levelLessons.filter(lesson => best[lesson.id]?.mastered).length)} از {fa(levelLessons.length)}</Text>
                </View>
                <View style={styles.rows}>
                  {visibleLessons.map((lesson, index) => {
                    const unlocked = doneSet.has(lesson.id);
                    const record = best[lesson.id];
                    return (
                      <Pressable
                        key={lesson.id}
                        accessibilityRole="button"
                        accessibilityLabel={unlocked
                          ? (record ? `سنجش واقعی «${lesson.title}»؛ بهترین نتیجه ${fa(record.percent)}٪ در ${fa(record.attempts ?? 1)} تلاش${record.mastered ? ' · نشان تسلط' : ''}` : `سنجش واقعی «${lesson.title}»`)
                          : `درس ${fa(levelLessons.indexOf(lesson) + 1)}: ${lesson.title}؛ با تکمیل این درس باز می‌شود`}
                        accessibilityState={{ disabled: !unlocked }}
                        disabled={!unlocked}
                        onPress={() => openAssessment(lesson.id)}
                        style={({ pressed }) => [styles.row, !unlocked && styles.rowLocked, unlocked && pressed && styles.rowPressed]}
                      >
                        <View style={[styles.indexChip, !unlocked && styles.indexChipLocked]}>
                          <Text style={[styles.indexText, !unlocked && styles.indexTextLocked]}>{fa(levelLessons.indexOf(lesson) + 1)}</Text>
                        </View>
                        <View style={styles.rowCopy}>
                          <Text style={[styles.rowTitle, !unlocked && styles.rowTitleLocked]} numberOfLines={2}>{lesson.title}</Text>
                          <Text style={styles.rowHint}>{unlocked
                            ? (record ? `بهترین نتیجه ${fa(record.percent)}٪ · ${fa(record.attempts ?? 1)} تلاش${record.mastered ? ' · نشان تسلط' : ''}` : 'آمادهٔ سنجش — ۲۰ تا ۲۴ سؤال از خود همین درس')
                            : 'با تکمیل این درس باز می‌شود'}</Text>
                        </View>
                        {unlocked ? (
                          <View style={styles.openAction}>
                            {record?.mastered ? <Star size={15} color="#F59E0B" /> : null}
                            <Text style={styles.openText}>{record ? `${fa(record.percent)}٪` : 'سنجش'}</Text>
                            <ChevronLeft size={17} color={Palette.primaryDark} />
                          </View>
                        ) : <Lock size={17} color="#A5ACB8" />}
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            );
          })
        )}
      </ScrollView>
      <BottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Palette.canvas },
  brandRow: { paddingHorizontal: 12, paddingTop: 8 },
  content: { padding: Spacing.md, paddingBottom: 110, gap: Spacing.md, width: '100%', maxWidth: 720, alignSelf: 'center' },
  summaryCard: { flexDirection: 'row-reverse', gap: 12, borderRadius: Radius.lg, backgroundColor: Palette.surface, borderWidth: 1, borderColor: Palette.border, padding: Spacing.md },
  summaryIcon: { width: 44, height: 44, borderRadius: 14, backgroundColor: Palette.primarySoft, alignItems: 'center', justifyContent: 'center' },
  summaryCopy: { flex: 1, gap: 6 },
  summaryTitle: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.lg, color: Palette.ink, textAlign: 'right', writingDirection: 'rtl' },
  summaryText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, color: Palette.text, textAlign: 'right', writingDirection: 'rtl', lineHeight: 22 },
  summaryMeta: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, color: Palette.primaryDark, textAlign: 'right', writingDirection: 'rtl' },
  loadingWrap: { width: '100%', alignItems: 'center', paddingVertical: Spacing.xxl },
  levelCard: { borderRadius: Radius.lg, backgroundColor: Palette.surface, borderWidth: 1, borderColor: Palette.border, padding: Spacing.md, gap: 10, overflow: 'hidden' },
  levelHead: { flexDirection: 'row-reverse', alignItems: 'center', gap: 10 },
  levelStripe: { width: 4, height: 34, borderRadius: 2 },
  levelCopy: { flex: 1, gap: 2 },
  levelTitle: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.md, color: Palette.ink, textAlign: 'right' },
  levelMeta: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, color: Palette.text, textAlign: 'right', writingDirection: 'rtl' },
  levelCountBadge: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, backgroundColor: Palette.surfaceMuted, borderWidth: 1, borderColor: Palette.border },
  levelCountBadgeDone: { backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' },
  levelCountText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, color: Palette.text, writingDirection: 'rtl' },
  levelCountTextDone: { color: '#047857' },
  rows: { gap: 8 },
  row: { flexDirection: 'row-reverse', alignItems: 'center', gap: 10, minHeight: 54, borderRadius: Radius.md, backgroundColor: Palette.surfaceMuted, borderWidth: 1, borderColor: Palette.border, paddingHorizontal: 10, paddingVertical: 8 },
  rowLocked: { opacity: 0.62 },
  rowPressed: { backgroundColor: '#EDE9FE' },
  indexChip: { width: 30, height: 30, borderRadius: 10, backgroundColor: Palette.primarySoft, alignItems: 'center', justifyContent: 'center' },
  indexChipLocked: { backgroundColor: Palette.surfaceMuted },
  indexText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, color: Palette.primaryDark },
  indexTextLocked: { color: '#A5ACB8' },
  rowCopy: { flex: 1, gap: 2 },
  rowTitle: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, color: Palette.ink, textAlign: 'right' },
  rowTitleLocked: { color: Palette.text },
  rowHint: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, color: Palette.text, textAlign: 'right', writingDirection: 'rtl' },
  openAction: { flexDirection: 'row-reverse', alignItems: 'center', gap: 2 },
  openText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, color: Palette.primaryDark },
  filterRow: { flexDirection: 'row-reverse', gap: 8, flexWrap: 'wrap' },
  filterChip: { borderRadius: 999, borderWidth: 1, borderColor: Palette.border, backgroundColor: Palette.surface, paddingHorizontal: 14, paddingVertical: 8 },
  filterChipActive: { backgroundColor: Palette.primarySoft, borderColor: Palette.primary },
  filterChipText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, color: Palette.text },
  filterChipTextActive: { color: Palette.primaryDark },
  masteryStrip: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  masteryDots: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 4 },
  masteryDot: { width: 12, height: 12, borderRadius: 6, borderWidth: 1.5 },
  dotMastered: { backgroundColor: '#F59E0B', borderColor: '#D97706' },
  dotDone: { backgroundColor: '#34D399', borderColor: '#10B981' },
  dotOpen: { backgroundColor: '#FFFFFF', borderColor: Palette.primary },
  dotLocked: { backgroundColor: Palette.surfaceMuted, borderColor: '#C7CBD4' },
  masteryCaption: { flexShrink: 1, fontFamily: Typography.fontFamily, fontSize: 10, color: Palette.text, textAlign: 'right', writingDirection: 'rtl' },
});
