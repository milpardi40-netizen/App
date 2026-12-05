import { Redirect } from 'expo-router';
import { lazy, Suspense } from 'react';
import ScreenLoading from '@/components/ScreenLoading';
import { isLanguageEnabled } from '@/lib/features';

/** «آزمون و مسیر تکمیلی» عراقی — آزمون پایان سطح و تمرین روزانهٔ هر سطح، از جمله‌های همین دوره. */
const IraqiLevelStudio = lazy(() => import('@/components/LevelStudioRoutes').then(module => ({ default: module.IraqiLevelStudio })));

export default function IraqiStudioRoute() {
  if (!isLanguageEnabled('iq')) return <Redirect href={'/languages' as never} />;
  return <Suspense fallback={<ScreenLoading />}><IraqiLevelStudio /></Suspense>;
}