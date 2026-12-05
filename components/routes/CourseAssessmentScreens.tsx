import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState, type ComponentType } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Lock } from 'lucide-react-native';
import { LocalizedText as Text } from '@/components/LocalizedText';
import LessonDialogueLibrary from '@/components/LessonDialogueLibrary';
import LessonRealAssessmentLibrary from '@/components/LessonRealAssessmentLibrary';
import LessonRealAssessment, { type RealAssessmentSpeak } from '@/components/LessonRealAssessment';
import { PageNavigation } from '@/components/PageNavigation';
import { EnglishPalette as Palette } from '@/components/EnglishSupplementTask';
import { TurkishBottomNav } from '@/components/TurkishBottomNav';
import { StarterBottomNav } from '@/components/StarterBottomNav';
import { Radius, Spacing, Typography } from '@/lib/theme';
import { isLanguageEnabled } from '@/lib/features';
import { narrationRate } from '@/lib/narration';
import { playTurkishSpeech } from '@/lib/turkishSpeech';
import { playStarterSpeech } from '@/lib/starterSpeech';
import { TURKISH_LESSONS, TURKISH_LEVELS, turkishProgress } from '@/lib/languages/turkish';
import { NEW_COURSES, type StarterCourse } from '@/lib/languages/newCourses';
import type { LearningLesson } from '@/lib/languages/types';
import {
  buildRealAssessment,
  buildRemedialQuestion,
  type NormalizedAssessmentLesson,
  type RealAssessmentFocus,
  type RealAssessmentLanguage,
} from '@/lib/realAssessment';

/**
 * «گفت‌وگوهای پایان درس» و «سنجش واقعی» برای ترکی، آلمانی، فرانسوی و اسپانیایی.
 *
 * Every question, dialogue and distractor is generated from the course's own lessons —
 * the same generic players the English/Russian/Arabic/Iraqi routes already use. Nothing
 * here writes to lesson content; only the local assessment record is stored.
 */

/** Languages served by this module. Russian/Arabic/Iraqi keep their own hand-written routes. */
export type CourseAssessmentLanguage = 'tr' | 'de' | 'fr' | 'es';
export const COURSE_ASSESSMENT_LANGUAGES: readonly CourseAssessmentLanguage[] = ['tr', 'de', 'fr', 'es'];
export const isCourseAssessmentLanguage = (value: unknown): value is CourseAssessmentLanguage =>
  typeof value === 'string' && (COURSE_ASSESSMENT_LANGUAGES as readonly string[]).includes(value);

type CourseWiring = {
  id: CourseAssessmentLanguage;
  nameFa: string;
  levels: readonly { id: number; title: string; cefr: string; color?: string }[];
  lessons: readonly LearningLesson[];
  readCompleted: () => Promise<readonly string[]>;
  addSentenceToReview: (sentenceId: string, lessonId: string) => Promise<unknown>;
  BottomNav: ComponentType;
  home: string;
  speak: RealAssessmentSpeak;
};

const TURKISH_NORMAL_SPEECH_RATE = 0.85;

function wiringFor(language: CourseAssessmentLanguage): CourseWiring {
  if (language === 'tr') {
    return {
      id: 'tr',
      nameFa: 'ترکی',
      levels: TURKISH_LEVELS.map(level => ({ id: level.id, title: level.title, cefr: level.cefr, color: level.color })),
      lessons: TURKISH_LESSONS,
      readCompleted: async () => (await turkishProgress.getCourseProgress()).completedLessonIds,
      addSentenceToReview: (sentenceId, lessonId) => turkishProgress.addSentenceToReview(sentenceId, lessonId),
      BottomNav: TurkishBottomNav,
      home: '/learn/tr',
      speak: (text, slow, onDone) => { void playTurkishSpeech(text, slow ? 0.5 : TURKISH_NORMAL_SPEECH_RATE, onDone, onDone); },
    };
  }
  const course: StarterCourse = NEW_COURSES[language];
  return {
    id: language,
    nameFa: course.name,
    levels: course.levels.map(level => ({ id: level.id, title: level.title, cefr: level.cefr, color: level.color })),
    lessons: course.lessons,
    readCompleted: async () => (await course.progress.getCourseProgress()).completedLessonIds,
    addSentenceToReview: (sentenceId, lessonId) => course.progress.addSentenceToReview(sentenceId, lessonId),
    BottomNav: () => <StarterBottomNav course={course} />,
    home: course.home,
    speak: (text, slow, onDone) => { playStarterSpeech(course.locale, text, narrationRate(course.locale, slow ? 'slow' : 'normal'), onDone, undefined, onDone); },
  };
}

