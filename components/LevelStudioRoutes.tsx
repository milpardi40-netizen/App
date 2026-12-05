import { useMemo } from 'react';
import LanguageLevelStudio, { type LevelStudioConfig } from '@/components/LanguageLevelStudio';
import { RussianBottomNav } from '@/components/RussianBottomNav';
import { TurkishBottomNav } from '@/components/TurkishBottomNav';
import { StarterBottomNav } from '@/components/StarterBottomNav';
import { RUSSIAN_LESSONS, RUSSIAN_LEVELS, russianProgress } from '@/lib/languages/russian';
import { TURKISH_LESSONS, TURKISH_LEVELS, turkishProgress } from '@/lib/languages/turkish';
import type { StarterCourse } from '@/lib/languages/newCourses';
import { playRussianSpeech, stopRussianSpeech } from '@/lib/russianSpeech';
import { playTurkishSpeech, stopTurkishSpeech } from '@/lib/turkishSpeech';
import { playStarterSpeech, stopStarterSpeech } from '@/lib/starterSpeech';
import { AppBottomNav } from '@/components/AppBottomNav';
import { COURSE_LEVELS, ENGLISH_LEARNER_LESSONS as SENTENCE_LESSONS } from '@/lib/courseContent';
import { getCourseProgress, setCurrentLesson as setEnglishCurrentLesson } from '@/lib/courseProgress';
import PlacementTest, { type PlacementConfig } from '@/components/PlacementTest';
import { playResponsiveSpeech, stopResponsiveSpeech } from '@/lib/responsiveSpeech';
import { narrationRate } from '@/lib/narration';
import { ARABIC_LESSONS, ARABIC_LEVELS } from '@/lib/arabic/content';
import { getArabicProgress } from '@/lib/arabic/progress';
import { playArabicSpeech, stopArabicSpeech } from '@/lib/arabic/speech';
import { ArabicBottomNav } from '@/components/arabic/ArabicBottomNav';
import { IRAQI_LESSONS, IRAQI_LEVELS } from '@/lib/iraqi/content';
import { getIraqiProgress } from '@/lib/iraqi/progress';
import { playIraqiSpeech, stopIraqiSpeech } from '@/lib/iraqi/speech';
import { IraqiBottomNav } from '@/components/iraqi/IraqiBottomNav';

/** Per-course wiring for the shared end-of-level exam + daily supplement screen. */
const RUSSIAN: LevelStudioConfig = {
  courseId: 'ru', nameFa: 'روسی', levels: RUSSIAN_LEVELS, lessons: RUSSIAN_LESSONS, progress: russianProgress,
  speak: text => { void playRussianSpeech(text, narrationRate('ru-RU', 'listen'), () => undefined); }, stopSpeech: () => { void stopRussianSpeech(); }, BottomNav: RussianBottomNav,
  lessonHref: id => `/learn/ru/lesson?id=${encodeURIComponent(id)}`,
};
const TURKISH: LevelStudioConfig = {
  courseId: 'tr', nameFa: 'ترکی', levels: TURKISH_LEVELS, lessons: TURKISH_LESSONS, progress: turkishProgress,
  speak: text => { void playTurkishSpeech(text, narrationRate('tr-TR', 'listen'), () => undefined); }, stopSpeech: () => { void stopTurkishSpeech(); }, BottomNav: TurkishBottomNav,
  lessonHref: id => `/learn/tr/lesson?id=${encodeURIComponent(id)}`,
};

/** English sentences use `en` instead of `text`; adapt once so the shared studio can read them. */
const ENGLISH_LESSONS = SENTENCE_LESSONS.map(lesson => ({ id: lesson.id, title: lesson.title, levelId: lesson.levelId, sentences: lesson.sentences.map(sentence => ({ id: sentence.id, text: sentence.en, fa: sentence.fa, pronunciation: sentence.pronunciation, vocabulary: sentence.vocabulary })) }));
const ENGLISH: LevelStudioConfig = {
  courseId: 'en', nameFa: 'انگلیسی', levels: COURSE_LEVELS, lessons: ENGLISH_LESSONS, progress: { getCourseProgress },
  speak: text => { playResponsiveSpeech({ text, locale: 'en-US', onError: () => undefined }); }, stopSpeech: () => { stopResponsiveSpeech(); }, BottomNav: AppBottomNav,
  lessonHref: id => `/course/lesson?id=${encodeURIComponent(id)}`,
};

