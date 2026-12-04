import { Suspense, lazy } from 'react';
import ScreenLoading from '@/components/ScreenLoading';

/** «واژه‌های شاخص» for Iraqi — the unified vocabulary page (replaces the old word lab + dictionary). */
const KeyWordsUnifiedScreen = lazy(() =>
  import('@/components/KeyWordsUnifiedScreen').then(module => ({ default: module.KeyWordsUnifiedScreen })),
);

export default function IraqiVocabularyRoute() {
  return (
    <Suspense fallback={<ScreenLoading />}>
      <KeyWordsUnifiedScreen language="iq" />
    </Suspense>
  );
}
