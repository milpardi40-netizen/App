import { LocalizedText as Text, LocalizedTextInput as TextInput } from '@/components/LocalizedText';
import { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Send, Wand2, X } from 'lucide-react-native';
import { Colors, Radius, Spacing, Typography } from '@/lib/theme';
import { toPersianDigits as fa } from '@/lib/format';
import { applySuggestions, hasApplicableFix, type CorrectionResult, type FreeTurnScore } from '@/lib/conversationCorrections';
import type { TurnAnswerFeedback } from '@/lib/turnConversation';
import { CorrectionCard, CorrectedText } from './CorrectedAnswer';

/**
 * لایهٔ ۳ — «کشوی بازخورد».
 *
 * The correction used to sit inside the transcript and push the conversation
 * away. It now opens from the bottom, over the dock, and closes back to the same
 * scroll position. «اصلاح و ارسال دوباره» applies only the definite fixes and
 * sends the result as a new answer — still one of the three content kinds.
 */
export default function FeedbackDrawer({
  visible,
  onClose,
  correction,
  freeScore,
  turnFeedback,
  onResend,
  canResend,
}: {
  visible: boolean;
  onClose: () => void;
  correction: CorrectionResult | null;
  freeScore?: FreeTurnScore | null;
  turnFeedback?: TurnAnswerFeedback | null;
  onResend: (text: string) => void;
  canResend: boolean;
}) {
  const [draft, setDraft] = useState('');
  useEffect(() => {
    if (visible && correction) setDraft(applySuggestions(correction));
  }, [visible, correction]);

  if (!correction) return null;
  const fixable = hasApplicableFix(correction);

  return (
    <Modal transparent animationType="slide" visible={visible} onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable accessibilityRole="button" accessibilityLabel="بستن بازخورد" style={styles.scrim} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <View style={styles.header}>
            <Text style={styles.title}>بازخورد پاسخ شما</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="بستن بازخورد" style={styles.close} onPress={onClose}>
              <X size={17} color={Colors.neutral[400]} />
            </Pressable>
          </View>
          <ScrollView style={styles.body} contentContainerStyle={styles.bodyContent} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            <View style={styles.original}>
              <Text style={styles.originalLabel}>پاسخ شما</Text>
              <CorrectedText result={correction} />
            </View>

            <CorrectionCard result={correction} freeScore={freeScore} score={turnFeedback?.score ?? null} />

            {turnFeedback ? (
              <View style={styles.lessonCard}>
                <Text style={styles.lessonKicker}>سنجه‌های همین نوبتِ درس</Text>
                <Text style={styles.lessonPositive}>✓ {turnFeedback.positive}</Text>
                <Text style={styles.lessonCorrection}>✎ {turnFeedback.correction}</Text>
                <View style={styles.metrics}>
                  <Metric label="شباهت به درس" value={turnFeedback.similarity} />
                  <Metric label="تلفظ" value={turnFeedback.pronunciation} />
                  <Metric label="تعامل" value={turnFeedback.interaction} />
                </View>
              </View>
            ) : null}

            <View style={styles.fixCard}>
              <View style={styles.fixHead}>
                <Wand2 size={13} color={Colors.primary[600]} />
                <Text style={styles.fixTitle}>اصلاح و ارسال دوباره</Text>
              </View>
              <Text style={styles.fixNote}>
                {fixable
                  ? 'فقط خطاهای قطعی اصلاح شده‌اند؛ واژه‌های کهربایی دست‌نخورده مانده‌اند. پاسخ اصلاح‌شده به‌عنوان پیام تازه فرستاده می‌شود.'
                  : 'خطای قطعیِ قابل اصلاح پیدا نشد؛ می‌توانی جمله را خودت بازنویسی کنی.'}
              </Text>
              <TextInput
                accessibilityLabel="پاسخ اصلاح‌شده"
                style={styles.input}
                value={draft}
                onChangeText={setDraft}
                multiline
                maxLength={400}
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="ارسال پاسخ اصلاح‌شده"
                accessibilityState={{ disabled: !canResend || !draft.trim() }}
                style={[styles.send, (!canResend || !draft.trim()) && styles.disabled]}
                disabled={!canResend || !draft.trim()}
                onPress={() => { onResend(draft); onClose(); }}
              >
                <Send size={14} color="#FFFFFF" />
                <Text style={styles.sendText}>{canResend ? 'ارسال پاسخ اصلاح‌شده' : 'اکنون نوبت شما نیست'}</Text>
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

function Metric({ label, value }: { label: string; value: number | null }) {
  return (
    <View style={styles.metric}>
      <Text style={[styles.metricValue, value === null && styles.metricMuted]}>{value === null ? '—' : `${fa(value)}٪`}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(17,24,39,0.45)', justifyContent: 'flex-end' },
  scrim: { flex: 1 },
  sheet: { maxHeight: '82%', backgroundColor: '#F8FAFF', borderTopLeftRadius: Radius.xl, borderTopRightRadius: Radius.xl, paddingBottom: Spacing.md },
  handle: { alignSelf: 'center', width: 42, height: 4, borderRadius: 2, backgroundColor: '#D7DCEA', marginTop: 8 },
  header: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm },
  title: { fontFamily: Typography.boldFontFamily, fontSize: Typography.sizes.md, color: '#211A68' },
  close: { width: 30, height: 30, borderRadius: 15, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E3E7F3', alignItems: 'center', justifyContent: 'center' },
  body: { flexGrow: 0 },
  bodyContent: { paddingHorizontal: Spacing.md, paddingBottom: Spacing.lg, gap: Spacing.sm },
  original: { backgroundColor: '#FFFFFF', borderRadius: Radius.md, borderWidth: 1, borderColor: '#E3E7F3', padding: Spacing.sm, gap: 4 },
  originalLabel: { fontFamily: Typography.fontFamily, fontSize: 9.5, color: '#7C8AA5', textAlign: 'right' },
  lessonCard: { backgroundColor: '#FFFFFF', borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.primary[200], padding: Spacing.sm, gap: 3 },
  lessonKicker: { fontFamily: Typography.boldFontFamily, fontSize: 10, color: Colors.primary[600], textAlign: 'right' },
  lessonPositive: { fontFamily: Typography.fontFamily, fontSize: 11, lineHeight: 18, color: Colors.success[700], textAlign: 'right' },
  lessonCorrection: { fontFamily: Typography.fontFamily, fontSize: 11, lineHeight: 18, color: Colors.warning[700], textAlign: 'right' },
  metrics: { flexDirection: 'row-reverse', gap: 5, marginTop: 3 },
  metric: { flex: 1, alignItems: 'center', backgroundColor: '#F7F8FC', borderWidth: 1, borderColor: '#E8EAF2', borderRadius: Radius.sm, paddingVertical: 4 },
  metricValue: { fontFamily: Typography.boldFontFamily, fontSize: 11, color: Colors.primary[600] },
  metricMuted: { color: Colors.neutral[500] },
  metricLabel: { fontFamily: Typography.fontFamily, fontSize: 8, color: Colors.neutral[500] },
  fixCard: { backgroundColor: '#F5F4FF', borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.primary[200], padding: Spacing.sm, gap: 5 },
  fixHead: { flexDirection: 'row-reverse', alignItems: 'center', gap: 5 },
  fixTitle: { fontFamily: Typography.boldFontFamily, fontSize: 11, color: Colors.primary[700] },
  fixNote: { fontFamily: Typography.fontFamily, fontSize: 9.5, lineHeight: 16, color: '#475569', textAlign: 'right' },
  input: { fontFamily: Typography.latinFontFamily, fontSize: 13, color: '#111827', backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E3E7F3', borderRadius: Radius.md, paddingHorizontal: 10, paddingVertical: 8, minHeight: 52, textAlign: 'left', writingDirection: 'ltr' },
  send: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 10, borderRadius: Radius.md, backgroundColor: Colors.primary[500] },
  sendText: { fontFamily: Typography.boldFontFamily, fontSize: 12, color: '#FFFFFF' },
  disabled: { opacity: 0.5 },
});
