import { MANAGEMENT_BUILD } from '@/lib/features';
import { LocalizedText as Text } from '@/components/LocalizedText';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, BackHandler, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ShieldCheck, X } from 'lucide-react-native';
import {
  CHAT_ATTACHMENT_LABEL,
  currentChatUserId,
  editTextMessage,
  isConversationClosedError,
  listMessages,
  recoverSupportConversation,
  sendMediaMessage,
  sendStickerMessage,
  sendTextMessage,
  sendVoiceMessage,
  subscribeToMessages,
  unsubscribeFromMessages,
  type DirectMessage,
} from '@/lib/conversations';
import { ChatBackButton } from '@/components/ChatBackButton';
import { KeyboardAttachedView } from '@/components/KeyboardAttachedView';
import { Colors, Spacing, Typography } from '@/lib/theme';
import { copyText } from '@/lib/clipboard';
import { ChatComposer } from '../ui/ChatComposer';
import { ChatMessageBubble } from '../ui/ChatMessageBubble';
import { useKeyboardOverlap } from '../ui/chatKeyboard';
import { displayNameOf, kindForFile, pickAttachments, type PickTarget } from '../ui/chatPickers';

const containsRtlScript = (value: string) => /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(value);

/** Text that belongs on the clipboard for any message type. */
function copyPayload(message: DirectMessage): string {
  const body = (message.body || '').trim();
  if (message.type === 'voice') return CHAT_ATTACHMENT_LABEL.voice;
  if (message.type === 'image' || message.type === 'video' || message.type === 'file') {
    const name = message.mediaName || CHAT_ATTACHMENT_LABEL[message.type];
    return body && body !== CHAT_ATTACHMENT_LABEL[message.type] ? `${name}\n${body}` : name;
  }
  return body;
}

/**
 * Support / manager threads keep free text. The turn-based mission room is for
 * learner practice; a support conversation must not force the manager or the
 * learner through lesson missions.
 *
 * The screen is shared by the learner app and the manager app, so copy, edit and
 * every attachment kind work on both sides of the same thread.
 */
