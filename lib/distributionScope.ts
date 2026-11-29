import { LANGUAGE_IDS } from './languages/registry';

/** Native distribution boundary with no React/Expo dependency. Safe in storage
 * and pure course services as well as in the build-verification harness. */
export const IS_MANAGER_DISTRIBUTION = process.env.MILO_ADMIN_APP === 'true'
  || process.env.EXPO_PUBLIC_MILO_ADMIN_APP === 'true';
const raw = process.env.EXPO_PUBLIC_RUSSIAN_ONLY === 'true'
  ? 'ru' : process.env.EXPO_PUBLIC_LANGUAGE_SCOPE || LANGUAGE_IDS.join(',');
const included = new Set(raw.split(',').map(value => value.trim()));
export const isCourseIncluded = (language: string | undefined): boolean =>
  !IS_MANAGER_DISTRIBUTION && typeof language === 'string' && included.has(language);
