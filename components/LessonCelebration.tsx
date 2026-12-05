import { useEffect, useRef, useState } from 'react';
import { Animated, Modal, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LocalizedText as Text } from '@/components/LocalizedText';
import { ArrowLeft, BookOpenCheck, CheckCircle2, ChevronDown, ChevronUp, Flame, RefreshCw, Trophy } from 'lucide-react-native';
import { EnglishPalette as Palette } from '@/components/EnglishSupplementTask';
import { Typography } from '@/lib/theme';
import { toPersianDigits as fa } from '@/lib/format';
import { hapticTap } from '@/lib/haptics';
import { confirmRestart } from '@/lib/restartConfirm';
import { reviewPlanSummary } from '@/lib/levelReviewPlan';

export interface CelebrationStats {
  sentences: number;
  practiceTotal: number;
  practiceFirstTry: number;
  practiceSeconds: number;
  /** Average speaking-check score (0–100) when the learner did it. */
  speakingAverage?: number;
  /** Short-assessment result when the learner answered it. */
  assessmentCorrect?: number;
  assessmentTotal?: number;
  streak: number;
  /** True when this lesson is the one that extended the streak today. */
  streakExtendedToday: boolean;
}

interface Props {
  visible: boolean;
  continueLabel?: string;
  lessonTitle: string;
  stats: CelebrationStats;
  hasNextLesson: boolean;
  onContinue: () => void;
  onRestart?: () => void | Promise<void>;
  /** Spaced-repetition cards that are due right now; shows a short review suggestion when > 0. */
  dueReviews?: number;
  onReview?: () => void;
  /** Set when this lesson was the last one of its level: offers the full level review. */
  levelFinished?: { title: string; lessons: number; onStart?: () => void; /** Content readiness (0–100) of the level's CEFR band; keeps the message honest. */ readiness?: number };
  /** Medals unlocked by this specific lesson; shown right here instead of hiding them in the profile. */
  newAchievements?: ReadonlyArray<{ id: string; title: string; description: string }>;
  /** Where this lesson sits in its level: «درس ۷ از ۲۹» plus the level spine. */
  position?: { index: number; total: number; levelTitle?: string };
  /** Name of the lesson the pinned button opens, shown as its second line. */
  nextLessonTitle?: string;
  /** Explicit way back to the level list, offered inside «گزینه‌های دیگر». */
  onBackToLevels?: () => void;
}

type Tile = { key: string; value: string; label: string; highlight?: boolean };

/**
 * Shown once a lesson is saved as complete.
 *
 * One screen, one primary action: a compact header, the lesson's place in its
 * level, three numbers that mean something, one line of medals and a single
 * smart «قدم بعدی». Everything else — raw counts, seconds, the way back to the
 * level list and the destructive restart — lives behind «گزینه‌های دیگر», so the
 * pinned button is never competing with four other buttons.
 */
