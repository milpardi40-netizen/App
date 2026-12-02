import { LocalizedText as Text } from '@/components/LocalizedText';
import { Pressable, StyleSheet, View } from 'react-native';
import { Check, ChevronLeft, Mic2, RefreshCw, BookOpen } from 'lucide-react-native';
import { Typography } from '@/lib/theme';
import type { DailyPlanStep } from '@/lib/dailyPlan';

const ICONS = { lesson: BookOpen, review: RefreshCw, speak: Mic2 } as const;

/**
 * Today, as three visible wins.
 *
 * The home screens already show a percentage and a streak, but nothing said «what is today's job and
 * is it done?». This card answers that with three rows, each tappable, each with a real done state.
 */
export default function DailyPlanCard({ steps, onOpen, accent = '#4338CA' }: {
  steps: readonly DailyPlanStep[];
  onOpen: (step: DailyPlanStep) => void;
  accent?: string;
}) {
  return (
    <View style={styles.card}>
      {steps.map(step => {
        const Icon = ICONS[step.id] ?? BookOpen;
        return (
          <Pressable
            key={step.id}
            accessibilityRole="button"
            accessibilityState={{ checked: step.done }}
            accessibilityLabel={`${step.title}: ${step.detail}`}
            onPress={() => onOpen(step)}
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}
          >
            <View style={[styles.icon, step.done && styles.iconDone]}>{step.done ? <Check size={16} color="#15803D" /> : <Icon size={16} color={accent} />}</View>
            <View style={styles.copy}>
              <Text style={[styles.rowTitle, step.done && styles.rowTitleDone]}>{step.title}</Text>
              <Text style={styles.rowDetail}>{step.detail}</Text>
            </View>
            <ChevronLeft size={16} color="#94A3B8" />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { width: '100%', borderRadius: 20, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E8E3DA', padding: 10, gap: 6 },
  row: { flexDirection: 'row-reverse', alignItems: 'center', gap: 10, paddingVertical: 10, paddingHorizontal: 10, borderRadius: 14, backgroundColor: '#FAF9F6', borderWidth: 1, borderColor: '#F0EDE6' },
  pressed: { opacity: 0.85 },
  icon: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#EEF2FF', alignItems: 'center', justifyContent: 'center' },
  iconDone: { backgroundColor: '#DCFCE7' },
  copy: { flex: 1, alignItems: 'flex-end', gap: 1 },
  rowTitle: { fontFamily: Typography.boldFontFamily, fontSize: 12.5, color: '#191919', writingDirection: 'rtl' },
  rowTitleDone: { color: '#64748B', textDecorationLine: 'line-through' },
  rowDetail: { fontFamily: Typography.fontFamily, fontSize: 10.5, color: '#595959', textAlign: 'right', writingDirection: 'rtl' },
});
