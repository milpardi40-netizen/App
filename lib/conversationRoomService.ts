import {
  currentChatUserId,
  isMissingRoomSchema,
  leaveConversationRoom,
  listConversationMembers,
  sendSystemMessage,
  type DirectMessage,
} from './conversations';
import {
  encodeRoomEvent, newProposalId, ROOM_MAX_MEMBERS,
  type RoomEvent, type RoomMode, type RoomProposal,
} from './conversationRoom';
import { parseStoredCourseLevels, type SharedLanguage } from './sharedLevel';
import type { CourseLevelId } from './courseContent';

/**
 * The client side of the room protocol.
 *
 * Every decision is written to the shared message log, so both (or all four)
 * clients fold the same events into the same room. Only seat membership needs
 * the server RPCs; when that migration is missing the caller gets a plain
 * Persian explanation and the one-to-one room keeps working.
 */

export interface RoomProfile {
  name: string;
  avatarEmoji: string;
  levelId: number | null;
}

export async function sendRoomEvent(conversationId: string, event: RoomEvent): Promise<DirectMessage> {
  return sendSystemMessage(conversationId, encodeRoomEvent(event));
}

export async function proposeRoom(
  conversationId: string,
  input: { language: SharedLanguage; mode: RoomMode; levelId: CourseLevelId | null; note?: string },
  myId: string | null,
): Promise<{ message: DirectMessage; proposalId: string }> {
  const id = newProposalId(myId);
  const message = await sendRoomEvent(conversationId, {
    kind: 'propose',
    id,
    by: myId ?? '',
    language: input.language,
    mode: input.mode,
    levelId: input.mode === 'guided' ? input.levelId : null,
    ...(input.note ? { note: input.note } : {}),
  });
  return { message, proposalId: id };
}

export async function respondToProposal(
  conversationId: string,
  proposal: RoomProposal,
  accept: boolean,
  myId: string | null,
): Promise<DirectMessage> {
  return sendRoomEvent(conversationId, { kind: accept ? 'accept' : 'decline', id: proposal.id, by: myId ?? '' });
}

/** Both clients move to the same lesson because both read this one marker. */
export async function selectRoomLesson(
  conversationId: string,
  lessonId: string,
  lessonIndex: number,
  myId: string | null,
): Promise<DirectMessage> {
  return sendRoomEvent(conversationId, { kind: 'lesson', by: myId ?? '', lessonId, lessonIndex });
}

export async function setRoomAutoAdvance(conversationId: string, autoAdvance: boolean, myId: string | null): Promise<DirectMessage> {
  return sendRoomEvent(conversationId, { kind: 'settings', by: myId ?? '', autoAdvance });
}

export async function setRoomSeats(conversationId: string, maxMembers: number, myId: string | null): Promise<DirectMessage> {
  return sendRoomEvent(conversationId, {
    kind: 'settings',
    by: myId ?? '',
    maxMembers: Math.max(2, Math.min(ROOM_MAX_MEMBERS, maxMembers)),
  });
}

export async function announceRoomJoin(conversationId: string, profile: RoomProfile, myId: string | null): Promise<DirectMessage> {
  return sendRoomEvent(conversationId, {
    kind: 'join',
    by: myId ?? '',
    name: profile.name,
    avatarEmoji: profile.avatarEmoji,
    levelId: profile.levelId,
  });
}

/**
 * Leave the room: the marker tells the other clients immediately, and the RPC
 * frees the server seat and hands the host over. A missing room migration is
 * not an error for the learner — the marker alone already left the room.
 */
export async function leaveRoom(conversationId: string, myId: string | null): Promise<{ message: DirectMessage; serverLeft: boolean }> {
  const message = await sendRoomEvent(conversationId, { kind: 'leave', by: myId ?? '' });
  try {
    await leaveConversationRoom(conversationId);
    return { message, serverLeft: true };
  } catch (error) {
    if (isMissingRoomSchema(error)) return { message, serverLeft: false };
    return { message, serverLeft: false };
  }
}

export async function endRoomSession(conversationId: string, myId: string | null): Promise<DirectMessage> {
  return sendRoomEvent(conversationId, { kind: 'end', by: myId ?? '' });
}

/** Names, avatars and stored levels of everyone in the conversation. */
export async function loadRoomProfiles(conversationId: string): Promise<Map<string, RoomProfile>> {
  const rows = await listConversationMembers(conversationId);
  const map = new Map<string, RoomProfile>();
  for (const row of rows) {
    const parsed = parseStoredCourseLevels(row.englishLevel);
    const levels = Object.values(parsed).map(entry => entry.completed);
    const highest = levels.reduce<number | null>((best, completed) => {
      const top = completed.length ? Math.max(...completed) : null;
      return top === null ? best : best === null ? top : Math.max(best, top);
    }, null);
    map.set(row.id, { name: row.displayName, avatarEmoji: row.avatarEmoji, levelId: highest });
  }
  return map;
}

/** My own id plus the profile the room shows for me. */
export async function myRoomIdentity(displayName: string, avatarEmoji: string, levelId: number | null): Promise<{ id: string | null; profile: RoomProfile }> {
  const id = await currentChatUserId();
  return { id, profile: { name: displayName, avatarEmoji, levelId } };
}
