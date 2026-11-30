import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { ensureRecordedAudio, loadCoreAudio } from './coreAudio';
import { hasRecordedAudio, tryPlayRecorded, stopRecorded } from './packAudio';
import type { CourseLanguage } from './readiness';

/**
 * Per-device speech fallback.
 *
 * The device TTS engine (the phone's own voice) is the DEFAULT narrator everywhere, including the
 * German word lab: a word is spoken once by the phone, then its Persian meaning. Pre-rendered pack
 * recordings are an OPTION, never the starting point:
 *   • the learner can pick them at any time — the «صدا» control in the word lab or Profile → حساب,
 *   • a device whose engine fails three times in a row is switched over as a safety net, and the UI
 *     is told through `subscribeSpeechSource` so the choice is visible instead of silent.
 *
 * A "choppy but playing" engine cannot be detected reliably from JavaScript, which is why the manual
 * choice is the dependable fix and the auto-switch is only a safety net.
 */
const KEY = 'milo_recorded_speech_v1';
// Whether the switch to recorded speech was made by the app after repeated TTS
// failures (auto) or by the learner (manual). Only an automatic switch is ever
// undone automatically, and every app update resets the automatic switch once.
const AUTO_KEY = 'milo_recorded_speech_auto_v1';
const RESET_KEY = 'milo_recorded_speech_reset_v1';
const FAILURES_TO_SWITCH = 3;
// A network that blackholes GitHub (common on some Iranian networks) must not
// stall every sentence; the device voice speaks instead after this budget.
const RECORDED_PROBE_TIMEOUT_MS = 2500;

let cached: boolean | null = null;
let cachedAuto: boolean | null = null;
let consecutiveFailures = 0;
let upgradeReset: Promise<void> | null = null;

type SpeechSourceListener = (useRecorded: boolean) => void;
const listeners = new Set<SpeechSourceListener>();

