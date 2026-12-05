import { Redirect, useLocalSearchParams } from 'expo-router';
import { Suspense, lazy } from 'react';
import ScreenLoading from '@/components/ScreenLoading';
import { isLanguageId } from '@/lib/languages/registry';

/**
 * «واژه‌های شاخص» — the vocabulary destination for English, German, French, Spanish and Turkish.
 *
 * Russian, Arabic and Iraqi no longer have a vocabulary page at all (removed on request). Their
 * static route files are gone, so this dynamic route would otherwise catch `/learn/ru/vocabulary`
 * and bring the page back; the guard below sends those three languages to their own home instead.
 * The screen and each language's lesson graph load on demand, so opening a course never pays for a
 * page the learner has not asked for.
 */
const NO_VOCABULARY_PAGE: readonly string[] = ['ru', 'ar', 'iq'];
const KeyWordsUnifiedScreen = lazy(() =>
  import('@/components/KeyWordsUnifiedScreen').then(module => ({ default: module.KeyWordsUnifiedScreen })),
);

export default function LanguageVocabularyRoute() {
  const { language } = useLocalSearchParams<{ language: string }>();
  if (!isLanguageId(language)) return <Redirect href={'/languages' as never} />;
  if (NO_VOCABULARY_PAGE.includes(language)) return <Redirect href={`/learn/${language}` as never} />;
  return (
    <Suspense fallback={<ScreenLoading />}>
      <KeyWordsUnifiedScreen language={language} />
    </Suspense>
  );
}
