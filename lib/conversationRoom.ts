import type { DirectMessage } from './conversations';
import type { CourseLevelId } from './courseContent';
import { CEFR_LEVELS, cefrOfLevel, type SharedLanguage } from './sharedLevel';

/**
 * «اتاق مکالمه» — the room contract shared by every participant.
 *
 * The room lives in the message log itself: every change (a level proposal, an
 * acceptance, the next lesson, a join or a leave) is a system marker that all
 * clients read in the same order. That keeps one truth for two people or four,
 * survives a cold restart, and works on the shipped backend without a migration.
 * Server RPCs are only needed for things RLS cannot do from a client — letting a
 * stranger join a room by code, and handing over the host when someone leaves.
 */

/** Guided, lesson-by-lesson practice never goes past A2. */
export const GUIDED_MAX_LEVEL = 2 as CourseLevelId;
/** Conference rooms are four-seat today; the cap is data, not a hard-coded UI. */
export const ROOM_MAX_MEMBERS = 4;
/** Seconds the «درس تمام شد» card waits before both clients move on together. */
export const AUTO_ADVANCE_SECONDS = 5;
/**
 * A lesson finished long ago (the learner closed the app) must not jump forward
 * the moment the room reopens. Past this grace the room waits for a deliberate
 * «درس بعدی» instead.
 */
export const AUTO_ADVANCE_GRACE_SECONDS = 30;
/** Levels a learner may propose for a guided room. */
export const GUIDED_LEVELS: readonly CourseLevelId[] = [0, 1, 2];

export type RoomMode = 'guided' | 'free';
export type RoomEventKind = 'propose' | 'accept' | 'decline' | 'lesson' | 'settings' | 'join' | 'leave' | 'host' | 'skip' | 'end';
export type ProposalStatus = 'pending' | 'accepted' | 'declined' | 'superseded';

export interface RoomMember {
  id: string;
  name: string;
  avatarEmoji: string;
  /** Highest completed level of this member in the room language, when known. */
  levelId: number | null;
  joinedAt: string;
  leftAt: string | null;
}

export interface RoomProposal {
  id: string;
  proposerId: string;
  language: SharedLanguage;
  mode: RoomMode;
  /** null in free mode: a free room has no lesson level. */
  levelId: CourseLevelId | null;
  note: string;
  status: ProposalStatus;
  createdAt: string;
  respondedAt: string | null;
  responderId: string | null;
}

export interface RoomSettings {
  language: SharedLanguage;
  mode: RoomMode;
  levelId: CourseLevelId | null;
  lessonId: string | null;
  /** Zero-based position of the current lesson inside the agreed level. */
  lessonIndex: number;
  autoAdvance: boolean;
  maxMembers: number;
}

export interface RoomState {
  settings: RoomSettings | null;
  proposals: RoomProposal[];
  members: RoomMember[];
  hostId: string | null;
  /** Timestamp of the marker that started the current lesson; older answers belong to the previous one. */
  lessonStartedAt: string | null;
  /** Answers after the last «پایان» marker are a finished session. */
  endedAt: string | null;
  /** Seats that were skipped by the rotation, in order. */
  skipped: string[];
  lastEventAt: string | null;
}

export type RoomEvent =
  | { kind: 'propose'; id: string; by: string; language: SharedLanguage; mode: RoomMode; levelId: CourseLevelId | null; note?: string }
  | { kind: 'accept'; id: string; by: string }
  | { kind: 'decline'; id: string; by: string }
  | { kind: 'lesson'; by: string; lessonId: string; lessonIndex: number }
  | { kind: 'settings'; by: string; autoAdvance?: boolean; maxMembers?: number }
  | { kind: 'join'; by: string; name?: string; avatarEmoji?: string; levelId?: number | null }
  | { kind: 'leave'; by: string }
  | { kind: 'host'; by: string; to: string }
  | { kind: 'skip'; by: string; seat: string }
  | { kind: 'end'; by: string };

const PREFIX = 'room:v1:';
const LEGACY_LESSON_PREFIX = 'lesson:';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  Boolean(value) && typeof value === 'object' && !Array.isArray(value);

const asLanguage = (value: unknown): SharedLanguage | null =>
  typeof value === 'string' && ['en', 'ru', 'tr', 'de', 'fr', 'es', 'iq'].includes(value) ? value as SharedLanguage : null;

const asLevel = (value: unknown): CourseLevelId | null => {
  const level = Number(value);
  return Number.isInteger(level) && level >= 0 && level < CEFR_LEVELS.length ? level as CourseLevelId : null;
};

