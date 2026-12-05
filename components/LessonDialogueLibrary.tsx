import { useCallback, useEffect, useMemo, useState, type ComponentType } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { LocalizedText as Text } from '@/components/LocalizedText';
import { ChevronLeft, ClipboardCheck, Lock, MessagesSquare } from 'lucide-react-native';
import { PageNavigation } from '@/components/PageNavigation';
import { ProgressTrack } from '@/components/ProgressTrack';
import { EnglishPalette as Palette } from '@/components/EnglishSupplementTask';
import { toPersianDigits as fa } from '@/lib/format';
import { readRealAssessmentMap, type RealAssessmentLanguage } from '@/lib/realAssessment';
import { Radius, Spacing, Typography } from '@/lib/theme';

/**
 * «گفت‌وگوهای درس‌ها» — every lesson's closing dialogue room, listed per level.
 * Only lessons whose completion is stored on the device open; a lesson unlocks
 * by itself as soon as it is completed (the list re-reads progress on focus).
 */
export interface DialogueLibraryLesson { id: string; title: string; levelId: number }
export interface DialogueLibraryLevel { id: number; title: string; cefr: string; color?: string }

interface Props {
  /** Language slug used in the room route; every shipped course is supported. */
  language: RealAssessmentLanguage;
  /** Persian course name used in headings, e.g. 'انگلیسی'. */
  courseNameFa: string;
  levels: readonly DialogueLibraryLevel[];
  lessons: readonly DialogueLibraryLesson[];
  /** Local-first completion read; must resolve to the completed lesson ids. */
  readCompleted: () => Promise<readonly string[]>;
  /** Optional per-lesson best «سنجش واقعی» percentages; defaults to the local real-assessment store. */
  readBest?: () => Promise<Record<string, { percent: number; attempts?: number; mastered?: boolean }>>;
  BottomNav: ComponentType;
  backFallback: string;
  /** Route the per-lesson «سنجش واقعی» chip opens, e.g. '/lang/assessment'. */
  assessmentPath: string;
}

