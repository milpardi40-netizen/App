import { LocalizedText as Text } from '@/components/LocalizedText';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Cpu, Trophy, X } from 'lucide-react-native';
import { Colors, Radius, Spacing, Typography } from '@/lib/theme';
import { toPersianDigits as fa } from '@/lib/format';
import { roomModeLabel, type RoomReport } from '@/lib/conversationRoom';
import type { CorrectionIssue } from '@/lib/conversationCorrections';

/**
 * The room's own report: one honest score per member, computed on the device
 * from what that member actually wrote. Nothing is invented for a member who
 * did not answer.
 */
export default function RoomReportCard({
  report,
  issues,
  onClose,
  onBack,
  onInvite,
  embedded = false,
}: {
  report: RoomReport;
  issues: readonly CorrectionIssue[];
  onClose: () => void;
  onBack: () => void;
  onInvite?: () => void;
  embedded?: boolean;
}) {
  const body = (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} scrollEnabled={!embedded}>
          <View style={styles.header}>
            <View style={styles.headerCopy}>
              <Text style={styles.kicker}>گزارش اتاق مکالمه</Text>
              <Text style={styles.title}>{report.levelLabel} · {roomModeLabel(report.mode)}</Text>
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel="بستن گزارش اتاق" style={styles.close} onPress={onClose}>
              <X size={18} color={Colors.neutral[400]} />
            </Pressable>
          </View>

          <View style={styles.overallRow}>
            <View style={styles.overallCircle}>
              <Text style={styles.overallValue}>{fa(report.averageScore)}</Text>
              <Text style={styles.overallUnit}>٪</Text>
            </View>
            <View style={styles.overallCopy}>
              <Text style={styles.overallLabel}>میانگین امتیاز اتاق</Text>
              <Text style={styles.overallDetail}>
                {report.answers
                  ? `${fa(report.answers)} پاسخ بررسی شد · ${fa(report.members.length)} نفر · ${fa(report.lessonsDone)} درس کامل شد`
                  : 'هنوز پاسخی برای بررسی ثبت نشده است.'}
              </Text>
            </View>
          </View>

          <Text style={styles.sectionTitle}>امتیاز هر نفر</Text>
          {report.members.map((member, index) => (
            <View key={member.id} style={styles.memberRow}>
              <Text style={styles.memberAvatar}>{member.avatarEmoji}</Text>
              <View style={styles.memberCopy}>
                <Text style={styles.memberName}>{member.name}</Text>
                <Text style={styles.memberMeta}>
                  {fa(member.answers)} پاسخ · {fa(member.words)} واژه · {fa(member.errors)} خطا
                  {member.voiceNotes ? ` · ${fa(member.voiceNotes)} پیام صوتی` : ''}
                </Text>
              </View>
              {index === 0 && member.score > 0 ? <Trophy size={14} color={Colors.warning[600]} /> : null}
              <View style={styles.memberScore}><Text style={styles.memberScoreText}>{fa(member.score)}٪</Text></View>
            </View>
          ))}

          <Text style={styles.sectionTitle}>نکته‌های قابل بهبود شما</Text>
          {issues.length ? issues.slice(0, 6).map((issue, index) => (
            <View key={`${issue.ruleId}-${index}`} style={[styles.issue, issue.severity === 'warn' && styles.issueWarn]}>
              <Text style={[styles.issueTitle, issue.severity === 'warn' && styles.issueTitleWarn]}>{issue.titleFa}</Text>
              <Text style={styles.issueDetail}>{issue.detailFa}</Text>
              {issue.suggestion ? <Text style={styles.issueFix}>✓ {issue.suggestion}</Text> : null}
            </View>
          )) : <Text style={styles.emptyIssues}>در پاسخ‌های شما خطای قطعی پیدا نشد.</Text>}

          <View style={styles.localRow}>
            <Cpu size={12} color={Colors.accent[700]} />
            <Text style={styles.localText}>
              این گزارش با بررسی محلی روی دستگاه ساخته شده است: درستی نوشتار، کامل بودن پاسخ و تعامل با هم‌صحبت. تلفظ فقط برای پاسخ‌های «گفتاری → متن» سنجیده می‌شود و پیام صوتی جداگانه امتیاز تلفظ ندارد.
            </Text>
          </View>

          <View style={styles.actions}>
            <Pressable accessibilityRole="button" style={styles.primary} onPress={onClose}><Text style={styles.primaryText}>بازگشت به گفت‌وگو</Text></Pressable>
            {onInvite ? (
              <Pressable accessibilityRole="button" style={styles.secondary} onPress={onInvite}><Text style={styles.secondaryText}>دعوت هم‌صحبت تازه</Text></Pressable>
            ) : null}
            <Pressable accessibilityRole="button" style={styles.secondary} onPress={onBack}><Text style={styles.secondaryText}>مکالمه‌ها</Text></Pressable>
          </View>
        </ScrollView>
  );
  if (embedded) return <View>{body}</View>;
  return (
    <View style={styles.overlay}>
      <View style={styles.sheet}>{body}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(17,24,39,0.45)', justifyContent: 'flex-end' },
  sheet: { maxHeight: '90%', backgroundColor: '#F8FAFF', borderTopLeftRadius: Radius.xl, borderTopRightRadius: Radius.xl, overflow: 'hidden' },
  content: { padding: Spacing.md, gap: Spacing.sm, paddingBottom: Spacing.xl },
  header: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between' },
  headerCopy: { flex: 1, gap: 2 },
  kicker: { fontFamily: Typography.fontFamily, fontSize: 10.5, color: Colors.primary[600], textAlign: 'right' },
  title: { fontFamily: Typography.boldFontFamily, fontSize: Typography.sizes.lg, color: '#211A68', textAlign: 'right' },
  close: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E3E7F3', alignItems: 'center', justifyContent: 'center' },
  overallRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: Spacing.md, backgroundColor: '#FFFFFF', borderRadius: Radius.lg, borderWidth: 1, borderColor: '#E3E7F3', padding: Spacing.md },
  overallCircle: { width: 68, height: 68, borderRadius: 34, backgroundColor: Colors.primary[100], alignItems: 'center', justifyContent: 'center' },
  overallValue: { fontFamily: Typography.boldFontFamily, fontSize: 22, color: Colors.primary[700] },
  overallUnit: { fontFamily: Typography.fontFamily, fontSize: 10, color: Colors.primary[600] },
  overallCopy: { flex: 1, gap: 3 },
  overallLabel: { fontFamily: Typography.boldFontFamily, fontSize: 13, color: '#211A68', textAlign: 'right' },
  overallDetail: { fontFamily: Typography.fontFamily, fontSize: 10.5, lineHeight: 18, color: '#7C8AA5', textAlign: 'right' },
  sectionTitle: { fontFamily: Typography.boldFontFamily, fontSize: 12, color: '#334155', textAlign: 'right', marginTop: 4 },
  memberRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 8, backgroundColor: '#FFFFFF', borderRadius: Radius.md, borderWidth: 1, borderColor: '#E3E7F3', padding: Spacing.sm },
  memberAvatar: { fontSize: 18 },
  memberCopy: { flex: 1, gap: 1 },
  memberName: { fontFamily: Typography.boldFontFamily, fontSize: 12, color: '#211A68', textAlign: 'right' },
  memberMeta: { fontFamily: Typography.fontFamily, fontSize: 9.5, color: '#7C8AA5', textAlign: 'right' },
  memberScore: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: Radius.full, backgroundColor: Colors.primary[100] },
  memberScoreText: { fontFamily: Typography.boldFontFamily, fontSize: 12, color: Colors.primary[700] },
  issue: { backgroundColor: '#FEF2F2', borderRadius: Radius.sm, borderWidth: 1, borderColor: '#FECACA', padding: Spacing.sm, gap: 2 },
  issueWarn: { backgroundColor: '#FFFBEB', borderColor: '#FCD34D' },
  issueTitle: { fontFamily: Typography.boldFontFamily, fontSize: 11, color: '#B91C1C', textAlign: 'right' },
  issueTitleWarn: { color: Colors.warning[700] },
  issueDetail: { fontFamily: Typography.fontFamily, fontSize: 10, lineHeight: 17, color: '#475569', textAlign: 'right' },
  issueFix: { fontFamily: Typography.latinFontFamily, fontSize: 12, fontWeight: '800', color: Colors.accent[700], textAlign: 'left' },
  emptyIssues: { fontFamily: Typography.fontFamily, fontSize: 11, color: Colors.accent[700], textAlign: 'right' },
  localRow: { flexDirection: 'row-reverse', alignItems: 'flex-start', gap: 5, backgroundColor: '#ECFDF8', borderRadius: Radius.sm, borderWidth: 1, borderColor: '#AEF3DF', padding: Spacing.sm },
  localText: { flex: 1, fontFamily: Typography.fontFamily, fontSize: 9.5, lineHeight: 16, color: Colors.accent[800], textAlign: 'right' },
  actions: { gap: 6, marginTop: 4 },
  primary: { alignItems: 'center', paddingVertical: 12, borderRadius: Radius.md, backgroundColor: Colors.primary[500] },
  primaryText: { fontFamily: Typography.boldFontFamily, fontSize: 13, color: '#FFFFFF' },
  secondary: { alignItems: 'center', paddingVertical: 10, borderRadius: Radius.md, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E3E7F3' },
  secondaryText: { fontFamily: Typography.fontFamily, fontSize: 12, color: '#475569' },
});
