const fs = require('node:fs');
const path = require('node:path');

const originalBase = require('./app.json').expo;
// GitHub Pages keeps /App; managed root-domain builds or unified site exports opt into a custom baseUrl.
const customBaseUrl = typeof process.env.EXPO_PUBLIC_WEB_BASE_URL === 'string'
  ? process.env.EXPO_PUBLIC_WEB_BASE_URL
  : null;
const rootBase = customBaseUrl !== null
  ? { ...originalBase, experiments: { ...originalBase.experiments, baseUrl: customBaseUrl } }
  : process.env.EXPO_PUBLIC_WEB_ROOT === 'true'
    ? { ...originalBase, experiments: { ...originalBase.experiments, baseUrl: '' } }
    : originalBase;
// CI builds get a monotonically increasing Android versionCode (and a matching
// version name) so in-app updates can tell newer APKs from installed ones.
const ciVersionCode = Number.parseInt(process.env.MILO_VERSION_CODE || '', 10);
const base = Number.isFinite(ciVersionCode) && ciVersionCode > 0
  ? { ...rootBase, version: `1.0.${ciVersionCode}`, android: { ...rootBase.android, versionCode: ciVersionCode } }
  : rootBase;
const learnerDisplayName = process.env.MILO_APP_DISPLAY_NAME?.trim() || 'MiloLang';

// Optional legacy Expo remote push on Android uses FCM v1 and needs the matching
// google-services file. The no-FCM foreground WebSocket/local-notification path
// does not use these files. Each APK variant has its own Android package name.
const GOOGLE_SERVICES_FILES = {
  learner: 'google-services.learner.json',
  login: 'google-services.login.json',
  admin: 'google-services.admin.json',
  russian: 'google-services.russian.json',
};

const variant = () => {
  const admin = process.env.MILO_ADMIN_APP === 'true' || process.env.EXPO_PUBLIC_MILO_ADMIN_APP === 'true';
  if (admin) return 'admin';
  if (process.env.EXPO_PUBLIC_RUSSIAN_ONLY === 'true') return 'russian';
  if (process.env.EXPO_PUBLIC_LEARNER_TWO_LOGIN === 'true' || process.env.EXPO_PUBLIC_LEARNER_LOGIN === 'true') return 'login';
  return 'learner';
};

const withGoogleServices = (config, name) => {
  const file = GOOGLE_SERVICES_FILES[name];
  if (!file || !fs.existsSync(path.join(__dirname, file))) return config;
  return {
    ...config,
    android: { ...config.android, googleServicesFile: `./${file}` },
  };
};

const build = () => {
  const admin = process.env.MILO_ADMIN_APP === 'true' || process.env.EXPO_PUBLIC_MILO_ADMIN_APP === 'true';
  if (process.env.EXPO_PUBLIC_RUSSIAN_ONLY === 'true' && !admin) {
    return {
      ...base,
      name: 'MiloMultiLanguage Russian',
      slug: 'milo-russian',
      scheme: 'milorussian',
      android: {
        ...base.android,
        package: 'com.devicecontrol.milorussian',
      },
      ios: {
        ...base.ios,
        bundleIdentifier: 'com.devicecontrol.milorussian',
      },
    };
  }
  // Two-language learner app (English + Russian) WITH the same login flow. It is its own package so it
  // can be installed next to the five-language app instead of replacing it.
  if (!admin && process.env.EXPO_PUBLIC_LEARNER_TWO_LOGIN === 'true') {
    return {
      ...base,
      name: 'MiloLang 2',
      slug: 'milo-lang-two',
      scheme: 'milolang2',
      android: { ...base.android, package: 'com.devicecontrol.milolang2' },
      ios: { ...base.ios, bundleIdentifier: 'com.devicecontrol.milolang2' },
    };
  }
  const learnerLogin = process.env.EXPO_PUBLIC_LEARNER_LOGIN === 'true';
  if (!admin && learnerLogin) {
    return {
      ...base,
      name: 'MiloLang',
      android: { ...base.android, package: 'com.devicecontrol.milomultilang' },
      ios: { ...base.ios, bundleIdentifier: 'com.devicecontrol.milomultilang' },
    };
  }
  if (!admin && process.env.EXPO_PUBLIC_LEARNER_ENGLISH_NOLOGIN === 'true') {
    return {
      ...base,
      name: learnerDisplayName,
      scheme: 'miloenglish',
      android: { ...base.android, package: 'com.devicecontrol.miloenglish' },
      ios: { ...base.ios, bundleIdentifier: 'com.devicecontrol.miloenglish' },
    };
  }
  if (!admin && process.env.EXPO_PUBLIC_LEARNER_FIVE_NOLOGIN === 'true') {
    return {
      ...base,
      name: 'MiloLang',
      scheme: 'milofive',
      android: { ...base.android, package: 'com.devicecontrol.milofive' },
      ios: { ...base.ios, bundleIdentifier: 'com.devicecontrol.milofive' },
    };
  }
  if (!admin) return { ...base, name: learnerDisplayName };
  return {
    ...base,
    name: 'Admin App',
    // All three APK variants share one EAS project; native identifiers keep
    // the admin build isolated from the learner builds.
    slug: base.slug,
    scheme: 'miloadmin',
    // The admin panel keeps its own launcher icon; learner apps use the
    // globe-and-headphones mark shown inside the app.
    icon: './assets/images/icon-admin.png',
    android: {
      ...base.android,
      adaptiveIcon: undefined,
      package: 'com.devicecontrol.miloadmin',
      label: 'Admin App',
    },
    ios: {
      ...base.ios,
      bundleIdentifier: 'com.devicecontrol.miloadmin',
    },
    extra: {
      ...base.extra,
      appRole: 'admin',
    },
  };
};

module.exports = () => {
  // Recompute from authoring sources, never ship the complete curricula to the manager.
  if (process.env.MILO_ADMIN_APP === 'true' || process.env.EXPO_PUBLIC_MILO_ADMIN_APP === 'true') {
    require('node:child_process').execFileSync(process.execPath, [path.join(__dirname, 'scripts/generate-admin-readiness.cjs')], { cwd: __dirname, stdio: 'pipe' });
  }
  const built = withGoogleServices(build(), variant());
  // Learner apps always resume on the page they left; admin only drops stale task intents.
  const config = {
    ...built,
    plugins: [...(built.plugins || []), './plugins/withTravelBundleCompression', ['./plugins/withStaleDeepLinkGuard', { ignoreChatLinks: built.extra?.appRole !== 'admin' }]],
  };
  // app.json already contains the project id; environment values only override it.
  // Android's native WebSocket service does not require an EAS or FCM project id.
  const projectId = process.env.EAS_PROJECT_ID
    || process.env.EXPO_PUBLIC_EAS_PROJECT_ID
    || config.extra?.eas?.projectId;
  if (!projectId) return config;
  return {
    ...config,
    extra: { ...config.extra, eas: { ...(config.extra?.eas || {}), projectId } },
  };
};
