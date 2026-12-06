import { LocalizedText as Text } from '@/components/LocalizedText';
import { Pressable, StyleSheet, View } from 'react-native';
import { ChevronDown, ChevronUp, Target } from 'lucide-react-native';
import { Colors, Radius, Spacing, Typography } from '@/lib/theme';
import { toPersianDigits as fa } from '@/lib/format';
import type { TurnConversationPlan, TurnState } from '@/lib/turnConversation';
import LessonStage from './LessonStage';

/**
 * لایهٔ ۲ — «نوار مأموریت».
 *
 * One line above the transcript carries the current mission. Opening it reveals
 * the shipped mission card (roles, cues, scaffold) without pushing the
 * conversation off the screen — the expansion is an overlay, not a reflow.
 */
export default function MissionRibbon({
  plan,
  planMeta,
  state,
  ended,
  languageLabelFa,
  expanded,
  scaffoldOpen,
  missionIndex,
  missionCount,
  promptText,
  onToggle,
  onChangeLesson,
}: {
  plan: TurnConversationPlan;
  planMeta: { color: string };
  state: TurnState;
  ended: boolean;
  languageLabelFa: string;
  expanded: boolean;
  scaffoldOpen: boolean;
  missionIndex: number;
  missionCount: number;
  promptText: string | null;
  onToggle: () => void;
  onChangeLesson: () => void;
}) {
  const preview = promptText ?? state.currentPrompt?.text ?? plan.missionFa;
  return (
    <View style={styles.wrap}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={expanded ? 'کوچک‌کردن کادر مأموریت' : 'نمایش کامل مأموریت'}
        style={styles.bar}
        onPress={onToggle}
      >
        <Target size={12} color={Colors.warning[700]} />
        <Text style={styles.counter}>{fa(missionIndex + 1)}/{fa(missionCount)}</Text>
        <Text style={styles.preview} numberOfLines={1}>{preview}</Text>
        {expanded ? <ChevronUp size={13} color={Colors.warning[700]} /> : <ChevronDown size={13} color={Colors.warning[700]} />}
      </Pressable>
      {expanded ? (
        <View style={styles.expanded}>
          <LessonStage
            plan={plan}
            planMeta={planMeta}
            state={state}
            ended={ended}
            languageLabelFa={languageLabelFa}
            lessonPlan
            missionExpanded
            scaffoldOpen={scaffoldOpen}
            onToggleMission={onToggle}
            onChangeLesson={onChangeLesson}
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { backgroundColor: '#FFFCF5', borderBottomWidth: 1, borderBottomColor: '#F1E4C4' },
  bar: { flexDirection: 'row-reverse', alignItems: 'center', gap: 6, paddingHorizontal: Spacing.md, paddingVertical: 7 },
  counter: { fontFamily: Typography.boldFontFamily, fontSize: 9.5, color: Colors.warning[700], backgroundColor: Colors.warning[500] + '20', borderRadius: Radius.full, paddingHorizontal: 6, overflow: 'hidden' },
  preview: { flex: 1, fontFamily: Typography.latinFontFamily, fontSize: 11.5, fontWeight: '700', color: '#1F2937', textAlign: 'left', writingDirection: 'ltr' },
  expanded: { paddingBottom: 4 },
});
