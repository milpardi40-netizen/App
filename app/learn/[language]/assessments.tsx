import { CourseAssessmentsScreen } from '@/components/routes/CourseAssessmentScreens';
import { STATIC_ROUTE_LANGUAGES } from '@/lib/languages/registry';

/** «سنجش واقعی درس‌ها» — فهرست کامل هر درس؛ فقط درس‌های تکمیل‌شده باز می‌شوند. */
export default CourseAssessmentsScreen;

export function generateStaticParams() {
  return STATIC_ROUTE_LANGUAGES.map(language => ({ language }));
}