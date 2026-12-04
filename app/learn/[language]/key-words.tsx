import { Redirect, useLocalSearchParams } from 'expo-router';
import { isLanguageId } from '@/lib/languages/registry';

/**
 * The old «واژه‌های شاخص» route now redirects to the single unified vocabulary page. Russian and
 * Iraqi used to keep a separate dictionary here and a word lab at `/vocabulary`; both are now one
 * page at `/vocabulary`, so every legacy link lands on the same destination.
 */
export default function KeyWordsRoute() {
  const { language } = useLocalSearchParams<{ language: string }>();
  if (!isLanguageId(language)) return <Redirect href={'/languages' as never} />;
  return <Redirect href={`/learn/${language}/vocabulary` as never} />;
}
