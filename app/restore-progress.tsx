import { LocalizedText as Text, LocalizedTextInput as TextInput } from '@/components/LocalizedText';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { BadgeCheck, KeyRound } from 'lucide-react-native';
import { PageNavigation } from '@/components/PageNavigation';
import { beginLocalProfile, getLocalProfile, normalizeLocalCode, verifyLocalProfile, type LocalProfile } from '@/lib/localProfile';
import { registerOpenLearnerOnServer, restoreDeviceLearnerProgress } from '@/lib/openLearnerAccount';
import { FEATURES } from '@/lib/features';
import { toPersianDigits as fa } from '@/lib/format';
import { Typography } from '@/lib/theme';

const palette = { canvas: '#F7F2E8', paper: '#FFFCF6', ink: '#26382D', forest: '#31533B', muted: '#746E63', border: '#E6DDCE', danger: '#B42318' };

function restoreErrorText(message: string): string {
  switch (message) {
    case 'EMAIL_INVALID': return 'ایمیل معتبر وارد کنید.';
    case 'CODE_INVALID': return 'ایمیل یا کد قبلی درست نیست. کد شش‌رقمی همان گوشی قبلی را وارد کنید.';
    case 'TOO_MANY_ATTEMPTS': return 'تلاش‌های ناموفق زیاد شد؛ پانزده دقیقه بعد دوباره امتحان کنید.';
    case 'RESTORE_UNAVAILABLE': return 'برای این ایمیل کد ثبت‌شده‌ای روی سرور نیست. یک‌بار نسخهٔ جدید را روی گوشی قبلی باز کنید تا کد همان پروفایل ثبت شود، بعد دوباره تلاش کنید.';
    case 'RESTORE_NOT_CONFIGURED': return 'بازیابی به اتصال سرور نیاز دارد؛ این نسخه بدون حساب کار می‌کند.';
    case 'RESTORE_NOT_INSTALLED': return 'بازیابی روی سرور هنوز فعال نشده است (migration بازیابی پیشرفت را اجرا کنید).';
    case 'RESTORE_FAILED': return 'بازیابی انجام نشد؛ اتصال اینترنت را بررسی کنید. پیشرفت این دستگاه تغییری نکرد.';
    default: return 'بازیابی انجام نشد؛ دوباره تلاش کنید.';
  }
}

/**
 * Recovering a device learner's progress after a reinstall.
 *
 * The open app has no password, so ownership is proved with the six-digit code that was shown when
 * the profile was activated. The server copies the old row here (or hands it over for a union merge
 * when this device already learned something); no lesson is ever removed on either side.
 */
