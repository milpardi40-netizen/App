import { LocalizedText as Text } from '@/components/LocalizedText';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Typography } from '@/lib/theme';

/**
 * «انتخاب واژه» — the same page the German/French/Spanish foundation lessons already use
 * (`StarterWordChoice`), brought to English, Russian, Arabic and Iraqi.
 *
 * The Persian meaning is the prompt and four items from the *same lesson* are the options, so the
 * distractors are always words the learner is actually studying. Nothing here is authored per
 * language: the content comes from the lesson, and only the writing direction and the typeface
 * follow the language, which is what makes the page feel native in each course.
 *
 * A standalone word cannot be scrambled into a sentence, so this page replaces the sentence builder
 * for word-track lessons and for very short expressions — exactly the rule the starter courses use.
 */
export type WordChoiceLanguage = 'en' | 'ru' | 'ar' | 'iq';

export interface LessonWordChoiceItem {
  id: string;
  /** The target-language text shown on the option chip. */
  text: string;
  /** The Persian meaning shown as the prompt. */
  fa: string;
}

/** Right-to-left scripts need their own direction and typeface; Latin/Cyrillic stay left-to-right. */
const RTL_LANGUAGES: readonly WordChoiceLanguage[] = ['ar', 'iq'];

const OPTION_FONT: Record<WordChoiceLanguage, string> = {
  en: 'Times New Roman',
  ru: 'Times New Roman',
  ar: 'Beiruti',
  iq: 'Beiruti',
};

/**
 * Four options: the answer plus the next items in lesson order, rotated so the correct one is not
 * always first. Same selection rule as the starter page, so the two feel identical to the learner.
 */
export function wordChoiceOptions(item: LessonWordChoiceItem, items: readonly LessonWordChoiceItem[]): string[] {
  const unique = [...new Set(items.map(entry => entry.text))];
  const others = unique.filter(text => text !== item.text);
  if (!others.length) return [item.text];
  const index = Math.max(0, items.findIndex(entry => entry.id === item.id));
  const cut = index % others.length;
  const choices = [item.text, ...others.slice(cut), ...others.slice(0, cut)].slice(0, 4);
  const offset = index % choices.length;
  return [...choices.slice(offset), ...choices.slice(0, offset)];
}

export function LessonWordChoice({ language, item, items, unit = 'واژه' }: {
  language: WordChoiceLanguage;
  item: LessonWordChoiceItem;
  items: readonly LessonWordChoiceItem[];
  /** «واژه» for standalone words, «عبارت» for short expressions — matches the course's own wording. */
  unit?: string;
}) {
  const rtl = RTL_LANGUAGES.includes(language);
  const options = useMemo(() => wordChoiceOptions(item, items), [item, items]);
  const [selected, setSelected] = useState<string | null>(null);
  useEffect(() => setSelected(null), [item.id]);
  const correct = selected === item.text;
  return <View style={s.card}>
    <Text style={s.title}>{`گزینهٔ این ${unit} را انتخاب کن`}</Text>
    <Text style={s.question}>{item.fa}</Text>
    <View style={s.options}>
      {options.map(option => (
        <Pressable
          key={option}
          accessibilityRole="button"
          accessibilityLabel={`گزینه: ${option}`}
          accessibilityState={{ selected: selected === option }}
          onPress={() => setSelected(option)}
          style={[s.option, selected === option && (correct ? s.selectedRight : s.selectedWrong)]}
        >
          <Text style={[s.optionText, { fontFamily: OPTION_FONT[language], writingDirection: rtl ? 'rtl' : 'ltr' }]}>{option}</Text>
        </Pressable>
      ))}
    </View>
    {selected !== null && (
      <Text accessibilityLiveRegion="polite" style={[s.feedback, { color: correct ? '#13805D' : '#B14F2B' }]}>
        {correct ? 'درست است!' : `برای این ${unit} گزینهٔ دیگری ثبت شده است؛ دوباره تلاش کنید.`}
      </Text>
    )}
  </View>;
}

const s = StyleSheet.create({
  card: { width: '100%', marginTop: 18, borderRadius: 18, borderWidth: 1, borderColor: '#E1E4F0', backgroundColor: '#fff', padding: 16, gap: 12 },
  title: { fontFamily: 'Beiruti', fontSize: 15, color: '#5148C8', textAlign: 'right' },
  question: { fontFamily: Typography.fontFamily, fontSize: 19, color: '#202039', textAlign: 'right' },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  option: { minHeight: 46, flexGrow: 1, borderRadius: 12, borderWidth: 1, borderColor: '#DCE0EE', paddingHorizontal: 12, paddingVertical: 10, justifyContent: 'center' },
  selectedRight: { borderColor: '#5148C8', backgroundColor: '#F1EFFF' },
  selectedWrong: { borderColor: '#B14F2B', backgroundColor: '#FDF1EC' },
  optionText: { fontSize: 14, color: '#202039', textAlign: 'center' },
  feedback: { fontFamily: Typography.fontFamily, fontSize: 15, textAlign: 'right' },
});