/** Arabic/Iraqi sentences use `ar`; adapt once so the shared studio reads the same shape as every other course. */
const ARABIC_STUDIO_LESSONS = [...ARABIC_LESSONS].sort((a, b) => a.levelId - b.levelId || a.order - b.order)
  .map(lesson => ({ id: lesson.id, title: lesson.title, levelId: lesson.levelId, sentences: lesson.sentences.map(sentence => ({ id: sentence.id, text: sentence.ar, fa: sentence.fa, pronunciation: sentence.pronunciation ?? '', vocabulary: sentence.vocabulary })) }));
const IRAQI_STUDIO_LESSONS = [...IRAQI_LESSONS].sort((a, b) => a.levelId - b.levelId || a.order - b.order)
  .map(lesson => ({ id: lesson.id, title: lesson.title, levelId: lesson.levelId, sentences: lesson.sentences.map(sentence => ({ id: sentence.id, text: sentence.ar, fa: sentence.fa, pronunciation: sentence.pronunciation ?? '', vocabulary: sentence.vocabulary })) }));
const ARABIC_STUDIO: LevelStudioConfig = {
  courseId: 'ar', nameFa: 'عربی', levels: ARABIC_LEVELS.map(level => ({ id: level.id, title: level.title, cefr: level.cefr })),
  lessons: ARABIC_STUDIO_LESSONS, progress: { getCourseProgress: getArabicProgress },
  speak: text => { playArabicSpeech(text, { rate: narrationRate('ar-AE', 'listen'), onError: () => undefined }); }, stopSpeech: () => { stopArabicSpeech(); },
  BottomNav: ArabicBottomNav, lessonHref: id => `/learn/ar/lesson?id=${encodeURIComponent(id)}`,
};
const IRAQI_STUDIO: LevelStudioConfig = {
  courseId: 'iq', nameFa: 'عراقی', levels: IRAQI_LEVELS.map(level => ({ id: level.id, title: level.title, cefr: level.cefr })),
  lessons: IRAQI_STUDIO_LESSONS, progress: { getCourseProgress: getIraqiProgress },
  speak: text => { playIraqiSpeech(text, { rate: narrationRate('ar-IQ', 'listen'), onError: () => undefined }); }, stopSpeech: () => { stopIraqiSpeech(); },
  BottomNav: IraqiBottomNav, lessonHref: id => `/learn/iq/lesson?id=${encodeURIComponent(id)}`,
};

export function ArabicLevelStudio() { return <LanguageLevelStudio config={ARABIC_STUDIO} />; }
export function IraqiLevelStudio() { return <LanguageLevelStudio config={IRAQI_STUDIO} />; }
export function EnglishLevelStudio() { return <LanguageLevelStudio config={ENGLISH} />; }
export function RussianLevelStudio() { return <LanguageLevelStudio config={RUSSIAN} />; }
export function TurkishLevelStudio() { return <LanguageLevelStudio config={TURKISH} />; }
export function StarterLevelStudio({ course }: { course: StarterCourse }) {
  const config = useMemo<LevelStudioConfig>(() => ({
    courseId: course.id, nameFa: course.name, levels: course.levels, lessons: course.lessons, progress: course.progress,
    speak: text => { void playStarterSpeech(course.locale, text, narrationRate(course.locale, 'listen'), () => undefined); }, stopSpeech: () => { void stopStarterSpeech(); },
    BottomNav: () => <StarterBottomNav course={course} />,
    lessonHref: id => `${course.home}/lesson?id=${encodeURIComponent(id)}`,
  }), [course]);
  return <LanguageLevelStudio config={config} />;
}

/** Entry placement test, same wiring plus the course's "set current lesson" and home route. */
export function EnglishPlacement() { return <PlacementTest config={{ ...ENGLISH, setCurrentLesson: setEnglishCurrentLesson, homeHref: '/lang' }} />; }
export function RussianPlacement() { return <PlacementTest config={{ ...RUSSIAN, setCurrentLesson: russianProgress.setCurrentLesson, homeHref: '/learn/ru' }} />; }
export function TurkishPlacement() { return <PlacementTest config={{ ...TURKISH, setCurrentLesson: turkishProgress.setCurrentLesson, homeHref: '/learn/tr' }} />; }
export function StarterPlacement({ course }: { course: StarterCourse }) {
  const config = useMemo<PlacementConfig>(() => ({
    courseId: course.id, nameFa: course.name, levels: course.levels, lessons: course.lessons, progress: course.progress,
    speak: text => { void playStarterSpeech(course.locale, text, narrationRate(course.locale, 'listen'), () => undefined); }, stopSpeech: () => { void stopStarterSpeech(); },
    BottomNav: () => <StarterBottomNav course={course} />, setCurrentLesson: course.progress.setCurrentLesson, homeHref: `/learn/${course.id}`,
  }), [course]);
  return <PlacementTest config={config} />;
}
