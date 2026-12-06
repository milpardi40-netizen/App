import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { DirectMessage } from '@/lib/conversations';
import type { CourseLevelId } from '@/lib/courseContent';
import {
  AUTO_ADVANCE_GRACE_SECONDS, AUTO_ADVANCE_SECONDS, activeMembers, GUIDED_MAX_LEVEL, myPendingProposal, nextLessonIndex,
  pendingProposalFor, roomAgreed, roomStateFromMessages, suggestedMode,
  type RoomMode, type RoomProposal, type RoomState,
} from '@/lib/conversationRoom';
import {
  announceRoomJoin, leaveRoom, loadRoomProfiles, proposeRoom, respondToProposal,
  selectRoomLesson, setRoomAutoAdvance, type RoomProfile,
} from '@/lib/conversationRoomService';
import type { SharedLesson, SharedLanguage } from '@/lib/sharedLevel';
import { checkAnswer, type CorrectionResult } from '@/lib/conversationCorrections';
import { vocabularyForLesson, vocabularyUpToLevel } from '@/lib/roomVocabulary';

/**
 * One hook that owns the room's shared state.
 *
 * Everything is folded from the message log, so every client sees the same
 * agreement, the same lesson and the same turn — no extra realtime channel and
 * no server round-trip for a decision. Only seats and profiles come from the DB.
 */

export interface RoomLessonContext {
  lessons: readonly SharedLesson[];
  lessonIndex: number;
  lesson: SharedLesson | null;
  /** True when every mission of the current lesson has been answered. */
  finished: boolean;
  finishedAt: string | null;
}

export interface ConversationRoomApi {
  room: RoomState;
  /** True once a proposal was accepted; a room can also run on the shared level. */
  explicitAgreement: boolean;
  /** Every level the room knows about, for the guided/free decision. */
  levelHints: ReadonlyArray<number>;
  members: ReturnType<typeof activeMembers>;
  agreed: boolean;
  incoming: RoomProposal | null;
  outgoing: RoomProposal | null;
  mode: RoomMode;
  busy: boolean;
  error: string | null;
  clearError: () => void;
  propose: (mode: RoomMode, levelId: CourseLevelId | null, note?: string) => Promise<boolean>;
  respond: (proposal: RoomProposal, accept: boolean) => Promise<boolean>;
  chooseLesson: (lessonId: string, index: number) => Promise<boolean>;
  toggleAutoAdvance: (on: boolean) => Promise<void>;
  leave: () => Promise<boolean>;
  /** Seconds left before the room moves to the next lesson, or null. */
  countdown: number | null;
  advancePaused: boolean;
  setAdvancePaused: (paused: boolean) => void;
  corrections: ReadonlyMap<string, CorrectionResult>;
  vocabulary: ReadonlySet<string>;
}