/** Screens that show a «صدا» choice subscribe here so an automatic switch is never invisible. */
export function subscribeSpeechSource(listener: SpeechSourceListener): () => void {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

function publish(useRecorded: boolean): void {
  for (const listener of [...listeners]) {
    try { listener(useRecorded); } catch { /* a screen that unmounted must not break playback */ }
  }
}

function storageGet(key: string): Promise<string | null> {
  return Platform.OS === 'web'
    ? Promise.resolve(window.localStorage.getItem(key))
    : AsyncStorage.getItem(key);
}

/** CI bakes `1.0.<versionCode>` into the config; a fresh install always differs from a stored marker. */
function versionMarker(): string {
  const android = (Constants.expoConfig as { android?: { versionCode?: number } } | null | undefined)?.android;
  return String(android?.versionCode ?? Constants.expoConfig?.version ?? 'dev');
}

/**
 * One-time escape hatch per app update: a device that got stuck on recorded
 * speech (because the engine failed and the network could not serve the pack)
 * starts the new build on the device voice again. The learner can still pick
 * recordings by hand afterwards.
 */
function applyUpgradeResetOnce(): Promise<void> {
  if (!upgradeReset) {
    upgradeReset = (async () => {
      try {
        const marker = versionMarker();
        if ((await storageGet(RESET_KEY)) === marker) return;
        consecutiveFailures = 0;
        cached = false;
        cachedAuto = false;
        if (Platform.OS === 'web') {
          window.localStorage.setItem(KEY, '0');
          window.localStorage.setItem(AUTO_KEY, '0');
          window.localStorage.setItem(RESET_KEY, marker);
        } else {
          await AsyncStorage.multiSet([[KEY, '0'], [AUTO_KEY, '0'], [RESET_KEY, marker]]);
        }
        publish(false);
      } catch { /* best effort — the next launch retries */ }
    })();
  }
  return upgradeReset;
}

async function read(): Promise<boolean> {
  await applyUpgradeResetOnce();
  try {
    return (await storageGet(KEY)) === '1';
  } catch { return false; }
}

async function readAuto(): Promise<boolean> {
  try {
    return (await storageGet(AUTO_KEY)) === '1';
  } catch { return false; }
}

/** Whether this device should use pre-rendered recordings when they exist. */
export async function prefersRecordedSpeech(): Promise<boolean> {
  if (cached === null) cached = await read();
  return cached;
}

async function autoRecorded(): Promise<boolean> {
  if (cachedAuto === null) cachedAuto = await readAuto();
  return cachedAuto;
}

/** Switch made by the app after repeated TTS failures; the only kind that undoes itself. */
async function setAutoRecorded(value: boolean): Promise<void> {
  cached = value;
  cachedAuto = value;
  if (value) consecutiveFailures = FAILURES_TO_SWITCH;
  publish(value);
  try {
    if (Platform.OS === 'web') {
      window.localStorage.setItem(KEY, value ? '1' : '0');
      window.localStorage.setItem(AUTO_KEY, value ? '1' : '0');
    } else {
      await AsyncStorage.multiSet([[KEY, value ? '1' : '0'], [AUTO_KEY, value ? '1' : '0']]);
    }
  } catch { /* keep the in-memory choice for this session */ }
}

/** Manual toggle from the profile screen — never auto-undone. */
export async function setPrefersRecordedSpeech(value: boolean): Promise<void> {
  cached = value;
  cachedAuto = false;
  if (value) consecutiveFailures = FAILURES_TO_SWITCH;
  publish(value);
  try {
    if (Platform.OS === 'web') {
      window.localStorage.setItem(KEY, value ? '1' : '0');
      window.localStorage.setItem(AUTO_KEY, '0');
    } else {
      await AsyncStorage.multiSet([[KEY, value ? '1' : '0'], [AUTO_KEY, '0']]);
    }
  } catch { /* keep the in-memory choice for this session */ }
}

/** A successful device-speech playback. Clears the failure streak and, when the recorded
 * mode was enabled automatically, hands the learner back to the device voice. */
export function noteSpeechSuccess(): void {
  consecutiveFailures = 0;
  void (async () => {
    try {
      if ((await prefersRecordedSpeech()) && (await autoRecorded())) {
        await setAutoRecorded(false);
      }
    } catch { /* a failed heal attempt must never break playback */ }
  })();
}

/** A device-TTS failure; three in a row turn the recorded fallback on for this device. */
export async function noteSpeechFailure(): Promise<void> {
  consecutiveFailures += 1;
  if (consecutiveFailures >= FAILURES_TO_SWITCH && !(await prefersRecordedSpeech())) {
    await setAutoRecorded(true);
  }
}

async function ensureIndexFor(text: string, language?: CourseLanguage, isAbandoned?: () => boolean): Promise<void> {
  if (!language || hasRecordedAudio(text)) return;
  await loadCoreAudio(language).catch(() => undefined);
  if (isAbandoned?.()) return; // never start a full-bundle download after the sentence moved on
  if (!hasRecordedAudio(text)) {
    await ensureRecordedAudio(language).catch(() => undefined);
  } else {
    void ensureRecordedAudio(language).catch(() => undefined);
  }
}

/** Use a recording first, but ONLY on devices that opted in or were auto-switched.
 *  The probe is budgeted so a network that blackholes the content host can never
 *  stall every sentence — the device voice speaks instead. */
export async function playPreferredRecording(text: string, rate: number, language?: CourseLanguage, onDone?: () => void, stillCurrent?: () => boolean): Promise<boolean> {
  if (!(await prefersRecordedSpeech())) return false;
  const probe = { enteredPlayback: false };
  let abandoned = false;
  const attempt = (async () => {
    try {
      await ensureIndexFor(text, language, () => abandoned);
      if (abandoned) return false;
      if (stillCurrent && !stillCurrent()) return false;
      probe.enteredPlayback = true;
      const played = await tryPlayRecorded(text, rate, onDone);
      return !abandoned && played;
    } catch { return false; }
  })();
  const TIMEOUT = Symbol('recorded-probe-timeout');
  const result = await Promise.race([attempt, new Promise<typeof TIMEOUT>(resolve => setTimeout(() => resolve(TIMEOUT), RECORDED_PROBE_TIMEOUT_MS))]);
  if (result === TIMEOUT) {
    // Gave up waiting. Stop whatever this probe may have started so it can never
    // sound on top of the device voice that now takes over.
    abandoned = true;
    if (probe.enteredPlayback) { try { stopRecorded(); } catch { /* already released */ } }
    return false;
  }
  if (!result) abandoned = true; // let any inner continuation bail before starting playback
  return result;
}

/** Last resort when the device engine failed: remember the failure and try the recording. */
export async function playFallbackRecording(text: string, rate: number, language?: CourseLanguage, onDone?: () => void, stillCurrent?: () => boolean): Promise<boolean> {
  await noteSpeechFailure();
  await ensureIndexFor(text, language);
  return stillCurrent && !stillCurrent() ? false : tryPlayRecorded(text, rate, onDone);
}

/** Operator-only fallback: never reads or changes the learner's general recorded-voice preference. */
export async function playOperatorFallback(text: string, rate: number, language: CourseLanguage | undefined, onDone: () => void, stillCurrent: () => boolean): Promise<boolean> {
  await ensureIndexFor(text, language);
  return stillCurrent() ? tryPlayRecorded(text, rate, onDone) : false;
}
