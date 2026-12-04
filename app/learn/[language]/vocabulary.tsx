import { Redirect, useLocalSearchParams } from 'expo-router';
import { Suspense, lazy } from 'react';
import ScreenLoading from '@/components/ScreenLoading';
import { isLanguageId } from '@/lib/languages/registry';

/**
 * «واژه‌های شاخص» — the single vocabulary destination for the courses served by this dynamic route
 * (English, German, French, Spanish, Turkish). Russian/Arabic/Iraqi have their own static route files
 * that render the same screen. The screen and each language's lesson graph load on demand, so opening
 * a course never pays for a page the learner has not asked for.
 */
const KeyWordsUnifiedScreen = lazy(() =>
  import('@/components/KeyWordsUnifiedScreen').then(module => ({ default: module.KeyWordsUnifiedScreen })),
);

export default function LanguageVocabularyRoute() {
  const { language } = useLocalSearchParams<{ language: string }>();
  if (!isLanguageId(language)) return <Redirect href={'/languages' as never} />;
  return (
    <Suspense fallback={<ScreenLoading />}>
      <KeyWordsUnifiedScreen language={language} />
    </Suspense>
  );
}
