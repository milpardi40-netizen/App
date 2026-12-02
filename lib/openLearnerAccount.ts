import { Platform } from 'react-native';
import * as Application from 'expo-application';
import { FEATURES } from './features';
import { ensureChatIdentity } from './conversations';
import { getLocalProfile, markLocalProfileRegistered } from './localProfile';
import { isSupabaseConfigured } from './supabaseConfig';
import { supabase } from './supabase';
import { planDeviceRestore, restoreOutcomeMessage, type DeviceRestoreOutcome } from './progressRestore';

/**
 * Open five-language app: once the learner activates the device profile, the
 * app signs in anonymously (device identity) and registers name + e-mail on
 * the server so Admin App lists the learner and cloud features work.
 */
export async function registerOpenLearnerOnServer(): Promise<'registered' | 'skipped'> {
  if (!FEATURES.openLearnerAccount || !isSupabaseConfigured()) return 'skipped';
  const profile = await getLocalProfile();
  if (!profile?.verifiedAt) return 'skipped';
  await ensureChatIdentity(profile.fullName);
  const { error } = await supabase.rpc('register_device_learner', {
    p_full_name: profile.fullName,
    p_email: profile.email,
    p_platform: Platform.OS,
    p_app_version: Application.nativeApplicationVersion || '1.0.0',
    // Stored only as a hash: it is the proof that this e-mail's progress belongs to whoever holds
    // the code written down at activation, which is how a reinstalled app gets its course back.
    p_code: profile.code,
  });
  if (error) {
    if (/could not find the function|does not exist/i.test(error.message)) {
      throw new Error('ثبت در پنل مدیریت هنوز روی سرور فعال نشده است (supabase/SETUP-DEVICE-LEARNERS-ONCE.sql را اجرا کنید).');
    }
    if (/ACCOUNT_IS_EMAIL/.test(error.message)) throw new Error('این دستگاه قبلاً با حساب ایمیلی ثبت شده است.');
    throw new Error(error.message);
  }
  await markLocalProfileRegistered();
  return 'registered';
}

/** Best-effort: retry registration and refresh last-seen on app open. */
export async function ensureOpenLearnerRegistered(): Promise<void> {
  if (!FEATURES.openLearnerAccount || !isSupabaseConfigured()) return;
  try {
    const profile = await getLocalProfile();
    if (!profile?.verifiedAt) return;
    if (!profile.serverRegisteredAt) {
      await registerOpenLearnerOnServer();
      return;
    }
    await supabase.rpc('touch_device_learner', { p_app_version: Application.nativeApplicationVersion || '1.0.0' });
    // Installs registered before the restore migration have no code hash on the server; store it now
    // so this learner can recover their courses after a reinstall. Silent when the function is absent.
    try { await supabase.rpc('set_device_learner_code', { p_code: profile.code }); } catch { /* older server without the function */ }
  } catch {
    // Offline or server not prepared; the profile screen shows the state.
  }
}

/**
 * Restore a device learner's courses after a reinstall (or on a second phone).
 *
 * The open app signs in anonymously, so a new install is a new identity whose row is empty. The
 * e-mail plus the six-digit code from the old install prove ownership; the server either copies
 * the old row here or hands it over for a union merge — it never deletes or overwrites either side.
 */
export async function restoreDeviceLearnerProgress(email: string, code: string): Promise<{ outcome: DeviceRestoreOutcome; message: string; fullName: string }> {
  const cleanEmail = email.trim().toLowerCase();
  const cleanCode = code.replace(/[۰-۹]/g, digit => String(digit.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, digit => String(digit.charCodeAt(0) - 0x0660))
    .replace(/\D/g, '');
  if (!/^\S+@\S+\.\S+$/.test(cleanEmail)) throw new Error('EMAIL_INVALID');
  if (!/^\d{6}$/.test(cleanCode)) throw new Error('CODE_INVALID');
  if (!isSupabaseConfigured()) throw new Error('RESTORE_NOT_CONFIGURED');
  const { data: session } = await supabase.auth.getSession();
  if (!session.session) {
    const anonymous = await supabase.auth.signInAnonymously();
    if (anonymous.error) throw anonymous.error;
  }
  const { data, error } = await supabase.rpc('restore_device_learner_progress', {
    p_email: cleanEmail,
    p_code: cleanCode,
  });
  if (error) {
    const detail = `${error.code ?? ''} ${error.message ?? ''}`;
    if (/TOO_MANY_ATTEMPTS/i.test(detail)) throw new Error('TOO_MANY_ATTEMPTS');
    if (/RESTORE_UNAVAILABLE/i.test(detail)) throw new Error('RESTORE_UNAVAILABLE');
    if (/CODE_INVALID|Authentication required/i.test(detail)) throw new Error('CODE_INVALID');
    if (/could not find the function|does not exist|schema cache/i.test(detail)) throw new Error('RESTORE_NOT_INSTALLED');
    throw new Error('RESTORE_FAILED');
  }
  const plan = planDeviceRestore(data);
  if (plan.english) {
    const { mergeRemoteEnglishProgress } = await import('./courseProgress');
    await mergeRemoteEnglishProgress(plan.english);
  }
  if (plan.account) {
    const { restoreAccountProgress } = await import('./accountProgress');
    await restoreAccountProgress(plan.account);
  }
  // Pull the rest of the account copy (pronunciation marks, English study extras) the usual way.
  if (plan.outcome === 'copied' || plan.outcome === 'merge') {
    await import('./personalLearningSync')
      .then(({ syncPersonalLearningData }) => syncPersonalLearningData())
      .catch(() => undefined);
  }
  return { outcome: plan.outcome, message: restoreOutcomeMessage(plan.outcome).text, fullName: plan.fullName };
}

/** The device identity that cloud sync and chat use for this learner. */
export async function openLearnerUserId(): Promise<string | null> {
  if (!FEATURES.openLearnerAccount) return null;
  const { data } = await supabase.auth.getSession();
  return data.session?.user.id ?? null;
}
