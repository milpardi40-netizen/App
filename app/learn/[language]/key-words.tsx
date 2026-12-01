import { Redirect, useLocalSearchParams } from 'expo-router';
import { useMemo, useCallback } from 'react';
import { KeyWordsScreen } from '@/components/KeyWordsScreen';
import { LearningHomeColors } from '@/components/LearningHomeStyles';
import { buildKeyWordsCourse, type KeyWordsCourse } from '@/lib/keyWords';
import { RUSSIAN_PRE_A1_LESSONS, RUSSIAN_PRE_A1_SUBTITLES } from '@/lib/languages/russianPreA1';
import { IRAQI_PRE_A1_LESSONS } from '@/lib/iraqi/preA1';
import { stripIraqiDiacritics } from '@/lib/iraqi/text';
import { IRAQI_LEVELS } from '@/lib/iraqi/content';
import { playRussianSpeech } from '@/lib/russianSpeech';
import { playIraqiSpeech } from '@/lib/iraqi/speech';
import { RussianBottomNav } from '@/components/RussianBottomNav';
import { IraqiBottomNav } from '@/components/iraqi/IraqiBottomNav';

/**
 * «واژه‌های شاخص» — Pre-A1 comparison page (scope: Russian Pre-A1 and Iraqi Arabic Pre-A1).
 * The word lists are derived from the shipped lessons, so the per-lesson counts a learner
 * sees here are exactly the unique vocabulary that lesson actually taught.
 */
export default function KeyWordsRoute() {
  const { language } = useLocalSearchParams<{ language: string }>();

  const course = useMemo<KeyWordsCourse | null>(() => {
    if (language === 'ru') {
      return buildKeyWordsCourse('ru', RUSSIAN_PRE_A1_LESSONS.map(lesson => ({
        id: lesson.id,
        title: lesson.title,
        situation: RUSSIAN_PRE_A1_SUBTITLES[lesson.id] ?? lesson.situation,
        sentences: lesson.sentences.map(sentence => ({ text: sentence.text, fa: sentence.fa, vocabulary: sentence.vocabulary })),
      })), 'روسی');
    }
    if (language === 'iq') {
      const ordered = [...IRAQI_PRE_A1_LESSONS].sort((a, b) => a.order - b.order);
      return buildKeyWordsCourse('iq', ordered.map(lesson => ({
        id: lesson.id,
        title: lesson.title,
        situation: lesson.subtitle ?? lesson.situation,
        sentences: lesson.sentences.map(sentence => ({ text: sentence.ar, fa: sentence.fa, vocabulary: sentence.vocabulary })),
      })), 'عربی عراقی', w => stripIraqiDiacritics(w).trim().toLowerCase());
    }
    return null;
  }, [language]);

  const onSpeakWord = useCallback(
    (word: string) => {
      if (language === 'ru') playRussianSpeech(word, 1);
      else if (language === 'iq') playIraqiSpeech(word, { rate: 0.95 });
    },
    [language],
  );
  const onSpeakExample = useCallback(
    (sentence: string) => {
      if (language === 'ru') playRussianSpeech(sentence, 0.85);
      else if (language === 'iq') playIraqiSpeech(sentence, { rate: 0.9 });
    },
    [language],
  );

  if (language !== 'ru' && language !== 'iq') return <Redirect href={'/languages' as never} />;
  if (!course) return <Redirect href={'/languages' as never} />;

  const preA1Accent = language === 'ru' ? LearningHomeColors.accent : IRAQI_LEVELS[0].accent;
  const preA1AccentSoft = language === 'ru' ? LearningHomeColors.accentSoft : IRAQI_LEVELS[0].accentSoft;

  return (
    <KeyWordsScreen
      course={course}
      accent={preA1Accent}
      accentSoft={preA1AccentSoft}
      onSpeakWord={onSpeakWord}
      onSpeakExample={onSpeakExample}
      lessonHref={lessonId => (language === 'ru' ? `/learn/ru/lesson?id=${encodeURIComponent(lessonId)}` : `/learn/iq/lesson?id=${encodeURIComponent(lessonId)}`)}
      bottomNav={language === 'ru' ? <RussianBottomNav /> : <IraqiBottomNav />}
    />
  );
}