export default function LessonCelebration({ visible, lessonTitle, stats, hasNextLesson, onContinue, onRestart, dueReviews = 0, onReview, levelFinished, newAchievements = [], continueLabel, position, nextLessonTitle, onBackToLevels }: Props) {
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const restarting = useRef(false);
  const [restartError, setRestartError] = useState('');
  const [restartPending, setRestartPending] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const maxCardHeight = Math.max(100, height - insets.top - insets.bottom - 32);
  const restart = async () => {
    if (restarting.current || !onRestart) return;
    restarting.current = true; setRestartPending(true); setRestartError('');
    try {
      // Restarting erases this lesson's tick and review cards, so it asks first.
      if (await confirmRestart('lesson')) await onRestart();
    }
    catch { setRestartError('شروع مجدد آماده نشد؛ دوباره تلاش کنید.'); }
    finally { restarting.current = false; setRestartPending(false); }
  };
  const scale = useRef(new Animated.Value(0.7)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!visible) { scale.setValue(0.7); opacity.setValue(0); setMoreOpen(false); setRestartError(''); return; }
    hapticTap();
    Animated.parallel([
      Animated.spring(scale, { toValue: 1, friction: 6, tension: 80, useNativeDriver: true }),
      Animated.timing(opacity, { toValue: 1, duration: 260, useNativeDriver: true }),
    ]).start();
  }, [visible, scale, opacity]);

  const missed = Math.max(0, stats.practiceTotal - stats.practiceFirstTry);
  const accuracy = stats.practiceTotal > 0 ? Math.round((stats.practiceFirstTry / stats.practiceTotal) * 100) : null;
  const assessmentPercent = stats.assessmentTotal ? Math.round(((stats.assessmentCorrect ?? 0) / stats.assessmentTotal) * 100) : null;

  // Three numbers at most; the rest are still available inside «گزینه‌های دیگر».
  const tiles: Tile[] = [];
  if (accuracy !== null) tiles.push({ key: 'accuracy', value: `${fa(accuracy)}٪`, label: 'دقت', highlight: true });
  tiles.push({ key: 'sentences', value: fa(stats.sentences), label: 'جملهٔ تمرین‌شده' });
  if (typeof stats.speakingAverage === 'number') tiles.push({ key: 'speaking', value: `${fa(stats.speakingAverage)}٪`, label: 'گفتار' });
  if (assessmentPercent !== null) tiles.push({ key: 'assessment', value: `${fa(assessmentPercent)}٪`, label: 'سنجش' });
  const shownTiles = tiles.slice(0, 3);

  const plan = levelFinished ? reviewPlanSummary(levelFinished.lessons) : null;
  const nextStep: 'level' | 'cards' | 'missed' | 'lesson' | 'done' =
    levelFinished?.onStart ? 'level'
      : dueReviews > 0 && onReview ? 'cards'
        : missed > 0 && onReview ? 'missed'
          : hasNextLesson ? 'lesson' : 'done';

  const medalLine = newAchievements.length === 1
    ? `یک نشان تازه: «${newAchievements[0].title}»`
    : `${fa(newAchievements.length)} نشان تازه: ${newAchievements.slice(0, 2).map(item => `«${item.title}»`).join('، ')}${newAchievements.length > 2 ? ' و…' : ''}`;

  const detailRows: { key: string; label: string; value: string }[] = [];
  if (stats.practiceTotal > 0) detailRows.push({ key: 'challenge', label: 'چالش', value: `${fa(stats.practiceFirstTry)}/${fa(stats.practiceTotal)}` });
  if (stats.practiceSeconds > 0) detailRows.push({ key: 'seconds', label: 'زمان', value: `${fa(stats.practiceSeconds)} ث` });
  if (stats.assessmentTotal) detailRows.push({ key: 'assessment', label: 'سنجش', value: `${fa(stats.assessmentCorrect ?? 0)}/${fa(stats.assessmentTotal)}` });
  detailRows.push({ key: 'sentences', label: 'جمله', value: fa(stats.sentences) });
  if (typeof stats.speakingAverage === 'number') detailRows.push({ key: 'speaking', label: 'گفتار', value: `${fa(stats.speakingAverage)}٪` });
  if (missed > 0) detailRows.push({ key: 'missed', label: 'خطادار', value: fa(missed) });

  const continueText = continueLabel ?? (hasNextLesson ? 'درس بعدی' : 'بازگشت به سطح‌ها');

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onContinue}>
      <View style={[styles.backdrop, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 16 }]}>
        <Animated.View style={[styles.card, { maxHeight: maxCardHeight, opacity, transform: [{ scale }] }]}>
          <ScrollView style={styles.scroll} contentContainerStyle={styles.cardContent} showsVerticalScrollIndicator keyboardShouldPersistTaps="handled">
            <View style={styles.headRow}>
              <View style={styles.headIcon}><CheckCircle2 size={24} color={Palette.success} /></View>
              <View style={styles.headCopy}>
                <Text style={styles.title}>{levelFinished ? `سطح «${levelFinished.title}» تمام شد` : 'درس تمام شد'}</Text>
                <Text style={styles.subtitle} numberOfLines={2}>«{lessonTitle}»</Text>
              </View>
              <View style={styles.streakPill}>
                <Flame size={13} color="#D97706" />
                <Text style={styles.streakText}>{stats.streak > 0 ? `روز ${fa(stats.streak)}` : 'روز اول'}</Text>
              </View>
            </View>

            {position && position.total > 0 ? <View style={styles.place}>
              <View style={styles.placeRow}>
                <Text style={styles.placeLevel} numberOfLines={1}>{position.levelTitle ?? 'این سطح'}</Text>
                <Text style={styles.placeCount}>درس {fa(position.index)} از {fa(position.total)}</Text>
              </View>
              {position.total <= 40 ? <View style={styles.spine}>
                {Array.from({ length: position.total }, (_, index) => (
                  <View key={index} style={[styles.spineTick, { backgroundColor: index < position.index - 1 ? Palette.success : index === position.index - 1 ? Palette.primary : '#E4E8F4' }]} />
                ))}
              </View> : <View style={styles.spineTrack}>
                <View style={[styles.spineFill, { width: `${Math.min(100, Math.round((position.index / position.total) * 100))}%` }]} />
              </View>}
            </View> : null}

            <View style={styles.threeRow}>
              {shownTiles.map(tile => (
                <View key={tile.key} style={[styles.tile, tile.highlight && styles.tileHighlight]}>
                  <Text style={[styles.tileValue, tile.highlight && { color: Palette.success }]}>{tile.value}</Text>
                  <Text style={styles.tileLabel} numberOfLines={1} adjustsFontSizeToFit>{tile.label}</Text>
                </View>
              ))}
            </View>

            {newAchievements.length ? <Pressable accessibilityRole="button" accessibilityLabel="نشان‌های تازهٔ این درس" onPress={() => setMoreOpen(true)} style={styles.medalLine}>
              <View style={styles.medalIcon}><Trophy size={14} color="#B45309" /></View>
              <Text style={styles.medalLineText} numberOfLines={2}>{medalLine}</Text>
              <ArrowLeft size={14} color="#B45309" />
            </Pressable> : null}

            {nextStep === 'level' && levelFinished ? <View style={[styles.nextCard, styles.nextGold]}>
              <Text style={styles.nextLabel}>قدم بعدی</Text>
              <Text style={styles.nextTitle}>مرور فصل {levelFinished.title}</Text>
              <Text style={styles.nextText}>{fa(plan?.lessons ?? levelFinished.lessons)} درس · {fa(plan?.hits ?? 0)} ضربه · در {fa(plan?.stations ?? 1)} ایستگاه، با ذخیرهٔ پیشرفت{levelFinished.readiness !== undefined && levelFinished.readiness < 100 ? `\nتا اینجا ${fa(levelFinished.readiness)}٪ محتوای این باند آماده شده است.` : ''}</Text>
              <Pressable accessibilityRole="button" accessibilityLabel="مرور کامل سطح" onPress={levelFinished.onStart} style={styles.nextGoldButton}>
                <BookOpenCheck size={16} color="#FFFFFF" /><Text style={styles.nextGoldButtonText}>شروع مرور فصل</Text>
              </Pressable>
            </View> : null}

            {nextStep === 'cards' ? <View style={styles.nextCard}>
              <Text style={styles.nextLabel}>قدم بعدی</Text>
              <Text style={styles.nextTitle}>{fa(dueReviews)} کارت مرور سررسید</Text>
              <Text style={styles.nextText}>حدود {fa(Math.max(1, Math.ceil(dueReviews / 4)))} دقیقه · همین حالا بهترین زمان است</Text>
              <Pressable accessibilityRole="button" accessibilityLabel="مرور کارت‌های سررسید" onPress={onReview} style={styles.nextSoftButton}>
                <RefreshCw size={15} color={Palette.primaryDark} /><Text style={styles.nextSoftButtonText}>مرور کارت‌ها</Text>
              </Pressable>
            </View> : null}

            {nextStep === 'missed' ? <View style={styles.nextCard}>
              <Text style={styles.nextLabel}>قدم بعدی</Text>
              <Text style={styles.nextTitle}>{fa(missed)} جملهٔ خطادار</Text>
              <Text style={styles.nextText}>همین جمله‌ها به کارت مرور اضافه شدند؛ یک دور کوتاه کافی است.</Text>
              <Pressable accessibilityRole="button" accessibilityLabel="مرور جمله‌های خطادار" onPress={onReview} style={styles.nextSoftButton}>
                <RefreshCw size={15} color={Palette.primaryDark} /><Text style={styles.nextSoftButtonText}>مرور جمله‌های خطادار</Text>
              </Pressable>
            </View> : null}

            {nextStep === 'lesson' ? <View style={styles.nextCard}>
              <Text style={styles.nextLabel}>قدم بعدی</Text>
              <Text style={styles.nextTitle}>{nextLessonTitle ? `درس «${nextLessonTitle}»` : 'درس بعدی همین سطح'}</Text>
              <Text style={styles.nextText}>پیشرفت این درس ذخیره شد؛ با دکمهٔ پایین ادامه بده یا همین‌جا استراحت کن.</Text>
            </View> : null}

            {nextStep === 'done' ? <View style={styles.nextCard}>
              <Text style={styles.nextLabel}>قدم بعدی</Text>
              <Text style={styles.nextTitle}>درس‌های این مسیر تمام شد</Text>
              <Text style={styles.nextText}>از فهرست سطح‌ها می‌توانی مرور فصل یا آزمون پایان سطح را برداری.</Text>
            </View> : null}

            <Pressable accessibilityRole="button" accessibilityLabel="گزینه‌های دیگر" accessibilityState={{ expanded: moreOpen }} onPress={() => setMoreOpen(value => !value)} style={styles.moreButton}>
              <Text style={styles.moreText}>گزینه‌های دیگر</Text>
              {moreOpen ? <ChevronUp size={15} color={Palette.muted} /> : <ChevronDown size={15} color={Palette.muted} />}
            </Pressable>

            {moreOpen ? <View style={styles.sheet}>
              <Text style={styles.sheetLabel}>جزئیات این درس</Text>
              <View style={styles.detailGrid}>
                {detailRows.map(row => (
                  <View key={row.key} style={styles.detailCell}>
                    <Text style={styles.detailLabel}>{row.label}</Text>
                    <Text style={styles.detailValue}>{row.value}</Text>
                  </View>
                ))}
              </View>
              {newAchievements.length ? <View style={styles.medalBox}>
                {newAchievements.map(item => (
                  <View key={item.id} style={styles.medalRow}>
                    <View style={styles.medalIcon}><Trophy size={15} color="#B45309" /></View>
                    <View style={styles.medalCopy}>
                      <Text style={styles.medalName}>{item.title}</Text>
                      <Text style={styles.medalDesc}>{item.description}</Text>
                    </View>
                  </View>
                ))}
              </View> : null}
              {restartError ? <Text accessibilityRole="alert" style={styles.restartError}>{restartError}</Text> : null}
              {onBackToLevels ? <Pressable accessibilityRole="button" accessibilityLabel="بازگشت به سطح‌ها" onPress={onBackToLevels} style={styles.sheetGhost}>
                <Text style={styles.sheetGhostText}>بازگشت به سطح‌ها</Text>
              </Pressable> : null}
              {onRestart ? <Pressable accessibilityRole="button" accessibilityLabel="شروع از ابتدای این درس" accessibilityState={{ disabled: restartPending }} disabled={restartPending} onPress={() => void restart()} style={styles.sheetDanger}>
                <RefreshCw size={15} color="#B91C1C" /><Text style={styles.sheetDangerText}>شروع از ابتدای این درس…</Text>
              </Pressable> : null}
              {onRestart ? <Text style={styles.sheetNote}>این گزینه تیک تکمیل و کارت‌های مرور همین درس را پاک می‌کند و پیش از اجرا می‌پرسد.</Text> : null}
            </View> : null}
          </ScrollView>
          <View style={styles.actions}>
            <Pressable accessibilityRole="button" accessibilityLabel={continueText} disabled={restartPending} onPress={onContinue} style={styles.button}>
              <View style={styles.buttonCopy}>
                <Text style={styles.buttonText} numberOfLines={1} adjustsFontSizeToFit>{continueText}</Text>
                {hasNextLesson && nextLessonTitle ? <Text style={styles.buttonSub} numberOfLines={1}>{nextLessonTitle}</Text> : null}
              </View>
              <ArrowLeft size={18} color="#FFFFFF" />
            </Pressable>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.55)', alignItems: 'center', justifyContent: 'center', padding: 16 },
  card: { width: '100%', maxWidth: 380, borderRadius: 24, backgroundColor: '#FFFFFF', overflow: 'hidden', flexShrink: 1 },
  scroll: { width: '100%', flexShrink: 1 },
  cardContent: { padding: 16, gap: 10 },
  actions: { width: '100%', padding: 14, paddingTop: 10, gap: 8, borderTopWidth: 1, borderTopColor: '#E2E8F0' },
  headRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 10 },
  headIcon: { width: 44, height: 44, borderRadius: 15, backgroundColor: Palette.successSoft, borderWidth: 1, borderColor: '#A7DFCD', alignItems: 'center', justifyContent: 'center' },
  headCopy: { flex: 1, minWidth: 0, gap: 1 },
  title: { fontFamily: Typography.fontFamily, fontSize: 16, color: Palette.ink, textAlign: 'right', writingDirection: 'rtl' },
  subtitle: { fontFamily: Typography.fontFamily, fontSize: 12, lineHeight: 19, color: Palette.text, textAlign: 'right', writingDirection: 'rtl' },
  streakPill: { flexDirection: 'row-reverse', alignItems: 'center', gap: 5, paddingHorizontal: 9, paddingVertical: 6, borderRadius: 999, backgroundColor: '#FEF3C7', borderWidth: 1, borderColor: '#FCD34D' },
  streakText: { fontFamily: Typography.fontFamily, fontSize: 11, color: '#92400E' },
  place: { borderRadius: 15, backgroundColor: Palette.surfaceMuted, borderWidth: 1, borderColor: Palette.border, padding: 11, gap: 8 },
  placeRow: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  placeLevel: { flexShrink: 1, fontFamily: Typography.fontFamily, fontSize: 11, color: Palette.text, textAlign: 'right', writingDirection: 'rtl' },
  placeCount: { fontFamily: Typography.fontFamily, fontSize: 11.5, color: Palette.primaryDark },
  spine: { flexDirection: 'row-reverse', gap: 2 },
  spineTick: { flex: 1, height: 6, borderRadius: 3 },
  spineTrack: { height: 6, borderRadius: 3, backgroundColor: '#E4E8F4', overflow: 'hidden' },
  spineFill: { height: 6, borderRadius: 3, backgroundColor: Palette.primary },
  threeRow: { flexDirection: 'row-reverse', gap: 8 },
  tile: { flex: 1, minWidth: 0, borderRadius: 15, backgroundColor: Palette.surfaceMuted, borderWidth: 1, borderColor: Palette.border, paddingVertical: 11, paddingHorizontal: 6, alignItems: 'center', gap: 2 },
  tileHighlight: { backgroundColor: Palette.successSoft, borderColor: '#A7DFCD' },
  tileValue: { fontFamily: Typography.fontFamily, fontSize: 19, color: Palette.primaryDark },
  tileLabel: { fontFamily: Typography.fontFamily, fontSize: 10, color: Palette.text, textAlign: 'center' },
  medalLine: { flexDirection: 'row-reverse', alignItems: 'center', gap: 8, borderRadius: 14, backgroundColor: '#FFF7ED', borderWidth: 1, borderColor: '#FED7AA', paddingHorizontal: 11, paddingVertical: 9 },
  medalLineText: { flex: 1, minWidth: 0, fontFamily: Typography.fontFamily, fontSize: 11.5, lineHeight: 18, color: '#7C2D12', textAlign: 'right', writingDirection: 'rtl' },
  medalIcon: { width: 26, height: 26, borderRadius: 13, backgroundColor: '#FFEDD5', alignItems: 'center', justifyContent: 'center' },
  nextCard: { borderRadius: 16, backgroundColor: Palette.surface, borderWidth: 1, borderColor: Palette.border, padding: 13, gap: 5 },
  nextGold: { backgroundColor: '#FFFBEB', borderColor: '#FCD34D' },
  nextLabel: { fontFamily: Typography.fontFamily, fontSize: 10, color: Palette.muted, textAlign: 'right', writingDirection: 'rtl' },
  nextTitle: { fontFamily: Typography.fontFamily, fontSize: 14.5, color: Palette.ink, textAlign: 'right', writingDirection: 'rtl' },
  nextText: { fontFamily: Typography.fontFamily, fontSize: 11.5, lineHeight: 20, color: Palette.text, textAlign: 'right', writingDirection: 'rtl' },
  nextGoldButton: { marginTop: 6, minHeight: 44, borderRadius: 13, backgroundColor: '#D97706', flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: 8 },
  nextGoldButtonText: { fontFamily: Typography.fontFamily, fontSize: 13, color: '#FFFFFF' },
  nextSoftButton: { marginTop: 6, minHeight: 44, borderRadius: 13, backgroundColor: Palette.primarySoft, borderWidth: 1, borderColor: '#DDE2FF', flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: 8 },
  nextSoftButtonText: { flexShrink: 1, fontFamily: Typography.fontFamily, fontSize: 12.5, color: Palette.primaryDark, textAlign: 'center' },
  moreButton: { minHeight: 38, flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: 6 },
  moreText: { fontFamily: Typography.fontFamily, fontSize: 11.5, color: Palette.muted },
  sheet: { borderRadius: 16, backgroundColor: Palette.canvas, borderWidth: 1, borderColor: Palette.border, padding: 12, gap: 9 },
  sheetLabel: { fontFamily: Typography.fontFamily, fontSize: 11, color: Palette.muted, textAlign: 'right', writingDirection: 'rtl' },
  detailGrid: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 7 },
  detailCell: { flexGrow: 1, flexBasis: 92, borderRadius: 12, backgroundColor: Palette.surface, borderWidth: 1, borderColor: Palette.border, paddingHorizontal: 10, paddingVertical: 8, gap: 2 },
  detailLabel: { fontFamily: Typography.fontFamily, fontSize: 10, color: Palette.muted, textAlign: 'right', writingDirection: 'rtl' },
  detailValue: { fontFamily: Typography.fontFamily, fontSize: 13, color: Palette.ink, textAlign: 'right', writingDirection: 'rtl' },
  medalBox: { borderRadius: 13, backgroundColor: '#FFF7ED', borderWidth: 1, borderColor: '#FED7AA', padding: 10, gap: 8 },
  medalRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 8 },
  medalCopy: { flex: 1, minWidth: 0, alignItems: 'flex-end', gap: 1 },
  medalName: { fontFamily: Typography.fontFamily, fontSize: 12.5, color: '#7C2D12', textAlign: 'right', writingDirection: 'rtl' },
  medalDesc: { fontFamily: Typography.fontFamily, fontSize: 10, lineHeight: 16, color: '#9A3412', textAlign: 'right', writingDirection: 'rtl' },
  sheetGhost: { minHeight: 44, borderRadius: 13, backgroundColor: Palette.surface, borderWidth: 1, borderColor: Palette.border, alignItems: 'center', justifyContent: 'center' },
  sheetGhostText: { fontFamily: Typography.fontFamily, fontSize: 12.5, color: Palette.primaryDark },
  sheetDanger: { minHeight: 44, borderRadius: 13, backgroundColor: '#FEF2F2', borderWidth: 1, borderColor: '#FECACA', flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: 8 },
  sheetDangerText: { flexShrink: 1, fontFamily: Typography.fontFamily, fontSize: 12.5, color: '#B91C1C', textAlign: 'center' },
  sheetNote: { fontFamily: Typography.fontFamily, fontSize: 10.5, lineHeight: 18, color: Palette.muted, textAlign: 'right', writingDirection: 'rtl' },
  restartError: { color: '#B91C1C', textAlign: 'right', fontFamily: Typography.fontFamily, fontSize: 11.5, lineHeight: 19 },
  button: { width: '100%', minHeight: 52, flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: Palette.primary, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 10 },
  buttonCopy: { flexShrink: 1, alignItems: 'center', gap: 1 },
  buttonText: { fontFamily: Typography.fontFamily, fontSize: 15, color: '#FFFFFF', textAlign: 'center' },
  buttonSub: { fontFamily: Typography.fontFamily, fontSize: 10.5, color: 'rgba(255,255,255,0.85)', textAlign: 'center' },
});
