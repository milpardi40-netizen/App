import { Volume2 } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { KeyWord } from '@/lib/keyWords';

const ink = '#191919';
const muted = '#595959';
const faint = '#8A857C';
const line = '#E8E3DA';
const soft = '#F7F5F0';

export interface KeyWordCardProps {
  /** 1-based position of the word within its lesson. */
  index: number;
  word: KeyWord;
  accent: string;
  accentSoft: string;
  /** e.g. a gender pill (روسیه) or nothing for Iraqi (root line is used instead). */
  badge?: ReactNode;
  /** Word audio (device engine or recorded fallback, decided by the caller). */
  onSpeakWord: (word: string) => void;
  /** Example-sentence audio. */
  onSpeakExample: (sentence: string) => void;
  /** Optional mic slot (in-lesson SpeakCheck); omitted on the standalone page. */
  micSlot?: ReactNode;
  accessibilityPrefix?: string;
}

/**
 * The one card for «واژه‌های شاخص». Both the in-lesson stage and the standalone course page render the
 * same card, so a learner sees the same treatment everywhere: big word, meaning, optional root/gender,
 * the example it came from, and practice audio — new words loud, already-taught words quiet.
 */
export function KeyWordCard({ index, word, accent, accentSoft, badge, onSpeakWord, onSpeakExample, micSlot, accessibilityPrefix }: KeyWordCardProps) {
  const prefix = accessibilityPrefix ?? '';
  return (
    <View style={[styles.card, word.isNew ? styles.cardNew : styles.cardSeen]}>
      <View style={styles.topRow}>
        <View style={styles.wordBlock}>
          <View style={styles.indexRow}>
            <View style={[styles.indexDot, { backgroundColor: word.isNew ? accent : '#C9C4B8' }]}>
              <Text style={styles.indexText}>{index}</Text>
            </View>
            {badge ? <View style={styles.badgeWrap}>{badge}</View> : null}
            <View style={[styles.stateChip, word.isNew ? { backgroundColor: accentSoft, borderColor: accent } : styles.seenChip]}>
              <Text style={[styles.stateChipText, word.isNew ? { color: accent } : styles.seenChipText]}>{word.isNew ? 'جدید در این درس' : 'قبلاً دیده شد'}</Text>
            </View>
          </View>
          <Text style={[styles.word, !word.isNew && styles.wordSeen]} numberOfLines={2}>{word.word}</Text>
          <Text style={styles.meaning}>{word.meaning}</Text>
          {word.root ? <Text style={styles.root}>ریشه: {word.root}</Text> : null}
        </View>
        <Pressable
          onPress={() => onSpeakWord(word.word)}
          style={[styles.wordSound, { backgroundColor: accentSoft, borderColor: accent }]}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={`${prefix}شنیدن واژهٔ ${word.word}`}
        >
          <Volume2 size={21} color={accent} />
        </Pressable>
      </View>

      <Pressable onPress={() => onSpeakExample(word.example)} accessibilityRole="button" accessibilityLabel={`${prefix}شنیدن مثال: ${word.example}`} style={styles.example}>
        <View style={styles.exampleRow}>
          <View style={styles.exampleTextBlock}>
            <Text style={styles.exampleText} numberOfLines={2}>{word.example}</Text>
            {word.exampleFa ? <Text style={styles.exampleFa} numberOfLines={2}>{word.exampleFa}</Text> : null}
          </View>
          <Volume2 size={16} color={muted} style={styles.exampleIcon} />
        </View>
      </Pressable>

      {micSlot ? <View style={styles.micSlot}>{micSlot}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    padding: 12,
    gap: 10,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  cardNew: { borderColor: '#E3DED2' },
  cardSeen: { borderColor: line, backgroundColor: '#FCFCFB' },
  topRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 },
  wordBlock: { flex: 1, gap: 3 },
  indexRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 2, flexWrap: 'wrap' },
  indexDot: { width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  indexText: { fontSize: 10.5, fontWeight: '800', color: '#FFFFFF' },
  badgeWrap: {},
  stateChip: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 },
  seenChip: { backgroundColor: soft, borderColor: line },
  stateChipText: { fontSize: 9.5, fontWeight: '800' },
  seenChipText: { color: muted },
  word: { fontSize: 20, fontWeight: '800', color: ink, writingDirection: 'auto' },
  wordSeen: { color: muted },
  meaning: { fontSize: 13, color: '#3F3B33', fontWeight: '600' },
  root: { fontSize: 11, color: faint, marginTop: 1 },
  wordSound: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  example: { backgroundColor: soft, borderColor: line, borderWidth: 1, borderRadius: 12, paddingVertical: 8, paddingHorizontal: 10 },
  exampleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  exampleTextBlock: { flex: 1, gap: 2 },
  exampleText: { fontSize: 13.5, color: ink, writingDirection: 'auto' },
  exampleFa: { fontSize: 11, color: muted },
  exampleIcon: { marginLeft: 4 },
  micSlot: { borderTopWidth: 1, borderTopColor: line, paddingTop: 8 },
});
