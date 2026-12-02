import { LocalizedText as Text, LocalizedTextInput as TextInput } from '@/components/LocalizedText';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { ChevronLeft, CircleHelp, Headphones, Plus, Search, Trash2, UserRound } from 'lucide-react-native';
import { AppBottomNav } from '@/components/AppBottomNav';
import { ArabicBottomNav } from '@/components/arabic/ArabicBottomNav';
import { IraqiBottomNav } from '@/components/iraqi/IraqiBottomNav';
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

// Keep the same simple structure in every course; language is context, not another card.
const CONVERSATION_COPY = {
  en: { shortName: 'انگلیسی' },
  ru: { shortName: 'روسی' },
  tr: { shortName: 'ترکی استانبولی' },
  de: { shortName: 'آلمانی' },
  fr: { shortName: 'فرانسوی' },
  es: { shortName: 'اسپانیایی' },
  ar: { shortName: 'عربی' },
  iq: { shortName: 'عربی عراقی' },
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
  const normalizeSearch = (value: string) => value.replace(/ي/g, 'ی').replace(/ك/g, 'ک').trim().toLocaleLowerCase();
  const [contacts, setContacts] = useState<RealContact[]>([]);
  const [loadingContacts, setLoadingContacts] = useState(true);
  const [contactsError, setContactsError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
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
    }, [configured, refreshResumeLanguage, refreshKey]),
  );

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.headerCopy}>
            <Text style={styles.title}>گفت‌وگو</Text>
            <Text style={styles.subtitle}>{copy.shortName}</Text>
          </View>
          <View style={styles.headerActions}>
            {configured ? <Pressable accessibilityRole="button" accessibilityLabel="پشتیبانی Milo" disabled={openingSupport} onPress={openSupport} style={styles.supportButton}>
              {openingSupport ? <ActivityIndicator size="small" color="#111111" /> : <CircleHelp size={21} color="#111111" />}
            </Pressable> : null}
            <PageNavigation tone="light" backFallback={homePath} />
          </View>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.practiceCard}>
          <View style={styles.practiceHeader}>
            <View style={styles.practiceIcon}><Headphones size={24} color={Colors.primary[600]} /></View>
            <View style={styles.practiceCopy}>
              <Text style={styles.practiceTitle}>تمرین مکالمه</Text>
              <Text style={styles.practiceText}>{lessonContext?.title || 'با جمله‌های درس فعلی تمرین کنید.'}</Text>
            </View>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`رفتن به اتاق گفت‌وگوی ${copy.shortName}`}
            onPress={() => router.push({
              pathname: '/dialogue-room/[language]',
              params: lessonId ? { language: displayCopyLang, lessonId } : { language: displayCopyLang },
            } as never)}
            style={({ pressed }) => [styles.simRoomsButton, pressed && styles.pressed]}
          >
            <Text keepColor style={styles.simRoomsText}>ورود به تمرین</Text>
            <ChevronLeft size={18} color={Colors.onColor} />
          </Pressable>
        </View>
        {configured && MANAGEMENT_BUILD ? <ChatAlertSettingsCard /> : null}
        <View style={styles.sectionRow}>
          <View style={styles.sectionTitleRow}>
            <Text style={styles.sectionLabel}>گفت‌وگوهای من</Text>
            {!loadingContacts && contacts.length > 0 ? <Text style={styles.countBadge}>{contacts.length.toLocaleString('fa-IR')}</Text> : null}
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="گفت‌وگوی جدید، افزودن مخاطب" style={({ pressed }) => [styles.newChatButton, pressed && styles.pressed]} onPress={() => router.push({ pathname: '/conversations/invite', params: { lessonId, lessonTitle, levelId, situation, language: convLanguage } } as never)}>
            <Plus size={16} color={Colors.onColor} /><Text keepColor style={styles.newChatText}>افزودن مخاطب</Text>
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

          </View>
        ) : (
          <View style={styles.emptyContacts}>
            <View style={styles.peopleIcon}><UserRound size={30} color={Colors.primary[400]} /></View>
            <Text style={styles.emptyTitle}>{contactsError ? 'دریافت مخاطبان انجام نشد' : 'هنوز مخاطبی اضافه نکرده‌اید'}</Text>
            <Text accessibilityRole={contactsError ? 'alert' : undefined} style={styles.emptyDesc}>{contactsError || 'برای شروع، از «افزودن مخاطب» استفاده کنید.'}</Text>
            {contactsError ? <Pressable accessibilityRole="button" accessibilityLabel="تلاش دوباره برای دریافت مخاطبان" onPress={() => setRefreshKey(value => value + 1)} style={styles.retryButton}><Text style={styles.detailsText}>تلاش دوباره</Text></Pressable> : null}
          </View>
        )}

      </ScrollView>
      {navLanguage === 'ar' ? <ArabicBottomNav /> : navLanguage === 'iq' ? <IraqiBottomNav /> : navLanguage === 'ru' ? <RussianBottomNav /> : navLanguage === 'tr' ? <TurkishBottomNav /> : navLanguage && navLanguage !== 'en' && NEW_COURSES[navLanguage as keyof typeof NEW_COURSES] ? <StarterBottomNav course={NEW_COURSES[navLanguage as keyof typeof NEW_COURSES]} /> : <AppBottomNav />}
    </View>
  );
}