export default function SupportConversation({ conversationId, name, support }: { conversationId: string; name?: string; support?: string }) {
  const router = useRouter();
  const isSupport = support === '1' || /پشتیبانی|support/i.test(name || '');
  const scrollRef = useRef<ScrollView>(null);
  const [messages, setMessages] = useState<DirectMessage[]>([]);
  const [myId, setMyId] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [editing, setEditing] = useState<DirectMessage | null>(null);
  const overlap = useKeyboardOverlap();

  const addMessage = useCallback((message: DirectMessage) => {
    setMessages(current => (current.some(item => item.id === message.id) ? current : [...current, message]));
  }, []);

  /** An edit keeps the row and its position; only the body and stamp change. */
  const applyEdit = useCallback((message: DirectMessage) => {
    setMessages(current => current.map(item => (item.id === message.id ? { ...item, ...message } : item)));
  }, []);

  useEffect(() => {
    let active = true;
    let channel: ReturnType<typeof subscribeToMessages> | null = null;
    Promise.all([listMessages(conversationId), currentChatUserId()])
      .then(([rows, userId]) => {
        if (!active) return;
        setMessages(rows);
        setMyId(userId);
        channel = subscribeToMessages(conversationId, addMessage, applyEdit);
        setError(null);
      })
      .catch(cause => { if (active) setError(cause instanceof Error ? cause.message : 'گفتگو باز نشد.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => {
      active = false;
      void unsubscribeFromMessages(channel);
    };
  }, [conversationId, addMessage, applyEdit]);

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (router.canGoBack()) router.back();
      else router.replace((MANAGEMENT_BUILD ? '/admin/chats' : '/conversations') as never);
      return true;
    });
    return () => subscription.remove();
  }, [router]);

  // Every new bubble (and every keyboard change) pulls the thread to its end so
  // the newest message is always the one just above the keyboard.
  const scrollToEnd = useCallback((animated = true) => {
    requestAnimationFrame(() => scrollRef.current?.scrollToEnd({ animated }));
  }, []);
  useEffect(() => { scrollToEnd(false); }, [messages.length, overlap, scrollToEnd]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 2400);
    return () => clearTimeout(timer);
  }, [notice]);

  const flash = (message: string) => { setNotice(message); setError(null); };

  /** Sending stays local-first; a closed support thread is reopened once. */
  const sendWithRecovery = async (body: string) => {
    try {
      addMessage(await sendTextMessage(conversationId, body));
      setError(null);
    } catch (cause) {
      if (isConversationClosedError(cause) && isSupport) {
        const replacement = await recoverSupportConversation(conversationId);
        if (replacement) {
          await sendTextMessage(replacement, body);
          setError(null);
          router.replace({ pathname: '/conversations/human/[conversationId]', params: { conversationId: replacement, support: '1' } } as never);
          return;
        }
      }
      throw cause;
    }
  };

  const send = async () => {
    const clean = input.trim();
    if (!clean || sending) return;
    setSending(true);
    setInput('');
    try {
      await sendWithRecovery(clean);
    } catch (cause) {
      setInput(clean);
      setError(cause instanceof Error ? cause.message : 'پیام ارسال نشد.');
    } finally {
      setSending(false);
    }
  };

  const sendSticker = async (sticker: string) => {
    if (sending) return;
    setSending(true);
    try {
      addMessage(await sendStickerMessage(conversationId, sticker));
      setError(null);
      flash('استیکر ارسال شد.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'استیکر ارسال نشد.');
    } finally {
      setSending(false);
    }
  };

  const attach = async (target: PickTarget) => {
    if (sending) return;
    let picked: Awaited<ReturnType<typeof pickAttachments>>;
    try {
      picked = await pickAttachments(target);
    } catch {
      setError('انتخاب فایل ممکن نشد.');
      return;
    }
    if (!picked.length) return;
    setSending(true);
    try {
      for (const file of picked) {
        addMessage(await sendMediaMessage(conversationId, {
          uri: file.uri,
          kind: kindForFile(file, target),
          name: displayNameOf(file),
          mime: file.mime,
          size: file.size,
        }));
      }
      setError(null);
      flash(picked.length > 1 ? `${picked.length} فایل ارسال شد.` : 'فایل ارسال شد.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'ارسال فایل ممکن نشد.');
    } finally {
      setSending(false);
    }
  };

  const sendVoice = async (uri: string, seconds: number) => {
    setSending(true);
    try {
      addMessage(await sendVoiceMessage(conversationId, uri, seconds));
      setError(null);
      flash('پیام صوتی ارسال شد.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'پیام صوتی ارسال نشد.');
    } finally {
      setSending(false);
    }
  };

  const copy = async (message: DirectMessage) => {
    const payload = copyPayload(message);
    if (!payload) { setError('این پیام متن قابل کپی ندارد.'); return; }
    const done = await copyText(payload);
    flash(done ? 'پیام کپی شد.' : 'کپی خودکار ممکن نشد؛ متن را دستی انتخاب کنید.');
  };

  const startEdit = (message: DirectMessage) => {
    setEditing(message);
    setInput(message.body || '');
  };

  const cancelEdit = () => {
    setEditing(null);
    setInput('');
  };

  const saveEdit = async () => {
    const clean = input.trim();
    if (!editing || !clean || sending) return;
    setSending(true);
    try {
      applyEdit(await editTextMessage(editing.id, clean));
      setEditing(null);
      setInput('');
      setError(null);
      flash('پیام ویرایش شد.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'ویرایش پیام ممکن نشد.');
    } finally {
      setSending(false);
    }
  };

  // Native: the list gives back the keyboard height because the composer is
  // stuck to the keyboard. Web: the composer itself is lifted by the visual
  // viewport overlap (Safari keeps the layout height while the keyboard is up).
  const listInset = Platform.OS === 'web' ? 0 : overlap;
  const webComposerInset = Platform.OS === 'web' ? overlap : 0;

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <ChatBackButton fallback={MANAGEMENT_BUILD ? '/admin/chats' : '/conversations'} />
        <View style={styles.avatar}><ShieldCheck size={20} color={Colors.primary[300]} /></View>
        <View style={styles.headerText}>
          <Text style={[styles.name, containsRtlScript(name || 'پشتیبانی') ? styles.rtlText : styles.ltrText]}>{name || 'پشتیبانی'}</Text>
          <Text style={styles.status}>{isSupport ? 'گفت‌وگوی پشتیبانی' : 'گفت‌وگوی آزاد'}</Text>
        </View>
      </View>

      {notice ? (
        <View style={styles.notice} accessibilityLiveRegion="polite">
          <Text style={styles.noticeText}>{notice}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="بستن پیام وضعیت" onPress={() => setNotice(null)} style={styles.noticeClose}>
            <X size={13} color={Colors.primary[600]} />
          </Pressable>
        </View>
      ) : null}

      <View style={[styles.messagesWrap, { paddingBottom: listInset }]}>
        {loading ? (
          <View style={styles.center}><ActivityIndicator color={Colors.primary[400]} /><Text style={styles.centerText}>در حال بازکردن گفتگو…</Text></View>
        ) : (
          <ScrollView
            ref={scrollRef}
            style={styles.messages}
            contentContainerStyle={styles.messageContent}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            onContentSizeChange={() => scrollToEnd(false)}
            onLayout={() => scrollToEnd(false)}
          >
            {!messages.length ? (
              <View style={styles.empty}><Text style={styles.emptyTitle}>گفت‌وگو را شروع کنید</Text><Text style={styles.emptyDesc}>پیام، عکس، ویدیو، فایل یا ویس بفرستید.</Text></View>
            ) : messages.map(message => (
              <ChatMessageBubble
                key={message.id}
                message={message}
                mine={message.senderId === myId}
                onCopy={message => void copy(message)}
                onEdit={startEdit}
              />
            ))}
          </ScrollView>
        )}
      </View>

      <KeyboardAttachedView style={webComposerInset ? { marginBottom: webComposerInset } : undefined}>
        {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
        <ChatComposer
          value={input}
          onChangeText={setInput}
          onSendText={() => void send()}
          onSendSticker={sticker => void sendSticker(sticker)}
          onPickAttachments={target => void attach(target)}
          onSendVoice={sendVoice}
          onError={setError}
          editingLabel={editing ? 'در حال ویرایش' : null}
          onCancelEdit={cancelEdit}
          onSaveEdit={() => void saveEdit()}
          busy={sending}
        />
      </KeyboardAttachedView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F7F8FC' },
  header: { paddingTop: 13, paddingHorizontal: Spacing.md, paddingBottom: 12, minHeight: 70, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#E8EAF2', flexDirection: 'row-reverse', alignItems: 'center', gap: Spacing.sm },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.primary[500] + '15', borderWidth: 1, borderColor: Colors.primary[500] + '30', alignItems: 'center', justifyContent: 'center' },
  headerText: { flex: 1 },
  name: { fontSize: Typography.sizes.md, fontWeight: Typography.weights.bold, color: Colors.neutral[0] },
  status: { fontFamily: Typography.fontFamily, fontSize: 10, color: Colors.primary[600], textAlign: 'right', marginTop: 3 },
  notice: { flexDirection: 'row-reverse', alignItems: 'center', gap: 6, backgroundColor: Colors.primary[500] + '12', paddingHorizontal: Spacing.md, paddingVertical: 6 },
  noticeText: { flex: 1, fontFamily: Typography.fontFamily, fontSize: 11, color: Colors.primary[600], textAlign: 'right' },
  noticeClose: { padding: 4 },
  messagesWrap: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.sm },
  centerText: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, color: Colors.neutral[600] },
  messages: { flex: 1 },
  messageContent: { padding: Spacing.md, paddingBottom: Spacing.lg, gap: Spacing.sm },
  empty: { flex: 1, minHeight: 260, alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.md, fontWeight: Typography.weights.bold, color: Colors.neutral[200] },
  emptyDesc: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, color: Colors.neutral[600], marginTop: 4 },
  rtlText: { fontFamily: Typography.fontFamily, textAlign: 'right', writingDirection: 'rtl' },
  ltrText: { fontFamily: Typography.latinFontFamily, fontWeight: '700', textAlign: 'left', writingDirection: 'ltr' },
  error: { fontFamily: Typography.fontFamily, fontSize: Typography.sizes.xs, color: Colors.error[300], textAlign: 'center', paddingHorizontal: Spacing.md, paddingTop: 6, paddingBottom: 4, backgroundColor: '#FFFFFF' },
});
