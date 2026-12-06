import { CourseAssessmentScreen } from '@/components/routes/CourseAssessmentScreens';
import { STATIC_ROUTE_LANGUAGES } from '@/lib/languages/registry';

/** «سنجش واقعی» برای یک درس؛ فقط برای درس‌های تکمیل‌شده باز می‌شود. */
export default CourseAssessmentScreen;

export function generateStaticParams() {
  return STATIC_ROUTE_LANGUAGES.map(language => ({ language }));
}