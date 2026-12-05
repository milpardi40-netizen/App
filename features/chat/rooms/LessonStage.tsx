import { LocalizedText as Text } from '@/components/LocalizedText';
import { Pressable, StyleSheet, View } from 'react-native';
import { ChevronDown, ChevronUp } from 'lucide-react-native';
import { Colors, Radius, Spacing, Typography } from '@/lib/theme';
import { toPersianDigits as fa } from '@/lib/format';
import type { TurnConversationPlan, TurnState } from '@/lib/turnConversation';

const containsRtlScript = (value: string) => /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(value);

/** The turn status card and the mission card, exactly as shipped. */
export default function LessonStage({
  plan,
  planMeta,
  state,
  ended,
  languageLabelFa,
  lessonPlan,
  missionExpanded,
  scaffoldOpen,
  onToggleMission,
  onChangeLesson,
}: {
  plan: TurnConversationPlan;
  planMeta: { color: string };
  state: TurnState;
  ended: boolean;
  languageLabelFa: string;
  lessonPlan: boolean;
  missionExpanded: boolean;
  scaffoldOpen: boolean;
  onToggleMission: () => void;
  onChangeLesson: () => void;
}) {
  const effectiveLanguage = languageLabelFa;
  const setMissionExpandedOverride = (next: boolean) => { if (next !== missionExpanded) onToggleMission(); };
  const setPickingLesson = (next: boolean) => { if (next) onChangeLesson(); };
  return (
          <View style={styles.topStage}>
            <View style={[styles.statusCard, { borderTopColor: planMeta.color, borderTopWidth: 2.5 }]}>
              <View style={styles.statusTop}>
                <View style={styles.statusMainGroup}>
                  <View style={[styles.turnPill, state.myTurn && !ended && styles.turnPillMine]}>
                    <View style={[styles.turnDot, state.myTurn && !ended && styles.turnDotMine]} />
                    <Text style={[styles.turnPillText, state.myTurn && !ended && styles.turnPillTextMine]}>
                      {state.finished ? 'کامل شد' : ended ? 'پایان یافت' : state.myTurn ? 'نوبت شماست' : 'نوبت مخاطب'}
                    </Text>
                  </View>
                  <View style={[styles.levelBadge, { backgroundColor: planMeta.color }]}>
                    <Text style={styles.levelBadgeText}>{plan.levelLabel}</Text>
                  </View>
                  <Text style={styles.topicLine} numberOfLines={1}>
                    {languageLabelFa} · {plan.topicFa}
                  </Text>
                </View>
                <View style={styles.statusRightMeta}>
                  <Text style={styles.turnCount}>{fa(state.completedTurns)}/{fa(plan.turns.length)}</Text>
                  {lessonPlan ? (
                    <Pressable accessibilityRole="button" accessibilityLabel="تغییر درس" onPress={() => setPickingLesson(true)} style={styles.changeLesson}>
                      <Text style={styles.changeLessonText}>تغییر درس</Text>
                    </Pressable>
                  ) : null}
                </View>
              </View>
              <View style={styles.progressRow}>
                <View style={styles.progressTrack}><View style={[styles.progressFill, { width: `${Math.max(3, state.progress)}%` }]} /></View>
                <Text style={styles.progressText}>{fa(state.progress)}٪</Text>
              </View>
            </View>

            <View style={[styles.missionCard, !missionExpanded && styles.missionCardCompact]}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={missionExpanded ? 'کوچک‌کردن کادر مأموریت' : 'نمایش کامل مأموریت'}
                onPress={() => setMissionExpandedOverride(!missionExpanded)}
                style={styles.missionHeader}
              >
                <View style={styles.missionHeaderRight}>
                  <Text style={styles.missionKicker}>مأموریت این نوبت</Text>
                  {missionExpanded && state.currentTurn ? (
                    <View style={styles.missionFocusPill}><Text style={styles.missionFocus}>{state.currentTurn.focusFa}</Text></View>
                  ) : null}
                  {missionExpanded && state.currentPrompt?.roleFa ? (
                    <View style={styles.missionRolePill}><Text style={styles.missionRoleText}>نقش شما: {state.currentPrompt.roleFa}</Text></View>
                  ) : null}
                </View>
                {!missionExpanded && state.currentPrompt ? (
                  <Text style={styles.missionPreview} numberOfLines={1}>{state.currentPrompt.text}</Text>
                ) : null}
                <View style={styles.missionToggle}>
                  <Text style={styles.missionToggleText}>{missionExpanded ? 'جمع‌کردن' : 'جزئیات'}</Text>
                  {missionExpanded ? <ChevronUp size={13} color={Colors.warning[700]} /> : <ChevronDown size={13} color={Colors.warning[700]} />}
                </View>
              </Pressable>
              {missionExpanded ? (
                state.currentPrompt ? (
                  <>
                    <Text style={styles.missionText}>{state.currentPrompt.text}</Text>
                    <Text style={styles.missionHint}>{state.currentPrompt.hint}</Text>
                    {lessonPlan && state.currentPrompt.cues.length > 0 ? (
                      <View style={styles.cueRow}>
                        {state.currentPrompt.cues.slice(0, 4).map(cue => (
                          <View key={cue} style={styles.cuePill}><Text style={styles.cueText}>{cue}</Text></View>
                        ))}
                      </View>
                    ) : null}
                    {scaffoldOpen && state.currentPrompt.sample ? (
                      <View style={styles.scaffold}>
                        <Text style={styles.scaffoldTitle}>راهنمای این نوبت — نمونهٔ درس</Text>
                        <Text style={[styles.scaffoldSample, containsRtlScript(state.currentPrompt.sample) ? styles.rtlText : styles.ltrText]}>
                          {state.currentPrompt.sample}
                        </Text>
                        {state.currentPrompt.sampleFa ? <Text style={styles.scaffoldFa}>{state.currentPrompt.sampleFa}</Text> : null}
                        <Text style={styles.scaffoldNote}>این فقط راهنماست؛ پاسخ را با جملهٔ خودت بگو.</Text>
                      </View>
                    ) : null}
                  </>
                ) : (
                  <Text style={styles.missionText}>همهٔ نوبت‌های این تمرین انجام شد. با «گزارش مکالمه» نتیجه را ببین.</Text>
                )
              ) : null}
            </View>
          </View>
  );
}