const asGuidedLevel = (value: unknown): CourseLevelId | null => {
  const level = asLevel(value);
  return level !== null && level <= GUIDED_MAX_LEVEL ? level : null;
};

/** A room event is a system message; anything else is a normal answer. */
export function encodeRoomEvent(event: RoomEvent): string {
  return `${PREFIX}${JSON.stringify(event)}`;
}

export function decodeRoomEvent(body: string | null | undefined): RoomEvent | null {
  const text = (body ?? '').trim();
  if (!text) return null;
  // Rooms shipped before this protocol selected a lesson with `lesson:<id>`.
  if (text.startsWith(LEGACY_LESSON_PREFIX)) {
    const lessonId = text.slice(LEGACY_LESSON_PREFIX.length).trim();
    return lessonId ? { kind: 'lesson', by: '', lessonId, lessonIndex: -1 } : null;
  }
  if (!text.startsWith(PREFIX)) return null;
  let parsed: unknown;
  try { parsed = JSON.parse(text.slice(PREFIX.length)); } catch { return null; }
  if (!isRecord(parsed) || typeof parsed.kind !== 'string') return null;
  const by = typeof parsed.by === 'string' ? parsed.by : '';
  const id = typeof parsed.id === 'string' ? parsed.id : '';
  switch (parsed.kind) {
    case 'propose': {
      const language = asLanguage(parsed.language);
      const mode: RoomMode = parsed.mode === 'free' ? 'free' : 'guided';
      const levelId = mode === 'guided' ? asGuidedLevel(parsed.levelId) : null;
      if (!language || !id || (mode === 'guided' && levelId === null)) return null;
      return { kind: 'propose', id, by, language, mode, levelId, note: typeof parsed.note === 'string' ? parsed.note.slice(0, 160) : '' };
    }
    case 'accept':
    case 'decline':
      return id ? { kind: parsed.kind, id, by } : null;
    case 'lesson':
      return typeof parsed.lessonId === 'string' && parsed.lessonId
        ? { kind: 'lesson', by, lessonId: parsed.lessonId, lessonIndex: Number.isInteger(parsed.lessonIndex) ? Number(parsed.lessonIndex) : -1 }
        : null;
    case 'settings':
      return {
        kind: 'settings',
        by,
        ...(typeof parsed.autoAdvance === 'boolean' ? { autoAdvance: parsed.autoAdvance } : {}),
        ...(Number.isInteger(parsed.maxMembers) ? { maxMembers: Math.max(2, Math.min(ROOM_MAX_MEMBERS, Number(parsed.maxMembers))) } : {}),
      };
    case 'join':
      return {
        kind: 'join',
        by,
        ...(typeof parsed.name === 'string' ? { name: parsed.name.slice(0, 60) } : {}),
        ...(typeof parsed.avatarEmoji === 'string' ? { avatarEmoji: parsed.avatarEmoji.slice(0, 8) } : {}),
        ...(parsed.levelId === null || asLevel(parsed.levelId) !== null ? { levelId: asLevel(parsed.levelId) } : {}),
      };
    case 'leave':
    case 'end':
      return { kind: parsed.kind, by };
    case 'host':
      return typeof parsed.to === 'string' && parsed.to ? { kind: 'host', by, to: parsed.to } : null;
    case 'skip':
      return typeof parsed.seat === 'string' && parsed.seat ? { kind: 'skip', by, seat: parsed.seat } : null;
    default:
      return null;
  }
}

export const emptyRoomState = (): RoomState => ({
  settings: null,
  proposals: [],
  members: [],
  hostId: null,
  lessonStartedAt: null,
  endedAt: null,
  skipped: [],
  lastEventAt: null,
});

const sortMembers = (members: RoomMember[]) =>
  [...members].sort((a, b) => Date.parse(a.joinedAt) - Date.parse(b.joinedAt) || a.id.localeCompare(b.id));

/** Everyone still seated, in join order — the rotation order of the room. */
export const activeMembers = (state: RoomState): RoomMember[] =>
  sortMembers(state.members).filter(member => !member.leftAt);

export const seatedMember = (state: RoomState, id: string | null): RoomMember | null =>
  id ? state.members.find(member => member.id === id) ?? null : null;

export const hasLeft = (state: RoomState, id: string | null): boolean =>
  Boolean(id && state.members.some(member => member.id === id && member.leftAt));

