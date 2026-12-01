import { lazy, Suspense } from 'react';
import ScreenLoading from '@/components/ScreenLoading';

const IraqiPronunciationScreen = lazy(() => import('@/components/iraqi/IraqiPronunciationScreen'));

export default function IraqiPronunciationRoute() {
  return (
    <Suspense fallback={<ScreenLoading />}>
      <IraqiPronunciationScreen />
    </Suspense>
  );
}