export function useConversationRoom(input: {
  conversationId: string;
  messages: readonly DirectMessage[];
  myId: string | null;
  partnerId: string | null;
  language: SharedLanguage;
  myLevelId: number | null;
  partnerLevelId: number | null;
  myName: string;
  myAvatarEmoji?: string;
  lessonContext: RoomLessonContext | null;
  /** Guided rooms only correct answers; free rooms score them separately. */
  minWords: number;
  enabled: boolean;
  /** Fold a just-sent marker into the transcript immediately (no poll wait). */
  onMessage?: (message: DirectMessage) => void;
}): ConversationRoomApi {
  const {
    conversationId, messages, myId, partnerId, language, myLevelId, partnerLevelId,
    myName, myAvatarEmoji, lessonContext, minWords, enabled, onMessage,
  } = input;
  const [profiles, setProfiles] = useState<Map<string, RoomProfile>>(new Map());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [advancePaused, setAdvancePaused] = useState(false);
  const [tick, setTick] = useState(Date.now());
  const advanceSentFor = useRef<string | null>(null);
  const announcedRef = useRef(false);

  // Seats change while the room is open (someone joins with a code, someone
  // leaves), so the profile map is refreshed whenever a seat marker arrives.
  const seatMarkerCount = useMemo(() => messages.reduce((count, message) => {
    if (message.type !== 'system') return count;
    return /"kind":"(join|leave|host)"/.test(message.body || '') ? count + 1 : count;
  }, 0), [messages]);

  useEffect(() => {
    if (!conversationId || !enabled) return;
    let active = true;
    void loadRoomProfiles(conversationId)
      .then(map => { if (active) setProfiles(map); })
      .catch(() => undefined);
    return () => { active = false; };
  }, [conversationId, enabled, seatMarkerCount]);

  const room = useMemo(() => roomStateFromMessages(messages, myId, {
    profiles,
    language,
    myLevelId,
    partnerLevelId,
    partnerId,
  }), [messages, myId, profiles, language, myLevelId, partnerLevelId, partnerId]);

  const members = useMemo(() => activeMembers(room), [room]);
  const agreed = roomAgreed(room);
  // The partner's level is known from their profile before they ever speak, so
  // the mode must consider it too. An unknown level counts as a beginner, which
  // is exactly what the shipped shared-level fallback does.
  const levelHints = useMemo(() => [
    myLevelId ?? 0,
    partnerLevelId ?? 0,
    ...members.map(member => member.levelId).filter((level): level is number => typeof level === 'number'),
  ], [myLevelId, partnerLevelId, members]);
  const mode: RoomMode = room.settings?.mode ?? suggestedMode(levelHints);

  // Announce myself once, so a room with more than two seats knows my name and
  // level even before I speak. The name comes from my own profile — never the
  // word «شما», which only makes sense on my own screen.
  useEffect(() => {
    if (!enabled || !conversationId || !myId || announcedRef.current) return;
    const known = room.members.find(member => member.id === myId);
    if (known?.name) {
      announcedRef.current = true;
      return;
    }
    const profileName = profiles.get(myId)?.name || myName;
    if (!profileName || profileName === 'شما') return;
    announcedRef.current = true;
    void announceRoomJoin(conversationId, {
      name: profileName,
      avatarEmoji: profiles.get(myId)?.avatarEmoji ?? myAvatarEmoji ?? '🙂',
      levelId: myLevelId,
    }, myId).catch(() => { announcedRef.current = false; });
  }, [enabled, conversationId, myId, myName, myAvatarEmoji, myLevelId, profiles, room.members]);

  const run = useCallback(async (action: () => Promise<unknown>): Promise<boolean> => {
    if (busy) return false;
    setBusy(true);
    setError(null);
    try {
      await action();
      return true;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'این کار ثبت نشد؛ دوباره تلاش کن.');
      return false;
    } finally {
      setBusy(false);
    }
  }, [busy]);

  const propose = useCallback((nextMode: RoomMode, levelId: CourseLevelId | null, note?: string) => run(async () => {
    const { message } = await proposeRoom(conversationId, { language, mode: nextMode, levelId, note }, myId);
    onMessage?.(message);
  }), [run, conversationId, language, myId, onMessage]);

  const respond = useCallback((proposal: RoomProposal, accept: boolean) => run(async () => {
    onMessage?.(await respondToProposal(conversationId, proposal, accept, myId));
  }), [run, conversationId, myId, onMessage]);

  const chooseLesson = useCallback((lessonId: string, index: number) => run(async () => {
    advanceSentFor.current = null;
    setAdvancePaused(false);
    onMessage?.(await selectRoomLesson(conversationId, lessonId, index, myId));
  }), [run, conversationId, myId, onMessage]);

  const toggleAutoAdvance = useCallback(async (on: boolean) => {
    await run(async () => { onMessage?.(await setRoomAutoAdvance(conversationId, on, myId)); });
  }, [run, conversationId, myId, onMessage]);

  const leave = useCallback(() => run(async () => {
    const { message } = await leaveRoom(conversationId, myId);
    onMessage?.(message);
  }), [run, conversationId, myId, onMessage]);

  // ---- auto-advance -------------------------------------------------------
  // Only one client writes the next-lesson marker: the host (or the first seat
  // when no host is known). If that client is gone, the second seat takes over
  // after a grace period, so a lesson can never stall the room.
  const advanceOwnerId = room.hostId && members.some(member => member.id === room.hostId)
    ? room.hostId
    : members[0]?.id ?? null;
  const fallbackOwnerId = members.find(member => member.id !== advanceOwnerId)?.id ?? null;

  const countdown = useMemo(() => {
    if (mode !== 'guided' || !lessonContext?.finished || (room.settings?.autoAdvance ?? true) === false) return null;
    if (advancePaused || !lessonContext.finishedAt) return null;
    if (lessonContext.lessonIndex >= lessonContext.lessons.length - 1) return null;
    const elapsed = (tick - Date.parse(lessonContext.finishedAt)) / 1000;
    if (elapsed > AUTO_ADVANCE_SECONDS + AUTO_ADVANCE_GRACE_SECONDS) return null;
    const left = Math.ceil(AUTO_ADVANCE_SECONDS - elapsed);
    return left > 0 ? left : 0;
  }, [mode, lessonContext, room.settings?.autoAdvance, advancePaused, tick]);

  useEffect(() => {
    if (countdown === null) return;
    const timer = setInterval(() => setTick(Date.now()), 500);
    return () => clearInterval(timer);
  }, [countdown === null]);

  useEffect(() => {
    if (!lessonContext?.finished || !lessonContext.finishedAt || mode !== 'guided') return;
    if ((room.settings?.autoAdvance ?? true) === false || advancePaused) return;
    const { lessonIndex, lessons, finishedAt } = lessonContext;
    const cursor = nextLessonIndex(lessonIndex, lessons.length);
    if (cursor.finishedLevel) return;
    const nextLesson = lessons[cursor.index];
    if (!nextLesson) return;
    const key = `${lessonIndex}->${cursor.index}:${finishedAt}`;
    if (advanceSentFor.current === key) return;
    const elapsed = () => (Date.now() - Date.parse(finishedAt)) / 1000;
    if (elapsed() > AUTO_ADVANCE_SECONDS + AUTO_ADVANCE_GRACE_SECONDS) return;
    const iAmOwner = Boolean(myId) && myId === advanceOwnerId;
    const iAmFallback = Boolean(myId) && myId === fallbackOwnerId;
    if (!iAmOwner && !iAmFallback) return;
    const wait = iAmOwner ? Math.max(0, AUTO_ADVANCE_SECONDS - elapsed()) : AUTO_ADVANCE_SECONDS + 6 - elapsed();
    const timer = setTimeout(() => {
      if (advanceSentFor.current === key) return;
      advanceSentFor.current = key;
      void selectRoomLesson(conversationId, nextLesson.id, cursor.index, myId)
        .then(message => onMessage?.(message))
        .catch(() => { advanceSentFor.current = null; });
    }, Math.max(0, wait * 1000));
    return () => clearTimeout(timer);
  }, [mode, lessonContext, room.settings?.autoAdvance, advancePaused, myId, advanceOwnerId, fallbackOwnerId, conversationId, tick, onMessage]);

  // ---- local corrections --------------------------------------------------
  const vocabulary = useMemo(() => {
    const levelId = room.settings?.levelId ?? (myLevelId ?? 0);
    if (mode === 'guided' && lessonContext?.lesson) {
      return vocabularyForLesson(language, levelId, lessonContext.lesson.sentences);
    }
    // A free room mixes levels: everything up to the A2 ceiling counts as known,
    // so a beginner is not buried in amber for ordinary words.
    return vocabularyUpToLevel(language, Math.max(levelId, GUIDED_MAX_LEVEL));
  }, [room.settings?.levelId, myLevelId, mode, lessonContext?.lesson, language]);

  // Corrections are cached per message so a re-render never re-checks the whole
  // transcript, and a long conversation stays smooth.
  const correctionCache = useRef(new Map<string, { text: string; level: number; result: CorrectionResult }>());
  const corrections = useMemo(() => {
    const map = new Map<string, CorrectionResult>();
    const levelId = room.settings?.levelId ?? (myLevelId ?? 0);
    // A long conversation must stay smooth: only the recent tail is re-checked,
    // and every result is cached per message id.
    const mine = messages.filter(message => message.type === 'text' && message.senderId === myId).slice(-300);
    for (const message of mine) {
      const text = message.body ?? '';
      if (!text.trim()) continue;
      const cached = correctionCache.current.get(message.id);
      if (cached && cached.text === text && cached.level === levelId && cached.result.tokens.length) {
        map.set(message.id, cached.result);
        continue;
      }
      const result = checkAnswer(text, { language, vocabulary, minWords });
      correctionCache.current.set(message.id, { text, level: levelId, result });
      map.set(message.id, result);
    }
    return map;
  }, [messages, myId, language, vocabulary, minWords, room.settings?.levelId]);

  return {
    room,
    explicitAgreement: agreed,
    levelHints,
    members,
    agreed,
    incoming: pendingProposalFor(room, myId),
    outgoing: myPendingProposal(room, myId),
    mode,
    busy,
    error,
    clearError: () => setError(null),
    propose,
    respond,
    chooseLesson,
    toggleAutoAdvance,
    leave,
    countdown,
    advancePaused,
    setAdvancePaused,
    corrections,
    vocabulary,
  };
}
