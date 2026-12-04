import { Redirect } from 'expo-router';
import { Suspense, lazy } from 'react';
import ScreenLoading from '@/components/ScreenLoading';
import { FEATURES } from '@/lib/features';

/** «واژه‌های شاخص» for Russian — the unified vocabulary page (replaces the old word lab). */
const KeyWordsUnifiedScreen = lazy(() =>
  import('@/components/KeyWordsUnifiedScreen').then(module => ({ default: module.KeyWordsUnifiedScreen })),
);

export default function RussianVocabularyRoute() {
  if (!FEATURES.russianCourse) return <Redirect href={'/languages' as never} />;
  return (
    <Suspense fallback={<ScreenLoading />}>
      <KeyWordsUnifiedScreen language="ru" />
    </Suspense>
  );
}