/** Lesson order inside a level follows the authored order, exactly as the library lists it. */
const listedLessons = (lessons: readonly LearningLesson[]) =>
  lessons.map(lesson => ({ id: lesson.id, title: lesson.title, levelId: (lesson as LearningLesson & { levelId: number }).levelId }));

export function CourseDialoguesScreen() {
  const { language } = useLocalSearchParams<{ language: string }>();
  if (!isCourseAssessmentLanguage(language) || !isLanguageEnabled(language)) return <Redirect href={'/languages' as never} />;
  const course = wiringFor(language);
  return (
    <LessonDialogueLibrary
      language={language}
      courseNameFa={course.nameFa}
      levels={course.levels}
      lessons={listedLessons(course.lessons)}
      readCompleted={course.readCompleted}
      BottomNav={course.BottomNav}
      backFallback={course.home}
      assessmentPath={`${course.home}/assessment`}
    />
  );
}

export function CourseAssessmentsScreen() {
  const { language } = useLocalSearchParams<{ language: string }>();
  if (!isCourseAssessmentLanguage(language) || !isLanguageEnabled(language)) return <Redirect href={'/languages' as never} />;
  const course = wiringFor(language);
  return (
    <LessonRealAssessmentLibrary
      language={language}
      courseNameFa={course.nameFa}
      levels={course.levels}
      lessons={listedLessons(course.lessons)}
      readCompleted={course.readCompleted}
      BottomNav={course.BottomNav}
      backFallback={course.home}
      assessmentPath={`${course.home}/assessment`}
    />
  );
}

/** Course-wide distractor pools, built once per language from that language's own lessons. */
const pools = new Map<CourseAssessmentLanguage, { sentences: Array<{ text: string; fa: string }>; vocabulary: Array<{ word: string; meaning: string }> }>();
function poolFor(language: CourseAssessmentLanguage, lessons: readonly LearningLesson[]) {
  const cached = pools.get(language);
  if (cached) return cached;
  const built = {
    sentences: lessons.flatMap(lesson => lesson.sentences.map(sentence => ({ text: sentence.text, fa: sentence.fa }))),
    vocabulary: lessons.flatMap(lesson => lesson.sentences.flatMap(sentence => sentence.vocabulary)),
  };
  pools.set(language, built);
  return built;
}

function normalize(language: CourseAssessmentLanguage, lesson: LearningLesson, lessons: readonly LearningLesson[]): NormalizedAssessmentLesson {
  const pool = poolFor(language, lessons);
  return {
    id: lesson.id,
    language: language as RealAssessmentLanguage,
    sentences: lesson.sentences.map(sentence => ({
      id: sentence.id,
      text: sentence.text,
      fa: sentence.fa,
      vocabulary: sentence.vocabulary.map(entry => ({ word: entry.word, meaning: entry.meaning })),
    })),
    dialogue: lesson.dialogue.map(line => ({ text: line.text, fa: line.fa })),
    poolSentences: pool.sentences,
    poolVocabulary: pool.vocabulary,
  };
}

