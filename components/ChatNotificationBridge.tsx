import { LocalizedText as Text } from '@/components/LocalizedText';
import { useEffect, useRef, useState } from 'react';
import { AppState, Platform, Pressable, StyleSheet, View } from 'react-native';
import { useGlobalSearchParams, usePathname, useRouter } from 'expo-router';
import * as Notifications from 'expo-notifications';
import { isSupabaseConfigured } from '@/lib/supabaseConfig';
import {
  setActiveChatNotificationConversation,
  startChatNotifications,
  type ChatNotificationEvent,
} from '@/lib/chatNotifications';
import { MANAGEMENT_BUILD } from '@/lib/features';
import { isSupportConversationId } from '@/lib/conversations';
import {
  clearChatUnreadCount,
  getChatUnreadCount,
  incrementChatUnreadCount,
  loadChatUnreadCount,
  subscribeToChatUnreadCount,
} from '@/lib/chatNotificationState';

const asText = (value: unknown): string => typeof value === 'string' ? value : '';

function updateNativeBadge(count: number): void {
  if (Platform.OS === 'web') return;
  void Notifications.setBadgeCountAsync(count).catch(() => undefined);
}

/** Keeps the server-push registration active and shows quiet in-app banners. */
export function ChatNotificationBridge() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useGlobalSearchParams<{ conversationId?: string | string[] }>();
  const conversationParam = params.conversationId;
  const conversationId = typeof conversationParam === 'string' ? conversationParam : null;
  const isHumanConversation = pathname.startsWith('/conversations/human/');
  const currentConversationRef = useRef<string | null>(null);
  const [banner, setBanner] = useState<ChatNotificationEvent | null>(null);
  const [unreadCount, setUnreadCount] = useState(getChatUnreadCount());
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const seenEventIds = useRef(new Set<string>());
  const handledResponseIds = useRef(new Set<string>());
  const foregroundEventRef = useRef<(event: ChatNotificationEvent) => void>(() => undefined);

  currentConversationRef.current = isHumanConversation ? conversationId : null;
  foregroundEventRef.current = event => {
    const stableId = event.eventId.trim();
    if (!stableId || seenEventIds.current.has(stableId)) return;
    seenEventIds.current.add(stableId);
    if (seenEventIds.current.size > 400) {
      const first = seenEventIds.current.values().next().value;
      if (first) seenEventIds.current.delete(first);
    }
    if (AppState.currentState !== 'active') return;
    if (event.conversationId && event.conversationId === currentConversationRef.current) return;

    setBanner(event);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setBanner(null), 6500);
    void incrementChatUnreadCount().then(count => {
      updateNativeBadge(count);
    });
  };

  useEffect(() => {
    setActiveChatNotificationConversation(isHumanConversation ? conversationId : null);
    return () => setActiveChatNotificationConversation(null);
  }, [conversationId, isHumanConversation]);

  useEffect(() => subscribeToChatUnreadCount(setUnreadCount), []);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    let mounted = true;
    let stop: (() => Promise<void>) | null = null;

    void loadChatUnreadCount().then(count => {
      if (mounted) updateNativeBadge(count);
    });

    const handleResponse = (response: Notifications.NotificationResponse | null) => {
      if (!response) return;
      const responseId = response.notification.request.identifier;
      if (handledResponseIds.current.has(responseId)) return;
      handledResponseIds.current.add(responseId);
      void Notifications.clearLastNotificationResponseAsync().catch(() => undefined);
      const data = response.notification.request.content.data;
      const targetConversationId = typeof data.conversationId === 'string' ? data.conversationId : null;
      // Learners always return to their saved page, even when opened via an
      // alert. Keep the alert available as a banner for an explicit later tap.
      if (!MANAGEMENT_BUILD) {
        setBanner({
          eventId: asText(data.eventId) || `expo:${responseId}`,
          title: asText(response.notification.request.content.title) || 'اعلان تازه',
          body: asText(response.notification.request.content.body) || 'برای مشاهده، اعلان را باز کنید.',
          conversationId: targetConversationId || undefined,
          route: asText(data.route) || undefined,
        });
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => setBanner(null), 6500);
        return;
      }
      setBanner(null);
      if (timerRef.current) clearTimeout(timerRef.current);
      void clearChatUnreadCount().then(() => updateNativeBadge(0));
      if (targetConversationId) {
        router.push({
          pathname: '/conversations/human/[conversationId]',
          params: { conversationId: targetConversationId },
        } as never);
      } else if (data.route === '/admin' || data.route === '/admin/support') {
        router.push('/admin/support' as never);
      } else {
        router.push('/conversations' as never);
      }
    };

    const receivedSubscription = Platform.OS === 'web'
      ? null
      : Notifications.addNotificationReceivedListener(notification => {
          const content = notification.request.content;
          const data = content.data;
          foregroundEventRef.current({
            eventId: asText(data.eventId) || `expo:${notification.request.identifier}`,
            title: asText(content.title) || 'اعلان تازه',
            body: asText(content.body) || 'برای مشاهده، برنامه را باز کنید.',
            conversationId: asText(data.conversationId) || undefined,
            route: asText(data.route) || undefined,
          });
        });
    const responseSubscription = Platform.OS === 'web'
      ? null
      : Notifications.addNotificationResponseReceivedListener(response => {
          handleResponse(response);
        });

    if (Platform.OS !== 'web') {
      void Notifications.getLastNotificationResponseAsync()
        .then(response => { if (mounted) handleResponse(response); })
        .catch(() => undefined);
    }

    void startChatNotifications({
      requireSession: MANAGEMENT_BUILD,
      onForegroundEvent: event => foregroundEventRef.current(event),
    }).then(cleanup => {
      if (mounted) stop = cleanup;
      else void cleanup();
    }).catch(() => {
      // A denied permission or missing EAS project id must never block startup.
    });

    return () => {
      mounted = false;
      receivedSubscription?.remove();
      responseSubscription?.remove();
      if (timerRef.current) clearTimeout(timerRef.current);
      if (stop) void stop();
    };
  }, [router]);

  useEffect(() => {
    if (!isHumanConversation && pathname !== '/conversations' && pathname !== '/feedback') return;
    setBanner(null);
    if (timerRef.current) clearTimeout(timerRef.current);
    void clearChatUnreadCount().then(() => updateNativeBadge(0));
  }, [isHumanConversation, pathname]);

  const openBanner = () => {
    if (!banner) return;
    const targetConversationId = banner.conversationId;
    const bannerSupport = banner.support;
    setBanner(null);
    if (timerRef.current) clearTimeout(timerRef.current);
    void clearChatUnreadCount().then(() => updateNativeBadge(0));
    if (!MANAGEMENT_BUILD) {
      // Learners go to the thread the banner is actually about: the support
      // thread (whose inline copy lives on /feedback) or, for a peer conversation,
      // the real room — never the unrelated feedback form.
      if (targetConversationId) {
        void (async () => {
          const isSupport = bannerSupport ?? await isSupportConversationId(targetConversationId).catch(() => false);
          if (isSupport) {
            router.push('/feedback' as never);
            return;
          }
          router.push({ pathname: '/conversations/human/[conversationId]', params: { conversationId: targetConversationId } } as never);
        })();
        return;
      }
      router.push('/conversations' as never);
      return;
    }
    if (targetConversationId) {
      router.push({
        pathname: '/conversations/human/[conversationId]',
        params: { conversationId: targetConversationId },
      } as never);
    } else if (banner.route === '/admin' || banner.route === '/admin/support') {
      router.push('/admin/support' as never);
    } else {
      router.push('/conversations' as never);
    }
  };

  return banner ? (
    <View pointerEvents="box-none" style={styles.overlay}>
      <Pressable accessibilityRole="button" accessibilityLabel={`${banner.title}. ${banner.body}`} onPress={openBanner} style={styles.banner}>
        <View style={styles.copy}>
          <Text style={styles.title}>{banner.title}</Text>
          <Text style={styles.body}>{banner.body}</Text>
        </View>
        {unreadCount > 0 && <View style={styles.count}><Text style={styles.countText}>{unreadCount > 9 ? '۹+' : unreadCount.toLocaleString('fa-IR')}</Text></View>}
      </Pressable>
    </View>
  ) : null;
}

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFillObject, zIndex: 1000, elevation: 1000, alignItems: 'center', paddingTop: 8, paddingHorizontal: 14 },
  banner: { width: '100%', maxWidth: 560, minHeight: 64, flexDirection: 'row-reverse', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12, borderRadius: 16, borderWidth: 1, borderColor: '#C9DCF3', backgroundColor: '#FFFFFF', shadowColor: '#211A68', shadowOpacity: 0.18, shadowRadius: 16, shadowOffset: { width: 0, height: 6 }, elevation: 12 },
  copy: { flex: 1, gap: 3 },
  title: { fontFamily: 'Beiruti', fontSize: 13, color: '#211A68', textAlign: 'right', writingDirection: 'rtl' },
  body: { fontFamily: 'Beiruti', fontSize: 11, lineHeight: 17, color: '#52667C', textAlign: 'right', writingDirection: 'rtl' },
  count: { minWidth: 24, height: 24, paddingHorizontal: 5, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: '#E9E7FF' },
  countText: { fontFamily: 'Beiruti', fontSize: 10, color: '#5146E5' },
});