export default function LessonDialogueLibrary({ language, courseNameFa, levels, lessons, readCompleted, readBest, BottomNav, backFallback, assessmentPath }: Props) {
  const router = useRouter();
  const [completed, setCompleted] = useState<readonly string[] | null>(null);
  const [best, setBest] = useState<Record<string, { percent: number; mastered?: boolean }>>({});
  const loadBest = useMemo(() => readBest ?? (() => readRealAssessmentMap(language)), [readBest, language]);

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

  // Re-read on every focus: a lesson completed moments ago unlocks its dialogue without any manual refresh.
  useFocusEffect(reload);

  const doneSet = useMemo(() => new Set(completed ?? []), [completed]);
  const openCount = useMemo(() => lessons.reduce((count, lesson) => count + (doneSet.has(lesson.id) ? 1 : 0), 0), [lessons, doneSet]);
  const assessedCount = useMemo(() => lessons.reduce((count, lesson) => count + (best[lesson.id] ? 1 : 0), 0), [lessons, best]);
  const sections = useMemo(() => levels
    .map(level => ({ level, levelLessons: lessons.filter(lesson => lesson.levelId === level.id) }))
    .filter(section => section.levelLessons.length > 0), [levels, lessons]);

  const openLesson = (lessonId: string) => {
    router.push({ pathname: '/dialogue-room/[language]', params: { language, lessonId } } as never);
  };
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
          <View style={styles.summaryIcon}><MessagesSquare size={22} color={Palette.primaryDark} /></View>
          <View style={styles.summaryCopy}>
            <Text style={styles.summaryTitle}>گفت‌وگوهای درس‌های {courseNameFa}</Text>
            <Text style={styles.summaryText}>گفت‌وگوی پایان هر درس، جداگانه و مرتب بر اساس سطح و درس. فقط درس‌هایی که به پایان رسانده‌اید باز می‌شوند و هر درس با اتمام خودکار باز می‌شود.</Text>
            <Text style={styles.summaryMeta}>{fa(openCount)} از {fa(total)} گفت‌وگو باز است</Text>
            <Text style={styles.summaryMeta}>سنجش واقعی: {fa(assessedCount)} از {fa(openCount)} درسِ باز نمره گرفته</Text>
            <ProgressTrack value={percent} height={5} />
          </View>
        </View>

        {completed === null ? (
          <View style={styles.loadingWrap}><ActivityIndicator color={Palette.primary} size="large" /></View>
        ) : (
          sections.map(({ level, levelLessons }) => {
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
                <View style={styles.rows}>
                  {levelLessons.map((lesson, index) => {
                    const unlocked = doneSet.has(lesson.id);
                    return (
                      <Pressable
                        key={lesson.id}
                        accessibilityRole="button"
                        accessibilityLabel={unlocked ? `گفت‌وگوی درس ${fa(index + 1)}: ${lesson.title}` : `درس ${fa(index + 1)}: ${lesson.title}؛ با تکمیل این درس باز می‌شود`}
                        accessibilityState={{ disabled: !unlocked }}
                        disabled={!unlocked}
                        onPress={() => openLesson(lesson.id)}
                        style={({ pressed }) => [styles.row, !unlocked && styles.rowLocked, unlocked && pressed && styles.rowPressed]}
                      >
                        <View style={[styles.indexChip, !unlocked && styles.indexChipLocked]}>
                          <Text style={[styles.indexText, !unlocked && styles.indexTextLocked]}>{fa(index + 1)}</Text>
                        </View>
                        <View style={styles.rowCopy}>
                          <Text style={[styles.rowTitle, !unlocked && styles.rowTitleLocked]} numberOfLines={2}>{lesson.title}</Text>
                          <Text style={styles.rowHint}>{unlocked ? (best[lesson.id] ? `گفت‌وگو و سنجش واقعی آماده‌اند · بهترین سنجش ${fa(best[lesson.id].percent)}٪${best[lesson.id].mastered ? ' · نشان تسلط' : ''}` : 'گفت‌وگو و سنجش واقعی آماده‌اند') : 'با تکمیل این درس باز می‌شود'}</Text>
                        </View>
                        {unlocked ? (
                          <View style={styles.rowActions}>
                            <Pressable
                              accessibilityRole="button"
                              accessibilityLabel={best[lesson.id] ? `سنجش واقعی «${lesson.title}»؛ بهترین نتیجه ${fa(best[lesson.id].percent)}٪${best[lesson.id].mastered ? ' · نشان تسلط' : ''}` : `سنجش واقعی «${lesson.title}»`}
                              onPress={() => openAssessment(lesson.id)}
                              style={({ pressed }) => [styles.assessChip, pressed && styles.assessChipPressed]}
                            >
                              <ClipboardCheck size={15} color={Palette.primaryDark} />
                              <Text style={styles.assessChipText}>{best[lesson.id] ? `${fa(best[lesson.id].percent)}٪` : 'سنجش'}</Text>
                            </Pressable>
                            <View style={styles.openAction}><Text style={styles.openText}>گفت‌وگو</Text><ChevronLeft size={17} color={Palette.primaryDark} /></View>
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
  summaryText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, color: Palette.text, textAlign: 'right', writingDirection: 'rtl', lineHeight: 20 },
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
  rowActions: { flexDirection: 'row-reverse', alignItems: 'center', gap: 10 },
  assessChip: { flexDirection: 'row-reverse', alignItems: 'center', gap: 5, borderRadius: 999, backgroundColor: Palette.primarySoft, borderWidth: 1, borderColor: '#D8D4FF', paddingHorizontal: 10, paddingVertical: 7, minWidth: 64, justifyContent: 'center' },
  assessChipPressed: { backgroundColor: '#DED9FF' },
  assessChipText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, color: Palette.primaryDark },
  openAction: { flexDirection: 'row-reverse', alignItems: 'center', gap: 2 },
  openText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, color: Palette.primaryDark },
});
