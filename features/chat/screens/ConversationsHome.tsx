import { LocalizedText as Text, LocalizedTextInput as TextInput } from '@/components/LocalizedText';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { ChevronLeft, MessageCircle, Mic2, Plus, QrCode, Search, ShieldCheck, Sparkles, Trash2, UserRound } from 'lucide-react-native';
import { AppBottomNav } from '@/components/AppBottomNav';
import { ArabicBottomNav } from '@/components/arabic/ArabicBottomNav';
import { RussianBottomNav } from '@/components/RussianBottomNav';
import { TurkishBottomNav } from '@/components/TurkishBottomNav';
import { StarterBottomNav } from '@/components/StarterBottomNav';
import { NEW_COURSES } from '@/lib/languages/newCourses';
import { readResumeSnapshot, type ResumeLanguage } from '@/lib/appResume';
import { PageNavigation } from '@/components/PageNavigation';
import { deleteConversationForMe, ensureSupportConversation, listRealContacts, syncMyEnglishLevel, type RealContact } from '@/lib/conversations';
import {
  cefrOfLevel,
  encodeCourseLevels,
  highestLevelOf,
  levelMeta,
  myAllCompletedLevels,
  parseStoredCourseLevels,
  type SharedLanguage,
} from '@/lib/sharedLevel';
import { readableSupabaseError } from '@/lib/errors';
import { isSupabaseConfigured } from '@/lib/supabaseConfig';
import { SupabaseSetupNotice } from '@/components/SupabaseSetupNotice';
import { ChatAlertSettingsCard } from '@/components/ChatAlertSettingsCard';
import { isLanguageEnabled, MANAGEMENT_BUILD, RUSSIAN_ONLY_BUILD } from '@/lib/features';
import { isLanguageId } from '@/lib/languages/registry';
import { Colors, Radius, Spacing, Typography } from '@/lib/theme';
import { timeAgo } from '@/lib/format';

type ConversationCopy = {
  shortName: string;
  headerTitle: string;
  headerSubtitle: string;
  chipLabel: string;
  practiceKicker: string;
  practiceTitle: string;
  practiceText: string;
  emptyDesc: string;
  assistTitle: string;
  assistDesc: string;
  textTitle: string;
  textDesc: string;
  voiceTitle: string;
  voiceDesc: string;
};

