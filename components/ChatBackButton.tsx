import { Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowRight } from 'lucide-react-native';
import { LocalizedText as Text } from '@/components/LocalizedText';
import { Colors, Typography } from '@/lib/theme';

/**
 * Clearly visible "back" control for chat headers (dark tone).
 *
 * `compact` is the icon-only form for light, height-budgeted bars such as the
 * conversation room rail: same label and behaviour, a 30dp round target.
 */
export function ChatBackButton({ fallback = '/conversations', compact = false }: { fallback?: string; compact?: boolean }) {
  const router = useRouter();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="بازگشت"
      hitSlop={8}
      onPress={() => (router.canGoBack() ? router.back() : router.replace(fallback as never))}
      style={({ pressed }) => [compact ? styles.compact : styles.button, pressed && styles.pressed]}
    >
      <ArrowRight size={compact ? 17 : 20} color={compact ? Colors.primary[600] : Colors.neutral[50]} strokeWidth={2.4} />
      {compact ? null : <Text style={styles.label}>بازگشت</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 40, paddingHorizontal: 12, borderRadius: 20, flexDirection: 'row-reverse', alignItems: 'center', gap: 6, backgroundColor: Colors.primary[500] + '33', borderWidth: 1, borderColor: Colors.primary[400] + '66' },
  label: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, fontWeight: Typography.weights.bold, color: Colors.neutral[50] },
  compact: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F5F4FF', borderWidth: 1, borderColor: Colors.primary[200] },
  pressed: { opacity: .7 },
});
