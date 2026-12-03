# همهٔ کدهای گفتگوی کاربر و مدیر (نسخهٔ کامل)

این فایل **همهٔ کدها**ی تغییر «کیبورد، کپی/ویرایش و پیوست‌ها» را خط‌به‌خط نگه می‌دارد.
مسیر هر فایل بالای کد آن نوشته شده؛ همان مسیر در پروژه هم دقیقاً همین محتوا را دارد (کامیت `882c178`).

## سه کار برای تو

1. **کد دیتابیس** را یک‌بار در Supabase اجرا کن (بخش ۱ همین فایل).
2. **اپ را یک‌بار دوباره بساز** (چون سه ماژول بومی جدید اضافه شده).
3. **تست کن** (بخش «تست» در راهنمای چت).

## فهرست کدها

1. `supabase/SETUP-CHAT-MEDIA-ONCE.sql` — کد دیتابیس — این را در Supabase یک‌بار اجرا می‌کنی
2. `lib/clipboard.ts` — کپی متن (وب و موبایل)
3. `lib/conversations.ts` — لایهٔ پیام‌ها: انواع پیام، ارسال فایل، ویرایش
4. `features/chat/ui/chatKeyboard.ts` — اندازه‌گیری ارتفاع کیبورد
5. `features/chat/ui/chatStickers.ts` — لیست ایموجی و استیکر
6. `features/chat/ui/chatPickers.ts` — انتخاب عکس/فیلم/گیف/فایل از گوشی
7. `features/chat/ui/chatMedia.ts` — لینک امن فایل‌ها و نمایش اندازه/زمان
8. `features/chat/ui/ChatAttachments.tsx` — نمایش ویس، عکس، فیلم و فایل داخل حباب
9. `features/chat/ui/ChatMessageBubble.tsx` — هر حباب پیام + منوی کپی/ویرایش
10. `features/chat/ui/ChatComposer.tsx` — نوار نوشتن: پیوست، ایموجی، استیکر، میکروفن
11. `features/chat/screens/SupportConversation.tsx` — کل صفحهٔ گفتگوی کاربر و مدیر
12. `scripts/verify-chat-media.cjs` — آزمون خودکار این صفحه

---

## 1. `supabase/SETUP-CHAT-MEDIA-ONCE.sql`

_کد دیتابیس — این را در Supabase یک‌بار اجرا می‌کنی_

```sql
-- =====================================================================
--  Milo — Chat media, copy and edit (one-paste setup)
--  Supabase Dashboard → SQL Editor → New query → paste → Run
--  Safe to run more than once.
-- =====================================================================

-- ---------------------------------------------------------------- 1. kinds
ALTER TABLE public.messages DROP CONSTRAINT IF EXISTS messages_message_type_check;
ALTER TABLE public.messages
  ADD CONSTRAINT messages_message_type_check
  CHECK (message_type IN ('text', 'voice', 'system', 'image', 'video', 'file', 'sticker'));

-- ------------------------------------------------------- 2. extra columns
ALTER TABLE public.messages ADD COLUMN IF NOT EXISTS media_name text;
ALTER TABLE public.messages ADD COLUMN IF NOT EXISTS media_mime text;
ALTER TABLE public.messages ADD COLUMN IF NOT EXISTS media_size bigint;
ALTER TABLE public.messages ADD COLUMN IF NOT EXISTS edited_at timestamptz;

-- A text/sticker message needs a body; media messages always carry a path.
ALTER TABLE public.messages DROP CONSTRAINT IF EXISTS messages_body_or_media_check;
ALTER TABLE public.messages
  ADD CONSTRAINT messages_body_or_media_check
  CHECK (media_path IS NOT NULL OR body IS NOT NULL);

-- Editing keeps the sender's own row (RLS `messages_update_sender` from
-- SETUP-CONVERSATIONS.sql governs it); nothing else may be rewritten.
GRANT SELECT, INSERT, UPDATE ON public.messages TO authenticated;

-- --------------------------------------------------- 3. private media bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'chat-media',
  'chat-media',
  false,
  26214400,
  ARRAY[
    'image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/heic',
    'video/mp4', 'video/quicktime', 'video/webm',
    'application/pdf', 'application/zip', 'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'text/plain', 'text/csv', 'application/octet-stream'
  ]
)
ON CONFLICT (id) DO UPDATE SET
  public = false,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Path layout: <conversation_id>/<sender_id>/<timestamp>-<random>.<ext>
-- Only participants of that conversation may read, and only the sender may
-- write into their own folder.
DROP POLICY IF EXISTS chat_media_read_participants ON storage.objects;
CREATE POLICY chat_media_read_participants ON storage.objects FOR SELECT TO authenticated
USING (
  bucket_id = 'chat-media'
  AND is_conversation_member(((storage.foldername(name))[1])::uuid)
);

DROP POLICY IF EXISTS chat_media_insert_participants ON storage.objects;
CREATE POLICY chat_media_insert_participants ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'chat-media'
  AND is_conversation_member(((storage.foldername(name))[1])::uuid)
  AND (storage.foldername(name))[2] = auth.uid()::text
);

DROP POLICY IF EXISTS chat_media_delete_owner ON storage.objects;
CREATE POLICY chat_media_delete_owner ON storage.objects FOR DELETE TO authenticated
USING (
  bucket_id = 'chat-media'
  AND (storage.foldername(name))[2] = auth.uid()::text
);

-- Voice notes keep the existing `chat-voice` bucket and policies.

-- ------------------------------------------------------------- sanity check
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM storage.buckets WHERE id = 'chat-media') THEN
    RAISE EXCEPTION 'chat-media bucket was not created';
  END IF;
END $$;
```

## 2. `lib/clipboard.ts`

_کپی متن (وب و موبایل)_

```ts
import { Platform } from 'react-native';

/**
 * Copy text in the user/manager chat without pulling clipboard code into the
 * screen. Browsers expose the async Clipboard API; older browsers and insecure
 * contexts still need the hidden-textarea fallback. Native builds use
 * expo-clipboard, but the module is loaded lazily so a JS-only update can never
 * crash an older APK that does not bundle the native side yet.
 */
function webClipboard(): string | null {
  if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    return 'async';
  }
  return null;
}

function legacyWebCopy(text: string): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '-1000px';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

/** Returns true when the text really reached the clipboard. */
export async function copyText(text: string): Promise<boolean> {
  const value = typeof text === 'string' ? text : String(text ?? '');
  if (!value) return false;

  if (Platform.OS === 'web') {
    if (webClipboard() === 'async') {
      try {
        await navigator.clipboard.writeText(value);
        return true;
      } catch {
        /* fall through to the legacy path (permission denied / iframe) */
      }
    }
    return legacyWebCopy(value);
  }

  try {
    const module = require('expo-clipboard') as { setStringAsync?: (input: string) => Promise<boolean> };
    if (typeof module.setStringAsync === 'function') {
      await module.setStringAsync(value);
      return true;
    }
  } catch {
    /* native module missing in an older binary */
  }
  return false;
}

/** True when this build can copy silently without asking the user to select text. */
export function canCopyText(): boolean {
  if (Platform.OS === 'web') return Boolean(webClipboard()) || typeof document !== 'undefined';
  try {
    const module = require('expo-clipboard') as { setStringAsync?: unknown };
    return typeof module.setStringAsync === 'function';
  } catch {
    return false;
  }
}
```

## 3. `lib/conversations.ts`

_لایهٔ پیام‌ها: انواع پیام، ارسال فایل، ویرایش_