const CONVERSATION_COPY: Record<SharedLanguage | 'ar', ConversationCopy> = {
  en: {
    shortName: 'انگلیسی',
    headerTitle: 'مکالمه',
    headerSubtitle: 'تمرین واقعی انگلیسی، بدون ترس از اشتباه',
    chipLabel: 'انگلیسی (English)',
    practiceKicker: 'تمرین مکالمهٔ سطح‌محور',
    practiceTitle: '۳ تا ۶ نوبت، متناسب با سطح مشترک',
    practiceText: 'سطح مکالمه به‌صورت خودکار روی بالاترین سطحی تنظیم می‌شود که هر دو نفر کامل کرده‌اید؛ تعداد نوبت‌ها و سختی مأموریت‌ها هم با همان سطح هماهنگ می‌شود.',
    emptyDesc: 'دوست مسلط به انگلیسی را با کد دعوت اضافه کنید و در محیطی خصوصی تمرین کنید.',
    assistTitle: 'کمک هوشمند کنار گفتگوی واقعی',
    assistDesc: 'قبل از ارسال، ترجمه، اصلاح جمله و پیشنهاد پاسخ فقط برای شما نمایش داده می‌شود.',
    textTitle: 'پیام متنی',
    textDesc: 'با اصلاح اختیاری',
    voiceTitle: 'پیام صوتی',
    voiceDesc: 'تمرین تلفظ طبیعی',
  },
  ru: {
    shortName: 'روسی',
    headerTitle: 'مکالمهٔ روسی',
    headerSubtitle: 'گفت‌وگوی واقعی و گام‌به‌گام به زبان روسی',
    chipLabel: 'روسی (Русский)',
    practiceKicker: 'تمرین مکالمهٔ سطح‌محور روسی',
    practiceTitle: '۳ تا ۶ نوبت روسی، متناسب با سطح مشترک',
    practiceText: 'موضوعات از درس‌های Pre-A1 تا C1 روسی (از الفبا و احوال‌پرسی تا گفت‌وگوی آزاد) انتخاب می‌شوند و سختی نوبت‌ها روی بالاترین سطح مشترک روسی شما و مخاطب تنظیم می‌شود.',
    emptyDesc: 'دوست روسی‌زبان یا هم‌مسیر یادگیری روسی خود را با کد دعوت اضافه کنید تا بر اساس درس‌های روسی تمرین کنید.',
    assistTitle: 'کمک هوشمند کنار گفتگوی روسی',
    assistDesc: 'قبل از ارسال پیام روسی، بازخورد گام‌به‌گام، راهنمای واژه‌های کلیدی و ترجمه فقط برای شما نمایش داده می‌شود.',
    textTitle: 'پیام متنی روسی',
    textDesc: 'با خط سیریلیک و بررسی هدف',
    voiceTitle: 'پیام صوتی روسی',
    voiceDesc: 'تشخیص و تمرین تلفظ روسی',
  },
  tr: {
    shortName: 'ترکی استانبولی',
    headerTitle: 'مکالمهٔ ترکی استانبولی',
    headerSubtitle: 'گفت‌وگوی واقعی و گام‌به‌گام به زبان ترکی استانبولی',
    chipLabel: 'ترکی استانبولی (Türkçe)',
    practiceKicker: 'تمرین مکالمهٔ سطح‌محور ترکی استانبولی',
    practiceTitle: '۳ تا ۶ نوبت ترکی استانبولی، متناسب با سطح مشترک',
    practiceText: 'موضوعات از درس‌های Pre-A1 تا C1 ترکی استانبولی انتخاب می‌شوند و سختی نوبت‌ها روی بالاترین سطح مشترک ترکی شما و مخاطب تنظیم می‌شود.',
    emptyDesc: 'دوست مسلط یا هم‌مسیر یادگیری ترکی استانبولی خود را با کد دعوت اضافه کنید تا بر اساس درس‌های ترکی تمرین کنید.',
    assistTitle: 'کمک هوشمند کنار گفتگوی ترکی استانبولی',
    assistDesc: 'قبل از ارسال پیام ترکی، بازخورد گام‌به‌گام، راهنمای واژه‌های کلیدی و ترجمه فقط برای شما نمایش داده می‌شود.',
    textTitle: 'پیام متنی ترکی',
    textDesc: 'با بررسی هدف و ساختار',
    voiceTitle: 'پیام صوتی ترکی',
    voiceDesc: 'تشخیص و تمرین تلفظ ترکی',
  },
  de: {
    shortName: 'آلمانی',
    headerTitle: 'مکالمهٔ آلمانی',
    headerSubtitle: 'گفت‌وگوی واقعی و گام‌به‌گام به زبان آلمانی',
    chipLabel: 'آلمانی (Deutsch)',
    practiceKicker: 'تمرین مکالمهٔ سطح‌محور آلمانی',
    practiceTitle: '۳ تا ۶ نوبت آلمانی، متناسب با سطح مشترک',
    practiceText: 'موضوعات از درس‌های Pre-A1 تا C1 آلمانی انتخاب می‌شوند و سختی نوبت‌ها روی بالاترین سطح مشترک آلمانی شما و مخاطب تنظیم می‌شود.',
    emptyDesc: 'دوست مسلط یا هم‌مسیر یادگیری آلمانی خود را با کد دعوت اضافه کنید تا بر اساس درس‌های آلمانی تمرین کنید.',
    assistTitle: 'کمک هوشمند کنار گفتگوی آلمانی',
    assistDesc: 'قبل از ارسال پیام آلمانی، بازخورد گام‌به‌گام، راهنمای واژه‌های کلیدی و ترجمه فقط برای شما نمایش داده می‌شود.',
    textTitle: 'پیام متنی آلمانی',
    textDesc: 'با بررسی هدف و ساختار',
    voiceTitle: 'پیام صوتی آلمانی',
    voiceDesc: 'تشخیص و تمرین تلفظ آلمانی',
  },
  fr: {
    shortName: 'فرانسوی',
    headerTitle: 'مکالمهٔ فرانسوی',
    headerSubtitle: 'گفت‌وگوی واقعی و گام‌به‌گام به زبان فرانسوی',
    chipLabel: 'فرانسوی (Français)',
    practiceKicker: 'تمرین مکالمهٔ سطح‌محور فرانسوی',
    practiceTitle: '۳ تا ۶ نوبت فرانسوی، متناسب با سطح مشترک',
    practiceText: 'موضوعات از درس‌های Pre-A1 تا C1 فرانسوی انتخاب می‌شوند و سختی نوبت‌ها روی بالاترین سطح مشترک فرانسوی شما و مخاطب تنظیم می‌شود.',
    emptyDesc: 'دوست مسلط یا هم‌مسیر یادگیری فرانسوی خود را با کد دعوت اضافه کنید تا بر اساس درس‌های فرانسوی تمرین کنید.',
    assistTitle: 'کمک هوشمند کنار گفتگوی فرانسوی',
    assistDesc: 'قبل از ارسال پیام فرانسوی، بازخورد گام‌به‌گام، راهنمای واژه‌های کلیدی و ترجمه فقط برای شما نمایش داده می‌شود.',
    textTitle: 'پیام متنی فرانسوی',
    textDesc: 'با بررسی هدف و ساختار',
    voiceTitle: 'پیام صوتی فرانسوی',
    voiceDesc: 'تشخیص و تمرین تلفظ فرانسوی',
  },
  es: {
    shortName: 'اسپانیایی',
    headerTitle: 'مکالمهٔ اسپانیایی',
    headerSubtitle: 'گفت‌وگوی واقعی و گام‌به‌گام به زبان اسپانیایی',
    chipLabel: 'اسپانیایی (Español)',
    practiceKicker: 'تمرین مکالمهٔ سطح‌محور اسپانیایی',
    practiceTitle: '۳ تا ۶ نوبت اسپانیایی، متناسب با سطح مشترک',
    practiceText: 'موضوعات از درس‌های Pre-A1 تا C1 اسپانیایی انتخاب می‌شوند و سختی نوبت‌ها روی بالاترین سطح مشترک اسپانیایی شما و مخاطب تنظیم می‌شود.',
    emptyDesc: 'دوست مسلط یا هم‌مسیر یادگیری اسپانیایی خود را با کد دعوت اضافه کنید تا بر اساس درس‌های اسپانیایی تمرین کنید.',
    assistTitle: 'کمک هوشمند کنار گفتگوی اسپانیایی',
    assistDesc: 'قبل از ارسال پیام اسپانیایی، بازخورد گام‌به‌گام، راهنمای واژه‌های کلیدی و ترجمه فقط برای شما نمایش داده می‌شود.',
    textTitle: 'پیام متنی اسپانیایی',
    textDesc: 'با بررسی هدف و ساختار',
    voiceTitle: 'پیام صوتی اسپانیایی',
    voiceDesc: 'تشخیص و تمرین تلفظ اسپانیایی',
  },
  ar: {
    shortName: 'عربی',
    headerTitle: 'مکالمهٔ عربی',
    headerSubtitle: 'گفت‌وگوی واقعی و گام‌به‌گام به زبان عربی',
    chipLabel: 'عربی (العربية)',
    practiceKicker: 'تمرین مکالمهٔ سطح‌محور عربی',
    practiceTitle: '۳ تا ۶ نوبت عربی، متناسب با سطح مشترک',
    practiceText: 'موضوعات از درس‌های Pre-A1 تا C1 عربی (از حروف و احوال‌پرسی تا گفت‌وگوی آزاد) انتخاب می‌شوند و سختی نوبت‌ها روی بالاترین سطح مشترک عربی شما و مخاطب تنظیم می‌شود.',
    emptyDesc: 'دوست مسلط یا هم‌مسیر یادگیری عربی خود را با کد دعوت اضافه کنید تا بر اساس درس‌های عربی تمرین کنید.',
    assistTitle: 'کمک هوشمند کنار گفتگوی عربی',
    assistDesc: 'قبل از ارسال پیام عربی، بازخورد گام‌به‌گام، راهنمای واژه‌های کلیدی و ترجمه فقط برای شما نمایش داده می‌شود.',
    textTitle: 'پیام متنی عربی',
    textDesc: 'با خط عربی و بررسی هدف',
    voiceTitle: 'پیام صوتی عربی',
    voiceDesc: 'تشخیص و تمرین تلفظ عربی',
  },
};

