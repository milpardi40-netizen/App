import { CourseContinueCard } from '@/components/CourseContinueCard';
import { LessonRestartActions } from '@/components/LessonRestartActions';
import { useCourseHome } from '@/hooks/useCourseHome';
import { progressLabel } from '@/lib/levelProgress';
import { LocalizedText as Text } from '@/components/LocalizedText';
import EnglishPodcastEntry from '@/components/EnglishPodcastEntry';
import { HomeHeader, HomeHero, HomeQuickAction, HomeSectionTitle, HomeNoteCard } from '@/components/home/HomeChrome';
import { useCallback, useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, View, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect, useRouter } from 'expo-router';
import {

  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  ClipboardCheck,
  Clock3,
  Compass,
  Cloud,
  Download,
  Flame,
  MessagesSquare,
  Podcast,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Volume2,
  MessageCircle,
  Blocks,
} from 'lucide-react-native';
import { AppBottomNav } from '@/components/AppBottomNav';
import { ProfileIcon } from '@/components/ProfileIcon';
import { COURSE_LEVELS, ENGLISH_LEARNER_LESSONS as SENTENCE_LESSONS } from '@/lib/courseContent';
import LevelReadinessLine from '@/components/LevelReadinessLine';
import PlacementCard from '@/components/PlacementCard';
import { auditLessonsFromEnglish, courseReadiness } from '@/lib/content/courseAudit';
const READINESS = courseReadiness('en', auditLessonsFromEnglish(SENTENCE_LESSONS));
import { setCurrentLesson } from '@/lib/courseProgress';
import { syncPersonalLearningData } from '@/lib/personalLearningSync';
import { LearningHomeColors as HomeColors, learningHomeStyles as styles } from '@/components/LearningHomeStyles';
import DailyPlanCard from '@/components/DailyPlanCard';
import { toPersianDigits } from '@/lib/format';
import { studyDay } from '@/lib/englishStudyState';
import { ENGLISH_ENGINE_BLUEPRINT, getEnglishLevelMetrics } from '@/lib/englishLearningEngine';
import { EnglishLevelRail, EnglishProgressTrack, displayEnglishModuleLabel } from '@/components/EnglishUI';