```ts
import type { RealtimeChannel, User } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { supabase } from './supabase';
import { adminClient } from './educationAdmin';
import { MANAGEMENT_BUILD } from './features';
import { readableSupabaseError } from './errors';
import { requireOnlineAudioEnabled } from './onlineAudioPolicy';

export interface RealContact {
  id: string;
  conversationId: string;
  displayName: string;
  avatarEmoji: string;
  englishLevel: string;
  lastSeen: string | null;
}

/** Everyone in a thread can send text, voice notes, photos, video, files and stickers. */
export type DirectMessageType = 'text' | 'voice' | 'system' | 'image' | 'video' | 'file' | 'sticker';

/** Attachment kinds that are uploaded to the private media bucket. */
export type ChatAttachmentKind = 'image' | 'video' | 'file';

export interface DirectMessage {
  id: string;
  conversationId: string;
  senderId: string;
  type: DirectMessageType;
  body: string | null;
  mediaPath: string | null;
  readAt: string | null;
  createdAt: string;
  /** Original file name, kept for the download chip. */
  mediaName?: string | null;
  mediaMime?: string | null;
  mediaSize?: number | null;
  /** Set when the sender rewrote the text of the message. */
  editedAt?: string | null;
}

/** Private bucket for photos, video and files. Voice notes keep their own bucket. */
export const CHAT_MEDIA_BUCKET = 'chat-media';
export const CHAT_VOICE_BUCKET = 'chat-voice';
export const CHAT_ATTACHMENT_LIMIT_BYTES = 24 * 1024 * 1024;

export const CHAT_ATTACHMENT_LABEL: Record<DirectMessageType, string> = {
  text: 'پیام',
  voice: 'پیام صوتی',
  system: '',
  image: '📷 عکس',
  video: '🎬 ویدیو',
  file: '📎 فایل',
  sticker: 'استیکر',
};

/** Learners use the anonymous/learner session; the manager APK uses the manager session. */
function chatDb() {
  return MANAGEMENT_BUILD ? adminClient() : supabase;
}

function isMissingChatModerationSchema(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return error.code === '42P01' || error.code === 'PGRST205'
    || (/user_chat_access|chat_conversation_moderation/.test(error.message || '')
      && /not found|does not exist|schema cache/i.test(error.message || ''));
}

export { SUPABASE_NOT_CONFIGURED_MESSAGE, readableSupabaseError } from './errors';

const HIDDEN_CONVERSATIONS_KEY = 'milo_hidden_conversations_v1';

async function getHiddenConversationIds(): Promise<Set<string>> {
  try {
    const raw = Platform.OS === 'web'
      ? (typeof window === 'undefined' ? null : window.localStorage.getItem(HIDDEN_CONVERSATIONS_KEY))
      : await AsyncStorage.getItem(HIDDEN_CONVERSATIONS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(parsed) ? parsed.filter(value => typeof value === 'string') : []);
  } catch {
    return new Set();
  }
}

async function writeHiddenConversationIds(hidden: Set<string>): Promise<void> {
  const value = JSON.stringify(Array.from(hidden).slice(-200));
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined') window.localStorage.setItem(HIDDEN_CONVERSATIONS_KEY, value);
  } else {
    await AsyncStorage.setItem(HIDDEN_CONVERSATIONS_KEY, value);
  }
}

async function hideConversationLocally(conversationId: string): Promise<void> {
  try {
    const hidden = await getHiddenConversationIds();
    hidden.add(conversationId);
    await writeHiddenConversationIds(hidden);
  } catch {
    // Continue with the RLS-protected remote delete when local storage is full.
  }
}

async function unhideConversationLocally(conversationId: string): Promise<void> {
  try {
    const hidden = await getHiddenConversationIds();
    if (hidden.delete(conversationId)) await writeHiddenConversationIds(hidden);
  } catch {
    // A remote contact remains authoritative if local storage is unavailable.
  }
}

export async function ensureChatIdentity(displayName = 'زبان‌آموز'): Promise<User> {
  const { data: sessionData } = await chatDb().auth.getSession();
  if (MANAGEMENT_BUILD) {
    // The manager never gets an anonymous identity and keeps the profile name set by the backend.
    const managerUser = sessionData.session?.user ?? null;
    if (!managerUser) throw new Error('ADMIN_REQUIRED');
    return managerUser;
  }
  let user = sessionData.session?.user ?? null;
  if (!user) {
    const { data, error } = await chatDb().auth.signInAnonymously();
    if (error || !data.user) throw new Error(readableSupabaseError(error));
    user = data.user;
  }

  const { error: profileError } = await chatDb().from('profiles').upsert(
    { id: user.id, display_name: displayName, last_seen: new Date().toISOString() },
    { onConflict: 'id' },
  );
  if (profileError) throw new Error(readableSupabaseError(profileError));
  return user;
}

/** True when a send/read failed because the learner is no longer a member of the conversation. */
export function isConversationClosedError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error ?? '');
  return /این گفتگو دیگر فعال نیست|row-level security policy for table "messages"/.test(message);
}

/**
 * After the manager closes a support conversation, the server hands out a fresh
 * one. Returns the replacement id when it differs from the current conversation.
 */
export async function recoverSupportConversation(currentConversationId: string): Promise<string | null> {
  if (MANAGEMENT_BUILD) return null;
  try {
    const fresh = await ensureSupportConversation();
    return fresh && fresh !== currentConversationId ? fresh : null;
  } catch {
    return null;
  }
}

/** One private conversation per learner with the manager. Returns the conversation id. */
export async function ensureSupportConversation(displayName = 'زبان‌آموز'): Promise<string> {
  await ensureChatIdentity(displayName);
  const { data, error } = await chatDb().rpc('ensure_support_conversation', { p_display_name: displayName });
  if (error && /SUPPORT_UNAVAILABLE/.test(String(error.message))) {
    throw new Error('حساب پشتیبانی هنوز در پایگاه‌داده ثبت نشده است. ایمیل مدیر را در جدول education_admins ثبت کنید.');
  }
  if (error || typeof data !== 'string') throw new Error(readableSupabaseError(error));
  await unhideConversationLocally(data);
  return data;
}

export async function createRealContactInvite(displayName = 'زبان‌آموز'): Promise<string> {
  await ensureChatIdentity(displayName);
  const { data, error } = await chatDb().rpc('create_contact_invite', { p_display_name: displayName });
  if (error || typeof data !== 'string') throw new Error(readableSupabaseError(error));
  return data;
}

export async function claimRealContactInvite(code: string, displayName = 'زبان‌آموز'): Promise<string> {
  await ensureChatIdentity(displayName);
  const { data, error } = await chatDb().rpc('claim_contact_invite', {
    p_code: code.trim(),
    p_display_name: displayName,
  });
  if (error || typeof data !== 'string') throw new Error(readableSupabaseError(error));
  await unhideConversationLocally(data);
  return data;
}

export async function listRealContacts(includeDeleted = false): Promise<RealContact[]> {
  const currentUser = await ensureChatIdentity();
  const { data: accessControl, error: accessError } = await chatDb()
    .from('user_chat_access')
    .select('is_blocked')
    .eq('user_id', currentUser.id)
    .maybeSingle();
  if (accessError && !isMissingChatModerationSchema(accessError)) throw new Error(readableSupabaseError(accessError));
  if (accessControl?.is_blocked) return [];

  const { data, error } = await chatDb()
    .from('learning_contacts')
    .select('conversation_id,created_at,contact_id')
    .order('created_at', { ascending: false });
  if (error) throw new Error(readableSupabaseError(error));

  if (!data?.length) return [];
  const hiddenConversationIds = await getHiddenConversationIds();
  let visibleRows = data.filter(row => !hiddenConversationIds.has(row.conversation_id));
  if (!visibleRows.length) return [];
  const { data: moderationRows, error: moderationError } = await chatDb()
    .from('chat_conversation_moderation')
    .select('conversation_id,deleted_at')
    .in('conversation_id', visibleRows.map(row => row.conversation_id));
  if (moderationError && !isMissingChatModerationSchema(moderationError)) throw new Error(readableSupabaseError(moderationError));
  const deletedIds = new Set((moderationRows || [])
    .filter(row => Boolean(row.deleted_at))
    .map(row => row.conversation_id));
  if (!includeDeleted) visibleRows = visibleRows.filter(row => !deletedIds.has(row.conversation_id));
  if (!visibleRows.length) return [];
  // contact_id references auth.users, not profiles. Fetch profiles separately;
  // both queries remain subject to the current user's RLS policies.
  const { data: profiles, error: profilesError } = await chatDb()
    .from('profiles')
    .select('id,display_name,avatar_emoji,english_level,last_seen')
    .in('id', Array.from(new Set(visibleRows.map((row) => row.contact_id))));
  if (profilesError) throw new Error(readableSupabaseError(profilesError));
  const profilesById = new Map((profiles || []).map((profile) => [profile.id, profile]));

  return visibleRows.flatMap((row) => {
    const contact = profilesById.get(row.contact_id);
    if (!contact) return [];
    return [{
      id: contact.id,
      conversationId: row.conversation_id,
      displayName: contact.display_name,
      avatarEmoji: contact.avatar_emoji || '🙂',
      englishLevel: contact.english_level || 'Foundation',
      lastSeen: contact.last_seen ?? null,
    } satisfies RealContact];
  });
}

export async function deleteConversationForMe(conversationId: string): Promise<'deleted' | 'hidden'> {
  if (!conversationId) throw new Error('گفتگو مشخص نیست.');
  // Hide first so deletion remains responsive and private on this device even
  // while offline or before the production database receives the new grant.
  await hideConversationLocally(conversationId);
  try {
    const user = await ensureChatIdentity();
    const { error } = await chatDb()
      .from('learning_contacts')
      .delete()
      .eq('user_id', user.id)
      .eq('conversation_id', conversationId);
    if (error) return 'hidden';
    return 'deleted';
  } catch {
    return 'hidden';
  }
}

function mapMessage(row: any): DirectMessage {
  return {
    id: row.id,
    conversationId: row.conversation_id,
    senderId: row.sender_id,
    type: row.message_type as DirectMessageType,
    body: row.body,
    mediaPath: row.media_path,
    readAt: row.read_at,
    createdAt: row.created_at,
    mediaName: row.media_name ?? null,
    mediaMime: row.media_mime ?? null,
    mediaSize: typeof row.media_size === 'number' ? row.media_size : null,
    editedAt: row.edited_at ?? null,
  };
}

export async function listMessages(conversationId: string): Promise<DirectMessage[]> {
  await ensureChatIdentity();
  const { data, error } = await chatDb()
    .from('messages')
    .select('*')
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: false })
    .limit(200);
  if (error) throw new Error(readableSupabaseError(error));
  return (data || []).reverse().map(mapMessage);
}

export async function sendTextMessage(conversationId: string, body: string): Promise<DirectMessage> {
  const user = await ensureChatIdentity();
  const clean = body.trim();
  if (!clean) throw new Error('پیام خالی است.');
  const { data, error } = await chatDb()
    .from('messages')
    .insert({ conversation_id: conversationId, sender_id: user.id, message_type: 'text', body: clean })
    .select('*')
    .single();
  if (error || !data) throw new Error(readableSupabaseError(error));
  return mapMessage(data);
}

/**
 * System markers sync the shared conversation plan (e.g. the chosen lesson) and
 * are never rendered as chat content. The push trigger only announces a new
 * message without leaking the marker body.
 */
/**
 * Database without the media migration: the raw Postgres error is useless to a
 * learner, so every attachment path explains the one-paste fix instead.
 */
const CHAT_MEDIA_SETUP_HINT = 'برای ارسال عکس، ویدیو و فایل یک‌بار فایل SETUP-CHAT-MEDIA-ONCE.sql را در Supabase اجرا کنید.';

function friendlyAttachmentError(error: { message?: string; code?: string } | null | undefined, fallback: string): string {
  const message = error?.message || '';
  if (/message_type_check|violates check constraint|chat-media|bucket not found|not found/i.test(message)) return CHAT_MEDIA_SETUP_HINT;
  if (/row-level security|permission denied/i.test(message)) return 'اجازهٔ ارسال این فایل در این گفتگو وجود ندارد.';
  if (/exceeded the maximum allowed size|too large/i.test(message)) return 'حجم فایل بیش از حد مجاز است (۲۴ مگابایت).';
  return message ? readableSupabaseError(error as never) : fallback;
}

/** Random suffix keeps two uploads in the same millisecond apart. */
function mediaSuffix(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

const MIME_TO_EXTENSION: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/heic': 'heic',
  'video/mp4': 'mp4',
  'video/quicktime': 'mov',
  'video/webm': 'webm',
  'audio/mpeg': 'mp3',
  'audio/mp4': 'm4a',
  'application/pdf': 'pdf',
  'application/zip': 'zip',
  'text/plain': 'txt',
};

function extensionForMedia(name: string | undefined, mime: string): string {
  const fromName = (name || '').split('.').pop()?.toLowerCase();
  if (fromName && /^[a-z0-9]{1,5}$/.test(fromName)) return fromName;
  return MIME_TO_EXTENSION[mime] || 'bin';
}

/**
 * The metadata columns arrive with the media migration. Until it is applied the
 * insert is retried without them so sending keeps working on an older database.
 */
async function insertMessageRow(payload: Record<string, unknown>): Promise<DirectMessage> {
  const first = await chatDb().from('messages').insert(payload).select('*').single();
  if (!first.error && first.data) return mapMessage(first.data);
  const message = first.error?.message || '';
  if (/media_name|media_mime|media_size|edited_at|schema cache/i.test(message)) {
    const slim = { ...payload };
    delete slim.media_name;
    delete slim.media_mime;
    delete slim.media_size;
    delete slim.edited_at;
    const second = await chatDb().from('messages').insert(slim).select('*').single();
    if (!second.error && second.data) return mapMessage(second.data);
    throw new Error(friendlyAttachmentError(second.error, 'ارسال پیام ممکن نشد.'));
  }
  throw new Error(friendlyAttachmentError(first.error, 'ارسال پیام ممکن نشد.'));
}

/** Uploads a photo, video or file to the private bucket and posts it into the thread. */
export async function sendMediaMessage(
  conversationId: string,
  input: { uri: string; kind: ChatAttachmentKind; name?: string; mime?: string; size?: number; caption?: string },
): Promise<DirectMessage> {
  const user = await ensureChatIdentity();
  const mime = input.mime || (input.kind === 'image' ? 'image/jpeg' : input.kind === 'video' ? 'video/mp4' : 'application/octet-stream');
  const response = await fetch(input.uri);
  if (!response.ok) throw new Error('فایل خوانده نشد.');
  const buffer = await response.arrayBuffer();
  if (!buffer.byteLength) throw new Error('فایل خالی است.');
  if (buffer.byteLength > CHAT_ATTACHMENT_LIMIT_BYTES) throw new Error('حجم فایل باید کمتر از ۲۴ مگابایت باشد.');

  const name = input.name || `${input.kind}-${mediaSuffix()}.${extensionForMedia(undefined, mime)}`;
  const mediaPath = `${conversationId}/${user.id}/${mediaSuffix()}-${Math.random().toString(36).slice(2, 6)}.${extensionForMedia(name, mime)}`;
  const { error: uploadError } = await chatDb().storage
    .from(CHAT_MEDIA_BUCKET)
    .upload(mediaPath, buffer, { contentType: mime, upsert: false });
  if (uploadError) throw new Error(friendlyAttachmentError(uploadError, 'بارگذاری فایل ممکن نشد.'));

  try {
    return await insertMessageRow({
      conversation_id: conversationId,
      sender_id: user.id,
      message_type: input.kind,
      body: (input.caption || '').trim() || CHAT_ATTACHMENT_LABEL[input.kind],
      media_path: mediaPath,
      media_name: name,
      media_mime: mime,
      media_size: buffer.byteLength,
    });
  } catch (error) {
    await chatDb().storage.from(CHAT_MEDIA_BUCKET).remove([mediaPath]);
    throw error;
  }
}

/** Stickers and emoji boards travel as their own message type so they render large. */
export async function sendStickerMessage(conversationId: string, sticker: string): Promise<DirectMessage> {
  const user = await ensureChatIdentity();
  const clean = sticker.trim();
  if (!clean) throw new Error('استیکر خالی است.');
  return insertMessageRow({
    conversation_id: conversationId,
    sender_id: user.id,
    message_type: 'sticker',
    body: clean,
  });
}

/** Rewriting keeps the original row (and its position) and stamps the edit time. */
export async function editTextMessage(messageId: string, body: string): Promise<DirectMessage> {
  await ensureChatIdentity();
  const clean = body.trim();
  if (!clean) throw new Error('پیام خالی است.');
  const editedAt = new Date().toISOString();
  const first = await chatDb().from('messages').update({ body: clean, edited_at: editedAt }).eq('id', messageId).select('*').single();
  if (!first.error && first.data) return mapMessage(first.data);
  if (/edited_at|schema cache/i.test(first.error?.message || '')) {
    const second = await chatDb().from('messages').update({ body: clean }).eq('id', messageId).select('*').single();
    if (!second.error && second.data) return { ...mapMessage(second.data), editedAt };
    throw new Error(readableSupabaseError(second.error));
  }
  throw new Error(readableSupabaseError(first.error));
}

export async function sendSystemMessage(conversationId: string, body: string): Promise<DirectMessage> {
  const user = await ensureChatIdentity();
  const clean = body.trim();
  if (!clean) throw new Error('پیام خالی است.');
  const { data, error } = await chatDb()
    .from('messages')
    .insert({ conversation_id: conversationId, sender_id: user.id, message_type: 'system', body: clean })
    .select('*')
    .single();
  if (error || !data) throw new Error(readableSupabaseError(error));
  return mapMessage(data);
}

/** Publish my current course level so a conversation partner can compute our shared level. */
export async function syncMyEnglishLevel(cefr: string): Promise<void> {
  const user = await ensureChatIdentity();
  const { error } = await chatDb().from('profiles').update({ english_level: cefr }).eq('id', user.id);
  if (error) throw new Error(readableSupabaseError(error));
}

/** The other participant's stored level for one direct conversation, when readable. */
export async function getPartnerEnglishLevel(conversationId: string): Promise<string | null> {
  const user = await ensureChatIdentity();
  const { data: row, error } = await chatDb()
    .from('learning_contacts')
    .select('contact_id')
    .eq('conversation_id', conversationId)
    .eq('user_id', user.id)
    .maybeSingle();
  if (error || !row) return null;
  const { data: profile, error: profileError } = await chatDb()
    .from('profiles')
    .select('english_level')
    .eq('id', row.contact_id)
    .maybeSingle();
  if (profileError) return null;
  return profile?.english_level ?? null;
}

export async function sendVoiceMessage(
  conversationId: string,
  audioUri: string,
  durationSeconds: number,
): Promise<DirectMessage> {
  requireOnlineAudioEnabled();
  const user = await ensureChatIdentity();
  const response = await fetch(audioUri);
  if (!response.ok) throw new Error('فایل صوتی خوانده نشد.');
  const audio = await response.arrayBuffer();
  if (!audio.byteLength) throw new Error('فایل صوتی خالی است.');
  if (audio.byteLength > 12 * 1024 * 1024) throw new Error('پیام صوتی باید کمتر از ۱۲ مگابایت باشد.');

  const extension = audioUri.toLowerCase().includes('.webm') ? 'webm' : 'm4a';
  const mediaPath = `${conversationId}/${user.id}/${Date.now()}-${Math.random().toString(36).slice(2)}.${extension}`;
  const { error: uploadError } = await chatDb().storage
    .from('chat-voice')
    .upload(mediaPath, audio, { contentType: extension === 'webm' ? 'audio/webm' : 'audio/mp4', upsert: false });
  if (uploadError) throw new Error(friendlyAttachmentError(uploadError, 'بارگذاری فایل ممکن نشد.'));

  const { data, error } = await chatDb()
    .from('messages')
    .insert({
      conversation_id: conversationId,
      sender_id: user.id,
      message_type: 'voice',
      body: String(Math.max(1, Math.round(durationSeconds))),
      media_path: mediaPath,
    })
    .select('*')
    .single();
  if (error || !data) {
    await chatDb().storage.from('chat-voice').remove([mediaPath]);
    throw new Error(readableSupabaseError(error));
  }
  return mapMessage(data);
}

/** Signed URL for a voice note, photo, video or file. Links expire after an hour. */
export async function getChatMediaUrl(mediaPath: string, type: DirectMessageType = 'voice'): Promise<string> {
  await ensureChatIdentity();
  const bucket = type === 'voice' ? CHAT_VOICE_BUCKET : CHAT_MEDIA_BUCKET;
  const { data, error } = await chatDb().storage.from(bucket).createSignedUrl(mediaPath, 60 * 60);
  if (error || !data?.signedUrl) throw new Error(readableSupabaseError(error));
  return data.signedUrl;
}

export function getVoiceMessageUrl(mediaPath: string): Promise<string> {
  return getChatMediaUrl(mediaPath, 'voice');
}

export async function currentChatUserId(): Promise<string | null> {
  const { data } = await chatDb().auth.getSession();
  return data.session?.user.id ?? null;
}

export type SupportRequestStatus = 'open' | 'resolved';

export interface AdminChatModeration {
  blockedUsers: Record<string, boolean>;
  deletedConversations: Record<string, boolean>;
}

export async function loadAdminChatModeration(
  userIds: string[],
  conversationIds: string[],
): Promise<AdminChatModeration> {
  if (!MANAGEMENT_BUILD) throw new Error('ADMIN_REQUIRED');
  await ensureChatIdentity();
  const [accessResult, moderationResult] = await Promise.all([
    userIds.length
      ? chatDb().from('user_chat_access').select('user_id,is_blocked').in('user_id', userIds)
      : Promise.resolve({ data: [], error: null }),
    conversationIds.length
      ? chatDb().from('chat_conversation_moderation').select('conversation_id,deleted_at').in('conversation_id', conversationIds)
      : Promise.resolve({ data: [], error: null }),
  ]);
  if (isMissingChatModerationSchema(accessResult.error) || isMissingChatModerationSchema(moderationResult.error)) {
    throw new Error('برای کنترل دسترسی و حذف گفتگو، فایل supabase/SETUP-MULTI-CONTACT-ADMIN-ONCE.sql را ابتدا در SQL Editor داشبورد Supabase اجرا کنید.');
  }
  if (accessResult.error) throw new Error(readableSupabaseError(accessResult.error));
  if (moderationResult.error) throw new Error(readableSupabaseError(moderationResult.error));
  return {
    blockedUsers: Object.fromEntries((accessResult.data || []).map(row => [row.user_id, Boolean(row.is_blocked)])),
    deletedConversations: Object.fromEntries((moderationResult.data || []).map(row => [row.conversation_id, Boolean(row.deleted_at)])),
  };
}

export async function setChatUserBlocked(userId: string, blocked: boolean): Promise<void> {
  if (!MANAGEMENT_BUILD) throw new Error('ADMIN_REQUIRED');
  const { error } = await chatDb().rpc('admin_set_chat_access', {
    p_user_id: userId,
    p_blocked: blocked,
    p_reason: blocked ? 'مدیریت دسترسی گفتگو' : null,
  });
  if (error) throw new Error(readableSupabaseError(error));
}

export async function setChatConversationDeleted(conversationId: string, deleted: boolean): Promise<void> {
  if (!MANAGEMENT_BUILD) throw new Error('ADMIN_REQUIRED');
  const { error } = await chatDb().rpc('admin_set_conversation_deleted', {
    p_conversation_id: conversationId,
    p_deleted: deleted,
  });
  if (error) throw new Error(readableSupabaseError(error));
}

export async function listSupportRequestStatuses(): Promise<Record<string, SupportRequestStatus>> {
  await ensureChatIdentity();
  const { data, error } = await chatDb()
    .from('support_requests')
    .select('conversation_id,status');
  if (error) throw new Error(readableSupabaseError(error));
  return Object.fromEntries((data || []).map(row => [
    row.conversation_id,
    row.status === 'resolved' ? 'resolved' : 'open',
  ]));
}

export async function updateSupportRequestStatus(
  conversationId: string,
  status: SupportRequestStatus,
): Promise<void> {
  const user = await ensureChatIdentity();
  if (!MANAGEMENT_BUILD) throw new Error('ADMIN_REQUIRED');
  const { data, error } = await chatDb()
    .from('support_requests')
    .update({ status })
    .eq('conversation_id', conversationId)
    .eq('manager_id', user.id)
    .select('conversation_id');
  if (error) throw new Error(readableSupabaseError(error));
  if (!data?.length) throw new Error('درخواست پشتیبانی پیدا نشد یا دسترسی کافی نیست.');
}

export function subscribeToMessages(
  conversationId: string,
  onMessage: (message: DirectMessage) => void,
  /** Optional live refresh for edits made by either side. */
  onUpdate?: (message: DirectMessage) => void,
): RealtimeChannel {
  const channel = chatDb()
    .channel(`messages:${conversationId}`)
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'messages', filter: `conversation_id=eq.${conversationId}` },
      (payload) => onMessage(mapMessage(payload.new)),
    );
  if (onUpdate) {
    channel.on(
      'postgres_changes',
      { event: 'UPDATE', schema: 'public', table: 'messages', filter: `conversation_id=eq.${conversationId}` },
      (payload) => onUpdate(mapMessage(payload.new)),
    );
  }
  return channel.subscribe();
}

export async function unsubscribeFromMessages(channel: RealtimeChannel | null): Promise<void> {
  if (channel) await chatDb().removeChannel(channel);
}
```

