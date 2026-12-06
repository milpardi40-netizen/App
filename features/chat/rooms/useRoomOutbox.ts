import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import {
  dropEntry, enqueue, loadOutbox, markFailed, markSending, newOutboxId,
  pendingCount, retryable, saveOutbox, type OutboxEntry,
} from '@/lib/roomOutbox';
import { isConversationClosedError, sendTextMessage, sendVoiceMessage, type DirectMessage } from '@/lib/conversations';

/**
 * Sends survive a dropped connection.
 *
 * Every answer enters the queue first. A successful send removes it and hands
 * the real message back; a failure keeps it with a Persian reason and retries
 * when the app returns to the foreground, on a slow timer, or on a tap.
 *
 * A closed conversation is not retried forever — the entry is dropped with an
 * explanation, because no retry can revive it.
 */

export const OUTBOX_RETRY_MS = 15000;

export function useRoomOutbox(conversationId: string, onSent: (message: DirectMessage, entry: OutboxEntry) => void) {
  const [entries, setEntries] = useState<OutboxEntry[]>([]);
  const entriesRef = useRef<OutboxEntry[]>([]);
  const flushing = useRef(false);
  const sentRef = useRef(onSent);
  sentRef.current = onSent;

  const commit = useCallback((next: OutboxEntry[]) => {
    entriesRef.current = next;
    setEntries(next);
    void saveOutbox(next);
  }, []);

  useEffect(() => {
    let active = true;
    void loadOutbox().then(rows => {
      if (!active) return;
      entriesRef.current = rows;
      setEntries(rows);
    });
    return () => { active = false; };
  }, []);

  const flush = useCallback(async () => {
    if (flushing.current || !conversationId) return;
    flushing.current = true;
    try {
      for (const entry of retryable(entriesRef.current, conversationId)) {
        commit(markSending(entriesRef.current, entry.id));
        try {
          const message = entry.kind === 'voice'
            ? await sendVoiceMessage(conversationId, entry.mediaUri ?? '', entry.seconds ?? 1)
            : await sendTextMessage(conversationId, entry.body);
          commit(dropEntry(entriesRef.current, entry.id));
          sentRef.current(message, entry);
        } catch (cause) {
          if (isConversationClosedError(cause)) {
            commit(dropEntry(entriesRef.current, entry.id));
            continue;
          }
          const reason = cause instanceof Error ? cause.message : 'ارسال نشد.';
          commit(markFailed(entriesRef.current, entry.id, reason));
          // Stop this pass: the next retry happens on foreground/timer/tap.
          break;
        }
      }
    } finally {
      flushing.current = false;
    }
  }, [conversationId, commit]);

  const queue = useCallback((input: {
    kind: 'text' | 'voice';
    body: string;
    scope: string;
    spoken?: boolean;
    mediaUri?: string;
    seconds?: number;
  }): OutboxEntry => {
    const entry: OutboxEntry = {
      id: newOutboxId(),
      conversationId,
      kind: input.kind,
      body: input.body,
      ...(input.mediaUri ? { mediaUri: input.mediaUri } : {}),
      ...(typeof input.seconds === 'number' ? { seconds: input.seconds } : {}),
      spoken: Boolean(input.spoken),
      scope: input.scope,
      createdAt: new Date().toISOString(),
      status: 'queued',
      attempts: 0,
      error: null,
    };
    commit(enqueue(entriesRef.current, entry));
    void flush();
    return entry;
  }, [conversationId, commit, flush]);

  const retry = useCallback((id?: string) => {
    if (id) {
      commit(entriesRef.current.map(entry => (entry.id === id ? { ...entry, status: 'queued' as const, error: null } : entry)));
    }
    void flush();
  }, [commit, flush]);

  const discard = useCallback((id: string) => {
    commit(dropEntry(entriesRef.current, id));
  }, [commit]);

  useEffect(() => {
    if (!conversationId) return;
    void flush();
    const timer = setInterval(() => { void flush(); }, OUTBOX_RETRY_MS);
    const sub = AppState.addEventListener('change', state => { if (state === 'active') void flush(); });
    return () => { clearInterval(timer); sub.remove(); };
  }, [conversationId, flush]);

  return {
    entries: entries.filter(entry => entry.conversationId === conversationId),
    pending: pendingCount(entries, conversationId),
    queue,
    retry,
    discard,
  };
}
