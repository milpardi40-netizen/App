/**
 * Turning the server's answer to `restore_device_learner_progress` into something the app can apply.
 *
 * Kept free of imports so the contract can be tested without a network, a database or a course
 * bundle: the screen, the RPC and this planner must agree on exactly these four outcomes.
 */
export type DeviceRestoreOutcome = 'copied' | 'merge' | 'empty' | 'same-identity' | 'unknown';

export interface DeviceRestorePlan {
  outcome: DeviceRestoreOutcome;
  /** English course row (`learning_progress.progress`) that still has to be merged on this device. */
  english: unknown | null;
  /** `language_progress.account_progress_v1`: the payload every course store merges itself. */
  account: unknown | null;
  /** Present once the activation code was accepted; used to rebuild the local profile. */
  fullName: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

export function planDeviceRestore(payload: unknown): DeviceRestorePlan {
  const plan: DeviceRestorePlan = { outcome: 'unknown', english: null, account: null, fullName: '' };
  if (!isRecord(payload)) return plan;
  const status = payload.status;
  if (status === 'copied' || status === 'merge' || status === 'empty' || status === 'same-identity') {
    plan.outcome = status;
  }
  plan.fullName = typeof payload.full_name === 'string' ? payload.full_name.trim().slice(0, 80) : '';
  if (isRecord(payload.language_progress)) {
    const account = payload.language_progress.account_progress_v1;
    plan.account = isRecord(account) ? account : null;
  }
  const progress = payload.progress;
  // The server hands back the raw jsonb row; an empty object means "nothing was ever saved".
  plan.english = isRecord(progress) && Object.keys(progress).length ? progress : null;
  return plan;
}

/** What the learner is told, in their own language, and whether the app should continue to the course. */
export function restoreOutcomeMessage(outcome: DeviceRestoreOutcome): { text: string; continueToCourse: boolean } {
  switch (outcome) {
    case 'copied': return { text: 'پیشرفت قبلی روی این دستگاه بازگردانی شد و از همان درس ادامه می‌دهید.', continueToCourse: true };
    case 'merge': return { text: 'پیشرفت قبلی با پیشرفت فعلی این دستگاه ادغام شد؛ هیچ درسی پاک نشد.', continueToCourse: true };
    case 'empty': return { text: 'کد درست بود، اما برای این حساب پیشرفتی روی سرور ثبت نشده بود. حساب روی این دستگاه ساخته شد.', continueToCourse: true };
    case 'same-identity': return { text: 'این حساب همین حالا روی این دستگاه فعال است و پیشرفت آن دست‌نخورده است.', continueToCourse: true };
    default: return { text: 'بازیابی انجام نشد. ایمیل و کد قبلی را بررسی کنید.', continueToCourse: false };
  }
}
