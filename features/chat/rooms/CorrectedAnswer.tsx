import { LocalizedText as Text } from '@/components/LocalizedText';
import { Pressable, StyleSheet, View } from 'react-native';
import { Cpu, ShieldCheck } from 'lucide-react-native';
import { useState } from 'react';
import { Colors, Radius, Spacing, Typography } from '@/lib/theme';
import { toPersianDigits as fa } from '@/lib/format';
import type { CorrectionResult, FreeTurnScore } from '@/lib/conversationCorrections';

/**
 * «واژه‌های خطادار قرمز» — the learner sees their own mistakes, in their own
 * message, with the fix one tap away. Amber means «outside this level or
 * uncertain», never «wrong»: the engine is local and must not overclaim.
 */

const containsRtl = (value: string) => /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(value);

export function CorrectedText({ result, baseStyle }: { result: CorrectionResult | undefined; baseStyle?: object }) {
  const [openWord, setOpenWord] = useState<number | null>(null);
  if (!result) return null;
  const rtl = containsRtl(result.tokens.map(token => token.text).join(''));
  return (
    <View style={styles.wrap}>
      <Text style={[styles.sentence, rtl ? styles.rtl : styles.ltr, baseStyle]}>
        {result.tokens.map((token, index) => {
          if (token.separator) return <Text key={`s${index}`}>{token.text}</Text>;
          const marked = token.state !== 'ok';
          return (
            <Text
              key={`w${index}`}
              accessibilityLabel={marked && token.reasonFa ? `${token.text}: ${token.reasonFa}` : undefined}
              style={[
                marked && (token.state === 'error' ? styles.errorWord : styles.warnWord),
                openWord === index && styles.wordOpen,
              ]}
              onPress={marked ? () => setOpenWord(current => (current === index ? null : index)) : undefined}
            >
              {token.text}
            </Text>
          );
        })}
      </Text>
      {openWord !== null && result.tokens[openWord]?.reasonFa ? (
        <View style={styles.wordNote}>
          <Text style={styles.wordNoteText}>{result.tokens[openWord].reasonFa}</Text>
          {result.tokens[openWord].suggestion ? (
            <Text style={[styles.wordFix, rtl ? styles.rtl : styles.ltr]}>✓ {result.tokens[openWord].suggestion}</Text>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

export function CorrectionCard({
  result,
  freeScore,
  score,
  compact = false,
}: {
  result: CorrectionResult;
  freeScore?: FreeTurnScore | null;
  /** Guided rooms show the turn score from the lesson engine. */
  score?: number | null;
  compact?: boolean;
}) {
  const [showAll, setShowAll] = useState(false);
  const shown = showAll ? result.issues : result.issues.slice(0, compact ? 2 : 3);
  const value = freeScore?.score ?? score ?? result.quality;
  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <View style={[styles.scoreBadge, value >= 80 ? styles.scoreGood : value >= 55 ? styles.scoreMid : styles.scoreLow]}>
          <Text style={styles.scoreText}>{fa(value)}٪</Text>
        </View>
        <View style={styles.headCopy}>
          <Text style={styles.kicker}>{freeScore ? 'امتیاز این پاسخ آزاد' : 'بررسی پاسخ شما'}</Text>
          <Text style={styles.summary}>
            {result.errorCount ? `${fa(result.errorCount)} واژهٔ خطادار` : 'خطای قطعی پیدا نشد'}
            {result.warnCount ? ` · ${fa(result.warnCount)} نکته` : ''}
            {' · '}{fa(result.words)} واژه
          </Text>
        </View>
        <View style={styles.localBadge}>
          <Cpu size={10} color={Colors.accent[700]} />
          <Text style={styles.localText}>محلی</Text>
        </View>
      </View>

      {freeScore ? (
        <View style={styles.metricRow}>
          <Metric label="کامل بودن" value={freeScore.length} />
          <Metric label="تعامل" value={freeScore.interaction} />
          <Metric label="درستی نوشتار" value={freeScore.quality} />
          <Metric label="تنوع واژه" value={freeScore.variety} />
        </View>
      ) : null}

      {freeScore ? <Text style={styles.positive}>✓ {freeScore.positiveFa}</Text> : null}

      {shown.map((issue, index) => (
        <View key={`${issue.ruleId}-${index}`} style={[styles.issue, issue.severity === 'warn' && styles.issueWarn]}>
          <Text style={[styles.issueTitle, issue.severity === 'warn' && styles.issueTitleWarn]}>{issue.titleFa}</Text>
          <Text style={styles.issueDetail}>{issue.detailFa}</Text>
          {issue.word ? (
            <Text style={styles.issueWords}>
              <Text style={issue.severity === 'error' ? styles.errorWord : styles.warnWord}>{issue.word}</Text>
              {issue.suggestion ? <Text style={styles.issueFix}>  →  {issue.suggestion}</Text> : null}
            </Text>
          ) : null}
        </View>
      ))}
      {result.issues.length > shown.length ? (
        <Pressable accessibilityRole="button" style={styles.moreButton} onPress={() => setShowAll(true)}>
          <Text style={styles.moreText}>نمایش {fa(result.issues.length - shown.length)} نکتهٔ دیگر</Text>
        </Pressable>
      ) : null}

      <View style={styles.footRow}>
        <ShieldCheck size={11} color={Colors.neutral[400]} />
        <Text style={styles.footText}>
          بررسی محلی روی دستگاه انجام می‌شود؛ چیزی به سرویس هوش مصنوعی فرستاده نمی‌شود. واژهٔ قرمز خطای قطعی است و واژهٔ کهربایی «بیرون از این سطح یا نامطمئن».
        </Text>
      </View>
      {freeScore ? <Text style={styles.next}>➜ {freeScore.nextFa}</Text> : null}
    </View>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.metric}>
      <Text style={styles.metricValue}>{fa(value)}٪</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 4 },
  sentence: { fontSize: 13.5, lineHeight: 24, color: '#1F2937' },
  rtl: { textAlign: 'right', writingDirection: 'rtl' },
  ltr: { textAlign: 'left', writingDirection: 'ltr' },
  errorWord: { color: '#B91C1C', fontWeight: '800', textDecorationLine: 'underline', textDecorationColor: '#FCA5A5' },
  warnWord: { color: '#B45309', fontWeight: '700', textDecorationLine: 'underline', textDecorationStyle: 'dotted', textDecorationColor: '#FCD34D' },
  wordOpen: { backgroundColor: '#FEF3C7' },
  wordNote: { backgroundColor: '#FFFBEB', borderRadius: Radius.sm, borderWidth: 1, borderColor: '#FCD34D', padding: 6, gap: 2 },
  wordNoteText: { fontFamily: Typography.fontFamily, fontSize: 10.5, lineHeight: 17, color: Colors.warning[800], textAlign: 'right' },
  wordFix: { fontFamily: Typography.latinFontFamily, fontSize: 12, fontWeight: '800', color: Colors.accent[700] },
  card: { backgroundColor: '#FFFFFF', borderRadius: Radius.md, borderWidth: 1, borderColor: '#E3E7F3', padding: Spacing.sm, gap: 6 },
  head: { flexDirection: 'row-reverse', alignItems: 'center', gap: 7 },
  scoreBadge: { minWidth: 46, paddingHorizontal: 8, paddingVertical: 5, borderRadius: Radius.sm, alignItems: 'center' },
  scoreGood: { backgroundColor: '#ECFDF8' },
  scoreMid: { backgroundColor: '#FFFBEB' },
  scoreLow: { backgroundColor: '#FEF2F2' },
  scoreText: { fontFamily: Typography.boldFontFamily, fontSize: 13, color: '#211A68' },
  headCopy: { flex: 1, gap: 1 },
  kicker: { fontFamily: Typography.boldFontFamily, fontSize: 10.5, color: Colors.primary[600], textAlign: 'right' },
  summary: { fontFamily: Typography.fontFamily, fontSize: 10, color: '#7C8AA5', textAlign: 'right' },
  localBadge: { flexDirection: 'row-reverse', alignItems: 'center', gap: 3, paddingHorizontal: 6, paddingVertical: 3, borderRadius: Radius.full, backgroundColor: '#ECFDF8', borderWidth: 1, borderColor: '#AEF3DF' },
  localText: { fontFamily: Typography.fontFamily, fontSize: 8.5, color: Colors.accent[700] },
  metricRow: { flexDirection: 'row-reverse', gap: 5 },
  metric: { flex: 1, alignItems: 'center', paddingVertical: 4, borderRadius: Radius.sm, backgroundColor: '#F8FAFF', borderWidth: 1, borderColor: '#E8EDF4' },
  metricValue: { fontFamily: Typography.boldFontFamily, fontSize: 11, color: '#211A68' },
  metricLabel: { fontFamily: Typography.fontFamily, fontSize: 8.5, color: '#7C8AA5' },
  positive: { fontFamily: Typography.fontFamily, fontSize: 11, color: Colors.accent[700], textAlign: 'right' },
  issue: { backgroundColor: '#FEF2F2', borderRadius: Radius.sm, borderWidth: 1, borderColor: '#FECACA', padding: 6, gap: 2 },
  issueWarn: { backgroundColor: '#FFFBEB', borderColor: '#FCD34D' },
  issueTitle: { fontFamily: Typography.boldFontFamily, fontSize: 10.5, color: '#B91C1C', textAlign: 'right' },
  issueTitleWarn: { color: Colors.warning[700] },
  issueDetail: { fontFamily: Typography.fontFamily, fontSize: 10, lineHeight: 17, color: '#475569', textAlign: 'right' },
  issueWords: { fontFamily: Typography.latinFontFamily, fontSize: 12, textAlign: 'left', writingDirection: 'ltr', color: '#334155' },
  issueFix: { color: Colors.accent[700], fontWeight: '800' },
  moreButton: { alignSelf: 'flex-end', paddingHorizontal: 8, paddingVertical: 3 },
  moreText: { fontFamily: Typography.fontFamily, fontSize: 10, color: Colors.primary[600] },
  footRow: { flexDirection: 'row-reverse', alignItems: 'flex-start', gap: 4 },
  footText: { flex: 1, fontFamily: Typography.fontFamily, fontSize: 9, lineHeight: 15, color: '#A8B2C4', textAlign: 'right' },
  next: { fontFamily: Typography.fontFamily, fontSize: 10.5, color: Colors.primary[700], textAlign: 'right' },
});
