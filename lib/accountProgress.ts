import { notifyLearningChange } from './learningChanges';

/**
 * Account-bound copy of every course's progress.
 *
 * Course progress is authored to live on the device first, which is right for
 * offline lessons — but it also means the account never carried it. Signing out,
 * signing back in on a reinstalled APK, or opening the same account on a second
 * phone therefore met an empty device store and showed a fresh course from
 * lesson one, while the account itself held nothing to restore.
 *
 * Each store already exposes a loss-free merge (`restoreProgress` unions
 * completed lessons, review cards, resume points and study minutes and never
 * overwrites a newer card with an older one). This module only moves those
 * payloads; it never writes, truncates or validates progress itself.
 */
export const ACCOUNT_PROGRESS_KEY = 'account_progress_v1';

const SCHEMA = 1;

export interface AccountProgressPayload {
  schema: number;
  /** Course id → that store's own exported JSON (`{schema, courseKey, progress}`). */
  stores: Record<string, string>;
}

interface CourseStore {
  exportProgress(): Promise<string>;
  restoreProgress(text: string): Promise<unknown>;
}

/** Store ids are stable storage identities, not UI labels: they must never be renamed. */
export const ACCOUNT_PROGRESS_COURSES = ['ar', 'iq', 'ru', 'tr', 'fr', 'de', 'es'] as const;

/** Loaded lazily: the sync runs from storage code and must not force a course bundle on startup. */
async function courseStores(): Promise<Record<string, CourseStore>> {
  const [arabic, iraqi, russian, turkish, european] = await Promise.all([
    import('./arabic/progress'),
    import('./iraqi/progress'),
    import('./languages/russian'),
    import('./languages/turkish'),
    import('./languages/newCourses'),
  ]);
  const stores: Record<string, CourseStore> = {
    ar: { exportProgress: arabic.exportArabicProgress, restoreProgress: arabic.restoreArabicProgress },
    iq: { exportProgress: iraqi.exportIraqiProgress, restoreProgress: iraqi.restoreIraqiProgress },
    ru: pick(russian.russianProgress),
    tr: pick(turkish.turkishProgress),
  };
  for (const id of ['fr', 'de', 'es'] as const) {
    const store = european.NEW_COURSES[id]?.progress;
    if (store) stores[id] = pick(store);
  }
  return stores;
}

function pick(store: { exportProgress(): Promise<string>; restoreProgress(text: string): Promise<unknown> }): CourseStore {
  return { exportProgress: store.exportProgress, restoreProgress: store.restoreProgress };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

/**
 * A course whose stored blob cannot be read is skipped, never reset: the caller
 * keeps whatever that device already has and the other courses still sync.
 */
export async function collectAccountProgress(): Promise<AccountProgressPayload> {
  const stores: Record<string, string> = {};
  const resolved = await courseStores().catch(() => ({} as Record<string, CourseStore>));
  for (const id of Object.keys(resolved)) {
    try {
      const text = await resolved[id].exportProgress();
      if (typeof text === 'string' && text.length) stores[id] = text;
    } catch {
      // Unreadable or not-yet-authored course: leave it out of this snapshot.
    }
  }
  return { schema: SCHEMA, stores };
}

export function isAccountProgressPayload(value: unknown): value is AccountProgressPayload {
  if (!isRecord(value) || value.schema !== SCHEMA || !isRecord(value.stores)) return false;
  const entries = Object.entries(value.stores);
  if (!entries.length) return false;
  return entries.every(([id, text]) => (ACCOUNT_PROGRESS_COURSES as readonly string[]).includes(id)
    && typeof text === 'string' && text.length > 0);
}

/** Union-merge remote progress into this device. Nothing here can shrink local progress. */
export async function restoreAccountProgress(value: unknown): Promise<{ restored: string[]; failed: string[] }> {
  const restored: string[] = [];
  const failed: string[] = [];
  if (!isAccountProgressPayload(value)) {
    if (value !== null && value !== undefined) failed.push('payload');
    return { restored, failed };
  }
  const resolved = await courseStores().catch(() => ({} as Record<string, CourseStore>));
  for (const [id, text] of Object.entries(value.stores)) {
    const store = resolved[id];
    if (!store) { failed.push(id); continue; }
    try {
      await store.restoreProgress(text);
      restored.push(id);
    } catch {
      // The store refused this payload (wrong course / corrupt history): its local copy stays as-is.
      failed.push(id);
    }
  }
  if (restored.length) notifyLearningChange();
  return { restored, failed };
}

/**
 * Timestamps move on purpose whenever a store re-saves, so two copies that hold
 * the same learning are compared without them; otherwise every sync would
 * "notice a difference" and rewrite both sides forever.
 */
function normalize(value: unknown): string {
  const seen = new WeakSet<object>();
  const strip = (item: unknown): unknown => {
    if (Array.isArray(item)) return item.map(strip);
    // Each course blob is itself a JSON document stored as a string: compare its structure,
    // not its byte layout, so a re-serialised copy is not mistaken for new learning.
    if (typeof item === 'string' && /^[[{]/.test(item)) {
      try { return strip(JSON.parse(item)); } catch { return item; }
    }
    if (!isRecord(item)) return item;
    if (seen.has(item)) return null;
    seen.add(item);
    const out: Record<string, unknown> = {};
    for (const key of Object.keys(item).sort()) {
      if (key === 'updatedAt' || key === 'resumeUpdatedAt') continue;
      out[key] = strip(item[key]);
    }
    return out;
  };
  return JSON.stringify(strip(value));
}

export function sameAccountProgress(a: unknown, b: unknown): boolean {
  return normalize(a) === normalize(b);
}
