import { lazy, Suspense } from 'react';
import ScreenLoading from '@/components/ScreenLoading';

const IraqiHomeScreen = lazy(() => import('@/components/iraqi/IraqiHomeScreen'));

export default function IraqiHomeRoute() {
  return (
    <Suspense fallback={<ScreenLoading />}>
      <IraqiHomeScreen />
    </Suspense>
  );
}