## 4. `features/chat/ui/chatKeyboard.ts`

_اندازه‌گیری ارتفاع کیبورد_

```ts
import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { KeyboardEvents } from '@/components/KeyboardRuntime';

/**
 * Height of the software keyboard that still hides part of the chat.
 *
 * The composer is glued to the keyboard by `KeyboardAttachedView`, but the
 * message list keeps its full height, so the last bubbles stay underneath the
 * keyboard. This hook reports the overlap that the list must give back.
 *
 * - Native: react-native-keyboard-controller reports the exact window inset.
 *   `keyboardWillShow` is used where the platform has it, and the `did` events
 *   correct platforms that only report after the animation.
 * - Web: the layout is resized by Chrome/Android, so the difference is 0 there;
 *   iOS Safari only resizes the visual viewport, where the difference is the
 *   real overlap. `visualViewport` therefore covers both without double-counting.
 */
export function useKeyboardOverlap(): number {
  const [overlap, setOverlap] = useState(0);
  const lastValue = useRef(0);

  const commit = (value: number) => {
    const next = Math.max(0, Math.round(value));
    if (Math.abs(next - lastValue.current) < 1) return;
    lastValue.current = next;
    setOverlap(next);
  };

  useEffect(() => {
    if (Platform.OS === 'web') {
      if (typeof window === 'undefined') return;
      const viewport = window.visualViewport;
      if (!viewport) return;
      const measure = () => {
        const hidden = window.innerHeight - viewport.height - (viewport.offsetTop || 0);
        commit(hidden > 40 ? hidden : 0);
      };
      measure();
      viewport.addEventListener('resize', measure);
      viewport.addEventListener('scroll', measure);
      window.addEventListener('orientationchange', measure);
      return () => {
        viewport.removeEventListener('resize', measure);
        viewport.removeEventListener('scroll', measure);
        window.removeEventListener('orientationchange', measure);
      };
    }

    const show = (event: { height: number }) => commit(event?.height ?? 0);
    const hide = () => commit(0);
    const subscriptions = [
      KeyboardEvents.addListener('keyboardWillShow', show),
      KeyboardEvents.addListener('keyboardDidShow', show),
      KeyboardEvents.addListener('keyboardWillHide', hide),
      KeyboardEvents.addListener('keyboardDidHide', hide),
    ];
    return () => subscriptions.forEach(subscription => subscription.remove());
  }, []);

  return overlap;
}
```

## 5. `features/chat/ui/chatStickers.ts`

_لیست ایموجی و استیکر_