const styles = StyleSheet.create({
  topStage: { backgroundColor: '#F7F8FC', paddingBottom: 6, borderBottomWidth: 1, borderBottomColor: '#E6E9F2', gap: 5 },
  statusCard: { marginHorizontal: Spacing.md, marginTop: 5, paddingHorizontal: 10, paddingVertical: 6, borderRadius: Radius.md, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E8EAF2', gap: 4 },
  statusTop: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  statusMainGroup: { flex: 1, flexDirection: 'row-reverse', alignItems: 'center', gap: 6, minWidth: 0 },
  statusRightMeta: { flexDirection: 'row-reverse', alignItems: 'center', gap: 6, flexShrink: 0 },
  turnPill: { flexDirection: 'row-reverse', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 2.5, borderRadius: Radius.full, backgroundColor: Colors.success[500] + '12', flexShrink: 0 },
  turnPillMine: { backgroundColor: Colors.primary[500] + '14' },
  turnDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: Colors.success[500] },
  turnDotMine: { backgroundColor: Colors.primary[500] },
  turnPillText: { fontFamily: Typography.fontFamily, fontSize: 10, fontWeight: Typography.weights.bold, color: Colors.success[700] },
  turnPillTextMine: { color: Colors.primary[600] },
  levelBadge: { minWidth: 32, height: 20, borderRadius: 10, paddingHorizontal: 7, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  levelBadgeText: { fontFamily: Typography.latinFontFamily, fontSize: 9, fontWeight: '800', color: '#FFFFFF', textAlign: 'left', writingDirection: 'ltr' },
  topicLine: { flex: 1, fontFamily: Typography.fontFamily, fontSize: 11, fontWeight: Typography.weights.bold, color: Colors.neutral[100], textAlign: 'right' },
  turnCount: { fontFamily: Typography.boldFontFamily, fontSize: 10, color: Colors.neutral[300], includeFontPadding: false },
  changeLesson: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: Radius.full, backgroundColor: Colors.primary[500] + '12', borderWidth: 1, borderColor: Colors.primary[500] + '25' },
  changeLessonText: { fontFamily: Typography.fontFamily, fontSize: 9, fontWeight: Typography.weights.bold, color: Colors.primary[600] },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  progressTrack: { flex: 1, height: 4, borderRadius: 2, backgroundColor: '#EEF0F6', overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 2, backgroundColor: Colors.primary[400] },
  progressText: { fontFamily: Typography.boldFontFamily, fontSize: 10, lineHeight: 15, color: Colors.primary[600], minWidth: 36, textAlign: 'left', includeFontPadding: false },
  missionCard: { marginHorizontal: Spacing.md, paddingHorizontal: 10, paddingVertical: 7, borderRadius: Radius.md, backgroundColor: '#FFFCF5', borderWidth: 1, borderColor: Colors.warning[500] + '40', gap: 4 },
  missionCardCompact: { paddingVertical: 6 },
  missionHeader: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  missionHeaderRight: { flexDirection: 'row-reverse', alignItems: 'center', gap: 5, flexShrink: 0 },
  missionKicker: { fontFamily: Typography.boldFontFamily, fontSize: 10, color: Colors.warning[700], textAlign: 'right' },
  missionFocusPill: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: Radius.full, backgroundColor: Colors.warning[500] + '18' },
  missionFocus: { fontFamily: Typography.fontFamily, fontSize: 9, color: Colors.warning[700] },
  missionRolePill: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: Radius.full, backgroundColor: Colors.primary[500] + '14' },
  missionRoleText: { fontFamily: Typography.fontFamily, fontSize: 9, fontWeight: Typography.weights.bold, color: Colors.primary[700] },
  missionPreview: { flex: 1, fontFamily: Typography.latinFontFamily, fontSize: 11, fontWeight: '700', color: '#1F2937', textAlign: 'left', writingDirection: 'ltr' },
  missionToggle: { flexDirection: 'row-reverse', alignItems: 'center', gap: 2, paddingHorizontal: 6, paddingVertical: 2, borderRadius: Radius.full, backgroundColor: Colors.warning[500] + '14', flexShrink: 0 },
  missionToggleText: { fontFamily: Typography.fontFamily, fontSize: 9, color: Colors.warning[700] },
  missionText: { fontFamily: Typography.latinFontFamily, fontSize: 14, lineHeight: 20, fontWeight: '700', color: '#1F2937', textAlign: 'left', writingDirection: 'ltr' },
  missionHint: { fontFamily: Typography.fontFamily, fontSize: 11, lineHeight: 16, color: Colors.neutral[200], textAlign: 'right' },
  cueRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 5, marginTop: 1 },
  cuePill: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: Radius.full, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E6DEC8' },
  cueText: { fontFamily: Typography.latinFontFamily, fontSize: 10, fontWeight: '600', color: '#334155', writingDirection: 'ltr' },
  scaffold: { marginTop: 3, paddingTop: 6, borderTopWidth: 1, borderTopColor: '#E6DEC8', gap: 5 },
  scaffoldTitle: { fontFamily: Typography.fontFamily, fontSize: 10, fontWeight: Typography.weights.bold, color: Colors.warning[700], textAlign: 'right' },
  scaffoldSample: { fontSize: 12.5, lineHeight: 20, fontWeight: Typography.weights.bold, color: '#1F2937', backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E6DEC8', borderRadius: Radius.sm, paddingHorizontal: 9, paddingVertical: 6, overflow: 'hidden' },
  scaffoldFa: { fontFamily: Typography.fontFamily, fontSize: 10.5, lineHeight: 17, color: Colors.neutral[200], textAlign: 'right' },
  scaffoldNote: { fontFamily: Typography.fontFamily, fontSize: 10, lineHeight: 16, color: Colors.neutral[500], textAlign: 'right' },
  rtlText: { fontFamily: Typography.fontFamily, textAlign: 'right', writingDirection: 'rtl' },
  ltrText: { fontFamily: Typography.latinFontFamily, fontWeight: '700', textAlign: 'left', writingDirection: 'ltr' },
});
