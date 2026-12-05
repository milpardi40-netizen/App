import { isLanguageEnabled, MANAGEMENT_BUILD, RUSSIAN_ONLY_BUILD } from '@/lib/features';
import { findLanguageEntry } from '@/lib/languages/registry';
import { LocalizedText as Text } from '@/components/LocalizedText';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Alert, AppState, BackHandler, Platform, Pressable, ScrollView, Share, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { BarChart3, ChevronUp, ListChecks, RefreshCw, Trash2, UserRound } from 'lucide-react-native';
import {
  createRoomInvite,
  currentChatUserId,
  getPartnerEnglishLevel,
  listMessages,
  subscribeToMessages,
  syncMyEnglishLevel,
  unsubscribeFromMessages,
  type DirectMessage,
} from '@/lib/conversations';
import type { CourseLevelId } from '@/lib/courseContent';
import {
  buildLessonTurnPlan,
  cefrOfLevel,
  encodeCourseLevels,
  findSharedLesson,
  lessonsOfLevel,
  levelMeta,
  levelProfileFor,
  myAllCompletedLevels,
  parseStoredCourseLevels,
  sharedCompletedLevel,
  type SharedLanguage,
} from '@/lib/sharedLevel';
import { Colors, Radius, Spacing, Typography } from '@/lib/theme';
import { ChatBackButton } from '@/components/ChatBackButton';
import { KeyboardAttachedView } from '@/components/KeyboardAttachedView';
import { KeyboardEvents } from '@/components/KeyboardRuntime';
import { formatTime, timeAgo, toPersianDigits as fa } from '@/lib/format';
import {
  answerIndexInSession,
  buildTurnConversationPlan,
  evaluateTurnConversation,
  feedbackForTurnAnswer,
  hasTargetLanguageText,
  missionGateReason,
  promptFor,
  turnStateFromMessages,
  type AnswerChannel,
  type TurnAnswerFeedback,
  type TurnConversationPlan,
  type TurnReport,
  type TurnSlot,
} from '@/lib/turnConversation';
import {
  answersWithSkips, buildRoomReport, conferenceTurnState, guidedAllowed, GUIDED_MAX_LEVEL,
  nextLessonIndex, nextSpeaker, previousLessonIndex, ROOM_MAX_MEMBERS, roomLevelLabel, suggestedMode,
  type RoomContentKind, type RoomMode,
} from '@/lib/conversationRoom';
import { sendRoomEvent } from '@/lib/conversationRoomService';
import { scoreFreeTurn, type FreeTurnScore } from '@/lib/conversationCorrections';
import { ChatVoiceBubble } from '../ui/ChatAttachments';
import RoomAgreementCard from '../rooms/RoomAgreementCard';
import RoomRail from '../rooms/RoomRail';
import RoomSheet, { type RoomSheetTab } from '../rooms/RoomSheet';
import MissionRibbon from '../rooms/MissionRibbon';
import FeedbackDrawer from '../rooms/FeedbackDrawer';
import RoomReportTabs, { type ReportTab } from '../rooms/RoomReportTabs';
import { useLiveCheck } from '../rooms/useLiveCheck';
import { useRoomDraft } from '../rooms/useRoomDraft';
import { useRoomOutbox } from '../rooms/useRoomOutbox';
import { buildMistakeLedger, ledgerBadgeFa } from '@/lib/mistakeLedger';
import { growWindow, transcriptWindow } from '@/lib/transcriptWindow';
import { OUTBOX_STATUS_FA } from '@/lib/roomOutbox';
import RoomSeatsBar from '../rooms/RoomSeatsBar';
import RoomLessonBar from '../rooms/RoomLessonBar';
import RoomComposer from '../rooms/RoomComposer';
import SharedLevelCard from '../rooms/SharedLevelCard';
import RoomLessonList from '../rooms/RoomLessonList';
import { CorrectedText } from '../rooms/CorrectedAnswer';
import { useConversationRoom } from '../rooms/useConversationRoom';
import SupportConversation from './SupportConversation';

const containsRtlScript = (value: string) => /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(value);

/**
 * Languages this screen can actually run. Modern Standard Arabic ('ar') has no
 * turn-conversation course, so a deep link must never cast it into the shared
 * language type and read undefined labels.
 */
const CONVERSATION_LANGUAGES: readonly SharedLanguage[] = ['en', 'ru', 'tr', 'de', 'fr', 'es', 'iq'];
const toConversationLanguage = (value?: string): SharedLanguage | null =>
  value && (CONVERSATION_LANGUAGES as readonly string[]).includes(value) ? (value as SharedLanguage) : null;

/** How long the learner waits for the partner before the solo escape appears. */
const PARTNER_WAIT_MS = 6500;
/** Free conversations still have a rhythm: this many exchanges make one round. */
const FREE_ROUND_TURNS = 5;

const LANGUAGE_LABELS_FA: Record<SharedLanguage, string> = {
  en: 'انگلیسی',
  ru: 'روسی',
  tr: 'ترکی استانبولی',
  de: 'آلمانی',
  fr: 'فرانسوی',
  es: 'اسپانیایی',
  iq: 'عربی عراقی',
};

const TEXT_PLACEHOLDER_BY_LANG: Record<SharedLanguage, string> = {
  en: 'پاسخ انگلیسی این نوبت را بنویس…',
  ru: 'پاسخ روسی این نوبت را به خط سیریلیک بنویس…',
  tr: 'پاسخ ترکی استانبولی این نوبت را بنویس…',
  de: 'پاسخ آلمانی این نوبت را بنویس…',
  fr: 'پاسخ فرانسوی این نوبت را بنویس…',
  es: 'پاسخ اسپانیایی این نوبت را بنویس…',
  iq: 'پاسخ عراقی این نوبت را به عربی بنویس…',
};

const FREE_PLACEHOLDER_BY_LANG: Record<SharedLanguage, string> = {
  en: 'هر چه می‌خواهی به انگلیسی بنویس؛ یک سؤال هم از هم‌صحبت بپرس…',
  ru: 'به روسی و به خط سیریلیک بنویس؛ یک سؤال هم بپرس…',
  tr: 'به ترکی استانبولی بنویس؛ یک سؤال هم بپرس…',
  de: 'به آلمانی بنویس؛ یک سؤال هم بپرس…',
  fr: 'به فرانسوی بنویس؛ یک سؤال هم بپرس…',
  es: 'به اسپانیایی بنویس؛ یک سؤال هم بپرس…',
  iq: 'به عراقی و به عربی بنویس؛ یک سؤال هم بپرس…',
};

type RouteParams = {
  conversationId: string;
  name?: string;
  lessonId?: string;
  lessonTitle?: string;
  levelId?: string;
  situation?: string;
  language?: string;
  support?: string;
  lastSeen?: string;
  partnerLevel?: string;
};

export default function HumanConversationScreen() {
  const params = useLocalSearchParams<RouteParams>();
  const support = params.support === '1' || MANAGEMENT_BUILD || /پشتیبانی|support/i.test(params.name || '');
  if (support) {
    return <SupportConversation conversationId={String(params.conversationId || '')} name={params.name} support={params.support} />;
  }
  return <TurnConversationScreen {...params} conversationId={String(params.conversationId || '')} />;
}

