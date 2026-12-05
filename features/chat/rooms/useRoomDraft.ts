import { useCallback, useEffect, useRef, useState } from 'react';
import { clearRoomDraft, readRoomDraft, writeRoomDraft } from '@/lib/roomDraft';

/**
 * The unfinished answer belongs to the learner, not to the screen.
 *
 * Leaving the room, switching lessons or a restart of the app must not throw
 * away a half-written sentence. Writes are debounced; the scope key changes with
 * the lesson so drafts never leak between missions.
 */

export const DRAFT_SAVE_DELAY_MS = 400;

export function useRoomDraft(conversationId: string, scope: string) {
  const [text, setText] = useState('');
  const [restored, setRestored] = useState(false);
  const loadedScope = useRef<string | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let active = true;
    const key = `${conversationId}:${scope}`;
    loadedScope.current = key;
    setRestored(false);
    setText('');
    void readRoomDraft(conversationId, scope).then(stored => {
      if (!active || loadedScope.current !== key) return;
      if (stored) {
        setText(stored);
        setRestored(true);
      }
    });
    return () => { active = false; };
  }, [conversationId, scope]);

  const update = useCallback((next: string) => {
    setText(next);
    setRestored(false);
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => { void writeRoomDraft(conversationId, scope, next); }, DRAFT_SAVE_DELAY_MS);
  }, [conversationId, scope]);

  const clear = useCallback(() => {
    setText('');
    setRestored(false);
    if (saveTimer.current) clearTimeout(saveTimer.current);
    void clearRoomDraft(conversationId, scope);
  }, [conversationId, scope]);

  useEffect(() => () => { if (saveTimer.current) clearTimeout(saveTimer.current); }, []);

  return { text, update, clear, restored, dismissRestored: () => setRestored(false) };
}
