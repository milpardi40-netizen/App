import { Redirect, useLocalSearchParams } from 'expo-router';
import { isLanguageId } from '@/lib/languages/registry';

/**
 * Legacy «واژه‌های شاخص» links redirect to the unified vocabulary page — for the five languages
 * that still have one. Russian, Arabic and Iraqi had their vocabulary page removed, so their old
 * links land on the course home instead of a page that no longer exists.
 */
const NO_VOCABULARY_PAGE: readonly string[] = ['ru', 'ar', 'iq'];
export default function KeyWordsRoute() {
  const { language } = useLocalSearchParams<{ language: string }>();
  if (!isLanguageId(language)) return <Redirect href={'/languages' as never} />;
  return <Redirect href={(NO_VOCABULARY_PAGE.includes(language) ? `/learn/${language}` : `/learn/${language}/vocabulary`) as never} />;
}