/**
 * Fold the message log into the room. `profiles` supplies names/avatars the
 * markers do not carry; `myId` seats the reader even in a room created before
 * this protocol existed.
 */
export function roomStateFromMessages(
  messages: readonly DirectMessage[],
  myId: string | null,
  options: {
    profiles?: ReadonlyMap<string, { name?: string; avatarEmoji?: string; levelId?: number | null }>;
    language?: SharedLanguage;
    myLevelId?: number | null;
    partnerLevelId?: number | null;
    partnerId?: string | null;
  } = {},
): RoomState {
  const state = emptyRoomState();
  const profiles = options.profiles;
  const seat = (id: string, at: string, extra?: { name?: string; avatarEmoji?: string; levelId?: number | null }) => {
    if (!id) return;
    const profile = profiles?.get(id);
    const existing = state.members.find(member => member.id === id);
    const name = extra?.name ?? profile?.name ?? existing?.name ?? '';
    const avatarEmoji = extra?.avatarEmoji ?? profile?.avatarEmoji ?? existing?.avatarEmoji ?? '🙂';
    const levelId = extra?.levelId ?? profile?.levelId ?? existing?.levelId ?? null;
    if (existing) {
      existing.name = name || existing.name;
      existing.avatarEmoji = avatarEmoji;
      existing.levelId = levelId ?? existing.levelId;
      existing.leftAt = null;
      return;
    }
    state.members.push({ id, name, avatarEmoji, levelId, joinedAt: at, leftAt: null });
  };

  /**
   * A room is open at the shared level even when nobody sent a proposal: the
   * shipped behaviour (pick a lesson, talk) must keep working. The first lesson
   * or settings marker therefore materialises the implicit agreement, using the
   * same symmetric rule on every client.
   */
  const ensureSettings = (): RoomSettings => {
    if (state.settings) return state.settings;
    const levels = [options.myLevelId ?? 0, options.partnerLevelId ?? 0];
    const mode = suggestedMode(levels);
    const known = levels.filter((level): level is number => typeof level === 'number');
    const level = known.length ? Math.min(...known, GUIDED_MAX_LEVEL) : 0;
    state.settings = {
      language: options.language ?? 'en',
      mode,
      levelId: mode === 'guided' ? level as CourseLevelId : null,
      lessonId: null,
      lessonIndex: 0,
      autoAdvance: true,
      maxMembers: ROOM_MAX_MEMBERS,
    };
    return state.settings;
  };

  // A direct room already has two seats: the reader and the contact.
  if (myId) seat(myId, new Date(0).toISOString(), { levelId: options.myLevelId ?? null });
  if (options.partnerId) seat(options.partnerId, new Date(0).toISOString(), { levelId: options.partnerLevelId ?? null });

  const ordered = [...messages].sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt) || a.id.localeCompare(b.id));
  for (const message of ordered) {
    if (message.type !== 'system') {
      // Speaking in the room proves membership even without a join marker.
      if (message.senderId) seat(message.senderId, message.createdAt);
      continue;
    }
    const event = decodeRoomEvent(message.body);
    if (!event) continue;
    const by = event.by || message.senderId || '';
    state.lastEventAt = message.createdAt;
    switch (event.kind) {
      case 'propose': {
        for (const proposal of state.proposals) {
          if (proposal.status === 'pending') proposal.status = 'superseded';
        }
        state.proposals.push({
          id: event.id,
          proposerId: by,
          language: event.language,
          mode: event.mode,
          levelId: event.levelId,
          note: event.note ?? '',
          status: 'pending',
          createdAt: message.createdAt,
          respondedAt: null,
          responderId: null,
        });
        seat(by, message.createdAt);
        break;
      }
      case 'accept':
      case 'decline': {
        const proposal = state.proposals.find(item => item.id === event.id);
        if (!proposal || proposal.status !== 'pending') break;
        proposal.status = event.kind === 'accept' ? 'accepted' : 'declined';
        proposal.respondedAt = message.createdAt;
        proposal.responderId = by;
        if (event.kind === 'accept') {
          state.settings = {
            language: proposal.language,
            mode: proposal.mode,
            levelId: proposal.mode === 'guided' ? proposal.levelId : null,
            lessonId: null,
            lessonIndex: 0,
            autoAdvance: true,
            maxMembers: state.settings?.maxMembers ?? ROOM_MAX_MEMBERS,
          };
          state.endedAt = null;
          state.lessonStartedAt = message.createdAt;
        }
        seat(by, message.createdAt);
        break;
      }
      case 'lesson': {
        const settings = ensureSettings();
        settings.lessonId = event.lessonId;
        if (event.lessonIndex >= 0) settings.lessonIndex = event.lessonIndex;
        state.lessonStartedAt = message.createdAt;
        state.endedAt = null;
        state.skipped = [];
        break;
      }
      case 'settings': {
        const settings = ensureSettings();
        if (typeof event.autoAdvance === 'boolean') settings.autoAdvance = event.autoAdvance;
        if (typeof event.maxMembers === 'number') settings.maxMembers = event.maxMembers;
        break;
      }
      case 'join':
        seat(by, message.createdAt, event);
        break;
      case 'leave': {
        const member = state.members.find(item => item.id === by);
        if (member) member.leftAt = message.createdAt;
        if (state.hostId === by || !state.hostId) {
          const next = activeMembers(state)[0];
          state.hostId = next?.id ?? null;
        }
        break;
      }
      case 'host':
        state.hostId = event.to;
        break;
      case 'skip':
        state.skipped = [...state.skipped, event.seat];
        break;
      case 'end':
        state.endedAt = message.createdAt;
        break;
    }
  }
  if (!state.hostId) state.hostId = activeMembers(state)[0]?.id ?? null;
  state.members = sortMembers(state.members);
  return state;
}

