import { LocalizedText as Text } from '@/components/LocalizedText';
import { Pressable, StyleSheet, View } from 'react-native';
import { ChevronRight, ListChecks, Pause, Play, Timer } from 'lucide-react-native';
import { Colors, Radius, Spacing, Typography } from '@/lib/theme';
import { toPersianDigits as fa } from '@/lib/format';
import { AUTO_ADVANCE_SECONDS } from '@/lib/conversationRoom';

/**
 * «درس ۳ از ۹» — where the room is in the level, and the calm five-second
 * countdown that carries both learners into the next lesson.
 */
export default function RoomLessonBar({
  lessonIndex,
  lessonCount,
  lessonTitle,
  levelLabel,
  autoAdvance,
  countdown,
  paused,
  levelFinished,
  busy,
  onToggleAuto,
  onPauseCountdown,
  onPrevious,
  onNext,
  onOpenList,
  onReport,
}: {
  lessonIndex: number;
  lessonCount: number;
  lessonTitle: string;
  levelLabel: string;
  autoAdvance: boolean;
  countdown: number | null;
  paused: boolean;
  levelFinished: boolean;
  busy: boolean;
  onToggleAuto: (on: boolean) => void;
  onPauseCountdown: (paused: boolean) => void;
  onPrevious: () => void;
  onNext: () => void;
  onOpenList: () => void;
  onReport: () => void;
}) {
  const progress = lessonCount > 0 ? Math.round(((lessonIndex + 1) / lessonCount) * 100) : 0;
  return (
    <View style={styles.wrap}>
      <View style={styles.topRow}>
        <View style={styles.titleGroup}>
          <View style={styles.levelPill}><Text style={styles.levelPillText}>{levelLabel}</Text></View>
          <Text style={styles.counter}>درس {fa(lessonIndex + 1)} از {fa(lessonCount)}</Text>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="فهرست درس‌های این سطح" style={styles.listButton} onPress={onOpenList}>
          <ListChecks size={12} color={Colors.primary[600]} />
          <Text style={styles.listButtonText}>درس‌ها</Text>
        </Pressable>
      </View>
      <Text style={styles.lessonTitle} numberOfLines={1}>{lessonTitle}</Text>
      <View style={styles.track}><View style={[styles.fill, { width: `${Math.max(3, progress)}%` }]} /></View>

      {countdown !== null ? (
        <View style={styles.countdownRow}>
          <Timer size={14} color={Colors.accent[700]} />
          <Text style={styles.countdownText}>
            {countdown > 0
              ? `درس تمام شد؛ درس بعدی تا ${fa(countdown)} ثانیهٔ دیگر برای هر دو شروع می‌شود.`
              : 'در حال رفتن به درس بعدی…'}
          </Text>
          <Pressable accessibilityRole="button" accessibilityLabel={paused ? 'ادامهٔ رفتن خودکار' : 'توقف رفتن خودکار به درس بعد'} style={styles.pauseButton} onPress={() => onPauseCountdown(!paused)}>
            {paused ? <Play size={12} color={Colors.primary[600]} /> : <Pause size={12} color={Colors.primary[600]} />}
            <Text style={styles.pauseText}>{paused ? 'ادامه' : 'توقف'}</Text>
          </Pressable>
        </View>
      ) : null}

      {levelFinished ? (
        <View style={styles.levelDoneRow}>
          <Text style={styles.levelDoneText}>همهٔ درس‌های این سطح تمام شد.</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="گزارش اتاق" style={styles.reportButton} onPress={onReport}>
            <Text style={styles.reportButtonText}>گزارش اتاق</Text>
          </Pressable>
        </View>
      ) : null}

      <View style={styles.bottomRow}>
        <Pressable accessibilityRole="button" accessibilityLabel="درس قبلی" style={[styles.navButton, (lessonIndex === 0 || busy) && styles.disabled]} disabled={lessonIndex === 0 || busy} onPress={onPrevious}>
          <ChevronRight size={12} color={Colors.primary[600]} />
          <Text style={styles.navText}>درس قبلی</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={autoAdvance ? 'خاموش کردن رفتن خودکار درس‌ها' : 'روشن کردن رفتن خودکار درس‌ها'}
          style={[styles.autoButton, autoAdvance && styles.autoButtonOn]}
          onPress={() => onToggleAuto(!autoAdvance)}
        >
          <Text style={[styles.autoText, autoAdvance && styles.autoTextOn]}>
            {autoAdvance ? `رفتن خودکار روشن (${fa(AUTO_ADVANCE_SECONDS)} ثانیه)` : 'رفتن خودکار خاموش'}
          </Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="درس بعدی" style={[styles.navButton, (lessonIndex >= lessonCount - 1 || busy) && styles.disabled]} disabled={lessonIndex >= lessonCount - 1 || busy} onPress={onNext}>
          <Text style={styles.navText}>درس بعدی</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginHorizontal: Spacing.md, marginTop: 5, backgroundColor: '#FFFFFF', borderRadius: Radius.md, borderWidth: 1, borderColor: '#E3E7F3', padding: Spacing.sm, gap: 5 },
  topRow: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  titleGroup: { flexDirection: 'row-reverse', alignItems: 'center', gap: 6 },
  levelPill: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: Radius.full, backgroundColor: Colors.primary[500] },
  levelPillText: { fontFamily: Typography.latinFontFamily, fontSize: 9.5, fontWeight: '800', color: '#FFFFFF' },
  counter: { fontFamily: Typography.boldFontFamily, fontSize: 11, color: '#211A68' },
  listButton: { flexDirection: 'row-reverse', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 3, borderRadius: Radius.full, backgroundColor: '#F5F4FF', borderWidth: 1, borderColor: Colors.primary[200] },
  listButtonText: { fontFamily: Typography.fontFamily, fontSize: 9.5, color: Colors.primary[600] },
  lessonTitle: { fontFamily: Typography.fontFamily, fontSize: 11, color: '#475569', textAlign: 'right' },
  track: { height: 4, borderRadius: 2, backgroundColor: '#EEF0F6', overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 2, backgroundColor: Colors.accent[500] },
  countdownRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 5, backgroundColor: '#ECFDF8', borderRadius: Radius.sm, borderWidth: 1, borderColor: '#AEF3DF', padding: 6 },
  countdownText: { flex: 1, fontFamily: Typography.fontFamily, fontSize: 10.5, lineHeight: 17, color: Colors.accent[800], textAlign: 'right' },
  pauseButton: { flexDirection: 'row-reverse', alignItems: 'center', gap: 3, paddingHorizontal: 7, paddingVertical: 3, borderRadius: Radius.full, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: Colors.primary[200] },
  pauseText: { fontFamily: Typography.fontFamily, fontSize: 9.5, color: Colors.primary[600] },
  levelDoneRow: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', gap: 6, backgroundColor: '#FFFBEB', borderRadius: Radius.sm, borderWidth: 1, borderColor: '#FCD34D', padding: 6 },
  levelDoneText: { fontFamily: Typography.boldFontFamily, fontSize: 10.5, color: Colors.warning[700] },
  reportButton: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radius.full, backgroundColor: Colors.warning[600] },
  reportButtonText: { fontFamily: Typography.boldFontFamily, fontSize: 10, color: '#FFFFFF' },
  bottomRow: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', gap: 5 },
  navButton: { flexDirection: 'row-reverse', alignItems: 'center', gap: 2, paddingHorizontal: 8, paddingVertical: 4, borderRadius: Radius.full, backgroundColor: '#F8FAFF', borderWidth: 1, borderColor: '#E3E7F3' },
  navText: { fontFamily: Typography.fontFamily, fontSize: 9.5, color: Colors.primary[600] },
  autoButton: { flex: 1, alignItems: 'center', paddingVertical: 4, borderRadius: Radius.full, backgroundColor: '#F5F7FB', borderWidth: 1, borderColor: '#E0E6EF' },
  autoButtonOn: { backgroundColor: '#ECFDF8', borderColor: '#AEF3DF' },
  autoText: { fontFamily: Typography.fontFamily, fontSize: 9.5, color: '#7C8AA5' },
  autoTextOn: { fontFamily: Typography.boldFontFamily, color: Colors.accent[700] },
  disabled: { opacity: 0.45 },
});
