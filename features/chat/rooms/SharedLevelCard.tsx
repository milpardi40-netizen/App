import { LocalizedText as Text } from '@/components/LocalizedText';
import { Pressable, StyleSheet, View } from 'react-native';
import { Colors, Radius, Spacing, Typography } from '@/lib/theme';
import { cefrOfLevel, levelMeta, type LevelDifficultyProfile, type SharedLanguage } from '@/lib/sharedLevel';

/** «سطح مشترک شما» — the shipped summary card, kept word for word. */
export default function SharedLevelCard({
  languageLabelFa,
  language,
  sharedLevelId,
  sharedProfile,
  levelMatch,
  showBackToChat,
  onBackToChat,
}: {
  languageLabelFa: string;
  language: SharedLanguage;
  sharedLevelId: number;
  sharedProfile: LevelDifficultyProfile;
  levelMatch: { myHighest: number | null; partnerHighest: number | null; bothCompleted: boolean };
  showBackToChat: boolean;
  onBackToChat: () => void;
}) {
  const singleLanguage = language;
  const pickingLesson = showBackToChat;
  const lessonPlan = showBackToChat;
  const setPickingLesson = (next: boolean) => { if (!next) onBackToChat(); };
  return (
            <View style={[styles.sharedCard, { borderTopColor: levelMeta(sharedLevelId, singleLanguage).color, borderTopWidth: 3 }]}>
              <View style={styles.sharedTopRow}>
                <Text style={styles.sharedKicker}>سطح مشترک شما</Text>
                <View style={styles.pickerLangBadge}>
                  <Text style={styles.pickerLangBadgeText}>{languageLabelFa}</Text>
                </View>
              </View>
              <View style={styles.sharedLevelRow}>
                <View style={[styles.levelBadge, { backgroundColor: levelMeta(sharedLevelId, singleLanguage).color }]}>
                  <Text style={styles.levelBadgeText}>{cefrOfLevel(sharedLevelId)}</Text>
                </View>
                <Text style={styles.sharedLevelTitle}>{levelMeta(sharedLevelId, singleLanguage).title}</Text>
                <View style={styles.difficultyBadge}>
                  <Text style={styles.difficultyBadgeText}>{sharedProfile.turnLabelFa}</Text>
                </View>
              </View>
              <View style={styles.compareRow}>
                <View style={styles.comparePill}>
                  <Text style={styles.compareLabel}>تکمیل‌شدهٔ شما</Text>
                  <Text style={styles.compareValue}>{levelMatch.myHighest !== null ? cefrOfLevel(levelMatch.myHighest) : 'شروع'}</Text>
                </View>
                <View style={styles.comparePill}>
                  <Text style={styles.compareLabel}>تکمیل‌شدهٔ مخاطب</Text>
                  <Text style={styles.compareValue}>{levelMatch.partnerHighest !== null ? cefrOfLevel(levelMatch.partnerHighest) : 'شروع'}</Text>
                </View>
              </View>
              <Text style={styles.sharedExplain}>
                {!levelMatch.bothCompleted
                  ? `هنوز یک سطح کامل مشترک را هر دو تمام نکرده‌اید؛ برای شروع روان و بدون فشار، مکالمه روی Pre-A1 (${sharedProfile.turnLabelFa}) تنظیم شده است.`
                  : levelMatch.myHighest !== levelMatch.partnerHighest
                    ? `شما و مخاطب سطح‌های متفاوتی را کامل کرده‌اید؛ برای اینکه هر دو به همهٔ ساختارها مسلط باشید، بالاترین سطحی که هر دو کامل کرده‌اید یعنی ${cefrOfLevel(sharedLevelId)} (${sharedProfile.turnLabelFa}) انتخاب شده است.`
                    : `هر دو سطح ${cefrOfLevel(sharedLevelId)} را کامل کرده‌اید؛ مکالمه با ${sharedProfile.turnLabelFa} از درس‌های همین سطح برگزار می‌شود.`}
              </Text>
              {pickingLesson && lessonPlan ? (
                <Pressable accessibilityRole="button" onPress={() => setPickingLesson(false)} style={styles.backToChatBtn}>
                  <Text style={styles.backToChatText}>بازگشت به مکالمهٔ فعلی</Text>
                </Pressable>
              ) : null}
            </View>
  );
}

const styles = StyleSheet.create({
  sharedCard: { padding: Spacing.md, borderRadius: Radius.lg, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E4E7F2', gap: 9, shadowColor: '#1E1B4B', shadowOpacity: 0.05, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
  sharedTopRow: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  sharedKicker: { fontFamily: Typography.boldFontFamily, fontSize: 11, color: Colors.primary[600], textAlign: 'right' },
  pickerLangBadge: { paddingHorizontal: 11, paddingVertical: 4, borderRadius: Radius.full, backgroundColor: Colors.primary[100], borderWidth: 1, borderColor: Colors.primary[400] },
  pickerLangBadgeText: { fontFamily: Typography.fontFamily, fontSize: 10, color: Colors.primary[700], fontWeight: Typography.weights.bold },
  sharedLevelRow: { flexDirection: 'row-reverse', alignItems: 'center', flexWrap: 'wrap', gap: 8 },
  levelBadge: { minWidth: 32, height: 20, borderRadius: 10, paddingHorizontal: 7, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  levelBadgeText: { fontFamily: Typography.latinFontFamily, fontSize: 9, fontWeight: '800', color: '#FFFFFF', textAlign: 'left', writingDirection: 'ltr' },
  sharedLevelTitle: { flex: 1, fontFamily: Typography.latinFontFamily, fontSize: Typography.sizes.md, fontWeight: '800', color: Colors.neutral[0], textAlign: 'left', writingDirection: 'ltr' },
  difficultyBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: Radius.full, backgroundColor: '#F1F5F9', borderWidth: 1, borderColor: '#E2E8F0' },
  difficultyBadgeText: { fontFamily: Typography.fontFamily, fontSize: 10, color: Colors.neutral[200] },
  compareRow: { flexDirection: 'row-reverse', gap: 8 },
  comparePill: { flex: 1, paddingHorizontal: 10, paddingVertical: 7, borderRadius: Radius.md, backgroundColor: '#F7F8FC', borderWidth: 1, borderColor: '#EAEDF5', alignItems: 'flex-end', gap: 2 },
  compareLabel: { fontFamily: Typography.fontFamily, fontSize: 9, color: Colors.neutral[300] },
  compareValue: { fontFamily: Typography.fontFamily, fontSize: 12, fontWeight: Typography.weights.bold, color: Colors.neutral[0] },
  sharedExplain: { fontFamily: Typography.fontFamily, fontSize: 11, lineHeight: 20, color: Colors.neutral[200], textAlign: 'right' },
  backToChatBtn: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 6, borderRadius: Radius.full, backgroundColor: '#F1F5F9' },
  backToChatText: { fontFamily: Typography.fontFamily, fontSize: 10, fontWeight: Typography.weights.bold, color: Colors.primary[600] },
});
