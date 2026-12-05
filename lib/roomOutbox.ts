import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * The room outbox: an answer is never lost to a dropped connection.
 *
 * A send is written here first, then attempted. If the transport fails the entry
 * stays queued with its error, and the room retries when the app comes back to
 * the foreground, on a timer, or when the learner taps the bubble.
 *
 * The queue holds only the three room content kinds. Nothing is invented on the
 * server: a queued text is sent with the same API as a live one.
 */

export type OutboxKind = 'text' | 'voice';
export type OutboxStatus = 'queued' | 'sending' | 'failed';

export interface OutboxEntry {
  id: string;
  conversationId: string;
  kind: OutboxKind;
  body: string;
  /** Voice notes carry their file uri and length instead of text. */
  mediaUri?: string;
  seconds?: number;
  /** Speech-to-text answers keep their spoken evidence. */
  spoken: boolean;
  scope: string;
  createdAt: string;
  status: OutboxStatus;
  attempts: number;
  error: string | null;
}

const KEY = 'milo_room_outbox_v1';
const MAX_ENTRIES = 60;

export const newOutboxId = (at = Date.now()): string =>
  `ob-${at.toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;

export function parseOutbox(raw: string | null): OutboxEntry[] {
  if (!raw) return [];
  try {
    const value = JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    return value.flatMap((item): OutboxEntry[] => {
      if (!item || typeof item !== 'object') return [];
      const row = item as Partial<OutboxEntry>;
      if (!row.id || !row.conversationId || (row.kind !== 'text' && row.kind !== 'voice')) return [];
      if (typeof row.body !== 'string') return [];
      return [{
        id: String(row.id),
        conversationId: String(row.conversationId),
        kind: row.kind,
        body: row.body,
        ...(row.mediaUri ? { mediaUri: String(row.mediaUri) } : {}),
        ...(typeof row.seconds === 'number' ? { seconds: row.seconds } : {}),
        spoken: Boolean(row.spoken),
        scope: String(row.scope ?? 'free'),
        createdAt: String(row.createdAt ?? new Date(0).toISOString()),
        status: row.status === 'sending' ? 'queued' : row.status === 'failed' ? 'failed' : 'queued',
        attempts: Number(row.attempts ?? 0),
        error: row.error ? String(row.error) : null,
      }];
    });
  } catch {
    return [];
  }
}

export async function loadOutbox(): Promise<OutboxEntry[]> {
  try {
    return parseOutbox(await AsyncStorage.getItem(KEY));
  } catch {
    return [];
  }
}

export async function saveOutbox(entries: readonly OutboxEntry[]): Promise<void> {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(entries.slice(-MAX_ENTRIES)));
  } catch {
    /* the in-memory queue still works for this session */
  }
}

export const enqueue = (entries: readonly OutboxEntry[], entry: OutboxEntry): OutboxEntry[] =>
  [...entries, entry].slice(-MAX_ENTRIES);

export const markSending = (entries: readonly OutboxEntry[], id: string): OutboxEntry[] =>
  entries.map(entry => (entry.id === id ? { ...entry, status: 'sending' as OutboxStatus, attempts: entry.attempts + 1 } : entry));

export const markFailed = (entries: readonly OutboxEntry[], id: string, error: string): OutboxEntry[] =>
  entries.map(entry => (entry.id === id ? { ...entry, status: 'failed' as OutboxStatus, error } : entry));

export const dropEntry = (entries: readonly OutboxEntry[], id: string): OutboxEntry[] =>
  entries.filter(entry => entry.id !== id);

/** Entries that may be retried now, oldest first, for one conversation. */
export const retryable = (entries: readonly OutboxEntry[], conversationId: string): OutboxEntry[] =>
  entries
    .filter(entry => entry.conversationId === conversationId && entry.status !== 'sending')
    .sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt));

export const pendingCount = (entries: readonly OutboxEntry[], conversationId: string): number =>
  entries.filter(entry => entry.conversationId === conversationId).length;

export const OUTBOX_STATUS_FA: Record<OutboxStatus, string> = {
  queued: 'در صف ارسال',
  sending: 'در حال ارسال…',
  failed: 'ارسال نشد — برای تلاش دوباره ضربه بزن',
};