const styles = StyleSheet.create({
  headerActions: { flexDirection: 'row-reverse', alignItems: 'center', gap: 6, flexShrink: 1 },
  practiceIcon: { width: 48, height: 48, borderRadius: 16, backgroundColor: Colors.primary[50], alignItems: 'center', justifyContent: 'center' },
  practiceCopy: { flex: 1, minWidth: 0 },
  retryButton: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 14 },
  pressed: { opacity: 0.72 },
  detailsText: { fontFamily: Typography.fontFamily, fontSize: 12, color: Colors.primary[600], textAlign: 'right' },
  sectionTitleRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 7, flex: 1 },
  countBadge: { fontSize: 12, color: Colors.primary[600], backgroundColor: Colors.primary[100], paddingHorizontal: 8, paddingVertical: 2, borderRadius: Radius.full },
  newChatButton: { minHeight: 44, paddingHorizontal: 10, borderRadius: Radius.lg, backgroundColor: Colors.primary[500], flexDirection: 'row-reverse', alignItems: 'center', gap: 5 },
  newChatText: { fontFamily: Typography.fontFamily, fontSize: 12, color: Colors.onColor },
  searchBox: { minHeight: 48, borderRadius: Radius.lg, paddingHorizontal: 12, borderWidth: 1, borderColor: Colors.neutral[800], backgroundColor: Colors.neutral[850], flexDirection: 'row-reverse', alignItems: 'center', gap: 8 },
  searchInput: { flex: 1, minWidth: 0, minHeight: 46, fontFamily: Typography.fontFamily, fontSize: 14, color: Colors.neutral[0], textAlign: 'right' },
  clearSearch: { minHeight: 44, justifyContent: 'center' },
  noResults: { alignItems: 'center', paddingVertical: 28, gap: 8 },
  errorText: { color: Colors.error[300], textAlign: 'right', fontSize: 13 },
  root: { flex: 1, backgroundColor: Colors.neutral[950] },
  header: { paddingTop: 16, paddingBottom: Spacing.md, paddingHorizontal: Spacing.lg, backgroundColor: Colors.neutral[850], borderBottomWidth: 1, borderBottomColor: Colors.neutral[800] },
  headerTop: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  headerCopy: { flex: 1, minWidth: 0 },
  title: { fontFamily: Typography.fontFamily, fontSize: 26, fontWeight: Typography.weights.bold, color: Colors.neutral[0], textAlign: 'right' },
  subtitle: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, color: Colors.neutral[400], textAlign: 'right', marginTop: 3 },
  content: { padding: Spacing.md, paddingBottom: 32, gap: Spacing.md, width: '100%', maxWidth: 760, alignSelf: 'center' },
  sectionLabel: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.md, fontWeight: Typography.weights.bold, color: Colors.neutral[200], textAlign: 'right' },
  sectionRow: { marginTop: Spacing.sm, flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center' },
  practiceCard: { borderRadius: Radius.xl, padding: Spacing.lg, backgroundColor: Colors.neutral[850], borderWidth: 1, borderColor: Colors.neutral[800], gap: Spacing.md },
  practiceHeader: { flexDirection: 'row-reverse', alignItems: 'center', gap: 12 },
  practiceTitle: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.lg, fontWeight: Typography.weights.bold, color: Colors.neutral[100], textAlign: 'right' },
  practiceText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, lineHeight: 23, color: Colors.neutral[300], textAlign: 'right', marginTop: 4 },
  simRoomsButton: { minHeight: 48, flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 16, paddingVertical: 10, borderRadius: Radius.lg, backgroundColor: Colors.primary[500] },
  simRoomsText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, fontWeight: Typography.weights.bold, lineHeight: 24, color: Colors.onColor, textAlign: 'center', writingDirection: 'rtl' },
  onlineDot: { position: 'absolute', left: 1, bottom: 3, width: 13, height: 13, borderRadius: 7, backgroundColor: Colors.success[500], borderWidth: 2, borderColor: Colors.neutral[850] },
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
  deleteContact: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  emptyContacts: { borderRadius: Radius.xl, padding: Spacing.lg, backgroundColor: Colors.neutral[850], borderWidth: 1, borderColor: Colors.neutral[800], alignItems: 'center', gap: 4 },
  peopleIcon: { width: 48, height: 48, borderRadius: 24, backgroundColor: Colors.neutral[900], alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.sm },
  emptyTitle: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.lg, fontWeight: Typography.weights.bold, color: Colors.neutral[200], textAlign: 'center' },
  emptyDesc: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.sm, color: Colors.neutral[300], textAlign: 'center', lineHeight: 22, marginTop: 6 },
  supportButton: { minWidth: 44, minHeight: 44, borderRadius: Radius.lg, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: Colors.neutral[800] },
});
