import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { LocalizedText as Text } from '@/components/LocalizedText';
import type { TravelPhrase } from '@/lib/russianTravel/content';

export type TravelSpeak = (text: string, slow?: boolean, onDone?: () => void, onError?: () => void) => void;
export function Button({ title, onPress, disabled = false, selected = false, secondary = false }: { title: string; onPress: () => void; disabled?: boolean; selected?: boolean; secondary?: boolean }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={title} accessibilityState={{ disabled, selected }} disabled={disabled} onPress={onPress}
    style={({ pressed }) => [s.button, secondary && s.secondary, selected && s.selected, (disabled || pressed) && s.dim]}>
    <Text style={[s.buttonText, secondary && s.secondaryText]}>{title}</Text>
  </Pressable>;
}
export function Phrase({ phrase, speak }: { phrase: TravelPhrase; speak: TravelSpeak }) {
  return <View style={s.phrase}><Text style={s.ru}>{phrase.ru}</Text><Text style={s.body}>{phrase.fa}</Text>
    <View style={s.row}><Button title={`شنیدن: ${phrase.ru}`} secondary onPress={() => speak(phrase.ru)} />
      <Button title={`آهسته: ${phrase.ru}`} secondary onPress={() => speak(phrase.ru, true)} /></View></View>;
}
export function Track({ value }: { value: number }) { return <View accessibilityLabel={`پیشرفت ${Math.round(value * 100)} درصد`} style={s.track}><View style={[s.fill, { width: `${Math.max(0, Math.min(value, 1)) * 100}%` }]} /></View>; }
export const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#f6f5f0' },
  container: { padding: 16, paddingBottom: 96, maxWidth: 900, width: '100%', alignSelf: 'center', gap: 16 },
  header: { backgroundColor: '#173957', padding: 24, borderRadius: 26, gap: 13 },
  eyebrow: { color: '#697387', fontSize: 14, lineHeight: 23, textAlign: 'right', writingDirection: 'rtl' },
  title: { color: '#fff', fontSize: 30, lineHeight: 44, textAlign: 'right' },
  heading: { color: '#1d3553', fontSize: 23, lineHeight: 34, textAlign: 'right' },
  body: { color: '#35485b', fontSize: 18, lineHeight: 30, textAlign: 'right', writingDirection: 'rtl' },
  small: { color: '#687789', fontSize: 15, lineHeight: 25, textAlign: 'right', writingDirection: 'rtl' },
  card: { backgroundColor: '#fff', borderColor: '#e4e3dc', borderWidth: 1, borderRadius: 22, padding: 20, gap: 14 },
  notice: { backgroundColor: '#fff6e4', borderRadius: 16, padding: 16, gap: 10 },
  row: { flexDirection: 'row-reverse', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  phrase: { padding: 16, borderRadius: 16, backgroundColor: '#f2f6fa', gap: 10, borderColor: '#e0e9f0', borderWidth: 1 },
  ru: { color: '#183d59', fontSize: 25, lineHeight: 38, textAlign: 'left', writingDirection: 'ltr' },
  button: { backgroundColor: '#4654c8', maxWidth: '100%', flexShrink: 1, minHeight: 48, justifyContent: 'center', paddingHorizontal: 17, paddingVertical: 11, borderRadius: 13 },
  buttonText: { color: '#fff', textAlign: 'center', fontSize: 17, lineHeight: 26 },
  secondary: { backgroundColor: '#f0f2fa', borderWidth: 1, borderColor: '#dce1f1' },
  secondaryText: { color: '#34466c' },
  selected: { borderWidth: 2, borderColor: '#5965cc', backgroundColor: '#e4e8ff' },
  dim: { opacity: 0.5 },
  input: { backgroundColor: '#fff', borderColor: '#cad3df', borderWidth: 1, padding: 15, fontSize: 18, textAlign: 'right', borderRadius: 14, minHeight: 52 },
  error: { color: '#9d2838', fontSize: 17, lineHeight: 28, textAlign: 'right' },
  success: { color: '#17604d', fontSize: 17, lineHeight: 28, textAlign: 'right' },
  track: { height: 7, width: '100%', backgroundColor: '#e4e8f1', borderRadius: 6, overflow: 'hidden', flexDirection: 'row-reverse' },
  fill: { backgroundColor: '#7784e9', height: 7, borderRadius: 6 },
  badge: { backgroundColor: '#f9efcf', color: '#765922', borderRadius: 8, padding: 7, fontSize: 14, lineHeight: 22, textAlign: 'right' },
  rule: { height: 1, backgroundColor: '#e8eaf1', width: '100%' },
});
