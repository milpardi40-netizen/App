import { LocalizedText as Text } from '@/components/LocalizedText';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Sparkles, X } from 'lucide-react-native';
import { Colors, Radius, Spacing, Typography } from '@/lib/theme';
import { toPersianDigits as fa } from '@/lib/format';
import type { TurnConversationPlan, TurnReport } from '@/lib/turnConversation';

/** The lesson-practice report, unchanged from the shipped conversation screen. */
export default function TurnReportCard({
  report,
  plan,
  onClose,
  onBack,
  embedded = false,
}: {
  report: TurnReport;
  plan: TurnConversationPlan;
  onClose: () => void;
  onBack: () => void;
  /** Inside the unified report sheet the card must not paint its own overlay. */
  embedded?: boolean;
}) {
  const metric = (label: string, value: number | null) => (
    <View style={styles.metricRow}>
      <Text style={styles.metricLabel}>{label}</Text>
      <View style={styles.metricTrack}>
        <View style={[styles.metricFill, value === null && styles.metricFillMuted, { width: `${value === null ? 0 : Math.max(4, value)}%` }]} />
      </View>
      <Text style={[styles.metricValue, value === null && styles.metricValueMuted]}>{value === null ? '—' : `${fa(value)}٪`}</Text>
    </View>
  );

  const body = (
        <ScrollView contentContainerStyle={styles.reportContent} showsVerticalScrollIndicator={false} scrollEnabled={!embedded}>
          <View style={styles.reportHeader}>
            <View style={styles.reportHeaderCopy}>
              <Text style={styles.reportKicker}>گزارش پایان مکالمه</Text>
              <Text style={styles.reportTitle}>{plan.titleFa}</Text>
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel="بستن گزارش" onPress={onClose} style={styles.reportClose}><X size={18} color={Colors.neutral[400]} /></Pressable>
          </View>

          <View style={styles.overallRow}>
            <View style={styles.overallCircle}>
              <Text style={styles.overallValue}>{fa(report.overall)}</Text>
              <Text style={styles.overallUnit}>٪</Text>
            </View>
            <View style={styles.overallCopy}>
              <Text style={styles.overallLabel}>امتیاز کلی</Text>
              <Text style={styles.overallDetail}>
                {report.answersAnalyzed
                  ? `${fa(report.answersAnalyzed)} پاسخ و ${fa(report.wordsSpoken)} واژه تحلیل شد · ${fa(report.turnsCompleted)} از ${fa(plan.turns.length)} نوبت`
                  : 'هنوز پاسخی برای تحلیل ثبت نشده است.'}
              </Text>
            </View>
          </View>

          <View style={styles.metrics}>
            {metric('شباهت به درس', report.similarity)}
            {metric('تلفظ', report.pronunciation)}
            {metric('تعامل', report.interaction)}
          </View>

          <View style={styles.reportBlock}>
            <Text style={styles.reportHeading}>نکته‌های قابل بهبود</Text>
            <Text style={styles.reportHonesty}>
              این گزارش «پوشش جملهٔ درس»، «تعامل با مخاطب» و «تلفظ» را جدا اندازه می‌گیرد.
              {' '}تلفظ فقط از پاسخ گفتاریِ همین نشست و فقط وقتی جملهٔ نمونه گفته شده باشد به دست می‌آید؛ برای پاسخ نوشتاری عددی ساخته نمی‌شود. دستور زبان سنجیده نمی‌شود.
            </Text>
            {report.errors.length
              ? report.errors.map(error => (
                <View key={error.title} style={styles.reportError}>
                  <Text style={styles.reportErrorTitle}>{error.title}</Text>
                  <Text style={styles.reportErrorDetail}>{error.detail}</Text>
                  {error.correction ? <Text style={styles.reportErrorCorrection}>{error.correction}</Text> : null}
                </View>
              ))
              : <Text style={styles.reportLine}>نکتهٔ قابل بهبودی پیدا نشد.</Text>}
          </View>

          <View style={styles.nextPractice}>
            <Sparkles size={16} color={Colors.primary[400]} />
            <Text style={styles.nextPracticeText}>{report.nextPractice}</Text>
          </View>

          <View style={styles.reportActions}>
            <Pressable accessibilityRole="button" style={styles.reportPrimary} onPress={onClose}><Text style={styles.reportPrimaryText}>بازگشت به گفت‌وگو</Text></Pressable>
            <Pressable accessibilityRole="button" style={styles.reportSecondary} onPress={onBack}><Text style={styles.reportSecondaryText}>مکالمه‌ها</Text></Pressable>
          </View>
        </ScrollView>
  );
  if (embedded) return <View>{body}</View>;
  return (
    <View style={styles.reportOverlay}>
      <View style={styles.reportSheet}>{body}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  reportOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(15,23,42,0.55)', justifyContent: 'center', padding: Spacing.md, zIndex: 50 },
  reportSheet: { maxHeight: '88%', borderRadius: Radius.xl, backgroundColor: '#FFFFFF', overflow: 'hidden' },
  reportContent: { padding: Spacing.lg, paddingBottom: Spacing.xl, gap: Spacing.md },
  reportHeader: { flexDirection: 'row-reverse', alignItems: 'flex-start', justifyContent: 'space-between' },
  reportHeaderCopy: { flex: 1, gap: 2 },
  reportKicker: { fontFamily: Typography.fontFamily, fontSize: 10, color: Colors.primary[600], textAlign: 'right' },
  reportTitle: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.lg, fontWeight: Typography.weights.bold, color: Colors.neutral[0], textAlign: 'right' },
  reportClose: { width: 34, height: 34, borderRadius: 17, backgroundColor: '#F1F5F9', alignItems: 'center', justifyContent: 'center' },
  overallRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: Spacing.md, padding: Spacing.md, borderRadius: Radius.lg, backgroundColor: Colors.primary[500] + '0A' },
  overallCircle: { width: 76, height: 76, borderRadius: 38, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', backgroundColor: '#FFFFFF', borderWidth: 2, borderColor: Colors.primary[500] + '35' },
  overallValue: { fontFamily: Typography.fontFamily, fontSize: 26, fontWeight: Typography.weights.bold, color: Colors.primary[600] },
  overallUnit: { fontFamily: Typography.fontFamily, fontSize: 12, color: Colors.primary[600], marginTop: 8 },
  overallCopy: { flex: 1, gap: 3 },
  overallLabel: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, fontWeight: Typography.weights.bold, color: Colors.neutral[200], textAlign: 'right' },
  overallDetail: { fontFamily: Typography.fontFamily, fontSize: 10, lineHeight: 18, color: Colors.neutral[500], textAlign: 'right' },
  metrics: { gap: 9 },
  metricRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 7 },
  metricLabel: { width: 48, fontFamily: Typography.fontFamily, fontSize: 11, color: Colors.neutral[300], textAlign: 'right' },
  metricTrack: { flex: 1, height: 7, borderRadius: 4, backgroundColor: '#EEF0F6', overflow: 'hidden' },
  metricFill: { height: '100%', borderRadius: 4, backgroundColor: Colors.primary[400] },
  metricValue: { width: 34, fontFamily: Typography.fontFamily, fontSize: 10, color: Colors.primary[600], textAlign: 'left' },
  metricFillMuted: { backgroundColor: Colors.neutral[500] },
  metricValueMuted: { color: Colors.neutral[500] },
  reportBlock: { gap: 6 },
  reportHeading: { fontFamily: Typography.boldFontFamily, fontSize: 12, color: Colors.neutral[0], textAlign: 'right' },
  reportHonesty: { fontFamily: Typography.fontFamily, fontSize: 10, lineHeight: 17, color: Colors.neutral[300], textAlign: 'right', backgroundColor: '#F7F8FC', borderWidth: 1, borderColor: '#E8EAF2', borderRadius: Radius.sm, paddingHorizontal: 9, paddingVertical: 7 },
  reportLine: { fontFamily: Typography.fontFamily, fontSize: 11, lineHeight: 19, color: Colors.neutral[400], textAlign: 'right' },
  reportError: { padding: 9, borderRadius: Radius.md, backgroundColor: '#FFF7F7', borderWidth: 1, borderColor: '#FDE0E0', gap: 2 },
  reportErrorTitle: { fontFamily: Typography.boldFontFamily, fontSize: 11, color: Colors.error[400], textAlign: 'right' },
  reportErrorDetail: { fontFamily: Typography.fontFamily, fontSize: 10, lineHeight: 17, color: Colors.neutral[400], textAlign: 'right' },
  reportErrorCorrection: { fontFamily: Typography.fontFamily, fontSize: 10, lineHeight: 17, color: Colors.primary[600], textAlign: 'right' },
  nextPractice: { flexDirection: 'row-reverse', alignItems: 'center', gap: 6, padding: 9, borderRadius: Radius.md, backgroundColor: Colors.primary[500] + '0A' },
  nextPracticeText: { flex: 1, fontFamily: Typography.fontFamily, fontSize: 10, lineHeight: 18, color: Colors.primary[700], textAlign: 'right' },
  reportActions: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.xs },
  reportPrimary: { flex: 1, minHeight: 44, borderRadius: Radius.md, backgroundColor: Colors.primary[500], alignItems: 'center', justifyContent: 'center' },
  reportPrimaryText: { fontFamily: Typography.boldFontFamily, fontSize: 12, color: '#FFFFFF' },
  reportSecondary: { minHeight: 44, paddingHorizontal: Spacing.md, borderRadius: Radius.md, backgroundColor: '#F1F5F9', alignItems: 'center', justifyContent: 'center' },
  reportSecondaryText: { fontFamily: Typography.boldFontFamily, fontSize: 11, color: Colors.neutral[300] },
});