function TurnConversationScreen({
  conversationId,
  name,
  lessonId,
  lessonTitle,
  levelId,
  situation,
  language,
  lastSeen,
  partnerLevel,
}: RouteParams) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<ScrollView>(null);
  const [messages, setMessages] = useState<DirectMessage[]>([]);
  const [myId, setMyId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [contentKind, setContentKind] = useState<RoomContentKind>('text');
  const [ended, setEnded] = useState(false);
  const [keyboardInset, setKeyboardInset] = useState(0);
  const [now, setNow] = useState(Date.now());
  const [scaffoldOpen, setScaffoldOpen] = useState(false);
  const [partnerWaitNudge, setPartnerWaitNudge] = useState(false);
  const [inviting, setInviting] = useState(false);
  const [inviteCode, setInviteCode] = useState<string | null>(null);
  const spokenIdsRef = useRef<Set<string>>(new Set());
  const [spokenVersion, setSpokenVersion] = useState(0);
  const requestedLanguage = toConversationLanguage(language);
  const singleLanguage: SharedLanguage = RUSSIAN_ONLY_BUILD
    ? 'ru'
    : requestedLanguage && isLanguageEnabled(requestedLanguage)
      ? requestedLanguage
      : isLanguageEnabled('en')
        ? 'en'
        : 'ru';
  const [myCompletedByLang, setMyCompletedByLang] = useState<Record<SharedLanguage, CourseLevelId[]> | null>(null);
  const [partnerRawLevel, setPartnerRawLevel] = useState<string | null | undefined>(partnerLevel);
  const [negotiating, setNegotiating] = useState(false);
  // Three-layer structure: the rail opens the sheet, the ribbon opens the
  // mission, the dock opens the feedback drawer. The stage stays untouched.
  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetTab, setSheetTab] = useState<RoomSheetTab>('room');
  const [reportTab, setReportTab] = useState<ReportTab>('room');
  const [ribbonOpen, setRibbonOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedbackMessageId, setFeedbackMessageId] = useState<string | null>(null);
  const [transcriptPages, setTranscriptPages] = useState(1);
  const autoOpenedRef = useRef<string | null>(null);
  const lastQueuedRef = useRef<{ body: string; at: number } | null>(null);
  const keepScrollRef = useRef(false);
  const [choosingLesson, setChoosingLesson] = useState(false);

  useEffect(() => {
    let active = true;
    void myAllCompletedLevels()
      .then((levels) => {
        if (!active) return;
        setMyCompletedByLang(levels);
        void syncMyEnglishLevel(encodeCourseLevels(levels)).catch(() => undefined);
      })
      .catch(() => { if (active) setMyCompletedByLang({ en: [], ru: [], tr: [], de: [], fr: [], es: [], iq: [] }); });
    if (partnerLevel !== undefined) {
      setPartnerRawLevel(partnerLevel);
    } else {
      void getPartnerEnglishLevel(conversationId)
        .then((value) => { if (active) setPartnerRawLevel(value ?? null); })
        .catch(() => { if (active) setPartnerRawLevel(null); });
    }
    return () => { active = false; };
  }, [conversationId, partnerLevel]);

  const levelsReady = myCompletedByLang !== null && partnerRawLevel !== undefined;
  const partnerParsed = useMemo(() => parseStoredCourseLevels(partnerRawLevel), [partnerRawLevel]);
  const myCompleted = myCompletedByLang?.[singleLanguage] ?? [];
  const partnerCompleted = partnerParsed[singleLanguage].completed;
  const levelMatch = useMemo(() => sharedCompletedLevel(myCompleted, partnerCompleted), [myCompleted, partnerCompleted]);
  const sharedLevelId = levelMatch.sharedLevelId;
  const sharedProfile = useMemo(() => levelProfileFor(sharedLevelId), [sharedLevelId]);
  const myHighest = myCompleted.length ? Math.max(...myCompleted) : null;
  const partnerHighest = partnerCompleted.length ? Math.max(...partnerCompleted) : null;
  const partnerId = useMemo(() => {
    const other = messages.find(message => message.senderId && message.senderId !== myId);
    return other?.senderId ?? null;
  }, [messages, myId]);

  // ---- transcript merging (defined early: the room folds sent markers) ------
  const mergeMessages = useCallback((rows: DirectMessage[]) => {
    setMessages((current) => {
      if (!rows.length) return current;
      const byId = new Map(current.map(item => [item.id, item]));
      let changed = false;
      for (const row of rows) {
        if (!byId.has(row.id)) {
          byId.set(row.id, row);
          changed = true;
        }
      }
      if (!changed) return current;
      return [...byId.values()].sort(
        (a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt) || a.id.localeCompare(b.id),
      );
    });
  }, []);

  const addMessage = useCallback((message: DirectMessage) => {
    mergeMessages([message]);
  }, [mergeMessages]);

  // ---- the room ------------------------------------------------------------
  const [roomLessonContext, setRoomLessonContext] = useState<{
    lessons: ReturnType<typeof lessonsOfLevel>;
    lessonIndex: number;
    lesson: ReturnType<typeof findSharedLesson> | null;
    finished: boolean;
    finishedAt: string | null;
  } | null>(null);

  const room = useConversationRoom({
    conversationId,
    messages,
    myId,
    partnerId,
    language: singleLanguage,
    myLevelId: myHighest,
    partnerLevelId: partnerHighest,
    myName: 'شما',
    lessonContext: roomLessonContext,
    minWords: sharedProfile.minWordsFloor,
    enabled: levelsReady,
    onMessage: addMessage,
  });

  // A room runs on the shared level straight away (the shipped behaviour);
  // negotiation is available on request and overrides that level once accepted.
  const settings = room.room.settings;
  const freeMode = room.mode === 'free';
  const guidedMode = room.mode === 'guided';
  const agreedLevelId = (settings?.mode === 'guided' && settings.levelId !== null
    ? settings.levelId
    : Math.min(sharedLevelId, GUIDED_MAX_LEVEL)) as CourseLevelId;
  const effectiveSettings = settings ?? {
    language: singleLanguage,
    mode: room.mode,
    levelId: guidedMode ? agreedLevelId : null,
    lessonId: null,
    lessonIndex: 0,
    autoAdvance: true,
    maxMembers: ROOM_MAX_MEMBERS,
  };
  const negotiationOpen = negotiating || Boolean(room.incoming || room.outgoing);
  const roomLessons = useMemo(() => lessonsOfLevel(agreedLevelId, singleLanguage), [agreedLevelId, singleLanguage]);
  const roomProfile = useMemo(() => levelProfileFor(agreedLevelId), [agreedLevelId]);

  // The lesson marker (new protocol or the shipped `lesson:<id>`) is the single
  // source of truth: both clients resolve the same lesson from it.
  const chosenLessonId = settings?.lessonId ?? null;
  const rawChosenLesson = useMemo(() => findSharedLesson(chosenLessonId), [chosenLessonId]);
  const chosenLesson = rawChosenLesson && rawChosenLesson.language === singleLanguage ? rawChosenLesson : null;
  const lessonIndex = chosenLesson
    ? Math.max(0, roomLessons.findIndex(lesson => lesson.id === chosenLesson.id))
    : Math.max(0, settings?.lessonIndex ?? 0);

  const fallbackPlan = useMemo<TurnConversationPlan>(() => buildTurnConversationPlan({
    conversationId,
    language: singleLanguage,
    lessonTitle,
    situation,
    levelId: Number(levelId || 1),
  }), [conversationId, singleLanguage, lessonTitle, situation, levelId]);

  const lessonPlan = useMemo<TurnConversationPlan | null>(() => (
    chosenLesson && guidedMode && isLanguageEnabled(chosenLesson.language)
      ? buildLessonTurnPlan(chosenLesson, chosenLesson.language)
      : null
  ), [chosenLesson, guidedMode]);

  const plan = lessonPlan ?? fallbackPlan;
  const effectiveLanguage: SharedLanguage = chosenLesson?.language ?? singleLanguage;
  const sessionBoundaryAt = room.room.lessonStartedAt;
  const planLevelId = chosenLesson ? chosenLesson.levelId : agreedLevelId;
  const planMeta = useMemo(() => levelMeta(planLevelId, effectiveLanguage), [planLevelId, effectiveLanguage]);

  // An accepted proposal closes the negotiation sheet on both clients.
  useEffect(() => {
    if (room.explicitAgreement) setNegotiating(false);
  }, [room.explicitAgreement, settings?.levelId, settings?.mode]);

  // A new lesson (or a new agreement) starts a fresh practice.
  useEffect(() => {
    setEnded(false);
    setError(null);
    setScaffoldOpen(false);
    setTranscriptPages(1);
    setRibbonOpen(false);
    setFeedbackOpen(false);
    setPartnerWaitNudge(false);
    spokenIdsRef.current = new Set();
    setSpokenVersion(version => version + 1);
  }, [chosenLessonId, settings?.mode, settings?.levelId]);

  const state = useMemo(
    () => turnStateFromMessages(messages, plan, myId, sessionBoundaryAt),
    [messages, plan, myId, sessionBoundaryAt],
  );
  const spokenMessageIds = useMemo(() => new Set(spokenIdsRef.current), [spokenVersion]);
  const report = useMemo(
    () => evaluateTurnConversation(plan, state, myId, { spokenMessageIds }),
    [plan, state, myId, spokenMessageIds],
  );

  // ---- seats, rotation and the free-conversation round --------------------
  const memberIds = useMemo(() => room.members.map(member => member.id), [room.members]);
  const conference = room.members.length > 2;
  const roomAnswers = useMemo(
    () => answersWithSkips(messages, sessionBoundaryAt),
    [messages, sessionBoundaryAt],
  );
  const missionCount = guidedMode ? plan.turns.length : FREE_ROUND_TURNS;
  const rotation = useMemo(
    () => (conference ? conferenceTurnState(roomAnswers, memberIds, missionCount, myId) : null),
    [conference, roomAnswers, memberIds, missionCount, myId],
  );
  const guidedFinished = guidedMode
    ? (conference ? Boolean(rotation?.finished) : state.finished)
    : false;
  const lastAnswerAt = roomAnswers.length ? roomAnswers[roomAnswers.length - 1].createdAt : null;
  const freeRoundDone = freeMode && roomAnswers.length >= FREE_ROUND_TURNS * Math.max(2, memberIds.length);

  useEffect(() => {
    setRoomLessonContext(guidedMode ? {
      lessons: roomLessons,
      lessonIndex,
      lesson: chosenLesson,
      finished: guidedFinished,
      finishedAt: guidedFinished ? lastAnswerAt : null,
    } : null);
  }, [guidedMode, roomLessons, lessonIndex, chosenLesson, guidedFinished, lastAnswerAt]);

  const readyToTalk = freeMode || Boolean(chosenLesson);
  const myTurn = ended || !readyToTalk
    ? false
    : conference
      ? Boolean(rotation?.myTurn)
      : freeMode
        ? true
        : state.myTurn && !state.finished;

  const latestMyAnswer = useMemo(
    () => [...roomAnswers].reverse().find(message => message.senderId === myId && message.type === 'text' && (message.body || '').trim()) ?? null,
    [roomAnswers, myId],
  );
  const partnerTextBefore = useMemo(() => {
    if (!latestMyAnswer) return null;
    const index = roomAnswers.findIndex(message => message.id === latestMyAnswer.id);
    for (let i = index - 1; i >= 0; i -= 1) {
      const row = roomAnswers[i];
      if (row.senderId !== myId && row.type === 'text' && (row.body || '').trim()) return row.body ?? '';
    }
    return null;
  }, [roomAnswers, latestMyAnswer, myId]);

  const latestCorrection = latestMyAnswer ? room.corrections.get(latestMyAnswer.id) ?? null : null;
  const latestFreeScore = useMemo<FreeTurnScore | null>(() => {
    if (!freeMode || !latestMyAnswer || !latestCorrection) return null;
    return scoreFreeTurn(latestMyAnswer.body || '', latestCorrection, {
      partnerText: partnerTextBefore,
      minWords: roomProfile.minWordsFloor,
    });
  }, [freeMode, latestMyAnswer, latestCorrection, partnerTextBefore, roomProfile.minWordsFloor]);

  const latestFeedback = useMemo<TurnAnswerFeedback | null>(() => {
    if (!lessonPlan || !latestMyAnswer) return null;
    const index = answerIndexInSession(latestMyAnswer, state);
    if (index < 0) return null;
    const missionIndex = Math.floor(index / 2);
    const slot: TurnSlot = index % 2 === 0 ? 0 : 1;
    const prompt = promptFor(plan, missionIndex, slot);
    if (!prompt) return null;
    const previous = index > 0 ? state.sessionAnswers[index - 1] : null;
    const partnerText = previous && previous.senderId !== myId ? previous.body ?? '' : null;
    return feedbackForTurnAnswer(latestMyAnswer.body || '', prompt, {
      channel: spokenMessageIds.has(latestMyAnswer.id) ? 'voice' : 'text',
      partnerText,
    });
  }, [lessonPlan, latestMyAnswer, state, plan, myId, spokenMessageIds]);

  // ---- transcript sync (unchanged behaviour) ------------------------------
  useEffect(() => {
    let active = true;
    let channel: ReturnType<typeof subscribeToMessages> | null = null;
    const syncMessages = async () => {
      try {
        const rows = await listMessages(conversationId);
        if (active) mergeMessages(rows);
      } catch {
        // Keep current transcript if a background refresh fails transiently.
      }
    };
    Promise.all([listMessages(conversationId), currentChatUserId()])
      .then(([rows, userId]) => {
        if (!active) return;
        setMessages(rows);
        setMyId(userId);
        channel = subscribeToMessages(conversationId, addMessage);
        setError(null);
      })
      .catch(cause => { if (active) setError(cause instanceof Error ? cause.message : 'گفت‌وگو باز نشد.'); })
      .finally(() => { if (active) setLoading(false); });
    const pollTimer = setInterval(() => { void syncMessages(); }, 4000);
    const appStateSub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') void syncMessages();
    });
    return () => {
      active = false;
      clearInterval(pollTimer);
      appStateSub.remove();
      void unsubscribeFromMessages(channel);
    };
  }, [conversationId, addMessage, mergeMessages]);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (router.canGoBack()) router.back();
      else router.replace({ pathname: '/conversations', params: { language: singleLanguage } } as never);
      return true;
    });
    return () => subscription.remove();
  }, [router, singleLanguage]);

  useEffect(() => {
    if (Platform.OS === 'web') return;
    const showSub = KeyboardEvents.addListener('keyboardDidShow', event => {
      const lift = Math.max(0, Math.round(event.height - (Platform.OS === 'ios' ? insets.bottom : 0)));
      setKeyboardInset(lift);
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 60);
    });
    const hideSub = KeyboardEvents.addListener('keyboardDidHide', () => {
      setKeyboardInset(0);
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [insets.bottom]);

  useEffect(() => { setError(null); setScaffoldOpen(false); }, [state.missionIndex, state.slot]);

  // A conversation must never dead-end on a silent partner.
  useEffect(() => {
    if (myTurn || guidedFinished || ended || loading || negotiationOpen) {
      setPartnerWaitNudge(false);
      return;
    }
    setPartnerWaitNudge(false);
    const timer = setTimeout(() => setPartnerWaitNudge(true), PARTNER_WAIT_MS);
    return () => clearTimeout(timer);
  }, [myTurn, guidedFinished, roomAnswers.length, ended, loading, negotiationOpen]);

  const online = Boolean(lastSeen && now - Date.parse(lastSeen) < 5 * 60 * 1000);
  const statusText = online ? 'آنلاین' : lastSeen ? `آخرین بازدید ${timeAgo(lastSeen)}` : 'آمادهٔ مکالمه';

  // ---- sending ------------------------------------------------------------
  const sendAnswer = async (raw: string, channel: AnswerChannel = 'text') => {
    const clean = raw.trim();
    if (!clean || !myTurn || ended) return;
    // A double tap must not queue the same sentence twice. The composer itself
    // is never disabled, so the learner can keep typing while a send is in
    // flight, and a *different* sentence always goes through immediately.
    const previous = lastQueuedRef.current;
    if (previous && previous.body === clean && Date.now() - previous.at < 1500) return;
    lastQueuedRef.current = { body: clean, at: Date.now() };
    if (!hasTargetLanguageText(clean, effectiveLanguage)) {
      setError(`برای تمرین، پاسخ را به ${LANGUAGE_LABELS_FA[effectiveLanguage]} بنویس.`);
      draft.update(clean);
      setContentKind('text');
      return;
    }
    // Guided rooms keep the shipped mission gate: an off-topic message opens the
    // lesson scaffold instead of silently advancing the turn. Free rooms have no
    // mission, so nothing is gated there.
    if (guidedMode && !conference && state.currentPrompt) {
      const gateReason = missionGateReason(clean, state.currentPrompt);
      if (gateReason) {
        setError(gateReason);
        draft.update(clean);
        setContentKind('text');
        setScaffoldOpen(true);
        setRibbonOpen(true);
        return;
      }
    }
    setError(null);
    outbox.queue({ kind: 'text', body: clean, scope: draftScope, spoken: channel === 'voice' });
    draft.clear();
    setScaffoldOpen(false);
  };

  const sendVoiceNote = async (uri: string, seconds: number) => {
    if (ended) return;
    setError(null);
    outbox.queue({ kind: 'voice', body: String(seconds), scope: draftScope, mediaUri: uri, seconds });
  };

  const openSoloRoom = () => {
    setPartnerWaitNudge(false);
    router.push({
      pathname: '/dialogue-room/[language]',
      params: { language: effectiveLanguage, ...(chosenLessonId ? { lessonId: chosenLessonId } : {}) },
    } as never);
  };

  const pickLesson = async (id: string, index: number) => {
    if (choosingLesson) return;
    setChoosingLesson(true);
    setError(null);
    const done = await room.chooseLesson(id, index);
    if (done) setSheetOpen(false);
    setChoosingLesson(false);
  };

  const goLesson = async (index: number) => {
    const lesson = roomLessons[index];
    if (!lesson) return;
    await room.chooseLesson(lesson.id, index);
  };

  const confirmEnd = () => {
    if (ended) {
      openReport('room');
      return;
    }
    Alert.alert(
      'پایان مکالمه',
      'گزارش این تمرین ساخته شود؟ بعد از پایان، ارسال پاسخ جدید در این تمرین قفل می‌شود.',
      [
        { text: 'ادامهٔ تمرین', style: 'cancel' },
        { text: 'پایان و گزارش', style: 'default', onPress: () => {
          setEnded(true);
          openReport('room');
          void sendRoomEvent(conversationId, { kind: 'end', by: myId ?? '' }).then(addMessage).catch(() => undefined);
        } },
      ],
    );
  };

  const confirmLeave = () => {
    Alert.alert(
      'ترک اتاق',
      'از این اتاق خارج می‌شوی؛ گفت‌وگوهای ثبت‌شده باقی می‌مانند و هم‌صحبت می‌تواند ادامه دهد یا نفر تازه دعوت کند.',
      [
        { text: 'می‌مانم', style: 'cancel' },
        { text: 'ترک اتاق', style: 'destructive', onPress: () => {
          void room.leave().then(() => {
            router.replace({ pathname: '/conversations', params: { language: singleLanguage } } as never);
          });
        } },
      ],
    );
  };

  const inviteToRoom = async () => {
    if (inviting) return;
    setInviting(true);
    setError(null);
    try {
      const code = await createRoomInvite(conversationId);
      setInviteCode(code);
      const text = `کد اتاق مکالمهٔ ${LANGUAGE_LABELS_FA[singleLanguage]}: ${code}\nدر «مکالمه‌ها → پیوستن با کد» واردش کن.`;
      if (Platform.OS === 'web') {
        Alert.alert('کد دعوت اتاق', text);
      } else {
        await Share.share({ message: text });
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'کد دعوت ساخته نشد.');
    } finally {
      setInviting(false);
    }
  };

  const skipTurn = () => {
    if (!myId || !rotation?.myTurn) return;
    void sendRoomEvent(conversationId, { kind: 'skip', by: myId, seat: myId }).then(addMessage).catch(() => undefined);
  };

  // ---- room report --------------------------------------------------------
  const roomReport = useMemo(() => {
    const perMember = memberIds.map(id => {
      const mine = roomAnswers.filter(message => message.senderId === id);
      const texts = mine.filter(message => message.type === 'text' && (message.body || '').trim());
      const voiceNotes = mine.filter(message => message.type === 'voice').length;
      let scoreSum = 0;
      let words = 0;
      let errors = 0;
      let warnings = 0;
      let spoken = 0;
      for (const message of texts) {
        const correction = id === myId ? room.corrections.get(message.id) : undefined;
        const wordCount = (message.body || '').trim().split(/\s+/).filter(Boolean).length;
        words += wordCount;
        if (correction) {
          errors += correction.errorCount;
          warnings += correction.warnCount;
          scoreSum += freeMode
            ? scoreFreeTurn(message.body || '', correction, { minWords: roomProfile.minWordsFloor }).score
            : correction.quality;
        } else {
          // Another member's answers are not re-scored on my device; their words
          // and volume are counted, and their score stays honest at zero.
          scoreSum += 0;
        }
        if (spokenMessageIds.has(message.id)) spoken += 1;
      }
      return {
        id,
        answers: texts.length,
        words,
        score: texts.length ? Math.round(scoreSum / texts.length) : 0,
        errors,
        warnings,
        spoken,
        voiceNotes,
      };
    });
    return buildRoomReport(room.room, perMember, lessonIndex + (guidedFinished ? 1 : 0));
  }, [memberIds, roomAnswers, myId, room.corrections, room.room, freeMode, roomProfile.minWordsFloor, spokenMessageIds, lessonIndex, guidedFinished]);

  // ---- draft, outbox, live check, ledger ----------------------------------
  const draftScope = chosenLessonId ?? (freeMode ? 'free' : 'room');
  const draft = useRoomDraft(conversationId, draftScope);
  const outbox = useRoomOutbox(conversationId, (message, entry) => {
    if (entry.spoken) {
      spokenIdsRef.current.add(message.id);
      setSpokenVersion(version => version + 1);
    }
    addMessage(message);
  });
  const liveCheck = useLiveCheck({
    text: draft.text,
    language: effectiveLanguage,
    vocabulary: room.vocabulary,
    minWords: roomProfile.minWordsFloor,
    model: guidedMode ? state.currentPrompt?.sample ?? null : null,
    enabled: contentKind === 'text' && myTurn,
  });

  const ledger = useMemo(() => buildMistakeLedger(
    roomAnswers
      .filter(message => message.senderId === myId && room.corrections.has(message.id))
      .map(message => ({ id: message.id, result: room.corrections.get(message.id)! })),
  ), [roomAnswers, myId, room.corrections]);

  const openSheet = (tab: RoomSheetTab) => { setSheetTab(tab); setSheetOpen(true); };
  const closeSheet = () => { setSheetOpen(false); setNegotiating(false); };
  const openReport = (tab: ReportTab) => { setReportTab(tab); openSheet('report'); };
  const openFeedback = (messageId?: string) => {
    setFeedbackMessageId(messageId ?? latestMyAnswer?.id ?? null);
    setFeedbackOpen(true);
  };

  // A pending proposal or an unchosen lesson opens the matching tab once, so
  // the shipped entry flow is preserved without stacking cards on the stage.
  const entrySignature = `${room.incoming?.id ?? ''}|${room.outgoing?.id ?? ''}|${guidedMode && !chosenLesson ? 'pick' : ''}`;
  useEffect(() => {
    if (loading || !levelsReady) return;
    if (autoOpenedRef.current === entrySignature) return;
    autoOpenedRef.current = entrySignature;
    if (room.incoming || room.outgoing || negotiating) { setSheetTab('level'); setSheetOpen(true); return; }
    if (guidedMode && !chosenLesson) { setSheetTab('lessons'); setSheetOpen(true); }
  }, [entrySignature, loading, levelsReady, room.incoming, room.outgoing, negotiating, guidedMode, chosenLesson]);

  const feedbackCorrection = feedbackMessageId ? room.corrections.get(feedbackMessageId) ?? null : latestCorrection;
  const feedbackAnswer = feedbackMessageId
    ? roomAnswers.find(message => message.id === feedbackMessageId) ?? null
    : latestMyAnswer;
  const feedbackFreeScore = useMemo<FreeTurnScore | null>(() => {
    if (!freeMode || !feedbackAnswer || !feedbackCorrection) return null;
    return scoreFreeTurn(feedbackAnswer.body || '', feedbackCorrection, {
      partnerText: partnerTextBefore,
      minWords: roomProfile.minWordsFloor,
    });
  }, [freeMode, feedbackAnswer, feedbackCorrection, partnerTextBefore, roomProfile.minWordsFloor]);

  // ---- render: rail · ribbon · stage · dock -------------------------------
  const displayAnswers = guidedMode && !conference ? state.sessionAnswers : roomAnswers;
  const levelFinished = guidedMode && guidedFinished && lessonIndex >= roomLessons.length - 1;
  const speakerId = conference ? rotation?.speakerId ?? null : (myTurn ? myId : partnerId);
  const nextSpeakerId = conference && rotation ? nextSpeaker(rotation) : null;
  const window = transcriptWindow(displayAnswers.length, transcriptPages);
  const visibleAnswers = displayAnswers.slice(window.start, window.end);
  const groupSize = conference ? Math.max(1, memberIds.length) : 2;
  const missionPrompt = conference
    ? promptFor(plan, rotation?.missionIndex ?? 0, 0)
    : state.currentPrompt;
  const scopeEntries = outbox.entries.filter(entry => entry.scope === draftScope);
  const railSpeakerName = speakerId === myId ? 'شما' : room.members.find(member => member.id === speakerId)?.name || name || null;

  const sheetPanels = {
    room: (
      <>
        <RoomSeatsBar
          members={room.members}
          myId={myId}
          hostId={room.room.hostId}
          speakerId={speakerId}
          speakerLabel={!conference ? (myTurn ? 'شما' : (name || 'هم‌صحبت')) : null}
          nextSpeakerId={nextSpeakerId}
          maxMembers={settings?.maxMembers ?? ROOM_MAX_MEMBERS}
          inviting={inviting}
          onInvite={() => void inviteToRoom()}
          onLeave={confirmLeave}
          onSkip={skipTurn}
          onNegotiate={() => { setNegotiating(true); setSheetTab('level'); }}
          partnerFallback={{ name: name || 'هم‌صحبت', levelId: partnerHighest }}
          canSkip={Boolean(conference && rotation?.myTurn && !ended)}
        />
        {inviteCode ? (
          <Pressable accessibilityRole="button" accessibilityLabel="بستن کد دعوت" style={styles.inviteBanner} onPress={() => setInviteCode(null)}>
            <Text style={styles.inviteText}>کد دعوت این اتاق: {fa(inviteCode)} — برای هم‌صحبت بفرست (برای بستن، ضربه بزن).</Text>
          </Pressable>
        ) : null}
        {guidedMode ? (
          <RoomLessonBar
            lessonIndex={lessonIndex}
            lessonCount={roomLessons.length}
            lessonTitle={chosenLesson?.title ?? 'درس این سطح را انتخاب کن'}
            levelLabel={cefrOfLevel(agreedLevelId)}
            autoAdvance={settings?.autoAdvance ?? true}
            countdown={room.countdown}
            paused={room.advancePaused}
            levelFinished={levelFinished}
            busy={choosingLesson || room.busy}
            onToggleAuto={on => void room.toggleAutoAdvance(on)}
            onPauseCountdown={room.setAdvancePaused}
            onPrevious={() => void goLesson(previousLessonIndex(lessonIndex, roomLessons.length))}
            onNext={() => void goLesson(nextLessonIndex(lessonIndex, roomLessons.length).index)}
            onOpenList={() => setSheetTab('lessons')}
            onReport={() => openReport('room')}
          />
        ) : null}
        {scopeEntries.length ? (
          <View style={styles.queueCard}>
            <Text style={styles.queueTitle}>{fa(scopeEntries.length)} پیام در صف ارسال</Text>
            {scopeEntries.map(entry => (
              <View key={entry.id} style={styles.queueRow}>
                <Text style={styles.queueBody} numberOfLines={1}>{entry.kind === 'voice' ? 'پیام صوتی' : entry.body}</Text>
                <Text style={styles.queueStatus}>{OUTBOX_STATUS_FA[entry.status]}</Text>
                <Pressable accessibilityRole="button" accessibilityLabel="تلاش دوبارهٔ ارسال" style={styles.queueButton} onPress={() => outbox.retry(entry.id)}>
                  <RefreshCw size={12} color={Colors.primary[600]} />
                </Pressable>
                <Pressable accessibilityRole="button" accessibilityLabel="حذف پیام در صف" style={styles.queueButton} onPress={() => outbox.discard(entry.id)}>
                  <Trash2 size={12} color={Colors.error[700]} />
                </Pressable>
              </View>
            ))}
          </View>
        ) : null}
      </>
    ),
    level: (
      <>
        <RoomAgreementCard
          language={singleLanguage}
          languageLabelFa={LANGUAGE_LABELS_FA[singleLanguage]}
          members={room.members}
          myId={myId}
          partnerName={name || 'هم‌صحبت'}
          myCompleted={myCompleted}
          partnerCompleted={partnerCompleted}
          incoming={room.incoming}
          outgoing={room.outgoing}
          suggestedMode={suggestedMode(room.levelHints)}
          busy={room.busy}
          onPropose={(mode: RoomMode, level: CourseLevelId | null, note?: string) => void room.propose(mode, level, note)}
          onRespond={(proposal, accept) => void room.respond(proposal, accept)}
        />
        {room.error ? <Text accessibilityRole="alert" style={styles.error}>{room.error}</Text> : null}
        <SharedLevelCard
          languageLabelFa={LANGUAGE_LABELS_FA[singleLanguage]}
          language={singleLanguage}
          sharedLevelId={sharedLevelId}
          sharedProfile={sharedProfile}
          levelMatch={levelMatch}
          showBackToChat={false}
          onBackToChat={() => setSheetOpen(false)}
        />
        <Text style={styles.pickerNote}>
          {guidedAllowed(room.levelHints)
            ? 'پس از توافق، همهٔ درس‌های همان سطح برای هر دو باز می‌شود و درس‌ها خودکار جلو می‌روند.'
            : 'در مکالمهٔ آزاد متن درس نمایش داده نمی‌شود؛ فقط جمله‌های خودتان و بررسی محلی خطاها.'}
        </Text>
        <Pressable accessibilityRole="button" accessibilityLabel="بازگشت به مکالمه بدون تغییر سطح" style={styles.backToChatBtn} onPress={() => { setNegotiating(false); setSheetOpen(false); }}>
          <Text style={styles.backToChatText}>بازگشت به مکالمهٔ فعلی</Text>
        </Pressable>
      </>
    ),
    lessons: (
      <>
        <SharedLevelCard
          languageLabelFa={LANGUAGE_LABELS_FA[singleLanguage]}
          language={singleLanguage}
          sharedLevelId={agreedLevelId}
          sharedProfile={roomProfile}
          levelMatch={levelMatch}
          showBackToChat={Boolean(chosenLesson)}
          onBackToChat={() => setSheetOpen(false)}
        />
        <RoomLessonList
          languageLabelFa={LANGUAGE_LABELS_FA[singleLanguage]}
          language={singleLanguage}
          levelId={agreedLevelId}
          lessons={roomLessons}
          profile={roomProfile}
          chosenLessonId={chosenLessonId}
          choosing={choosingLesson || room.busy}
          onPick={(id, index) => void pickLesson(id, index)}
        />
        {room.error ? <Text accessibilityRole="alert" style={styles.error}>{room.error}</Text> : null}
      </>
    ),
    report: (
      <RoomReportTabs
        roomReport={roomReport}
        turnReport={lessonPlan ? report : null}
        plan={lessonPlan ? plan : null}
        ledger={ledger}
        initialTab={reportTab}
        onClose={() => setSheetOpen(false)}
        onInvite={() => { setSheetOpen(false); void inviteToRoom(); }}
        onJump={messageId => { setSheetOpen(false); openFeedback(messageId); }}
        onBack={() => router.replace({ pathname: '/conversations', params: { language: singleLanguage } } as never)}
      />
    ),
  };

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <ChatBackButton fallback={`/conversations?language=${singleLanguage}`} />
        <View style={styles.avatar}><UserRound size={21} color={Colors.primary[300]} /></View>
        <View style={styles.headerText}>
          <Text style={[styles.name, containsRtlScript(name || 'مخاطب') ? styles.rtlText : styles.ltrText]}>{name || 'مخاطب'}</Text>
          <View style={styles.statusRow}>
            <View style={[styles.onlineDot, !online && styles.onlineDotOff]} />
            <Text style={styles.statusText}>{statusText}</Text>
          </View>
        </View>
      </View>

      {loading || !levelsReady ? (
        <View style={styles.center}>
          <ActivityIndicator color={Colors.primary[400]} />
          <Text style={styles.centerText}>{loading ? 'در حال بازکردن گفت‌وگو…' : 'در حال آماده‌سازی درس‌های سطح مشترک…'}</Text>
        </View>
      ) : (
        <>
          <RoomRail
            members={room.members}
            myId={myId}
            hostId={room.room.hostId}
            speakerId={speakerId}
            levelLabel={roomLevelLabel(effectiveSettings)}
            modeLabel={guidedMode ? 'درس‌به‌درس' : 'آزاد'}
            lessonIndex={lessonIndex}
            lessonCount={guidedMode ? roomLessons.length : 0}
            lessonProgress={conference ? rotation?.progress ?? 0 : state.progress}
            guided={guidedMode}
            countdown={room.countdown}
            paused={room.advancePaused}
            partnerFallback={{ name: name || 'هم‌صحبت', levelId: partnerHighest }}
            pendingLabel={scopeEntries.length ? String(scopeEntries.length) : null}
            mistakeBadge={ledger.errors || ledger.warnings ? ledgerBadgeFa(ledger) : null}
            onOpen={() => openSheet('room')}
            onInvite={() => void inviteToRoom()}
            onLeave={confirmLeave}
            onPauseCountdown={room.setAdvancePaused}
          />

          {guidedMode && lessonPlan ? (
            <MissionRibbon
              plan={plan}
              planMeta={planMeta}
              state={state}
              ended={ended}
              languageLabelFa={LANGUAGE_LABELS_FA[effectiveLanguage]}
              expanded={ribbonOpen}
              scaffoldOpen={scaffoldOpen}
              missionIndex={conference ? rotation?.missionIndex ?? 0 : state.missionIndex}
              missionCount={plan.turns.length}
              promptText={missionPrompt?.text ?? null}
              onToggle={() => setRibbonOpen(open => !open)}
              onChangeLesson={() => openSheet('lessons')}
            />
          ) : guidedMode ? (
            <Pressable accessibilityRole="button" accessibilityLabel="انتخاب درس این سطح" style={styles.pickRibbon} onPress={() => openSheet('lessons')}>
              <ListChecks size={13} color={Colors.primary[600]} />
              <Text style={styles.pickRibbonText}>برای شروع، یکی از درس‌های سطح {cefrOfLevel(agreedLevelId)} را انتخاب کن.</Text>
              <ChevronUp size={13} color={Colors.primary[600]} />
            </Pressable>
          ) : (
            <View style={styles.freeRibbon}>
              <Text style={styles.freeRibbonTitle}>مکالمهٔ آزاد · بدون متن درس</Text>
              {partnerTextBefore ? (
                <Text style={[styles.freeRibbonEcho, containsRtlScript(partnerTextBefore) ? styles.rtlText : styles.ltrText]} numberOfLines={1}>
                  {partnerTextBefore}
                </Text>
              ) : (
                <Text style={styles.freeRibbonHint}>هر چه می‌خواهی بگو؛ خطاهایت قرمز و امتیازت زیر پاسخ می‌آید.</Text>
              )}
            </View>
          )}

          <ScrollView
            ref={scrollRef}
            style={styles.messages}
            contentContainerStyle={[styles.messageContent, keyboardInset > 0 && { paddingBottom: keyboardInset + Spacing.sm }]}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
            automaticallyAdjustKeyboardInsets={Platform.OS === 'ios'}
            onContentSizeChange={() => {
              // Revealing older pages must not yank the learner back down.
              if (keepScrollRef.current) { keepScrollRef.current = false; return; }
              scrollRef.current?.scrollToEnd({ animated: true });
            }}
          >
            {window.hasOlder ? (
              <Pressable accessibilityRole="button" accessibilityLabel="نمایش پیام‌های قدیمی‌تر" style={styles.olderButton} onPress={() => { keepScrollRef.current = true; setTranscriptPages(pages => growWindow(pages)); }}>
                <Text style={styles.olderText}>نمایش {fa(window.hiddenBefore)} پیام قدیمی‌تر</Text>
              </Pressable>
            ) : null}

            {room.room.endedAt && !ended ? (
              <View style={styles.partnerEndedNote}>
                <Text style={styles.partnerEndedText}>هم‌صحبت این نشست را پایان داد و گزارش گرفت. تو می‌توانی ادامه بدهی یا خودت گزارش بگیری.</Text>
              </View>
            ) : null}

            {!displayAnswers.length && !scopeEntries.length ? (
              <View style={styles.empty}>
                <Text style={styles.emptyTitle}>گفت‌وگو هنوز شروع نشده</Text>
                <Text style={styles.emptyDesc}>
                  {!readyToTalk
                    ? 'از نوار بالا یک درس انتخاب کن تا مکالمه شروع شود.'
                    : myTurn ? 'نوبت شماست؛ اولین جمله را بگو تا گفت‌وگو شروع شود.' : 'نوبت هم‌صحبت است؛ منتظر اولین جملهٔ او بمان.'}
                </Text>
              </View>
            ) : visibleAnswers.map((message, offset) => {
              const index = window.start + offset;
              const mine = message.senderId === myId;
              const sender = room.members.find(member => member.id === message.senderId);
              const correction = mine ? room.corrections.get(message.id) : undefined;
              const missionIndex = Math.floor(index / groupSize);
              const turn = guidedMode ? plan.turns[missionIndex] : null;
              const showDivider = index % groupSize === 0 && (turn || freeMode);
              if (!(message.body || '').trim() && message.type !== 'voice') {
                return (
                  <View key={message.id} style={styles.skipRow}>
                    <Text style={styles.skipText}>{sender?.name || 'هم‌صحبت'} این نوبت را رد کرد.</Text>
                  </View>
                );
              }
              return (
                <View key={message.id}>
                  {showDivider ? (
                    <View style={styles.turnDivider}>
                      <Text style={styles.turnDividerText}>
                        {turn ? `نوبت ${fa(missionIndex + 1)} · ${turn.focusFa}` : `دور ${fa(missionIndex + 1)} گفت‌وگو`}
                      </Text>
                    </View>
                  ) : null}
                  <View style={[styles.bubble, mine ? styles.mine : styles.theirs]}>
                    <Text style={styles.bubbleName}>{mine ? 'شما' : (sender?.name || name || 'مخاطب')}</Text>
                    {message.type === 'voice' ? (
                      <ChatVoiceBubble message={message} mine={mine} />
                    ) : correction ? (
                      <CorrectedText result={correction} baseStyle={styles.messageText} />
                    ) : (
                      <Text style={[styles.messageText, containsRtlScript(message.body || '') ? styles.rtlText : styles.ltrText]}>{message.body}</Text>
                    )}
                    {mine && correction ? (
                      <Pressable accessibilityRole="button" accessibilityLabel="بازکردن بازخورد این پاسخ" style={styles.bubbleScoreRow} onPress={() => openFeedback(message.id)}>
                        <Text style={[styles.bubbleScore, correction.errorCount ? styles.bubbleScoreLow : styles.bubbleScoreGood]}>
                          {fa(correction.quality)}٪ نوشتار
                        </Text>
                        {correction.errorCount ? <Text style={styles.bubbleErrors}>{fa(correction.errorCount)} واژهٔ قرمز</Text> : null}
                        <Text style={styles.bubbleLocal}>بررسی محلی · بازخورد</Text>
                      </Pressable>
                    ) : null}
                    <Text style={styles.time}>{formatTime(message.createdAt)}</Text>
                  </View>
                </View>
              );
            })}

            {scopeEntries.map(entry => (
              <View key={entry.id} style={[styles.bubble, styles.mine, styles.pendingBubble]}>
                <Text style={styles.bubbleName}>شما</Text>
                <Text style={[styles.messageText, containsRtlScript(entry.body) ? styles.rtlText : styles.ltrText]}>
                  {entry.kind === 'voice' ? 'پیام صوتی در صف' : entry.body}
                </Text>
                <Pressable accessibilityRole="button" accessibilityLabel="تلاش دوبارهٔ ارسال" style={styles.pendingRow} onPress={() => outbox.retry(entry.id)}>
                  <RefreshCw size={11} color={Colors.primary[600]} />
                  <Text style={styles.pendingText}>{OUTBOX_STATUS_FA[entry.status]}</Text>
                </Pressable>
              </View>
            ))}

            {(guidedFinished || freeRoundDone) && !ended ? (
              <View style={styles.finishedCard}>
                <Text style={styles.finishedTitle}>{guidedFinished ? 'این درس تمام شد' : 'یک دور کامل گفت‌وگو انجام شد'}</Text>
                <Text style={styles.finishedText}>
                  {guidedFinished
                    ? room.countdown !== null ? 'درس بعدی خودکار شروع می‌شود.' : 'می‌توانی درس بعدی را دستی شروع کنی یا گزارش بگیری.'
                    : 'می‌توانی ادامه بدهی یا گزارش این نشست را ببینی.'}
                </Text>
                <Pressable accessibilityRole="button" accessibilityLabel="گزارش این درس" style={styles.lessonReportButton} onPress={() => openReport(lessonPlan ? 'lesson' : 'room')}>
                  <BarChart3 size={14} color={Colors.primary[600]} />
                  <Text style={styles.lessonReportText}>گزارش و دفتر خطا</Text>
                </Pressable>
              </View>
            ) : null}
          </ScrollView>

          <KeyboardAttachedView>
            {ended ? (
              <View style={styles.answerCard}>
                <View style={styles.endedRow}>
                  <View style={styles.endedCopy}>
                    <Text style={styles.endedTitle}>مکالمه پایان یافت</Text>
                    <Text style={styles.endedText}>گزارش این نشست آماده است.</Text>
                  </View>
                  <View style={styles.endedActions}>
                    <Pressable accessibilityRole="button" accessibilityLabel="گزارش اتاق" style={styles.reportButton} onPress={() => openReport('room')}>
                      <BarChart3 size={16} color="#FFFFFF" />
                      <Text style={styles.reportButtonText}>گزارش اتاق</Text>
                    </Pressable>
                    {lessonPlan ? (
                      <Pressable accessibilityRole="button" accessibilityLabel="گزارش این درس" style={styles.lessonReportButton} onPress={() => openReport('lesson')}>
                        <Text style={styles.lessonReportText}>گزارش این درس</Text>
                      </Pressable>
                    ) : null}
                  </View>
                </View>
              </View>
            ) : (
              <RoomComposer
                mode={contentKind}
                onModeChange={setContentKind}
                value={draft.text}
                onValueChange={draft.update}
                placeholder={freeMode ? FREE_PLACEHOLDER_BY_LANG[effectiveLanguage] : TEXT_PLACEHOLDER_BY_LANG[effectiveLanguage]}
                rtl={containsRtlScript(draft.text || 'پاسخ')}
                speechLocale={findLanguageEntry(effectiveLanguage)?.speechLocale ?? 'en-US'}
                speechContext={freeMode ? [] : [...(state.currentPrompt?.cues ?? [])]}
                disabled={false}
                sending={false}
                canSend={myTurn && Boolean(draft.text.trim())}
                draftRestored={draft.restored}
                liveCheck={liveCheck}
                onOpenFeedback={latestMyAnswer ? () => openFeedback() : undefined}
                feedbackLabel={latestCorrection ? `بازخورد · ${fa(latestFreeScore?.score ?? latestCorrection.quality)}٪` : 'بازخورد'}
                waitingLabel={myTurn ? null : (!readyToTalk
                  ? 'برای شروع، درس این سطح را انتخاب کن.'
                  : partnerWaitNudge
                    ? 'هم‌صحبت هنوز پاسخ نداده. می‌توانی منتظر بمانی یا همین درس را تنها تمرین کنی.'
                    : conference && railSpeakerName
                      ? `نوبت ${railSpeakerName} است؛ پس از او نوبت تو می‌رسد.`
                      : 'نوبت هم‌صحبت است؛ منتظر پاسخ او بمان.')}
                onSendText={text => void sendAnswer(text, 'text')}
                onSendSpeech={text => void sendAnswer(text, 'voice')}
                onSendVoice={sendVoiceNote}
                onEnd={confirmEnd}
                error={error ?? room.error}
                extraAction={!readyToTalk ? (
                  <Pressable accessibilityRole="button" accessibilityLabel="انتخاب درس این سطح" style={styles.soloButton} onPress={() => openSheet('lessons')}>
                    <Text style={styles.soloButtonText}>انتخاب درس</Text>
                  </Pressable>
                ) : partnerWaitNudge && guidedMode ? (
                  <Pressable accessibilityRole="button" accessibilityLabel="تمرین تنها در اتاق مکالمه" style={styles.soloButton} onPress={openSoloRoom}>
                    <Text style={styles.soloButtonText}>تمرین تنها در اتاق مکالمه</Text>
                  </Pressable>
                ) : undefined}
              />
            )}
          </KeyboardAttachedView>
        </>
      )}

      <RoomSheet
        visible={sheetOpen}
        tab={sheetTab}
        onTab={setSheetTab}
        onClose={closeSheet}
        panels={sheetPanels}
      />

      <FeedbackDrawer
        visible={feedbackOpen && Boolean(feedbackCorrection)}
        onClose={() => setFeedbackOpen(false)}
        correction={feedbackCorrection}
        freeScore={feedbackFreeScore}
        turnFeedback={feedbackAnswer?.id === latestMyAnswer?.id ? latestFeedback : null}
        canResend={myTurn}
        onResend={text => void sendAnswer(text, 'text')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F7F8FC' },
  header: { paddingTop: 9, paddingHorizontal: Spacing.md, paddingBottom: 9, minHeight: 56, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#E8EAF2', flexDirection: 'row-reverse', alignItems: 'center', gap: Spacing.sm },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.primary[500] + '15', borderWidth: 1, borderColor: Colors.primary[500] + '30', alignItems: 'center', justifyContent: 'center' },
  headerText: { flex: 1 },
  name: { fontSize: Typography.sizes.md, fontWeight: Typography.weights.bold, color: Colors.neutral[0] },
  statusRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 5, marginTop: 2 },
  onlineDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: Colors.success[500] },
  onlineDotOff: { backgroundColor: Colors.neutral[500] },
  statusText: { fontFamily: Typography.fontFamily, fontSize: 10, color: Colors.neutral[600], textAlign: 'right' },
  headerLevel: { fontFamily: Typography.fontFamily, fontSize: 9.5, color: Colors.primary[600] },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.sm },
  centerText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, color: Colors.neutral[600] },
  topStage: { backgroundColor: '#F7F8FC', paddingBottom: 6, borderBottomWidth: 1, borderBottomColor: '#E6E9F2', gap: 5 },
  inviteBanner: { marginHorizontal: Spacing.md, marginTop: 6, padding: 8, borderRadius: Radius.md, backgroundColor: '#FFFBEB', borderWidth: 1, borderColor: '#FCD34D' },
  inviteText: { fontFamily: Typography.fontFamily, fontSize: 10.5, lineHeight: 17, color: Colors.warning[800], textAlign: 'right' },
  conferenceMission: { marginHorizontal: Spacing.md, padding: 10, borderRadius: Radius.md, backgroundColor: '#FFFCF5', borderWidth: 1, borderColor: Colors.warning[500] + '40', gap: 4 },
  conferenceKicker: { fontFamily: Typography.boldFontFamily, fontSize: 10, color: Colors.warning[700], textAlign: 'right' },
  conferenceText: { fontFamily: Typography.latinFontFamily, fontSize: 13.5, lineHeight: 20, fontWeight: '700', color: '#1F2937', textAlign: 'left', writingDirection: 'ltr' },
  conferenceHint: { fontFamily: Typography.fontFamily, fontSize: 10.5, lineHeight: 17, color: Colors.neutral[200], textAlign: 'right' },
  freeCard: { marginHorizontal: Spacing.md, marginTop: 5, padding: Spacing.sm, borderRadius: Radius.md, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E3E7F3', gap: 4 },
  freeKicker: { fontFamily: Typography.boldFontFamily, fontSize: 10, color: Colors.primary[600], textAlign: 'right' },
  freeTitle: { fontFamily: Typography.boldFontFamily, fontSize: 12.5, color: '#211A68', textAlign: 'right' },
  freeHint: { fontFamily: Typography.fontFamily, fontSize: 10.5, lineHeight: 18, color: '#7C8AA5', textAlign: 'right' },
  freeEcho: { backgroundColor: '#F8FAFF', borderRadius: Radius.sm, borderWidth: 1, borderColor: '#E8EDF4', padding: 6, gap: 2 },
  freeEchoLabel: { fontFamily: Typography.fontFamily, fontSize: 9, color: '#A8B2C4', textAlign: 'right' },
  freeEchoText: { fontSize: 12, lineHeight: 19, color: '#334155' },
  messages: { flex: 1, minHeight: 0 },
  messageContent: { paddingHorizontal: Spacing.md, paddingTop: 16, paddingBottom: 16, gap: 12 },
  lessonIntroCard: { paddingHorizontal: 11, paddingVertical: 8, borderRadius: Radius.md, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E8EAF2' },
  lessonIntroText: { fontFamily: Typography.fontFamily, fontSize: 11, lineHeight: 18, color: Colors.neutral[300], textAlign: 'right' },
  empty: { minHeight: 100, alignItems: 'center', justifyContent: 'center', gap: 4 },
  emptyTitle: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.md, fontWeight: Typography.weights.bold, color: Colors.neutral[200] },
  emptyDesc: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, color: Colors.neutral[600], textAlign: 'center' },
  historyNote: { padding: 9, borderRadius: Radius.md, backgroundColor: '#F1F5F9', borderWidth: 1, borderColor: '#E2E8F0' },
  partnerEndedNote: { padding: 9, borderRadius: Radius.md, backgroundColor: '#FFFBEB', borderWidth: 1, borderColor: '#FCD34D' },
  partnerEndedText: { fontFamily: Typography.fontFamily, fontSize: 10, lineHeight: 18, color: Colors.warning[800], textAlign: 'right' },
  historyNoteText: { fontFamily: Typography.fontFamily, fontSize: 10, lineHeight: 18, color: Colors.neutral[500], textAlign: 'right' },
  turnDivider: { alignSelf: 'center', paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radius.full, backgroundColor: '#EEF0F6' },
  turnDividerText: { fontFamily: Typography.fontFamily, fontSize: 9, color: Colors.neutral[500] },
  skipRow: { alignSelf: 'center', paddingHorizontal: 10, paddingVertical: 3, borderRadius: Radius.full, backgroundColor: '#F5F7FB', borderWidth: 1, borderColor: '#E0E6EF' },
  skipText: { fontFamily: Typography.fontFamily, fontSize: 9, color: '#7C8AA5' },
  bubble: { maxWidth: '84%', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 11, borderWidth: 1, gap: 4 },
  mine: { alignSelf: 'flex-end', backgroundColor: '#EEF0FF', borderColor: '#DCDFFF', borderBottomRightRadius: 6 },
  theirs: { alignSelf: 'flex-start', backgroundColor: '#FFFFFF', borderColor: '#E5E7EF', borderBottomLeftRadius: 6 },
  bubbleName: { fontFamily: Typography.fontFamily, fontSize: 9, color: Colors.neutral[500] },
  messageText: { fontSize: 15, lineHeight: 23, color: '#1F2937' },
  rtlText: { fontFamily: Typography.fontFamily, textAlign: 'right', writingDirection: 'rtl' },
  ltrText: { fontFamily: Typography.latinFontFamily, fontWeight: '700', textAlign: 'left', writingDirection: 'ltr' },
  bubbleScoreRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 5, flexWrap: 'wrap', marginTop: 2 },
  bubbleScore: { fontFamily: Typography.boldFontFamily, fontSize: 9, paddingHorizontal: 6, paddingVertical: 2, borderRadius: Radius.full, overflow: 'hidden' },
  bubbleScoreGood: { color: Colors.accent[700], backgroundColor: '#ECFDF8' },
  bubbleScoreLow: { color: '#B91C1C', backgroundColor: '#FEF2F2' },
  bubbleErrors: { fontFamily: Typography.fontFamily, fontSize: 9, color: '#B91C1C' },
  bubbleLocal: { fontFamily: Typography.fontFamily, fontSize: 8.5, color: '#A8B2C4' },
  time: { fontFamily: Typography.fontFamily, fontSize: 10, color: '#6B7280', marginTop: 5, textAlign: 'left' },
  feedbackCard: { flexDirection: 'row-reverse', alignItems: 'center', gap: Spacing.sm, marginTop: 2, padding: 10, borderRadius: Radius.lg, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: Colors.primary[500] + '25' },
  scoreBadge: { minWidth: 48, minHeight: 34, borderRadius: 17, paddingHorizontal: 8, paddingVertical: 4, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.primary[500] + '12' },
  scoreText: { fontFamily: Typography.boldFontFamily, fontSize: 12, lineHeight: 18, color: Colors.primary[600], includeFontPadding: false },
  feedbackCopy: { flex: 1, gap: 2 },
  feedbackKicker: { fontFamily: Typography.fontFamily, fontSize: 9, color: Colors.neutral[500], textAlign: 'right' },
  feedbackPositive: { fontFamily: Typography.fontFamily, fontSize: 11, lineHeight: 17, color: Colors.success[700], textAlign: 'right' },
  feedbackCorrection: { fontFamily: Typography.fontFamily, fontSize: 11, lineHeight: 17, color: Colors.warning[700], textAlign: 'right' },
  feedbackMetrics: { flexDirection: 'row-reverse', gap: 5, marginTop: 4 },
  feedbackMetric: { flex: 1, backgroundColor: '#F7F8FC', borderWidth: 1, borderColor: '#E8EAF2', borderRadius: Radius.sm, paddingVertical: 4, paddingHorizontal: 5, alignItems: 'center' },
  feedbackMetricValue: { fontFamily: Typography.fontFamily, fontSize: 11, fontWeight: Typography.weights.bold, color: Colors.primary[600] },
  feedbackMetricLabel: { fontFamily: Typography.fontFamily, fontSize: 8, color: Colors.neutral[500], marginTop: 1 },
  feedbackMetricMuted: { color: Colors.neutral[500] },
  finishedCard: { marginTop: Spacing.xs, padding: Spacing.md, borderRadius: Radius.lg, backgroundColor: Colors.success[500] + '0D', borderWidth: 1, borderColor: Colors.success[500] + '25', gap: 3 },
  finishedTitle: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, fontWeight: Typography.weights.bold, color: Colors.success[700], textAlign: 'right' },
  finishedText: { fontFamily: Typography.fontFamily, fontSize: 11, color: Colors.neutral[500], textAlign: 'right' },
  answerCard: { flexShrink: 0, paddingHorizontal: 12, paddingTop: 8, paddingBottom: 6, backgroundColor: '#FFFFFF', borderTopWidth: 1, borderTopColor: '#E8EAF2', gap: 6 },
  endedRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: Spacing.sm },
  endedActions: { gap: 5, alignItems: 'stretch' },
  lessonReportButton: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 7, borderRadius: Radius.md, backgroundColor: '#F5F4FF', borderWidth: 1, borderColor: Colors.primary[200] },
  lessonReportText: { fontFamily: Typography.fontFamily, fontSize: 10.5, color: Colors.primary[600] },
  endedCopy: { flex: 1, gap: 2 },
  endedTitle: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, fontWeight: Typography.weights.bold, color: Colors.neutral[200], textAlign: 'right' },
  endedText: { fontFamily: Typography.fontFamily, fontSize: 10, color: Colors.neutral[500], textAlign: 'right' },
  reportButton: { minHeight: 40, paddingHorizontal: 12, borderRadius: Radius.md, backgroundColor: Colors.primary[500], flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: 6 },
  reportButtonText: { fontFamily: Typography.boldFontFamily, fontSize: 11, color: '#FFFFFF' },
  picker: { flex: 1 },
  pickerContent: { padding: Spacing.md, gap: Spacing.sm, paddingBottom: Spacing.xl },
  pickerNote: { fontFamily: Typography.fontFamily, fontSize: 10, lineHeight: 18, color: Colors.neutral[300], textAlign: 'right' },
  backToChatBtn: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 6, borderRadius: Radius.full, backgroundColor: '#F1F5F9' },
  backToChatText: { fontFamily: Typography.fontFamily, fontSize: 10, fontWeight: Typography.weights.bold, color: Colors.primary[600] },
  soloButton: { borderWidth: 1, borderColor: Colors.primary[500] + '40', backgroundColor: Colors.primary[500] + '12', borderRadius: Radius.full, paddingHorizontal: 12, paddingVertical: 7 },
  soloButtonText: { fontFamily: Typography.fontFamily, fontSize: 10.5, fontWeight: Typography.weights.bold, color: Colors.primary[600] },
  error: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, color: Colors.error[300], textAlign: 'center' },
  // --- three-layer structure: rail · ribbon · stage · dock ------------------
  pickRibbon: { flexDirection: 'row-reverse', alignItems: 'center', gap: 6, paddingHorizontal: Spacing.md, paddingVertical: 8, backgroundColor: '#F5F4FF', borderBottomWidth: 1, borderBottomColor: Colors.primary[200] },
  pickRibbonText: { flex: 1, fontFamily: Typography.fontFamily, fontSize: 10.5, color: Colors.primary[700], textAlign: 'right' },
  freeRibbon: { paddingHorizontal: Spacing.md, paddingVertical: 6, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#E3E7F3', gap: 2 },
  freeRibbonTitle: { fontFamily: Typography.boldFontFamily, fontSize: 10, color: Colors.primary[600], textAlign: 'right' },
  freeRibbonEcho: { fontSize: 11.5, lineHeight: 18, color: '#334155' },
  freeRibbonHint: { fontFamily: Typography.fontFamily, fontSize: 9.5, color: '#A8B2C4', textAlign: 'right' },
  olderButton: { alignSelf: 'center', paddingHorizontal: 12, paddingVertical: 6, borderRadius: Radius.full, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E3E7F3' },
  olderText: { fontFamily: Typography.fontFamily, fontSize: 10, color: Colors.primary[600] },
  pendingBubble: { opacity: 0.75, borderStyle: 'dashed' },
  pendingRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 4, marginTop: 3 },
  pendingText: { fontFamily: Typography.fontFamily, fontSize: 9, color: Colors.primary[600] },
  queueCard: { backgroundColor: '#FFFFFF', borderRadius: Radius.md, borderWidth: 1, borderColor: '#E3E7F3', padding: Spacing.sm, gap: 5 },
  queueTitle: { fontFamily: Typography.boldFontFamily, fontSize: 11, color: '#211A68', textAlign: 'right' },
  queueRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 5 },
  queueBody: { flex: 1, fontFamily: Typography.fontFamily, fontSize: 10.5, color: '#334155', textAlign: 'right' },
  queueStatus: { fontFamily: Typography.fontFamily, fontSize: 9, color: Colors.warning[700] },
  queueButton: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F8FAFF', borderWidth: 1, borderColor: '#E3E7F3' },
});
