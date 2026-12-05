import { prepareLevelRestart } from '@/lib/levelRestart';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { RotateCcw } from 'lucide-react-native';
import { LocalizedText as Text } from './LocalizedText';
import { Typography } from '@/lib/theme';
import { prepareLessonRestart } from '@/lib/lessonRestart';
import { confirmRestart } from '@/lib/restartConfirm';

type Props = { lessonPath: string; firstLessonId?: string; lessonId?: string; color?: string };

/**
 * Same two actions on every language home and every selected-level home.
 * Both ask first, then really erase the chosen lesson or band and open it at
 * sentence one; nothing outside that selection is touched.
 */
export function LessonRestartActions({ lessonPath, firstLessonId, lessonId, color = '#4338CA' }: Props) {
  const router = useRouter();
  const busy = useRef(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const restart = async (id: string, level: boolean) => {
    if (busy.current) return;
    busy.current = true;
    setPending(true);
    setError('');
    try {
      if (!await confirmRestart(level ? 'level' : 'lesson')) return;
      router.push(await (level ? prepareLevelRestart(lessonPath, id) : prepareLessonRestart(lessonPath, id)) as never);
    }
    catch { setError('شروع مجدد آماده نشد؛ دوباره تلاش کنید.'); }
    finally { busy.current = false; setPending(false); }
  };
  return <View style={styles.wrap}>
    <View style={styles.row}>
      {([['شروع از ابتدای سطح', firstLessonId], ['شروع از ابتدای این درس', lessonId]] as const).map(([label, id]) => <Pressable
        key={label} accessibilityRole="button" accessibilityLabel={label}
        accessibilityState={{ disabled: !id || pending }} disabled={!id || pending}
        onPress={() => { if (id) void restart(id, label === 'شروع از ابتدای سطح'); }}
        style={({ pressed }) => [styles.button, (pressed || !id || pending) && { opacity: 0.55 }]}
      ><RotateCcw size={13} color={color} /><Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={[styles.label, { color }]}>{label}</Text></Pressable>)}
    </View>
    {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
  </View>;
}
const styles = StyleSheet.create({
  wrap: { width: '100%', marginTop: 10 },
  row: { flexDirection: 'row-reverse', gap: 6 },
  button: { flex: 1, minWidth: 0, minHeight: 44, paddingVertical: 6, paddingHorizontal: 6, borderRadius: 12, borderWidth: 1, borderColor: '#E4E1D8', backgroundColor: '#FCFBF8', flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: 5 },
  label: { flexShrink: 1, fontFamily: Typography.fontFamily, fontSize: 11, lineHeight: 16, textAlign: 'center', writingDirection: 'rtl' },
  error: { fontFamily: Typography.fontFamily, color: '#B91C1C', textAlign: 'right', marginTop: 6 },
});
