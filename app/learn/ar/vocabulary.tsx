import { Suspense, lazy } from 'react';
import ScreenLoading from '@/components/ScreenLoading';

/** «واژه‌های شاخص» for Arabic — the unified vocabulary page (replaces the old word lab). */
const KeyWordsUnifiedScreen = lazy(() =>
  import('@/components/KeyWordsUnifiedScreen').then(module => ({ default: module.KeyWordsUnifiedScreen })),
);

export default function ArabicVocabularyRoute() {
  return (
    <Suspense fallback={<ScreenLoading />}>
      <KeyWordsUnifiedScreen language="ar" />
    </Suspense>
  );
}
