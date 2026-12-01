import { lazy, Suspense } from 'react';
import ScreenLoading from '@/components/ScreenLoading';

const IraqiReviewScreen = lazy(() => import('@/components/iraqi/IraqiReviewScreen'));

export default function IraqiReviewRoute() {
  return (
    <Suspense fallback={<ScreenLoading />}>
      <IraqiReviewScreen />
    </Suspense>
  );
}
