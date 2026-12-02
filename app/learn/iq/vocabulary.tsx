import { lazy, Suspense } from 'react';
import ScreenLoading from '@/components/ScreenLoading';

const IraqiVocabularyScreen = lazy(() => import('@/components/iraqi/IraqiVocabularyScreen'));

export default function IraqiVocabularyRoute() {
  return (
    <Suspense fallback={<ScreenLoading />}>
      <IraqiVocabularyScreen />
    </Suspense>
  );
}
