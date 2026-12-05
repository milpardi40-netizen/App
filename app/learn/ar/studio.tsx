import { Redirect } from 'expo-router';
import { lazy, Suspense } from 'react';
import ScreenLoading from '@/components/ScreenLoading';
import { isLanguageEnabled } from '@/lib/features';

/** «آزمون و مسیر تکمیلی» عربی — آزمون پایان سطح و تمرین روزانهٔ هر سطح، از جمله‌های همین دوره. */
const ArabicLevelStudio = lazy(() => import('@/components/LevelStudioRoutes').then(module => ({ default: module.ArabicLevelStudio })));

export default function ArabicStudioRoute() {
  if (!isLanguageEnabled('ar')) return <Redirect href={'/languages' as never} />;
  return <Suspense fallback={<ScreenLoading />}><ArabicLevelStudio /></Suspense>;
}