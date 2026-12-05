import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * The unfinished answer survives leaving the room.
 *
 * A draft is scoped to the conversation AND the lesson, so switching lessons
 * never pastes an answer written for a different mission. Storage failures are
 * silent: losing a draft must never break sending a message.
 */

const KEY_PREFIX = 'milo_room_draft_v1:';

export const draftKey = (conversationId: string, scope: string): string =>
  `${KEY_PREFIX}${conversationId}:${scope || 'free'}`;

export async function readRoomDraft(conversationId: string, scope: string): Promise<string> {
  if (!conversationId) return '';
  try {
    return (await AsyncStorage.getItem(draftKey(conversationId, scope))) ?? '';
  } catch {
    return '';
  }
}

export async function writeRoomDraft(conversationId: string, scope: string, text: string): Promise<void> {
  if (!conversationId) return;
  const key = draftKey(conversationId, scope);
  try {
    if (text.trim()) await AsyncStorage.setItem(key, text);
    else await AsyncStorage.removeItem(key);
  } catch {
    /* a full or unavailable store must not block the conversation */
  }
}

export async function clearRoomDraft(conversationId: string, scope: string): Promise<void> {
  if (!conversationId) return;
  try {
    await AsyncStorage.removeItem(draftKey(conversationId, scope));
  } catch {
    /* ignore */
  }
}