/** The proposal waiting for MY answer, if any. */
export function pendingProposalFor(state: RoomState, myId: string | null): RoomProposal | null {
  const pending = state.proposals.filter(item => item.status === 'pending');
  const last = pending[pending.length - 1] ?? null;
  if (!last) return null;
  return last.proposerId === myId ? null : last;
}

/** My own proposal still waiting for the other side. */
export function myPendingProposal(state: RoomState, myId: string | null): RoomProposal | null {
  const pending = state.proposals.filter(item => item.status === 'pending' && item.proposerId === myId);
  return pending[pending.length - 1] ?? null;
}

export const roomAgreed = (state: RoomState): boolean => Boolean(state.settings);

/** Guided practice is only honest when every seated member is at A2 or below. */
export function guidedAllowed(levelIds: ReadonlyArray<number | null | undefined>): boolean {
  return levelIds.every(level => typeof level === 'number' && level <= GUIDED_MAX_LEVEL);
}

/**
 * The mode two learners may agree on. A Pre-A1/A1/A2 learner talking to a
 * B1/B2/C1 learner gets a free conversation: no lesson text is shown above A2.
 */
export function suggestedMode(levelIds: ReadonlyArray<number | null | undefined>): RoomMode {
  return guidedAllowed(levelIds) ? 'guided' : 'free';
}

export const roomLevelLabel = (settings: RoomSettings | null): string =>
  !settings ? '—' : settings.mode === 'free' ? 'آزاد' : cefrOfLevel(settings.levelId ?? 0);

export const roomModeLabel = (mode: RoomMode): string => (mode === 'guided' ? 'هدایت‌شده' : 'آزاد');

/** A new proposal id that is stable enough to reference across clients. */
export function newProposalId(myId: string | null, at = Date.now()): string {
  return `${(myId ?? 'me').slice(0, 8)}-${at.toString(36)}`;
}

// ---------------------------------------------------------------------------
// Lesson cursor
// ---------------------------------------------------------------------------

export interface LessonCursor {
  index: number;
  total: number;
  finishedLevel: boolean;
}

export function nextLessonIndex(current: number, total: number): LessonCursor {
  const next = current + 1;
  return { index: Math.min(next, Math.max(0, total - 1)), total, finishedLevel: next >= total };
}

export function previousLessonIndex(current: number, total: number): number {
  return Math.max(0, Math.min(current - 1, Math.max(0, total - 1)));
}

// ---------------------------------------------------------------------------
// Conference rotation (three or four seats)
// ---------------------------------------------------------------------------

export interface ConferenceTurnState {
  /** Which mission of the lesson the room is on. */
  missionIndex: number;
  /** Seat position inside the current mission. */
  seatIndex: number;
  speakerId: string | null;
  myTurn: boolean;
  finished: boolean;
  completedMissions: number;
  progress: number;
  answersInMission: number;
  /** Seated order used for this mission (the starter rotates each mission). */
  order: string[];
}

/**
 * With three or four seats every member answers each mission once, and the
 * starter rotates so nobody is always the one who opens. Two-seat rooms keep
 * the shipped ask/answer engine instead.
 */