export function CourseAssessmentScreen() {
  const { language, lessonId } = useLocalSearchParams<{ language: string; lessonId?: string }>();
  const router = useRouter();
  const [gate, setGate] = useState<'checking' | 'open' | 'locked'>('checking');
  const known = isCourseAssessmentLanguage(language) && isLanguageEnabled(language);
  const course = useMemo(() => (known ? wiringFor(language) : null), [known, language]);
  const lesson = useMemo(() => course?.lessons.find(item => item.id === lessonId), [course, lessonId]);
  const backFallback = course ? `${course.home}/assessments` : '/languages';

  useEffect(() => {
    if (!course || !isLanguageEnabled(course.id)) return;
    if (!lesson) { setGate('locked'); return; }
    let alive = true;
    course.readCompleted()
      .then(ids => { if (alive) setGate(ids.includes(lesson.id) ? 'open' : 'locked'); })
      .catch(() => { if (alive) setGate('locked'); });
    return () => { alive = false; };
  }, [course, lesson]);

  const normalized = useMemo(() => (course && lesson ? normalize(course.id, lesson, course.lessons) : null), [course, lesson]);
  const buildQuestions = useCallback((seed: number) => (normalized ? buildRealAssessment(normalized, seed) : []), [normalized]);
  const buildRemedial = useCallback((missed: ReadonlyArray<RealAssessmentFocus | undefined>) => (normalized ? buildRemedialQuestion(normalized, Math.floor(Math.random() * 2147483647), missed) : null), [normalized]);
  const addMissedToReview = useCallback(async (sentenceIds: string[], targetLessonId: string) => {
    if (!course) return 0;
    for (const id of sentenceIds) { try { await course.addSentenceToReview(id, targetLessonId); } catch { /* review deck is best-effort */ } }
    return sentenceIds.length;
  }, [course]);
  const onSpeak: RealAssessmentSpeak = useCallback((text, slow, onDone) => { course?.speak(text, slow, onDone); }, [course]);

  if (!course || !isLanguageEnabled(course.id)) return <Redirect href={'/languages' as never} />;

  if (gate === 'checking') {
    return (
      <View style={styles.root}>
        <PageNavigation backFallback={backFallback} />
        <View style={styles.center}><ActivityIndicator size="large" color={Palette.primary} /></View>
      </View>
    );
  }

  if (!lesson || gate === 'locked') {
    return (
      <View style={styles.root}>
        <PageNavigation backFallback={backFallback} />
        <View style={styles.lockedCard}>
          <Lock size={26} color={Palette.muted} />
          <Text style={styles.lockedTitle}>سنجش واقعی این درس هنوز قفل است</Text>
          <Text style={styles.lockedText}>سنجش هر درس، فقط بعد از کامل‌کردن همان درس باز می‌شود. درس را تا پایان برو و بعد دوباره سر بزن.</Text>
          <Text style={styles.lockedAction} onPress={() => router.replace(backFallback as never)}>بازگشت به فهرست درس‌ها</Text>
        </View>
      </View>
    );
  }

  return (
    <LessonRealAssessment
      language={course.id}
      lessonId={lesson.id}
      lessonTitle={lesson.title}
      situation={lesson.situation}
      buildQuestions={buildQuestions}
      buildRemedial={buildRemedial}
      onSpeak={onSpeak}
      backFallback={backFallback}
      addMissedToReview={addMissedToReview}
      levelLabel={course.levels.find(item => item.id === (lesson as LearningLesson & { levelId: number }).levelId)?.cefr}
    />
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Palette.canvas },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  lockedCard: { margin: Spacing.lg, borderRadius: Radius.lg, borderWidth: 1, borderColor: Palette.border, backgroundColor: Palette.surface, padding: Spacing.lg, gap: 10, alignItems: 'center' },
  lockedTitle: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.md, color: Palette.ink, textAlign: 'center', writingDirection: 'rtl' },
  lockedText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, color: Palette.text, textAlign: 'center', writingDirection: 'rtl', lineHeight: 22 },
  lockedAction: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, color: Palette.primary, padding: Spacing.sm },
});