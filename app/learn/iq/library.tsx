import { lazy, Suspense } from 'react';
import ScreenLoading from '@/components/ScreenLoading';

const IraqiLibraryScreen = lazy(() => import('@/components/iraqi/IraqiLibraryScreen'));

export default function IraqiLibraryRoute() {
  return (
    <Suspense fallback={<ScreenLoading />}>
      <IraqiLibraryScreen />
    </Suspense>
  );
}
