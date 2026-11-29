import type { LanguageDefinition } from './languages/types';
import { TRAVEL_LESSONS } from './russianTravel/content';

/** Learning sections, NOT new languages. Never change language/course storage IDs. */
export type LearningHomeEntry = LanguageDefinition & { entryId: string };
export function learningHomeEntries(languages: readonly LanguageDefinition[]): LearningHomeEntry[] {
  return languages.flatMap(language => {
    if (language.id !== 'ru') return [{ ...language, entryId: language.id }];
    return [
      { ...language, entryId: 'ru', name: 'روسی اصلی', nativeName: 'روسی اصلی' },
      { ...language, entryId: 'ru-travel', name: 'روسی در سفر', nativeName: 'روسی در سفر',
        home: '/learn/ru/travel', lessonsCount: TRAVEL_LESSONS.length,
        description: 'آموزش مستقل موقعیت‌های سفر؛ تمرین، مرجع و پیشرفت جداگانه' },
    ];
  });
}