export default function LearningHome() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const compact = width < 640;
  const [showRoadmap, setShowRoadmap] = useState(false);
  const { snapshot, progress, hasStartedCourse, plan, streak, error, retry } = useCourseHome('en');
  const measuredMinutes = Math.floor((snapshot?.study?.days[studyDay()] ?? 0) / 6000) / 10;
  const timeError = !!error;

  // Paint the home shell first, then fetch/parse the lesson route in the
  // background so the first lesson is warm when the learner taps Start.
  useEffect(() => {
    void import('@/components/EnglishLessonRoute');
  }, []);

  useFocusEffect(useCallback(() => { void syncPersonalLearningData().catch(() => undefined); }, []));

  const currentLesson = SENTENCE_LESSONS.find(lesson => lesson.id === (snapshot?.current?.id ?? progress?.currentLessonId)) ?? SENTENCE_LESSONS[0];
  const currentLevel = COURSE_LEVELS.find(level => level.id === currentLesson.levelId) ?? COURSE_LEVELS[0];
  const currentSentence = currentLesson.sentences[0];
  const completedIds = progress?.completedLessonIds ?? [];
  const completed = snapshot?.course.completed ?? 0;
  const levelMetrics = getEnglishLevelMetrics(currentLevel.id, completedIds);
  const currentBlueprint = ENGLISH_ENGINE_BLUEPRINT.find(level => level.levelId === currentLevel.id);
  const dailyGoal = progress?.dailyGoalMinutes ?? 10;
  const dailyPct = Math.min(100, dailyGoal ? (measuredMinutes / dailyGoal) * 100 : 0);
  const levelCounts = snapshot?.levels ?? {};
  const levelProgress = levelCounts[currentLevel.id]?.percent ?? 0;

  const openLevel = (levelId: number) => router.push({ pathname: '/lang/library', params: { level: String(levelId) } } as never);
  const openCurrentLesson = () => router.push({ pathname: '/course/lesson', params: { id: currentLesson.id } } as never);


  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.page}>
          <HomeHeader title="مسیر یادگیری انگلیسی" />

          <HomeHero
            compact={compact}
            title="انگلیسی؛ زبان کار، سفر و دنیای دیجیتال"
            description="از جمله‌های روزمره تا گفت‌وگوی حرفه‌ای؛ هر درس یک موقعیت واقعی."
            tags={[{ icon: 'book', text: 'یادگیری جمله‌محور' }, { icon: 'sparkles', text: 'تمرین کوتاه روزانه', color: '#7EE0C2' }]}
            stampMain="EN"
            stampSub="LEARN"
            artwork={require('../../assets/english-learning-hero.jpg')}
          />

          {!!error && <Pressable accessibilityRole="button" onPress={retry}><Text accessibilityRole="alert">{error} تلاش دوباره</Text></Pressable>}
          <View style={styles.pathPanel}>
            <View style={styles.panelHeadingRow}>
              <View style={styles.panelHeadingText}>
                <Text style={styles.panelTitle}>سطح خودت را انتخاب کن</Text>
                <Text style={styles.panelHint}>از هر سطحی که درس دارد شروع کن.</Text>
              </View>
              <Pressable accessibilityRole="button" style={styles.libraryLink} onPress={() => router.push('/lang/library' as never)}>
                <Text style={styles.libraryLinkText}>کتابخانه</Text>
                <ChevronLeft size={16} color={HomeColors.accent} />
              </Pressable>
            </View>

            <View style={styles.railWrap}>
              <EnglishLevelRail activeLevelId={currentLevel.id} counts={levelCounts} direction="rtl" onSelect={openLevel} />
            </View>

            <View style={styles.currentLevelCard}>
              <View style={[styles.levelNumber, { backgroundColor: `${currentLevel.color}1F` }]}>
                <Text style={[styles.levelNumberText, { color: currentLevel.color }]}>{toPersianDigits(currentLevel.id)}</Text>
              </View>
              <View style={styles.currentLevelCopy}>
                <Text style={styles.currentLevelName}>{currentLevel.title}</Text>
                <Text style={styles.currentLevelDescription} numberOfLines={2}>{currentLevel.description}</Text>
              </View>
              <View style={styles.currentLevelCount}>
                <Text style={[styles.levelCountValue, { color: currentLevel.color }]}>{toPersianDigits(levelMetrics.completedLessonCount)} / {toPersianDigits(levelMetrics.lessonCount)}</Text>
                <Text style={styles.levelCountLabel}>درس</Text>
              </View>
            </View>

            <Pressable accessibilityRole="button" accessibilityState={{ expanded: showRoadmap }} style={styles.mapToggle} onPress={() => setShowRoadmap(value => !value)}>
              <View style={styles.mapToggleIcon}><Compass size={16} color={HomeColors.accent} /></View>
              <View style={styles.mapToggleText}>
                <Text style={styles.mapToggleTitle}>{showRoadmap ? 'بستن نقشهٔ کامل' : 'دیدن جزئیات سطح‌ها'}</Text>
                <Text style={styles.mapToggleMeta}>{currentBlueprint?.modules.slice(0, 3).map(displayEnglishModuleLabel).join(' · ')}</Text>
              </View>
              {showRoadmap ? <ChevronUp size={18} color={HomeColors.accent} /> : <ChevronDown size={18} color={HomeColors.muted} />}
            </Pressable>

            {showRoadmap && (
              <View style={styles.fullRoadmap}>
                {COURSE_LEVELS.map(level => {
                  const metrics = getEnglishLevelMetrics(level.id, completedIds);
                  const passed = metrics.lessonCount > 0 && metrics.completedLessonCount === metrics.lessonCount;
                  return (
                    <Pressable
                      key={level.id}
                      accessibilityRole="button"
                      accessibilityLabel={`فهرست درس‌های ${level.title}`}
                      style={({ pressed }) => [styles.levelCard, level.id === currentLevel.id && styles.levelCardActive, pressed && styles.buttonPressed]}
                      onPress={() => openLevel(level.id)}
                    >
                      <View style={[styles.levelNumber, { backgroundColor: `${level.color}1F` }]}>
                        {passed ? <Check size={17} color={level.color} strokeWidth={2.6} /> : <Text style={[styles.levelNumberText, { color: level.color }]}>{toPersianDigits(level.id)}</Text>}
                      </View>
                      <View style={styles.levelText}>
                        <View style={styles.levelTitleRow}>
                          <Text style={styles.levelTitle}>{level.title}</Text>
                          <Text style={[styles.levelCefr, { color: level.color }]}>{level.cefr}</Text>
                        </View>
                        <Text style={styles.levelDesc} numberOfLines={1}>{level.description}</Text>
                        <Text style={styles.levelStats}>{progressLabel(levelCounts[level.id])} · {toPersianDigits(metrics.sentenceCount)} جمله · {toPersianDigits(metrics.vocabularyCount)} واژهٔ یکتا</Text>
                        <EnglishProgressTrack value={levelCounts[level.id]?.percent ?? 0} color={level.color} height={5} />
                        <LevelReadinessLine course={READINESS} levelId={level.id} color={level.color} />
                      </View>
                      <ChevronLeft size={18} color={HomeColors.muted} />
                    </Pressable>
                  );
                })}
              </View>
            )}
          </View>

          <EnglishPodcastEntry />

          <PlacementCard courseId={'en'} href={'/learn/en/placement'} hasProgress={hasStartedCourse} />
          <CourseContinueCard tag={<View style={styles.levelTag}>
                <View style={[styles.levelTagDot, { backgroundColor: currentLevel.color }]} />
                <Text style={[styles.levelTagName, { color: currentLevel.color }]}>{currentLevel.title}</Text>
                <Text style={styles.levelTagDivider}>·</Text>
                <Text style={[styles.levelTagText, { color: currentLevel.color, writingDirection: currentLevel.id === 0 ? 'rtl' : 'ltr' }]}>{currentLevel.cefr}</Text>
              </View>} order={currentLesson.order} total={SENTENCE_LESSONS.length} title={currentLesson.title} subtitle={currentLesson.subtitle} sentence={currentSentence ? { id: currentSentence.id, text: currentSentence.en, fa: currentSentence.fa, vocabulary: currentSentence.vocabulary } : undefined} sentenceCount={currentLesson.sentences.length} progressTitle={currentLevel.title} progressLabel={progressLabel(levelCounts[currentLevel.id])} progress={levelProgress} accent={currentLevel.color} started={hasStartedCourse} accessibilityLabel={hasStartedCourse ? 'ادامهٔ آموزش انگلیسی' : 'شروع اولین درس انگلیسی'} onOpen={openCurrentLesson}>
            <LessonRestartActions lessonPath="/course/lesson" firstLessonId={SENTENCE_LESSONS.find(item => item.levelId === currentLevel.id)?.id} lessonId={currentLesson.id} />
          </CourseContinueCard>

          {plan.length ? <View style={{ marginBottom: 12 }}>
            <DailyPlanCard
              steps={plan}
              onOpen={step => router.push((step.id === 'lesson' ? `/course/lesson?id=${currentLesson.id}` : step.route) as never)}
            />
          </View> : null}

          <HomeSectionTitle
            title="برنامهٔ امروز"
            aside={(
              <View style={styles.dailyGoalPill}>
                <Flame size={14} color={HomeColors.amber} />
                <Text style={styles.dailyGoalText}>{toPersianDigits(dailyGoal)} دقیقه هدف روزانه</Text>
              </View>
            )}
          />

          <LinearGradient colors={['#FFFFFF', '#FAF9F5', '#F4F1EA']} start={{ x: .95, y: .05 }} end={{ x: .04, y: 1 }} style={styles.todayCard}>
            <View pointerEvents="none" style={styles.todayGlow} />
            <View style={styles.todayTopRow}>
              <View style={styles.todayIcon}><Clock3 size={18} color={HomeColors.gold} /></View>
              <View style={styles.todayCopy}>
                <Text style={styles.todayValue}>{toPersianDigits(measuredMinutes)} <Text style={styles.todayUnit}>دقیقه</Text></Text>
                <Text style={styles.todayLabel}>{timeError ? 'زمان ثبت‌شده خوانده نشد' : 'زمان یادگیری ثبت‌شده امروز'}</Text>
              </View>
              <View style={styles.todayPercentPill} accessibilityLabel={`٪${Math.round(dailyPct)} از هدف روزانه`}>
                <Text style={styles.todayPercentText}>{toPersianDigits(Math.round(dailyPct))}٪</Text>
              </View>
            </View>
            <View style={styles.todayProgressTrack}>
              <EnglishProgressTrack value={dailyPct} color={HomeColors.gold} trackColor="#E7E3DA" height={7} />
            </View>
            <View style={styles.todayFootnote}>
              <BookOpen size={14} color={HomeColors.gold} />
              <Text style={styles.todayFootnoteText}>{toPersianDigits(completed)} از {toPersianDigits(SENTENCE_LESSONS.length)} درس اصلی تکمیل‌شده</Text>
              {streak > 0 ? (
                <View style={styles.streakPill}>
                  <Flame size={12} color="#C4E8D8" />
                  <Text style={styles.streakText}>{toPersianDigits(streak)} روز پیاپی</Text>
                </View>
              ) : null}
            </View>
          </LinearGradient>

          <View style={styles.quickSection}>
            <HomeSectionTitle title="میان‌برهای تو" />
            <View style={styles.quickGrid}>
              <HomeQuickAction
                icon={Blocks}
                iconColor={HomeColors.accent}
                backgroundColor={HomeColors.accentSoft}
                title="جمله‌سازی"
                description="یک معنا در چند صورت: خبری، پرسشی، امری، تعجبی و نردبان ادب"
                accessibilityLabel="باز کردن جمله‌سازی انگلیسی"
                accessibilityHint="تمرین چرخش نوع جمله، قالب‌سازی و پنج پلهٔ ادب؛ جدا از مرحله‌های درس"
                onPress={() => router.push('/lang/sentences' as never)}
              />
              <HomeQuickAction icon={Flame} iconColor="#D97706" backgroundColor="#FEF3C7" title="آزمون و مسیر تکمیلی" description="مرور کامل هر سطح، آزمون و تمرین روزانه" onPress={() => router.push('/learn/en/studio' as never)} />
              <HomeQuickAction icon={RefreshCw} iconColor={HomeColors.sage} backgroundColor={HomeColors.sageSoft} title="مرور جمله‌ها" description="کارت‌های زمان‌بندی‌شدهٔ تو" onPress={() => router.push('/review' as never)} />
              <HomeQuickAction
                            icon={Sparkles}
                            iconColor={HomeColors.accent}
                            backgroundColor={HomeColors.accentSoft}
                            title="واژه‌های شاخص"
                            description="تمرین واژه‌ها با بلدم/نیاز به مرور، و فهرست کامل هر درس"
                            accessibilityLabel="باز کردن واژه‌های شاخص انگلیسی"
                            onPress={() => router.push('/learn/en/vocabulary' as never)}
                          />
              <HomeQuickAction
                            icon={Volume2}
                            iconColor={HomeColors.accent}
                            backgroundColor={HomeColors.accentSoft}
                            title="کارگاه تلفظ انگلیسی"
                            description="صداها، تکیه و آهنگ جمله"
                            accessibilityLabel="باز کردن کارگاه تلفظ انگلیسی"
                            accessibilityHint="تمرین صداهای انگلیسی، تکیه و آهنگ جمله؛ بدون ضبط میکروفن"
                            onPress={() => router.push('/learn/en/pronunciation' as never)}
                          />
              <HomeQuickAction
                            icon={Podcast}
                            iconColor={HomeColors.accent}
                            backgroundColor={HomeColors.accentSoft}
                            title="پادکست انگلیسی"
                            description="هر درس یک اپیزود"
                            accessibilityLabel="باز کردن پادکست انگلیسی"
                            accessibilityHint="هر درس یک اپیزود شنیداری با متن و ترجمهٔ هم‌زمان"
                            onPress={() => router.push('/lang/podcast' as never)}
                          />
              <HomeQuickAction
                            icon={MessageCircle}
                            iconColor={HomeColors.accent}
                            backgroundColor={HomeColors.accentSoft}
                            title="کتابخانهٔ درس‌های انگلیسی"
                            description="سطح و درس انگلیسی را انتخاب کن"
                            accessibilityLabel="باز کردن کتابخانهٔ درس‌های انگلیسی"
                            onPress={() => router.push('/lang/library' as never)}
                          />
              <HomeQuickAction
                            icon={MessagesSquare}
                            iconColor={HomeColors.sage}
                            backgroundColor={HomeColors.sageSoft}
                            title="گفت‌وگوهای پایان درس"
                            description="هر درس یک گفت‌وگو؛ با تکمیل درس باز می‌شود"
                            accessibilityLabel="باز کردن گفت‌وگوهای پایان درس‌های انگلیسی"
                            accessibilityHint="گفت‌وگوی هر درس؛ فقط درس‌های تکمیل‌شده باز می‌شوند"
                            onPress={() => router.push('/lang/dialogues' as never)}
                          />
              <HomeQuickAction
                            icon={ClipboardCheck}
                            iconColor="#D97706"
                            backgroundColor="#FEF3C7"
                            title="سنجش واقعی"
                            description="ارزیابی کامل هر درس؛ بهترین نتیجه و تعداد تلاش"
                            accessibilityLabel="باز کردن سنجش واقعی درس‌های انگلیسی"
                            accessibilityHint="سنجش کامل هر درس تکمیل‌شده؛ بهترین نتیجه و تعداد تلاش ذخیره می‌شود"
                            onPress={() => router.push('/lang/assessments' as never)}
                          />
              <HomeQuickAction icon={Download} iconColor={HomeColors.sage} backgroundColor={HomeColors.sageSoft} title="پشتیبان پیشرفت" description="ذخیره و بازیابی پیشرفت" accessibilityLabel="پشتیبان‌گیری محلی از پیشرفت انگلیسی" onPress={() => router.push('/lang/backup' as never)} />
              <HomeQuickAction iconNode={<ProfileIcon size={34} />} backgroundColor="transparent" title="پروفایل و تنظیمات" description="حساب، پیشرفت و تنظیمات برنامه" accessibilityLabel="پروفایل و تنظیمات" onPress={() => router.push('/profile' as never)} />
            </View>
          </View>

          <HomeNoteCard text="هر روز، یک قدم کوچک." />
        </View>
      </ScrollView>
      <AppBottomNav />
    </View>
  );
}