```ts
/**
 * Emoji keyboard and sticker board for the user ⇄ manager thread.
 *
 * Everything here is text, so a sticker needs no upload, no bucket and no extra
 * bandwidth: it is a message of type `sticker` whose body is the glyph. The
 * bubble renders those bodies at 52px so a sticker reads as a sticker and not
 * as a stray emoji inside a paragraph.
 */
export const CHAT_EMOJI_GROUPS: ReadonlyArray<{ id: string; label: string; emoji: readonly string[] }> = [
  {
    id: 'faces',
    label: 'چهره‌ها',
    emoji: ['😀', '😁', '😂', '🤣', '😊', '😍', '😘', '😎', '🤩', '🥳', '😇', '🙂', '😉', '😌', '😔', '😢', '😭', '😤', '😡', '🤯', '😴', '🤔', '🤨', '😅'],
  },
  {
    id: 'hands',
    label: 'دست‌ها',
    emoji: ['👍', '👎', '👏', '🙏', '🤝', '💪', '✌️', '🤞', '👌', '🫶', '👋', '🙌', '🤙', '☝️', '👉', '👈'],
  },
  {
    id: 'hearts',
    label: 'دل‌ها',
    emoji: ['❤️', '🧡', '💛', '💚', '💙', '💜', '🤍', '💔', '💯', '✨', '⭐', '🌟', '🔥', '🎉', '🎊', '💫'],
  },
  {
    id: 'life',
    label: 'زندگی',
    emoji: ['📚', '✏️', '📝', '💡', '🎯', '🏆', '⏰', '📅', '☕', '🍵', '🍎', '🌿', '🌸', '☀️', '🌙', '☔'],
  },
];

export const CHAT_STICKERS: readonly string[] = [
  '😍', '🥳', '😂', '🙏', '👍', '💪', '🔥', '🎉',
  '🫶', '🤝', '😎', '🤩', '😴', '🤔', '😭', '😡',
  '💯', '⭐', '❤️', '💛', '🌹', '☕', '📚', '🏆',
];

/** Emoji are inserted into the draft; stickers are sent immediately. */
export function appendEmoji(draft: string, emoji: string): string {
  const base = draft.replace(/\s+$/g, '');
  if (!base) return emoji;
  const needsSpace = !/\s$/.test(draft);
  return `${base}${needsSpace ? ' ' : ''}${emoji}`;
}

/** A single glyph (or glyph run with a joiner) is a sticker, not a sentence. */
export function isStickerGlyph(value: string): boolean {
  const clean = value.trim();
  if (!clean) return false;
  if (clean.length > 8) return false;
  return /^[\p{Extended_Pictographic}\u200d\ufe0f\s]+$/u.test(clean);
}
```

## 6. `features/chat/ui/chatPickers.ts`

_انتخاب عکس/فیلم/گیف/فایل از گوشی_

```ts
import * as DocumentPicker from 'expo-document-picker';
import type { ChatAttachmentKind } from '@/lib/conversations';

export type PickedFile = { uri: string; name: string; mime: string; size?: number };

export type PickTarget = 'image' | 'video' | 'gif' | 'file';

const VIDEO_FALLBACK_NAME = 'video.mp4';

/** expo-image-picker is used for the gallery; older binaries fall back to the file picker. */
async function pickFromGallery(target: 'image' | 'video' | 'gif'): Promise<PickedFile[]> {
  try {
    const picker = require('expo-image-picker') as typeof import('expo-image-picker');
    const permission = await picker.requestMediaLibraryPermissionsAsync();
    if (permission && permission.granted === false) throw new Error('دسترسی به گالری داده نشد.');
    const result = await picker.launchImageLibraryAsync({
      mediaTypes: target === 'video' ? ['videos'] : ['images'],
      allowsMultipleSelection: target !== 'video',
      selectionLimit: target === 'video' ? 1 : 6,
      quality: 0.9,
      exif: false,
      // GIFs must keep their animated bytes, so no cropping or resizing step.
      allowsEditing: false,
    });
    if (result.canceled) return [];
    return result.assets.map((asset, index) => ({
      uri: asset.uri,
      name: asset.fileName || (target === 'video' ? VIDEO_FALLBACK_NAME : `${target === 'gif' ? 'gif' : 'photo'}-${index + 1}.${target === 'gif' ? 'gif' : 'jpg'}`),
      mime: asset.mimeType || (target === 'video' ? 'video/mp4' : target === 'gif' ? 'image/gif' : 'image/jpeg'),
      size: asset.fileSize,
    }));
  } catch {
    return pickWithDocuments(target === 'video' ? 'video/*' : target === 'gif' ? 'image/gif' : 'image/*');
  }
}

async function pickWithDocuments(type: string): Promise<PickedFile[]> {
  const result = await DocumentPicker.getDocumentAsync({ type, multiple: true, copyToCacheDirectory: true });
  if (result.canceled) return [];
  return result.assets.map(asset => ({
    uri: asset.uri,
    name: asset.name || 'file',
    mime: asset.mimeType || 'application/octet-stream',
    size: asset.size,
  }));
}

export async function pickAttachments(target: PickTarget): Promise<PickedFile[]> {
  if (target === 'file') return pickWithDocuments('*/*');
  return pickFromGallery(target);
}

/**
 * The upload row needs one of the three attachment kinds. The mime type wins
 * over the tray button, because «عکس یا فیلم» opens one gallery sheet where a
 * learner can pick either a photo or a clip.
 */
export function kindForFile(file: PickedFile, target: PickTarget): ChatAttachmentKind {
  const mime = (file.mime || '').toLowerCase();
  if (mime.startsWith('video/')) return 'video';
  if (mime.startsWith('image/')) return 'image';
  if (mime.startsWith('audio/')) return 'file';
  if (target === 'video') return 'video';
  return 'file';
}

/** A device file name is useful in the chip; strip the folders web sometimes adds. */
export function displayNameOf(file: PickedFile): string {
  const name = (file.name || '').split('/').pop() || '';
  return name || 'فایل پیوست';
}
```

## 7. `features/chat/ui/chatMedia.ts`

_لینک امن فایل‌ها و نمایش اندازه/زمان_

```ts
import { Linking, Platform } from 'react-native';
import { getChatMediaUrl, type DirectMessage } from '@/lib/conversations';

type CachedMediaUrl = { url: string; expiresAt: number };

const urlCache = new Map<string, CachedMediaUrl>();

/**
 * Signed Supabase URLs live for one hour. Cards resolve lazily and reuse the
 * link until it is about to expire, so scrolling a thread does not re-sign the
 * same photo or voice note on every render.
 */
export async function resolveMessageUrl(message: DirectMessage): Promise<string> {
  if (!message.mediaPath) throw new Error('فایل این پیام پیدا نشد.');
  const cached = urlCache.get(message.id);
  if (cached && cached.expiresAt > Date.now() + 60_000) return cached.url;
  const url = await getChatMediaUrl(message.mediaPath, message.type);
  urlCache.set(message.id, { url, expiresAt: Date.now() + 55 * 60_000 });
  return url;
}

/** Drop a cached link (used after an edit replaces the file of a message). */
export function forgetMessageUrl(messageId: string): void {
  urlCache.delete(messageId);
}

/** Opens a file or video in the platform viewer / a new browser tab. */
export async function openMediaExternally(url: string): Promise<void> {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined') window.open(url, '_blank', 'noopener,noreferrer');
    return;
  }
  await Linking.openURL(url);
}

/** Human readable file size, e.g. «۲٫۴ مگابایت». */
export function formatFileSize(bytes?: number | null): string {
  if (!bytes || bytes <= 0) return '';
  const units = ['بایت', 'کیلوبایت', 'مگابایت', 'گیگابایت'];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  const rounded = value >= 10 || unit === 0 ? Math.round(value).toString() : value.toFixed(1).replace('.', '٫');
  return `${rounded.replace(/[0-9]/g, digit => '۰۱۲۳۴۵۶۷۸۹'[Number(digit)])} ${units[unit]}`;
}

/** Seconds → 0:07 / 1:24 for voice notes and video chips. */
export function formatDuration(seconds?: number | null): string {
  const total = Math.max(0, Math.round(seconds || 0));
  const minutes = Math.floor(total / 60);
  const rest = total % 60;
  return `${minutes}:${String(rest).padStart(2, '0')}`;
}

/** Voice notes store their length in `body`. */
export function voiceLength(message: DirectMessage): number {
  const parsed = Number(message.body);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

export function fileNameOf(message: DirectMessage): string {
  const name = (message.mediaName || '').trim();
  if (name) return name;
  const path = message.mediaPath || '';
  const tail = path.split('/').pop() || '';
  return tail || 'فایل پیوست';
}
```

## 8. `features/chat/ui/ChatAttachments.tsx`

_نمایش ویس، عکس، فیلم و فایل داخل حباب_

