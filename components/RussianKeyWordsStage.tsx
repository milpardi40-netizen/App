import { Volume2 } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import SpeakCheck, { type SpeakCheckResult } from '@/components/SpeakCheck';
import { LocalizedText as Text } from '@/components/LocalizedText';
import { EnglishPalette as Palette } from '@/components/EnglishSupplementTask';
import { Typography } from '@/lib/theme';
import { toPersianDigits as fa } from '@/lib/format';
import type { KeyWord } from '@/lib/keyWords';

/**
 * «واژه‌های شاخص» — the in-lesson stage, kept deliberately minimal.
 *
 * One word at a time, large and quiet: the word, its Persian meaning, a speaker, and — only for the
 * word being practised — the microphone check. No sentences, no chips, no statistics panel, no
 * progress bar; the count is one small line, and the list itself is the only content on the page.
 *
 * The speaking behaviour is unchanged from the previous version: the same `SpeakCheck`, the same
 * auto-start key, the same skip/pass callbacks, so lesson progress and scoring behave identically.
 */

export interface RussianKeyWordsStageProps {
  words: ReadonlyArray<KeyWord>;
  activeIndex: number;
  micReadyKey: string | null;
  /** Words of this lesson introduced for the first time (shown in one muted line). */
  newCount?: number;
  onWordLayout: (index: number, y: number) => void;
  onActivate: (index: number) => void;
  onSpeakWord: (index: number) => void;
  onSkipWord: () => void;
  onPassWord: (result: SpeakCheckResult) => void;
}

export function RussianKeyWordsStage({
  words,
  activeIndex,
  micReadyKey,
  newCount,
  onWordLayout,
  onActivate,
  onSpeakWord,
  onSkipWord,
  onPassWord,
}: RussianKeyWordsStageProps) {
  return (
    <View style={styles.root}>
      <Text style={styles.title}>واژه‌های شاخص</Text>
      <Text style={styles.meta}>
        {fa(words.length)} واژه در این درس
        {typeof newCount === 'number' && newCount > 0 ? ` · ${fa(newCount)} واژهٔ جدید` : ''}
      </Text>

      <View style={styles.list}>
        {words.map((word, index) => {
          const active = index === activeIndex;
          return (
            <View
              key={`${word.word}-${index}`}
              onLayout={event => onWordLayout(index, event.nativeEvent.layout.y)}
              style={[styles.row, active && styles.rowActive]}
            >
              <View style={styles.rowTop}>
                <Pressable
                  onPress={() => onActivate(index)}
                  style={styles.rowMain}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={`${word.word} — ${word.meaning}`}
                  accessibilityHint="انتخاب این واژه برای تمرین تلفظ"
                >
                  <Text style={styles.word}>{word.word}</Text>
                  <Text style={styles.meaning}>{word.meaning}</Text>
                </Pressable>
                <Pressable
                  onPress={() => onSpeakWord(index)}
                  hitSlop={10}
                  style={styles.sound}
                  accessibilityRole="button"
                  accessibilityLabel={`شنیدن ${word.word}`}
                >
                  <Volume2 size={active ? 19 : 17} color={active ? Palette.primary : Palette.muted} />
                </Pressable>
              </View>

              {active ? (
                <View style={styles.practice}>
                  <SpeakCheck
                    key={`5:${index}:${word.word}`}
                    compact
                    text={word.word}
                    locale="ru-RU"
                    accent={Palette.success}
                    autoStart={micReadyKey === `5:${index}:${word.word}`}
                    onSkip={onSkipWord}
                    onResult={onPassWord}
                  />
                </View>
              ) : null}
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { width: '100%', alignSelf: 'stretch' },
  title: {
    fontFamily: Typography.fontFamily,
    fontSize: 26,
    lineHeight: 38,
    color: Palette.ink,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  meta: {
    fontFamily: Typography.fontFamily,
    fontSize: 11,
    color: Palette.muted,
    textAlign: 'right',
    writingDirection: 'rtl',
    marginTop: 2,
  },
  list: { marginTop: 14 },
  row: {
    paddingVertical: 14,
    paddingHorizontal: 2,
    borderBottomWidth: 1,
    borderBottomColor: Palette.border,
  },
  rowActive: {
    marginVertical: 4,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 18,
    borderBottomWidth: 0,
    backgroundColor: '#F4F2FF',
  },
  rowTop: { flexDirection: 'row-reverse', alignItems: 'center', gap: 10 },
  rowMain: { flex: 1, alignItems: 'flex-end', gap: 2 },
  word: {
    fontFamily: Typography.latinFontFamily,
    fontSize: 30,
    lineHeight: 40,
    color: Palette.ink,
    writingDirection: 'ltr',
    textAlign: 'right',
  },
  meaning: {
    fontFamily: Typography.fontFamily,
    fontSize: 14,
    lineHeight: 22,
    color: Palette.text,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  sound: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center' },
  practice: { marginTop: 8 },
});
