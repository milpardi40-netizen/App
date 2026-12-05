import type { LanguageId } from '@/lib/languages/registry';
import { AppBottomNav } from './AppBottomNav';
import { RussianBottomNav } from './RussianBottomNav';
import { ArabicBottomNav } from './arabic/ArabicBottomNav';
import { IraqiBottomNav } from './iraqi/IraqiBottomNav';
import { TurkishBottomNav } from './TurkishBottomNav';
import { starterNavItems } from './StarterBottomNav';
import { LanguageBottomNav } from './LanguageBottomNav';

/**
 * The bottom navigation for the unified «واژه‌های شاخص» page, picked by language.
 *
 * The dedicated course navs are tiny item lists, so importing them here is cheap. The starter courses
 * (de/fr/es) reuse `starterNavItems` with their known home path — no need to import the heavy
 * `NEW_COURSES` lesson graph just to draw the bar (the page loads that graph on demand elsewhere).
 */
export function KeyWordsBottomNav({ language }: { language: LanguageId }) {
  switch (language) {
    case 'en':
      return <AppBottomNav />;
    case 'ru':
      return <RussianBottomNav />;
    case 'ar':
      return <ArabicBottomNav />;
    case 'iq':
      return <IraqiBottomNav />;
    case 'tr':
      return <TurkishBottomNav />;
    case 'de':
    case 'fr':
    case 'es': {
      const home = `/learn/${language}`;
      return <LanguageBottomNav rootPath={home} items={starterNavItems(language, home)} />;
    }
    default:
      return null;
  }
}