export default function RestoreProgress() {
  const router = useRouter();
  const [existing, setExisting] = useState<LocalProfile | null>(null);
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState<{ message: string; newCode: string } | null>(null);

  useEffect(() => { void getLocalProfile().then(setExisting).catch(() => undefined); }, []);

  const restore = useCallback(async () => {
    if (busy) return;
    setBusy(true); setError(''); setDone(null);
    try {
      const result = await restoreDeviceLearnerProgress(email, code);
      let newCode = '';
      if (!existing?.verifiedAt) {
        // Rebuild this install's profile around the recovered identity; the fresh code replaces the
        // old one on the account, so a future reinstall can restore again with the code shown below.
        const cleanName = result.fullName || email.trim().split('@')[0];
        const created = await beginLocalProfile(cleanName, email.trim().toLowerCase());
        await verifyLocalProfile(created.code);
        newCode = created.code;
        await registerOpenLearnerOnServer().catch(() => undefined);
      }
      setDone({ message: result.message, newCode });
    } catch (cause) {
      setError(restoreErrorText(cause instanceof Error ? cause.message : ''));
    } finally {
      setBusy(false);
    }
  }, [busy, code, email, existing]);

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <PageNavigation backFallback="/profile" />
        <View style={styles.hero}><KeyRound size={26} color={palette.forest} /></View>
        <Text accessibilityRole="header" style={styles.title}>بازیابی پیشرفت قبلی</Text>
        <Text style={styles.text}>
          اگر برنامه را حذف و دوباره نصب کرده‌اید (یا روی گوشی تازه نصب می‌کنید)، با ایمیل و همان کد شش‌رقمیِ قبلی،
          درس‌ها و مرورهای خود را برمی‌گردانید. کد قبلی در گوشی قدیمی، در «پروفایل» دیده می‌شود.
        </Text>

        {!FEATURES.openLearnerAccount ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>این نسخه با حساب ایمیلی کار می‌کند</Text>
            <Text style={styles.text}>پیشرفت با ورود همان حساب به‌طور خودکار برمی‌گردد و به کد فعال‌سازی نیازی نیست.</Text>
            <Pressable accessibilityRole="button" onPress={() => router.replace('/personal-sync' as never)} style={styles.primary}>
              <Text keepColor style={styles.primaryText}>رفتن به ورود حساب</Text>
            </Pressable>
          </View>
        ) : done ? (
          <View style={styles.card}>
            <BadgeCheck size={22} color={palette.forest} />
            <Text style={styles.cardTitle}>{done.message}</Text>
            {!!done.newCode && (
              <>
                <Text style={styles.text}>کد جدید این دستگاه: <Text style={styles.code}>{fa(done.newCode)}</Text></Text>
                <Text style={styles.note}>این کد را یادداشت کنید؛ برای بازیابی بعدی همین کد لازم است.</Text>
              </>
            )}
            <Pressable accessibilityRole="button" onPress={() => router.replace('/languages' as never)} style={styles.primary}>
              <Text keepColor style={styles.primaryText}>ادامه به درس‌ها</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.card}>
            <TextInput value={email} onChangeText={setEmail} placeholder="ایمیل پروفایل قبلی" placeholderTextColor="#A39C90" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} style={[styles.input, styles.ltr]} accessibilityLabel="ایمیل پروفایل قبلی" />
            <TextInput value={code} onChangeText={value => setCode(normalizeLocalCode(value))} placeholder="کد شش‌رقمی قبلی" placeholderTextColor="#A39C90" keyboardType="number-pad" maxLength={6} style={styles.input} accessibilityLabel="کد شش رقمی قبلی" onSubmitEditing={() => void restore()} />
            {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
            <Pressable accessibilityRole="button" accessibilityState={{ disabled: busy || code.length !== 6 || !email.trim() }} disabled={busy || code.length !== 6 || !email.trim()} onPress={() => void restore()} style={[styles.primary, (busy || code.length !== 6 || !email.trim()) && styles.disabled]}>
              {busy ? <ActivityIndicator size="small" color="#FFFFFF" /> : <KeyRound size={16} color="#FFFFFF" />}
              <Text keepColor style={styles.primaryText}>بازیابی پیشرفت</Text>
            </Pressable>
            <Text style={styles.note}>پیشرفت فعلی این دستگاه با نسخهٔ قبلی ادغام می‌شود؛ چیزی حذف نمی‌شود.</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: palette.canvas },
  scroll: { padding: 20, paddingBottom: 48, gap: 14 },
  hero: { width: 52, height: 52, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: '#EBEFE4' },
  title: { fontFamily: Typography.fontFamily, fontSize: 20, fontWeight: '700', color: palette.ink, textAlign: 'right', writingDirection: 'rtl' },
  text: { fontFamily: Typography.fontFamily, fontSize: 14, lineHeight: 23, color: palette.ink, textAlign: 'right', writingDirection: 'rtl' },
  note: { fontFamily: Typography.fontFamily, fontSize: 12, lineHeight: 20, color: palette.muted, textAlign: 'right', writingDirection: 'rtl' },
  card: { backgroundColor: palette.paper, borderRadius: 18, borderWidth: 1, borderColor: palette.border, padding: 16, gap: 10 },
  cardTitle: { fontFamily: Typography.fontFamily, fontSize: 15, lineHeight: 24, fontWeight: '700', color: palette.ink, textAlign: 'right', writingDirection: 'rtl' },
  input: { minHeight: 48, borderRadius: 12, borderWidth: 1, borderColor: palette.border, backgroundColor: '#FFFFFF', paddingHorizontal: 12, fontFamily: Typography.fontFamily, fontSize: 15, color: palette.ink, textAlign: 'right' },
  ltr: { textAlign: 'left', writingDirection: 'ltr' },
  code: { fontFamily: Typography.fontFamily, fontSize: 18, fontWeight: '800', color: palette.forest, letterSpacing: 2 },
  primary: { minHeight: 48, borderRadius: 14, backgroundColor: palette.forest, flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 16 },
  primaryText: { fontFamily: Typography.fontFamily, fontSize: 15, fontWeight: '700', color: '#FFFFFF' },
  disabled: { opacity: 0.45 },
  error: { fontFamily: Typography.fontFamily, fontSize: 13, lineHeight: 22, color: palette.danger, textAlign: 'right', writingDirection: 'rtl' },
});
