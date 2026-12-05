import { CourseDialoguesScreen } from '@/components/routes/CourseAssessmentScreens';
import { STATIC_ROUTE_LANGUAGES } from '@/lib/languages/registry';

/** «گفت‌وگوهای پایان درس» — ترکی/آلمانی/فرانسوی/اسپانیایی؛ روسی، عربی و عراقی صفحهٔ اختصاصی خودشان را دارند. */
export default CourseDialoguesScreen;

export function generateStaticParams() {
  return STATIC_ROUTE_LANGUAGES.map(language => ({ language }));
}