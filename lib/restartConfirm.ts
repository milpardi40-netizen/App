import { Alert, Platform } from 'react-native';

/**
 * The two restart actions erase learning history, so they always ask first and
 * say exactly what will be erased. Nothing outside the chosen lesson or band is
 * mentioned because nothing outside it is touched.
 */

export type RestartScope = 'lesson' | 'level';

export function restartConfirmCopy(scope: RestartScope, lessonCount?: number): { title: string; message: string; confirm: string } {
  if (scope === 'lesson') {
    return {
      title: 'شروع از ابتدای این درس',
      message: 'همین درس از جملهٔ اول شروع می‌شود.\n\nپاک می‌شود: تیک تکمیل این درس، مرحله و جملهٔ در حال تمرین، و کارت‌های مرور همین درس.\n\nدرس‌های دیگر، سطح‌های دیگر و زبان‌های دیگر تغییری نمی‌کنند.',
      confirm: 'پاک کن و از اول شروع کن',
    };
  }
  const count = lessonCount && lessonCount > 0 ? `${lessonCount} درس این سطح` : 'همهٔ درس‌های این سطح';
  return {
    title: 'شروع از ابتدای این سطح',
    message: `${count} از اول شروع می‌شوند.\n\nپاک می‌شود: تیک درس‌های تکمیل‌شدهٔ همین سطح (درصد سطح صفر می‌شود)، مرحله و جملهٔ در حال تمرین، و کارت‌های مرور همین سطح.\n\nسطح‌های دیگر و زبان‌های دیگر تغییری نمی‌کنند.`,
    confirm: 'پاک کن و از اول شروع کن',
  };
}

/** Resolves true only when the learner explicitly confirms the erase. */
export function confirmRestart(scope: RestartScope, lessonCount?: number): Promise<boolean> {
  const copy = restartConfirmCopy(scope, lessonCount);
  if (Platform.OS === 'web') {
    if (typeof window === 'undefined') return Promise.resolve(false);
    return Promise.resolve(window.confirm(`${copy.title}\n\n${copy.message}`));
  }
  return new Promise((resolve) => {
    Alert.alert(copy.title, copy.message, [
      { text: 'انصراف', style: 'cancel', onPress: () => resolve(false) },
      { text: copy.confirm, style: 'destructive', onPress: () => resolve(true) },
    ], { cancelable: true, onDismiss: () => resolve(false) });
  });
}