```tsx
import { LocalizedText as Text } from '@/components/LocalizedText';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Image, Pressable, StyleSheet, View } from 'react-native';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { useVideoPlayer, VideoView } from 'expo-video';
import { FileText, Pause, Play, Download, TriangleAlert } from 'lucide-react-native';
import { Colors, Radius, Spacing, Typography } from '@/lib/theme';
import type { DirectMessage } from '@/lib/conversations';
import { fileNameOf, formatDuration, formatFileSize, openMediaExternally, resolveMessageUrl, voiceLength } from './chatMedia';

const DARK_TEXT = '#1F2937';
const MUTED = '#64748B';

/** Resolves the private signed URL once per bubble and reports failures inline. */
function useMediaUrl(message: DirectMessage) {
  const [url, setUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    setUrl(null);
    setFailed(false);
    resolveMessageUrl(message)
      .then(next => { if (active) setUrl(next); })
      .catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [message.id, message.mediaPath, message.type]);
  return { url, failed };
}

export function ChatVoiceBubble({ message, mine }: { message: DirectMessage; mine: boolean }) {
  const player = useAudioPlayer(null);
  const status = useAudioPlayerStatus(player);
  const [url, setUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const loadedFor = useRef<string | null>(null);
  const length = voiceLength(message);

  const toggle = async () => {
    if (failed) return;
    try {
      if (!url) {
        setLoading(true);
        const next = await resolveMessageUrl(message);
        if (loadedFor.current && loadedFor.current !== next) forgetLoaded(player);
        player.replace(next);
        loadedFor.current = next;
        setUrl(next);
        setLoading(false);
      }
      if (status.playing) player.pause();
      else player.play();
    } catch {
      setLoading(false);
      setFailed(true);
    }
  };

  const played = Math.max(0, status.currentTime || 0);
  const total = status.duration && status.duration > 0 ? status.duration : length;
  const progress = total > 0 ? Math.min(1, played / total) : 0;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={status.playing ? 'توقف پیام صوتی' : 'پخش پیام صوتی'}
      onPress={() => void toggle()}
      style={[styles.voiceRow, mine ? styles.voiceRowMine : null]}
    >
      <View style={styles.voiceButton}>
        {loading ? <ActivityIndicator size="small" color="#FFFFFF" /> : status.playing ? <Pause size={16} color="#FFFFFF" /> : <Play size={16} color="#FFFFFF" />}
      </View>
      <View style={styles.voiceTrack}>
        <View style={[styles.voiceFill, { width: `${Math.round(progress * 100)}%` }]} />
      </View>
      <Text style={styles.voiceTime}>
        {failed ? 'صوت باز نشد' : formatDuration(status.playing || played > 0 ? played : total)}
      </Text>
    </Pressable>
  );
}

function forgetLoaded(player: ReturnType<typeof useAudioPlayer>) {
  try {
    player.pause();
  } catch {
    /* the player may already be released */
  }
}

export function ChatImageBubble({ message }: { message: DirectMessage }) {
  const { url, failed } = useMediaUrl(message);
  const [ratio, setRatio] = useState(0.75);
  const caption = message.body && !message.body.startsWith('📷') ? message.body : '';

  if (failed) return <MediaError label="عکس باز نشد" />;
  if (!url) return <MediaSpinner label="در حال دریافت عکس…" />;

  return (
    <View style={styles.mediaWrap}>
      <Pressable accessibilityRole="imagebutton" accessibilityLabel="بزرگ‌کردن عکس" onPress={() => void openMediaExternally(url)}>
        <Image
          source={{ uri: url }}
          style={[styles.image, { aspectRatio: 1 / ratio }]}
          resizeMode="cover"
          onLoad={event => {
            const source = event?.nativeEvent?.source;
            if (source?.width && source?.height) setRatio(Math.min(1.4, Math.max(0.6, source.height / source.width)));
          }}
          accessibilityLabel="عکس پیام"
        />
      </Pressable>
      {caption ? <Text style={styles.mediaCaption}>{caption}</Text> : null}
    </View>
  );
}

function VideoSurface({ url }: { url: string }) {
  const player = useVideoPlayer(url, instance => {
    instance.loop = false;
  });
  return <VideoView player={player} style={styles.video} nativeControls contentFit="contain" accessibilityLabel="ویدیو پیام" />;
}

export function ChatVideoBubble({ message }: { message: DirectMessage }) {
  const { url, failed } = useMediaUrl(message);
  if (failed) return <MediaError label="ویدیو باز نشد" />;
  if (!url) return <MediaSpinner label="در حال دریافت ویدیو…" />;
  return (
    <View style={styles.mediaWrap}>
      <VideoSurface url={url} />
      <Pressable accessibilityRole="button" accessibilityLabel="باز کردن ویدیو در پخش‌کنندهٔ دستگاه" onPress={() => void openMediaExternally(url)} style={styles.mediaAction}>
        <Download size={13} color={MUTED} />
        <Text style={styles.mediaActionText}>باز کردن بیرونی</Text>
      </Pressable>
    </View>
  );
}

export function ChatFileBubble({ message }: { message: DirectMessage }) {
  const { url, failed } = useMediaUrl(message);
  const size = formatFileSize(message.mediaSize);
  return (
    <View style={styles.fileRow}>
      <View style={styles.fileIcon}><FileText size={18} color={Colors.primary[600]} /></View>
      <View style={styles.fileText}>
        <Text numberOfLines={1} style={styles.fileName}>{fileNameOf(message)}</Text>
        <Text style={styles.fileMeta}>{failed ? 'فایل باز نشد' : size || 'فایل پیوست'}</Text>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`باز کردن فایل ${fileNameOf(message)}`}
        disabled={!url}
        onPress={() => { if (url) void openMediaExternally(url); }}
        style={[styles.fileOpen, !url && styles.disabled]}
      >
        {url ? <Download size={15} color="#FFFFFF" /> : <ActivityIndicator size="small" color="#FFFFFF" />}
      </Pressable>
    </View>
  );
}

function MediaSpinner({ label }: { label: string }) {
  return (
    <View style={styles.mediaPending}>
      <ActivityIndicator size="small" color={Colors.primary[500]} />
      <Text style={styles.mediaPendingText}>{label}</Text>
    </View>
  );
}

function MediaError({ label }: { label: string }) {
  return (
    <View style={styles.mediaPending}>
      <TriangleAlert size={15} color={Colors.error[300]} />
      <Text style={[styles.mediaPendingText, styles.mediaErrorText]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  mediaWrap: { maxWidth: 240, gap: 6 },
  image: { width: 240, maxWidth: 240, borderRadius: Radius.lg, backgroundColor: '#EEF1F8' },
  video: { width: 240, height: 150, borderRadius: Radius.lg, backgroundColor: '#0F172A' },
  mediaCaption: { fontFamily: Typography.fontFamily, fontSize: 13, color: DARK_TEXT, textAlign: 'right' },
  mediaAction: { flexDirection: 'row-reverse', alignItems: 'center', gap: 4, alignSelf: 'flex-start' },
  mediaActionText: { fontFamily: Typography.fontFamily, fontSize: 10, color: MUTED },
  mediaPending: { flexDirection: 'row-reverse', alignItems: 'center', gap: 6, paddingVertical: 6 },
  mediaPendingText: { fontFamily: Typography.fontFamily, fontSize: 11, color: MUTED },
  mediaErrorText: { color: Colors.error[300] },
  voiceRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: Spacing.sm, minWidth: 180 },
  voiceRowMine: { minWidth: 190 },
  voiceButton: { width: 32, height: 32, borderRadius: 16, backgroundColor: Colors.primary[500], alignItems: 'center', justifyContent: 'center' },
  voiceTrack: { flex: 1, height: 4, borderRadius: 2, backgroundColor: '#CBD5E1', overflow: 'hidden' },
  voiceFill: { height: 4, borderRadius: 2, backgroundColor: Colors.primary[500] },
  voiceTime: { fontFamily: Typography.fontFamily, fontSize: 11, color: MUTED, minWidth: 46, textAlign: 'left' },
  fileRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: Spacing.sm, minWidth: 210 },
  fileIcon: { width: 36, height: 36, borderRadius: 12, backgroundColor: Colors.primary[500] + '18', alignItems: 'center', justifyContent: 'center' },
  fileText: { flex: 1, gap: 2 },
  fileName: { fontFamily: Typography.fontFamily, fontSize: 13, color: DARK_TEXT, textAlign: 'right' },
  fileMeta: { fontFamily: Typography.fontFamily, fontSize: 10, color: MUTED, textAlign: 'right' },
  fileOpen: { width: 34, height: 34, borderRadius: 17, backgroundColor: Colors.primary[500], alignItems: 'center', justifyContent: 'center' },
  disabled: { opacity: 0.4 },
});
```

## 9. `features/chat/ui/ChatMessageBubble.tsx`

_هر حباب پیام + منوی کپی/ویرایش_

```tsx
import { LocalizedText as Text } from '@/components/LocalizedText';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Copy, MoreHorizontal, Pencil, X } from 'lucide-react-native';
import { Colors, Radius, Spacing, Typography } from '@/lib/theme';
import type { DirectMessage } from '@/lib/conversations';
import { formatTime } from '@/lib/format';
import { ChatFileBubble, ChatImageBubble, ChatVideoBubble, ChatVoiceBubble } from './ChatAttachments';

const containsRtlScript = (value: string) => /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(value);

const rtl = StyleSheet.create({
  rtl: { fontFamily: Typography.fontFamily, textAlign: 'right', writingDirection: 'rtl' },
  ltr: { fontFamily: Typography.latinFontFamily, fontWeight: '700', textAlign: 'left', writingDirection: 'ltr' },
});

export type BubbleActions = {
  onCopy: (message: DirectMessage) => void;
  onEdit: (message: DirectMessage) => void;
};

/**
 * One message row. Every type shares the same frame so the copy / edit menu
 * works for text, voice, photos, video, files and stickers. Editing stays
 * limited to the sender's own text message, because the database only lets a
 * sender rewrite a message body.
 */
export function ChatMessageBubble({
  message,
  mine,
  onCopy,
  onEdit,
}: {
  message: DirectMessage;
  mine: boolean;
  onCopy: (message: DirectMessage) => void;
  onEdit: (message: DirectMessage) => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const editable = mine && message.type === 'text';
  const sticker = message.type === 'sticker';
  const body = (message.body || '').trim();
  const showText = message.type === 'text' && Boolean(body);

  const copyable = Boolean(body) || Boolean(message.mediaPath);

  return (
    <View style={[styles.row, mine ? styles.rowEnd : styles.rowStart]}>
      <View style={[styles.stack, mine ? styles.stackEnd : styles.stackStart]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={menuOpen ? 'بستن گزینه‌های پیام' : 'گزینه‌های پیام'}
          accessibilityHint="کپی یا ویرایش این پیام"
          delayLongPress={260}
          onLongPress={() => setMenuOpen(open => !open)}
          onPress={() => setMenuOpen(open => !open)}
          style={sticker ? styles.stickerWrap : [styles.bubble, mine ? styles.mine : styles.theirs]}
        >
          {sticker ? (
            <Text style={styles.sticker}>{body}</Text>
          ) : message.type === 'voice' ? (
            <ChatVoiceBubble message={message} mine={mine} />
          ) : message.type === 'image' ? (
            <ChatImageBubble message={message} />
          ) : message.type === 'video' ? (
            <ChatVideoBubble message={message} />
          ) : message.type === 'file' ? (
            <ChatFileBubble message={message} />
          ) : (
            <Text style={[styles.messageText, containsRtlScript(body) ? rtl.rtl : rtl.ltr]}>{body}</Text>
          )}
          <View style={styles.metaRow}>
            <Text style={styles.time}>{formatTime(message.createdAt)}</Text>
            {message.editedAt ? <Text style={styles.edited}>ویرایش‌شده</Text> : null}
          </View>
        </Pressable>

        {menuOpen ? (
          <View style={[styles.menu, mine ? styles.menuEnd : styles.menuStart]}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="کپی پیام"
              disabled={!copyable}
              onPress={() => { setMenuOpen(false); onCopy(message); }}
              style={[styles.menuItem, !copyable && styles.menuItemDisabled]}
            >
              <Copy size={14} color={Colors.primary[600]} />
              <Text style={styles.menuText}>کپی</Text>
            </Pressable>
            {editable ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="ویرایش پیام"
                onPress={() => { setMenuOpen(false); onEdit(message); }}
                style={styles.menuItem}
              >
                <Pencil size={14} color={Colors.primary[600]} />
                <Text style={styles.menuText}>ویرایش</Text>
              </Pressable>
            ) : null}
            <Pressable accessibilityRole="button" accessibilityLabel="بستن منوی پیام" onPress={() => setMenuOpen(false)} style={styles.menuItem}>
              <X size={14} color={Colors.neutral[400]} />
              <Text style={[styles.menuText, styles.menuTextMuted]}>بستن</Text>
            </Pressable>
          </View>
        ) : (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="باز کردن منوی پیام"
            onPress={() => setMenuOpen(true)}
            style={[styles.moreButton, mine ? styles.moreEnd : styles.moreStart]}
          >
            <MoreHorizontal size={14} color={Colors.neutral[400]} />
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { width: '100%' },
  rowEnd: { alignItems: 'flex-end' },
  rowStart: { alignItems: 'flex-start' },
  stack: { maxWidth: '86%', gap: 4 },
  stackEnd: { alignItems: 'flex-end' },
  stackStart: { alignItems: 'flex-start' },
  bubble: { borderRadius: Radius.xl, padding: Spacing.md, borderWidth: 1, gap: 4 },
  mine: { backgroundColor: '#EEF0FF', borderColor: '#DCDFFF', borderBottomRightRadius: 6 },
  theirs: { backgroundColor: '#FFFFFF', borderColor: '#E5E7EF', borderBottomLeftRadius: 6 },
  stickerWrap: { paddingVertical: 4, paddingHorizontal: 2, alignItems: 'center' },
  sticker: { fontSize: 52, lineHeight: 62 },
  messageText: { fontSize: 15, lineHeight: 23, color: '#1F2937' },
  metaRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 6, marginTop: 2 },
  time: { fontFamily: Typography.fontFamily, fontSize: 9, color: '#6B7280' },
  edited: { fontFamily: Typography.fontFamily, fontSize: 9, color: Colors.primary[600] },
  moreButton: { paddingHorizontal: 4, paddingVertical: 2, opacity: 0.7 },
  moreEnd: { alignSelf: 'flex-end' },
  moreStart: { alignSelf: 'flex-start' },
  menu: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EF',
    borderRadius: Radius.lg,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  menuEnd: { alignSelf: 'flex-end' },
  menuStart: { alignSelf: 'flex-start' },
  menuItem: { flexDirection: 'row-reverse', alignItems: 'center', gap: 4, paddingHorizontal: 6, paddingVertical: 2 },
  menuItemDisabled: { opacity: 0.35 },
  menuText: { fontFamily: Typography.fontFamily, fontSize: 11, color: Colors.primary[600] },
  menuTextMuted: { color: Colors.neutral[400] },
});
```

## 10. `features/chat/ui/ChatComposer.tsx`

_نوار نوشتن: پیوست، ایموجی، استیکر، میکروفن_