export function conferenceTurnState(
  answers: readonly DirectMessage[],
  memberIds: readonly string[],
  missionCount: number,
  myId: string | null,
): ConferenceTurnState {
  const seats = memberIds.filter(Boolean);
  const size = Math.max(1, seats.length);
  const total = Math.max(1, missionCount) * size;
  const done = Math.min(answers.length, total);
  const missionIndex = Math.floor(done / size);
  const seatIndex = done % size;
  const rotation = missionIndex % size;
  const order = [...seats.slice(rotation), ...seats.slice(0, rotation)];
  const finished = done >= total;
  const speakerId = finished ? null : order[seatIndex] ?? null;
  return {
    missionIndex: Math.min(missionIndex, Math.max(0, missionCount - 1)),
    seatIndex,
    speakerId,
    myTurn: Boolean(myId) && speakerId === myId,
    finished,
    completedMissions: Math.min(missionIndex, missionCount),
    progress: Math.round((done / total) * 100),
    answersInMission: done - missionIndex * size,
    order,
  };
}

/**
 * The answers of the current lesson, with skipped seats counted.
 *
 * A skip must move the rotation forward without inventing a spoken answer, so it
 * becomes a zero-length placeholder in the same time order. Reports and
 * corrections ignore placeholders because they carry no text.
 */
export function answersWithSkips(
  messages: readonly DirectMessage[],
  boundaryAt: string | null,
): DirectMessage[] {
  const boundary = boundaryAt ? Date.parse(boundaryAt) : null;
  const rows: DirectMessage[] = [];
  for (const message of messages) {
    const at = Date.parse(message.createdAt);
    if (boundary !== null && at < boundary) continue;
    if (message.type === 'text' || message.type === 'voice') {
      rows.push(message);
      continue;
    }
    if (message.type !== 'system') continue;
    const event = decodeRoomEvent(message.body);
    if (event?.kind !== 'skip' || !event.seat) continue;
    rows.push({ ...message, senderId: event.seat, type: 'text', body: '' });
  }
  return rows.sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt) || a.id.localeCompare(b.id));
}

/** Who speaks after the current seat, for «نوبت: … → بعد: …». */
export function nextSpeaker(state: ConferenceTurnState): string | null {
  if (state.finished || !state.order.length) return null;
  return state.order[(state.seatIndex + 1) % state.order.length] ?? null;
}

// ---------------------------------------------------------------------------
// Room report
// ---------------------------------------------------------------------------

export interface MemberScore {
  id: string;
  name: string;
  avatarEmoji: string;
  answers: number;
  words: number;
  score: number;
  errors: number;
  warnings: number;
  spoken: number;
  voiceNotes: number;
}

export interface RoomReport {
  members: MemberScore[];
  answers: number;
  averageScore: number;
  errors: number;
  mode: RoomMode;
  levelLabel: string;
  lessonsDone: number;
}

export function buildRoomReport(
  state: RoomState,
  perMember: ReadonlyArray<Omit<MemberScore, 'name' | 'avatarEmoji'>>,
  lessonsDone: number,
): RoomReport {
  const members = perMember.map(entry => {
    const member = seatedMember(state, entry.id);
    return {
      ...entry,
      name: member?.name || 'هم‌صحبت',
      avatarEmoji: member?.avatarEmoji || '🙂',
    };
  }).sort((a, b) => b.score - a.score);
  const answers = members.reduce((sum, item) => sum + item.answers, 0);
  const averageScore = members.length
    ? Math.round(members.reduce((sum, item) => sum + item.score, 0) / members.length)
    : 0;
  return {
    members,
    answers,
    averageScore,
    errors: members.reduce((sum, item) => sum + item.errors, 0),
    mode: state.settings?.mode ?? 'free',
    levelLabel: roomLevelLabel(state.settings),
    lessonsDone,
  };
}

/** The three content kinds a room accepts — nothing else. */
export type RoomContentKind = 'text' | 'speech' | 'voice';

export const ROOM_CONTENT_LABEL: Record<RoomContentKind, string> = {
  text: 'نوشتاری',
  speech: 'گفتاری → متن',
  voice: 'پیام صوتی',
};

export const ROOM_CONTENT_HINT: Record<RoomContentKind, string> = {
  text: 'پاسخ را بنویس؛ واژه‌های خطادار قرمز می‌شوند و امتیاز می‌گیری.',
  speech: 'جمله را بگو؛ به متن تبدیل می‌شود و تلفظ هم سنجیده می‌شود.',
  voice: 'صدایت را ضبط کن و بفرست؛ برای هم‌صحبت پخش می‌شود (بدون امتیاز تلفظ).',
};
