import { isLanguageEnabled, MANAGEMENT_BUILD, RUSSIAN_ONLY_BUILD } from '@/lib/features';
import { findLanguageEntry, isLanguageId } from '@/lib/languages/registry';
import { LocalizedText as Text, LocalizedTextInput as TextInput } from '@/components/LocalizedText';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Alert, AppState, BackHandler, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { BarChart3, ChevronDown, ChevronLeft, ChevronUp, Mic2, Send, Sparkles, UserRound, X } from 'lucide-react-native';
import {
  currentChatUserId,
  getPartnerEnglishLevel,
  isConversationClosedError,
  listMessages,
  sendSystemMessage,
  sendTextMessage,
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
import VoiceAnswerInput from '@/components/VoiceAnswerInput';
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

function TurnReportCard({
  report,
  plan,
  onClose,
  onBack,
}: {
  report: TurnReport;
  plan: TurnConversationPlan;
  onClose: () => void;
  onBack: () => void;
}) {
  const metric = (label: string, value: number | null) => (
    <View style={styles.metricRow}>
      <Text style={styles.metricLabel}>{label}</Text>
      <View style={styles.metricTrack}>
        <View style={[styles.metricFill, value === null && styles.metricFillMuted, { width: `${value === null ? 0 : Math.max(4, value)}%` }]} />
      </View>
      <Text style={[styles.metricValue, value === null && styles.metricValueMuted]}>{value === null ? '—' : `${fa(value)}٪`}</Text>
    </View>
  );

  return (
    <View style={styles.reportOverlay}>
      <View style={styles.reportSheet}>
        <ScrollView contentContainerStyle={styles.reportContent} showsVerticalScrollIndicator={false}>
          <View style={styles.reportHeader}>
            <View style={styles.reportHeaderCopy}>
              <Text style={styles.reportKicker}>گزارش پایان مکالمه</Text>
              <Text style={styles.reportTitle}>{plan.titleFa}</Text>
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel="بستن گزارش" onPress={onClose} style={styles.reportClose}><X size={18} color={Colors.neutral[400]} /></Pressable>
          </View>

          <View style={styles.overallRow}>
            <View style={styles.overallCircle}>
              <Text style={styles.overallValue}>{fa(report.overall)}</Text>
              <Text style={styles.overallUnit}>٪</Text>
            </View>
            <View style={styles.overallCopy}>
              <Text style={styles.overallLabel}>امتیاز کلی</Text>
              <Text style={styles.overallDetail}>
                {report.answersAnalyzed
                  ? `${fa(report.answersAnalyzed)} پاسخ و ${fa(report.wordsSpoken)} واژه تحلیل شد · ${fa(report.turnsCompleted)} از ${fa(plan.turns.length)} نوبت`
                  : 'هنوز پاسخی برای تحلیل ثبت نشده است.'}
              </Text>
            </View>
          </View>

          <View style={styles.metrics}>
            {metric('شباهت به درس', report.similarity)}
            {metric('تلفظ', report.pronunciation)}
            {metric('تعامل', report.interaction)}
          </View>

          <View style={styles.reportBlock}>
            <Text style={styles.reportHeading}>نکته‌های قابل بهبود</Text>
            <Text style={styles.reportHonesty}>
              این گزارش «پوشش جملهٔ درس»، «تعامل با مخاطب» و «تلفظ» را جدا اندازه می‌گیرد.
              {' '}تلفظ فقط از پاسخ گفتاریِ همین نشست و فقط وقتی جملهٔ نمونه گفته شده باشد به دست می‌آید؛ برای پاسخ نوشتاری عددی ساخته نمی‌شود. دستور زبان سنجیده نمی‌شود.
            </Text>
            {report.errors.length
              ? report.errors.map(error => (
                <View key={error.title} style={styles.reportError}>
                  <Text style={styles.reportErrorTitle}>{error.title}</Text>
                  <Text style={styles.reportErrorDetail}>{error.detail}</Text>
                  {error.correction ? <Text style={styles.reportErrorCorrection}>{error.correction}</Text> : null}
                </View>
              ))
              : <Text style={styles.reportLine}>نکتهٔ قابل بهبودی پیدا نشد.</Text>}
          </View>

          <View style={styles.nextPractice}>
            <Sparkles size={16} color={Colors.primary[400]} />
            <Text style={styles.nextPracticeText}>{report.nextPractice}</Text>
          </View>

          <View style={styles.reportActions}>
            <Pressable accessibilityRole="button" style={styles.reportPrimary} onPress={onClose}><Text style={styles.reportPrimaryText}>بازگشت به گفت‌وگو</Text></Pressable>
            <Pressable accessibilityRole="button" style={styles.reportSecondary} onPress={onBack}><Text style={styles.reportSecondaryText}>مکالمه‌ها</Text></Pressable>
          </View>
        </ScrollView>
      </View>
    </View>
  );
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
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [inputMode, setInputMode] = useState<'text' | 'voice'>('text');
  const [ended, setEnded] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [keyboardInset, setKeyboardInset] = useState(0);
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const [missionExpandedOverride, setMissionExpandedOverride] = useState<boolean | null>(null);
  const [now, setNow] = useState(Date.now());
  // Behaviour: a missed mission opens the lesson scaffold instead of silently
  // accepting the message, and a silent partner offers the solo room.
  const [scaffoldOpen, setScaffoldOpen] = useState(false);
  const [partnerWaitNudge, setPartnerWaitNudge] = useState(false);
  // Spoken answers are tracked per session: only they carry pronunciation
  // evidence. A transcript restored from the server has none, so it stays null.
  const spokenIdsRef = useRef<Set<string>>(new Set());
  const [spokenVersion, setSpokenVersion] = useState(0);
  // Real-contact conversations are scoped to ONE conversation language and the
  // highest CEFR level both learners have completed. The lesson-room entry
  // (lessonId param) preserves its dedicated scenario plan.
  const hasLessonContext = Boolean(lessonId);
  const requestedLanguage = isLanguageId(language) ? toConversationLanguage(language) : null;
  const singleLanguage: SharedLanguage = RUSSIAN_ONLY_BUILD
    ? 'ru'
    : requestedLanguage && isLanguageEnabled(requestedLanguage)
      ? requestedLanguage
      : isLanguageEnabled('en')
        ? 'en'
        : 'ru';
  const [myCompletedByLang, setMyCompletedByLang] = useState<Record<SharedLanguage, CourseLevelId[]> | null>(null);
  const [partnerRawLevel, setPartnerRawLevel] = useState<string | null | undefined>(partnerLevel);
  const [pickingLesson, setPickingLesson] = useState(false);
  const [choosingLesson, setChoosingLesson] = useState(false);

  useEffect(() => {
    if (hasLessonContext) return;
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
  }, [conversationId, hasLessonContext, partnerLevel]);

  const levelsReady = myCompletedByLang !== null && partnerRawLevel !== undefined;
  const partnerParsed = useMemo(() => parseStoredCourseLevels(partnerRawLevel), [partnerRawLevel]);
  const levelMatch = useMemo(() => sharedCompletedLevel(
    myCompletedByLang?.[singleLanguage] ?? [],
    partnerParsed[singleLanguage].completed,
  ), [myCompletedByLang, partnerParsed, singleLanguage]);
  const sharedLevelId = levelMatch.sharedLevelId;
  const sharedProfile = useMemo(() => levelProfileFor(sharedLevelId), [sharedLevelId]);
  const sharedLessons = useMemo(() => lessonsOfLevel(sharedLevelId, singleLanguage), [sharedLevelId, singleLanguage]);

  // The latest lesson selection arrives as a system marker both clients read.
  // Lesson ids across English and Russian are disjoint, so either client
  // resolves the exact language and lesson from the marker alone.
  const lessonSelection = useMemo(() => {
    let selected: { lessonId: string; at: string } | null = null;
    for (const message of messages) {
      if (message.type !== 'system') continue;
      const body = (message.body || '').trim();
      if (!body.startsWith('lesson:')) continue;
      const id = body.slice('lesson:'.length).trim();
      if (id) selected = { lessonId: id, at: message.createdAt };
    }
    return selected;
  }, [messages]);
  const chosenLessonId = lessonSelection?.lessonId ?? null;
  const rawChosenLesson = useMemo(() => findSharedLesson(chosenLessonId), [chosenLessonId]);
  // Never let a previous English lesson marker hijack a Russian conversation (or vice versa).
  const chosenLesson = rawChosenLesson && rawChosenLesson.language === singleLanguage ? rawChosenLesson : null;

  const fallbackPlan = useMemo<TurnConversationPlan>(() => buildTurnConversationPlan({
    conversationId,
    language: singleLanguage,
    lessonTitle,
    situation,
    levelId: Number(levelId || 1),
  }), [conversationId, singleLanguage, lessonTitle, situation, levelId]);

  const lessonPlan = useMemo<TurnConversationPlan | null>(() => (
    chosenLesson && !hasLessonContext && isLanguageEnabled(chosenLesson.language)
      ? buildLessonTurnPlan(chosenLesson, chosenLesson.language)
      : null
  ), [chosenLesson, hasLessonContext]);

  const plan = lessonPlan ?? fallbackPlan;
  const effectiveLanguage: SharedLanguage = chosenLesson && !hasLessonContext && isLanguageEnabled(chosenLesson.language)
    ? chosenLesson.language
    : singleLanguage;
  const showPicker = !hasLessonContext && (pickingLesson || !lessonPlan);
  const sessionBoundaryAt = lessonPlan ? lessonSelection?.at ?? null : null;
  const planLevelId = lessonPlan && chosenLesson ? chosenLesson.levelId : Number(levelId || 1);
  const planMeta = useMemo(() => levelMeta(planLevelId, effectiveLanguage), [planLevelId, effectiveLanguage]);

  // A new lesson starts a fresh practice: clear the ended/report state.
  useEffect(() => {
    setEnded(false);
    setShowReport(false);
    setInput('');
    setError(null);
    setScaffoldOpen(false);
    setPartnerWaitNudge(false);
    spokenIdsRef.current = new Set();
    setSpokenVersion(version => version + 1);
  }, [chosenLessonId]);

  const state = useMemo(
    () => turnStateFromMessages(messages, plan, myId, sessionBoundaryAt),
    [messages, plan, myId, sessionBoundaryAt],
  );
  const spokenMessageIds = useMemo(() => new Set(spokenIdsRef.current), [spokenVersion]);
  const report = useMemo(
    () => evaluateTurnConversation(plan, state, myId, { spokenMessageIds }),
    [plan, state, myId, spokenMessageIds],
  );
  const latestMyAnswer = useMemo(
    () => [...state.sessionAnswers].reverse().find(message => message.senderId === myId && message.type === 'text') ?? null,
    [state.sessionAnswers, myId],
  );
  const latestFeedback = useMemo<TurnAnswerFeedback | null>(() => {
    if (!latestMyAnswer) return null;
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
  }, [latestMyAnswer, state, plan, myId, spokenMessageIds]);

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

  // The composer is translated over the transcript when the keyboard opens.
  // Reserve the lifted keyboard height so the newest bubble stays visible, and
  // auto-collapse the mission banner so the user can see the conversation clearly.
  useEffect(() => {
    if (Platform.OS === 'web') return;
    const showSub = KeyboardEvents.addListener('keyboardDidShow', event => {
      const lift = Math.max(0, Math.round(event.height - (Platform.OS === 'ios' ? insets.bottom : 0)));
      setKeyboardInset(lift);
      setKeyboardOpen(true);
      setMissionExpandedOverride(null);
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 60);
    });
    const hideSub = KeyboardEvents.addListener('keyboardDidHide', () => {
      setKeyboardInset(0);
      setKeyboardOpen(false);
      setMissionExpandedOverride(null);
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [insets.bottom]);

  const missionExpanded = missionExpandedOverride ?? !keyboardOpen;

  useEffect(() => { setError(null); setScaffoldOpen(false); }, [state.missionIndex, state.slot]);

  // A conversation must never dead-end on a silent partner: after a short,
  // quiet wait the learner is offered the same lesson in the solo room.
  useEffect(() => {
    if (state.myTurn || state.finished || ended || loading || showPicker) {
      setPartnerWaitNudge(false);
      return;
    }
    setPartnerWaitNudge(false);
    const timer = setTimeout(() => setPartnerWaitNudge(true), PARTNER_WAIT_MS);
    return () => clearTimeout(timer);
  }, [state.myTurn, state.finished, state.sessionAnswers.length, ended, loading, showPicker]);

  const online = Boolean(lastSeen && now - Date.parse(lastSeen) < 5 * 60 * 1000);
  const statusText = online ? 'آنلاین' : lastSeen ? `آخرین بازدید ${timeAgo(lastSeen)}` : 'آمادهٔ مکالمه';

  const sendAnswer = async (raw: string, channel: AnswerChannel = 'text') => {
    const clean = raw.trim();
    if (!clean || sending || !state.myTurn || !state.currentPrompt || state.finished || ended) return;
    if (!hasTargetLanguageText(clean, effectiveLanguage)) {
      setError(`برای تمرین، پاسخ را به ${LANGUAGE_LABELS_FA[effectiveLanguage]} بنویس.`);
      setInput(clean);
      setInputMode('text');
      return;
    }
    // The mission gate is enforced here, not only in the feedback wording: an
    // off-topic message no longer advances the turn. Instead of a bare reject,
    // the lesson's own model sentence opens inside the mission card.
    const gateReason = missionGateReason(clean, state.currentPrompt);
    if (gateReason) {
      setError(gateReason);
      setInput(clean);
      setInputMode('text');
      setScaffoldOpen(true);
      setMissionExpandedOverride(true);
      return;
    }
    setSending(true);
    setError(null);
    try {
      const sent = await sendTextMessage(conversationId, clean);
      if (channel === 'voice') {
        spokenIdsRef.current.add(sent.id);
        setSpokenVersion(version => version + 1);
      }
      addMessage(sent);
      setInput('');
      setScaffoldOpen(false);
    } catch (cause) {
      setInput(clean);
      setError(isConversationClosedError(cause) ? 'این گفت‌وگو دیگر فعال نیست.' : cause instanceof Error ? cause.message : 'پاسخ ثبت نشد.');
    } finally {
      setSending(false);
    }
  };

  const openSoloRoom = () => {
    setPartnerWaitNudge(false);
    router.push({
      pathname: '/dialogue-room/[language]',
      params: { language: effectiveLanguage, ...(chosenLessonId ? { lessonId: chosenLessonId } : {}) },
    } as never);
  };

  const pickLesson = async (id: string) => {
    if (choosingLesson) return;
    setChoosingLesson(true);
    setError(null);
    try {
      addMessage(await sendSystemMessage(conversationId, `lesson:${id}`));
      setPickingLesson(false);
    } catch (cause) {
      setError(isConversationClosedError(cause) ? 'این گفت‌وگو دیگر فعال نیست.' : cause instanceof Error ? cause.message : 'انتخاب درس ثبت نشد.');
    } finally {
      setChoosingLesson(false);
    }
  };

  const confirmEnd = () => {
    if (ended) {
      setShowReport(true);
      return;
    }
    Alert.alert(
      'پایان مکالمه',
      'گزارش این تمرین ساخته شود؟ بعد از پایان، ارسال پاسخ جدید در این تمرین قفل می‌شود.',
      [
        { text: 'ادامهٔ تمرین', style: 'cancel' },
        { text: 'پایان و گزارش', style: 'default', onPress: () => { setEnded(true); setShowReport(true); } },
      ],
    );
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

      {loading ? (
        <View style={styles.center}><ActivityIndicator color={Colors.primary[400]} /><Text style={styles.centerText}>در حال بازکردن گفت‌وگو…</Text></View>
      ) : showPicker ? (
        levelsReady ? (
          <ScrollView style={styles.picker} contentContainerStyle={styles.pickerContent} showsVerticalScrollIndicator={false}>
            <View style={[styles.sharedCard, { borderTopColor: levelMeta(sharedLevelId, singleLanguage).color, borderTopWidth: 3 }]}>
              <View style={styles.sharedTopRow}>
                <Text style={styles.sharedKicker}>سطح مشترک شما</Text>
                <View style={styles.pickerLangBadge}>
                  <Text style={styles.pickerLangBadgeText}>{LANGUAGE_LABELS_FA[singleLanguage]}</Text>
                </View>
              </View>
              <View style={styles.sharedLevelRow}>
                <View style={[styles.levelBadge, { backgroundColor: levelMeta(sharedLevelId, singleLanguage).color }]}>
                  <Text style={styles.levelBadgeText}>{cefrOfLevel(sharedLevelId)}</Text>
                </View>
                <Text style={styles.sharedLevelTitle}>{levelMeta(sharedLevelId, singleLanguage).title}</Text>
                <View style={styles.difficultyBadge}>
                  <Text style={styles.difficultyBadgeText}>{sharedProfile.turnLabelFa}</Text>
                </View>
              </View>
              <View style={styles.compareRow}>
                <View style={styles.comparePill}>
                  <Text style={styles.compareLabel}>تکمیل‌شدهٔ شما</Text>
                  <Text style={styles.compareValue}>{levelMatch.myHighest !== null ? cefrOfLevel(levelMatch.myHighest) : 'شروع'}</Text>
                </View>
                <View style={styles.comparePill}>
                  <Text style={styles.compareLabel}>تکمیل‌شدهٔ مخاطب</Text>
                  <Text style={styles.compareValue}>{levelMatch.partnerHighest !== null ? cefrOfLevel(levelMatch.partnerHighest) : 'شروع'}</Text>
                </View>
              </View>
              <Text style={styles.sharedExplain}>
                {!levelMatch.bothCompleted
                  ? `هنوز یک سطح کامل مشترک را هر دو تمام نکرده‌اید؛ برای شروع روان و بدون فشار، مکالمه روی Pre-A1 (${sharedProfile.turnLabelFa}) تنظیم شده است.`
                  : levelMatch.myHighest !== levelMatch.partnerHighest
                    ? `شما و مخاطب سطح‌های متفاوتی را کامل کرده‌اید؛ برای اینکه هر دو به همهٔ ساختارها مسلط باشید، بالاترین سطحی که هر دو کامل کرده‌اید یعنی ${cefrOfLevel(sharedLevelId)} (${sharedProfile.turnLabelFa}) انتخاب شده است.`
                    : `هر دو سطح ${cefrOfLevel(sharedLevelId)} را کامل کرده‌اید؛ مکالمه با ${sharedProfile.turnLabelFa} از درس‌های همین سطح برگزار می‌شود.`}
              </Text>
              {pickingLesson && lessonPlan ? (
                <Pressable accessibilityRole="button" onPress={() => setPickingLesson(false)} style={styles.backToChatBtn}>
                  <Text style={styles.backToChatText}>بازگشت به مکالمهٔ فعلی</Text>
                </Pressable>
              ) : null}
            </View>

            <View style={styles.lessonListHeader}>
              <Text style={styles.lessonListTitle}>درس‌های {LANGUAGE_LABELS_FA[singleLanguage]} سطح {cefrOfLevel(sharedLevelId)}</Text>
              <Text style={styles.lessonListCount}>{fa(sharedLessons.length)} درس</Text>
            </View>
            {sharedLessons.map((lesson, index) => {
              const isCurrent = chosenLessonId === lesson.id;
              return (
                <Pressable
                  key={lesson.id}
                  accessibilityRole="button"
                  accessibilityLabel={`شروع مکالمه با درس ${lesson.title}`}
                  style={[styles.lessonCard, isCurrent && styles.lessonCardActive, choosingLesson && styles.disabled]}
                  disabled={choosingLesson}
                  onPress={() => void pickLesson(lesson.id)}
                >
                  <View style={styles.lessonCardTop}>
                    <View style={styles.lessonTitleWrap}>
                      <View style={[styles.lessonOrderBadge, { backgroundColor: levelMeta(sharedLevelId, singleLanguage).color + '18' }]}>
                        <Text style={[styles.lessonOrderText, { color: levelMeta(sharedLevelId, singleLanguage).color }]}>{fa(index + 1)}</Text>
                      </View>
                      <Text style={styles.lessonTitle}>{lesson.title}</Text>
                    </View>
                    <View style={styles.lessonMetaPills}>
                      {isCurrent ? <View style={styles.currentLessonBadge}><Text style={styles.currentLessonBadgeText}>درس فعلی</Text></View> : null}
                      <Text style={styles.lessonCount}>{fa(sharedProfile.turnCount)} نوبت · {fa(lesson.sentences.length)} جمله</Text>
                    </View>
                  </View>
                  <Text style={styles.lessonSituation} numberOfLines={2}>{lesson.situation}</Text>
                  <View style={styles.lessonFooter}>
                    <Text style={styles.lessonAction}>{isCurrent ? 'شروع مجدد این درس' : 'شروع مکالمه با این درس'}</Text>
                    <ChevronLeft size={14} color={Colors.primary[600]} />
                  </View>
                </Pressable>
              );
            })}
            <Text style={styles.pickerNote}>هر یک از شما می‌تواند درس را انتخاب کند؛ انتخاب برای هر دو یکسان می‌شود و مکالمه بر اساس محتوای همان درس پیش می‌رود.</Text>
            {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
          </ScrollView>
        ) : (
          <View style={styles.center}><ActivityIndicator color={Colors.primary[400]} /><Text style={styles.centerText}>در حال آماده‌سازی درس‌های سطح مشترک…</Text></View>
        )
      ) : (
        <>
          <View style={styles.topStage}>
            <View style={[styles.statusCard, { borderTopColor: planMeta.color, borderTopWidth: 2.5 }]}>
              <View style={styles.statusTop}>
                <View style={styles.statusMainGroup}>
                  <View style={[styles.turnPill, state.myTurn && !ended && styles.turnPillMine]}>
                    <View style={[styles.turnDot, state.myTurn && !ended && styles.turnDotMine]} />
                    <Text style={[styles.turnPillText, state.myTurn && !ended && styles.turnPillTextMine]}>
                      {state.finished ? 'کامل شد' : ended ? 'پایان یافت' : state.myTurn ? 'نوبت شماست' : 'نوبت مخاطب'}
                    </Text>
                  </View>
                  <View style={[styles.levelBadge, { backgroundColor: planMeta.color }]}>
                    <Text style={styles.levelBadgeText}>{plan.levelLabel}</Text>
                  </View>
                  <Text style={styles.topicLine} numberOfLines={1}>
                    {LANGUAGE_LABELS_FA[effectiveLanguage]} · {plan.topicFa}
                  </Text>
                </View>
                <View style={styles.statusRightMeta}>
                  <Text style={styles.turnCount}>{fa(state.completedTurns)}/{fa(plan.turns.length)}</Text>
                  {lessonPlan ? (
                    <Pressable accessibilityRole="button" accessibilityLabel="تغییر درس" onPress={() => setPickingLesson(true)} style={styles.changeLesson}>
                      <Text style={styles.changeLessonText}>تغییر درس</Text>
                    </Pressable>
                  ) : null}
                </View>
              </View>
              <View style={styles.progressRow}>
                <View style={styles.progressTrack}><View style={[styles.progressFill, { width: `${Math.max(3, state.progress)}%` }]} /></View>
                <Text style={styles.progressText}>{fa(state.progress)}٪</Text>
              </View>
            </View>

            <View style={[styles.missionCard, !missionExpanded && styles.missionCardCompact]}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={missionExpanded ? 'کوچک‌کردن کادر مأموریت' : 'نمایش کامل مأموریت'}
                onPress={() => setMissionExpandedOverride(!missionExpanded)}
                style={styles.missionHeader}
              >
                <View style={styles.missionHeaderRight}>
                  <Text style={styles.missionKicker}>مأموریت این نوبت</Text>
                  {missionExpanded && state.currentTurn ? (
                    <View style={styles.missionFocusPill}><Text style={styles.missionFocus}>{state.currentTurn.focusFa}</Text></View>
                  ) : null}
                  {missionExpanded && state.currentPrompt?.roleFa ? (
                    <View style={styles.missionRolePill}><Text style={styles.missionRoleText}>نقش شما: {state.currentPrompt.roleFa}</Text></View>
                  ) : null}
                </View>
                {!missionExpanded && state.currentPrompt ? (
                  <Text style={styles.missionPreview} numberOfLines={1}>{state.currentPrompt.text}</Text>
                ) : null}
                <View style={styles.missionToggle}>
                  <Text style={styles.missionToggleText}>{missionExpanded ? 'جمع‌کردن' : 'جزئیات'}</Text>
                  {missionExpanded ? <ChevronUp size={13} color={Colors.warning[700]} /> : <ChevronDown size={13} color={Colors.warning[700]} />}
                </View>
              </Pressable>
              {missionExpanded ? (
                state.currentPrompt ? (
                  <>
                    <Text style={styles.missionText}>{state.currentPrompt.text}</Text>
                    <Text style={styles.missionHint}>{state.currentPrompt.hint}</Text>
                    {lessonPlan && state.currentPrompt.cues.length > 0 ? (
                      <View style={styles.cueRow}>
                        {state.currentPrompt.cues.slice(0, 4).map(cue => (
                          <View key={cue} style={styles.cuePill}><Text style={styles.cueText}>{cue}</Text></View>
                        ))}
                      </View>
                    ) : null}
                    {scaffoldOpen && state.currentPrompt.sample ? (
                      <View style={styles.scaffold}>
                        <Text style={styles.scaffoldTitle}>راهنمای این نوبت — نمونهٔ درس</Text>
                        <Text style={[styles.scaffoldSample, containsRtlScript(state.currentPrompt.sample) ? styles.rtlText : styles.ltrText]}>
                          {state.currentPrompt.sample}
                        </Text>
                        {state.currentPrompt.sampleFa ? <Text style={styles.scaffoldFa}>{state.currentPrompt.sampleFa}</Text> : null}
                        <Text style={styles.scaffoldNote}>این فقط راهنماست؛ پاسخ را با جملهٔ خودت بگو.</Text>
                      </View>
                    ) : null}
                  </>
                ) : (
                  <Text style={styles.missionText}>همهٔ نوبت‌های این تمرین انجام شد. با «گزارش مکالمه» نتیجه را ببین.</Text>
                )
              ) : null}
            </View>
          </View>

          <ScrollView
            ref={scrollRef}
            style={styles.messages}
            contentContainerStyle={[styles.messageContent, keyboardInset > 0 && { paddingBottom: keyboardInset + Spacing.sm }]}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
            automaticallyAdjustKeyboardInsets={Platform.OS === 'ios'}
            onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
          >
            {lessonPlan ? (
              <View style={styles.lessonIntroCard}>
                <Text style={styles.lessonIntroText}>{plan.missionFa}</Text>
              </View>
            ) : null}
            {state.sessionStart > 0 ? (
              <View style={styles.historyNote}>
                <Text style={styles.historyNoteText}>این تمرین از پیام‌های تازه شروع می‌شود؛ {fa(state.sessionStart)} پیام قبلی این گفت‌وگو در این تمرین نمایش داده نمی‌شود.</Text>
              </View>
            ) : null}
            {!state.sessionAnswers.length ? (
              <View style={styles.empty}>
                <Text style={styles.emptyTitle}>گفت‌وگو هنوز شروع نشده</Text>
                <Text style={styles.emptyDesc}>نوبت شماست؛ به مأموریت بالا پاسخ بده تا گفت‌وگو شروع شود.</Text>
              </View>
            ) : state.sessionAnswers.map((message, index) => {
              const missionIndex = Math.floor(index / 2);
              const turn = plan.turns[missionIndex];
              const mine = message.senderId === myId;
              const showDivider = index % 2 === 0 && turn;
              return (
                <View key={message.id}>
                  {showDivider ? (
                    <View style={styles.turnDivider}>
                      <Text style={styles.turnDividerText}>نوبت {fa(missionIndex + 1)} · {turn.focusFa}</Text>
                    </View>
                  ) : null}
                  <View style={[styles.bubble, mine ? styles.mine : styles.theirs]}>
                    <Text style={styles.bubbleName}>{mine ? 'شما' : (name || 'مخاطب')}</Text>
                    {message.type === 'voice'
                      ? <View style={styles.voiceRow}><Mic2 size={14} color="#475569" /><Text style={styles.voiceText}>پیام صوتی</Text></View>
                      : <Text style={[styles.messageText, containsRtlScript(message.body || '') ? styles.rtlText : styles.ltrText]}>{message.body}</Text>}
                    <Text style={styles.time}>{formatTime(message.createdAt)}</Text>
                  </View>
                </View>
              );
            })}
            {latestFeedback && !state.finished && !ended ? (
              <View style={styles.feedbackCard}>
                <View style={styles.scoreBadge}><Text style={styles.scoreText}>{fa(latestFeedback.score)}٪</Text></View>
                <View style={styles.feedbackCopy}>
                  <Text style={styles.feedbackKicker}>بازخورد آخرین پاسخ شما</Text>
                  <Text style={styles.feedbackPositive}>✓ {latestFeedback.positive}</Text>
                  <Text style={styles.feedbackCorrection}>✎ {latestFeedback.correction}</Text>
                  <View style={styles.feedbackMetrics}>
                    <View style={styles.feedbackMetric}>
                      <Text style={styles.feedbackMetricValue}>{fa(latestFeedback.similarity)}٪</Text>
                      <Text style={styles.feedbackMetricLabel}>شباهت به درس</Text>
                    </View>
                    <View style={styles.feedbackMetric}>
                      <Text style={[styles.feedbackMetricValue, latestFeedback.pronunciation === null && styles.feedbackMetricMuted]}>
                        {latestFeedback.pronunciation === null ? '—' : `${fa(latestFeedback.pronunciation)}٪`}
                      </Text>
                      <Text style={styles.feedbackMetricLabel}>تلفظ</Text>
                    </View>
                    <View style={styles.feedbackMetric}>
                      <Text style={styles.feedbackMetricValue}>{fa(latestFeedback.interaction)}٪</Text>
                      <Text style={styles.feedbackMetricLabel}>تعامل</Text>
                    </View>
                  </View>
                </View>
              </View>
            ) : null}
            {state.finished && !ended ? (
              <View style={styles.finishedCard}>
                <Text style={styles.finishedTitle}>همهٔ نوبت‌ها انجام شد</Text>
                <Text style={styles.finishedText}>گزارش کامل مکالمه آماده است.</Text>
              </View>
            ) : null}
          </ScrollView>

          <KeyboardAttachedView>
            <View style={styles.answerCard}>
              {state.finished || ended ? (
                <View style={styles.endedRow}>
                  <View style={styles.endedCopy}>
                    <Text style={styles.endedTitle}>{ended ? 'مکالمه پایان یافت' : 'تمرین کامل شد'}</Text>
                    <Text style={styles.endedText}>{ended ? 'گزارش این تمرین آماده است.' : 'برای دیدن گزارش، دکمهٔ زیر را بزن.'}</Text>
                  </View>
                  <Pressable accessibilityRole="button" style={styles.reportButton} onPress={() => setShowReport(true)}>
                    <BarChart3 size={16} color="#FFFFFF" />
                    <Text style={styles.reportButtonText}>گزارش مکالمه</Text>
                  </Pressable>
                </View>
              ) : (
                <>
                  <View style={styles.modeRow}>
                    <View style={styles.modeGroup}>
                      <Text style={styles.modeLabel}>پاسخ:</Text>
                      <Pressable accessibilityRole="button" accessibilityState={{ selected: inputMode === 'text' }} style={[styles.modeButton, inputMode === 'text' && styles.modeButtonActive]} onPress={() => setInputMode('text')}>
                        <Text style={[styles.modeButtonText, inputMode === 'text' && styles.modeButtonTextActive]}>نوشتاری</Text>
                      </Pressable>
                      <Pressable accessibilityRole="button" accessibilityState={{ selected: inputMode === 'voice' }} style={[styles.modeButton, inputMode === 'voice' && styles.modeButtonActive]} onPress={() => setInputMode('voice')}>
                        <Text style={[styles.modeButtonText, inputMode === 'voice' && styles.modeButtonTextActive]}>گفتاری</Text>
                      </Pressable>
                    </View>
                    <Pressable accessibilityRole="button" accessibilityLabel="پایان مکالمه" style={styles.endButton} onPress={confirmEnd}>
                      <Text style={styles.endButtonText}>پایان مکالمه</Text>
                    </Pressable>
                  </View>

                  {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}

                  {state.myTurn ? (
                    inputMode === 'text' ? (
                      <>
                        <TextInput
                          accessibilityLabel="پاسخ این نوبت"
                          style={[styles.input, containsRtlScript(input || 'پاسخ') ? styles.rtlText : styles.ltrText]}
                          value={input}
                          onChangeText={setInput}
                          placeholder={TEXT_PLACEHOLDER_BY_LANG[effectiveLanguage]}
                          placeholderTextColor={Colors.neutral[600]}
                          multiline
                          maxLength={320}
                          editable={!sending}
                        />
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel="ثبت پاسخ"
                          accessibilityState={{ disabled: sending || !input.trim() }}
                          style={[styles.submitButton, (sending || !input.trim()) && styles.disabled]}
                          disabled={sending || !input.trim()}
                          onPress={() => void sendAnswer(input)}
                        >
                          {sending ? <ActivityIndicator size="small" color="#FFFFFF" /> : <Send size={16} color="#FFFFFF" />}
                          <Text style={styles.submitButtonText}>ثبت پاسخ</Text>
                        </Pressable>
                      </>
                    ) : (
                      <VoiceAnswerInput
                        locale={findLanguageEntry(effectiveLanguage)?.speechLocale ?? 'en-US'}
                        contextualStrings={[...(state.currentPrompt?.cues ?? [])]}
                        disabled={sending}
                        onTranscript={text => void sendAnswer(text, 'voice')}
                      />
                    )
                  ) : (
                    <View style={[styles.waitingRow, partnerWaitNudge && styles.waitingRowNudge]}>
                      <ActivityIndicator size="small" color={Colors.primary[400]} />
                      <Text style={styles.waitingText}>
                        {partnerWaitNudge
                          ? 'مخاطب هنوز پاسخ نداده. می‌توانی منتظر بمانی یا همین درس را تنها تمرین کنی.'
                          : 'نوبت مخاطب است؛ منتظر پاسخ او بمان.'}
                      </Text>
                      {partnerWaitNudge ? (
                        <Pressable accessibilityRole="button" accessibilityLabel="تمرین تنها در اتاق مکالمه" style={styles.soloButton} onPress={openSoloRoom}>
                          <Text style={styles.soloButtonText}>تمرین تنها در اتاق مکالمه</Text>
                        </Pressable>
                      ) : null}
                    </View>
                  )}
                </>
              )}
            </View>
          </KeyboardAttachedView>
        </>
      )}

      {showReport ? (
        <TurnReportCard report={report} plan={plan} onClose={() => setShowReport(false)} onBack={() => router.replace({ pathname: '/conversations', params: { language: singleLanguage } } as never)} />
      ) : null}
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
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.sm },
  centerText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, color: Colors.neutral[600] },
  topStage: { backgroundColor: '#F7F8FC', paddingBottom: 6, borderBottomWidth: 1, borderBottomColor: '#E6E9F2', gap: 5 },
  statusCard: { marginHorizontal: Spacing.md, marginTop: 5, paddingHorizontal: 10, paddingVertical: 6, borderRadius: Radius.md, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E8EAF2', gap: 4 },
  statusTop: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  statusMainGroup: { flex: 1, flexDirection: 'row-reverse', alignItems: 'center', gap: 6, minWidth: 0 },
  statusRightMeta: { flexDirection: 'row-reverse', alignItems: 'center', gap: 6, flexShrink: 0 },
  turnPill: { flexDirection: 'row-reverse', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 2.5, borderRadius: Radius.full, backgroundColor: Colors.success[500] + '12', flexShrink: 0 },
  turnPillMine: { backgroundColor: Colors.primary[500] + '14' },
  turnDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: Colors.success[500] },
  turnDotMine: { backgroundColor: Colors.primary[500] },
  turnPillText: { fontFamily: Typography.fontFamily, fontSize: 10, fontWeight: Typography.weights.bold, color: Colors.success[700] },
  turnPillTextMine: { color: Colors.primary[600] },
  turnCount: { fontFamily: Typography.boldFontFamily, fontSize: 10, color: Colors.neutral[300], includeFontPadding: false },
  levelBadge: { minWidth: 32, height: 20, borderRadius: 10, paddingHorizontal: 7, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  levelBadgeText: { fontFamily: Typography.latinFontFamily, fontSize: 9, fontWeight: '800', color: '#FFFFFF', textAlign: 'left', writingDirection: 'ltr' },
  difficultyBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: Radius.full, backgroundColor: '#F1F5F9', borderWidth: 1, borderColor: '#E2E8F0' },
  difficultyBadgeText: { fontFamily: Typography.fontFamily, fontSize: 10, color: Colors.neutral[200] },
  topicLine: { flex: 1, fontFamily: Typography.fontFamily, fontSize: 11, fontWeight: Typography.weights.bold, color: Colors.neutral[100], textAlign: 'right' },
  changeLesson: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: Radius.full, backgroundColor: Colors.primary[500] + '12', borderWidth: 1, borderColor: Colors.primary[500] + '25' },
  changeLessonText: { fontFamily: Typography.fontFamily, fontSize: 9, fontWeight: Typography.weights.bold, color: Colors.primary[600] },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  progressTrack: { flex: 1, height: 4, borderRadius: 2, backgroundColor: '#EEF0F6', overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 2, backgroundColor: Colors.primary[400] },
  progressText: { fontFamily: Typography.boldFontFamily, fontSize: 10, lineHeight: 15, color: Colors.primary[600], minWidth: 36, textAlign: 'left', includeFontPadding: false },
  missionCard: { marginHorizontal: Spacing.md, paddingHorizontal: 10, paddingVertical: 7, borderRadius: Radius.md, backgroundColor: '#FFFCF5', borderWidth: 1, borderColor: Colors.warning[500] + '40', gap: 4 },
  missionCardCompact: { paddingVertical: 6 },
  missionHeader: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  missionHeaderRight: { flexDirection: 'row-reverse', alignItems: 'center', gap: 5, flexShrink: 0 },
  missionKicker: { fontFamily: Typography.boldFontFamily, fontSize: 10, color: Colors.warning[700], textAlign: 'right' },
  missionFocusPill: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: Radius.full, backgroundColor: Colors.warning[500] + '18' },
  missionFocus: { fontFamily: Typography.fontFamily, fontSize: 9, color: Colors.warning[700] },
  missionPreview: { flex: 1, fontFamily: Typography.latinFontFamily, fontSize: 11, fontWeight: '700', color: '#1F2937', textAlign: 'left', writingDirection: 'ltr' },
  missionToggle: { flexDirection: 'row-reverse', alignItems: 'center', gap: 2, paddingHorizontal: 6, paddingVertical: 2, borderRadius: Radius.full, backgroundColor: Colors.warning[500] + '14', flexShrink: 0 },
  missionToggleText: { fontFamily: Typography.fontFamily, fontSize: 9, color: Colors.warning[700] },
  missionText: { fontFamily: Typography.latinFontFamily, fontSize: 14, lineHeight: 20, fontWeight: '700', color: '#1F2937', textAlign: 'left', writingDirection: 'ltr' },
  missionHint: { fontFamily: Typography.fontFamily, fontSize: 11, lineHeight: 16, color: Colors.neutral[200], textAlign: 'right' },
  cueRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 5, marginTop: 1 },
  cuePill: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: Radius.full, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E6DEC8' },
  cueText: { fontFamily: Typography.latinFontFamily, fontSize: 10, fontWeight: '600', color: '#334155', writingDirection: 'ltr' },
  messages: { flex: 1, minHeight: 0 },
  messageContent: { paddingHorizontal: Spacing.md, paddingTop: 16, paddingBottom: 16, gap: 12 },
  lessonIntroCard: { paddingHorizontal: 11, paddingVertical: 8, borderRadius: Radius.md, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E8EAF2' },
  lessonIntroText: { fontFamily: Typography.fontFamily, fontSize: 11, lineHeight: 18, color: Colors.neutral[300], textAlign: 'right' },
  empty: { minHeight: 100, alignItems: 'center', justifyContent: 'center', gap: 4 },
  emptyTitle: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.md, fontWeight: Typography.weights.bold, color: Colors.neutral[200] },
  emptyDesc: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, color: Colors.neutral[600], textAlign: 'center' },
  historyNote: { padding: 9, borderRadius: Radius.md, backgroundColor: '#F1F5F9', borderWidth: 1, borderColor: '#E2E8F0' },
  historyNoteText: { fontFamily: Typography.fontFamily, fontSize: 10, lineHeight: 18, color: Colors.neutral[500], textAlign: 'right' },
  turnDivider: { alignSelf: 'center', paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radius.full, backgroundColor: '#EEF0F6' },
  turnDividerText: { fontFamily: Typography.fontFamily, fontSize: 9, color: Colors.neutral[500] },
  bubble: { maxWidth: '84%', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 11, borderWidth: 1, gap: 4 },
  mine: { alignSelf: 'flex-end', backgroundColor: '#EEF0FF', borderColor: '#DCDFFF', borderBottomRightRadius: 6 },
  theirs: { alignSelf: 'flex-start', backgroundColor: '#FFFFFF', borderColor: '#E5E7EF', borderBottomLeftRadius: 6 },
  bubbleName: { fontFamily: Typography.fontFamily, fontSize: 9, color: Colors.neutral[500] },
  messageText: { fontSize: 15, lineHeight: 23, color: '#1F2937' },
  rtlText: { fontFamily: Typography.fontFamily, textAlign: 'right', writingDirection: 'rtl' },
  ltrText: { fontFamily: Typography.latinFontFamily, fontWeight: '700', textAlign: 'left', writingDirection: 'ltr' },
  time: { fontFamily: Typography.fontFamily, fontSize: 10, color: '#6B7280', marginTop: 5, textAlign: 'left' },
  voiceRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  voiceText: { fontFamily: Typography.fontFamily, fontSize: 12, color: '#475569' },
  feedbackCard: { flexDirection: 'row-reverse', alignItems: 'center', gap: Spacing.sm, marginTop: 2, padding: 10, borderRadius: Radius.lg, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: Colors.primary[500] + '25' },
  scoreBadge: { minWidth: 48, minHeight: 34, borderRadius: 17, paddingHorizontal: 8, paddingVertical: 4, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.primary[500] + '12' },
  scoreText: { fontFamily: Typography.boldFontFamily, fontSize: 12, lineHeight: 18, color: Colors.primary[600], includeFontPadding: false },
  feedbackCopy: { flex: 1, gap: 2 },
  feedbackKicker: { fontFamily: Typography.fontFamily, fontSize: 9, color: Colors.neutral[500], textAlign: 'right' },
  feedbackPositive: { fontFamily: Typography.fontFamily, fontSize: 11, lineHeight: 17, color: Colors.success[700], textAlign: 'right' },
  feedbackCorrection: { fontFamily: Typography.fontFamily, fontSize: 11, lineHeight: 17, color: Colors.warning[700], textAlign: 'right' },
  finishedCard: { marginTop: Spacing.xs, padding: Spacing.md, borderRadius: Radius.lg, backgroundColor: Colors.success[500] + '0D', borderWidth: 1, borderColor: Colors.success[500] + '25', gap: 3 },
  finishedTitle: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, fontWeight: Typography.weights.bold, color: Colors.success[700], textAlign: 'right' },
  finishedText: { fontFamily: Typography.fontFamily, fontSize: 11, color: Colors.neutral[500], textAlign: 'right' },
  answerCard: { flexShrink: 0, paddingHorizontal: 12, paddingTop: 8, paddingBottom: 6, backgroundColor: '#FFFFFF', borderTopWidth: 1, borderTopColor: '#E8EAF2', gap: 6 },
  modeRow: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  modeGroup: { flexDirection: 'row-reverse', alignItems: 'center', gap: 6 },
  modeLabel: { fontFamily: Typography.fontFamily, fontSize: 11, color: Colors.neutral[500], marginLeft: 2 },
  modeButton: { minHeight: 28, borderRadius: Radius.full, paddingHorizontal: 11, justifyContent: 'center', backgroundColor: '#F5F6FB' },
  modeButtonActive: { backgroundColor: Colors.primary[500] + '18', borderWidth: 1, borderColor: Colors.primary[500] + '35' },
  modeButtonText: { fontFamily: Typography.fontFamily, fontSize: 10, color: Colors.neutral[500] },
  modeButtonTextActive: { color: Colors.primary[600], fontFamily: Typography.boldFontFamily },
  input: { minHeight: 42, maxHeight: 84, borderRadius: Radius.md, backgroundColor: '#F7F8FC', borderWidth: 1, borderColor: '#E3E7F3', paddingHorizontal: Spacing.md, paddingTop: 8, paddingBottom: 7, fontSize: Typography.sizes.sm, lineHeight: 20, color: Colors.neutral[0], textAlignVertical: 'center', includeFontPadding: false },
  submitButton: { minHeight: 40, borderRadius: Radius.md, backgroundColor: Colors.primary[500], flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: 7 },
  submitButtonText: { fontFamily: Typography.boldFontFamily, fontSize: 12, color: '#FFFFFF' },
  endButton: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: Radius.full },
  endButtonText: { fontFamily: Typography.fontFamily, fontSize: 10, color: Colors.error[300] },
  waitingRow: { minHeight: 52, borderRadius: Radius.md, backgroundColor: '#F7F8FC', borderWidth: 1, borderColor: '#E3E7F3', flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: 7 },
  waitingText: { fontFamily: Typography.fontFamily, fontSize: 11, color: Colors.neutral[500], textAlign: 'right' },
  endedRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: Spacing.sm },
  endedCopy: { flex: 1, gap: 2 },
  endedTitle: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, fontWeight: Typography.weights.bold, color: Colors.neutral[200], textAlign: 'right' },
  endedText: { fontFamily: Typography.fontFamily, fontSize: 10, color: Colors.neutral[500], textAlign: 'right' },
  reportButton: { minHeight: 40, paddingHorizontal: 12, borderRadius: Radius.md, backgroundColor: Colors.primary[500], flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: 6 },
  reportButtonText: { fontFamily: Typography.boldFontFamily, fontSize: 11, color: '#FFFFFF' },
  disabled: { opacity: 0.45 },
  picker: { flex: 1 },
  pickerContent: { padding: Spacing.md, gap: Spacing.sm, paddingBottom: Spacing.xl },
  sharedCard: { padding: Spacing.md, borderRadius: Radius.lg, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E4E7F2', gap: 9, shadowColor: '#1E1B4B', shadowOpacity: 0.05, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
  sharedTopRow: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  sharedKicker: { fontFamily: Typography.boldFontFamily, fontSize: 11, color: Colors.primary[600], textAlign: 'right' },
  pickerLangBadge: { paddingHorizontal: 11, paddingVertical: 4, borderRadius: Radius.full, backgroundColor: Colors.primary[100], borderWidth: 1, borderColor: Colors.primary[400] },
  pickerLangBadgeText: { fontFamily: Typography.fontFamily, fontSize: 10, color: Colors.primary[700], fontWeight: Typography.weights.bold },
  sharedLevelRow: { flexDirection: 'row-reverse', alignItems: 'center', flexWrap: 'wrap', gap: 8 },
  sharedLevelTitle: { flex: 1, fontFamily: Typography.latinFontFamily, fontSize: Typography.sizes.md, fontWeight: '800', color: Colors.neutral[0], textAlign: 'left', writingDirection: 'ltr' },
  compareRow: { flexDirection: 'row-reverse', gap: 8 },
  comparePill: { flex: 1, paddingHorizontal: 10, paddingVertical: 7, borderRadius: Radius.md, backgroundColor: '#F7F8FC', borderWidth: 1, borderColor: '#EAEDF5', alignItems: 'flex-end', gap: 2 },
  compareLabel: { fontFamily: Typography.fontFamily, fontSize: 9, color: Colors.neutral[300] },
  compareValue: { fontFamily: Typography.fontFamily, fontSize: 12, fontWeight: Typography.weights.bold, color: Colors.neutral[0] },
  sharedExplain: { fontFamily: Typography.fontFamily, fontSize: 11, lineHeight: 20, color: Colors.neutral[200], textAlign: 'right' },
  backToChatBtn: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 6, borderRadius: Radius.full, backgroundColor: '#F1F5F9' },
  backToChatText: { fontFamily: Typography.fontFamily, fontSize: 10, fontWeight: Typography.weights.bold, color: Colors.primary[600] },
  lessonListHeader: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', marginTop: Spacing.xs },
  lessonListTitle: { fontFamily: Typography.boldFontFamily, fontSize: 12, color: Colors.neutral[0], textAlign: 'right' },
  lessonListCount: { fontFamily: Typography.fontFamily, fontSize: 10, color: Colors.neutral[300] },
  lessonCard: { padding: Spacing.md, borderRadius: Radius.lg, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E8EAF2', gap: 6, shadowColor: '#1E1B4B', shadowOpacity: 0.03, shadowRadius: 6, shadowOffset: { width: 0, height: 1 }, elevation: 1 },
  lessonCardActive: { borderColor: Colors.primary[400], borderWidth: 1.5, backgroundColor: '#FAF9FF' },
  lessonCardTop: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  lessonTitleWrap: { flex: 1, flexDirection: 'row-reverse', alignItems: 'center', gap: 8 },
  lessonOrderBadge: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  lessonOrderText: { fontFamily: Typography.fontFamily, fontSize: 11, fontWeight: Typography.weights.bold },
  lessonTitle: { flex: 1, fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, fontWeight: Typography.weights.bold, color: Colors.neutral[0], textAlign: 'right' },
  lessonMetaPills: { flexDirection: 'row-reverse', alignItems: 'center', gap: 6 },
  currentLessonBadge: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: Radius.full, backgroundColor: Colors.primary[500] + '18' },
  currentLessonBadgeText: { fontFamily: Typography.fontFamily, fontSize: 9, fontWeight: Typography.weights.bold, color: Colors.primary[600] },
  lessonCount: { fontFamily: Typography.fontFamily, fontSize: 10, color: Colors.neutral[300] },
  lessonSituation: { fontFamily: Typography.fontFamily, fontSize: 11, lineHeight: 19, color: Colors.neutral[200], textAlign: 'right' },
  lessonFooter: { flexDirection: 'row-reverse', alignItems: 'center', gap: 4, marginTop: 2 },
  lessonAction: { fontFamily: Typography.boldFontFamily, fontSize: 11, color: Colors.primary[600], textAlign: 'right' },
  pickerNote: { fontFamily: Typography.fontFamily, fontSize: 10, lineHeight: 18, color: Colors.neutral[300], textAlign: 'right' },
  error: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, color: Colors.error[300], textAlign: 'center' },
  reportOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(15,23,42,0.55)', justifyContent: 'center', padding: Spacing.md, zIndex: 50 },
  reportSheet: { maxHeight: '88%', borderRadius: Radius.xl, backgroundColor: '#FFFFFF', overflow: 'hidden' },
  reportContent: { padding: Spacing.lg, paddingBottom: Spacing.xl, gap: Spacing.md },
  reportHeader: { flexDirection: 'row-reverse', alignItems: 'flex-start', justifyContent: 'space-between' },
  reportHeaderCopy: { flex: 1, gap: 2 },
  reportKicker: { fontFamily: Typography.fontFamily, fontSize: 10, color: Colors.primary[600], textAlign: 'right' },
  reportTitle: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.lg, fontWeight: Typography.weights.bold, color: Colors.neutral[0], textAlign: 'right' },
  reportClose: { width: 34, height: 34, borderRadius: 17, backgroundColor: '#F1F5F9', alignItems: 'center', justifyContent: 'center' },
  overallRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: Spacing.md, padding: Spacing.md, borderRadius: Radius.lg, backgroundColor: Colors.primary[500] + '0A' },
  overallCircle: { width: 76, height: 76, borderRadius: 38, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', backgroundColor: '#FFFFFF', borderWidth: 2, borderColor: Colors.primary[500] + '35' },
  overallValue: { fontFamily: Typography.fontFamily, fontSize: 26, fontWeight: Typography.weights.bold, color: Colors.primary[600] },
  overallUnit: { fontFamily: Typography.fontFamily, fontSize: 12, color: Colors.primary[600], marginTop: 8 },
  overallCopy: { flex: 1, gap: 3 },
  overallLabel: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, fontWeight: Typography.weights.bold, color: Colors.neutral[200], textAlign: 'right' },
  overallDetail: { fontFamily: Typography.fontFamily, fontSize: 10, lineHeight: 18, color: Colors.neutral[500], textAlign: 'right' },
  metrics: { gap: 9 },
  metricRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 7 },
  metricLabel: { width: 48, fontFamily: Typography.fontFamily, fontSize: 11, color: Colors.neutral[300], textAlign: 'right' },
  metricTrack: { flex: 1, height: 7, borderRadius: 4, backgroundColor: '#EEF0F6', overflow: 'hidden' },
  metricFill: { height: '100%', borderRadius: 4, backgroundColor: Colors.primary[400] },
  metricValue: { width: 34, fontFamily: Typography.fontFamily, fontSize: 10, color: Colors.primary[600], textAlign: 'left' },
  reportBlock: { gap: 6 },
  reportHeading: { fontFamily: Typography.boldFontFamily, fontSize: 12, color: Colors.neutral[0], textAlign: 'right' },
  reportLine: { fontFamily: Typography.fontFamily, fontSize: 11, lineHeight: 19, color: Colors.neutral[400], textAlign: 'right' },
  reportError: { padding: 9, borderRadius: Radius.md, backgroundColor: '#FFF7F7', borderWidth: 1, borderColor: '#FDE0E0', gap: 2 },
  reportErrorTitle: { fontFamily: Typography.boldFontFamily, fontSize: 11, color: Colors.error[400], textAlign: 'right' },
  reportErrorDetail: { fontFamily: Typography.fontFamily, fontSize: 10, lineHeight: 17, color: Colors.neutral[400], textAlign: 'right' },
  reportErrorCorrection: { fontFamily: Typography.fontFamily, fontSize: 10, lineHeight: 17, color: Colors.primary[600], textAlign: 'right' },
  nextPractice: { flexDirection: 'row-reverse', alignItems: 'center', gap: 6, padding: 9, borderRadius: Radius.md, backgroundColor: Colors.primary[500] + '0A' },
  nextPracticeText: { flex: 1, fontFamily: Typography.fontFamily, fontSize: 10, lineHeight: 18, color: Colors.primary[700], textAlign: 'right' },
  reportActions: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.xs },
  reportPrimary: { flex: 1, minHeight: 44, borderRadius: Radius.md, backgroundColor: Colors.primary[500], alignItems: 'center', justifyContent: 'center' },
  reportPrimaryText: { fontFamily: Typography.boldFontFamily, fontSize: 12, color: '#FFFFFF' },
  reportSecondary: { minHeight: 44, paddingHorizontal: Spacing.md, borderRadius: Radius.md, backgroundColor: '#F1F5F9', alignItems: 'center', justifyContent: 'center' },
  reportSecondaryText: { fontFamily: Typography.boldFontFamily, fontSize: 11, color: Colors.neutral[300] },

  // --- behaviour additions: same cards, same tokens, no layout change -------
  missionRolePill: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: Radius.full, backgroundColor: Colors.primary[500] + '14' },
  missionRoleText: { fontFamily: Typography.fontFamily, fontSize: 9, fontWeight: Typography.weights.bold, color: Colors.primary[700] },
  scaffold: { marginTop: 3, paddingTop: 6, borderTopWidth: 1, borderTopColor: '#E6DEC8', gap: 5 },
  scaffoldTitle: { fontFamily: Typography.fontFamily, fontSize: 10, fontWeight: Typography.weights.bold, color: Colors.warning[700], textAlign: 'right' },
  scaffoldSample: { fontSize: 12.5, lineHeight: 20, fontWeight: Typography.weights.bold, color: '#1F2937', backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E6DEC8', borderRadius: Radius.sm, paddingHorizontal: 9, paddingVertical: 6, overflow: 'hidden' },
  scaffoldFa: { fontFamily: Typography.fontFamily, fontSize: 10.5, lineHeight: 17, color: Colors.neutral[200], textAlign: 'right' },
  scaffoldNote: { fontFamily: Typography.fontFamily, fontSize: 10, lineHeight: 16, color: Colors.neutral[500], textAlign: 'right' },
  feedbackMetrics: { flexDirection: 'row-reverse', gap: 5, marginTop: 4 },
  feedbackMetric: { flex: 1, backgroundColor: '#F7F8FC', borderWidth: 1, borderColor: '#E8EAF2', borderRadius: Radius.sm, paddingVertical: 4, paddingHorizontal: 5, alignItems: 'center' },
  feedbackMetricValue: { fontFamily: Typography.fontFamily, fontSize: 11, fontWeight: Typography.weights.bold, color: Colors.primary[600] },
  feedbackMetricLabel: { fontFamily: Typography.fontFamily, fontSize: 8, color: Colors.neutral[500], marginTop: 1 },
  feedbackMetricMuted: { color: Colors.neutral[500] },
  waitingRowNudge: { flexDirection: 'column', alignItems: 'center', justifyContent: 'center', paddingVertical: 9, paddingHorizontal: 10, gap: 7 },
  soloButton: { borderWidth: 1, borderColor: Colors.primary[500] + '40', backgroundColor: Colors.primary[500] + '12', borderRadius: Radius.full, paddingHorizontal: 12, paddingVertical: 7 },
  soloButtonText: { fontFamily: Typography.fontFamily, fontSize: 10.5, fontWeight: Typography.weights.bold, color: Colors.primary[600] },
  metricFillMuted: { backgroundColor: Colors.neutral[500] },
  metricValueMuted: { color: Colors.neutral[500] },
  reportHonesty: { fontFamily: Typography.fontFamily, fontSize: 10, lineHeight: 17, color: Colors.neutral[300], textAlign: 'right', backgroundColor: '#F7F8FC', borderWidth: 1, borderColor: '#E8EAF2', borderRadius: Radius.sm, paddingHorizontal: 9, paddingVertical: 7 },
});
