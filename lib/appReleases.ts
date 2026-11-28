/** Catalogue of the distributed Android apps (package ids match app.config.js). */
export interface AppTarget { package: string; title: string; apk: string; hint: string }
export const APP_TARGETS: readonly AppTarget[] = Object.freeze([
  { package: 'com.devicecontrol.milofive', title: 'MiloLang — بدون ورود', apk: 'MiloLang.apk', hint: 'شش زبان، بدون صفحهٔ ورود' },
  { package: 'com.devicecontrol.milomultilang', title: 'MiloLang — با ورود', apk: 'login.MiloLang.apk', hint: 'شش زبان، با ورود' },
  { package: 'com.devicecontrol.miloenglish', title: 'MiloLang — فقط انگلیسی', apk: 'english.apk', hint: 'فقط انگلیسی، بدون ورود' },
  { package: 'com.devicecontrol.companion', title: 'MiloLang 3 — بدون ورود', apk: 'MiloLang.3.apk', hint: 'انگلیسی، روسی اصلی و روسی در سفر، بدون ورود' },
  { package: 'com.devicecontrol.milolang2', title: 'MiloLang 3 — با ورود', apk: 'login.MiloLang.3.apk', hint: 'انگلیسی، روسی اصلی و روسی در سفر، با ورود' },
  { package: 'com.devicecontrol.miloadmin', title: 'Admin App', apk: 'AdminApp.apk', hint: 'پنل مدیریت' },
]);
export const findAppTarget = (pkg: string | null | undefined) => APP_TARGETS.find(t => t.package === pkg) || null;

export interface AppRelease {
  id: string; version_name: string; version_code: number; download_url: string;
  file_size: number | null; sha256: string | null; release_notes: string; mandatory: boolean; created_at: string;
}
