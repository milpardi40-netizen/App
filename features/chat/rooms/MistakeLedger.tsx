import { LocalizedText as Text } from '@/components/LocalizedText';
import { Pressable, StyleSheet, View } from 'react-native';
import { BookOpenCheck, Cpu } from 'lucide-react-native';
import { Colors, Radius, Spacing, Typography } from '@/lib/theme';
import { toPersianDigits as fa } from '@/lib/format';
import { practiceHintFor, type MistakeLedger as Ledger } from '@/lib/mistakeLedger';

/**
 * «دفتر خطا» — the session's mistakes, grouped by rule.
 *
 * Ten red words across ten answers are usually two habits. This list names the
 * habits, counts them, and gives one concrete practice for each — all from the
 * local engine's own rule ids.
 */
export default function MistakeLedger({
  ledger,
  onJump,
}: {
  ledger: Ledger;
  onJump?: (messageId: string) => void;
}) {
  return (
    <View style={styles.wrap}>
      <View style={styles.head}>
        <BookOpenCheck size={15} color={Colors.primary[600]} />
        <Text style={styles.title}>دفتر خطای این نشست</Text>
        <View style={styles.localBadge}>
          <Cpu size={10} color={Colors.accent[700]} />
          <Text style={styles.localText}>محلی</Text>
        </View>
      </View>

      <View style={styles.stats}>
        <Stat label="پاسخ بررسی‌شده" value={fa(ledger.answers)} />
        <Stat label="خطای قطعی" value={fa(ledger.errors)} tone="error" />
        <Stat label="نکته" value={fa(ledger.warnings)} tone="warn" />
        <Stat label="قاعدهٔ تکرارشده" value={fa(ledger.rules)} />
      </View>

      {!ledger.entries.length ? (
        <Text style={styles.empty}>در پاسخ‌های این نشست خطای قطعی پیدا نشد. همین روند را ادامه بده.</Text>
      ) : ledger.entries.map(entry => (
        <View key={entry.ruleId} style={[styles.entry, entry.severity === 'warn' && styles.entryWarn]}>
          <View style={styles.entryHead}>
            <Text style={[styles.entryTitle, entry.severity === 'warn' && styles.entryTitleWarn]} numberOfLines={2}>{entry.titleFa}</Text>
            <View style={[styles.count, entry.severity === 'warn' && styles.countWarn]}>
              <Text style={styles.countText}>{fa(entry.count)}×</Text>
            </View>
          </View>
          <Text style={styles.entryDetail}>{entry.detailFa}</Text>
          {entry.words.length ? (
            <Text style={styles.words}>{entry.words.join(' · ')}</Text>
          ) : null}
          {entry.suggestions.length ? (
            <Text style={styles.fix}>✓ {entry.suggestions.join('  |  ')}</Text>
          ) : null}
          <View style={styles.practiceRow}>
            <Text style={styles.practice}>{practiceHintFor(entry.ruleId)}</Text>
            {onJump && entry.messageIds[0] ? (
              <Pressable accessibilityRole="button" accessibilityLabel={`دیدن پاسخِ ${entry.titleFa}`} style={styles.jump} onPress={() => onJump(entry.messageIds[0])}>
                <Text style={styles.jumpText}>دیدن پاسخ</Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      ))}

      <View style={styles.nextRow}>
        <Text style={styles.nextLabel}>تمرین پیشنهادی</Text>
        <Text style={styles.nextText}>{ledger.practiceFa}</Text>
      </View>
      <Text style={styles.foot}>
        این دفتر از همان بررسی محلی روی دستگاه ساخته می‌شود؛ هیچ متنی به سرویس هوش مصنوعی فرستاده نمی‌شود.
      </Text>
    </View>
  );
}

function Stat({ label, value, tone }: { label: string; value: string; tone?: 'error' | 'warn' }) {
  return (
    <View style={styles.stat}>
      <Text style={[styles.statValue, tone === 'error' && styles.statError, tone === 'warn' && styles.statWarn]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: Spacing.sm },
  head: { flexDirection: 'row-reverse', alignItems: 'center', gap: 6 },
  title: { flex: 1, fontFamily: Typography.boldFontFamily, fontSize: 12.5, color: '#211A68', textAlign: 'right' },
  localBadge: { flexDirection: 'row-reverse', alignItems: 'center', gap: 3, paddingHorizontal: 6, paddingVertical: 3, borderRadius: Radius.full, backgroundColor: '#ECFDF8', borderWidth: 1, borderColor: '#AEF3DF' },
  localText: { fontFamily: Typography.fontFamily, fontSize: 8.5, color: Colors.accent[700] },
  stats: { flexDirection: 'row-reverse', gap: 5 },
  stat: { flex: 1, alignItems: 'center', paddingVertical: 6, borderRadius: Radius.sm, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E3E7F3' },
  statValue: { fontFamily: Typography.boldFontFamily, fontSize: 13, color: '#211A68' },
  statError: { color: '#B91C1C' },
  statWarn: { color: Colors.warning[700] },
  statLabel: { fontFamily: Typography.fontFamily, fontSize: 8, color: '#7C8AA5', textAlign: 'center' },
  empty: { fontFamily: Typography.fontFamily, fontSize: 11, lineHeight: 19, color: Colors.accent[700], textAlign: 'right', backgroundColor: '#ECFDF8', borderRadius: Radius.sm, borderWidth: 1, borderColor: '#AEF3DF', padding: Spacing.sm },
  entry: { backgroundColor: '#FEF2F2', borderRadius: Radius.md, borderWidth: 1, borderColor: '#FECACA', padding: Spacing.sm, gap: 3 },
  entryWarn: { backgroundColor: '#FFFBEB', borderColor: '#FCD34D' },
  entryHead: { flexDirection: 'row-reverse', alignItems: 'center', gap: 6 },
  entryTitle: { flex: 1, fontFamily: Typography.boldFontFamily, fontSize: 11, color: '#B91C1C', textAlign: 'right' },
  entryTitleWarn: { color: Colors.warning[700] },
  count: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: Radius.full, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#FECACA' },
  countWarn: { borderColor: '#FCD34D' },
  countText: { fontFamily: Typography.boldFontFamily, fontSize: 10, color: '#334155' },
  entryDetail: { fontFamily: Typography.fontFamily, fontSize: 10, lineHeight: 17, color: '#475569', textAlign: 'right' },
  words: { fontFamily: Typography.latinFontFamily, fontSize: 11.5, color: '#B91C1C', textAlign: 'left', writingDirection: 'ltr' },
  fix: { fontFamily: Typography.latinFontFamily, fontSize: 11.5, fontWeight: '800', color: Colors.accent[700], textAlign: 'left', writingDirection: 'ltr' },
  practiceRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 6, marginTop: 2 },
  practice: { flex: 1, fontFamily: Typography.fontFamily, fontSize: 9.5, lineHeight: 16, color: Colors.primary[700], textAlign: 'right' },
  jump: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: Radius.full, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: Colors.primary[200] },
  jumpText: { fontFamily: Typography.fontFamily, fontSize: 9, color: Colors.primary[600] },
  nextRow: { backgroundColor: '#F5F4FF', borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.primary[200], padding: Spacing.sm, gap: 2 },
  nextLabel: { fontFamily: Typography.boldFontFamily, fontSize: 10, color: Colors.primary[600], textAlign: 'right' },
  nextText: { fontFamily: Typography.fontFamily, fontSize: 11, lineHeight: 19, color: '#334155', textAlign: 'right' },
  foot: { fontFamily: Typography.fontFamily, fontSize: 9, lineHeight: 15, color: '#A8B2C4', textAlign: 'right' },
});
