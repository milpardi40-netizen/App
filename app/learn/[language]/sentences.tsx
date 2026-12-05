import SentenceLabRoute from '@/components/SentenceLabScreen';
import { STATIC_ROUTE_LANGUAGES } from '@/lib/languages/registry';

/** «جمله‌سازی» — ترکی/آلمانی/فرانسوی/اسپانیایی؛ انگلیسی، روسی، عربی و عراقی صفحهٔ اختصاصی خودشان را دارند. */
export default SentenceLabRoute;

export function generateStaticParams() {
  return STATIC_ROUTE_LANGUAGES.map(language => ({ language }));
}