```tsx
import { LocalizedText as Text, LocalizedTextInput as TextInput } from '@/components/LocalizedText';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { RecordingPresets, requestRecordingPermissionsAsync, setAudioModeAsync, useAudioRecorder, useAudioRecorderState } from 'expo-audio';
import { Check, FilePlus2, ImagePlus, Mic2, Pencil, Plus, Send, Smile, Sticker, Trash2, X } from 'lucide-react-native';
import { Colors, Radius, Spacing, Typography } from '@/lib/theme';
import { CHAT_EMOJI_GROUPS, CHAT_STICKERS, appendEmoji } from './chatStickers';
import type { PickTarget } from './chatPickers';

const containsArabicScript = (value: string) => /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(value);

type Panel = 'none' | 'attachments' | 'emoji' | 'stickers';

export type ChatComposerProps = {
  value: string;
  onChangeText: (text: string) => void;
  onSendText: () => void;
  onSendSticker: (sticker: string) => void;
  onPickAttachments: (target: PickTarget) => void;
  onSendVoice: (uri: string, seconds: number) => Promise<void>;
  onError: (message: string) => void;
  editingLabel?: string | null;
  onCancelEdit: () => void;
  onSaveEdit: () => void;
  busy?: boolean;
};

/**
 * Composer for the user ⇄ manager thread: text, gallery (photo/video/GIF),
 * documents, emoji, stickers and voice notes, plus the inline edit bar. It owns
 * no network code — the screen decides how each payload is sent.
 */
export function ChatComposer({
  value,
  onChangeText,
  onSendText,
  onSendSticker,
  onPickAttachments,
  onSendVoice,
  onError,
  editingLabel,
  onCancelEdit,
  onSaveEdit,
  busy = false,
}: ChatComposerProps) {
  const [panel, setPanel] = useState<Panel>('none');
  const [emojiGroup, setEmojiGroup] = useState(CHAT_EMOJI_GROUPS[0].id);
  const [recording, setRecording] = useState(false);
  const [sendingVoice, setSendingVoice] = useState(false);
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderState = useAudioRecorderState(recorder, 250);
  const cancelRecording = useRef(false);

  const editing = Boolean(editingLabel);
  const trimmed = value.trim();
  const canSend = Boolean(trimmed) && !busy && !recording;
  const seconds = Math.max(0, Math.round((recorderState?.durationMillis || 0) / 1000));

  useEffect(() => () => {
    // Leaving the screen mid-recording must not leave the microphone open.
    if (recorder.isRecording) void recorder.stop().catch(() => undefined);
  }, [recorder]);

  const togglePanel = (next: Panel) => setPanel(current => (current === next ? 'none' : next));

  const startRecording = async () => {
    try {
      const permission = await requestRecordingPermissionsAsync();
      if (!permission?.granted) {
        onError('برای ارسال پیام صوتی اجازهٔ میکروفون لازم است.');
        return;
      }
      cancelRecording.current = false;
      setPanel('none');
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      await recorder.prepareToRecordAsync();
      recorder.record();
      setRecording(true);
    } catch {
      setRecording(false);
      onError('ضبط صدا شروع نشد. میکروفون دستگاه را بررسی کنید.');
    }
  };

  const finishRecording = async (send: boolean) => {
    if (!recorder.isRecording) {
      setRecording(false);
      return;
    }
    try {
      // The length must be read before stop(): the recorder state resets to 0.
      const length = Math.max(1, Math.round((recorderState?.durationMillis || 0) / 1000));
      await recorder.stop();
      await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
      const uri = recorder.uri;
      setRecording(false);
      if (!send || cancelRecording.current || !uri) return;
      setSendingVoice(true);
      await onSendVoice(uri, length);
    } catch {
      onError('پیام صوتی ارسال نشد.');
      setRecording(false);
    } finally {
      setSendingVoice(false);
    }
  };

  return (
    <View style={styles.root}>
      {editing ? (
        <View style={styles.editBar}>
          <Pencil size={13} color={Colors.primary[600]} />
          <Text numberOfLines={1} style={styles.editLabel}>در حال ویرایش پیام</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="انصراف از ویرایش" onPress={onCancelEdit} style={styles.editClose}>
            <X size={14} color={Colors.neutral[400]} />
          </Pressable>
        </View>
      ) : null}

      {recording ? (
        <View style={styles.recordingBar}>
          <View style={styles.recordingDot} />
          <Text style={styles.recordingTime}>{`${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`}</Text>
          <Text style={styles.recordingHint}>در حال ضبط… برای ارسال توقف کنید</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="لغو ضبط" onPress={() => { cancelRecording.current = true; void finishRecording(false); }} style={styles.recordingAction}>
            <Trash2 size={15} color={Colors.error[300]} />
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="توقف و ارسال صوت" onPress={() => void finishRecording(true)} style={[styles.recordingAction, styles.recordingSend]}>
            {sendingVoice ? <ActivityIndicator size="small" color="#FFFFFF" /> : <Check size={16} color="#FFFFFF" />}
          </Pressable>
        </View>
      ) : null}

      {panel === 'attachments' ? (
        <View style={styles.tray}>
          <TrayButton icon={<ImagePlus size={18} color={Colors.primary[600]} />} label="عکس یا فیلم" onPress={() => { setPanel('none'); onPickAttachments('image'); }} />
          <TrayButton icon={<Sticker size={18} color={Colors.primary[600]} />} label="گیف" onPress={() => { setPanel('none'); onPickAttachments('gif'); }} />
          <TrayButton icon={<FilePlus2 size={18} color={Colors.primary[600]} />} label="فایل" onPress={() => { setPanel('none'); onPickAttachments('file'); }} />
          <TrayButton icon={<Mic2 size={18} color={Colors.primary[600]} />} label="پیام صوتی" onPress={() => void startRecording()} />
        </View>
      ) : null}

      {panel === 'emoji' || panel === 'stickers' ? (
        <View style={styles.emojiPanel}>
          <View style={styles.emojiTabs}>
            <Pressable accessibilityRole="tab" accessibilityLabel="ایموجی" accessibilityState={{ selected: panel === 'emoji' }} onPress={() => setPanel('emoji')} style={[styles.emojiTab, panel === 'emoji' && styles.emojiTabActive]}>
              <Text style={[styles.emojiTabText, panel === 'emoji' && styles.emojiTabTextActive]}>ایموجی</Text>
            </Pressable>
            <Pressable accessibilityRole="tab" accessibilityLabel="استیکر" accessibilityState={{ selected: panel === 'stickers' }} onPress={() => setPanel('stickers')} style={[styles.emojiTab, panel === 'stickers' && styles.emojiTabActive]}>
              <Text style={[styles.emojiTabText, panel === 'stickers' && styles.emojiTabTextActive]}>استیکر</Text>
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel="بستن پنل ایموجی و استیکر" onPress={() => setPanel('none')} style={styles.emojiClose}>
              <X size={14} color={Colors.neutral[400]} />
            </Pressable>
          </View>

          {panel === 'emoji' ? (
            <>
              <View style={styles.emojiGroups}>
                {CHAT_EMOJI_GROUPS.map(group => (
                  <Pressable key={group.id} accessibilityRole="button" accessibilityLabel={`گروه ایموجی ${group.label}`} onPress={() => setEmojiGroup(group.id)} style={[styles.emojiGroupChip, emojiGroup === group.id && styles.emojiGroupChipActive]}>
                    <Text style={[styles.emojiGroupText, emojiGroup === group.id && styles.emojiGroupTextActive]}>{group.label}</Text>
                  </Pressable>
                ))}
              </View>
              <ScrollView style={styles.emojiScroll} contentContainerStyle={styles.emojiGrid} keyboardShouldPersistTaps="handled">
                {(CHAT_EMOJI_GROUPS.find(group => group.id === emojiGroup) || CHAT_EMOJI_GROUPS[0]).emoji.map(emoji => (
                  <Pressable key={emoji} accessibilityRole="button" accessibilityLabel={`درج ایموجی ${emoji}`} onPress={() => onChangeText(appendEmoji(value, emoji))} style={styles.emojiCell}>
                    <Text style={styles.emojiGlyph}>{emoji}</Text>
                  </Pressable>
                ))}
              </ScrollView>
            </>
          ) : (
            <ScrollView style={styles.emojiScroll} contentContainerStyle={styles.stickerGrid} keyboardShouldPersistTaps="handled">
              {CHAT_STICKERS.map(sticker => (
                <Pressable key={sticker} accessibilityRole="button" accessibilityLabel={`ارسال استیکر ${sticker}`} onPress={() => onSendSticker(sticker)} style={styles.stickerCell}>
                  <Text style={styles.stickerGlyph}>{sticker}</Text>
                </Pressable>
              ))}
            </ScrollView>
          )}
        </View>
      ) : null}

      <View style={styles.composer}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="افزودن پیوست"
          accessibilityState={{ expanded: panel === 'attachments' }}
          onPress={() => togglePanel('attachments')}
          style={[styles.circle, panel === 'attachments' && styles.circleActive]}
        >
          <Plus size={19} color={panel === 'attachments' ? '#FFFFFF' : Colors.primary[600]} />
        </Pressable>

        <TextInput
          accessibilityLabel="پیام پشتیبانی"
          style={[styles.input, containsArabicScript(value || 'پیام') ? styles.rtl : styles.ltr]}
          value={value}
          onChangeText={onChangeText}
          placeholder={editing ? 'متن ویرایش‌شده را بنویسید…' : 'پیام خود را بنویسید…'}
          placeholderTextColor={Colors.neutral[600]}
          multiline
          editable={!busy && !sendingVoice}
        />

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="بازکردن پنل ایموجی و استیکر"
          accessibilityState={{ expanded: panel === 'emoji' || panel === 'stickers' }}
          onPress={() => togglePanel('emoji')}
          style={[styles.circle, (panel === 'emoji' || panel === 'stickers') && styles.circleActive]}
        >
          <Smile size={19} color={panel === 'emoji' || panel === 'stickers' ? '#FFFFFF' : Colors.primary[600]} />
        </Pressable>

        {editing ? (
          <Pressable accessibilityRole="button" accessibilityLabel="ذخیره ویرایش" disabled={!canSend} onPress={onSaveEdit} style={[styles.send, !canSend && styles.disabled]}>
            {busy ? <ActivityIndicator size="small" color="#FFFFFF" /> : <Check size={18} color="#FFFFFF" />}
          </Pressable>
        ) : trimmed ? (
          <Pressable accessibilityRole="button" accessibilityLabel="ارسال پیام" disabled={!canSend} onPress={onSendText} style={[styles.send, !canSend && styles.disabled]}>
            {busy ? <ActivityIndicator size="small" color="#FFFFFF" /> : <Send size={18} color="#FFFFFF" />}
          </Pressable>
        ) : (
          <Pressable accessibilityRole="button" accessibilityLabel="ضبط پیام صوتی" onPress={() => void startRecording()} style={[styles.send, styles.mic]}>
            {sendingVoice ? <ActivityIndicator size="small" color="#FFFFFF" /> : <Mic2 size={18} color="#FFFFFF" />}
          </Pressable>
        )}
      </View>
    </View>
  );
}

function TrayButton({ icon, label, onPress }: { icon: React.ReactNode; label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`ارسال ${label}`} onPress={onPress} style={styles.trayButton}>
      <View style={styles.trayIcon}>{icon}</View>
      <Text style={styles.trayLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { backgroundColor: '#FFFFFF', borderTopWidth: 1, borderTopColor: '#E8EAF2' },
  editBar: { flexDirection: 'row-reverse', alignItems: 'center', gap: 6, paddingHorizontal: Spacing.md, paddingTop: 8 },
  editLabel: { flex: 1, fontFamily: Typography.fontFamily, fontSize: 11, color: Colors.primary[600], textAlign: 'right' },
  editClose: { padding: 4 },
  recordingBar: { flexDirection: 'row-reverse', alignItems: 'center', gap: Spacing.sm, paddingHorizontal: Spacing.md, paddingTop: 10 },
  recordingDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: Colors.error[300] },
  recordingTime: { fontFamily: Typography.latinFontFamily, fontSize: 12, color: '#1F2937', minWidth: 38 },
  recordingHint: { flex: 1, fontFamily: Typography.fontFamily, fontSize: 10, color: Colors.neutral[400], textAlign: 'right' },
  recordingAction: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F7F8FC', borderWidth: 1, borderColor: '#E3E7F3' },
  recordingSend: { backgroundColor: Colors.primary[500], borderColor: Colors.primary[500] },
  tray: { flexDirection: 'row-reverse', alignItems: 'center', gap: Spacing.md, paddingHorizontal: Spacing.md, paddingTop: 12, paddingBottom: 4 },
  trayButton: { alignItems: 'center', gap: 4 },
  trayIcon: { width: 46, height: 46, borderRadius: 16, backgroundColor: Colors.primary[500] + '14', borderWidth: 1, borderColor: Colors.primary[500] + '26', alignItems: 'center', justifyContent: 'center' },
  trayLabel: { fontFamily: Typography.fontFamily, fontSize: 10, color: Colors.neutral[200] },
  emojiPanel: { paddingTop: 10, paddingHorizontal: Spacing.sm },
  emojiTabs: { flexDirection: 'row-reverse', alignItems: 'center', gap: 6, paddingHorizontal: 4 },
  emojiTab: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: Radius.full, backgroundColor: '#F4F6FB' },
  emojiTabActive: { backgroundColor: Colors.primary[500] + '18' },
  emojiTabText: { fontFamily: Typography.fontFamily, fontSize: 11, color: Colors.neutral[200] },
  emojiTabTextActive: { color: Colors.primary[600] },
  emojiClose: { marginLeft: 'auto', padding: 6 },
  emojiGroups: { flexDirection: 'row-reverse', gap: 6, paddingHorizontal: 4, paddingTop: 8 },
  emojiGroupChip: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: Radius.full, backgroundColor: '#F4F6FB' },
  emojiGroupChipActive: { backgroundColor: Colors.primary[500] + '18' },
  emojiGroupText: { fontFamily: Typography.fontFamily, fontSize: 10, color: Colors.neutral[200] },
  emojiGroupTextActive: { color: Colors.primary[600] },
  emojiScroll: { maxHeight: 176, marginTop: 6 },
  emojiGrid: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 2, paddingBottom: 8 },
  emojiCell: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 12 },
  emojiGlyph: { fontSize: 23 },
  stickerGrid: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 4, paddingBottom: 8 },
  stickerCell: { width: 56, height: 56, alignItems: 'center', justifyContent: 'center', borderRadius: 16, backgroundColor: '#F7F8FC' },
  stickerGlyph: { fontSize: 32 },
  composer: { flexDirection: 'row-reverse', alignItems: 'flex-end', gap: 6, paddingHorizontal: Spacing.sm, paddingBottom: 12, paddingTop: 9 },
  circle: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F4F6FB' },
  circleActive: { backgroundColor: Colors.primary[500] },
  input: { flex: 1, minHeight: 44, maxHeight: 108, borderRadius: 22, backgroundColor: '#F7F8FC', borderWidth: 1, borderColor: '#E3E7F3', paddingHorizontal: Spacing.md, paddingTop: 10, paddingBottom: 8, fontSize: Typography.sizes.sm, lineHeight: 22, color: Colors.neutral[0], textAlignVertical: 'center', includeFontPadding: false },
  rtl: { fontFamily: Typography.fontFamily, textAlign: 'right', writingDirection: 'rtl' },
  ltr: { fontFamily: Typography.latinFontFamily, fontWeight: '700', textAlign: 'left', writingDirection: 'ltr' },
  send: { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.primary[500], alignItems: 'center', justifyContent: 'center' },
  mic: { backgroundColor: Colors.primary[600] },
  disabled: { opacity: 0.4 },
});
```

## 11. `features/chat/screens/SupportConversation.tsx`

_کل صفحهٔ گفتگوی کاربر و مدیر_

```tsx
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
```

## 12. `scripts/verify-chat-media.cjs`

_آزمون خودکار این صفحه_

```cjs
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const React = require('react');
const { act, create } = require('react-test-renderer');
const esbuild = require('esbuild');

/**
 * Behavioural guard for the user ⇄ manager chat:
 *   1. the thread never disappears under the keyboard,
 *   2. both sides can copy and edit,
 *   3. photos, video, GIFs, files, emoji, stickers and voice notes can be sent.
 *
 * The real screen is rendered with the network, pickers, clipboard and audio
 * stack mocked, so the assertions describe what a user gets instead of which
 * strings happen to exist in the source.
 */
const ICONS = [
  'ShieldCheck', 'X', 'Copy', 'MoreHorizontal', 'Pencil', 'Check', 'FilePlus2', 'ImagePlus',
  'Mic2', 'Plus', 'Send', 'Smile', 'Sticker', 'Trash2', 'Play', 'Pause', 'Download',
  'TriangleAlert', 'FileText', 'ChevronLeft',
];

const PICKERS_MOCK = `
  export const pickAttachments=async target=>{globalThis.__picks.push(target);return globalThis.__pickResult||[];};
  export const kindForFile=(file,target)=>{const mime=String(file.mime||'');if(mime.startsWith('video/'))return 'video';if(mime.startsWith('image/'))return 'image';if(mime.startsWith('audio/'))return 'file';return target==='video'?'video':'file';};
  export const displayNameOf=file=>file.name;
`;

function mocks(os) {
  return {
    'react-native': `
      export const Platform={OS:'${os}',select:value=>value['${os}']??value.default};
      export const View='View', ScrollView='ScrollView', Pressable='Pressable', ActivityIndicator='ActivityIndicator', Image='Image';
      export const StyleSheet={create:value=>value,flatten:value=>Object.assign({},...[].concat(value||[]).flat())};
      export const BackHandler={addEventListener:()=>({remove(){}})};
      export const Linking={openURL:async url=>{globalThis.__opened.push(url)}};
      export const TurboModuleRegistry={get:()=>null,getEnforcing:()=>({})};
      export const NativeModules={};
      export const NativeEventEmitter=class{addListener(){return {remove(){}}}removeAllListeners(){}removeListeners(){}};
      export const DeviceEventEmitter={addListener:()=>({remove(){}}),removeAllListeners(){}};
      export const UIManager={getViewManagerConfig:()=>({})};
      export const requireNativeComponent=name=>name;
      export const findNodeHandle=()=>null;
      export const AppState={currentState:'active',addEventListener:()=>({remove(){}})};
    `,
    'react-native-safe-area-context': `export const useSafeAreaInsets=()=>({top:0,bottom:0,left:0,right:0});export const SafeAreaView='SafeAreaView';`,
    'expo-router': `export const useRouter=()=>({push:()=>{},replace:()=>{},back:()=>{},canGoBack:()=>true});`,
    'lucide-react-native': ICONS.map(name => `export const ${name}='${name}';`).join(''),
    '@/components/LocalizedText': `export const LocalizedText='Text',LocalizedTextInput='TextInput';`,
    '@/components/ChatBackButton': `export const ChatBackButton=()=>null;`,
    '@/components/KeyboardAttachedView': `
      import React from 'react';
      import {View} from 'react-native';
      export function KeyboardAttachedView({children,...rest}){return React.createElement(View, rest, children);}
    `,
    '@/components/KeyboardRuntime': `
      const registry={keyboardWillShow:[],keyboardDidShow:[],keyboardWillHide:[],keyboardDidHide:[]};
      globalThis.__keyboard=registry;
      export const KeyboardEvents={addListener:(event,callback)=>{const list=registry[event]||(registry[event]=[]);list.push(callback);return {remove(){const index=list.indexOf(callback);if(index>=0)list.splice(index,1)}};}};
      export const KeyboardAwareScrollView='KeyboardAwareScrollView';
      export const KeyboardAvoidingView='KeyboardAvoidingView';
      export const KeyboardProvider=({children})=>children;
      export const KeyboardStickyView=({children})=>children;
    `,
    '@/lib/features': `export const MANAGEMENT_BUILD=Boolean(globalThis.__admin);export const isLanguageEnabled=()=>true;export const RUSSIAN_ONLY_BUILD=false;`,
    '@/lib/theme': `export const Colors={primary:{300:'#818CF8',400:'#6366F1',500:'#5146E5',600:'#4338CA'},neutral:{0:'#0F172A',100:'#1E293B',200:'#334155',400:'#64748B',600:'#94A3B8'},error:{300:'#DC2626'},success:{500:'#22C55E'}};
      export const Radius={full:999,lg:16,xl:22};export const Spacing={sm:8,md:16,lg:24};
      export const Typography={fontFamily:'Beiruti',latinFontFamily:'Inter',sizes:{xs:12,sm:14,md:16},weights:{bold:'700'}};`,
    '@/lib/format': `export const formatTime=()=>'۱۲:۳۰';export const timeAgo=()=>'';export const toPersianDigits=value=>String(value);`,
    '@/lib/clipboard': `export const copyText=async text=>{globalThis.__copied.push(text);return globalThis.__copyOk!==false};export const canCopyText=()=>true;`,
    '@/lib/conversations': `
      export const CHAT_ATTACHMENT_LABEL={text:'پیام',voice:'پیام صوتی',system:'',image:'📷 عکس',video:'🎬 ویدیو',file:'📎 فایل',sticker:'استیکر'};
      const build=(type,body,extra)=>({id:'m-'+Math.random().toString(36).slice(2,7),conversationId:'c1',senderId:'me',type,body:body??null,mediaPath:extra?.mediaPath??null,mediaName:extra?.name??null,mediaMime:extra?.mime??null,mediaSize:extra?.size??null,readAt:null,createdAt:new Date(2026,0,1,10,0,0).toISOString(),editedAt:null});
      export const currentChatUserId=async()=>'me';
      export const listMessages=async()=>globalThis.__messages.slice();
      export const subscribeToMessages=(id,onInsert,onUpdate)=>{globalThis.__subscription={onInsert,onUpdate};return {id};};
      export const unsubscribeFromMessages=async()=>{};
      export const sendTextMessage=async(id,body)=>{globalThis.__sent.push({kind:'text',body});return build('text',body);};
      export const sendStickerMessage=async(id,sticker)=>{globalThis.__sent.push({kind:'sticker',body:sticker});return build('sticker',sticker);};
      export const sendVoiceMessage=async(id,uri,seconds)=>{globalThis.__sent.push({kind:'voice',uri,seconds});return build('voice',String(seconds),{mediaPath:'voice/'+seconds});};
      export const sendMediaMessage=async(id,payload)=>{globalThis.__sent.push({kind:'media',payload});return build(payload.kind,payload.caption||payload.name,{mediaPath:'media/p',name:payload.name,mime:payload.mime,size:payload.size});};
      export const editTextMessage=async(id,body)=>{globalThis.__edits.push({id,body});const found=globalThis.__messages.find(item=>item.id===id);return {...found,body,editedAt:new Date(2026,0,2).toISOString()};};
      export const isConversationClosedError=()=>false;
      export const recoverSupportConversation=async()=>null;
      export const getChatMediaUrl=async()=>'https://signed.example/x.jpg';
    `,
    '../ui/chatPickers': PICKERS_MOCK,
    '@/features/chat/ui/chatPickers': PICKERS_MOCK,
    'expo-document-picker': `export const getDocumentAsync=async()=>({canceled:true,assets:[]});`,
    'expo-image-picker': `export const requestMediaLibraryPermissionsAsync=async()=>({granted:true});export const launchImageLibraryAsync=async()=>({canceled:true,assets:[]});`,
    'expo-audio': `
      export const RecordingPresets={HIGH_QUALITY:{}};
      export const requestRecordingPermissionsAsync=async()=>({granted:globalThis.__micAllowed!==false});
      export const setAudioModeAsync=async()=>{};
      export const useAudioRecorder=()=>globalThis.__recorderApi;
      export const useAudioRecorderState=()=>({durationMillis:globalThis.__recordMillis||7000,isRecording:Boolean(globalThis.__recorder.recording)});
      export const useAudioPlayer=()=>({play(){},pause(){},replace(){}});
      export const useAudioPlayerStatus=()=>({playing:false,currentTime:0,duration:0});
    `,
    'expo-video': `export const useVideoPlayer=()=>({});export const VideoView='VideoView';`,
  };
}

async function build(os, tag) {
  const outfile = path.resolve(`node_modules/.cache/chat-media-${tag}.cjs`);
  const table = mocks(os);
  await esbuild.build({
    entryPoints: ['features/chat/screens/SupportConversation.tsx'],
    outfile,
    bundle: true,
    platform: 'node',
    format: 'cjs',
    jsx: 'automatic',
    external: ['react', 'react/jsx-runtime'],
    plugins: [{
      name: 'chat-platform',
      setup(build) {
        build.onResolve({ filter: /.*/ }, args => (table[args.path] ? { path: args.path, namespace: 'chat-mock' } : undefined));
        build.onLoad({ filter: /.*/, namespace: 'chat-mock' }, args => ({ contents: table[args.path], loader: 'js', resolveDir: process.cwd() }));
      },
    }],
  });
  return require(outfile).default;
}

function reset(overrides = {}) {
  Object.assign(globalThis, {
    IS_REACT_ACT_ENVIRONMENT: true,
    __admin: false,
    __copied: [],
    __copyOk: true,
    __sent: [],
    __edits: [],
    __picks: [],
    __pickResult: null,
    __messages: [],
    __subscription: null,
    __recorder: { prepared: false, recording: false },
    __recordMillis: 7000,
    __micAllowed: true,
    __opened: [],
    __keyboard: null,
    ...overrides,
  });
  globalThis.__recorderApi = {
    get isRecording() { return Boolean(globalThis.__recorder.recording); },
    uri: 'file:///voice.m4a',
    prepareToRecordAsync: async () => { globalThis.__recorder.prepared = true; },
    record: () => { globalThis.__recorder.recording = true; },
    stop: async () => { globalThis.__recorder.recording = false; },
  };
  if (!globalThis.requestAnimationFrame) globalThis.requestAnimationFrame = callback => setTimeout(callback, 0);
  globalThis.__DEV__ = false;
}

const message = (id, senderId, body, extra = {}) => ({
  id,
  conversationId: 'c1',
  senderId,
  type: 'text',
  body,
  mediaPath: null,
  mediaName: null,
  mediaMime: null,
  mediaSize: null,
  readAt: null,
  createdAt: new Date(2026, 0, 1, 10, Number(String(id).replace(/\D/g, '')) || 0).toISOString(),
  editedAt: null,
  ...extra,
});

const text = tree => tree.root.findAllByType('Text').map(node => node.children.filter(child => typeof child === 'string').join('')).join(' ');

const pressable = (tree, label) => tree.root.findAllByType('Pressable').find(node => node.props.accessibilityLabel === label);

async function press(tree, label) {
  const node = pressable(tree, label);
  assert.ok(node, `missing control: ${label}`);
  await act(async () => { await node.props.onPress(); });
}

async function type(tree, value) {
  const input = tree.root.findByType('TextInput');
  await act(async () => { input.props.onChangeText(value); });
}

const flat = style => (!style ? {} : Array.isArray(style) ? Object.assign({}, ...style.map(flat)) : style);
const viewStyles = tree => tree.root.findAllByType('View').map(node => flat(node.props.style));

async function verifyNative() {
  reset();
  const Screen = await build('ios', 'native');
  globalThis.__messages = [message('m1', 'other', 'سلام، سوالی داشتم'), message('m2', 'me', 'بفرمایید، در خدمتم')];
  let tree;
  await act(async () => { tree = create(React.createElement(Screen, { conversationId: 'c1', name: 'پشتیبانی · علی', support: '1' })); });
  await act(async () => {});

  // ------------------------------------------------------------------ keyboard
  assert.ok(text(tree).includes('سلام، سوالی داشتم'), 'the thread renders the history');
  await act(async () => { globalThis.__keyboard.keyboardWillShow.forEach(callback => callback({ height: 312 })); });
  assert.equal(viewStyles(tree).filter(style => style.paddingBottom === 312).length, 1, 'the list gives back the full keyboard height');
  await act(async () => { globalThis.__keyboard.keyboardWillHide.forEach(callback => callback({ height: 0 })); });
  assert.equal(viewStyles(tree).filter(style => style.paddingBottom === 312).length, 0, 'the inset resets when the keyboard closes');

  // ---------------------------------------------------------------------- copy
  await press(tree, 'گزینه‌های پیام');
  await press(tree, 'کپی پیام');
  assert.deepEqual(globalThis.__copied, ['سلام، سوالی داشتم'], 'copy takes the message text');
  assert.ok(text(tree).includes('پیام کپی شد.'), 'copy is confirmed');

  // ---------------------------------------------------------------------- edit
  const menus = tree.root.findAllByType('Pressable').filter(node => node.props.accessibilityLabel === 'باز کردن منوی پیام');
  assert.equal(menus.length, 2, 'every bubble has its own menu');
  await act(async () => { await menus[1].props.onPress(); });
  await press(tree, 'ویرایش پیام');
  assert.equal(tree.root.findByType('TextInput').props.value, 'بفرمایید، در خدمتم', 'edit opens with the original text');
  assert.ok(text(tree).includes('در حال ویرایش پیام'), 'edit mode is announced');
  await type(tree, 'بفرمایید، سوال شما مهم است');
  await press(tree, 'ذخیره ویرایش');
  assert.deepEqual(globalThis.__edits, [{ id: 'm2', body: 'بفرمایید، سوال شما مهم است' }], 'only the sender’s own message is edited');
  assert.ok(text(tree).includes('ویرایش‌شده'), 'edited messages are labelled');
  assert.equal(tree.root.findByType('TextInput').props.value, '', 'the composer leaves edit mode');

  // ----------------------------------------------------------------- attachment
  globalThis.__pickResult = [{ uri: 'file:///photo.jpg', name: 'photo.jpg', mime: 'image/jpeg', size: 2048 }];
  await press(tree, 'افزودن پیوست');
  await press(tree, 'ارسال عکس یا فیلم');
  assert.deepEqual(globalThis.__picks, ['image']);
  assert.equal(globalThis.__sent.at(-1).payload.kind, 'image');
  assert.equal(globalThis.__sent.at(-1).payload.name, 'photo.jpg');

  globalThis.__pickResult = [{ uri: 'file:///report.pdf', name: 'report.pdf', mime: 'application/pdf', size: 9000 }];
  await press(tree, 'افزودن پیوست');
  await press(tree, 'ارسال فایل');
  assert.deepEqual(globalThis.__picks, ['image', 'file']);
  assert.equal(globalThis.__sent.at(-1).payload.kind, 'file');

  globalThis.__pickResult = [{ uri: 'file:///party.gif', name: 'party.gif', mime: 'image/gif', size: 5120 }];
  await press(tree, 'افزودن پیوست');
  await press(tree, 'ارسال گیف');
  assert.deepEqual(globalThis.__picks, ['image', 'file', 'gif']);
  assert.equal(globalThis.__sent.at(-1).payload.mime, 'image/gif');

  globalThis.__pickResult = [{ uri: 'file:///clip.mp4', name: 'clip.mp4', mime: 'video/mp4', size: 51200 }];
  await press(tree, 'افزودن پیوست');
  await press(tree, 'ارسال عکس یا فیلم');
  assert.equal(globalThis.__sent.at(-1).payload.kind, 'video', 'a clip from the gallery is uploaded as video, not as a photo');
  for (const label of ['ارسال عکس یا فیلم', 'ارسال گیف', 'ارسال فایل', 'ارسال پیام صوتی']) {
    await press(tree, 'افزودن پیوست');
    assert.ok(pressable(tree, label), `the tray keeps ${label}`);
    await press(tree, 'افزودن پیوست');
  }

  // ---------------------------------------------------------------------- voice
  await press(tree, 'افزودن پیوست');
  await press(tree, 'ارسال پیام صوتی');
  assert.ok(globalThis.__recorder.recording, 'recording starts after the microphone permission');
  assert.ok(text(tree).includes('در حال ضبط'), 'the recording state is visible');
  await press(tree, 'توقف و ارسال صوت');
  assert.equal(globalThis.__sent.at(-1).kind, 'voice');
  assert.equal(globalThis.__sent.at(-1).seconds, 7, 'the note length reaches the message');

  // -------------------------------------------------------------- emoji/stickers
  await press(tree, 'بازکردن پنل ایموجی و استیکر');
  await press(tree, 'درج ایموجی 🙂');
  assert.ok((tree.root.findByType('TextInput').props.value || '').includes('🙂'), 'an emoji lands in the draft');
  await press(tree, 'استیکر');
  await press(tree, 'ارسال استیکر 🔥');
  assert.equal(globalThis.__sent.at(-1).kind, 'sticker');
  assert.ok(text(tree).includes('استیکر ارسال شد.'), 'the sticker confirmation is shown');

  // ------------------------------------------------------- partner edits live
  assert.ok(globalThis.__subscription?.onUpdate, 'the open thread listens for partner edits');
  await act(async () => {
    globalThis.__subscription.onUpdate({ ...message('m1', 'other', 'x'), body: 'سلام، سوال تازه‌ای داشتم', editedAt: new Date().toISOString() });
  });
  assert.ok(text(tree).includes('سلام، سوال تازه‌ای داشتم'), 'a partner edit lands without a reload');

  // --------------------------------------------------------------- manager side
  reset({ __admin: true, __messages: [message('m3', 'me', 'پیام مدیر')] });
  await act(async () => { tree = create(React.createElement(Screen, { conversationId: 'c1', name: 'گفتگو با علی' })); });
  await act(async () => {});
  assert.ok(pressable(tree, 'افزودن پیوست'), 'the manager gets the same attachments');
  assert.ok(pressable(tree, 'بازکردن پنل ایموجی و استیکر'), 'and the same emoji/sticker board');
  await act(async () => { await pressable(tree, 'باز کردن منوی پیام').props.onPress(); });
  assert.ok(pressable(tree, 'کپی پیام'), 'the manager can copy');
  assert.ok(pressable(tree, 'ویرایش پیام'), 'the manager can edit their own message');
}

async function verifyWeb() {
  reset();
  const Screen = await build('web', 'web');
  // iOS Safari keeps the layout height and only shrinks the visual viewport.
  globalThis.window = {
    innerHeight: 844,
    visualViewport: { height: 540, offsetTop: 0, addEventListener() {}, removeEventListener() {} },
    addEventListener() {},
    removeEventListener() {},
    open(url) { globalThis.__opened.push(url); },
    localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
  };
  globalThis.__messages = [message('m1', 'other', 'سلام')];
  let tree;
  await act(async () => { tree = create(React.createElement(Screen, { conversationId: 'c1', name: 'پشتیبانی', support: '1' })); });
  await act(async () => {});
  const lifted = viewStyles(tree).filter(style => typeof style.marginBottom === 'number' && style.marginBottom > 0);
  assert.equal(lifted.length, 1, 'the web composer is lifted above the visual keyboard');
  assert.equal(lifted[0].marginBottom, 304, 'the lift equals the visual viewport overlap');
  assert.equal(viewStyles(tree).filter(style => style.paddingBottom === 304).length, 0, 'the list is not padded twice on the web');
  await act(async () => { await tree.unmount(); });
}

(async () => {
  const screen = fs.readFileSync(path.join('features/chat/screens/SupportConversation.tsx'), 'utf8');
  assert.ok(/useKeyboardOverlap/.test(screen), 'the screen tracks the real keyboard overlap');
  assert.ok(/copyText/.test(screen) && /editTextMessage/.test(screen), 'copy and edit share one implementation');
  assert.ok(/sendMediaMessage/.test(screen) && /sendVoiceMessage/.test(screen) && /sendStickerMessage/.test(screen), 'every attachment kind has a send path');

  await verifyNative();
  await verifyWeb();

  console.log(
    'User ⇄ manager chat passed: keyboard never covers the thread (native inset + web visual viewport), copy and edit for both sides ' +
    '(own text only, partner edits live), photos, video, GIFs, documents, emoji, stickers and voice notes with one composer for learner and manager builds.'
  );
})().catch(error => {
  console.error(error);
  process.exit(1);
});
```

## نکتهٔ کوچک

اگر فایلی را عوض کردی، بعد از تغییر این دو دستور را بزن:

```bash
npx tsc --noEmit
npm run validate:chat-media
```

اگر هر دو بدون خطا تمام شدند، همه‌چیز سالم است.