const toSharedLanguage = (value: string | null | undefined): SharedLanguage | null =>
  value && value !== 'ar' && isLanguageId(value) ? (value as SharedLanguage) : null;

const toCopyLanguage = (value: string | null | undefined): SharedLanguage | 'ar' | null =>
  isLanguageId(value) ? (value as SharedLanguage | 'ar') : null;

export default function ConversationsHome() {
  const router = useRouter();
  const { lessonId, lessonTitle, levelId, situation, language } = useLocalSearchParams<{ lessonId?: string; lessonTitle?: string; levelId?: string; situation?: string; language?: string }>();
  const lessonContext = lessonTitle ? { title: String(lessonTitle), level: levelId ? String(levelId) : '', situation: situation ? String(situation) : '', language: language ? String(language) : '' } : null;
  const [search, setSearch] = useState('');
  const [showPracticeDetails, setShowPracticeDetails] = useState(false);
  const normalizeSearch = (value: string) => value.replace(/ي/g, 'ی').replace(/ك/g, 'ک').trim().toLocaleLowerCase();
  const [contacts, setContacts] = useState<RealContact[]>([]);
  const [loadingContacts, setLoadingContacts] = useState(true);
  const [contactsError, setContactsError] = useState<string | null>(null);
  const [deletingConversationId, setDeletingConversationId] = useState<string | null>(null);

  const visibleContacts = contacts.filter(contact => normalizeSearch(contact.displayName).includes(normalizeSearch(search)));
  const configured = isSupabaseConfigured();
  const [openingSupport, setOpeningSupport] = useState(false);
  // The conversation hub is shared by every language; keep the learner's own course navigation under it.
  const [activeLanguage, setActiveLanguage] = useState<ResumeLanguage>(null);
  const refreshResumeLanguage = useCallback(() => {
    let alive = true;
    void readResumeSnapshot()
      .then((snapshot) => {
        if (!alive) return;
        setActiveLanguage(snapshot?.language ?? null);
      })
      .catch(() => undefined);
    return () => { alive = false; };
  }, []);
  useEffect(() => refreshResumeLanguage(), [refreshResumeLanguage]);
  const requestedCopyLang = toCopyLanguage(typeof language === 'string' ? language : undefined);
  const requestedLang = toSharedLanguage(typeof language === 'string' ? language : undefined);
  const candidateLang = requestedLang ?? toSharedLanguage(activeLanguage);
  const convLanguage: SharedLanguage = RUSSIAN_ONLY_BUILD
    ? 'ru'
    : candidateLang && isLanguageEnabled(candidateLang)
      ? candidateLang
      : isLanguageEnabled('en')
        ? 'en'
        : 'ru';
  const navLanguage: ResumeLanguage = requestedCopyLang ?? activeLanguage;
  const displayCopyLang: SharedLanguage | 'ar' = !RUSSIAN_ONLY_BUILD && navLanguage === 'ar' && isLanguageEnabled('ar') ? 'ar' : convLanguage;
  const homePath = navLanguage && navLanguage !== 'en' ? `/learn/${navLanguage}` : navLanguage === 'en' ? '/lang' : '/languages';
  const copy = CONVERSATION_COPY[displayCopyLang];
  const lessonLangCopy = CONVERSATION_COPY[toCopyLanguage(lessonContext?.language) ?? displayCopyLang];

  const openSupport = () => {
    if (openingSupport) return;
    setOpeningSupport(true);
    ensureSupportConversation()
      .then((conversationId) => router.push({ pathname: '/conversations/human/[conversationId]', params: { conversationId, name: 'پشتیبانی Milo', support: '1' } } as never))
      .catch((cause) => setContactsError(readableSupabaseError(cause)))
      .finally(() => setOpeningSupport(false));
  };

  const confirmDelete = (contact: RealContact) => {
    Alert.alert(
      'حذف مخاطب و گفتگو',
      `گفتگو با «${contact.displayName}» از این دستگاه حذف شود؟ این کار پیام‌ها را برای مخاطب مقابل حذف نمی‌کند.`,
      [
        { text: 'انصراف', style: 'cancel' },
        {
          text: 'حذف برای من',
          style: 'destructive',
          onPress: () => {
            setDeletingConversationId(contact.conversationId);
            void deleteConversationForMe(contact.conversationId)
              .then(() => {
                setContacts(current => current.filter(item => item.conversationId !== contact.conversationId));
                setContactsError(null);
              })
              .catch(cause => setContactsError(readableSupabaseError(cause)))
              .finally(() => setDeletingConversationId(null));
          },
        },
      ],
    );
  };

  useFocusEffect(
    useCallback(() => {
      const stopResume = refreshResumeLanguage();
      // Nothing to fetch without a real project; show the setup checklist
      // instead of a failed request.
      if (!configured) {
        setLoadingContacts(false);
        setContactsError(null);
        return stopResume;
      }
      // Publish my completed levels for both English and Russian so any partner
      // can compute the highest level we have both completed.
      void (async () => {
        try {
          const allLevels = await myAllCompletedLevels();
          await syncMyEnglishLevel(encodeCourseLevels(allLevels));
        } catch {
          // Offline or profile not ready; the partner keeps the last synced level.
        }
      })();
      let active = true;
      setLoadingContacts(true);
      listRealContacts()
        .then((rows) => {
          if (!active) return;
          setContacts(rows);
          setContactsError(null);
        })
        .catch((cause) => {
          if (active) setContactsError(readableSupabaseError(cause));
        })
        .finally(() => {
          if (active) setLoadingContacts(false);
        });
      return () => { active = false; stopResume(); };
    }, [configured, refreshResumeLanguage]),
  );

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.headerCopy}>
            <Text style={styles.title}>گفت‌وگو</Text>
            <Text style={styles.subtitle}>{copy.headerSubtitle}</Text>
            <View style={styles.headerBadge}><ShieldCheck size={13} color={Colors.primary[600]} /><Text style={styles.headerBadgeText}>فضای خصوصی تمرین شما</Text></View>
          </View>
          <PageNavigation tone="dark" backFallback={homePath} />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {lessonContext ? (
          <View style={styles.lessonContextCard}>
            <Text style={styles.lessonContextKicker}>موضوع مرجع درس — فقط برای انتخاب سناریو</Text>
            <Text style={styles.lessonContextTitle}>{lessonContext.title}</Text>
            <Text style={styles.lessonContextText}>{lessonContext.situation || 'موضوع کلی درس برای شروع یک گفت‌وگوی تازه.'}</Text>
            <Text style={styles.lessonContextMeta}>{lessonLangCopy.shortName}{lessonContext.level ? ` · سطح ${lessonContext.level}` : ''}</Text>
          </View>
        ) : null}
        <View style={styles.practiceCard}>
          <View style={styles.practiceHeader}>
            <Sparkles size={18} color={Colors.primary[300]} />
            <Text style={styles.practiceKicker}>{copy.practiceKicker}</Text>
          </View>
          <Text style={styles.practiceTitle}>{copy.practiceTitle}</Text>
          <Pressable accessibilityRole="button" accessibilityState={{ expanded: showPracticeDetails }} onPress={() => setShowPracticeDetails(value => !value)} style={styles.detailsButton}>
            <Text style={styles.detailsText}>{showPracticeDetails ? 'بستن راهنمای تمرین' : 'تمرین چطور انجام می‌شود؟'}</Text>
          </Pressable>
          {showPracticeDetails ? <Text style={styles.practiceText}>{copy.practiceText}</Text> : null}
          {!lessonContext ? (
            <View style={styles.langToggleRow}>
              <Text style={styles.langToggleLabel}>زبان مکالمه:</Text>
              <View style={[styles.langChip, styles.langChipActive]}>
                <Text style={[styles.langChipText, styles.langChipTextActive]}>
                  {copy.chipLabel}
                </Text>
              </View>
            </View>
          ) : null}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`رفتن به اتاق گفت‌وگوی ${copy.shortName}`}
            onPress={() => router.push({
              pathname: '/dialogue-room/[language]',
              params: lessonId ? { language: displayCopyLang, lessonId } : { language: displayCopyLang },
            } as never)}
            style={styles.simRoomsButton}
          >
            <Text style={styles.simRoomsText}>
              ورود به اتاق گفت‌وگوی {copy.shortName}
            </Text>
            <ChevronLeft size={16} color={Colors.primary[300]} />
          </Pressable>
        </View>
        {configured && MANAGEMENT_BUILD ? <ChatAlertSettingsCard /> : null}
        {configured && (
          <Pressable accessibilityRole="button" style={styles.supportButton} disabled={openingSupport} onPress={openSupport}>
            <MessageCircle size={17} color="#111111" />
            <Text keepColor style={styles.supportText}>{openingSupport ? 'در حال باز کردن...' : 'گفتگو با پشتیبانی Milo'}</Text>
          </Pressable>
        )}
        <View style={styles.sectionRow}>
          <View style={styles.sectionTitleRow}>
            <Text style={styles.sectionLabel}>گفت‌وگوهای من</Text>
            {!loadingContacts && contacts.length > 0 ? <Text style={styles.countBadge}>{contacts.length.toLocaleString('fa-IR')}</Text> : null}
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="گفت‌وگوی جدید، افزودن مخاطب" style={({ pressed }) => [styles.newChatButton, pressed && styles.pressed]} onPress={() => router.push({ pathname: '/conversations/invite', params: { lessonId, lessonTitle, levelId, situation, language: convLanguage } } as never)}>
            <Plus size={16} color={Colors.onColor} /><Text keepColor style={styles.newChatText}>گفت‌وگوی جدید</Text>
          </Pressable>
        </View>

        {contacts.length > 0 ? (
          <View style={styles.searchBox}>
            <Search size={18} color={Colors.neutral[400]} />
            <TextInput accessibilityLabel="جست‌وجوی مخاطب" placeholder="جست‌وجوی نام مخاطب…" placeholderTextColor={Colors.neutral[400]} value={search} onChangeText={setSearch} style={styles.searchInput} />
            {search ? <Pressable accessibilityRole="button" accessibilityLabel="پاک کردن جست‌وجو" onPress={() => setSearch('')} style={styles.clearSearch}><Text style={styles.detailsText}>پاک کردن</Text></Pressable> : null}
          </View>
        ) : null}
        {contactsError && contacts.length > 0 ? <Text accessibilityRole="alert" style={styles.errorText}>{contactsError}</Text> : null}
        {!configured ? <SupabaseSetupNotice /> : null}

        {loadingContacts ? (
          <View style={styles.loadingContacts}><ActivityIndicator color={Colors.primary[400]} /><Text style={styles.loadingText}>در حال دریافت مخاطبان…</Text></View>
        ) : contacts.length ? (
          <View style={styles.contactsList}>
            {visibleContacts.map((contact) => {
              const online = !!contact.lastSeen && Date.now() - new Date(contact.lastSeen).getTime() < 5 * 60 * 1000;
              const parsed = parseStoredCourseLevels(contact.englishLevel)[convLanguage];
              const highest = highestLevelOf(parsed.completed);
              const badgeLevelId = highest ?? 0;
              const badgeColor = levelMeta(badgeLevelId, convLanguage).color;
              const levelSummary = highest !== null ? `تکمیل‌شده: ${cefrOfLevel(highest)}` : 'شروع: Pre-A1';
              return (
                <Pressable
                  key={contact.id}
                  accessibilityRole="button"
                  accessibilityLabel={`گفت‌وگو با ${contact.displayName}`}
                  style={({ pressed }) => [styles.contactCard, pressed && styles.pressed]}
                  onPress={() => router.push({ pathname: '/conversations/human/[conversationId]', params: { conversationId: contact.conversationId, name: contact.displayName, lessonTitle, levelId, situation, language: convLanguage, lessonId, lastSeen: contact.lastSeen ?? '', partnerLevel: contact.englishLevel } } as never)}
                >
                  <View style={styles.realAvatar}><Text style={styles.realAvatarText}>{contact.avatarEmoji}</Text>{online ? <View style={styles.onlineDot} /> : null}</View>
                  <View style={styles.realContactText}>
                    <View style={styles.realContactTop}>
                      <Text numberOfLines={1} style={styles.realContactName}>{contact.displayName}</Text>
                      <View style={[styles.contactLevelPill, { backgroundColor: badgeColor + '26', borderColor: badgeColor + '70' }]}>
                        <Text style={[styles.contactLevelText, { color: badgeColor }]}>{cefrOfLevel(badgeLevelId)}</Text>
                      </View>
                    </View>
                    <Text style={styles.realContactStatus}>{online ? 'آنلاین' : contact.lastSeen ? `آخرین بازدید ${timeAgo(contact.lastSeen)}` : 'مخاطب واقعی'} · {levelSummary}</Text>
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`حذف مخاطب و گفتگو با ${contact.displayName}`}
                    hitSlop={8}
                    style={styles.deleteContact}
                    disabled={deletingConversationId === contact.conversationId}
                    onPress={event => { event.stopPropagation(); confirmDelete(contact); }}
                  >
                    {deletingConversationId === contact.conversationId ? <ActivityIndicator size="small" color={Colors.error[300]} /> : <Trash2 size={17} color={Colors.error[300]} />}
                  </Pressable>
                  <ChevronLeft size={20} color={Colors.neutral[500]} />
                </Pressable>
              );
            })}
            {visibleContacts.length === 0 ? <View style={styles.noResults}><Search size={24} color={Colors.neutral[400]} /><Text style={styles.emptyTitle}>مخاطبی پیدا نشد</Text><Text style={styles.emptyDesc}>نام دیگری را جست‌وجو کنید.</Text></View> : null}
            <Pressable accessibilityRole="button" style={styles.addAnother} onPress={() => router.push({ pathname: '/conversations/invite', params: { lessonId, lessonTitle, levelId, situation, language: convLanguage } } as never)}><Plus size={17} color={Colors.primary[300]} /><Text style={styles.addAnotherText}>افزودن مخاطب دیگر</Text></Pressable>
          </View>
        ) : (
          <View style={styles.emptyContacts}>
            <View style={styles.peopleIcon}><UserRound size={30} color={Colors.primary[400]} /></View>
            <Text style={styles.emptyTitle}>{contactsError ? 'دریافت مخاطبان انجام نشد' : 'هنوز مخاطبی اضافه نکرده‌اید'}</Text>
            <Text style={styles.emptyDesc}>{contactsError || copy.emptyDesc}</Text>
            <Pressable accessibilityRole="button" style={styles.inviteButton} onPress={() => router.push({ pathname: '/conversations/invite', params: { lessonId, lessonTitle, levelId, situation, language: convLanguage } } as never)}>
              <Plus size={19} color={Colors.onColor} />
              <Text style={styles.inviteText}>افزودن مخاطب واقعی</Text>
            </Pressable>
            <View style={styles.inviteMethods}>
              <View style={styles.method}><QrCode size={15} color={Colors.neutral[500]} /><Text style={styles.methodText}>کد دعوت</Text></View>
              <View style={styles.method}><ShieldCheck size={15} color={Colors.neutral[500]} /><Text style={styles.methodText}>ارتباط خصوصی</Text></View>
            </View>
          </View>
        )}

        <View style={styles.assistCard}>
          <Sparkles size={21} color={Colors.warning[400]} />
          <View style={styles.assistText}>
            <Text style={styles.assistTitle}>{copy.assistTitle}</Text>
            <Text style={styles.assistDesc}>{copy.assistDesc}</Text>
          </View>
        </View>

        <View style={styles.modeRow}>
          <View style={styles.modeCard}><MessageCircle size={20} color={Colors.success[400]} /><Text style={styles.modeTitle}>{copy.textTitle}</Text><Text style={styles.modeDesc}>{copy.textDesc}</Text></View>
          <View style={styles.modeCard}><Mic2 size={20} color={Colors.error[300]} /><Text style={styles.modeTitle}>{copy.voiceTitle}</Text><Text style={styles.modeDesc}>{copy.voiceDesc}</Text></View>
        </View>
      </ScrollView>
      {navLanguage === 'ar' ? <ArabicBottomNav /> : navLanguage === 'ru' ? <RussianBottomNav /> : navLanguage === 'tr' ? <TurkishBottomNav /> : navLanguage && navLanguage !== 'en' && NEW_COURSES[navLanguage as keyof typeof NEW_COURSES] ? <StarterBottomNav course={NEW_COURSES[navLanguage as keyof typeof NEW_COURSES]} /> : <AppBottomNav />}
    </View>
  );
}

