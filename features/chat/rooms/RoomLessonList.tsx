import { LocalizedText as Text } from '@/components/LocalizedText';
import { Pressable, StyleSheet, View } from 'react-native';
import { ChevronLeft } from 'lucide-react-native';
import { Colors, Radius, Spacing, Typography } from '@/lib/theme';
import { toPersianDigits as fa } from '@/lib/format';
import { cefrOfLevel, levelMeta, type LevelDifficultyProfile, type SharedLesson, type SharedLanguage } from '@/lib/sharedLevel';

/** Every lesson of the agreed level, in course order — the shipped list. */
export default function RoomLessonList({
  languageLabelFa,
  language,
  levelId,
  lessons,
  profile,
  chosenLessonId,
  choosing,
  onPick,
}: {
  languageLabelFa: string;
  language: SharedLanguage;
  levelId: number;
  lessons: readonly SharedLesson[];
  profile: LevelDifficultyProfile;
  chosenLessonId: string | null;
  choosing: boolean;
  onPick: (lessonId: string, index: number) => void;
}) {
  const singleLanguage = language;
  const sharedLevelId = levelId;
  const sharedLessons = lessons;
  const sharedProfile = profile;
  const choosingLesson = choosing;
  const pickLesson = (id: string) => onPick(id, sharedLessons.findIndex(lesson => lesson.id === id));
  return (
    <>
            <View style={styles.lessonListHeader}>
              <Text style={styles.lessonListTitle}>درس‌های {languageLabelFa} سطح {cefrOfLevel(sharedLevelId)}</Text>
              <Text style={styles.lessonListCount}>{fa(sharedLessons.length)} درس</Text>
            </View>
            {sharedLessons.map((lesson, index) => {
              const isCurrent = chosenLessonId === lesson.id;
              return (
                <Pressable
                  key={lesson.id}
                  accessibilityRole="button"
                  accessibilityLabel={`شروع مکالمه با درس ${lesson.title}`}
                  style={[styles.lessonCard, isCurrent && styles.lessonCardActive, choosingLesson && styles.disabled]}
                  disabled={choosingLesson}
                  onPress={() => void pickLesson(lesson.id)}
                >
                  <View style={styles.lessonCardTop}>
                    <View style={styles.lessonTitleWrap}>
                      <View style={[styles.lessonOrderBadge, { backgroundColor: levelMeta(sharedLevelId, singleLanguage).color + '18' }]}>
                        <Text style={[styles.lessonOrderText, { color: levelMeta(sharedLevelId, singleLanguage).color }]}>{fa(index + 1)}</Text>
                      </View>
                      <Text style={styles.lessonTitle}>{lesson.title}</Text>
                    </View>
                    <View style={styles.lessonMetaPills}>
                      {isCurrent ? <View style={styles.currentLessonBadge}><Text style={styles.currentLessonBadgeText}>درس فعلی</Text></View> : null}
                      <Text style={styles.lessonCount}>{fa(sharedProfile.turnCount)} نوبت · {fa(lesson.sentences.length)} جمله</Text>
                    </View>
                  </View>
                  <Text style={styles.lessonSituation} numberOfLines={2}>{lesson.situation}</Text>
                  <View style={styles.lessonFooter}>
                    <Text style={styles.lessonAction}>{isCurrent ? 'شروع مجدد این درس' : 'شروع مکالمه با این درس'}</Text>
                    <ChevronLeft size={14} color={Colors.primary[600]} />
                  </View>
                </Pressable>
              );
            })}
            <Text style={styles.pickerNote}>هر یک از شما می‌تواند درس را انتخاب کند؛ انتخاب برای هر دو یکسان می‌شود و مکالمه بر اساس محتوای همان درس پیش می‌رود.</Text>
    </>
  );
}

const styles = StyleSheet.create({
  lessonListHeader: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', marginTop: Spacing.xs },
  lessonListTitle: { fontFamily: Typography.boldFontFamily, fontSize: 12, color: Colors.neutral[0], textAlign: 'right' },
  lessonListCount: { fontFamily: Typography.fontFamily, fontSize: 10, color: Colors.neutral[300] },
  lessonCard: { padding: Spacing.md, borderRadius: Radius.lg, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E8EAF2', gap: 6, shadowColor: '#1E1B4B', shadowOpacity: 0.03, shadowRadius: 6, shadowOffset: { width: 0, height: 1 }, elevation: 1 },
  lessonCardActive: { borderColor: Colors.primary[400], borderWidth: 1.5, backgroundColor: '#FAF9FF' },
  lessonCardTop: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  lessonTitleWrap: { flex: 1, flexDirection: 'row-reverse', alignItems: 'center', gap: 8 },
  lessonOrderBadge: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  lessonOrderText: { fontFamily: Typography.fontFamily, fontSize: 11, fontWeight: Typography.weights.bold },
  lessonTitle: { flex: 1, fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, fontWeight: Typography.weights.bold, color: Colors.neutral[0], textAlign: 'right' },
  lessonMetaPills: { flexDirection: 'row-reverse', alignItems: 'center', gap: 6 },
  currentLessonBadge: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: Radius.full, backgroundColor: Colors.primary[500] + '18' },
  currentLessonBadgeText: { fontFamily: Typography.fontFamily, fontSize: 9, fontWeight: Typography.weights.bold, color: Colors.primary[600] },
  lessonCount: { fontFamily: Typography.fontFamily, fontSize: 10, color: Colors.neutral[300] },
  lessonSituation: { fontFamily: Typography.fontFamily, fontSize: 11, lineHeight: 19, color: Colors.neutral[200], textAlign: 'right' },
  lessonFooter: { flexDirection: 'row-reverse', alignItems: 'center', gap: 4, marginTop: 2 },
  lessonAction: { fontFamily: Typography.boldFontFamily, fontSize: 11, color: Colors.primary[600], textAlign: 'right' },
  pickerNote: { fontFamily: Typography.fontFamily, fontSize: 10, lineHeight: 18, color: Colors.neutral[300], textAlign: 'right' },
  disabled: { opacity: 0.45 },
});
