import { useLocalSearchParams } from 'expo-router';
import { lazy, Suspense } from 'react';
import ScreenLoading from '@/components/ScreenLoading';

const IraqiLessonScreen = lazy(() => import('@/components/iraqi/IraqiLessonScreen'));

export default function IraqiLessonRoute() {
  const { restartToken } = useLocalSearchParams<{ restartToken?: string }>();
  return (
    <Suspense fallback={<ScreenLoading />}>
      <IraqiLessonScreen key={restartToken ?? "resume"} />
    </Suspense>
  );
}