const styles = StyleSheet.create({
  pressed: { opacity: 0.72 },
  headerBadge: { flexDirection: 'row-reverse', alignItems: 'center', gap: 5, marginTop: 8 },
  headerBadgeText: { fontFamily: Typography.fontFamily, fontSize: 11, color: Colors.primary[600] },
  detailsButton: { alignSelf: 'flex-end', minHeight: 44, justifyContent: 'center' },
  detailsText: { fontFamily: Typography.fontFamily, fontSize: 12, color: Colors.primary[600], textAlign: 'right' },
  sectionTitleRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 7, flex: 1 },
  countBadge: { fontSize: 12, color: Colors.primary[600], backgroundColor: Colors.primary[100], paddingHorizontal: 8, paddingVertical: 2, borderRadius: Radius.full },
  newChatButton: { minHeight: 44, paddingHorizontal: 12, borderRadius: Radius.lg, backgroundColor: Colors.primary[500], flexDirection: 'row-reverse', alignItems: 'center', gap: 5 },
  newChatText: { fontFamily: Typography.fontFamily, fontSize: 12, color: Colors.onColor },
  searchBox: { minHeight: 48, borderRadius: Radius.lg, paddingHorizontal: 12, borderWidth: 1, borderColor: Colors.neutral[800], backgroundColor: Colors.neutral[850], flexDirection: 'row-reverse', alignItems: 'center', gap: 8 },
  searchInput: { flex: 1, minWidth: 0, minHeight: 46, fontFamily: Typography.fontFamily, fontSize: 14, color: Colors.neutral[0], textAlign: 'right' },
  clearSearch: { minHeight: 44, justifyContent: 'center' },
  noResults: { alignItems: 'center', paddingVertical: 28, gap: 8 },
  errorText: { color: Colors.error[300], textAlign: 'right', fontSize: 13 },
  root: { flex: 1, backgroundColor: Colors.neutral[950] },
  header: { paddingTop: 16, paddingBottom: Spacing.lg, paddingHorizontal: Spacing.lg, backgroundColor: Colors.neutral[850], borderBottomWidth: 1, borderBottomColor: Colors.neutral[800] },
  headerTop: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  headerCopy: { flex: 1, alignItems: 'flex-end' },
  title: { fontFamily: Typography.fontFamily, fontSize: 26, fontWeight: Typography.weights.bold, color: Colors.neutral[0], textAlign: 'right' },
  subtitle: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, color: Colors.neutral[400], textAlign: 'right', marginTop: 3 },
  content: { padding: Spacing.md, paddingBottom: 32, gap: Spacing.md, width: '100%', maxWidth: 760, alignSelf: 'center' },
  sectionLabel: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.md, fontWeight: Typography.weights.bold, color: Colors.neutral[200], textAlign: 'right' },
  sectionRow: { marginTop: Spacing.sm, flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center' },
  sectionHint: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, color: Colors.neutral[600] },
  lessonContextCard: { borderRadius: Radius.xl, padding: Spacing.md, backgroundColor: Colors.accent[500] + '12', borderWidth: 1, borderColor: Colors.accent[500] + '35', gap: 4 },
  lessonContextKicker: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, color: Colors.accent[300], textAlign: 'right' },
  lessonContextTitle: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.lg, fontWeight: Typography.weights.bold, color: Colors.neutral[100], textAlign: 'right' },
  lessonContextText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, lineHeight: 21, color: Colors.neutral[400], textAlign: 'right' },
  lessonContextMeta: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, color: Colors.success[400], textAlign: 'right', marginTop: 3 },
  practiceCard: { borderRadius: Radius.xl, padding: Spacing.md, backgroundColor: Colors.neutral[850], borderWidth: 1, borderColor: Colors.primary[500] + '35', gap: 7 },
  practiceHeader: { flexDirection: 'row-reverse', alignItems: 'center', gap: 6 },
  practiceKicker: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, color: Colors.primary[300], textAlign: 'right' },
  practiceTitle: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.lg, fontWeight: Typography.weights.bold, color: Colors.neutral[100], textAlign: 'right' },
  practiceText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, lineHeight: 21, color: Colors.neutral[300], textAlign: 'right' },
  langToggleRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 8, marginTop: 4 },
  langToggleLabel: { fontFamily: Typography.fontFamily, fontSize: 11, color: Colors.neutral[400] },
  langChip: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: Radius.full, backgroundColor: Colors.neutral[900], borderWidth: 1, borderColor: Colors.neutral[700] },
  langChipActive: { backgroundColor: Colors.primary[100], borderColor: Colors.primary[400] },
  langChipText: { fontFamily: Typography.fontFamily, fontSize: 11, color: Colors.neutral[200] },
  langChipTextActive: { color: Colors.primary[700], fontWeight: Typography.weights.bold },
  simRoomsButton: { marginTop: 6, flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', gap: 8, paddingHorizontal: 12, paddingVertical: 9, borderRadius: Radius.lg, backgroundColor: Colors.primary[500] + '18', borderWidth: 1, borderColor: Colors.primary[500] + '40' },
  simRoomsText: { flex: 1, fontFamily: Typography.fontFamily, fontSize: 11.5, lineHeight: 18, color: Colors.primary[200], textAlign: 'right', writingDirection: 'rtl' },
  emmaCard: { borderRadius: Radius.xl, padding: Spacing.md, backgroundColor: Colors.neutral[850], borderWidth: 1, borderColor: Colors.accent[500] + '50', flexDirection: 'row-reverse', alignItems: 'center', gap: Spacing.md },
  avatarWrap: { position: 'relative' },
  emmaAvatar: { width: 62, height: 62, borderRadius: 31, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.accent[500] + '20' },
  avatarEmoji: { fontSize: 34 },
  onlineDot: { position: 'absolute', left: 1, bottom: 3, width: 13, height: 13, borderRadius: 7, backgroundColor: Colors.success[500], borderWidth: 2, borderColor: Colors.neutral[850] },
  contactText: { flex: 1 },
  nameRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 7 },
  contactName: { fontFamily: Typography.latinFontFamily, fontSize: 19, fontWeight: '800', color: Colors.neutral[50], textAlign: 'left', writingDirection: 'ltr' },
  aiBadge: { flexDirection: 'row-reverse', alignItems: 'center', gap: 4, borderRadius: Radius.full, paddingHorizontal: 7, paddingVertical: 3, backgroundColor: Colors.accent[500] + '15' },
  aiBadgeText: { fontFamily: Typography.fontFamily, fontSize: 9, color: Colors.accent[300] },
  contactDesc: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, color: Colors.neutral[400], textAlign: 'right', lineHeight: 18, marginTop: 3 },
  capabilities: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 5, marginTop: 8 },
  capability: { fontFamily: Typography.fontFamily, fontSize: 9, color: Colors.neutral[400], backgroundColor: Colors.neutral[700], borderRadius: Radius.full, paddingHorizontal: 7, paddingVertical: 3 },
  loadingContacts: { minHeight: 110, borderRadius: Radius.xl, backgroundColor: Colors.neutral[900], alignItems: 'center', justifyContent: 'center', gap: Spacing.sm },
  loadingText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, color: Colors.neutral[500] },
  contactsList: { gap: Spacing.sm },
  contactCard: { minHeight: 72, borderRadius: Radius.lg, backgroundColor: Colors.neutral[850], borderWidth: 1, borderColor: Colors.neutral[800], padding: Spacing.md, flexDirection: 'row-reverse', alignItems: 'center', gap: Spacing.md },
  realAvatar: { width: 46, height: 46, borderRadius: 23, backgroundColor: Colors.primary[500] + '15', alignItems: 'center', justifyContent: 'center' },
  realAvatarText: { fontSize: 25 },
  realContactText: { flex: 1 },
  realContactTop: { flexDirection: 'row-reverse', alignItems: 'center', gap: 7 },
  realContactName: { flex: 1, fontFamily: Typography.fontFamily, fontSize: Typography.sizes.md, fontWeight: Typography.weights.bold, color: Colors.neutral[100], textAlign: 'right' },
  contactLevelPill: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: Radius.full, borderWidth: 1 },
  contactLevelText: { fontFamily: Typography.latinFontFamily, fontSize: 10, fontWeight: '800', writingDirection: 'ltr' },
  realContactStatus: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, color: Colors.neutral[400], textAlign: 'right', marginTop: 3 },
  deleteContact: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.error[500] + '10', borderWidth: 1, borderColor: Colors.error[500] + '25' },
  addAnother: { minHeight: 44, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.primary[500] + '35', flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: 6 },
  addAnotherText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, color: Colors.primary[300] },
  emptyContacts: { borderRadius: Radius.xl, padding: Spacing.xl, backgroundColor: Colors.neutral[900], borderWidth: 1, borderColor: Colors.neutral[800], alignItems: 'center' },
  peopleIcon: { width: 62, height: 62, borderRadius: 31, backgroundColor: Colors.primary[500] + '14', alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.md },
  emptyTitle: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.lg, fontWeight: Typography.weights.bold, color: Colors.neutral[200], textAlign: 'center' },
  emptyDesc: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, color: Colors.neutral[500], textAlign: 'center', lineHeight: 22, marginTop: 6 },
  inviteButton: { minHeight: 46, marginTop: Spacing.lg, paddingHorizontal: Spacing.xl, borderRadius: Radius.lg, backgroundColor: Colors.primary[500], flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: 7, borderWidth: 2, borderColor: '#FFFFFF', shadowColor: '#1E1B4B', shadowOpacity: 0.28, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 6 },
  supportButton: { minHeight: 48, marginTop: Spacing.lg, paddingHorizontal: Spacing.xl, borderRadius: Radius.lg, backgroundColor: '#FFFFFF', flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: 8, borderWidth: 1, borderColor: '#E4E7EE', shadowColor: '#1E1B4B', shadowOpacity: 0.04, shadowRadius: 14, shadowOffset: { width: 0, height: 7 }, elevation: 1 },
  supportText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, fontWeight: Typography.weights.bold, color: '#111111' },
  inviteText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, fontWeight: Typography.weights.bold, color: Colors.onColor },
  inviteMethods: { flexDirection: 'row-reverse', gap: Spacing.md, marginTop: Spacing.md },
  method: { flexDirection: 'row-reverse', gap: 5, alignItems: 'center' },
  methodText: { fontFamily: Typography.fontFamily, fontSize: 10, color: Colors.neutral[600] },
  assistCard: { borderRadius: Radius.lg, padding: Spacing.md, backgroundColor: Colors.warning[500] + '0B', borderWidth: 1, borderColor: Colors.warning[500] + '20', flexDirection: 'row-reverse', alignItems: 'flex-start', gap: Spacing.sm },
  assistText: { flex: 1 },
  assistTitle: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, fontWeight: Typography.weights.bold, color: Colors.warning[300], textAlign: 'right' },
  assistDesc: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, color: Colors.neutral[500], textAlign: 'right', lineHeight: 19, marginTop: 3 },
  modeRow: { flexDirection: 'row-reverse', gap: Spacing.sm },
  modeCard: { flex: 1, borderRadius: Radius.lg, backgroundColor: Colors.neutral[850], padding: Spacing.md, borderWidth: 1, borderColor: Colors.neutral[800], alignItems: 'center', gap: 5 },
  modeTitle: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, fontWeight: Typography.weights.bold, color: Colors.neutral[200] },
  modeDesc: { fontFamily: Typography.fontFamily, fontSize: 10, color: Colors.neutral[600] },
});
